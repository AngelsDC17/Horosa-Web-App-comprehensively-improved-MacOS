# -*- coding: utf-8 -*-
"""重新抓取精度核验用的两份外部基准(要联网;平时不用跑,测试只读 tests/fixtures/accuracy/ 里的定稿)。

用法(在 Horosa-Web/astropy 下):
  python3 tools/fetch_accuracy_refs.py jpl [输出路径]
      JPL Horizons 地心位置,十个天体 × 两张表,共 20 次请求,每次间隔 1 秒。
  python3 tools/fetch_accuracy_refs.py hko <下载目录> [输出路径]
      香港天文台 1901–2100 年公历农历对照表。下载目录里缺哪一年的文件就先下载哪一年,再从中抽出每个农历月首与节气的日期。
缺省输出到 tests/fixtures/accuracy/ 下的同名文件。重新抓取后先跑 tests/test_accuracy_external_refs.py,再重新生成报告。
"""
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request
from datetime import date

HERE = os.path.dirname(os.path.abspath(__file__))
FIXTURES = os.path.join(HERE, '..', 'tests', 'fixtures', 'accuracy')
USER_AGENT = 'accuracy-reference-fetch/1.0'

# ---------- JPL Horizons ----------
HORIZONS_API = 'https://ssd.jpl.nasa.gov/api/horizons.api'
BODIES = {'Sun': '10', 'Moon': '301', 'Mercury': '199', 'Venus': '299', 'Mars': '4',
          'Jupiter': '5', 'Saturn': '6', 'Uranus': '7', 'Neptune': '8', 'Pluto': '9'}
# 外行星取系统质心(5–9),与星历库缺省一致
QUERY = {'EPHEM_TYPE': 'OBSERVER', 'CENTER': '500@399', 'TLIST_TYPE': 'JD', 'TIME_TYPE': 'TT',
         'ANG_FORMAT': 'DEG', 'EXTRA_PREC': 'YES', 'CSV_FORMAT': 'YES', 'OBJ_DATA': 'NO', 'MAKE_EPHEM': 'YES'}


def _jd_j2000_plus_years(y):
    return round(2451545.0 + (y - 2000) * 365.25, 1)


EPOCH_A = [_jd_j2000_plus_years(y) for y in range(-3000, 3001, 100)]
EPOCH_B = [_jd_j2000_plus_years(y) for y in range(1900, 2101, 5)]


def _horizons(command, tlist, quantities):
    params = {'format': 'json', 'COMMAND': "'%s'" % command, 'QUANTITIES': "'%s'" % quantities,
              'TLIST': "'%s'" % ' '.join('%.1f' % t for t in tlist)}
    params.update({k: "'%s'" % v for k, v in QUERY.items()})
    req = urllib.request.Request(HORIZONS_API + '?' + urllib.parse.urlencode(params), headers={'User-Agent': USER_AGENT})
    with urllib.request.urlopen(req, timeout=120) as resp:
        data = json.load(resp)
    text = data['result']
    body = text[text.index('$$SOE') + 5:text.index('$$EOE')]
    rows = []
    for line in body.strip().splitlines():
        cols = [c.strip() for c in line.split(',')]
        nums = [c for c in cols[1:] if c and c not in ('*', 'C', 'N', 'A', 'm', 'r', 'e', 't', 's')]
        rows.append((cols[0], float(nums[-2]), float(nums[-1])))
    if len(rows) != len(tlist):
        raise RuntimeError('row count %d != %d for %s' % (len(rows), len(tlist), command))
    eph = re.search(r'Target body name:.*\{source:\s*([^}]+)\}', text)
    eop = re.search(r'EOP coverage\s*:\s*DATA-BASED\s+(\S+)\s+TO\s+(\S+)', text)
    meta = {'ephemeris': eph.group(1).strip() if eph else None,
            'eopCoverage': [eop.group(1).rstrip('.'), eop.group(2).rstrip('.')] if eop else None}
    rows = [{'jdTT': t, 'label': r[0], 'a': r[1], 'b': r[2]} for t, r in zip(sorted(tlist), rows)]
    return rows, data.get('signature'), meta


