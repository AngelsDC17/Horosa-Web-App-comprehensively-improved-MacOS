"""
    This file is part of flatlib - (C) FlatAngle
    Author: João Ventura (flatangleweb@gmail.com)
    
    
    This subpackage implements a simple Ephemeris using 
    the Python port of the Swiss Ephemeris (Pyswisseph).
    
    The pyswisseph library must be already installed and
    accessible.
  
"""

import flatlib
from . import swe


# Set default swefile path
# 缺省走候选顺序(HOROSA_SWISSEPH_PATH → 包内 swefiles):此前这里写死包内目录,环境变量只在第三方模块
# set_ephe_path("") 时才被读、随即又被 ensureEphePath 改回包内 —— 文档里的「星历目录覆盖 / A/B 对拍」实际不生效。
# 不设环境变量时候选结果就是包内目录,与原来逐字节相同。
swe.setPath(swe._candidateEphePath() or (flatlib.PATH_RES + 'swefiles'))

# Configure swefile path
def setPath(path):
    swe.setPath(path)