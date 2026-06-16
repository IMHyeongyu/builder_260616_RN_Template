#!/bin/bash
# Windows CRLF 방어: Git이 \r\n으로 체크아웃해도 bash가 \r을 무시하도록 설정
(set -o igncr) 2>/dev/null && set -o igncr; # this comment is required
# =============================================================================
# apply-profile.sh — YAML 프로파일 설정을 Android/iOS 빌드 설정에 적용
# =============================================================================
#
# 사용법:
#   ./scripts/apply-profile.sh <APP_DIR>
#   ./scripts/apply-profile.sh <APP_DIR> --profile <PROFILE_NAME>
#
# 예시:
#   ./scripts/apply-profile.sh client/matrix_flutter_template
#   ./scripts/apply-profile.sh demo/matrix_flutter_demo/banking
#   ./scripts/apply-profile.sh client/matrix_flutter_template --profile develop
#
# 적용 필드 (6개):
#   applicationId       → Android: profile.properties (MATRIX_APPLICATION_ID) / iOS: xcconfig (PRODUCT_BUNDLE_IDENTIFIER via MATRIX_BUNDLE_ID)
#   appName             → Android: profile.properties (MATRIX_APP_NAME) / iOS: xcconfig (INFOPLIST_KEY_CFBundleDisplayName via MATRIX_APP_NAME)
#   appVersion          → Android: profile.properties (MATRIX_VERSION_NAME) / iOS: xcconfig (MARKETING_VERSION via MATRIX_VERSION_NAME)
#   appVersionCode      → Android: profile.properties (MATRIX_VERSION_CODE) / iOS: xcconfig (CURRENT_PROJECT_VERSION via MATRIX_VERSION_CODE)
#   minSdkVersion       → Android: profile.properties (MATRIX_MIN_SDK)
#   minDeploymentTarget → iOS: xcconfig (IPHONEOS_DEPLOYMENT_TARGET via MATRIX_DEPLOYMENT_TARGET)
#
# W6 (2026-04-22): iOS xcconfig 출력에 Xcode 표준 BuildSetting 키를 MATRIX_* 레거시 키와
# 병기한다. 신규 xcconfig 기반 타겟은 표준 키만으로 Xcode 가 자동 적용하고,
# Flutter 등 기존 $(MATRIX_*) 참조도 그대로 유지된다.
#
# 디렉토리 탐색 확장 (W6):
#   Android: <APP_PATH>/android → (없으면) <APP_PATH> (matrix_android_template 같은 flat 구조)
#   iOS:     <APP_PATH>/ios → <APP_PATH>/Template (matrix_ios_template nested, 2026-06 재구성)
#          → <APP_PATH> (iOS 데모 SwiftUISample flat 구조)
#
# =============================================================================

set -euo pipefail

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# --- Argument parsing ---
APP_DIR=""
PROFILE_OVERRIDE=""

while [[ $# -gt 0 ]]; do
    case $1 in
        --profile)
            PROFILE_OVERRIDE="$2"
            shift 2
            ;;
        --help|-h)
            echo "Usage: $0 <APP_DIR> [--profile PROFILE_NAME]"
            echo ""
            echo "Examples:"
            echo "  $0 client/matrix_flutter_template"
            echo "  $0 demo/matrix_flutter_demo/banking"
            echo "  $0 client/matrix_flutter_template --profile develop"
            exit 0
            ;;
        *)
            APP_DIR="$1"
            shift
            ;;
    esac
done

if [[ -z "$APP_DIR" ]]; then
    echo -e "${RED}[ERROR]${NC} APP_DIR is required"
    echo "Usage: $0 <APP_DIR> [--profile PROFILE_NAME]"
    exit 1
fi

APP_PATH="$PROJECT_ROOT/$APP_DIR"

