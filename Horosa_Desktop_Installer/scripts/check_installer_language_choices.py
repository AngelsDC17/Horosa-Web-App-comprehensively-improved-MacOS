#!/usr/bin/env python3
"""核验安装器「安装类型」一步的应用界面语言选项(只读包、不安装、不开窗口)。

用系统 installer 命令按不同系统语言读出选项状态(-showChoicesXML),再模拟点选
(-showChoicesAfterApplyingChangesXML),断言:
  · 新装:默认勾安装器此刻的语言(英 / 简 / 繁,港台归繁,其他语言归英文),「保持现在的设置」不出现;
  · 装过本应用(目标盘有 App,或当前账户的应用数据 / 网页数据目录在):多出「保持现在的设置」且默认勾它;
  · 任何时候只勾一项:一开始勾着的默认项是灰的(不能取消),点另一项就换过去,
    把点过的那项再取消则回到默认项(安装器不重算用户刚点的那项自身,所以它点过后不变灰);
  · 选项标题按安装器语言出,语言名用本名(English / 简体中文 / 繁體中文);
  · 选了某种语言,装的就是对应的那个小包。
「装过」= /Applications/<应用名>.app 在,或 $HOME/Library/Application Support/<bundle id>、$HOME/Library/WebKit/<bundle id>
在 —— 本脚本按本机实况(及传给 installer 命令的 HOME)判定期望。

用法: check_installer_language_choices.py <product.pkg> --app-name <应用名> --bundle-id <bundle id>
"""
import argparse
import os
import plistlib
import subprocess
import sys
import tempfile

CHOICES = ('horosa.ui.keep', 'horosa.ui.en', 'horosa.ui.zh-Hans', 'horosa.ui.zh-Hant')
PICKS = CHOICES[1:]
# 系统语言 → 新装时应默认勾的那项
DEFAULTS = (
    ('en', 'horosa.ui.en'), ('zh-Hans', 'horosa.ui.zh-Hans'), ('zh-Hant', 'horosa.ui.zh-Hant'),
    ('zh-HK', 'horosa.ui.zh-Hant'), ('zh-TW', 'horosa.ui.zh-Hant'), ('fr', 'horosa.ui.en'),
    ('ja', 'horosa.ui.en'), ('de, zh-Hans', 'horosa.ui.zh-Hans'),
)
TITLES = {
    'en': {'horosa.ui.en': 'App language: English', 'horosa.ui.zh-Hans': 'App language: 简体中文',
           'horosa.ui.zh-Hant': 'App language: 繁體中文', 'horosa.ui.keep': 'App language: keep current setting'},
    'zh-Hans': {'horosa.ui.en': '应用界面语言:English', 'horosa.ui.zh-Hans': '应用界面语言:简体中文',
                'horosa.ui.zh-Hant': '应用界面语言:繁體中文', 'horosa.ui.keep': '应用界面语言:保持现在的设置'},
    'zh-Hant': {'horosa.ui.en': '應用界面語言:English', 'horosa.ui.zh-Hans': '應用界面語言:简体中文',
                'horosa.ui.zh-Hant': '應用界面語言:繁體中文', 'horosa.ui.keep': '應用界面語言:保持現在的設置'},
}
PKG_OF = {'horosa.ui.en': 'ui-language-en.pkg', 'horosa.ui.zh-Hans': 'ui-language-zh-Hans.pkg',
          'horosa.ui.zh-Hant': 'ui-language-zh-Hant.pkg'}


def flatten(items, out):
    for it in items:
        out[it['choiceIdentifier']] = it
        flatten(it.get('childItems', []), out)
    return out


def run_installer(pkg, langs, clicks=None):
    cmd = ['installer']
    tmp = None
    if clicks:
        tmp = tempfile.NamedTemporaryFile('wb', suffix='.plist', delete=False)
        plistlib.dump([{'choiceIdentifier': c, 'choiceAttribute': 'selected', 'attributeSetting': v}
                       for c, v in clicks], tmp)
        tmp.close()
        cmd += ['-showChoicesAfterApplyingChangesXML', tmp.name]
    else:
        cmd += ['-showChoicesXML']
    cmd += ['-pkg', pkg, '-target', '/', '-AppleLanguages', f'({langs})']
    try:
        r = subprocess.run(cmd, capture_output=True, timeout=120)
    finally:
        if tmp:
            os.unlink(tmp.name)
    if r.returncode != 0:
        raise SystemExit(f'installer 读选项失败({langs}): {r.stderr.decode("utf-8", "replace").strip()}')
    data = plistlib.loads(r.stdout)
    if data and 'choiceAttribute' in data[0]:
        # 「应用改动后」的输出是逐项逐属性的平表
        state = {}
        for e in data:
            state.setdefault(e['choiceIdentifier'], {})[e['choiceAttribute']] = e['attributeSetting']
        return {c: {'selected': bool(int(v.get('selected', 0))), 'enabled': bool(v.get('enabled', True)),
                    'visible': bool(v.get('visible', True))} for c, v in state.items()}
    flat = flatten(data, {})
    return {c: {'selected': bool(int(v.get('choiceIsSelected', 0))), 'enabled': bool(v.get('choiceIsEnabled', True)),
                'visible': bool(v.get('choiceIsVisible', True)), 'title': v.get('choiceTitle', ''),
                'pkgs': [os.path.basename(p).split('#')[-1] for p in v.get('pathsOfActivePackagesInChoice', [])]}
            for c, v in flat.items()}


