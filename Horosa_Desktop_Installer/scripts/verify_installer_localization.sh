#!/bin/bash
# 安装器多语言真机核验(不打包、不签名、不开任何窗口):
#   1. 按本仓配置渲染 en / zh-Hans / zh-Hant 三套安装器资源(生成器自带自检)
#   2. 用分发模板 + 一个空壳组件包真跑一次 productbuild(模板 XML 写坏、资源目录不认,这里就会失败)
#   3. 用系统 installer 命令按不同系统语言读包标题,断言:英文 / 简体 / 繁体(含港台)各取对应应用名,
#      其他语言(法 / 日 / 德)退到英文
# 预检 [50] 调用;单独跑:bash verify_installer_localization.sh
set -euo pipefail

INSTALLER_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CONFIG="${INSTALLER_ROOT}/config/release_config.json"
TEMPLATE="${INSTALLER_ROOT}/installer-scripts/distribution.xml.template"
WORK="$(mktemp -d "${TMPDIR:-/tmp}/horosa-installer-l10n.XXXXXX")"
cleanup() { /bin/rm -rf -- "${WORK:?}"; }
trap cleanup EXIT

for tool in pkgbuild productbuild installer python3; do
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
python3 - "${TEMPLATE}" "${WORK}/dist.xml" "${NAME_HANS}" <<'PY'
import sys
t = open(sys.argv[1], encoding='utf-8').read()
for k, v in (('__APP_NAME__', sys.argv[3]), ('__BUNDLE_ID__', 'com.horosa.l10n.probe'),
             ('__APP_VERSION__', '0.0.0'), ('__COMPONENT_PKG_NAME__', 'probe.pkg')):
    t = t.replace(k, v)
open(sys.argv[2], 'w', encoding='utf-8').write(t)
PY
productbuild --quiet --distribution "${WORK}/dist.xml" --resources "${WORK}/res" \
  --package-path "${WORK}/comp" "${WORK}/product.pkg"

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
echo "installer localization ok: 标题按系统语言取对(英 / 简 / 繁 / 港台 / 其他语言退英文),三套页面都在包里"
