"""灵签签谱数据生成:从典籍库(astrostudy/dianji/data/dianji.sqlite)里的签书机械解析出逐签结构,写成前端数据文件。

用法(在 Horosa-Web/astropy 下):
    PYTHONPATH=. python3 tools/export_lingqian_data.py            # 重写 astrostudyui/src/components/lingqian/data/lingqianSets.js
    PYTHONPATH=. python3 tools/export_lingqian_data.py --check    # 只核对现有文件与库是否一致(不一致退出码 1)
    PYTHONPATH=. python3 tools/export_lingqian_data.py --report   # 打印逐签解析报告

收的签谱(都在典籍库里,出处与许可见各书元数据;CC BY-SA 4.0,派生数据同许可):
- guandi   關聖帝君靈籤(维基文库录本,一百签):签题(序号 / 干支 / 签等)、典故、签诗、聖意、東坡解、碧仙註、解曰、釋義、占驗、故事;
  录本里夹着两种非正文:「〔来源此处未录入〕」= 该段缺,按缺处理;「甲■乙」形的校记(别本异文)单收进 notes,不混进正文。
- jiangdong 護國嘉濟江東王靈籤(正統道藏本,一百签):签诗、解曰、聖意(诗与关帝签同源,注文是道藏本自己的)。
- hongen   洪恩靈濟真君靈籤(正統道藏本):签等、签诗。
- zhusheng 靈濟真君注生堂靈籤(正統道藏本,专占生育):签等、签诗。
道藏本原书无句读,签诗按七言四句切开(整首恰 28 字才切,否则原样一段)。
解析不出的签(缺签诗 / 序号不连续)整套不收,宁缺不错 —— 验收见 astrostudyui 的 lingqianData.test.js。
"""
from __future__ import annotations

import json
import re
import sqlite3
import sys
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DB = ROOT / 'astropy' / 'astrostudy' / 'dianji' / 'data' / 'dianji.sqlite'
OUT = ROOT / 'astrostudyui' / 'src' / 'components' / 'lingqian' / 'data' / 'lingqianSets.js'

CN_DIGITS = {'〇': 0, '零': 0, '一': 1, '二': 2, '兩': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9}
GRADES = ['上上大吉', '上上', '大吉', '上吉', '中吉', '下吉', '上平', '中平', '下平', '中下', '下下', '上大吉', '中', '下', '吉', '平', '凶', '上', '中上', '平平']
GRADES_SORTED = sorted(set(GRADES), key=len, reverse=True)
MISSING = '〔来源此处未录入〕'
SECTION_LABELS = {'聖意': 'shengyi', '東坡解': 'dongpo', '碧仙註': 'bixian', '碧仙': 'bixian', '解曰': 'jieyue', '釋義': 'shiyi', '占驗': 'zhanyan', '故事及記載': 'gushi'}
STEMS = '甲乙丙丁戊己庚辛壬癸'


def cn_num(s: str) -> int:
    s = s.strip()
    if s.isdigit():
        return int(s)
    if not s:
        return 0
    total, cur = 0, 0
    for ch in s:
        if ch == '百':
            total += (cur or 1) * 100
            cur = 0
        elif ch == '十':
            total += (cur or 1) * 10
            cur = 0
        elif ch in CN_DIGITS:
            cur = CN_DIGITS[ch]
        else:
            return -1
    return total + cur


def decode(blob):
    try:
        return json.loads(zlib.decompress(blob).decode('utf-8'))
    except Exception:
        return json.loads(blob)


def connect():
    return sqlite3.connect(f'file:{DB}?mode=ro&immutable=1', uri=True)


def book_meta(c, book_id):
    # 键名避开界面字串提取器认的显示键(name / title / text …):签文与书名照原文,不进英文待译批次
    row = c.execute('select provider, license, license_url, source_url, edition from book where id=?', (book_id,)).fetchone()
    if not row:
        raise SystemExit(f'典籍库里没有 {book_id}')
    return dict(zip(['provider', 'license', 'licenseUrl', 'sourceUrl', 'edition'], row))


def chapters(c, book_id):
    return [(idx, title, decode(blob)) for idx, title, blob in c.execute('select idx, title, reading from chapter where book_id=? order by idx', (book_id,))]


def block_text(b) -> str:
    if b.get('k') == 'v':
        return '\n'.join(b.get('lines') or [])
    return b.get('t') or ''


def split_grade(rest: str):
    for g in GRADES_SORTED:
        if rest.endswith(g):
            return rest[: -len(g)], g
    return rest, ''


HAN_LINE_RE = re.compile(r'[㐀-鿿豈-﫿\U00020000-\U0003134f]{4,9}')


