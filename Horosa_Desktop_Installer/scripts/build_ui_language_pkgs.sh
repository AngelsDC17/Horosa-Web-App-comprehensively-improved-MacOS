#!/bin/bash
# 安装器「界面语言」一步的三个无载荷小包(ui-language-en / ui-language-zh-Hans / ui-language-zh-Hant .pkg):
# 每个只带一段 postinstall,把所选语言写进共享目录的 installer-ui-language.txt(App 下次启动采用一次)。
# 分发模板(installer-scripts/distribution.xml.template)按这三个文件名引用;发布构建与
# verify_installer_localization.sh 都调本脚本,核验的就是发出去的那一份。
# 用法: bash build_ui_language_pkgs.sh <输出目录> <应用 bundle id> <版本> [release_config.json]
set -euo pipefail
# 出口守卫(bash 3.2 下 set -u 中止时 EXIT trap 拿到 0;守卫把没经显式 exit 的退出改判 1)
HX_EXITED=0; exit(){ local _hx_s=$?; HX_EXITED=1; if [ "$#" -eq 0 ]; then builtin exit "${_hx_s}"; fi; builtin exit "$@"; }
hx_status(){ return "$1"; }
hx_on_exit(){ local _hx_r=$?; if [ "${_hx_r}" = "0" ] && [ "${HX_EXITED}" != "1" ]; then _hx_r=1; fi; set +e; hx_status "${_hx_r}"; "$@"; builtin exit "${_hx_r}"; }

OUT_DIR="${1:?输出目录}"
BUNDLE_ID="${2:?bundle id}"
VERSION="${3:?版本}"
INSTALLER_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CONFIG="${4:-${INSTALLER_ROOT}/config/release_config.json}"
TEMPLATE="${INSTALLER_ROOT}/installer-scripts/ui-language-postinstall.template"

SHARED_ROOT_NAME="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1], encoding="utf-8")).get("sharedRootName", "Horosa"))' "${CONFIG}")"
[ -n "${SHARED_ROOT_NAME}" ] || { echo "build_ui_language_pkgs: release_config 缺 sharedRootName" >&2; exit 1; }

mkdir -p "${OUT_DIR}"
WORK="$(mktemp -d "${TMPDIR:-/tmp}/horosa-ui-language.XXXXXX")"
trap 'hx_on_exit /bin/rm -rf -- "${WORK:?}"' EXIT

# 安装器语言目录名 → App 的界面档(与桌面壳 ShellScript / 页面 scriptMode 的取值同一套)
for PAIR in en:en zh-Hans:hans zh-Hant:hant; do
  LANG_DIR="${PAIR%%:*}"
  SCRIPT="${PAIR##*:}"
  mkdir -p "${WORK}/${LANG_DIR}"
  sed -e "s/__SHARED_ROOT_NAME__/${SHARED_ROOT_NAME}/g" -e "s/__UI_SCRIPT__/${SCRIPT}/g" \
    "${TEMPLATE}" > "${WORK}/${LANG_DIR}/postinstall"
  chmod 755 "${WORK}/${LANG_DIR}/postinstall"
  if grep -nE '__[A-Z_]+__' "${WORK}/${LANG_DIR}/postinstall"; then
    echo "build_ui_language_pkgs: 渲染后残留占位符(见上行)" >&2
    exit 1
  fi
  /bin/bash -n "${WORK}/${LANG_DIR}/postinstall"
  rm -f "${OUT_DIR}/ui-language-${LANG_DIR}.pkg"
  pkgbuild --quiet --nopayload --scripts "${WORK}/${LANG_DIR}" \
    --identifier "${BUNDLE_ID}.ui-language.${LANG_DIR}" --version "${VERSION}" \
    "${OUT_DIR}/ui-language-${LANG_DIR}.pkg"
done
echo "ui-language pkgs ok: ${OUT_DIR}/ui-language-{en,zh-Hans,zh-Hant}.pkg"
exit 0
