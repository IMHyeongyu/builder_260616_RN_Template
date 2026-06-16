#!/bin/bash
# Matrix RN Template - npm postinstall hook
#
# 목적: macOS에서 npm install 후 자동으로 cd ios && pod install 실행.
# Flutter의 `flutter pub get`이 내부적으로 pod install 호출하는 것과 동일한 UX.
#
# 동작:
# - macOS 외 OS: 안전하게 스킵 (Linux/Windows에서 Android만 개발 가능)
# - CocoaPods 미설치: 친절한 안내 출력 후 스킵 (npm install 실패시키지 않음)
# - 정상 케이스: cd ios && pod install 실행
#
# 우회: npm install --ignore-scripts

set -eu

# macOS 가드
if [ "$(uname -s)" != "Darwin" ]; then
    echo "[matrix-rn-template] non-macOS 환경이므로 pod install 스킵."
    exit 0
fi

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
IOS_DIR="${PROJECT_DIR}/ios"

if [ ! -d "$IOS_DIR" ]; then
    echo "[matrix-rn-template] ios/ 디렉토리가 없어 pod install 스킵."
    exit 0
fi

if [ ! -f "${IOS_DIR}/Podfile" ]; then
    echo "[matrix-rn-template] ios/Podfile이 없어 pod install 스킵."
    exit 0
fi

# CocoaPods 가드
if ! command -v pod >/dev/null 2>&1; then
    cat <<'POD_MISSING'
[matrix-rn-template] ⚠️  CocoaPods가 설치되어 있지 않습니다.
  iOS 빌드를 진행하려면 CocoaPods 설치가 필요합니다:

    sudo gem install cocoapods
  또는 brew install cocoapods

  설치 후 수동으로 실행하세요:
    cd ios && pod install

  (Android만 개발한다면 무시해도 됩니다.)
POD_MISSING
    exit 0
fi

echo "[matrix-rn-template] cd ios && pod install ..."
cd "$IOS_DIR"
pod install
echo "[matrix-rn-template] ✅ pod install 완료."
