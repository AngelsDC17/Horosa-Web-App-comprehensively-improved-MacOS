"""姓名学笔画数据生成:从 Unicode 汉字数据库(Unihan)机械推出康熙笔画,写成前端数据文件。

用法(在 Horosa-Web/astropy 下;Unihan 目录 = 解开 Unihan.zip 后放 Unihan_*.txt 的目录):
    python3 -I tools/export_xingming_data.py --unihan DIR --baijiaxing BJX            # 重写 astrostudyui/src/components/xingming/data/kangxiStrokes.js
    python3 -I tools/export_xingming_data.py --unihan DIR --baijiaxing BJX --check    # 只核对现有文件与数据库推出的是否一致(不一致退出码 1)
    python3 -I tools/export_xingming_data.py --unihan DIR --baijiaxing BJX --report   # 打印一简对多繁 / 多部首字清单
(BJX = 中文维基文库《百家姓》页面的源码文本)

笔画口径(熊崎健翁《最新姓名学》1939 第 46 页所定,也是康熙字典的部首笔画):
- 一字的笔画 = 所属康熙部首的「本字」笔画 + 部首外笔画。偏旁按本字计:氵=水 4、艹=艸 6、忄=心 4、犭=犬 4、
  扌=手 4、王(玉部)=玉 5、礻=示 5、衤=衣 6、辶=辵 7、左阝=阜 8、右阝=邑 7、月作肉部=肉 6;这些全由部首号决定,不用逐个特判。
- 数字一至十按数值计(七 = 7、八 = 8、十 = 10),原书明言旧法把它们算作两画是错的。
- 简体字先换成繁体再数(简体本无康熙笔画);一简对多繁的字由页面让人选,这里只记全部候选与缺省。
  繁体候选不收扩展 B 及以后的字(挙、螭等三个字因此按字本身计)。
数据来源:Unihan 的 kRSUnicode(部首号.部首外笔画)、kKangXi(康熙字典页.位)、kTraditionalVariant(简→繁)、
kGB0 / kGB1 / kBigFive / kJis0(收字范围)。部首「本字」笔画是康熙二百一十四部的固定分段,写在 RADICAL_STROKE_SPANS。
kRSUnicode 有几组(一字几种归部 / 几种字形笔画)时,取与康熙字典同一归部的那组:康熙字典按部首、再按部首外笔画排字,
所以一字在康熙里的部首与部首外笔画 = 它前后最近的「只有一组 kRSUnicode、康熙实收」的字的那组;前后都对不上就取第一组。
(萬 = 艸 6 + 9、卿 = 卩 2 + 10、巡 = 巛 3 + 4 这类都由此定,不逐字特判。)

简→繁的缺省(一简对多繁时):
- 名字位置:与界面繁体显示同一套简→繁(opencc-js,大陆简体 → 台湾正体,逐字)的结果;它不在候选里时,
  字本身是正体字(在台湾大五码里)→ 按它本身,否则取候选里第一个在大五码里的。
- 姓氏位置:按《百家姓》(--baijiaxing 给维基文库录本的源码)—— 候选里在《百家姓》出现的那个(都出现取字本身);
  《百家姓》没收的姓:字本身是正体字就按它本身,否则同名字位置。
复姓也从《百家姓》后半解析(「万俟司馬」起,两字一姓;其间几组单姓按原文结构标在 BJX_SINGLE_GROUPS)。
"""
from __future__ import annotations

import argparse
import bisect
import json
import re
import shutil
import subprocess
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'astrostudyui' / 'src' / 'components' / 'xingming' / 'data' / 'kangxiStrokes.js'

