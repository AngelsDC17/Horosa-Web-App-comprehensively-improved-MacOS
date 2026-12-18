# -*- coding: utf-8 -*-
"""农历月首官方表:与前端农历库 lunar-javascript 同一份(data/official_lunar_months.json)。

农历初一落在哪天,按历代实际颁行的历法定:古代的平朔与各朝历法、1914–1928 年按北京地方时编算的历书等,
都照 lunar-javascript 的月表。前端八字与各页本地农历直接用 lunar-javascript,后端排盘服务查这份导出表,
两边逐日一致。表由 astrostudyui/scripts/export-official-lunar-months.js 生成,格式说明见该脚本文件头;
前端有测试拿当前 lunar-javascript 重新导出比对,库升级后表不跟上就判红。

覆盖公元前 2 年冬月(农历年 -1,天文纪年;只收冬月起的几个月)至农历 9999 年;表外年份由调用方照旧按天文推算。
接缝放在公元前 2 年冬月:这个月与天文推算同日同名,前一年整年天文、后一年整年照表,接头处不重日、不错月。
"""
import json
import os
from functools import lru_cache

_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data', 'official_lunar_months.json')


@lru_cache(maxsize=1)
def table():
    """返回 (月首列表, 表末儒略日数)。月首列表元素 = (初一的儒略日数, 农历年(天文纪年), 月号 1–12, 是否闰月 0/1),按日期排。"""
    with open(_PATH, encoding='utf-8') as fh:
        doc = json.load(fh)
    starts = []
    jdn = int(doc['firstJdn'])
    for i, spec in enumerate(doc['years']):
        year = int(doc['firstYear']) + i
        order, lens = spec.split('.')
        if order.startswith('s'):
            seq = [int(x) for x in order[1:].split(',')]
        else:
            leap = int(order)
            seq = []
            for k in range(1, 13):
                seq.append(k)
                if k == leap:
                    seq.append(-k)
        if lens.startswith('n'):
            days = [int(x) for x in lens[1:].split(',')]
        else:
            bits = int(lens, 16)
            n = len(seq)
            days = [30 if (bits >> (n - 1 - j)) & 1 else 29 for j in range(n)]
        if len(days) != len(seq):
            raise ValueError('official lunar table: year %d month count mismatch' % year)
        for m, d in zip(seq, days):
            starts.append((jdn, year, abs(m), 1 if m < 0 else 0))
            jdn += d
    return starts, jdn


def months_for_year(civil_year):
    """NongLi 一年的月表口径:从上一农历年的冬月(非闰)到本农历年的冬月(非闰),含两端。

    civil_year 为历史纪年(无 0 年,-1 = 公元前 1 年)。表覆盖不到整段时返回 None。"""
    y = int(civil_year)
    astro = y if y > 0 else y + 1
    starts, _ = table()
    winter = _winter_month_index()
    lo = winter.get(astro - 1)
    hi = winter.get(astro)
    if lo is None or hi is None:
        return None
    return starts[lo:hi + 1]


@lru_cache(maxsize=1)
def _winter_month_index():
    """农历年 → 该年冬月(非闰)在月首列表里的下标。"""
    starts, _ = table()
    return {ly: i for i, (_, ly, m, leap) in enumerate(starts) if m == 11 and not leap}


def historical_year(astro_year):
    """天文纪年 → 历史纪年(0 → -1)。"""
    return astro_year if astro_year > 0 else astro_year - 1