def fetch_jpl(out_path):
    out = {'source': 'JPL Horizons API (ssd.jpl.nasa.gov/api/horizons.api)', 'center': '500@399 (geocentric)',
           'timeScale': 'TT', 'fetchedAt': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
           'query': dict(QUERY),
           'epochNote': 'J2000.0 TT plus whole multiples of 365.25 days. Horizons date labels use the Julian '
                        'calendar before 1582-10-15 and the Gregorian calendar after; "b" marks BC (historical numbering).',
           'tableA': {'quantity': '1 (astrometric RA/Dec, ICRF)', 'epochs': EPOCH_A, 'bodies': {}},
           'tableB': {'quantity': '31 (apparent ecliptic-of-date lon/lat, IAU76/80)', 'epochs': EPOCH_B, 'bodies': {}}}
    for name, cmd in BODIES.items():
        for table, epochs, q in (('tableA', EPOCH_A, '1'), ('tableB', EPOCH_B, '31')):
            rows, sig, meta = _horizons(cmd, epochs, q)
            out[table]['bodies'][name] = {'command': cmd, 'rows': rows}
            out['signature'] = sig
            if meta['ephemeris']:
                out['ephemeris'] = meta['ephemeris']
            if table == 'tableB' and meta['eopCoverage']:
                out['eopCoverage'] = meta['eopCoverage']
            time.sleep(1.0)
        print(name, 'ok', flush=True)
    _write(out_path, out)


# ---------- 香港天文台 ----------
HKO_URL = 'https://www.hko.gov.hk/tc/gts/time/calendar/text/files/T%dc.txt'
HKO_FIRST, HKO_LAST = 1901, 2100
TRAD2SIMP = {'驚蟄': '惊蛰', '穀雨': '谷雨', '小滿': '小满', '芒種': '芒种', '處暑': '处暑'}
HKO_MONTH_NUM = {'正月': 1, '二月': 2, '三月': 3, '四月': 4, '五月': 5, '六月': 6, '七月': 7, '八月': 8,
                 '九月': 9, '十月': 10, '十一月': 11, '十二月': 12}
HKO_LINE = re.compile(r'^(\d{4})年(\d{1,2})月(\d{1,2})日\s+(\S+)\s+星期\S\s*(\S*)')


def _read_hko_year(folder, year):
    path = os.path.join(folder, 'T%dc.txt' % year)
    if not os.path.exists(path):
        req = urllib.request.Request(HKO_URL % year, headers={'User-Agent': USER_AGENT})
        with urllib.request.urlopen(req, timeout=60) as resp:
            raw = resp.read()
        with open(path, 'wb') as fh:
            fh.write(raw)
        time.sleep(0.3)
    with open(path, 'rb') as fh:
        raw = fh.read()
    for enc in ('utf-8-sig', 'big5hkscs'):
        try:
            return raw.decode(enc)
        except UnicodeDecodeError:
            continue
    raise RuntimeError('cannot decode %s' % path)


def fetch_hko(folder, out_path):
    os.makedirs(folder, exist_ok=True)
    months, terms = {}, {}
    for year in range(HKO_FIRST, HKO_LAST + 1):
        for raw in _read_hko_year(folder, year).splitlines():
            m = HKO_LINE.match(raw.strip())
            if not m:
                continue
            d = date(int(m.group(1)), int(m.group(2)), int(m.group(3))).isoformat()
            lunar, term = m.group(4), m.group(5)
            if lunar.endswith('月'):
                leap = lunar.startswith('閏')
                months[d] = (HKO_MONTH_NUM[lunar[1:] if leap else lunar], 1 if leap else 0)
            if term:
                terms[d] = TRAD2SIMP.get(term, term)
    out = {'source': 'Hong Kong Observatory, Gregorian-Lunar Calendar Conversion Tables 1901-2100 '
                     '(https://www.hko.gov.hk/tc/gts/time/conversion.htm)',
           'note': 'Derived facts only: the Gregorian date of each lunar month start (month number, leap flag) and '
                   'of each of the 24 solar terms. HKO tables use Hong Kong time; summer-time years are noted in the '
                   'source tables.',
           'fetched': date.today().isoformat(),
           'range': ['%d-01-01' % HKO_FIRST, '%d-12-31' % HKO_LAST],
           'monthStarts': [[d, m, leap] for d, (m, leap) in sorted(months.items())],
           'solarTerms': [[d, name] for d, name in sorted(terms.items())]}
    _write(out_path, out)


def _write(path, obj):
    with open(path, 'w', encoding='utf-8') as fh:
        json.dump(obj, fh, ensure_ascii=False, separators=(',', ':'))
    print(path)


def main(argv):
    if len(argv) >= 1 and argv[0] == 'jpl':
        fetch_jpl(argv[1] if len(argv) > 1 else os.path.join(FIXTURES, 'jpl_horizons_reference.json'))
    elif len(argv) >= 2 and argv[0] == 'hko':
        fetch_hko(argv[1], argv[2] if len(argv) > 2 else os.path.join(FIXTURES, 'hko_calendar_1901_2100.json'))
    else:
        print(__doc__)
        return 2
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