# 康熙 214 部按笔画分段:(起部号, 止部号, 本字笔画)。总数 = 214。
RADICAL_STROKE_SPANS = [
	(1, 6, 1), (7, 29, 2), (30, 60, 3), (61, 94, 4), (95, 117, 5), (118, 146, 6), (147, 166, 7), (167, 175, 8),
	(176, 186, 9), (187, 194, 10), (195, 200, 11), (201, 204, 12), (205, 208, 13), (209, 210, 14), (211, 211, 15),
	(212, 213, 16), (214, 214, 17),
]
NUMERALS = {'一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10}
# 收字:国标(GB2312 / GB12345)、台湾大五码、日本 JIS 一级 —— 起名常用字都在这里面
SCOPE_FIELDS = ('kGB0', 'kGB1', 'kBigFive', 'kJis0')
# 《百家姓》复姓段(从「万俟司馬」起)里,这几组四字是四个单姓,不是两个复姓;「第五言福」= 复姓第五 + 单姓言、福
BJX_SINGLE_GROUPS = {'晉楚閆法', '汝鄢涂欽', '岳帥緱亢', '況後有琴', '商牟佘佴', '墨哈譙笪', '年愛陽佟'}


def radical_strokes(rad: int) -> int:
	for lo, hi, n in RADICAL_STROKE_SPANS:
		if lo <= rad <= hi:
			return n
	raise ValueError(f'部首号越界:{rad}')


def cp(tok: str) -> str:
	return chr(int(tok[2:].split('<')[0], 16))


def load(unihan: Path):
	fields = {}
	for name in ('Unihan_IRGSources.txt', 'Unihan_RadicalStrokeCounts.txt', 'Unihan_Variants.txt', 'Unihan_OtherMappings.txt', 'Unihan_DictionaryIndices.txt'):
		p = unihan / name
		if not p.exists():
			continue
		with p.open(encoding='utf-8') as fh:
			for line in fh:
				if not line.startswith('U+'):
					continue
				code, key, val = line.rstrip('\n').split('\t', 2)
				if key in ('kRSUnicode', 'kTraditionalVariant', 'kSimplifiedVariant', 'kGB0', 'kKangXi') or key in SCOPE_FIELDS:
					fields.setdefault(cp(code), {})[key] = val
	return fields


def parse_rs(tok: str):
	"""kRSUnicode 一组 → (部首号, 部首外笔画, 是否简化部首)。「'」「''」标简化 / 非康熙部首形。"""
	rad_s, res_s = tok.split('.')
	return int(rad_s.rstrip("'").rstrip('"')), int(res_s), ("'" in rad_s or '"' in rad_s)


def kangxi_loc(rec: dict):
	"""kKangXi 第一项 → (页, 位);末位 1 = 康熙未收(只是「应在此处」),返回 None。"""
	v = (rec or {}).get('kKangXi')
	if not v:
		return None
	page, rest = v.split()[0].split('.')
	if rest[2:] != '0':
		return None
	return int(page), int(rest[:2])


def kangxi_anchors(f: dict):
	"""康熙实收、且只有一组 kRSUnicode(非简化部首)的字:按康熙页.位排好,作定归部的锚。"""
	anchors = []
	for ch, rec in f.items():
		rs = rec.get('kRSUnicode', '')
		loc = kangxi_loc(rec)
		if loc is None or len(rs.split()) != 1:
			continue
		rad, res, simp = parse_rs(rs)
		if not simp:
			anchors.append((loc, rad, res))
	anchors.sort()
	return anchors, [a[0] for a in anchors]


def pick_rs(ch: str, f: dict, anchors) -> str | None:
	"""该字在康熙字典里的那组 kRSUnicode:几组时取与前后锚同部同笔画的那组,对不上取第一组。"""
	rs = f.get(ch, {}).get('kRSUnicode')
	if not rs:
		return None
	toks = rs.split()
	if len(toks) == 1:
		return toks[0]
	loc = kangxi_loc(f.get(ch))
	if loc is None:
		return toks[0]
	lst, keys = anchors
	i = bisect.bisect_left(keys, loc)
	near = {(a[1], a[2]) for a in (lst[i - 1] if i > 0 else None, lst[i] if i < len(lst) else None) if a}
	for tok in toks:
		rad, res, _ = parse_rs(tok)
		if (rad, res) in near:
			return tok
	return toks[0]


def radical_of(tok: str | None) -> int | None:
	return parse_rs(tok)[0] if tok else None


def kangxi_of(ch: str, tok: str | None) -> int | None:
	if ch in NUMERALS:
		return NUMERALS[ch]
	if not tok:
		return None
	rad, res, _ = parse_rs(tok)
	return radical_strokes(rad) + res


# 康熙二百一十四部的部首字(康熙部首符号 U+2F00… 按 Unicode 兼容分解即得对应的统一汉字)
RADICAL_CHARS = ''.join(unicodedata.normalize('NFKC', chr(0x2F00 + i)) for i in range(214))


def build(unihan: Path):
	f = load(unihan)
	scope = {ch for ch, rec in f.items() if any(k in rec for k in SCOPE_FIELDS)}
	trad = {}
	for ch in sorted(scope):
		tv = f[ch].get('kTraditionalVariant')
		if not tv:
			continue
		# 扩展 B 及以后的字不当候选:不在国标 / 大五码 / 日本标准字里,界面字体也显示不出
		# (Unihan 把挙、螭等三个字的繁体记成扩展区的类推字;去掉后这三个字按它本身计)
		opts = [cp(t) for t in tv.split()]
		opts = [o for o in opts if ord(o) <= 0xFFFF]
		if not opts or opts == [ch]:
			continue
		trad[ch] = opts
		scope.update(opts)
	strokes = {}
	radicals = {}
	multi_rs = []
	anchors = kangxi_anchors(f)
	for ch in sorted(scope):
		tok = pick_rs(ch, f, anchors)
		n = kangxi_of(ch, tok)
		if n is None:
			continue
		strokes[ch] = n
		radicals[ch] = radical_of(tok)
		rs = f.get(ch, {}).get('kRSUnicode', '')
		if len(rs.split()) > 1:
			multi_rs.append((ch, rs, tok))
	gb1 = ''.join(sorted((c for c, rec in f.items() if 'kGB0' in rec and 1601 <= int(rec['kGB0']) <= 5589), key=lambda c: int(f[c]['kGB0'])))
	return strokes, trad, multi_rs, gb1, f, radicals


def parse_baijiaxing(path: Path):
	"""维基文库《百家姓》源码 → (单姓列表, 复姓列表),繁体原文字形。"""
	raw = path.read_text(encoding='utf-8')
	m = re.search(r'<poem>(.*?)</poem>', raw, re.S)
	body = m.group(1) if m else raw
	body = re.sub(r'-\{zh:([^;}]*);[^}]*\}-', r'\1', body)          # -{zh:閻;zh-hans:阎;zh-hant:閻}- → 閻
	body = re.sub(r'-\{([^}]*)\}-', r'\1', body)                       # -{范}- → 范
	alts = {}
	def alt(mo):
		alts[mo.group(1)] = mo.group(2)
		return mo.group(1)
	body = re.sub(r'\{\{另\|([^|}]+)\|([^|}]+)\}\}', alt, body)          # {{另|栢|柏}} → 栢(异写另记)
	groups = [g for line in body.splitlines() for g in line.split('　') if g.strip()]
	groups = [g.strip() for g in groups if g.strip() != '百家姓終']
	single, compound = [], []
	in_compound = False
	for g in groups:
		if g.startswith('万俟'):
			in_compound = True
		if not in_compound or g in BJX_SINGLE_GROUPS:
			single.extend(list(g))
		elif g == '第五言福':
			compound.append('第五'); single.extend(['言', '福'])
		else:
			compound.extend(g[i:i + 2] for i in range(0, len(g), 2))
	single += [alts[c] for c in list(single) if c in alts]
	return single, compound


def opencc_defaults(chars: list, node: str) -> dict:
	"""界面繁体显示用的那套简→繁(opencc-js cn → tw)逐字结果。"""
	ui = ROOT / 'astrostudyui'
	js = (
		"const m=require('./node_modules/opencc-js/dist/umd/cn2t.js');const C=m.ConverterFactory?m:m.default;"
		"const v=C.ConverterFactory(...C.Locale.from.cn,...C.Locale.to.tw);"
		"const s=require('fs').readFileSync(0,'utf8');const o={};for(const c of [...s.trim()]){o[c]=v(c);}"
		"process.stdout.write(JSON.stringify(o));"
	)
	out = subprocess.run([node, '-e', js], cwd=ui, input=''.join(chars), capture_output=True, text=True, check=True)
	return json.loads(out.stdout)


def order_defaults(trad: dict, f: dict, node: str) -> dict:
	"""候选重排:第一位 = 名字位置缺省。"""
	cc = opencc_defaults(sorted(trad), node)
	out = {}
	for ch, opts in trad.items():
		big5 = [o for o in opts if 'kBigFive' in f.get(o, {})]
		first = cc.get(ch) if cc.get(ch) in opts else (ch if ch in big5 else (big5[0] if big5 else opts[0]))
		out[ch] = [first] + [o for o in opts if o != first]
	return out


def surname_picks(trad: dict, single: list, compound: list, f: dict) -> dict:
	"""单姓位置的简→繁缺省(与名字位置缺省不同时才记);复姓整体按 BJX_COMPOUND 的原文字形,不走这里。"""
	bjx = set(single)
	out = {}
	for ch, opts in trad.items():
		hit = [o for o in opts if o in bjx]
		if hit:
			pick = ch if ch in hit else hit[0]
		elif ch in opts and 'kBigFive' in f.get(ch, {}):
			pick = ch
		else:
			continue
		if pick != opts[0]:
			out[ch] = pick
	return out


def simp_of(ch: str, f: dict) -> str:
	sv = f.get(ch, {}).get('kSimplifiedVariant')
	if not sv:
		return ch
	opts = [cp(t) for t in sv.split()]
	return opts[0]


def render(strokes: dict, trad: dict, version: str, picks: dict, single: list, compound: list, gb1: str, f: dict, radicals: dict) -> str:
	groups = {}
	for ch, n in strokes.items():
		groups.setdefault(n, []).append(ch)
	g = {n: ''.join(sorted(chs)) for n, chs in sorted(groups.items())}
	t = {k: ''.join(v) for k, v in sorted(trad.items())}
	comp = [[c, ''.join(simp_of(x, f) for x in c)] for c in compound]
	rg = {}
	for ch, r in radicals.items():
		rg.setdefault(r, []).append(ch)
	rg = {r: ''.join(sorted(chs)) for r, chs in sorted(rg.items())}
	rstrokes = [radical_strokes(i + 1) for i in range(214)]
	return (
		'// 康熙笔画表(生成文件,勿手改 —— 改动回到 astropy/tools/export_xingming_data.py 重新生成,并过 xingmingData.test.js)。\n'
		'// 来源:Unicode 汉字数据库 Unihan(kRSUnicode 部首号 + 部首外笔画;部首按本字计;一字几组时按 kKangXi 取康熙字典里的那组)。一至十按数值计。\n'
		'// 许可:Unihan 数据按 Unicode License v3(© Unicode, Inc.);《百家姓》姓表取自中文维基文库录本(CC BY-SA 4.0)。全文见仓根 THIRD_PARTY_NOTICES.md。\n'
		'// TRAD_OF:简体 → 全部繁体候选,第一位 = 名字位置的缺省(字本身是正体字就用它本身,否则取在大五码里的那个);\n'
		'// SURNAME_PICK:姓氏位置缺省与之不同的字(按《百家姓》);BJX_SINGLE / BJX_COMPOUND:《百家姓》单姓 / 复姓(繁体原文, 复姓附简体写法)。\n'
		'// GB_LEVEL1:国标 GB2312 一级常用字 3755 个(按国标顺序),选名时按笔画列字只列这些。\n'
		'// RADICAL_CHARS / RADICAL_STROKES:康熙 214 部的部首字与本字笔画;RADICAL_GROUPS:部首号 → 该部的字(页面据此写出「江 = 水 4 + 3」)。\n'
		f'export const UNIHAN_VERSION = {json.dumps(version)};\n'
		f'export const STROKE_GROUPS = {json.dumps(g, ensure_ascii=False)};\n'
		f'export const TRAD_OF = {json.dumps(t, ensure_ascii=False)};\n'
		f'export const SURNAME_PICK = {json.dumps(dict(sorted(picks.items())), ensure_ascii=False)};\n'
		f'export const BJX_SINGLE = {json.dumps(''.join(single), ensure_ascii=False)};\n'
		f'export const BJX_COMPOUND = {json.dumps(comp, ensure_ascii=False)};\n'
		f'export const GB_LEVEL1 = {json.dumps(gb1, ensure_ascii=False)};\n'
		f'export const RADICAL_CHARS = {json.dumps(RADICAL_CHARS, ensure_ascii=False)};\n'
		f'export const RADICAL_STROKES = {json.dumps(rstrokes)};\n'
		f'export const RADICAL_GROUPS = {json.dumps(rg, ensure_ascii=False)};\n'
	)


def main(argv=None) -> int:
	ap = argparse.ArgumentParser()
	ap.add_argument('--unihan', required=True, type=Path)
	ap.add_argument('--baijiaxing', required=True, type=Path)
	ap.add_argument('--version', default='18.0.0')
	ap.add_argument('--node', default=shutil.which('node') or 'node')
	ap.add_argument('--check', action='store_true')
	ap.add_argument('--report', action='store_true')
	a = ap.parse_args(argv)
	strokes, trad, multi_rs, gb1, f, radicals = build(a.unihan)
	single, compound = parse_baijiaxing(a.baijiaxing)
	trad = order_defaults(trad, f, a.node)
	picks = surname_picks(trad, single, compound, f)
	if a.report:
		amb = {k: v for k, v in trad.items() if len(v) > 1 and len({strokes.get(x) for x in v}) > 1}
		print(f'收字 {len(strokes)};简→繁 {len(trad)} 字,其中笔画不同的一简对多繁 {len(amb)} 字;多部首字 {len(multi_rs)}')
		print(f'百家姓 单姓 {len(single)} 复姓 {len(compound)};一级字 {len(gb1)};姓氏缺省另取 {len(picks)} 字:', picks)
		print('复姓', ' '.join(compound))
		for k, v in amb.items():
			print(k, ''.join(v), [strokes.get(x) for x in v], '姓:' + picks.get(k, ''))
		return 0
	text = render(strokes, trad, a.version, picks, single, compound, gb1, f, radicals)
	if a.check:
		cur = OUT.read_text(encoding='utf-8') if OUT.exists() else ''
		if cur != text:
			print('kangxiStrokes.js 与 Unihan 推出的不一致,请重新生成')
			return 1
		print('kangxiStrokes.js 一致')
		return 0
	OUT.parent.mkdir(parents=True, exist_ok=True)
	OUT.write_text(text, encoding='utf-8')
	print(f'写出 {OUT}({len(strokes)} 字,{len(text.encode("utf-8"))} 字节)')
	return 0


if __name__ == '__main__':
	sys.exit(main())
