#!/bin/bash
# 安装器多语言真机核验(不打包、不签名、不开任何窗口):
#   1. 按本仓配置渲染 en / zh-Hans / zh-Hant 三套安装器资源(生成器自带自检)
#   2. 用分发模板 + 一个空壳组件包真跑一次 productbuild(模板 XML 写坏、资源目录不认,这里就会失败)
#   3. 用系统 installer 命令按不同系统语言读包标题,断言:英文 / 简体 / 繁体(含港台)各取对应应用名,
#      其他语言(法 / 日 / 德)退到英文
#   4. 「安装类型」一步的应用界面语言选项(check_installer_language_choices.py):新装 / 装过两种情形各出一个包,
#      断言默认项、单选、点选换项、三语标题、各装各的小包;再在临时目录真跑三个小包的 postinstall,断言写下的语言
# 预检 [50] 调用;单独跑:bash verify_installer_localization.sh
set -euo pipefail
# 出口守卫(bash 3.2 下 set -u 中止时 EXIT trap 拿到 0;守卫把没经显式 exit 的退出改判 1)
HX_EXITED=0; exit(){ local _hx_s=$?; HX_EXITED=1; if [ "$#" -eq 0 ]; then builtin exit "${_hx_s}"; fi; builtin exit "$@"; }
hx_status(){ return "$1"; }
hx_on_exit(){ local _hx_r=$?; if [ "${_hx_r}" = "0" ] && [ "${HX_EXITED}" != "1" ]; then _hx_r=1; fi; set +e; hx_status "${_hx_r}"; "$@"; builtin exit "${_hx_r}"; }

INSTALLER_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CONFIG="${INSTALLER_ROOT}/config/release_config.json"
TEMPLATE="${INSTALLER_ROOT}/installer-scripts/distribution.xml.template"
WORK="$(mktemp -d "${TMPDIR:-/tmp}/horosa-installer-l10n.XXXXXX")"
cleanup() { /bin/rm -rf -- "${WORK:?}"; }
trap 'hx_on_exit cleanup' EXIT

for tool in pkgbuild productbuild installer pkgutil python3; do
  command -v "${tool}" >/dev/null 2>&1 || { echo "verify_installer_localization: 缺 ${tool}" >&2; exit 1; }
done

IFS=$'\t' read -r NAME_HANS NAME_HANT NAME_EN < <(python3 - "${CONFIG}" <<'PY'
import json, sys
c = json.load(open(sys.argv[1], encoding='utf-8'))
print(c.get('appName', ''), c.get('appNameHant', ''), c.get('appNameEn', ''), sep='\t')
PY
)
[ -n "${NAME_HANS}" ] && [ -n "${NAME_HANT}" ] && [ -n "${NAME_EN}" ] || { echo "release_config 缺 appName / appNameHant / appNameEn" >&2; exit 1; }

python3 "${INSTALLER_ROOT}/scripts/render_installer_resources.py" --out "${WORK}/res" --config "${CONFIG}" --version 0.0.0

mkdir -p "${WORK}/root/horosa-l10n-probe" "${WORK}/comp"
echo probe > "${WORK}/root/horosa-l10n-probe/probe.txt"
pkgbuild --quiet --root "${WORK}/root" --identifier com.horosa.l10n.probe --version 0.0.0 \
  --install-location /private/tmp "${WORK}/comp/probe.pkg"
# 界面语言的三个小包:与发布构建同一个脚本出
bash "${INSTALLER_ROOT}/scripts/build_ui_language_pkgs.sh" "${WORK}/comp" com.horosa.l10n.probe 0.0.0 "${CONFIG}" >/dev/null