# MatrixMobile 콘텐츠 컨테이너(부모 디렉토리)를 발굴한다 — project_resolver.dart
# findMatrixMobileContainer 패리티. 부모 폴더명(`Template` 등)은 개발자가 rename 할 수
# 있으므로 가정하지 않고, <base>/<child>/MatrixMobile/config (+ require_configs=1 이면
# <child>/Configs) sentinel 을 가진 자식을 이름순 결정적으로 발굴한다.
# 인자: $1=base 디렉토리, $2=require_configs(1/0). 출력: 매칭된 자식 절대경로(없으면 빈 문자열).
# 다수 매칭이고 동명 <child>.xcodeproj 형제로도 구분 불가하면 비어 있는 결과 + 경고.
_find_matrixmobile_container_child() {
    local base="$1"
    local require_configs="$2"
    [[ -d "$base" ]] || return 0
    # bash 3.2(macOS 기본) 호환: 프로세스 치환 while 의 배열 미보존 문제를 피해 glob for
    # 루프(현재 셸에서 실행)로 후보를 모으고, 줄바꿈 구분 문자열로 누적한다.
    local matched=""
    local matched_count=0
    local child name
    for child in "$base"/*/; do
        child="${child%/}"
        [[ -d "$child" ]] || continue
        name="$(basename "$child")"
        case "$name" in
            .*|build|Pods|node_modules|.dart_tool) continue ;;
            *.xcodeproj|*.xcworkspace) continue ;;
        esac
        [[ -d "$child/MatrixMobile/config" ]] || continue
        if [[ "$require_configs" == "1" ]]; then
            [[ -d "$child/Configs" ]] || continue
        fi
        matched="${matched}${child}"$'\n'
        matched_count=$((matched_count + 1))
    done

    if [[ "$matched_count" -eq 1 ]]; then
        printf '%s' "${matched%$'\n'}"
        return 0
    fi
    if [[ "$matched_count" -gt 1 ]]; then
        # 다수 매칭: 동명 <child>.xcodeproj 형제가 있는 자식을 우선.
        local with_xcodeproj=""
        local with_count=0
        local m
        while IFS= read -r m; do
            [[ -n "$m" ]] || continue
            if [[ -d "$base/$(basename "$m").xcodeproj" ]]; then
                with_xcodeproj="${with_xcodeproj}${m}"$'\n'
                with_count=$((with_count + 1))
            fi
        done <<< "$matched"
        if [[ "$with_count" -eq 1 ]]; then
            printf '%s' "${with_xcodeproj%$'\n'}"
            return 0
        fi
        echo -e "${YELLOW}[WARN]${NC} MatrixMobile 컨테이너 후보가 여러 개라 모호합니다: $(echo "$matched" | tr '\n' ' ')" >&2
    fi
    return 0
}

# W6 (2026-04-22): YAML 설정 파일 탐색 경로 확장
#   1) 일반 (Flutter/RN): <APP_PATH>/assets/config/MatrixMobileConfig.yaml
#   2) Native iOS nested (matrix_ios_template): <APP_PATH>/Template/MatrixMobile/config/MatrixMobileConfig.yaml
#   3) iOS 데모 flat (SwiftUISample): <APP_PATH>/MatrixMobile/config/MatrixMobileConfig.yaml
#   4) Native Android (matrix_android_template): <APP_PATH>/app/config/MatrixMobileConfig.yaml
# (2026-06) matrix_ios_template 재구성: Template.xcodeproj 만 루트, MatrixMobile/·Configs/ 는
# Template/ 하위 nested. nested 후보를 flat 보다 먼저 검사한다 (상호배타).
# nested 컨테이너(부모명 가변)는 발굴로 찾는다 — <container>/MatrixMobile/config.
# Template/ 리터럴 대신 발굴 결과를 nested 후보로 삽입(부모명 rename 대응).
NESTED_CONTAINER="$(_find_matrixmobile_container_child "$APP_PATH" 0)"
YAML_FILE=""
yaml_candidates=("$APP_PATH/assets/config/MatrixMobileConfig.yaml")
[[ -n "$NESTED_CONTAINER" ]] && yaml_candidates+=("$NESTED_CONTAINER/MatrixMobile/config/MatrixMobileConfig.yaml")
yaml_candidates+=(
    "$APP_PATH/MatrixMobile/config/MatrixMobileConfig.yaml"
    "$APP_PATH/app/config/MatrixMobileConfig.yaml"
)
for candidate in "${yaml_candidates[@]}"; do
    if [[ -f "$candidate" ]]; then
        YAML_FILE="$candidate"
        break
    fi
done

if [[ -z "$YAML_FILE" ]]; then
    echo -e "${RED}[ERROR]${NC} YAML config not found in:"
    echo "    $APP_PATH/assets/config/MatrixMobileConfig.yaml"
    echo "    $APP_PATH/Template/MatrixMobile/config/MatrixMobileConfig.yaml"
    echo "    $APP_PATH/MatrixMobile/config/MatrixMobileConfig.yaml"
    echo "    $APP_PATH/app/config/MatrixMobileConfig.yaml"
    exit 1
fi

CONFIG_DIR="$(dirname "$YAML_FILE")"

# =============================================================================
# YAML Parsing Functions
# =============================================================================

# --- Legacy parser: profiles embedded in main YAML (4-space indent blocks) ---
_parse_legacy_profile() {
    local yaml_file="$1"
    local profile_override="$2"

    awk -v profile_override="$profile_override" '
    BEGIN {
        active = ""
        in_target = 0
        app_id = ""; app_name = ""; app_version = ""; app_version_code = ""
        min_sdk = ""; min_deploy = ""
    }

    # Skip comment lines
    /^[[:space:]]*#/ { next }

    # Find active profile name (e.g., "  active: simple" or "  active: simple # comment")
    /^[[:space:]]+active:/ && active == "" {
        val = $0
        sub(/^[[:space:]]+active:[[:space:]]*/, "", val)
        sub(/[[:space:]]+#.*$/, "", val)
        sub(/[[:space:]]*$/, "", val)
        active = (profile_override != "") ? profile_override : val
    }

    # Detect profile definition line (exactly 4-space indent + name + colon)
    active != "" && /^    [a-zA-Z][a-zA-Z0-9_]*:[[:space:]]*$/ {
        name = $0
        sub(/^    /, "", name)
        sub(/:[[:space:]]*$/, "", name)
        if (name == active) {
            in_target = 1
        } else if (in_target) {
            in_target = 0
        }
        next
    }

    # Extract fields from target profile block
    in_target {
        if (/^[[:space:]]+applicationId:/) {
            val = $0; sub(/^[^:]+:[[:space:]]*/, "", val); sub(/[[:space:]]+#.*$/, "", val); sub(/[[:space:]]*$/, "", val)
            app_id = val
        }
        if (/^[[:space:]]+appName:/) {
            val = $0; sub(/^[^:]+:[[:space:]]*/, "", val); sub(/[[:space:]]+#.*$/, "", val); sub(/[[:space:]]*$/, "", val)
            app_name = val
        }
        if (/^[[:space:]]+appVersion:/) {
            val = $0; sub(/^[^:]+:[[:space:]]*/, "", val); sub(/[[:space:]]+#.*$/, "", val); sub(/[[:space:]]*$/, "", val)
            app_version = val
        }
        if (/^[[:space:]]+appVersionCode:/) {
            val = $0; sub(/^[^:]+:[[:space:]]*/, "", val); sub(/[[:space:]]+#.*$/, "", val); sub(/[[:space:]]*$/, "", val)
            app_version_code = val
        }
        if (/^[[:space:]]+minSdkVersion:/) {
            val = $0; sub(/^[^:]+:[[:space:]]*/, "", val); sub(/[[:space:]]+#.*$/, "", val); sub(/[[:space:]]*$/, "", val)
            min_sdk = val
        }
        if (/^[[:space:]]+minDeploymentTarget:/) {
            val = $0; sub(/^[^:]+:[[:space:]]*/, "", val); sub(/[[:space:]]+#.*$/, "", val); sub(/[[:space:]]*$/, "", val)
            min_deploy = val
        }
    }

    END {
        if (active == "") {
            print "ERROR:active profile not found" > "/dev/stderr"
            exit 1
        }
        if (app_id == "") {
            printf "ERROR:profile \047%s\047 not found\n", active > "/dev/stderr"
            exit 1
        }
        printf "%s|%s|%s|%s|%s|%s|%s\n", app_id, app_name, min_sdk, min_deploy, active, app_version, app_version_code
    }
    ' "$yaml_file"
}

# --- Flat parser: profile in a separate file (top-level fields) ---
_parse_flat_profile() {
    local file="$1"
    local active="$2"

    # M3 fix: positional `active=$active` 방식은 일부 awk 구현/bash 인자 파싱 경로에서
    # END 블록에 전파되지 않아 ACTIVE_PROFILE 이 빈 문자열이 되는 회귀가 있었다.
    # `-v active=...` 로 명시적 변수 주입하여 BEGIN/END 모두 확정 참조.
    awk -v active="$active" '
    # Skip comment lines
    /^[[:space:]]*#/ { next }

    /^applicationId:/ { val=$0; sub(/^applicationId:[[:space:]]*/, "", val); sub(/[[:space:]]+#.*$/, "", val); sub(/[[:space:]]*$/, "", val); app_id=val }
    /^appName:/ { val=$0; sub(/^appName:[[:space:]]*/, "", val); sub(/[[:space:]]+#.*$/, "", val); sub(/[[:space:]]*$/, "", val); app_name=val }
    /^appVersion:/ { val=$0; sub(/^appVersion:[[:space:]]*/, "", val); sub(/[[:space:]]+#.*$/, "", val); sub(/[[:space:]]*$/, "", val); app_version=val }
    /^appVersionCode:/ { val=$0; sub(/^appVersionCode:[[:space:]]*/, "", val); sub(/[[:space:]]+#.*$/, "", val); sub(/[[:space:]]*$/, "", val); app_version_code=val }
    /^minSdkVersion:/ { val=$0; sub(/^minSdkVersion:[[:space:]]*/, "", val); sub(/[[:space:]]+#.*$/, "", val); sub(/[[:space:]]*$/, "", val); min_sdk=val }
    /^minDeploymentTarget:/ { val=$0; sub(/^minDeploymentTarget:[[:space:]]*/, "", val); sub(/[[:space:]]+#.*$/, "", val); sub(/[[:space:]]*$/, "", val); min_deploy=val }

    END {
        if (app_id == "") {
            printf "ERROR:applicationId not found in %s\n", FILENAME > "/dev/stderr"
            exit 1
        }
        printf "%s|%s|%s|%s|%s|%s|%s\n", app_id, app_name, min_sdk, min_deploy, active, app_version, app_version_code
    }
    ' "$file"
}

# --- Extract active profile name from main YAML ---
_get_active_name() {
    local yaml_file="$1"
    local profile_override="$2"

    if [[ -n "$profile_override" ]]; then
        printf '%s' "$profile_override"
        return 0
    fi

    awk '
    /^[[:space:]]*#/ { next }
    /^[[:space:]]+active:/ {
        val = $0
        sub(/^[[:space:]]+active:[[:space:]]*/, "", val)
        sub(/[[:space:]]+#.*$/, "", val)
        sub(/[[:space:]]*$/, "", val)
        print val
        found = 1
        exit
    }
    END { if (!found) exit 1 }
    ' "$yaml_file"
}

# --- Check if main YAML contains embedded profiles (legacy format) ---
_has_profiles_key() {
    local yaml_file="$1"
    awk '
    /^[[:space:]]*#/ { next }
    /^[[:space:]]+profiles:[[:space:]]*$/ { found=1; exit }
    END { exit !found }
    ' "$yaml_file"
}

# --- Resolve profile file path (config dir only; samples/ is reference-only) ---
_find_profile_file() {
    local config_dir="$1"
    local active="$2"

    local candidate="${config_dir}/MatrixMobileConfig-${active}.yaml"
    if [[ -f "$candidate" ]]; then
        printf '%s' "$candidate"
        return 0
    fi

    return 1
}

# =============================================================================
# Parse YAML — choose strategy based on file structure
# =============================================================================

if _has_profiles_key "$YAML_FILE"; then
    # Legacy: profiles embedded in main YAML
    echo -e "${CYAN}[INFO]${NC} Using legacy embedded profiles format"
    PARSED=$(_parse_legacy_profile "$YAML_FILE" "$PROFILE_OVERRIDE") || {
        echo -e "${RED}[ERROR]${NC} Failed to parse legacy YAML profile from $YAML_FILE"
        exit 1
    }
else
    # New: profiles in separate files
    ACTIVE_NAME=$(_get_active_name "$YAML_FILE" "$PROFILE_OVERRIDE") || {
        echo -e "${RED}[ERROR]${NC} 'active' profile name not found in $YAML_FILE"
        exit 1
    }

    PROFILE_FILE=$(_find_profile_file "$CONFIG_DIR" "$ACTIVE_NAME") || {
        echo -e "${RED}[ERROR]${NC} Profile file not found for '${ACTIVE_NAME}'"
        echo "  Expected: ${CONFIG_DIR}/MatrixMobileConfig-${ACTIVE_NAME}.yaml"
        echo "  Hint: samples/ profiles are reference-only — copy to ${CONFIG_DIR}/ to use."
        exit 1
    }

    echo -e "${CYAN}[INFO]${NC} Using separate profile file: $(basename "$PROFILE_FILE")"
    PARSED=$(_parse_flat_profile "$PROFILE_FILE" "$ACTIVE_NAME") || {
        echo -e "${RED}[ERROR]${NC} Failed to parse flat YAML profile from $PROFILE_FILE"
        exit 1
    }
fi

if [[ -z "$PARSED" ]]; then
    echo -e "${RED}[ERROR]${NC} YAML parser returned empty result (possible silent failure)"
    exit 1
fi

# Parse pipe-delimited output
IFS='|' read -r APP_ID APP_NAME MIN_SDK MIN_DEPLOY ACTIVE_PROFILE APP_VERSION APP_VERSION_CODE <<< "$PARSED"

# Apply defaults for missing fields
MIN_SDK="${MIN_SDK:-24}"
MIN_DEPLOY="${MIN_DEPLOY:-15}"
APP_VERSION="${APP_VERSION:-1.0.0}"
APP_VERSION_CODE="${APP_VERSION_CODE:-1}"

# iOS bundle ID: underscores are not valid in iOS bundle identifiers
IOS_BUNDLE_ID="${APP_ID//_/-}"

# Validate iOS bundle ID (Apple CFBundleIdentifier spec):
# reverse-DNS segments (A-Z, a-z, 0-9, hyphen), dot-separated, 2+ segments.
# YAML applicationId 에 공백/@/!/# 등이 섞이면 invalid xcconfig 가 생성되어
# Xcode 빌드가 실패하거나 서명이 뒤틀린다. fail-fast 로 차단.
if [[ ! "$IOS_BUNDLE_ID" =~ ^[A-Za-z0-9][A-Za-z0-9-]*(\.[A-Za-z0-9][A-Za-z0-9-]*)+$ ]]; then
    echo -e "${RED}[ERROR]${NC} Invalid iOS bundle ID '${IOS_BUNDLE_ID}' (from applicationId='${APP_ID}')"
    echo -e "${RED}        Allowed: reverse-DNS, segments A-Za-z0-9-, dot-separated (e.g. com.example.app)${NC}"
    exit 1
fi

# iOS deployment target: ensure X.0 format
if [[ "$MIN_DEPLOY" =~ ^[0-9]+$ ]]; then
    IOS_DEPLOY_TARGET="${MIN_DEPLOY}.0"
else
    IOS_DEPLOY_TARGET="$MIN_DEPLOY"
fi

echo -e "${CYAN}[INFO]${NC} Applying profile '${ACTIVE_PROFILE}' to ${APP_DIR}"
echo ""

# --- Generate Android profile.properties ---
# W6 (2026-04-22): Android 루트 디렉토리 탐색
#   1) 일반 템플릿 (Flutter / RN): <APP_PATH>/android (Gradle root)
#   2) Native Android (matrix_android_template): <APP_PATH> (flat 단일 모듈 — android/ 서브디렉토리 없음)
ANDROID_DIR=""
if [[ -d "$APP_PATH/android" ]]; then
    ANDROID_DIR="$APP_PATH/android"
elif [[ -f "$APP_PATH/settings.gradle.kts" ]] || [[ -f "$APP_PATH/settings.gradle" ]]; then
    # matrix_android_template: settings.gradle(.kts) 가 APP_PATH 에 있는 flat 구조
    ANDROID_DIR="$APP_PATH"
fi
if [[ -n "$ANDROID_DIR" ]]; then
    # Android root display name
    ANDROID_REL="${ANDROID_DIR#$APP_PATH}"
    ANDROID_REL="${ANDROID_REL#/}"
    ANDROID_REL="${ANDROID_REL:-.}"
    # C2 (2026-04-23): 멱등 write — 동일 내용이면 write 스킵하여 mtime 보존.
    ANDROID_PROFILE_CONTENT="# Auto-generated by scripts/apply-profile.sh — DO NOT EDIT
# Source: MatrixMobileConfig.yaml [profile: ${ACTIVE_PROFILE}]
# Re-generate: ./scripts/apply-profile.sh ${APP_DIR}
MATRIX_APPLICATION_ID=${APP_ID}
MATRIX_APP_NAME=${APP_NAME}
MATRIX_MIN_SDK=${MIN_SDK}
MATRIX_VERSION_NAME=${APP_VERSION}
MATRIX_VERSION_CODE=${APP_VERSION_CODE}"
    ANDROID_PROFILE_PATH="$ANDROID_DIR/profile.properties"
    if [[ -f "$ANDROID_PROFILE_PATH" ]] && [[ "$(cat "$ANDROID_PROFILE_PATH")" == "$ANDROID_PROFILE_CONTENT" ]]; then
        echo -e "${GREEN}[UP-TO-DATE]${NC} Android: ${APP_DIR}/${ANDROID_REL}/profile.properties"
    else
        printf '%s\n' "$ANDROID_PROFILE_CONTENT" > "$ANDROID_PROFILE_PATH"
        echo -e "${GREEN}[UPDATED]${NC} Android: ${APP_DIR}/${ANDROID_REL}/profile.properties"
    fi
    unset ANDROID_PROFILE_CONTENT ANDROID_PROFILE_PATH
else
    echo -e "${YELLOW}[SKIP]${NC} Android: ${APP_DIR}/android/ or Gradle settings not found"
fi
unset ANDROID_DIR

# --- Generate iOS matrix_profile.xcconfig ---
# 통일 iOS root 탐지 (3분기 — project_resolver.dart resolveIosDir 와 패리티, 순서 유지):
#   1) 일반 템플릿 (Flutter / RN): <APP_PATH>/ios 존재 → <APP_PATH>/ios
#   2) Native iOS nested (matrix_ios_template): 발굴된 컨테이너 자식이
#      <child>/MatrixMobile/config AND <child>/Configs → IOS_DIR == <child>.
#      (.xcodeproj 만 루트, 나머지는 컨테이너 하위. 부모명 `Template` 가정 금지 — rename 대응.)
#   3) iOS 데모 flat (SwiftUISample, 2026-05-07~):
#      <APP_PATH>/MatrixMobile/config AND <APP_PATH>/Configs → IOS_DIR == <APP_PATH>.
# 2)·3) 은 상호배타(템플릿은 MatrixMobile 가 컨테이너 하위, 데모는 루트). 2) 를 3) 보다 먼저
# 검사한다. Configs/ 존재를 함께 요구해야 (matrix_profile_defaults.xcconfig 가 git 추적 대상)
# 오인식을 피한다. 컨테이너 발굴은 _find_matrixmobile_container_child(require_configs=1).
IOS_DIR=""
IOS_CONTAINER="$(_find_matrixmobile_container_child "$APP_PATH" 1)"
if [[ -d "$APP_PATH/ios" ]]; then
    IOS_DIR="$APP_PATH/ios"
elif [[ -n "$IOS_CONTAINER" ]]; then
    IOS_DIR="$IOS_CONTAINER"
elif [[ -d "$APP_PATH/MatrixMobile/config" ]] && [[ -d "$APP_PATH/Configs" ]]; then
    IOS_DIR="$APP_PATH"
fi
if [[ -n "$IOS_DIR" ]]; then
    # iOS dir display name (APP_DIR 기준 상대 경로).
    # IOS_DIR == APP_PATH (sample-flat) 인 경우 prefix 제거가 무의미하므로 빈 문자열로
    # 정리 + IOS_REL_DISP 에 trailing slash 를 조건부로 붙여 메시지 슬래시 중복을 회피.
    if [[ "$IOS_DIR" == "$APP_PATH" ]]; then
        IOS_REL=""
    else
        IOS_REL="${IOS_DIR#$APP_PATH/}"
    fi
    IOS_REL_DISP="${IOS_REL:+${IOS_REL}/}"
    mkdir -p "$IOS_DIR/Configs"
    # W6 (2026-04-22): MATRIX_* 레거시 키와 함께 Xcode 표준 BuildSetting 키를 병기한다.
    # 신규 xcconfig 기반 타겟은 표준 키만으로 PRODUCT_BUNDLE_IDENTIFIER / MARKETING_VERSION /
    # CURRENT_PROJECT_VERSION / INFOPLIST_KEY_CFBundleDisplayName / IPHONEOS_DEPLOYMENT_TARGET
    # 가 자동 적용된다. Flutter 등 기존 $(MATRIX_*) 참조는 레거시 키로 호환 유지.
    # C3 (2026-04-23): 멱등 write — 동일 내용이면 write 스킵하여 xcconfig mtime 보존.
    XCCONFIG_CONTENT="// Auto-generated by scripts/apply-profile.sh — DO NOT EDIT
// Source: MatrixMobileConfig.yaml [profile: ${ACTIVE_PROFILE}]
// Re-generate: ./scripts/apply-profile.sh ${APP_DIR}

// ===== Legacy MATRIX_* keys (backward compat — Flutter Info.plist 참조 등) =====
MATRIX_BUNDLE_ID = ${IOS_BUNDLE_ID}
MATRIX_APP_NAME = ${APP_NAME}
MATRIX_DEPLOYMENT_TARGET = ${IOS_DEPLOY_TARGET}
MATRIX_VERSION_NAME = ${APP_VERSION}
MATRIX_VERSION_CODE = ${APP_VERSION_CODE}

// ===== Xcode 표준 BuildSetting 키 (W6) =====
PRODUCT_BUNDLE_IDENTIFIER = \$(MATRIX_BUNDLE_ID)
INFOPLIST_KEY_CFBundleDisplayName = \$(MATRIX_APP_NAME)
IPHONEOS_DEPLOYMENT_TARGET = \$(MATRIX_DEPLOYMENT_TARGET)
MARKETING_VERSION = \$(MATRIX_VERSION_NAME)
CURRENT_PROJECT_VERSION = \$(MATRIX_VERSION_CODE)

// ===== Flutter 호환 alias (W6 follow-up) =====
// Flutter Runner.xcodeproj 의 target build setting 은
// CURRENT_PROJECT_VERSION = \$(FLUTTER_BUILD_NUMBER) / MARKETING_VERSION = \$(FLUTTER_BUILD_NAME)
// 으로 Generated.xcconfig 의 pubspec.yaml 파생값을 참조한다. xcconfig include 체인에서
// matrix_profile.xcconfig 는 Generated.xcconfig 보다 뒤에 오므로, 여기서 재할당하면
// pbxproj 의 target-level override 도 YAML 값을 사용하게 된다. 비-Flutter 템플릿에선
// 단순 미사용 키이므로 부작용 없음.
FLUTTER_BUILD_NUMBER = \$(MATRIX_VERSION_CODE)
FLUTTER_BUILD_NAME = \$(MATRIX_VERSION_NAME)"
    XCCONFIG_PATH="$IOS_DIR/Configs/matrix_profile.xcconfig"
    if [[ -f "$XCCONFIG_PATH" ]] && [[ "$(cat "$XCCONFIG_PATH")" == "$XCCONFIG_CONTENT" ]]; then
        echo -e "${GREEN}[UP-TO-DATE]${NC} iOS: ${APP_DIR}/${IOS_REL_DISP}Configs/matrix_profile.xcconfig"
    else
        printf '%s\n' "$XCCONFIG_CONTENT" > "$XCCONFIG_PATH"
        echo -e "${GREEN}[UPDATED]${NC} iOS: ${APP_DIR}/${IOS_REL_DISP}Configs/matrix_profile.xcconfig"
    fi
    unset XCCONFIG_CONTENT XCCONFIG_PATH

    # Generate defaults xcconfig if not exists (fallback for first-time setup).
    # 단, Configuration 별 분리 패턴을 채택한 템플릿/데모에서는 단일 _defaults 가 사용되지
    # 않으므로 생성 skip. 다음 두 변형을 모두 인식한다:
    #   - common 포함: matrix_profile_defaults_common.xcconfig (RN 옵션 A)
    #   - common 제외: matrix_profile_defaults_{debug,release}.xcconfig (iOS 데모 SwiftUISample)
    DEFAULTS_XCCONFIG="$IOS_DIR/Configs/matrix_profile_defaults.xcconfig"
    DEFAULTS_COMMON_XCCONFIG="$IOS_DIR/Configs/matrix_profile_defaults_common.xcconfig"
    DEFAULTS_DEBUG_XCCONFIG="$IOS_DIR/Configs/matrix_profile_defaults_debug.xcconfig"
    DEFAULTS_RELEASE_XCCONFIG="$IOS_DIR/Configs/matrix_profile_defaults_release.xcconfig"
    # 의도: 어떤 패턴의 defaults 도 부재할 때만 fallback 단일 _defaults 를 생성.
    # split-without-common 패턴은 _debug + _release 가 한 쌍으로 커밋되므로, 둘 중
    # 하나라도 존재하면 사용자가 split 패턴을 채택한 상태로 보고 fallback 생성을 skip
    # (`! _debug AND ! _release` — 둘 다 부재일 때만 생성).
    if [[ ! -f "$DEFAULTS_XCCONFIG" ]] \
        && [[ ! -f "$DEFAULTS_COMMON_XCCONFIG" ]] \
        && [[ ! -f "$DEFAULTS_DEBUG_XCCONFIG" ]] \
        && [[ ! -f "$DEFAULTS_RELEASE_XCCONFIG" ]]; then
        cat > "$DEFAULTS_XCCONFIG" << EOF
// Default profile values — committed to git as fallback
// These are overridden by matrix_profile.xcconfig (generated by apply-profile.sh)

// ===== Legacy MATRIX_* keys =====
MATRIX_BUNDLE_ID = ${IOS_BUNDLE_ID}
MATRIX_APP_NAME = ${APP_NAME}
MATRIX_DEPLOYMENT_TARGET = ${IOS_DEPLOY_TARGET}
MATRIX_VERSION_NAME = ${APP_VERSION}
MATRIX_VERSION_CODE = ${APP_VERSION_CODE}

// ===== Xcode 표준 BuildSetting 키 (W6) =====
PRODUCT_BUNDLE_IDENTIFIER = \$(MATRIX_BUNDLE_ID)
INFOPLIST_KEY_CFBundleDisplayName = \$(MATRIX_APP_NAME)
IPHONEOS_DEPLOYMENT_TARGET = \$(MATRIX_DEPLOYMENT_TARGET)
MARKETING_VERSION = \$(MATRIX_VERSION_NAME)
CURRENT_PROJECT_VERSION = \$(MATRIX_VERSION_CODE)

// ===== Flutter 호환 alias =====
FLUTTER_BUILD_NUMBER = \$(MATRIX_VERSION_CODE)
FLUTTER_BUILD_NAME = \$(MATRIX_VERSION_NAME)
EOF
        echo -e "${GREEN}[OK]${NC} iOS: ${APP_DIR}/${IOS_REL_DISP}Configs/matrix_profile_defaults.xcconfig (생성)"
    fi

    # Auto-fix xcconfig includes — sentinel 마커 기반 멱등성 보장 (M8).
    # 과거: `grep -q "matrix_profile.xcconfig"` 탐지 + `echo '' >>` 는
    #   (a) 상대 경로 변형(따옴표/공백) 시 미탐지 → 중복 주입,
    #   (b) 기존 블록 일부 손상 시 재주입 불가,
    #   (c) 빈 줄 누적 가능성.
    # 새 전략: 센티널 사이 블록을 awk 로 제거한 뒤 신규 블록을 재삽입 — 실행 N 회 ≡ 1 회.
    SENTINEL_START="// BEGIN matrix-profile-includes (managed by apply-profile.sh — do not edit)"
    SENTINEL_END="// END matrix-profile-includes"
    for xcconfig in "$IOS_DIR/Flutter/Debug.xcconfig" "$IOS_DIR/Flutter/Release.xcconfig"; do
        [[ -f "$xcconfig" ]] || continue
        TMP_XC="$(mktemp)"
        # 센티널 블록 제거. inblock 진입 직전의 blank line 도 함께 버려 반복 실행 시
        # 공백 행이 누적되지 않도록 한다 (blank-prev 버퍼링).
        awk -v start="$SENTINEL_START" -v end="$SENTINEL_END" '
            function flush_blank() { if (blank_held) { print ""; blank_held=0 } }
            $0 == start { blank_held=0; inblock=1; next }
            inblock && $0 == end { inblock=0; next }
            inblock { next }
            /^[[:space:]]*$/ { blank_held=1; next }
            { flush_blank(); print }
            END { flush_blank() }
        ' "$xcconfig" > "$TMP_XC"
        # 레거시 (센티널 없는) 단순 include 행도 제거 — 구버전 apply-profile 잔여 방지.
        TMP_XC2="$(mktemp)"
        grep -vE '^[[:space:]]*#include\??[[:space:]]+"\.\./Configs/matrix_profile(_defaults)?\.xcconfig"[[:space:]]*$' "$TMP_XC" > "$TMP_XC2" || true
        rm -f "$TMP_XC"
        # 주의: xcconfig 는 동일 키의 "마지막" assignment 가 승리한다.
        # 따라서 defaults 를 먼저 include 하고, 실제 YAML override 인 matrix_profile.xcconfig
        # 를 나중에 include 해야 user 값이 반영된다. 반대 순서면 defaults 가 override 를 덮어써
        # Bundle ID 등이 항상 static 기본값으로 고정되는 silent 회귀를 유발한다.
        # C4 (2026-04-23): 멱등 write — 완성본을 TMP_NEW 에 만든 뒤 원본과 cmp -s 비교,
        # 동일 시 move 스킵하여 Flutter Debug/Release.xcconfig mtime 을 보존한다.
        TMP_NEW="$(mktemp)"
        {
            cat "$TMP_XC2"
            printf '\n%s\n' "$SENTINEL_START"
            printf '#include "../Configs/matrix_profile_defaults.xcconfig"\n'
            printf '#include? "../Configs/matrix_profile.xcconfig"\n'
            printf '%s\n' "$SENTINEL_END"
        } > "$TMP_NEW"
        rm -f "$TMP_XC2"
        if cmp -s "$TMP_NEW" "$xcconfig"; then
            rm -f "$TMP_NEW"
            echo -e "${GREEN}[UP-TO-DATE]${NC} $(basename "$xcconfig"): matrix_profile.xcconfig include 동기화 (변경 없음)"
        else
            mv "$TMP_NEW" "$xcconfig"
            echo -e "${GREEN}[FIX]${NC} $(basename "$xcconfig"): matrix_profile.xcconfig include 동기화 (sentinel 기반)"
        fi
    done

    # C1 (2026-04-23): pbxproj mtime touch removed — Pre-action 이 책임.
    # 구(舊) 설계에서는 Build Phase 내부에서 xcconfig 를 write 한 뒤 Xcode 의 stale-cache 를
    # 깨기 위해 pbxproj 를 touch 했다. 신(新) 설계(옵션 A)는 apply-profile.sh 를 Scheme
    # Pre-action 으로 이동하여 xcconfig 준비가 빌드 시작 전 완료되므로 touch 자체가 불필요.
else
    echo -e "${YELLOW}[SKIP]${NC} iOS: ${APP_DIR}/ios/ · ${APP_DIR}/Template/{MatrixMobile/config,Configs} (nested) · ${APP_DIR}/{MatrixMobile/config,Configs} (flat) 어느 것도 not found"
fi
unset IOS_DIR

# --- Summary ---
echo ""
echo -e "${GREEN}=== Profile Applied ===${NC}"
echo "  Profile:        ${ACTIVE_PROFILE}"
echo "  App ID:         ${APP_ID}"
echo "  App Name:       ${APP_NAME}"
echo "  App Version:    ${APP_VERSION}"
echo "  Version Code:   ${APP_VERSION_CODE}"
echo "  Android minSdk: ${MIN_SDK}"
echo "  iOS Deploy:     ${IOS_DEPLOY_TARGET}"
echo "  iOS Bundle ID:  ${IOS_BUNDLE_ID}"

# --- iOS 실측 반영 확인 안내 ---
# Pre-action 이 빌드 시작 전에 xcconfig 를 준비하므로 ⌘B 한 번에 새 값이 반영된다.
# 사용자가 실제 어떤 값이 적용됐는지 확인하고 싶을 때의 커맨드만 안내.
echo ""
echo -e "${CYAN}=== Xcode 가 다음 값으로 빌드합니다 ===${NC}"
echo "  Bundle ID:       ${IOS_BUNDLE_ID}"
echo "  Marketing Ver:   ${APP_VERSION}"
echo "  Build Ver:       ${APP_VERSION_CODE}"
echo "  Display Name:    ${APP_NAME}"
echo "  iOS Deploy:      ${IOS_DEPLOY_TARGET}"
echo ""
echo -e "${CYAN}실측 확인:${NC}"
echo "  cd <iOS 프로젝트 디렉토리>"
echo "  xcodebuild -project <프로젝트>.xcodeproj -showBuildSettings \\"
echo "    | grep -E 'PRODUCT_BUNDLE_IDENTIFIER|MARKETING_VERSION|CURRENT_PROJECT_VERSION'"