def picked(state):
    return [c for c in CHOICES if state.get(c, {}).get('selected')]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('pkg')
    ap.add_argument('--app-name', required=True)
    ap.add_argument('--bundle-id', required=True)
    args = ap.parse_args()
    home = os.environ.get('HOME', '')
    installed = (os.path.isdir(f'/Applications/{args.app_name}.app')
                 or (bool(home) and (os.path.exists(f'{home}/Library/Application Support/{args.bundle_id}')
                                     or os.path.exists(f'{home}/Library/WebKit/{args.bundle_id}'))))
    problems = []

    def expect(cond, msg):
        if not cond:
            problems.append(msg)

    for langs, want in DEFAULTS:
        st = run_installer(args.pkg, langs)
        missing = [c for c in CHOICES if c not in st]
        if missing:
            problems.append(f'({langs}) 包里缺选项 {missing}')
            continue
        default = 'horosa.ui.keep' if installed else want
        expect(picked(st) == [default], f'({langs}) 默认勾的是 {picked(st)},应只勾 {default}')
        expect(not st[default]['enabled'], f'({langs}) 默认勾着的 {default} 没变灰(会被取消成一项都不勾)')
        expect(all(st[c]['enabled'] for c in CHOICES if c != default), f'({langs}) 没勾的选项有变灰的')
        expect(st['horosa.ui.keep']['visible'] == installed,
               f'({langs}) 「保持现在的设置」{"该出现却没出现" if installed else "新装时不该出现"}')
        expect(all(st[c]['visible'] for c in PICKS), f'({langs}) 三种语言选项有没显示的')
        for c, pkg in PKG_OF.items():
            expect(st[c]['pkgs'] == [pkg], f'({langs}) {c} 装的包是 {st[c]["pkgs"]},应为 {pkg}')
        expect(st['horosa.ui.keep']['pkgs'] == [], f'({langs}) 「保持现在的设置」不该装任何包')
        lang_dir = 'zh-Hant' if want.endswith('zh-Hant') else ('zh-Hans' if want.endswith('zh-Hans') else 'en')
        for c, title in TITLES[lang_dir].items():
            expect(st[c]['title'] == title, f'({langs}) {c} 标题是「{st[c]["title"]}」,应为「{title}」')

    # 点选:任何时候只勾一项,点另一项就换过去;取消点过的那项回到默认项
    start = 'horosa.ui.keep' if installed else 'horosa.ui.en'
    seqs = [
        [('horosa.ui.zh-Hans', 1)],
        [('horosa.ui.zh-Hant', 1)],
        [('horosa.ui.zh-Hans', 1), ('horosa.ui.zh-Hant', 1)],
        [('horosa.ui.zh-Hans', 1), ('horosa.ui.en', 1)],
        [('horosa.ui.zh-Hant', 1), ('horosa.ui.zh-Hant', 0)],
        [('horosa.ui.zh-Hans', 1), ('horosa.ui.zh-Hant', 1), ('horosa.ui.zh-Hant', 0)],
    ]
    if installed:
        seqs += [[('horosa.ui.en', 1), ('horosa.ui.keep', 1)]]
    for seq in seqs:
        want = start if seq[-1][1] == 0 else seq[-1][0]
        st = run_installer(args.pkg, 'en', seq)
        expect(picked(st) == [want], f'从「{start}」依次点 {seq} 后勾的是 {picked(st)},应只勾 {want}')

    if problems:
        print('安装器界面语言选项不对:', file=sys.stderr)
        for p in problems:
            print('  ✗ ' + p, file=sys.stderr)
        return 1
    print(f'installer language choices ok ({"装过本应用:默认保持" if installed else "新装:默认随安装器语言"};'
          f'只勾一项 / 点选换项 / 取消回默认 / 标题三语 / 各装各的小包)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
