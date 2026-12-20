# -*- coding: utf-8 -*-
"""对外部权威基准的精度回归:星历对 JPL Horizons、农历与节气对香港天文台 1901 – 2100 年对照表。

实现与判据说明在 tools/accuracy_refs.py;公开报告由 tools/accuracy_report.py 生成,数字同源。
任何一处新出现、说不出原因的差异(class == 'mismatch')都判红;已知差异逐条钉死,变多变少都要人看一眼。
"""
import os
import sys

_TOOLS = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'tools'))
if _TOOLS not in sys.path:
    sys.path.insert(0, _TOOLS)

import pytest  # noqa: E402

import accuracy_refs  # noqa: E402

# 已知差异:(事件, 基准日期, 我们的日期, 原因)。
# beijing_local_time_1914_1928:民国 1914 – 1928 年官方历书按北京地方平时推算,我们按东经 120° 标准时 —— 口径差;
# old_method_1912_1913:1912 – 1913 年历书仍用旧法推算,事件离日界不到 15 分钟;
# near_midnight:事件离日界不到 2 分钟,远期落在 ΔT 预报不确定度内。
# 每条原因都要求方向对得上(我们晚一天 → 事件刚过午夜;早一天 → 午夜前),见 accuracy_refs._classify。
# 农历月首前后端同一份官方表(astrostudy/jieqi/officialcalendar.py,取自前端农历库):1914–1928 年按北京地方时的三个月、
# 2097-08 都已与香港天文台一致;只剩 2057-09 —— 朔在 00:00:37(东八区),两家的 ΔT 外推差几十秒就跨日。
KNOWN_MONTH_DIFFS = [
    ((9, 0), '2057-09-28', '2057-09-29', 'near_midnight'),
]
KNOWN_TERM_DIFFS = [
    (('小雪',), '1912-11-23', '1912-11-22', 'old_method_1912_1913'),
    (('秋分',), '1913-09-24', '1913-09-23', 'old_method_1912_1913'),
    (('大雪',), '1917-12-07', '1917-12-08', 'beijing_local_time_1914_1928'),
    (('白露',), '1927-09-08', '1927-09-09', 'beijing_local_time_1914_1928'),
    (('夏至',), '1928-06-21', '1928-06-22', 'beijing_local_time_1914_1928'),
    (('大寒',), '1979-01-21', '1979-01-20', 'near_midnight'),
    (('春分',), '2084-03-19', '2084-03-20', 'near_midnight'),
]

ASTROMETRIC_MAX_ARCSEC = 0.01   # 星历本身:实测 0.0034″
# 视位置当日黄道:两边坐标系有微小的共同转动。Horizons 这一栏用 IAU 1976/1980 岁差章动,
# 在有地球定向实测数据的年份(夹具 eopCoverage)差值基本不变,之外随年份线性变化;星历库缺省岁差 Vondrák 2011、章动 IAU 2000B。
APPARENT_MAX_ARCSEC = 0.3       # 全段最大:实测 0.25″(1899 年底)
APPARENT_EOP_ROTATION_ARCSEC = 0.08   # 实测数据段内共同转动:实测 0.047–0.050″;整体回归 0.03″ 以上就会判红
ROTATION_SPREAD_ARCSEC = 0.03   # 同一时刻各天体黄经差的极差:实测 0.014″
ROTATION_RESIDUAL_ARCSEC = 0.02 # 扣掉共同转动后单个天体的黄经残差:实测 0.011″ —— 证明不是个别天体算错
APPARENT_MAX_DLAT_ARCSEC = 0.08 # 黄纬差:实测 0.045″


@pytest.fixture(scope='module')
def calendar():
    return accuracy_refs.compare_calendar()


@pytest.fixture(scope='module')
def ephemeris():
    return accuracy_refs.compare_ephemeris()


def _shape(diffs):
    return [(tuple(d['event']), d['refDate'], d['ourDate'], d['class']) for d in diffs]


def test_calendar_counts_match_hko(calendar):
    assert calendar['ourMonthStarts'] == calendar['refMonthStarts'] == 2474
    assert calendar['ourSolarTerms'] == calendar['refSolarTerms'] == 4800


def test_calendar_has_no_unexplained_difference(calendar):
    bad = [d for d in calendar['monthDiffs'] + calendar['termDiffs'] if d['class'] == 'mismatch']
    assert bad == []


def test_calendar_known_differences_pinned(calendar):
    assert _shape(calendar['monthDiffs']) == KNOWN_MONTH_DIFFS
    assert _shape(calendar['termDiffs']) == KNOWN_TERM_DIFFS


def test_ephemeris_astrometric_matches_horizons(ephemeris):
    for body, s in ephemeris['astrometric'].items():
        assert s['fallback'] == 0, body
        assert s['maxArcsec'] < ASTROMETRIC_MAX_ARCSEC, (body, s)


def test_ephemeris_apparent_offset_is_model_rotation(ephemeris):
    for body, s in ephemeris['apparent'].items():
        assert s['fallback'] == 0, body
        assert s['maxArcsec'] < APPARENT_MAX_ARCSEC, (body, s)
    rot = ephemeris['apparentRotation']
    for r in rot:
        assert r['spreadArcsec'] < ROTATION_SPREAD_ARCSEC, r
        assert r['maxResidualArcsec'] < ROTATION_RESIDUAL_ARCSEC, r
        assert r['maxAbsDlatArcsec'] < APPARENT_MAX_DLAT_ARCSEC, r
    in_eop = [r for r in rot if r['inEop']]
    assert len(in_eop) >= 10, '夹具缺 eopCoverage 或覆盖段算错'
    for r in in_eop:
        assert abs(r['meanDlonArcsec']) < APPARENT_EOP_ROTATION_ARCSEC, r


def test_epoch_dates_follow_horizons_calendar():
    ref = accuracy_refs.load_fixture('jpl_horizons_reference.json')
    months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    for table in ('tableA', 'tableB'):
        for row in ref[table]['bodies']['Sun']['rows']:
            y, m, d = accuracy_refs.calendar_date(row['jdTT'])
            label = '%s%04d-%s-%02d' % ('b' if y <= 0 else '', 1 - y if y <= 0 else y, months[m - 1], d)
            assert row['label'].startswith(label), (row['label'], label)


@pytest.mark.parametrize('our_date, our_time, ref_date, expected', [
    ('2050-01-02', '00:01:00', '2050-01-01', 'near_midnight'),
    ('2050-01-01', '23:59:00', '2050-01-02', 'near_midnight'),
    # 方向反了:实际差了将近两天,不能算「离午夜近」
    ('2050-01-02', '23:59:30', '2050-01-01', 'mismatch'),
    ('2050-01-01', '00:00:30', '2050-01-02', 'mismatch'),
    ('1912-06-15', '23:50:00', '1912-06-16', 'old_method_1912_1913'),
    ('1912-06-15', '12:00:00', '1912-06-16', 'mismatch'),
    ('1912-06-16', '23:50:00', '1912-06-15', 'mismatch'),
    ('1920-11-11', '00:05:00', '1920-11-10', 'beijing_local_time_1914_1928'),
    ('1920-11-11', '00:20:00', '1920-11-10', 'mismatch'),
    ('1920-11-10', '23:59:00', '1920-11-11', 'near_midnight'),
])
def test_classify_requires_direction_and_window(our_date, our_time, ref_date, expected):
    assert accuracy_refs._classify(our_date, our_time, ref_date) == expected
