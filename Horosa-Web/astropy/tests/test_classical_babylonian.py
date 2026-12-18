# -*- coding: utf-8 -*-
"""WI-27 参照星定位(巴比伦式·定名距星表):每七政最近的「计数之星」(31 颗楔文距星)+
黄经距(<1°标合)+ 楔文式 上/下·前/后 cubit/finger 读法(1 cubit≈2.2°=24 finger)。"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from astrostudy import astroextra


def test_babylonian_reference_stars():
    r = astroextra.analyze_chart({
        'date': '2020/01/13', 'time': '21:18:14', 'zone': '+08:00',
        'lat': '26N04', 'lon': '119E19', 'ad': 1, 'hsys': 'ALCABITUS',
    })
    rows = r['babylonianStars']
    assert rows
    for x in rows:
        assert x['planet'] and x['star'] and 'cn' in x
        assert x['dist'] >= 0.0
        assert x['conj'] == (x['dist'] < 1.0)   # 合判定 = 黄经距<1°
        # 楔文读法字段:上/下 × 前/后 + cubit/finger(finger ∈ [0,24))
        assert x['latDir'] in ('上', '下') and x['lonDir'] in ('前', '后')
        assert x['cubits'] >= 0 and 0 <= x['fingers'] < 24
        # cubit/finger 与黄经距自洽(1 cubit = 2.2° = 24 finger)
        approx = (x['cubits'] + x['fingers'] / 24.0) * 2.2
        assert abs(approx - x['dist']) < 2.2 / 24 + 0.05
    # 此盘月亮合王星(Regulus,<1°)——定名表与旧亮星启发式在此锚点一致。
    moon = [x for x in rows if x['planet'] == 'Moon']
    assert moon and moon[0]['star'] == 'α Leo' and moon[0]['conj'] is True


def test_babylonian_star_table_positions():
    """31 颗定名距星表:恒星黄道(毕宿锚)下锚点星黄经与楔文记录档吻合(±0.5°)。"""
    import swisseph
    swisseph.set_sid_mode(swisseph.SIDM_ALDEBARAN_15TAU, 0, 0)
    jd = swisseph.julday(2020, 1, 1, 0.0)
    flag = swisseph.FLG_SWIEPH | swisseph.FLG_SIDEREAL
    anchors = {
        'Aldebaran': 45.0,           # 金牛 15°(锚定义)
        'Antares': 225.0,            # 天蝎 15°
        'Regulus': 125.2,            # 狮 5°
        'Spica': 179.1,              # 处女 29°
        'Pollux': 88.8,              # 双子 29°
        'Zuben Elgenubi': 200.4,     # 天秤 20°
    }
    for name, want in anchors.items():
        (xx, _nm, _rf) = swisseph.fixstar2_ut(name, jd, flag)
        assert abs((xx[0] % 360.0) - want) < 0.5, name


def test_babylonian_star_names_match_the_data_table():
    """后端定名表与前端距星数据表同一颗星同一个名字(名字跟星走;照 Hunger & Pingree 距星表)。"""
    import json
    import re
    from astrostudy.astroextra_parts import calendars as C
    path = os.path.join(os.path.dirname(__file__), '..', '..', 'astrostudyui', 'src', 'divination', 'data', 'babylonianData.json')
    rows = json.load(open(path, encoding='utf-8'))['normalStars']
    by_star = {}
    for r in rows:
        by_star.setdefault(re.match(r'^(\S+ [A-Za-z]+)', r['star']).group(1), set()).add(r['cn'].split('(')[0].split(' MÚL')[0].split(' LUGAL')[0])
    names = {m: cn for (_sw, cn, m) in C._BABYLON_NORMAL_STARS}
    # 照文献改过名 / 改过认证星的各条:两张表同一颗星同一个名字(其余各条两边本有简写之别,不在此比)
    for modern in ('η Gem', 'γ Gem', 'α Gem', 'η Cnc', 'ε Leo', 'θ Leo', 'β Vir', 'γ Vir', 'δ Sco', 'β Sco', 'θ Oph', 'β Cap', 'γ Cap', 'δ Cap'):
        assert modern in names and modern in by_star, modern
        assert any(n.startswith(names[modern]) for n in by_star[modern]), (modern, names[modern], by_star[modern])
    assert names['δ Sco'] == '蝎头中星' and names['β Sco'] == '蝎头上星'
    assert names['θ Oph'] == 'Pabilsag 箭尖亮星' and names['β Cap'] == '山羊鱼角'
    assert names['γ Cap'] == '山羊鱼前星' and names['δ Cap'] == '山羊鱼后星'
    # 巨蟹四星照文献:前北 η、后北 γ、后南 δ(前南 θ Cnc 星历库无此星,数据表以 δ Cnc 代算、这里不重列)
    assert names['η Cnc'] == '蟹前北星' and names['γ Cnc'] == '蟹后北星' and names['δ Cnc'] == '蟹后南星'
    assert len(names) == len(C._BABYLON_NORMAL_STARS) == 31
