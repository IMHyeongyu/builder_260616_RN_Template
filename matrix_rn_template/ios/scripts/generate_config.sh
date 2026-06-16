#!/bin/bash
# MatrixMobileConfig YAML -> JSON 변환 스크립트.
#
# Usage: generate_config.sh <config_dir> <output_path>

set -euo pipefail

# Ruby 존재 확인 — AES-256-GCM 암호화에 OpenSSL 필요 (LibreSSL 미지원)
# Homebrew Ruby (OpenSSL 링크) 우선, 시스템 Ruby 폴백
RUBY=""
for candidate in /opt/homebrew/opt/ruby/bin/ruby /usr/local/opt/ruby/bin/ruby; do
    if [ -x "$candidate" ]; then
        RUBY="$candidate"
        break
    fi
done
if [ -z "$RUBY" ]; then
    if command -v ruby &>/dev/null; then
        RUBY="$(command -v ruby)"
    fi
fi
if [ -z "$RUBY" ]; then
    if [ "${2:-}" != "" ] && [ -f "$2" ]; then
        echo "Ruby unavailable, using existing: $2"
        exit 0
    fi
    echo "ERROR: Ruby not found. Install Xcode Command Line Tools." >&2
    exit 1
fi

if [ $# -ne 2 ]; then
    echo "Usage: $0 <config_dir> <output_path>" >&2
    exit 1
fi

CONFIG_DIR="$1"
OUTPUT_PATH="$2"

ROOT_PATH="${CONFIG_DIR}/MatrixMobileConfig.yaml"
if [ ! -f "$ROOT_PATH" ]; then
    echo "ERROR: ${ROOT_PATH} not found" >&2
    exit 1
fi

# 루트 YAML에서 active 프로파일명 추출
# fallback "simple" — PLAN-20260430-config-unification 정책에 따라 4 템플릿
# 모두 active 기본값을 simple 로 통일 (개발 친화). 운영은 product 명시 필요.
ACTIVE=$("$RUBY" -ryaml -e '
  root = YAML.safe_load(File.read(ARGV[0]))
  mm = root["matrixMobile"] || {}
  puts mm["active"] || "simple"
' "$ROOT_PATH")

PROFILE_PATH="${CONFIG_DIR}/MatrixMobileConfig-${ACTIVE}.yaml"
if [ ! -f "$PROFILE_PATH" ]; then
    # 프로파일 없으나 출력 파일이 이미 존재하면 스킵 (E2E 등 외부 사전 생성)
    if [ -f "$OUTPUT_PATH" ]; then
        echo "Profile unavailable, using existing: ${OUTPUT_PATH}"
        exit 0
    fi
    echo "ERROR: Profile not found: ${CONFIG_DIR}/MatrixMobileConfig-${ACTIVE}.yaml (samples/ 는 참조용 — config/ 로 복사 필요)" >&2
    exit 1
fi

# --- LibreSSL 사전 검증 (JSON 생성 전에 수행) ---
# LibreSSL 기반 Ruby는 GCM auth_tag가 깨지므로 OpenSSL 링크 Ruby만 허용
SSL_IMPL=$("$RUBY" -ropenssl -e 'puts OpenSSL::OPENSSL_VERSION' 2>/dev/null || echo "unknown")
if echo "$SSL_IMPL" | grep -qi "libressl"; then
    echo "ERROR: Ruby is linked to LibreSSL ($SSL_IMPL). AES-256-GCM requires OpenSSL." >&2
    echo "Install Homebrew Ruby: brew install ruby" >&2
    exit 1
fi

# 프로파일 전체를 JSON으로 변환하여 출력
mkdir -p "$(dirname "$OUTPUT_PATH")" 2>/dev/null || true
"$RUBY" -ryaml -rjson -e '
  profile = YAML.safe_load(File.read(ARGV[0]))
  profile["webViews"] ||= []
  File.write(ARGV[1], JSON.generate(profile))
' "$PROFILE_PATH" "$OUTPUT_PATH"

# --- AES-256-GCM 암호화 ---

OUTPUT_DIR="$(dirname "$OUTPUT_PATH")"
ENC_PATH="${OUTPUT_DIR}/MatrixMobileConfig.enc"
KEY_OUTPUT="${OUTPUT_DIR}/GeneratedConfigKey.swift"

"$RUBY" -ropenssl -rjson -rsecurerandom -e '
  json_path = ARGV[0]
  enc_path = ARGV[1]
  key_path = ARGV[2]

  plaintext = File.read(json_path)

  key = SecureRandom.random_bytes(32)
  iv = SecureRandom.random_bytes(12)

  cipher = OpenSSL::Cipher.new("aes-256-gcm")
  cipher.encrypt
  cipher.key = key
  cipher.iv = iv
  encrypted = cipher.update(plaintext) + cipher.final
  auth_tag = cipher.auth_tag

  # .enc = auth_tag(16) + ciphertext
  File.binwrite(enc_path, auth_tag + encrypted)

  # XOR mask for key obfuscation
  mask = SecureRandom.random_bytes(16)
  p1 = key[0..15].bytes.zip(mask.bytes).map { |a, b| a ^ b }
  p2 = key[16..31].bytes.zip(mask.bytes).map { |a, b| a ^ b }

  def to_swift_bytes(arr)
    arr.map { |b| "0x%02X" % (b & 0xFF) }.join(", ")
  end

  swift = <<~SWIFT
  import Foundation

  enum GeneratedConfigKey {
      private static let p1: [UInt8] = [#{to_swift_bytes(p1)}]
      private static let p2: [UInt8] = [#{to_swift_bytes(p2)}]
      private static let mask: [UInt8] = [#{to_swift_bytes(mask.bytes)}]

      static func assembleKey() -> Data {
          var key = [UInt8](repeating: 0, count: 32)
          for i in 0..<16 { key[i] = p1[i] ^ mask[i] }
          for i in 0..<16 { key[i + 16] = p2[i] ^ mask[i] }
          return Data(key)
      }

      static let iv: Data = Data([#{to_swift_bytes(iv.bytes)}])
  }
  SWIFT

  File.write(key_path, swift)
' "$OUTPUT_PATH" "$ENC_PATH" "$KEY_OUTPUT"

echo "Encrypted: ${ENC_PATH}"
echo "Key file: ${KEY_OUTPUT}"

echo "Generated: ${OUTPUT_PATH} (active=${ACTIVE})"