def verse_lines(text: str):
    """一段签诗 → 四句(去掉句末标点);拆不成四句返回 None。"""
    parts = [p for p in re.split(r'[。，,、；;！!？?\s　]+', text) if p]
    if len(parts) == 4:
        return parts
    joined = ''.join(parts)
    if len(joined) == 28 and re.fullmatch(r'[㐀-鿿豈-﫿\U00020000-\U0003134f]+', joined):
        return [joined[i:i + 7] for i in range(0, 28, 7)]
    return None


FENLEI_KEYS = ['功名', '六甲', '求財', '婚姻', '農牧', '失物', '生意', '丁口', '出行', '疾病', '官司', '時運']
FENLEI_RE = re.compile('(' + '|'.join(FENLEI_KEYS) + ')：')


def parse_fenlei(text: str):
    """录本聖意后附的分类断(「功名:…六甲:…求財:…」连排一段)→ {类: 断语};不是这种段返回 None。"""
    hits = list(FENLEI_RE.finditer(text))
    if len(hits) < 3 or hits[0].start() != 0:
        return None
    out = {}
    for i, m in enumerate(hits):
        end = hits[i + 1].start() if i + 1 < len(hits) else len(text)
        val = re.sub(r'[\s\u3000]+', ' ', text[m.end():end]).strip()
        if val:
            out[m.group(1)] = val
    return out


# ── 關聖帝君靈籤(维基文库录本)───────────────────────────────────────

