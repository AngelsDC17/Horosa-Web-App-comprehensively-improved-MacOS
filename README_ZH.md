<div align="center">

**简体中文** · [繁體中文](README_ZH_HANT.md) · [English](README_EN.md) · [日本語](README_JA.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-zh-dark.png">
  <img alt="星阙 Horosa：把所有玄学放进一个原生 Mac 软件里" src="docs/assets/banner-zh-light.png" width="100%">
</picture>

### 地表最强全能玄学术数 Mac 工作站

中西术数一站式桌面工作站：占星、八字、紫微、奇门、六壬等 26 门技法，离线排盘、推运与 AI 解读<br />
*An all-in-one desktop workstation for Chinese and Western divination arts: 26 techniques, offline charts, timing and AI analysis*

[![License](https://img.shields.io/github/license/Horace-Maxwell/Horosa-MacOS?style=for-the-badge&color=9a7536)](LICENSE)
[![Release](https://img.shields.io/github/v/release/Horace-Maxwell/Horosa-MacOS?style=for-the-badge&label=release&color=15130f)](https://github.com/Horace-Maxwell/Horosa-MacOS/releases/latest)
[![Platform](https://img.shields.io/badge/macOS%2012%2B-Apple%20Silicon-15130f?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/Horace-Maxwell/Horosa-MacOS/releases/latest)
[![Installer downloads](https://img.shields.io/badge/installer%20downloads-5.5k-9a7536?style=for-the-badge)](https://github.com/Horace-Maxwell/Horosa-MacOS/releases)

[![Signed & Notarized](https://img.shields.io/badge/Developer%20ID-signed%20%26%20notarized-1f6feb?style=flat-square)](https://github.com/Horace-Maxwell/Horosa-MacOS/releases/latest)
[![Discussions](https://img.shields.io/github/discussions/Horace-Maxwell/Horosa-MacOS?style=flat-square&label=discussions)](https://github.com/Horace-Maxwell/Horosa-MacOS/discussions)
[![MCP](https://img.shields.io/badge/AI-MCP%20%C2%B7%20CLI%20%C2%B7%20REST-8a8270?style=flat-square)](#mcp)
[![Stars](https://img.shields.io/github/stars/Horace-Maxwell/Horosa-MacOS?style=flat-square)](https://github.com/Horace-Maxwell/Horosa-MacOS/stargazers)

**[⬇️ 下载安装包](https://github.com/Horace-Maxwell/Horosa-MacOS/releases/download/v3.17.0/Horosa-Installer-macos-arm64-offline.pkg)** · **[🖼 截图](#截图)** · **[📚 全功能清单](#三全功能清单)** · [🤖 交给 AI](#mcp) · [📜 所有版本](https://github.com/Horace-Maxwell/Horosa-MacOS/releases)

</div>

---

## 目录

1. [星阙是什么](#一星阙是什么)
2. [技术栈](#二技术栈)
3. [全功能清单（命 / 卜 / 工具）](#三全功能清单)
4. [下载与安装](#四下载与安装)
5. [网页版一键启动（从源码）](#五网页版一键启动从源码)
   - [无头模式 · 终端 · MCP · REST](#五之二无头模式--终端--mcp--rest不开-appai-拿到仓库即用)
6. [常见问题](#六常见问题)
7. [许可与第三方](#七许可与第三方)
8. [致谢](#八致谢)
9. [文档与入口](#九文档与入口)

---

## 一、星阙是什么

星阙 Horosa 是一套桌面端玄学工作站，把几乎所有玄学术数放进同一个原生 macOS 应用里。从西方占星（本命、推运链、合盘）到中国术数（八字、紫微、奇门、六壬、太乙、六爻、风水、七政四余），再到印度吠陀、希腊化、汉堡量化、塔罗、地占等，外加内置多 LLM AI 分析。

目标是：**不再在十几个单一用途的网页排盘器之间来回切换，也不用手工拼装底层的 Python / Java / 星历运行时**。下载一个签名、公证、离线的安装包，打开就是成品。

本仓承担 macOS 这一侧的交付：应用源码、共享运行时、Tauri 桌面外壳，以及把这一切打成单个 `.pkg` 的发布链路。

- **当前版本**：3.17.0（运行时 `3.17.0-runtime1`）
- **平台**：仅 macOS 12+ / Apple Silicon（`arm64`）
- **界面**：简体中文 / 繁体中文 / English
- **许可**：AGPL-3.0-only

### 界面语言

星阙有简体中文、繁体中文、English 三种界面，在页头「设置」里切换，立刻生效、重开沿用。

- **安装时就能选**：安装器「安装类型」一步可选 English、简体中文或繁體中文，装好后第一次打开就是这种语言（更新安装默认保持原来的设置）。安装器自己的页面按系统语言显示。
- **整套都换**：按钮、说明、盘面标注、右栏各页、帮助手册，连同系统菜单栏、系统对话框、启动窗口、偏好设置和诊断中心。
- **术语照英文文献**：各门术数用本行英文专著与学术译法里通行的名称（如奇门、太乙的八门作 Gate，六壬四课作 Four Prognostications），同一个词在同一门术数里只有一个译名；帮助手册附中英术语对照。
- **原文不译**：古籍引文、历史条目与人名照原文显示，名家印章保留汉字。
- **英文单独排版**：标签列、页签与盘面文字按英文长度排过，不折行断词、不溢出；中文界面一字不变。来回切换不留痕。

### 截图

<p align="center"><img src="docs/assets/tour.gif" alt="星阙 Horosa 六个工作区巡览：占星、八字、紫微、奇门、六壬、三式合一（虚构盘例）" width="900" /></p>

<table>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hans/astrology-dark.webp"><img src="docs/assets/screenshots/hans/astrology-light.webp" alt="占星（西方本命盘）" /></picture><br/><sub><b>占星（西方本命盘）</b>——左栏时间地点与流派预设，中栏星盘，右栏信息 / 相位 / 行星 / 古典 / 可能性 / 格局页签；格局速览列出命主星、三围、互容与接纳。</sub></td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hans/bazi-dark.webp"><img src="docs/assets/screenshots/hans/bazi-light.webp" alt="八字" /></picture><br/><sub><b>八字</b>——简 / 细 / 古法三盘，十神、藏干与神煞，五行力量、格局用神；大运、流年、流月、流日逐层联动。</sub></td>
</tr>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hans/ziwei-dark.webp"><img src="docs/assets/screenshots/hans/ziwei-light.webp" alt="紫微斗数" /></picture><br/><sub><b>紫微斗数</b>——十二宫命盘与四化飞线；右栏基本信息、四柱与行运大限，另有运限、格局、资料参考页签。</sub></td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hans/vedic-dark.webp"><img src="docs/assets/screenshots/hans/vedic-light.webp" alt="印度占星（吠陀）" /></picture><br/><sub><b>印度占星（吠陀）</b>——南印 / 北印 / 东印盘式，D1–D60 分盘，Vimshottari 等大运逐层展开，分盘、大运、八分、KP 等页签。</sub></td>
</tr>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hans/directions-dark.webp"><img src="docs/assets/screenshots/hans/directions-light.webp" alt="星运 · 主限法" /></picture><br/><sub><b>星运 · 主限法</b>——方法、弧法、宫制、时间键、顺逆一排设定，逐条列出推运的年龄与日期；右侧一列直达其余三十多种推运法。</sub></td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hans/planetarium-dark.webp"><img src="docs/assets/screenshots/hans/planetarium-light.webp" alt="天文馆" /></picture><br/><sub><b>天文馆</b>——地表观测 / 天球外观双模，实时星空、黄赤交角与恒星时；点选天体读坐标与出没、中天时刻。</sub></td>
</tr>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hans/sanshi-dark.webp"><img src="docs/assets/screenshots/hans/sanshi-light.webp" alt="三式合一" /></picture><br/><sub><b>三式合一</b>——太乙、六壬、遁甲同屏：四课三传嵌在九宫盘中宫，概览 / 太乙 / 六壬 / 遁甲 / 紫微四化页签。</sub></td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hans/qimen-dark.webp"><img src="docs/assets/screenshots/hans/qimen-light.webp" alt="奇门遁甲" /></picture><br/><sub><b>奇门遁甲</b>——时家转盘置闰，九宫星 / 门 / 神 / 干，击刑、入墓、门迫、空亡、驿马标在盘上；概览 / 神煞 / 八宫 / 化解 / 用神页签。</sub></td>
</tr>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hans/liuren-dark.webp"><img src="docs/assets/screenshots/hans/liuren-light.webp" alt="大六壬" /></picture><br/><sub><b>大六壬</b>——天地盘、四课三传与十二天将；右栏格局、毕法、参考、占断等页签。</sub></td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hans/liuyao-dark.webp"><img src="docs/assets/screenshots/hans/liuyao-light.webp" alt="六爻纳甲" /></picture><br/><sub><b>六爻纳甲</b>——时间、数字、铜钱、手动起卦，本卦 / 之卦 / 伏神，世应、六亲、六兽逐爻排列；装卦、断诀、占类、卦辞页签。</sub></td>
</tr>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hans/classics-dark.webp"><img src="docs/assets/screenshots/hans/classics-light.webp" alt="典籍" /></picture><br/><sub><b>典籍</b>——186 种术数古籍的离线书库，按门类浏览，每部标朝代、作者、完整度与底本；可按书名或正文全库检索。</sub></td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hans/almanac-dark.webp"><img src="docs/assets/screenshots/hans/almanac-light.webp" alt="黄历" /></picture><br/><sub><b>黄历</b>——月历网格标农历、节气与日干支，另有老黄历、通书择日、日子馆页签。</sub></td>
</tr>
</table>

<div align="center">
<picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hans/navigation-dark.webp"><img src="docs/assets/screenshots/hans/navigation-light.webp" alt="导航弹层" width="900" /></picture>
<p><em>导航弹层——命盘与推运、易与三式、工具工作台三组归类，支持搜索与最近使用。</em></p>
</div>

---

## 二、技术栈

| 层 | 技术 | 说明 |
| --- | --- | --- |
| 桌面壳 | **Tauri 2（Rust）** | 原生外壳：生命周期 / 窗口 / 运行时引导 / 应用内更新 / 缩放持久化；Developer ID 签名 + Apple 公证；离线运行时随包交付 |
| 前端 | **React 17 + UMI 3 + TypeScript / JS**，Ant Design | D3 绘盘、Babylon.js / Three.js 三维、Plotly 星体地图、Monaco 编辑 AI 导出模板 |
| 后端（业务） | **Java 17 / Spring Boot 2.7**（多模块 Maven） | 承载占星与中国术数核心服务；监听 `:9999`（前端请求体 RSA 加密），重计算转发 Python |
| 后端（计算） | **Python 3.11+**（桌面包内置 3.12） | 封装 Swiss Ephemeris（`pyswisseph`）+ flatlib（改写版）+ vendored 传统术数计算引擎；CherryPy REST `:8899` |

**端口约定**：前端 ↔ Java `:9999`（RSA 加密信封）；Java ↔ Python `:8899`；前端静态端口动态分配（多实例不撞）。

### 架构图

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/architecture-runtime-zh-dark.png">
  <img alt="星阙 Horosa 运行时架构：原生外壳托管界面；界面经本机 Java 业务后端（:9999，RSA 加密）与 Python 计算引擎（:8899）排盘；外部智能体经 MCP / REST 接入；更新从 GitHub Releases 按部件下载" src="docs/assets/architecture-runtime-zh-light.png" width="100%">
</picture>

- **本机运行**：原生外壳（Rust / Tauri 2）启动随安装包附带的 Java 业务后端和 Python 计算引擎，界面跑在外壳的 WebView 里。界面的请求经 RSA 加密发给 `:9999`，重计算再转给 `:8899`；奇门、太乙、金口诀等术数引擎由界面直连 `:8899`。星历、典籍书库等数据随安装包附带，排盘与推运不用联网。
- **AI 分析**：经业务后端转发给你配置的模型接口（Anthropic / OpenAI / Gemini / Ollama 等），密钥存在本机。
- **外部智能体**：在 AI 分析里开启「外部智能体连接」后，Claude、Cursor、Codex 等可经外壳的 MCP / REST 接口调用星阙的工具；不开 App 时用仓库里的 `./horosa`（见下文「无头模式」）。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/architecture-pipeline-zh-dark.png">
  <img alt="星阙 Horosa 从源码到更新：前端、业务后端、计算引擎三块源码过发布自检，打成签名公证的安装包和 8 个增量部件，发到 GitHub Releases；App 内更新只下载变了的部件，校验、暂存后原子替换" src="docs/assets/architecture-pipeline-zh-light.png" width="100%">
</picture>

- **从源码到更新**：三块源码先过发布自检（测试 + 预检闸门），再打成签名、公证的 `.pkg` 安装包和 8 个按内容哈希（SHA-256）区分的增量部件，一起发到 GitHub Releases。App 内更新只下载哈希变了的部件，校验、暂存后原子替换；任何一步失败，已装的版本原封不动，自动改走完整更新。

两张图由 [`docs/assets/src/architecture.py`](docs/assets/src/architecture.py) 生成（中英、明暗各一版，生成前自带版面检查），改了重跑即可。

---

## 三、全功能清单

导航把所有模块归为三组：**命**（命盘与推运）、**卜**（易与三式）、**工具**。模块名与应用内页签一一对应。

### 命 · 命盘与推运

这一层的强项是连贯：读本命、沿时间推开、再带进第二个人，全程不离开同一个工作面。

#### 占星（西方本命盘）
- 回归 / 恒星黄道本命盘；左栏起盘参数、中栏 D3 圆盘、右栏多页签信息。
- **流派一键预设**（含自定）：Brennan / Valens / Ptolemy / Dykes / Houlding / Zoller —— 每档联动黄道·宫制·界系·三分；默认 Brennan 档 = 零回归基线。
- **黄道系统**：回归 + 多种恒星 ayanāṃśa（印度主流族 / 真星定标 / 西占恒星 / 银道银心 / 历史巴比伦 + 历元）。
- **宫位制**：整宫 Whole Sign、Alcabitius、Koch、Porphyry、Equal、Meridian、Sunshine、Pullen SD/SR、APC、福点整宫 等多种。
- **界系（Bounds）**：Egyptian（默认）/ Ptolemaic / Lilly。**三分（Triplicity）**：Dorothean（默认）/ Ptolemaic / Ptolemaic Water Variant。
- **古典参数**（右栏「古典」页签）：日夜生盘（sect）、出界（out-of-bounds）、喜乐宫（joy）、宗派、野逸、月站、Thema Mundi、衍生宫、显赫度（eminence）、klimata。
- **右栏页签**：信息 / 相位 / 行星（+希腊点 Lots）/ 古典 / 可能性 / 格局 / 埃及。
- **3D 盘**（Babylon.js，与 2D 同数据源）、**星体地图 / 占星地理定位 ACG**（含地图选点）。
- **AI / 储存**：底部快捷坞导航各推运法；多类快照；存为命盘、批注。

#### 星运（推运总台）
- **主限法（Primary Directions）**：
  - **方位法（弧算法）**：Ptolemy（半弧比例，默认）/ Alcabitius / Meridian / Porphyry / Equal（黄道）/ Equal（时圈）/ Placidus / Regiomontanus / Campanus / Topocentric / Morinus / Horizontal / Koch / Along-Ecliptic / Edmund Jones 等，均按几何定义实现；两种写法结果确有不同的方法分「（改进）」（严格球面几何，默认）与「（经典）」（传统程序的写法）两项。
  - **方向类型**：In Zodiaco（黄道，默认）/ In Mundo（世俗，各方位法按自身世俗位置定义，含世俗子午 / 地平平行与急动平行）/ Field Plane（场平面）。
  - **取点与方向设置**：相位侧、忽略应星 / 迫星黄纬、传统逆向、月亮视差、真位置、相位点黄纬（五档）、日期年长、恒星迫星；当前组合下不起作用的设置置灰并说明原因。
  - **向运方向**：顺向 Direct / 逆向 Converse / 顺逆合展；**迫星**：映点迫星（antiscia）/ 界限迫星（terms）。
  - **时间换算（time keys，38 档）**：Ptolemy（默认）、Naibod、Cardano、Umar、Wöllner、Plantiko、真太阳弧、Simmonite、Kepler、Brahe、上升弧 / 垂直弧计时等，逐档按定义实现，另有 7 档「（经典）」传统写法。
- **其它推运法**（各独立子页 / 页签）：太阳弧、法达（Firdaria）、小限（Profections）、太阳返照、太阴返照、十年法、十年分段、黄道星释（Zodiacal Releasing）、行星年龄、印占推运、Jaynes 二次推运、行星弧、波斯向运、129 年体系、Balbillus、三分主星、关键点、月相推运、其它回归、产前朔望、二次推运总台、返照时间线、分布、年龄推进点、星历。

#### 八字（四柱）
- 四柱排盘走前端本地引擎；十神、五行力量旺衰、天干地支双层解读。
- **断命流派选择器**：传统综合（默认）/ 扶抑 / 格局 / 调候 / 病药 / 盲派 / 纳音古法。
- **解读层**：命宫数法、五行旺衰、格局（正格 / 变格 / 杂格）、用神三派（扶抑 / 格局 / 调候 + 病药 / 通关）、月律分野、神煞补全、虚岁 / 周岁、盲派结构、纳音古法盘。
- **推运**：大运 / 流年 / 流月 / 流日 / 流时 / 小运（多运限笛卡尔组合）；神煞面板随所选运限刷新。
- **口径选项**：命宫起法（含星命式「逢酉安身」）、节气（不调整 / 按纬度调整）、交节比较（按换算后的出生时刻 / 按出生的绝对时刻）、禄刃定格、卦释配卦。

#### 紫微（紫微斗数）
- 十二宫本命盘（默认字节零回归；任一传本开关走前端本地引擎双路）。
- **四化流派**：通行·飞星（默认基表）/ 全书系 / 中州派 / 北派·通用飞星 / 飞星派 / 透派。
- **分歧点开关**：大限跨度、天马基准、星集、三盘、天伤天使（固定 / 阴阳互换）、闰月、晚子时、定年界线、火铃（三合 / 南派）、空劫命名。
- 天地人三盘、格局本地化（含断语 / 来源 / 破条件）、长生标签层。
- 切到地盘 / 人盘时，命主可固定取天盘命主（默认）或随观察盘命宫重取。
- **推运（运限）**：大限 / 流年（含小限）/ 流月 / 流日 / 流时；四化滑窗最多 3 层（自化仅无运限时）。

#### 七政（七政四余 / 果老星宗）
- 28 宿度系 + 七政（日月水金火木土）+ 四余（罗睺 / 计都 / 紫炁 / 月孛）。
- **双引擎**：Horosa 自研 / Kinastro（Qizheng）。**宿度制**：正恒星 / 古法立成 / 赤道回归。
- 庙旺陷落、化曜、虚实强弱、罗计真平交点 / 月孛真平远地点、七政擢升度数、报时星按真太阳时 / 平太阳时 / 钟表时。
- **大限**：洞微大限（共转法）/ 羽毛大限（古法渐进）。出生神煞 / 流年神煞。三盘面（环形大限盘 / 精选盘 / Qizheng 图）。

#### 印占（印度吠陀占星）
- 北 / 南 / 东印盘式 + 顺逆时针镜像；多种宫制 + 与西占同族 ayanāṃśa。
- **分盘 Vargas**：D1 Rashi … D60（主流分盘 + 分盘集网格）。
- **大运 Dasha**：Vimshottari（默认 120 年）+ Yogini（36）/ Ashtottari（108）/ KP（180）；主期 / Antardasha / 三级子期；Naisargika 自然大运。
- Yoga 自动识别、27 Nakshatra、Shadbala、Ashtakavarga、Vimsopaka、KP（真 Placidus 体系 + 订正）、Tajika / Argala / Gochara、Muhurta / Choghadia 择时、八分点、六座运、多流派器。

#### 辅盘
- **量化盘 / 汉堡学派**：四派 = classic / pure / uranian 美国对称 / cosmo 宇宙生物学；90°（或 45°）拨盘（盘基共 22 档）、中点树、中点相位、中点赤经 / 赤纬坐标、公式求解与聚焦因子、六宫框、图形星历、超海王星虚星（TNP）、次限推运层、校时、宇宙图。
- **希腊星术**：十三分盘（13 次谐波，界限 / 阿拉伯点）。
- **十二分盘、占星地图 / 重置盘、谐波盘（N 次）、龙盘（Draconic）、卜卦盘（五流派）、择日盘、世俗盘**。

#### 合盘
- 关系盘：比较盘（双向相位 / 中点 / 映点）/ 组合盘（中点生成第三盘）/ 影响盘（Synastry，内外双层）/ 时空中点盘 / 马克斯盘 + 关系量化评分。

#### 数算
- 邵子神数 / 铁板神数（扣入法 + 大运）/ 鬼谷分定经（两头钳）/ 北极神数 / 南极神数 / 蠢子数 / 邵子参评数（金锁银匙）/ 河洛理数（先后天八卦 + 爻辞）。

#### 其他（命）
- 演禽 / 万化仙禽（三宫 / 星禽 / 吞啖）；策天飞星（18 星飞布，两派：书法 / 原法）。

### 卜 · 易与三式

易与三式不止是几个独立页签，三式合一已做成一个真正能工作的整合面。

#### 三式（合一）
- 奇门 + 太乙 + 六壬整合呈现于一面，与三式各独立页**同输入同结果 + 同富显示**。
- 快捷页签：概览 / 太乙 / 六壬 / 遁甲（右栏富显示对齐独立页）；全选项流派对齐独立页（奇门各家本地局法、月家定局法、太乙 timeBasis）。

#### 遁甲（奇门遁甲）
- 起局法（置闰 / 拆补 / 茅山 / 无闰 / 阴盘报数）；盘式（转盘 / 飞盘 / 混合）；时家 / 日家 / 月家 / 年家；空亡驿马（日 / 时）；直使。
- 用神取用（基本类 + 查用类 + 生克类）；八宫面板。

#### 六壬（大六壬）
- 四课三传 + 64 课经（课体）。
- 贵人五法、月将三派、分昼夜三派、涉害取舍（含边界口径）、大格、小局、毕法（64 课匹配库）、七政四余子页。
- **AI / 储存**：流派挂载快照（含导出补登）。

#### 六爻（六爻纳甲）
- 全层引擎；**流派预设 + 自定**：通用 / 增删卜易·野鹤 / 卜筮正宗 / 易隐 / 邵伟华新派 / 盲派 / custom。
- 起卦法：摇卦 / 蓍草 / 时间（梅花）/ 报数 / 装卦；断卦设置（占类 / 月破 / 土长生 / 变爻范围 / 卦身 / 飞伏 / 变卦装法 / 神煞 / 六神 / 年界线）；本 / 互 / 之 / 错 / 综卦。

#### 太乙（太乙神数）
- 计神积年（多种古法常数）；盘式（時 / 年 / 月 / 日 / 分計 + 命法式样）；主客算几何（默认 / 加一宫 / 不加一宫）；格局胜负；分野；诸神之算（多类数理）。
- **流派覆盖层**（多轴开关，纯前端派生覆盖）；命法特化；大小限运。盘面落宫高亮 + 格局连线 + 点击面板。

#### 分至（节气盘）
- 24 节气盘 + 回归 / 恒星黄道行星位置 + 节气时刻。

#### 风水
- **两类八派**：户型图阳宅（纳气盘法 / 八卦阳宅法）；理气起盘罗盘（八宅·大游年 / 玄空飞星 / 三合·十二长生水法 / 金锁玉关 / 乾坤国宝 / 紫白飞星）。
- 玄空进阶（替卦兼向 / 城门 / 七星打劫 / 流月）；元运 / 坐向 / 流年流月 / 水口 / 坐卦 / 命。

#### 其他（卜）
- **宿占**（28 / 27 宿月宿 + 宿主 + 纳音）、**统摄法**（四象映八卦）、**皇极经世 / 皇极轨策**（四起卦法 + 时空盘）、**五兆**（五起盘法 + 五分法）、**太玄**（太玄经 81 首揲筮 + 读卦深度）、**荆诀**、**神易数**。
- **飞宫**（飞宫排盘）、**小成图**（大衍筮法，两分 / 三分变体）、**小六壬**（掌诀六神）。
- **金口诀**（多流派）：贵人体系 / 月将换将 / 盘式；五动三动 / 格局 / 四位生克 / 用神 / 神煞 / 应期 / 地分 / 空亡 / 纳音。
- **地占（天文地占）**：16 图盾牌（四母四女四甥 + 判官 + 调和者 + 两见证）/ 宫位图形入宫 / 占星定局 / 完美相位同伴。**多流派**（古典定局 / 行星共鸣 / 现代综合 / 阿拉伯沙占 / 印度骰占 / Sikidy / Hakata）；范围 L0–L4 / 黄道（古典 / 行星）/ 起卦（随机 / 时间 seed 可复现 / 手工 seed）；断语逐图含义。
- **塔罗**：**多牌组**（核心四套 + BOTA / Wirth / Egyptian / Etteilla / Lenormand 36 / Grand Tableau / Kipper 36 / Sibilla 52 / 扑克 52 / Visconti / Minchiate 97）；**多牌阵**；定局法（是否 / 精华 / 生命牌 / 年牌 / 计数链 / 合成叙事）；变体 A/B/C / 尊位 / 同 seed 跨流派一致。

### 工具 · 工作台

#### AI 分析
- **多 LLM 接入**：OpenAI / DeepSeek / Anthropic / Gemini / OpenRouter / Ollama（本地）/ Moonshot(Kimi) / 智谱 / 硅基流动 / Groq / xAI / 自定义 OpenAI 兼容端点。
- **思考 / 推理档**（off / low / medium / high / xhigh / max）；按协议族映射（Anthropic thinking budget / OpenAI reasoning_effort / Gemini thinkingConfig）；视觉模型自动识别。
- 流式对话（SSE，可停止）+ 历史记录 + 资料库（RAG：分块 / 向量嵌入 / 检索 / 关键词 + 向量重排）。
- **技法挂载**：命盘类与事盘类各式法 + 起课时间可铸式法；一键挂载全部式法。
- **结构化导出**：按技法 / 页签过滤段；md / html / json / csv / pdf / docx。

#### 天文馆
- Babylon.js 实时三维天象。**纯天文**：只借宫位，无岁差。
- 日月行星 + 南北交点 + 行星轨迹；中国星官（28 宿四象 / 三垣 / 北斗 / 星官 / 银河，恒真实距星）；西方 88 星座 + IAU 边界 + 星名；四套坐标网格（地平 / 赤道 / 黄道 / 宿度）；刻度叠加；极点与岁差圈 / 日行迹；星等过滤（1.0~6.5，默认 4.0）；点击读坐标 / 角距测量 / 升落中天时刻（大气折射 Bennett）。

#### 黄历
- 农历日期 / 24 节气 / 择日 / 宜忌。

#### 数据库
- 内置高可信名人星盘目录（数万条 A/AA 级名人出生数据），全程离线、秒级检索：关键词 / 星座 / 性别 / 出生年 / 评级 / 分类多维筛选与排序。
- 详情含黄道星盘轮（逆时针、经度递增）、生平事件与分类标签；**一键加入命盘管理**——任选名人导入本地命盘库，在占星 / 八字 / 紫微等任意技法页直接排盘。

#### 玄学史（中国玄学史）
- 以二十四史、太平广记等公有古籍为底，汇编历代玄学人物 · 故事 · 术数源流与天象记录（数千条玄学事件 + 上万条星象记录）。
- 离线中国历史地图 + 人物关系力导图 + 编年时间轴，按朝代 / 技法 / 人物检索；选中历史时刻可一键带入排盘，古籍原文支持反查对照。

#### 典籍
- 离线古籍书库：186 部术数典籍、约 1,700 卷、660 万字，每部写明作者与时代、完整程度、底本与数字文本来源。书架与书目两种看法，读过的书排在「接着读」。
- 阅读器：卷 → 篇两级目录、双行小注与歌诀照原书排，页码点一下即对照影印底本；人名、书名、术语自动标出；划线、批注与笔记，全库与书内检索。
- 原文可一键加入 AI 分析的参考，引用时附段号与出处（简短 / GB/T 7714 / 学术脚注）；读到的断语可直接送去「验证」。

#### 验证
- 把一句断语（来自典籍或你自己）写成命题：盘面条件 × 生平结果，拿内置名人库实测。先试 60 人看判据准不准，再跑全量。
- 结论用白话写明，附风险比与 95% 区间、精确检验的 p 值与门槛、按资料等级 / 性别 / 出生年代分组的森林图，以及从起盘到裁决一步一行、可照着复算的证据链。
- 第一次完整运行前锁定命题（先定判据、再看结果），之后的改动另存新版并留档；可撤销，删除进回收站。

#### 辅助（参考）
- 八卦类象 / 十二串宫 / 八字规则速查；真太阳时计算器。

### 跨技法能力

- **本地储存**：命盘与事盘本地保存（标签、快照、后端原始结构化数据），JSON 导入导出，重开恢复现场。
- **命盘批注**（memo）、起盘配置抽屉（相位选择 / 容许度 / 显示星体 / 星盘组件 / 星盘分布）、小工具抽屉。
- **命令面板与快捷键**：⌘K 打开命令面板，每个页面、子页和主要功能都能搜到、回车就去；⌘/ 看快捷键一览。系统菜单与命令面板用同一张命令表。
- **AI 照你的话操作当前页**（在 AI 分析里开着行动能力时）：翻页、换选项、起一课；会换掉当前内容的按你定的审批档先问。删除、恢复、密钥、授权、导入导出、装更新只有你本人能点。
- **看得清、点得准**：只显图标的按钮都有名字，盘面与画布有文字说明，天文馆有「天体清单」；页面可以只用键盘操作。

---

## 四、下载与安装

普通用户直接下载离线安装包，像任何 macOS 软件一样安装、打开即可。

**[⬇︎ Horosa-Installer-macos-arm64-offline.pkg](https://github.com/Horace-Maxwell/Horosa-MacOS/releases/download/v3.17.0/Horosa-Installer-macos-arm64-offline.pkg)**

适合场景：

- Apple Silicon、macOS 12 及以上
- 弱网或完全离线的环境
- 第一次安装，或者要把安装包转发给别人
- 希望首次打开就能用，不再额外联网拉运行时

无需自备 Python 或 Java，运行时已随包交付。更新只替换程序与共享运行时，不会动你已经保存的命例与事盘数据。

应用内更新为增量更新:未改变的部件直接复用,一次典型升级只下载真正变化的那几个部件。

---

## 五、网页版一键启动（从源码）

不装 .pkg,直接从源码把星阙跑成本地网页版:

- **启动**:双击仓库根目录的 `Horosa_OneClick_Mac.command` —— 有现成构建产物几秒即开浏览器;首次运行自动补齐工具链并构建(Mongo/Redis 对本产品是可选依赖,默认跳过;需要时 `HOROSA_SKIP_DB_SETUP=0` 开启)。
- **停止**:双击 `Horosa_Stop_Mac.command`(回收全部端口实例,只停带本产品指纹的进程,绝不误伤其它软件)。
- **用 ZIP 下载的注意**:GitHub「Download ZIP」会丢脚本执行位——先执行一次 `chmod +x horosa *.command tools/mac/*.command scripts/mac/*.sh`;首次双击若被 Gatekeeper 拦截,右键该文件 → 打开。`git clone` 获取则两者皆免。
- **端口被占**:自动换用 18899/19999/18000 起的空闲口,无需手动处理。
- 全部可调项(端口/跳过构建/下载镜像等)见 [docs/WEB_LOCAL_LAUNCH.md](docs/WEB_LOCAL_LAUNCH.md);大陆网络已内置 TUNA/npmmirror 镜像回退。

---

<a id="mcp"></a>

## 五之二、无头模式 · 终端 · MCP · REST(不开 App,AI 拿到仓库即用)

星阙的全部 AI 工具(建档、起盘、合盘取数、各流派择日、名人库、玄学史……)不开 App 也能用:

- **一键**(仅 macOS;首次 setup 约十几分钟、装完约 5 GB、需联网):`./horosa setup`(首次:工具链 + 构建)→ `./horosa start`(起本机计算服务 + 无头接口服务)→ `./horosa doctor`(自检)。
- **交给 AI**:用 Claude Code 打开本仓库会自动提示接入(根目录 `.mcp.json` 已登记 `./horosa mcp`);Claude Desktop / Cursor / Codex 等把仓库里的 `horosa`(参数 `mcp`)配成 MCP 服务器,写法见 [docs/HEADLESS.md](docs/HEADLESS.md#交给-ai)。
- **终端**:`./horosa tools` / `./horosa call <工具> k=v …` / `./horosa records 张` …(与桌面 App 的终端命令同一组子命令;`--json` 机器可读)。
- **REST**:`./horosa start` 后 `http://127.0.0.1:<端口>/api/v1`(OpenAPI 现生成;令牌在端点文件里)。
- **模型与数据**:`./horosa ai add <接口类型>` 配模型接口(密钥隐藏输入、加密存放;或只用环境变量 `HOROSA_AI_PROVIDER` 等不落盘)供 `run_analysis` 用;`./horosa export` / `./horosa import` 与桌面「全量备份」互通。
- **批量验证**:`./horosa batch 命例.csv -t bazi,astrochart -o out.jsonl`(一批命例逐例逐技法起盘,一行一例 JSONL + 汇总;断点续跑、并发可调;`--celebrities` 用内置名人库约 5.9 万例);`./horosa batch-pack` 打运行包,Linux 服务器上只要 Node + Python(+ JDK)即可跑。见 [docs/HEADLESS.md](docs/HEADLESS.md#批量验证一批命例--一组技法linux-服务器上也能跑)。
- 全部用法、各 AI 客户端配法与排障见 [docs/HEADLESS.md](docs/HEADLESS.md);自测 `./horosa selftest`(真工具、临时数据目录、零窗口)。

## 六、常见问题

**我只是普通用户，需要克隆仓库吗？**
不需要。直接在最新 release 里下载离线 `.pkg` 即可。

**安装完还要自己装 Python 或 Java 吗？**
不需要。离线安装路径已经把运行所需内容纳入流程。

**为什么 release 里还有别的文件？**
自动更新器、安装器、公证与运行时发布链路需要它们。对普通用户来说，真正要点的只有离线 `.pkg`。

**更新时会删掉我的数据吗？**
不会。应用更新与运行时切换替换的是程序与共享运行时，不会清空你保存的命例与事盘。

**支持 Intel 的 Mac 吗？**
暂不支持——当前发布只面向 macOS 12+ 的 Apple Silicon（`arm64`）。

**有英文界面吗？**
有。在页头「设置」里选 English：各页、盘面标注、帮助手册、系统菜单与软件自己的窗口都换成英文；古籍引文与历史记载保留中文原文。

---

## 七、许可与第三方

- **本项目**：[AGPL-3.0-only](LICENSE)。
- **法律与隐私**：服务条款 / 隐私政策 / 安全说明 / 网络说明 / 开源声明,见 [docs/legal](docs/legal/)(中英双语)。
- **第三方**：完整清单与许可证文本见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
  - vendored 传统术数计算引擎：部分上游声明 MIT（许可证文本在对应 `Horosa-Web/vendor/*/LICENSE` 保留）；部分上游未声明许可，单独标注、不擅自假定为任何开源许可。
  - 天球坐标参考数据 d3-celestial（BSD 3-Clause；星座线 / IAU 边界 / 中国三垣派生）。
  - flatlib（改写版）。
  - Swiss Ephemeris（`pyswisseph`）。

---

## 八、致谢

星阙的源流不能忘。最早的星阙 Horosa 由**郑大哥**一手创建，**荀爽-Herakleios** 参与辅助设计，并把相关 App 与 Web 公开出来，后来者才有得研究、学习与延展。本 macOS 版正是在他们搭好的星阙体系、术数工作流与公开分享精神之上，继续做 macOS 交付、运行时打包、功能整合与体验改良。

特别感谢 [kentang2017](https://github.com/kentang2017) 长期公开的传统术数 Python 项目 —— 星阙接入或适配了其中多项计算引擎；已声明 MIT 的上游在 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) 与对应 vendored 目录保留许可证，未找到明确开源声明的项目则单独标注、避免混同。也感谢每一位持续测试、反馈、修复，推动星阙变得更完整的人。

---

## 九、文档与入口

- 安装器与发布链路：[Horosa_Desktop_Installer/README.md](Horosa_Desktop_Installer/README.md)
- 社区文档：[CONTRIBUTING.md](CONTRIBUTING.md) · [SECURITY.md](SECURITY.md) · [SUPPORT.md](SUPPORT.md) · [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- 法律与隐私：[docs/legal](docs/legal/)(服务条款 · 隐私政策 · 安全 · 网络 · 开源声明)
- 第三方许可：[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)
- 应用源码：`Horosa-Web/` —— 前端 `astrostudyui`，后端 `astrostudysrv` / `astropy`，引擎 `vendor`
- 语言版本：[README.md](README.md)（中文首页）· [README_ZH_HANT.md](README_ZH_HANT.md)（繁體中文）· [README_EN.md](README_EN.md)（English Guide）· [README_JA.md](README_JA.md)（日本語）

---

## 十、作者的其他项目

- **[FactPack](https://github.com/Horace-Maxwell/factpack)**：个人每日新闻简报助手
- **[Horosa Skill](https://github.com/Horace-Maxwell/horosa-skill)**：星阙术数 Skill，让 AI 直接调用星阙的排盘引擎
- **[星阙 Horosa · Windows 版](https://github.com/Horace-Maxwell/Horosa-Windows)**：同一套功能的 Windows 桌面版
- **[星阙 Horosa · Linux 版（测试版）](https://github.com/Horace-Maxwell/Horosa-Linux)**：同一套功能的 Linux 桌面版，目前是测试版，提供 x64 的 AppImage 与 deb 安装包
- **[星阙 Horosa · Apple Watch 版](https://apps.apple.com/app/id6812405168)**：黄历、八字、六壬、奇门、六爻，全部在手表上离线计算，不需要 iPhone；App Store 免费下载（中国大陆区暂未上架）
- **[星阙 3D · Meta Quest 版](https://github.com/Horace-Maxwell/Horosa-3D)**：把天文馆、3D 星盘与主限法天球带进 Meta Quest 头显，一打开就站在天球正中；全部在头显本机计算、断网可用；已上架 Meta Horizon Store
- **[星阙 Horosa 手机版 · Mac 适配](https://github.com/Horace-Maxwell/Horosa-PhoneAPP-Mac)**：参考荀爽所发的星阙手机 App 做的 Mac 适配，请不要忘记爽哥和所有开发团队人员的贡献
- **[UI-Studio](https://github.com/Horace-Maxwell/UI-Studio)**：从调研到交付的完整界面设计流程

---

## Star History

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=horace-maxwell/horosa-web-app-comprehensively-improved-macos&type=Date&theme=dark" />
  <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=horace-maxwell/horosa-web-app-comprehensively-improved-macos&type=Date" width="100%" />
</picture>

<sub>[star-history.com](https://star-history.com/#Horace-Maxwell/Horosa-MacOS&Date)</sub>
