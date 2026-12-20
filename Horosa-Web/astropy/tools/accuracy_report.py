# -*- coding: utf-8 -*-
"""生成精度报告(Markdown)。数字全部由 tools/accuracy_refs.py 现算,与 tests/test_accuracy_external_refs.py 同源。

用法(在 Horosa-Web/astropy 下):
  python3 tools/accuracy_report.py [输出路径]      缺省输出到仓根 docs/ACCURACY_REPORT.md
"""
import os
import sys
from datetime import date

HERE = os.path.dirname(os.path.abspath(__file__))
ASTROPY = os.path.abspath(os.path.join(HERE, '..'))
WEB = os.path.dirname(ASTROPY)
ROOT = os.path.dirname(WEB)
for p in (os.path.join(WEB, 'flatlib-ctrad2'), ASTROPY, os.path.join(WEB, 'vendor'), HERE):
    if p not in sys.path:
        sys.path.insert(0, p)

import accuracy_refs  # noqa: E402

BODY_CN = {'Sun': '太阳', 'Moon': '月亮', 'Mercury': '水星', 'Venus': '金星', 'Mars': '火星', 'Jupiter': '木星',
           'Saturn': '土星', 'Uranus': '天王星', 'Neptune': '海王星', 'Pluto': '冥王星'}
MONTH_CN = ['', '正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月']
REASON_CN = {
    'beijing_local_time_1914_1928': '1914–1928 年的历书按北京地方平时(东经 116°25′)推算,本软件按东经 120° 标准时;事件落在两者之间的十四分钟里',
    'old_method_1912_1913': '1912–1913 年的历书仍按旧法推算;事件离午夜不到 15 分钟,旧法与现代星历的差足以跨过午夜',
    'near_midnight': '事件离午夜不到两分钟,日期取决于秒级差异(远期还受 ΔT 预报不确定度影响)',
}
MODEL_CN = {'VONDRAK_2011': 'Vondrák 2011', 'IAU_2006': 'IAU 2006', 'IAU_1976': 'IAU 1976', 'IAU_2000': 'IAU 2000',
            'BRETAGNON_2003': 'Bretagnon 2003', 'IAU_2000B': 'IAU 2000B', 'IAU_2000A': 'IAU 2000A',
            'IAU_1980': 'IAU 1980', 'IAU2006': 'IAU 2006', 'IAU2000': 'IAU 2000'}
MOON_DIAMETER_ARCSEC = 1865.0   # 月亮平均视直径约 31′05″


def _year_label(y):
    return '公元前 %d 年' % (1 - y) if y <= 0 else '公元 %d 年' % y


def _month_label(ymd):
    return '%s %d 月' % (_year_label(ymd[0]), ymd[1])


def _date_label(ymd):
    return '%s %d 月 %d 日' % (_year_label(ymd[0]), ymd[1], ymd[2])


def _iso(ymd):
    return '%04d-%02d-%02d' % ymd


def _eop_label(s):
    from datetime import datetime
    return datetime.strptime(s, '%Y-%b-%d').date().isoformat()


def _event_cn(ev):
    if len(ev) == 2:
        return ('闰' if ev[1] else '') + MONTH_CN[ev[0]] + '初一'
    return ev[0]