# 「装过本应用」按目标盘 /Applications/<应用名>.app 判;核验用两个名字各出一个包:
# 新装 = 一个肯定不存在的名字;装过 = 系统自带、一定在的 Safari
ABSENT_NAME="horosa-l10n-probe-absent-$$"
PRESENT_NAME="Safari"
[ ! -e "/Applications/${ABSENT_NAME}.app" ] || { echo "verify_installer_localization: /Applications/${ABSENT_NAME}.app 意外存在" >&2; exit 1; }
make_product() {
  local app_name="$1" out="$2"
  python3 - "${TEMPLATE}" "${WORK}/dist-$(basename "${out}" .pkg).xml" "${app_name}" <<'PY'
import sys
t = open(sys.argv[1], encoding='utf-8').read()
for k, v in (('__APP_NAME__', sys.argv[3]), ('__BUNDLE_ID__', 'com.horosa.l10n.probe'),
             ('__APP_VERSION__', '0.0.0'), ('__COMPONENT_PKG_NAME__', 'probe.pkg')):
    t = t.replace(k, v)
open(sys.argv[2], 'w', encoding='utf-8').write(t)
PY
  productbuild --quiet --distribution "${WORK}/dist-$(basename "${out}" .pkg).xml" --resources "${WORK}/res" \
    --package-path "${WORK}/comp" "${out}"
}
make_product "${ABSENT_NAME}" "${WORK}/product.pkg"

BAD=0
check() {
  local langs="$1" want="$2" got
  got="$(installer -pkginfo -pkg "${WORK}/product.pkg" -AppleLanguages "(${langs})" 2>/dev/null | head -1)"
  if [ "${got}" != "${want}" ]; then
    echo "  ✗ 系统语言 (${langs}) 下安装器标题是「${got}」,应为「${want}」" >&2
    BAD=1
  fi
}
check "en" "${NAME_EN}"
check "zh-Hans" "${NAME_HANS}"
check "zh-Hant" "${NAME_HANT}"
check "zh-HK" "${NAME_HANT}"
check "zh-TW" "${NAME_HANT}"
check "fr" "${NAME_EN}"
check "ja" "${NAME_EN}"
check "de, zh-Hans" "${NAME_HANS}"
[ "${BAD}" = "0" ] || exit 1

# 包里三套资源都在(productbuild 认得目录名,原样收进 Resources)
pkgutil --expand "${WORK}/product.pkg" "${WORK}/expanded" >/dev/null
for L in en zh-Hans zh-Hant; do
  for f in Localizable.strings welcome.html license.html conclusion.html; do
    [ -s "${WORK}/expanded/Resources/${L}.lproj/${f}" ] || { echo "  ✗ 包内缺 Resources/${L}.lproj/${f}" >&2; exit 1; }
  done
done
# 「安装类型」一步的应用界面语言选项
# 新装 / App 拖进废纸篓但这个账户的数据还在(HOME 指到临时目录,里面放应用数据目录)/ 目标盘上有 App
mkdir -p "${WORK}/home-fresh" "${WORK}/home-used/Library/Application Support/com.horosa.l10n.probe"
HOME="${WORK}/home-fresh" python3 "${INSTALLER_ROOT}/scripts/check_installer_language_choices.py" "${WORK}/product.pkg" \
  --app-name "${ABSENT_NAME}" --bundle-id com.horosa.l10n.probe
HOME="${WORK}/home-used" python3 "${INSTALLER_ROOT}/scripts/check_installer_language_choices.py" "${WORK}/product.pkg" \
  --app-name "${ABSENT_NAME}" --bundle-id com.horosa.l10n.probe | sed 's/^/[数据还在] /'
if [ -d "/Applications/${PRESENT_NAME}.app" ]; then
  make_product "${PRESENT_NAME}" "${WORK}/product-installed.pkg"
  HOME="${WORK}/home-fresh" python3 "${INSTALLER_ROOT}/scripts/check_installer_language_choices.py" "${WORK}/product-installed.pkg" \
    --app-name "${PRESENT_NAME}" --bundle-id com.horosa.l10n.probe
else
  echo "  ⚠ 本机没有 /Applications/${PRESENT_NAME}.app,「目标盘上有 App」一种情形没核" >&2
fi