def parse_guandi(c):
    meta = book_meta(c, 'ws-guandi-lingqian')
    signs, problems = [], []
    for idx, _title, blocks in chapters(c, 'ws-guandi-lingqian'):
        sign = {'no': idx + 1, 'stems': '', 'grade': '', 'story': '', 'verse': [], 'notes': []}
        head = blocks[0] if blocks else {}
        m = re.match(r'^第(.+?)[籤簽](.*)$', head.get('t') or '')
        if not m:
            problems.append((idx + 1, f'签题读不出: {head}'))
            continue
        no = cn_num(m.group(1))
        if no != idx + 1:
            problems.append((idx + 1, f'签号 {m.group(1)} → {no}'))
        rest, grade = split_grade(m.group(2).strip())
        sign['grade'] = grade
        if len(rest) == 2 and rest[0] in STEMS and rest[1] in STEMS:
            sign['stems'] = rest
        elif rest:
            problems.append((idx + 1, f'签题余字 {rest!r}'))
        section = None
        body = {}
        for b in blocks[1:]:
            kind = b.get('k')
            text = block_text(b).strip()
            if not text:
                continue
            # 段名:h 标题 / 「聖意:」/ 「校记 段名」(录本把校记与段名排在同一行)
            label = None
            if kind == 'h' and b.get('lv') == 2 and text in SECTION_LABELS:
                label = text
            else:
                mm = re.fullmatch(r'(?:(.*■.*?)[　 ])?(聖意|東坡解|碧仙註|碧仙|解曰|釋義|占驗|故事及記載)[：:]?', text)
                if mm and (kind == 'p' or kind == 'h'):
                    if mm.group(1):
                        sign['notes'].append({'at': section or 'verse', 'v': mm.group(1)})
                    label = mm.group(2)
            if label:
                section = SECTION_LABELS[label]
                body.setdefault(section, [])
                continue
            # 「■張文遠求官」= 录本给故事条目标题加的记号(h3 或 p 都有);「內■裏」= 校记(两边都有字)
            if re.fullmatch(r'■[^■]{1,16}', text) or (kind == 'h' and b.get('lv') == 3 and '■' not in text):
                body.setdefault(section or 'gushi', []).append('【' + text.lstrip('■').strip() + '】')
                continue
            if text == '■':
                continue
            if kind == 'v':
                lines = [ln for ln in (b.get('lines') or []) if ln]
                note_lines = [ln for ln in lines if '■' in ln]
                if note_lines and len(note_lines) == len(lines) or (lines and lines[0] == '■'):
                    for ln in lines:
                        if '■' in ln and ln != '■':
                            sign['notes'].append({'at': section or 'verse', 'v': ln})
                    rest_lines = [ln for ln in lines if '■' not in ln]
                    if rest_lines and section:
                        body.setdefault(section, []).append('\n'.join(rest_lines))
                    continue
            if '■' in text and kind == 'p' and '\n' in text:
                lines = text.split('\n')
                heads = []
                while lines and re.fullmatch(r'■[^■]{1,16}', lines[0]):
                    heads.append(lines.pop(0))
                # 「■故事标题\n(■又一标题\n)故事正文…」:标题与正文排在同一块,标题照条目标题收,正文进本段
                if heads and lines and not any('■' in ln for ln in lines):
                    tgt = section or 'gushi'
                    for h in heads:
                        body.setdefault(tgt, []).append('【' + h.lstrip('■').strip() + '】')
                    body[tgt].append('\n'.join(lines))
                    continue
                lines = text.split('\n')
                # 单独一行「■」隔开同一段的两个本子(与诗块「■」起首同一记号):两本都收,记号不进正文
                if section and '■' in lines and not any('■' in ln for ln in lines if ln != '■'):
                    body.setdefault(section, []).append('\n'.join(ln for ln in lines if ln != '■'))
                    continue
            # 「■故事标题。故事正文…」排成一行(第九十七签)
            sm = re.fullmatch(r'■([^■。\n]{1,16})。([^■]+)', text) if kind == 'p' else None
            if sm:
                tgt = section or 'gushi'
                body.setdefault(tgt, []).append('【' + sm.group(1).strip() + '】')
                body[tgt].append(sm.group(2))
                continue
            if '■' in text:
                sign['notes'].append({'at': section or 'verse', 'v': text})
                continue
            if text == MISSING:
                body.setdefault(section or '_', [])
                continue
            if section is None and re.match(r'[(（]', text):
                # 签诗前的词语小注(「(崔巍指高峻崎嶇)」),归校注
                sign['notes'].append({'at': 'verse', 'v': text})
                continue
            if section is None:
                if not sign['story'] and not sign['verse'] and kind == 'p' and verse_lines(text) is None:
                    sign['story'] = text
                    continue
                if not sign['verse']:
                    vl = verse_lines(text if kind == 'p' else ' '.join(b.get('lines') or []))
                    if vl:
                        # 录本在个别句首夹了释字注「(曩同昔)」:注挪进校记,句子只留签诗本文
                        clean = []
                        for ln in vl:
                            gm = re.match(r'^[(（]([^)）]{1,12})[)）](.+)$', ln)
                            if gm:
                                sign['notes'].append({'at': 'verse', 'v': gm.group(1)})
                                ln = gm.group(2)
                            clean.append(ln)
                        sign['verse'] = clean
                        continue
                problems.append((idx + 1, f'签诗前多出一段 {text[:30]!r}'))
                continue
            body.setdefault(section, []).append(text)
        for key, parts in body.items():
            if key == '_':
                continue
            parts = [p for p in parts if p and p != MISSING]
            keep = []
            for part in parts:
                fl = parse_fenlei(part)
                if fl:
                    sign.setdefault('fenlei', {}).update(fl)
                else:
                    keep.append(part)
            parts = keep
            if key == 'gushi' and all(re.fullmatch(r'【[^】]*】', p) for p in parts):
                parts = []   # 录本只留了故事标题、没有故事正文 —— 按缺处理
            if parts:
                sign[key] = '\n'.join(parts)
        bad_lines = [ln for ln in sign['verse'] if not HAN_LINE_RE.fullmatch(ln)]
        if bad_lines:
            problems.append((idx + 1, f'签诗句夹了非汉字 {bad_lines!r}'))
        if len(sign['verse']) != 4:
            problems.append((idx + 1, '签诗不是四句'))
        if not sign['grade']:
            problems.append((idx + 1, '无签等'))
        for k in ('story', 'shengyi', 'dongpo', 'bixian', 'jieyue', 'shiyi', 'zhanyan', 'gushi'):
            if '■' in (sign.get(k) or ''):
                problems.append((idx + 1, f'{k} 里有 ■'))
        if not sign['notes']:
            del sign['notes']
        signs.append(sign)
    return {'key': 'guandi', 'book': '關聖帝君靈籤', 'count': len(signs), 'source': meta, 'fields': ['story', 'shengyi', 'dongpo', 'bixian', 'jieyue', 'shiyi', 'zhanyan', 'gushi'], 'signs': signs}, problems


# ── 正統道藏本(无句读)───────────────────────────────────────────

def dz_text(c, book_id):
    out = []
    for _idx, _t, blocks in chapters(c, book_id):
        for b in blocks:
            t = block_text(b)
            if t:
                out.append(t)
    return '\n'.join(out)


def parse_jiangdong(c):
    meta = book_meta(c, 'kr5g0114')
    txt = dz_text(c, 'kr5g0114')
    # 「第N / 诗(28 字) / 解曰… / 聖意…」
    parts = re.split(r'\n第([一二三四五六七八九十百]+)\n', '\n' + txt)
    signs, problems = [], []
    seq = 0
    for i in range(1, len(parts), 2):
        no = cn_num(parts[i])
        seq += 1
        if no != seq:
            problems.append((seq, f'签号 {parts[i]} → {no}'))
        chunk = parts[i + 1].replace('\n', '')
        # 末签之后是卷末题名(「護國嘉濟江東王靈籖」),不属聖意
        if i + 2 >= len(parts):
            chunk = re.sub(r'護國嘉濟江東王靈[籤籖签]$', '', chunk)
        # 第三十九签原书「聖意」刻作「聖息」
        m = re.match(r'^(.*?)解曰(.*?)聖[意息](.*)$', chunk)
        if not m:
            problems.append((no, f'读不出 解曰 / 聖意: {chunk[:40]}'))
            continue
        vl = verse_lines(m.group(1))
        if not vl:
            problems.append((no, f'签诗不是 28 字: {m.group(1)!r}'))
            vl = []
        signs.append({'no': no, 'grade': '', 'verse': vl, 'jieyue': m.group(2), 'shengyi': m.group(3)})
    return {'key': 'jiangdong', 'book': '護國嘉濟江東王靈籤', 'count': len(signs), 'source': meta, 'fields': ['jieyue', 'shengyi'], 'signs': signs}, problems