def render():
    eph = accuracy_refs.compare_ephemeris()
    cal = accuracy_refs.compare_calendar()
    a_max = max(s['maxArcsec'] for s in eph['astrometric'].values())
    b_max = max(s['maxArcsec'] for s in eph['apparent'].values())
    rot = eph['apparentRotation']
    residual = max(r['maxResidualArcsec'] for r in rot)
    dlat = max(r['maxAbsDlatArcsec'] for r in rot)
    eop = [r for r in rot if r['inEop']]
    models = eph['models']
    refmeta = eph['reference']
    first = min(s['firstEpoch'] for s in eph['astrometric'].values())
    last = max(s['lastEpoch'] for s in eph['astrometric'].values())
    b_first = min(s['firstEpoch'] for s in eph['apparent'].values())
    b_last = max(s['lastEpoch'] for s in eph['apparent'].values())
    diffs = cal['monthDiffs'] + cal['termDiffs']
    unexplained = [d for d in diffs if d['class'] == 'mismatch']

    L = []
    L.append('# 精度报告')
    L.append('')
    L.append('> 由 `Horosa-Web/astropy/tools/accuracy_report.py` 生成(%s;星历库 pyswisseph %s;JPL 基准抓取于 %s)。'
             '数字全部现算,与回归测试 `tests/test_accuracy_external_refs.py` 同源;'
             '任何新出现、说不出原因的差异都会让测试判红。'
             % (date.today().isoformat(), models['library'], (refmeta.get('fetchedAt') or '')[:10]))
    L.append('')
    L.append('## 一句话')
    L.append('')
    L.append('- **行星位置**:%s到%s,十个天体与 NASA JPL Horizons 的最大差 **%.4f 角秒**。' % (
        _month_label(first), _month_label(last), a_max))
    verdict = ('**全部有明确原因**' if not unexplained else '**其中 %d 件说不出原因**' % len(unexplained))
    L.append('- **农历与节气**:1901–2100 年 %d 个农历月首、%d 个节气与香港天文台官方对照表逐日比对,'
             '日期不同的 %d 件,%s。' % (cal['refMonthStarts'], cal['refSolarTerms'], len(diffs), verdict))
    L.append('')
    L.append('## 一、行星位置:对 JPL Horizons')
    L.append('')
    L.append('基准取 JPL Horizons(%s)的地心位置,时间用力学时(TT),避开 ΔT 模型差;本软件走排盘实际使用的随包 Swiss Ephemeris 星历文件。'
             '历元取 J2000.0 前后整数个 365.25 日;日期在 1582 年 10 月 15 日以前按儒略历,与 Horizons 的标注一致。'
             % (refmeta.get('ephemeris') or 'DE441'))
    L.append('')
    L.append('### 表 A:星历本身(天体测量 ICRF 赤经赤纬,%s到%s,每 36525 日一个历元)' % (
        _month_label(first), _month_label(last)))
    L.append('')
    L.append('| 天体 | 历元数 | 最大差(角秒) | 中位差(角秒) | 最大差所在历元 |')
    L.append('| --- | ---: | ---: | ---: | --- |')
    for body, s in eph['astrometric'].items():
        L.append('| %s | %d | %.4f | %.4f | %s |' % (BODY_CN[body], s['n'], s['maxArcsec'], s['medianArcsec'],
                                                    _date_label(s['worstEpoch']) if s['worstEpoch'] else '—'))
    L.append('')
    L.append('最大差 %.4f 角秒,约为月亮视直径(约 31 角分)的 %d 万分之一。' % (
        a_max, int(round(MOON_DIAMETER_ARCSEC / a_max / 1e4))))
    L.append('')
    L.append('### 表 B:盘上显示的视位置(当日黄道,%s 至 %s,每 1826.25 日一个历元)' % (_iso(b_first), _iso(b_last)))
    L.append('')
    L.append('| 天体 | 历元数 | 最大差(角秒) | 中位差(角秒) |')
    L.append('| --- | ---: | ---: | ---: |')
    for body, s in eph['apparent'].items():
        L.append('| %s | %d | %.4f | %.4f |' % (BODY_CN[body], s['n'], s['maxArcsec'], s['medianArcsec']))
    L.append('')
    L.append('最大差 %.2f 角秒,来自两边坐标系的微小转动,不是哪颗星算错:同一时刻十个天体的黄经差几乎相同,'
             '扣掉共同部分后单个天体只剩不到 %.3f 角秒;黄纬差不超过 %.3f 角秒。' % (b_max, residual, dlat))
    L.append('')
    if eop:
        lo = min(r['meanDlonArcsec'] for r in eop)
        hi = max(r['meanDlonArcsec'] for r in eop)
        cov = refmeta.get('eopCoverage') or ['', '']
        L.append('共同部分随年份的变化:%s 至 %s 是 Horizons 有地球定向实测数据的年份(见其输出说明),这段里差值基本不变,'
                 '在 %+.3f 到 %+.3f 角秒之间;离开这段年份,差值随年份线性变化,%s 为 %+.2f 角秒,%s 为 %+.2f 角秒。'
                 '这与 Horizons 在实测数据段内用观测修正岁差章动、段外只用模型相吻合。' % (
                     _eop_label(cov[0]), _eop_label(cov[1]), lo, hi,
                     _iso(rot[0]['date']), rot[0]['meanDlonArcsec'], _iso(rot[-1]['date']), rot[-1]['meanDlonArcsec']))
        L.append('')
    L.append('两边的模型:Horizons 这一栏按 IAU 1976/1980 岁差章动给出当日黄道坐标;本软件所用星历库默认岁差 %s、章动 %s、参考架偏差 %s。' % (
        MODEL_CN.get(models['precession'], models['precession']), MODEL_CN.get(models['nutation'], models['nutation']),
        MODEL_CN.get(models['bias'], models['bias'])))
    L.append('')
    L.append('## 二、农历与节气:对香港天文台 1901–2100 年对照表')
    L.append('')
    L.append('比对对象是排盘用的农历与 24 节气,按东八区计日。农历月首前后端同一份月表(公元 1–9999 年照历代颁行的历书,'
             '1960 年起即东八区定朔),八字、紫微等各页的农历都出自它;节气是后端排盘服务按星历实算的交节时刻。')
    L.append('')
    L.append('| 项目 | 香港天文台 | 本软件 | 日期不同 |')
    L.append('| --- | ---: | ---: | ---: |')
    L.append('| 农历月首 | %d | %d | %d |' % (cal['refMonthStarts'], cal['ourMonthStarts'], len(cal['monthDiffs'])))
    L.append('| 节气 | %d | %d | %d |' % (cal['refSolarTerms'], cal['ourSolarTerms'], len(cal['termDiffs'])))
    L.append('')
    L.append('### 日期不同的全部事件')
    L.append('')
    L.append('| 事件 | 香港天文台 | 本软件(东八区时刻) | 原因 |')
    L.append('| --- | --- | --- | --- |')
    for d in sorted(diffs, key=lambda x: x['refDate'] or x['ourDate']):
        L.append('| %s | %s | %s %s | %s |' % (_event_cn(d['event']), d['refDate'] or '—', d['ourDate'] or '—',
                                              d['ourTime'] or '', REASON_CN.get(d['class'], '未解释')))
    L.append('')
    L.append('## 三、怎么复现')
    L.append('')
    L.append('```bash')
    L.append('cd Horosa-Web/astropy')
    L.append('python3 -m pytest tests/test_accuracy_external_refs.py -q')
    L.append('python3 tools/accuracy_report.py')
    L.append('```')
    L.append('')
    L.append('基准数据在 `Horosa-Web/astropy/tests/fixtures/accuracy/`,由 `tools/fetch_accuracy_refs.py` 抓取生成(要联网):')
    L.append('')
    L.append('- `jpl_horizons_reference.json`:JPL Horizons API 返回的角度与历元标注,另记查询参数、星历版本、地球定向实测数据的覆盖年份与抓取时间。'
             '重新抓取:`python3 tools/fetch_accuracy_refs.py jpl`。')
    L.append('- `hko_calendar_1901_2100.json`:香港天文台公历农历对照表里每个农历月首与节气的公历日期。'
             '重新抓取:`python3 tools/fetch_accuracy_refs.py hko <下载目录>`。')
    L.append('')
    return '\n'.join(L)


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'docs', 'ACCURACY_REPORT.md')
    text = render()
    with open(out, 'w', encoding='utf-8') as fh:
        fh.write(text)
    print(out)


if __name__ == '__main__':
    main()
