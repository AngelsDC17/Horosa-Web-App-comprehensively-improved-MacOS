# -*- coding: utf-8 -*-
"""农历月首照官方历书(与前端农历库同一份月表):读表、按年切段、接进 NongLi 的口径。

表与前端农历库逐字节一致由前端测试 utils/__tests__/officialLunarMonthsTable.test.js 看守;
这里看后端读表与接入:月首连续不断、每年一段首尾相接、东八区用表(初一日期 / 月名 / 闰月 / 年号取表,
合朔时刻仍天文实算)、表外与非东八区照旧天文推算。
"""
import pytest

from astrostudy.jieqi import NongLi as NL
from astrostudy.jieqi import officialcalendar as oc


def _nongli(year, zone='+08:00'):
    return NL.NongLi({'year': str(year), 'zone': zone, 'lat': '39n54', 'lon': '116e24'}).compute()['months']


def _label(m):
    return ('闰' if m.get('leap') else '') + m['name']


def test_table_is_contiguous_and_covers_ad_1_to_9999():
    starts, end = oc.table()
    # 首个月 = 公元前 2 年冬月(接缝月),末年 = 农历 9999 年
    assert starts[0][1:] == (-1, 11, 0) and starts[-1][1] == 9999
    for (a, _, _, _), (b, _, _, _) in zip(starts, starts[1:]):
        assert 28 <= b - a <= 30
    assert 28 <= end - starts[-1][0] <= 30
    # 每个农历年 12 或 13 个月(王莽、景初改历之际的年份除外)
    per_year = {}
    for _, ly, _, _ in starts:
        per_year[ly] = per_year.get(ly, 0) + 1
    odd = sorted(y for y, n in per_year.items() if n not in (12, 13) and y >= 0)
    assert odd and all(y < 300 for y in odd), odd


def test_year_spans_join_end_to_start():
    for y in list(range(1, 400)) + list(range(1900, 2101)) + [9998]:
        cur, nxt = oc.months_for_year(y), oc.months_for_year(y + 1)
        assert cur and nxt
        assert cur[-1] == nxt[0], y
        assert cur[0][2] == 11 and not cur[0][3] and cur[-1][2] == 11 and not cur[-1][3]
    assert oc.months_for_year(9999) is not None
    assert oc.months_for_year(-1) is not None
    assert oc.months_for_year(10000) is None
    assert oc.months_for_year(-2) is None


@pytest.mark.parametrize('astro_year,table_year', [(-2, -1), (9999, 10000)])
def test_seams_with_astronomical_years_line_up(astro_year, table_year):
    # 表头 / 表尾与天文推算的接头:前一年的末月就是后一年的首月(同日、同名、同年号),不重日、不错月
    a, b = _nongli(min(astro_year, table_year))[-1], _nongli(max(astro_year, table_year))[0]
    assert (a['date'], _label(a), a['year']) == (b['date'], _label(b), b['year'])


def test_beijing_local_time_almanac_1914():
    rows = {m['date']: m for m in _nongli(1914)}
    oct1 = rows['1914-11-17']
    assert _label(oct1) == '十月'
    # 实朔在东八区 11-18 00:01:42;初一照当年历书(北京地方平时)在 11-17
    assert oct1['moonDate'] == '1914-11-18' and oct1['time'] == '00:01:42'
    assert '1914-11-18' not in rows
    assert ('闰五月', '1914-06-23') in [(_label(m), m['date']) for m in rows.values()]


def test_su_shi_birth_month_1037():
    # 苏轼生于景祐三年十二月十九日(1037-01-08,儒略历):腊月初一是 1036-12-21,天文实朔在前一天
    rows = {m['date']: m for m in _nongli(1037)}
    la = rows['1036-12-21']
    assert _label(la) == '腊月' and la['year'] == '丙子'
    assert la['moonDate'] == '1036-12-20'


def test_modern_years_match_true_new_moon_and_leap_rule():
    # 2033 年闰十一月(冬至所在月为冬月,其后无中气的月置闰):落在 NongLi(2034) 的段里
    months = _nongli(2034)
    leap = [m for m in months if _label(m) == '闰冬月']
    assert [m['date'] for m in leap] == ['2033-12-22']
    for m in months:
        assert m['moonDate'] == m['date']
    spring = next(m for m in _nongli(2024) if m['name'] == '正月' and not m['leap'])
    assert (spring['date'], spring['time'], spring['year']) == ('2024-02-10', '06:59:11', '甲辰')


def test_ad_1_first_months():
    rows = {m['date']: m for m in _nongli(1)}
    assert _label(rows['01-01-14']) == '腊月' and rows['01-01-14']['year'] == '庚申'
    assert rows['01-01-14']['ad'] == 1


@pytest.mark.parametrize('year,zone', [(-8000, '+08:00'), (-2, '+08:00'), (10000, '+08:00'), (1914, '+09:00'), (1914, '-05:00')])
def test_outside_table_or_other_zone_stays_astronomical(year, zone):
    months = _nongli(year, zone)
    assert months and all('moonDate' not in m for m in months)


def test_kill_switch_restores_astronomical(monkeypatch):
    monkeypatch.setattr(NL, '_OFFICIAL_TABLE', False)
    rows = {m['date']: m for m in _nongli(1914)}
    assert '1914-11-18' in rows and '1914-11-17' not in rows
    assert all('moonDate' not in m for m in rows.values())
