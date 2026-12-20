# -*- coding: utf-8 -*-
"""对外部权威基准的精度核验(单一实现:测试 tests/test_accuracy_external_refs.py 与报告生成器 tools/accuracy_report.py 共用)。

基准数据在 tests/fixtures/accuracy/:
- jpl_horizons_reference.json:JPL Horizons 地心位置。历元 = J2000.0 前后整数个 365.25 日:
  表 A = 天体测量 ICRF 赤经赤纬(公元前 3002 年 12 月 – 公元 3000 年 1 月,每 36525 日);
  表 B = 视位置当日黄经黄纬(1899-12-31 – 2100-01-01,每 1826.25 日)。时间一律力学时(TT),避开 ΔT 模型差。
- hko_calendar_1901_2100.json:香港天文台 1901 – 2100 年公历农历对照表里每个农历月首与 24 节气的公历日期。
两份都由 tools/fetch_accuracy_refs.py 抓取生成(要联网,平时不用跑)。

比的是排盘实际走的路径:星历 = flatlib 的 Swiss Ephemeris 缺省标志(随包星历文件);农历 = astrostudy.jieqi.NongLi;节气 = YearJieQi。
"""
import json
import math
import os
from datetime import date, datetime, timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
FIXTURES = os.path.join(HERE, '..', 'tests', 'fixtures', 'accuracy')

MONTH_NUM = {'正月': 1, '二月': 2, '三月': 3, '四月': 4, '五月': 5, '六月': 6, '七月': 7, '八月': 8,
             '九月': 9, '十月': 10, '冬月': 11, '腊月': 12}
# 民国 1914 – 1928 年的官方历书按北京地方平时(东经 116°25′,UTC+7:45:40)推算;1929 年起改用东经 120° 标准时
BEIJING_LMT_OFFSET = timedelta(hours=7, minutes=45, seconds=40)
UTC8 = timedelta(hours=8)
NEAR_MIDNIGHT_SECONDS = 120          # 事件离日界不到 2 分钟:秒级差异(远期还有 ΔT 预报不确定度)就能跨日
OLD_METHOD_SECONDS = 15 * 60         # 1912 – 1913 年旧法历书:与现代星历的差在十几分钟以内
GREGORIAN_START_JD = 2299160.5       # 1582-10-15 0h;此前按儒略历纪日(与 Horizons 的日期标注一致)


def load_fixture(name):
    with open(os.path.join(FIXTURES, name), encoding='utf-8') as fh:
        return json.load(fh)


def _sep_arcsec(a1, b1, a2, b2):
    a1, b1, a2, b2 = (math.radians(x) for x in (a1, b1, a2, b2))
    c = math.sin(b1) * math.sin(b2) + math.cos(b1) * math.cos(b2) * math.cos(a1 - a2)
    s = math.hypot(math.cos(b2) * math.sin(a1 - a2),
                   math.cos(b1) * math.sin(b2) - math.sin(b1) * math.cos(b2) * math.cos(a1 - a2))
    return math.degrees(math.atan2(s, c)) * 3600.0


def calendar_date(jd):
    """历元的历法日期 (年, 月, 日);年为天文纪年(0 = 公元前 1 年)。1582-10-15 前用儒略历。"""
    import swisseph
    cal = swisseph.JUL_CAL if jd < GREGORIAN_START_JD else swisseph.GREG_CAL
    y, m, d, _ = swisseph.revjul(jd, cal)
    return int(y), int(m), int(d)


def default_models():
    """星历库缺省的岁差 / 章动 / 参考架偏差模型名(从库自带常量反查,库升级换了缺省就会跟着变)。"""
    import swisseph
    out = {}
    for key, prefix in (('precession', 'MOD_PREC_'), ('nutation', 'MOD_NUT_'), ('bias', 'MOD_BIAS_')):
        want = getattr(swisseph, prefix + 'DEFAULT')
        names = [n[len(prefix):] for n in dir(swisseph)
                 if n.startswith(prefix) and 'DEFAULT' not in n and getattr(swisseph, n) == want]
        out[key] = names[0] if names else str(want)
    out['library'] = getattr(swisseph, 'version', '')
    return out