def parse_dz_simple(c, book_id, key, name):
    meta = book_meta(c, book_id)
    txt = dz_text(c, book_id)
    # 「第N籤 签等 / 诗四句」或「第N 签等 / …」;签等偶被全角空格拆开(「第四十中 平」= 中平、「第五十籤上 上吉」),去空格后照录
    pat = re.compile(r'^第([一二三四五六七八九十百]+)[籤签]?(.*)$')
    signs, problems = [], []
    cur = None
    for ln in txt.split('\n'):
        ln = ln.strip()
        m = pat.match(ln)
        if m and cn_num(m.group(1)) > 0:
            grade = re.sub(r'[\s\u3000籤签]', '', m.group(2))
            if len(grade) <= 4:
                if cur:
                    signs.append(cur)
                cur = {'no': cn_num(m.group(1)), 'grade': grade, 'raw': []}
                continue
        if cur is not None and ln:
            cur['raw'].append(ln)
    if cur:
        signs.append(cur)
    out = []
    for n, s in enumerate(signs, 1):
        if s['no'] != n:
            problems.append((n, f'签号不连续:读到 {s["no"]}'))
        verse = []
        for ln in s['raw']:
            vl = []
            for p in re.split(r'[\u3000 ]+', ln):
                if len(p) == 14:   # 两句连排(注生堂第五十五签首行)
                    vl += [p[:7], p[7:]]
                elif p:
                    vl.append(p)
            if vl and all(len(p) == 7 for p in vl):
                verse += vl
            if len(verse) >= 4:
                break
        if len(verse) != 4:
            problems.append((s['no'], f'签诗不是四句: {s["raw"][:3]}'))
        out.append({'no': s['no'], 'grade': s['grade'], 'verse': verse[:4]})
    return {'key': key, 'book': name, 'count': len(out), 'source': meta, 'fields': [], 'signs': out}, problems


def build():
    c = connect()
    sets, report = [], {}
    for fn in (parse_guandi, parse_jiangdong,
               lambda c: parse_dz_simple(c, 'kr5g0110', 'hongen', '洪恩靈濟真君靈籤'),
               lambda c: parse_dz_simple(c, 'kr5g0111', 'zhusheng', '靈濟真君注生堂靈籤')):
        data, problems = fn(c)
        report[data['key']] = problems
        sets.append(data)
    return sets, report


HEADER = '''// 灵签签谱(随附典籍库 dianji.sqlite 里四部签书的机械解析结果,生成文件,勿手改 —— 改动回到底本重新生成,并过 lingqianData.test.js)。
// 签文照原书字形(繁体 / 道藏本字)保真;界面「简体」显示在运行时转换,存档 / 发给 AI 的签文仍是原文。
// 出处与许可逐套写在 source 里(维基文库录本 / 正統道藏涵芬樓影印本经 Kanripo 整理,CC BY-SA 4.0;本文件为其派生数据,同许可)。
'''


def render(sets) -> str:
    body = json.dumps(sets, ensure_ascii=False, separators=(',', ':'))
    return HEADER + 'export const LINGQIAN_SETS = ' + body + ';\n'


def main(argv):
    sets, report = build()
    bad = {k: v for k, v in report.items() if v}
    if '--report' in argv or bad:
        for k, v in report.items():
            print(f'{k}: {len(v)} 处问题')
            for p in v[:60]:
                print('   ', p)
    if '--report' in argv:
        return 1 if bad else 0   # 只打印报告,不写文件
    if bad and '--allow-problems' not in argv:
        print('有解析问题,未写出', file=sys.stderr)
        return 1
    text = render(sets)
    if '--check' in argv:
        cur = OUT.read_text(encoding='utf-8') if OUT.exists() else ''
        if cur != text:
            print('lingqianSets.js 与典籍库不一致,请重跑生成', file=sys.stderr)
            return 1
        print('一致')
        return 0
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(text, encoding='utf-8')
    print(f'写出 {OUT}({len(text.encode("utf-8"))} 字节):' + ' · '.join(f'{s["key"]} {s["count"]} 签' for s in sets))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