# 三个小包:包内只有 postinstall,在净化 PATH(≈安装沙盒)下真跑,共享目录重定向到临时目录
for PAIR in en:en zh-Hans:hans zh-Hant:hant; do
  L="${PAIR%%:*}"; WANT="${PAIR##*:}"
  [ -d "${WORK}/expanded/ui-language-${L}.pkg" ] || { echo "  ✗ 成品包里缺 ui-language-${L}.pkg" >&2; exit 1; }
  [ -z "$(/usr/bin/find "${WORK}/expanded/ui-language-${L}.pkg" -name Payload -size +0 2>/dev/null)" ] || { echo "  ✗ ui-language-${L}.pkg 带了载荷(应只有脚本)" >&2; exit 1; }
  SCRIPT="${WORK}/expanded/ui-language-${L}.pkg/Scripts/postinstall"
  [ -x "${SCRIPT}" ] || { echo "  ✗ ui-language-${L}.pkg 缺可执行的 postinstall" >&2; exit 1; }
  ME="$(/usr/bin/id -u)"
  run_post() {  # $1 共享目录;其余是额外的环境变量
    local shared="$1"; shift
    env -i PATH=/usr/bin:/bin:/usr/sbin:/sbin HOROSA_RUNTIME_SHARED_ROOT="${shared}" "$@" \
      /bin/bash "${SCRIPT}" "${WORK}/comp/x.pkg" / / / >/dev/null 2>&1
  }
  SHARED="${WORK}/shared-${L}"
  run_post "${SHARED}" HOROSA_UI_LANGUAGE_OWNER_UID="${ME}" || { echo "  ✗ ui-language-${L}.pkg 的 postinstall 退出码非 0" >&2; exit 1; }
  GOT="$(sed -n 1p "${SHARED}/installer-ui-language.txt" 2>/dev/null || true)"
  NONCE="$(sed -n 2p "${SHARED}/installer-ui-language.txt" 2>/dev/null || true)"
  [ "${GOT}" = "${WANT}" ] && [ -n "${NONCE}" ] || { echo "  ✗ ui-language-${L}.pkg 写下的是「${GOT}」/「${NONCE}」,应为 ${WANT} + 一次性编号" >&2; exit 1; }
  [ "$(/usr/bin/stat -f%u "${SHARED}/installer-ui-language.txt")" = "${ME}" ] || { echo "  ✗ ui-language-${L}.pkg 写下的文件不归安装的账户" >&2; exit 1; }
  [ "$(/usr/bin/stat -f%Lp "${SHARED}/installer-ui-language.txt")" = "644" ] || { echo "  ✗ ui-language-${L}.pkg 写下的文件权限不是 644" >&2; exit 1; }
  # 命令行安装 / 没人登录(屏幕前是 root)/ 取不到账户:都不写,一切照旧
  for CASE in "COMMAND_LINE_INSTALL=1 HOROSA_UI_LANGUAGE_OWNER_UID=${ME}" "HOROSA_UI_LANGUAGE_OWNER_UID=0" "HOROSA_UI_LANGUAGE_OWNER_UID=x"; do
    S2="${WORK}/shared-${L}-skip-$(printf '%s' "${CASE}" | /usr/bin/shasum | cut -c1-8)"
    # shellcheck disable=SC2086
    run_post "${S2}" ${CASE} || { echo "  ✗ ui-language-${L}.pkg 在「${CASE}」时退出码非 0" >&2; exit 1; }
    [ ! -e "${S2}/installer-ui-language.txt" ] || { echo "  ✗ ui-language-${L}.pkg 在「${CASE}」时仍写了语言" >&2; exit 1; }
  done
  # 写不进去(共享目录是个文件)也不能让安装失败,也不留半截临时文件
  : > "${WORK}/blocked-${L}"
  run_post "${WORK}/blocked-${L}" HOROSA_UI_LANGUAGE_OWNER_UID="${ME}" || { echo "  ✗ ui-language-${L}.pkg 写不进去时让安装失败了(应照常退出 0)" >&2; exit 1; }
done
echo "installer localization ok: 标题按系统语言取对(英 / 简 / 繁 / 港台 / 其他语言退英文),三套页面都在包里;界面语言选项与三个小包都对"
exit 0