def _in_window(jd, window):
    if not window:
        return False
    lo, hi = (datetime.strptime(x, '%Y-%b-%d') for x in window)
    y, m, d = calendar_date(jd)
    return jd >= GREGORIAN_START_JD and lo.date() <= date(y, m, d) <= hi.date()


def compare_ephemeris(ref=None):
    """返回 {'astrometric': {body: stats}, 'apparent': {body: stats}, 'apparentRotation': [...], 'models': {...}}。

    apparentRotation 逐历元给出十个天体黄经差的均值(两边坐标系的共同转动)、极差、扣掉均值后的最大残差、
    最大黄纬差,以及该历元是否落在 Horizons 有地球定向实测数据的年份(inEop)。"""
    import swisseph
    from flatlib.ephem import swe as fswe
    fswe.ensureEphePath()
    ref = ref or load_fixture('jpl_horizons_reference.json')
    ids = {'Sun': swisseph.SUN, 'Moon': swisseph.MOON, 'Mercury': swisseph.MERCURY, 'Venus': swisseph.VENUS,
           'Mars': swisseph.MARS, 'Jupiter': swisseph.JUPITER, 'Saturn': swisseph.SATURN,
           'Uranus': swisseph.URANUS, 'Neptune': swisseph.NEPTUNE, 'Pluto': swisseph.PLUTO}
    flag_a = (swisseph.FLG_SWIEPH | swisseph.FLG_EQUATORIAL | swisseph.FLG_J2000 | swisseph.FLG_ICRS
              | swisseph.FLG_NOABERR | swisseph.FLG_NOGDEFL)
    flag_b = fswe.SEDEFAULT_FLAG
    out = {'astrometric': {}, 'apparent': {}, 'apparentRotation': [], 'models': default_models(),
           'reference': {k: ref.get(k) for k in ('ephemeris', 'eopCoverage', 'fetchedAt')}}
    dlon_by_epoch = {}
    dlat_by_epoch = {}
    for key, table, flag in (('astrometric', 'tableA', flag_a), ('apparent', 'tableB', flag_b)):
        for body, blob in ref[table]['bodies'].items():
            errs = []
            fallback = 0
            for row in blob['rows']:
                xx, ret = swisseph.calc(row['jdTT'], ids[body], flag)[:2]
                if not (ret & swisseph.FLG_SWIEPH):
                    fallback += 1
                    continue
                err = _sep_arcsec(xx[0], xx[1], row['a'], row['b'])
                errs.append((err, row['jdTT']))
                if key == 'apparent':
                    dlon = ((xx[0] - row['a'] + 540.0) % 360.0 - 180.0) * 3600.0
                    dlon_by_epoch.setdefault(row['jdTT'], []).append(dlon)
                    dlat_by_epoch.setdefault(row['jdTT'], []).append((xx[1] - row['b']) * 3600.0)
            # 全部回落到非 Swiss 星历(如误设 Moshier)时没有可比的值:记成无穷大,让判据正常判红而不是报错
            worst = max(errs) if errs else (float('inf'), None)
            median = sorted(e for e, _ in errs)[len(errs) // 2] if errs else float('inf')
            out[key][body] = {'n': len(blob['rows']), 'fallback': fallback, 'maxArcsec': worst[0],
                              'worstEpoch': calendar_date(worst[1]) if worst[1] is not None else None,
                              'medianArcsec': median,
                              'firstEpoch': calendar_date(blob['rows'][0]['jdTT']),
                              'lastEpoch': calendar_date(blob['rows'][-1]['jdTT'])}
    for jd in sorted(dlon_by_epoch):
        vals = dlon_by_epoch[jd]
        mean = sum(vals) / len(vals)
        out['apparentRotation'].append({'jd': jd, 'date': calendar_date(jd), 'meanDlonArcsec': mean,
                                        'spreadArcsec': max(vals) - min(vals),
                                        'maxResidualArcsec': max(abs(v - mean) for v in vals),
                                        'maxAbsDlatArcsec': max(abs(v) for v in dlat_by_epoch[jd]),
                                        'inEop': _in_window(jd, ref.get('eopCoverage'))})
    return out


def _our_calendar(first_year, last_year):
    from astrostudy.jieqi.NongLi import NongLi
    from astrostudy.jieqi.YearJieQi import YearJieQi
    months, terms = {}, {}
    for y in range(first_year, last_year + 1):
        geo = {'year': str(y), 'zone': '+08:00', 'lat': '22n18', 'lon': '114e10'}
        for m in NongLi(dict(geo)).compute()['months']:
            months[m['date']] = (MONTH_NUM[m['name']], int(m.get('leap') or 0), m['time'])
        for t in YearJieQi(dict(geo, hsys=0, zodiacal=0)).compute()['jieqi24']:
            d, tm = t['time'].split(' ')
            terms[d] = (t['jieqi'], tm)
    return months, terms


def _classify(our_date, our_time, ref_date):
    """our_date/our_time = 我们在东八区算出的事件时刻;ref_date = 基准表的日期(两者相差一天)。返回差异原因。

    每条原因都要方向对得上:我们晚一天,事件必须刚过午夜;我们早一天,事件必须在午夜前。离日界多远才算数也逐条限定。"""
    moment = datetime.fromisoformat('%s %s' % (our_date, our_time))
    year = moment.year
    secs = moment.hour * 3600 + moment.minute * 60 + moment.second
    to_boundary = secs if our_date > ref_date else 86400 - secs
    if 1914 <= year <= 1928:
        lmt = (moment - UTC8 + BEIJING_LMT_OFFSET).date().isoformat()
        if lmt == ref_date:
            return 'beijing_local_time_1914_1928'
    if 1912 <= year <= 1913 and to_boundary <= OLD_METHOD_SECONDS:
        return 'old_method_1912_1913'
    if to_boundary <= NEAR_MIDNIGHT_SECONDS:
        return 'near_midnight'
    return 'mismatch'


def _pair_diffs(ref_map, our_map, label_ref, label_ours):
    """把「基准有、我们无」与「我们有、基准无」按同一事件(相邻一天、同名)配对。"""
    only_ref = {d: v for d, v in ref_map.items() if our_map.get(d, (None,))[:len(v)] != v}
    only_ours = {d: v for d, v in our_map.items() if d not in ref_map or ref_map[d] != v[:len(ref_map[d])]}
    pairs = []
    used = set()
    for d, rv in sorted(only_ref.items()):
        hit = None
        for delta in (-1, 1):
            nd = (date.fromisoformat(d) + timedelta(days=delta)).isoformat()
            if nd in only_ours and nd not in used and only_ours[nd][:len(rv)] == rv:
                hit = nd
                break
        if hit is None:
            pairs.append({'event': rv, label_ref: d, label_ours: None, 'ourTime': None, 'class': 'mismatch'})
            continue
        used.add(hit)
        ov = only_ours[hit]
        pairs.append({'event': rv, label_ref: d, label_ours: hit, 'ourTime': ov[-1],
                      'class': _classify(hit, ov[-1], d)})
    for d, ov in sorted(only_ours.items()):
        if d not in used:
            pairs.append({'event': ov[:-1], label_ref: None, label_ours: d, 'ourTime': ov[-1], 'class': 'mismatch'})
    return pairs


def compare_calendar(hko=None):
    hko = hko or load_fixture('hko_calendar_1901_2100.json')
    lo, hi = hko['range']
    ref_months = {d: (m, leap) for d, m, leap in hko['monthStarts']}
    ref_terms = {d: (name,) for d, name in hko['solarTerms']}
    om, ot = _our_calendar(int(lo[:4]) - 1, int(hi[:4]) + 1)
    om = {d: v for d, v in om.items() if lo <= d <= hi}
    ot = {d: v for d, v in ot.items() if lo <= d <= hi}
    month_diffs = _pair_diffs(ref_months, om, 'refDate', 'ourDate')
    term_diffs = _pair_diffs(ref_terms, ot, 'refDate', 'ourDate')
    return {'range': [lo, hi], 'refMonthStarts': len(ref_months), 'refSolarTerms': len(ref_terms),
            'ourMonthStarts': len(om), 'ourSolarTerms': len(ot),
            'monthDiffs': month_diffs, 'termDiffs': term_diffs}
