# -*- coding: utf-8 -*-
"""HOROSA_SWISSEPH_PATH 覆盖星历目录必须真生效(数据资产账本的 A/B 对拍靠它)。

此前 flatlib.ephem 导入时写死包内 swefiles,环境变量只在第三方模块清空路径时被读、随即又被改回包内,
指向任何目录都照样读包内文件 —— 升级星历时的新旧对拍等于拿旧文件比旧文件。
不设环境变量时必须仍是包内目录(生产路径不变)。
"""
import os
import subprocess
import sys
import tempfile

_ASTROPY = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
_WEB = os.path.dirname(_ASTROPY)
_FLATLIB = os.path.join(_WEB, 'flatlib-ctrad2')

PROBE = r'''
import swisseph
from flatlib.ephem import swe
swe.ensureEphePath()
xx, ret = swisseph.calc(2451545.0 - 5000 * 365.25, swisseph.JUPITER, swisseph.FLG_SWIEPH)[:2]
print(swe.SEACTIVE_PATH)
print('swieph' if ret & swisseph.FLG_SWIEPH else 'fallback')
'''


def _probe(env_path):
    env = dict(os.environ)
    env.pop('HOROSA_SWISSEPH_PATH', None)
    # 星历库优先用 SE_EPHE_PATH、传入的路径会被忽略;Linux 上 flatlib 导入时还会自己写这个变量。
    # 子进程不清掉它,探针测的就是外部环境而不是 HOROSA_SWISSEPH_PATH
    env.pop('SE_EPHE_PATH', None)
    if env_path is not None:
        env['HOROSA_SWISSEPH_PATH'] = env_path
    env['PYTHONPATH'] = os.pathsep.join([_FLATLIB, _ASTROPY])
    out = subprocess.run([sys.executable, '-c', PROBE], env=env, capture_output=True, text=True, timeout=120)
    assert out.returncode == 0, out.stderr
    lines = [l for l in out.stdout.strip().splitlines() if l.strip()]
    return lines[-2], lines[-1]


def test_default_uses_packaged_swefiles():
    path, mode = _probe(None)
    assert os.path.normpath(path) == os.path.normpath(os.path.join(_FLATLIB, 'flatlib', 'resources', 'swefiles'))
    assert mode == 'swieph'


def test_env_override_takes_effect():
    with tempfile.TemporaryDirectory() as empty:
        path, mode = _probe(empty)
        assert os.path.normpath(path) == os.path.normpath(empty)
        # 目录里没有星历文件:必须退回库内置近似星历,证明确实读的是这个目录而不是包内文件
        assert mode == 'fallback'
