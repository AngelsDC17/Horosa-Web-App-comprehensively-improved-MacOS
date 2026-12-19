<div align="center">

[简体中文](README.md) · [繁體中文](README_ZH_HANT.md) · **English** · [日本語](README_JA.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-en-dark.png">
  <img alt="Horosa (星阙): every kind of metaphysics, in one native Mac app" src="docs/assets/banner-en-light.png" width="100%">
</picture>

### An all-in-one desktop workstation for Chinese and Western divination arts

26 techniques, offline charts, timing and AI analysis. *地表最强全能玄学术数 Mac 工作站*

[![License](https://img.shields.io/github/license/Horace-Maxwell/Horosa-MacOS?style=for-the-badge&color=9a7536)](LICENSE)
[![Release](https://img.shields.io/github/v/release/Horace-Maxwell/Horosa-MacOS?style=for-the-badge&label=release&color=15130f)](https://github.com/Horace-Maxwell/Horosa-MacOS/releases/latest)
[![Platform](https://img.shields.io/badge/macOS%2012%2B-Apple%20Silicon-15130f?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/Horace-Maxwell/Horosa-MacOS/releases/latest)
[![Installer downloads](https://img.shields.io/badge/installer%20downloads-5.5k-9a7536?style=for-the-badge)](https://github.com/Horace-Maxwell/Horosa-MacOS/releases)

[![Signed & Notarized](https://img.shields.io/badge/Developer%20ID-signed%20%26%20notarized-1f6feb?style=flat-square)](https://github.com/Horace-Maxwell/Horosa-MacOS/releases/latest)
[![Discussions](https://img.shields.io/github/discussions/Horace-Maxwell/Horosa-MacOS?style=flat-square&label=discussions)](https://github.com/Horace-Maxwell/Horosa-MacOS/discussions)
[![MCP](https://img.shields.io/badge/AI-MCP%20%C2%B7%20CLI%20%C2%B7%20REST-8a8270?style=flat-square)](#mcp)
[![Stars](https://img.shields.io/github/stars/Horace-Maxwell/Horosa-MacOS?style=flat-square)](https://github.com/Horace-Maxwell/Horosa-MacOS/stargazers)

**[⬇️ Download](https://github.com/Horace-Maxwell/Horosa-MacOS/releases/download/v3.17.0/Horosa-Installer-macos-arm64-offline.pkg)** · **[🖼 Screenshots](#screenshots)** · **[📚 Features](#features)** · [🤖 Use with AI](#mcp) · [📜 All releases](https://github.com/Horace-Maxwell/Horosa-MacOS/releases)

</div>

---

## Contents

1. [What Horosa Is](#1-what-horosa-is)
2. [Technology Stack](#2-technology-stack)
3. [What's Inside (Fate / Divination / Tools)](#3-whats-inside)
4. [Download & Install](#4-download--install)
5. [Run the Web Version from Source](#5-run-the-web-version-from-source)
   - [5b. Headless mode · terminal · MCP · REST](#5b-headless-mode--terminal--mcp--rest-no-app-needed-ready-for-ai-agents)
6. [FAQ](#6-faq)
7. [License & Third-Party Notices](#7-license--third-party-notices)
8. [Acknowledgements](#8-acknowledgements)
9. [Documentation & Entry Points](#9-documentation--entry-points)

---

## 1. What Horosa Is

Horosa is a desktop workstation for metaphysics and divination that puts almost every traditional art inside a single native macOS application. Western astrology (natal charts, the full timing chain, relationship charts) sits next to the Chinese systems (Bazi, Ziwei, Qimen, Liuren, Taiyi, Liuyao, Feng Shui, Qizheng Siyu), Vedic astrology, Hellenistic astrology, Hamburg-school quantitative charts, Tarot, geomancy and more — with built-in multi-LLM AI analysis on top.

The goal: **stop hopping between a dozen single-purpose web chart calculators, and never hand-assemble the Python / Java / ephemeris runtime underneath.** Download one signed, notarized, offline installer and open a finished app.

This repository is the macOS delivery of that app: the application source, the shared runtime, the Tauri desktop shell, and the release pipeline that turns all of it into a single `.pkg`.

- **Current version**: 3.17.0 (runtime `3.17.0-runtime1`)
- **Platform**: macOS 12+ on Apple Silicon (`arm64`) only
- **Interface**: Simplified Chinese / Traditional Chinese / English
- **License**: AGPL-3.0-only

### Interface languages

Horosa runs in Simplified Chinese, Traditional Chinese or English. Pick one under **Settings** in the page header; it applies at once and is remembered.

- **Choose at install time**: the installer's Installation Type step offers English, 简体中文 (Simplified Chinese) or 繁體中文 (Traditional Chinese), and the app opens in that language from the first launch (updates keep your current setting by default). The installer's own pages follow your system language.
- **The whole app switches**: buttons, explanations, chart labels, the right-hand tabs and the help manual, as well as the system menu bar, system dialogs, and the launch, Preferences and Diagnostics windows.
- **Terms follow the English literature**: each art uses the names found in its English-language books and scholarship (for example, the eight Gates of Qimen and Taiyi, and the Four Prognostications of Liuren), with one term per concept within an art. The help manual includes a Chinese–English glossary.
- **Sources stay in the original**: quotations from the classics, historical entries and personal names are shown as written; the seals of named masters keep their characters.
- **Laid out for English**: label columns, tabs and chart text are sized for English, so nothing wraps mid-word or overflows. The Chinese interfaces are unchanged, and switching back and forth leaves no trace.

### Screenshots

<p align="center"><img src="docs/assets/tour.gif" alt="A tour of six Horosa workspaces: Western astrology, Bazi, Zi Wei, Qimen, Liu Ren and the Three Arts (sample charts)" width="900" /></p>

<table>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/en/astrology-dark.webp"><img src="docs/assets/screenshots/en/astrology-light.webp" alt="Astrology (Western natal chart)" /></picture><br/><sub><b>Astrology (Western natal chart)</b> — time, place and school presets on the left, the wheel in the centre, and Info / Aspects / Planets / Classical tabs on the right (more under ⋯), with a pattern overview of the chart ruler, mutual receptions and receptions.</sub></td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/en/bazi-dark.webp"><img src="docs/assets/screenshots/en/bazi-light.webp" alt="Bazi" /></picture><br/><sub><b>Bazi</b> — simple / detailed / classical plates with ten gods and hidden stems, five-element strength, structure and useful god; major luck, annual, monthly and daily periods linked layer by layer.</sub></td>
</tr>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/en/ziwei-dark.webp"><img src="docs/assets/screenshots/en/ziwei-light.webp" alt="Ziwei (Purple Star astrology)" /></picture><br/><sub><b>Ziwei (Purple Star astrology)</b> — the twelve-palace chart with Sihua flying lines; basic info, four pillars and major limits on the right, plus Periods, Patterns and Reference tabs.</sub></td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/en/vedic-dark.webp"><img src="docs/assets/screenshots/en/vedic-light.webp" alt="Vedic astrology (Jyotish)" /></picture><br/><sub><b>Vedic astrology (Jyotish)</b> — the chart in South Indian style (North and East Indian styles and D1–D60 divisional charts can be chosen), Vimshottari and other dashas level by level, with Varga / Panchanga / Dasha / Planets tabs (more under ⋯).</sub></td>
</tr>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/en/directions-dark.webp"><img src="docs/assets/screenshots/en/directions-light.webp" alt="Forecasting · primary directions" /></picture><br/><sub><b>Forecasting · primary directions</b> — method, arc, house system, time key and direct / converse in one toolbar; every direction listed with its age and date, and a right-hand column that reaches the 30-plus other timing techniques.</sub></td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/en/planetarium-dark.webp"><img src="docs/assets/screenshots/en/planetarium-light.webp" alt="Planetarium" /></picture><br/><sub><b>Planetarium</b> — ground-observer and celestial-sphere modes, a real-time sky with obliquity and sidereal time, and a body list with altitude and azimuth; click a body for its coordinates and rise / transit / set times.</sub></td>
</tr>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/en/sanshi-dark.webp"><img src="docs/assets/screenshots/en/sanshi-light.webp" alt="San Shi United" /></picture><br/><sub><b>San Shi United</b> — Taiyi, Liuren and Qimen on one screen: the four lessons and three transmissions set inside the nine-palace plate, with Overview / Taiyi / Liuren / Qimen / Ziwei Sihua tabs.</sub></td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/en/qimen-dark.webp"><img src="docs/assets/screenshots/en/qimen-light.webp" alt="Qimen Dunjia" /></picture><br/><sub><b>Qimen Dunjia</b> — the hour-based rotating plate with intercalation; stars, doors, deities and stems in nine palaces; Overview / Shen Sha / Eight Palaces tabs on the right (more under ⋯).</sub></td>
</tr>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/en/liuren-dark.webp"><img src="docs/assets/screenshots/en/liuren-light.webp" alt="Da Liuren" /></picture><br/><sub><b>Da Liuren</b> — heaven and earth plates, four lessons, three transmissions and the twelve generals; Patterns / Info / Bi Fa / Reference tabs on the right (more under ⋯).</sub></td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/en/liuyao-dark.webp"><img src="docs/assets/screenshots/en/liuyao-light.webp" alt="Liuyao (Najia)" /></picture><br/><sub><b>Liuyao (Najia)</b> — cast by time, yarrow stalks, at random or by hand, among other methods; original / changed / hidden hexagrams with Shi-Ying, six relations and six beasts line by line; Overview / Hexagram Setup / Judgment tabs (more under ⋯).</sub></td>
</tr>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/en/classics-dark.webp"><img src="docs/assets/screenshots/en/classics-light.webp" alt="Classics" /></picture><br/><sub><b>Classics</b> — an offline library of 186 classical works on the arts, browsed by discipline, each with its period, author, completeness and base edition, shown as covers or a catalogue; search by title or full text.</sub></td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/en/almanac-dark.webp"><img src="docs/assets/screenshots/en/almanac-light.webp" alt="Almanac" /></picture><br/><sub><b>Almanac</b> — a month grid with lunar dates, solar terms and day pillars, with Lunar Calendar, Traditional Almanac, Tong Shu date selection and Date Studio tabs.</sub></td>
</tr>
</table>

<div align="center">
<picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/en/navigation-dark.webp"><img src="docs/assets/screenshots/en/navigation-light.webp" alt="Navigation overlay" width="900" /></picture>
<p><em>Navigation overlay — Charts & Forecasting, Yi & San Shi, and Tools grouped together, with search and recents.</em></p>
</div>

---

## 2. Technology Stack

| Layer | Technology | Notes |
| --- | --- | --- |
| Desktop shell | **Tauri 2 (Rust)** | Native shell: lifecycle / windows / runtime bootstrap / in-app updates / zoom persistence; Developer ID signed + Apple notarized; the offline runtime ships inside the package |
| Frontend | **React 17 + UMI 3 + TypeScript / JS**, Ant Design | D3 chart drawing, Babylon.js / Three.js 3D, Plotly astro-maps, Monaco editor for AI export templates |
| Backend (business) | **Java 17 / Spring Boot 2.7** (multi-module Maven) | Hosts the core astrology and Chinese-method services; listens on `:9999` (request bodies RSA-encrypted); heavy computation is forwarded to Python |
| Backend (computation) | **Python 3.11+** (the desktop package bundles 3.12) | Wraps Swiss Ephemeris (`pyswisseph`) + flatlib (modified) + vendored traditional-method engines; CherryPy REST on `:8899` |

**Port conventions**: frontend ↔ Java `:9999` (RSA-encrypted envelope); Java ↔ Python `:8899`; the frontend's static port is allocated dynamically (multiple instances never collide).

### Architecture

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/architecture-runtime-en-dark.png">
  <img alt="Horosa runtime architecture: a native shell hosts the interface; the interface computes charts through a local Java backend (:9999, RSA-encrypted) and a Python compute engine (:8899); external agents connect over MCP / REST; updates arrive per component from GitHub Releases" src="docs/assets/architecture-runtime-en-light.png" width="100%">
</picture>

- **On your Mac**: the native shell (Rust / Tauri 2) starts the bundled Java backend and Python compute engine, and the interface runs in the shell's WebView. Interface requests go to `:9999` RSA-encrypted, and heavy computation is forwarded to `:8899`; the traditional Chinese engines (Qimen, Taiyi, Jinkou and others) are called directly on `:8899`. Ephemerides, the classics library and other data ship inside the installer, so charts and progressions need no network.
- **AI analysis**: forwarded by the backend to the model API you configure (Anthropic / OpenAI / Gemini / Ollama and others); keys stay on your Mac.
- **External agents**: once "external agent connection" is switched on in AI analysis, Claude, Cursor, Codex and others can call Horosa's tools through the shell's MCP / REST endpoints; without the app, use `./horosa` from this repository (see "Headless mode" below).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/architecture-pipeline-en-dark.png">
  <img alt="Horosa from source to update: three source trees pass the release gate, then ship as a signed, notarized installer plus 8 update parts on GitHub Releases; the in-app updater downloads only changed parts, verifies and stages them, then swaps atomically" src="docs/assets/architecture-pipeline-en-light.png" width="100%">
</picture>

- **From source to update**: the three source trees first pass the release gate (tests + preflight checks), then ship as a signed, notarized `.pkg` installer plus 8 update parts identified by content hash (SHA-256), all on GitHub Releases. The in-app updater downloads only parts whose hash changed, verifies and stages them, then swaps them in atomically; if any step fails, the installed version stays untouched and a full update takes over.

Both diagrams are generated by [`docs/assets/src/architecture.py`](docs/assets/src/architecture.py) (Simplified Chinese, Traditional Chinese and English, light and dark, with a built-in layout check); edit and re-run it to update them.

---

<a id="features"></a>

## 3. What's Inside

The navigation groups every module under three headings: **Fate (命)** — charts and timing, **Divination (卜)** — the Yi and the Three Formulae, and **Tools (工具)**. Module names map one-to-one onto the tabs inside the app.

### Fate (命) · Charts & Forecasting

The strength of this layer is continuity: read a natal chart, walk it forward through time, then bring in a second person — all on the same surface.

#### Astrology (Western natal chart)
- Tropical / sidereal natal charts; chart parameters on the left, a D3 wheel in the center, multi-tab details on the right.
- **One-click school presets** (plus custom): Brennan / Valens / Ptolemy / Dykes / Houlding / Zoller — each preset sets zodiac, house system, bounds and triplicities together; the default Brennan preset is the zero-regression baseline.
- **Zodiacs**: tropical plus many sidereal ayanāṃśas (mainstream Indian family / true-star calibrated / Western sidereal / galactic / historical Babylonian + epochs).
- **House systems**: Whole Sign, Alcabitius, Koch, Porphyry, Equal, Meridian, Sunshine, Pullen SD/SR, APC, Whole Sign from the Part of Fortune, and more.
- **Bounds**: Egyptian (default) / Ptolemaic / Lilly. **Triplicities**: Dorothean (default) / Ptolemaic / Ptolemaic water variant.
- **Classical parameters** (the "Classical" tab): sect, out-of-bounds, planetary joys, hayz, feral, lunar mansions, Thema Mundi, derived houses, eminence, klimata.
- **Right-hand tabs**: Info / Aspects / Planets (+ Hellenistic Lots) / Classical / Possibilities / Patterns / Egyptian.
- **3D chart** (Babylon.js, same data source as the 2D wheel), **astro-map / astrocartography (ACG)** with map point picking.
- **AI / storage**: the bottom quick dock jumps to each timing technique; multiple snapshot types; save as a chart record, add notes.

#### Forecasting (the directions hub)
- **Primary directions**:
  - **Methods (arc algorithms)**: Ptolemy (semi-arc proportion, default) / Alcabitius / Meridian / Porphyry / Equal (ecliptic) / Equal (hour circle) / Placidus / Regiomontanus / Campanus / Topocentric / Morinus / Horizontal / Koch / Along-Ecliptic / Edmund Jones and more, each implemented from its geometric definition; where the two readings really differ, a method is offered as "(improved)" (strict spherical geometry, default) and "(classic)" (the traditional program convention).
  - **Direction types**: in zodiaco (default) / in mundo (each method's own mundane position, with mundane meridian / horizon parallels and rapt parallels) / field plane.
  - **Point and direction settings**: aspect side, ignore significator / promissor latitude, traditional converse, lunar parallax, true position, aspect-point latitude (five modes), date year length, fixed-star promissors; settings with no effect in the current combination are greyed out with the reason.
  - **Motion**: direct / converse / both; **promissors**: antiscia / terms (bounds).
  - **Time keys (38)**: Ptolemy (default), Naibod, Cardano, Umar, Wöllner, Plantiko, true solar arc, Simmonite, Kepler, Brahe, ascendant-arc / vertical-arc timing and more, each implemented from its definition, plus 7 "(classic)" traditional variants.
- **Other timing techniques** (each on its own sub-page or tab): solar arc, Firdaria, profections, solar return, lunar return, decennials, decennial segments, zodiacal releasing, planetary ages, Vedic progressions, Jaynes secondary progressions, planetary arc, Persian directions, the 129-year system, Balbillus, triplicity lords, key points, lunar-phase progressions, other returns, prenatal syzygy, the secondary-progression hub, return timeline, distributions, age-point, the ephemeris, evolutive directions (Néroman, logarithmic time scale), the direction figure (Bezza, mundane motion under the true solar arc with contacts), diurnal profections (Jay, RAMC +30° per year) and the double zodiac (Michon, tropical / sidereal superpositions in five harmonic families).

#### Bazi (Four Pillars)
- Four-pillar charting runs on the frontend's local engine; ten gods, five-element strength, stem and branch readings on two layers.
- **School selector for interpretation**: classic synthesis (default) / support-restrain / pattern / seasonal adjustment / disease-remedy / blind school / Nayin classical.
- **Reading layers**: life-palace numerology, five-element prosperity, patterns (regular / variant / miscellaneous), three schools of useful god (support-restrain / pattern / seasonal adjustment + disease-remedy / mediation), monthly commander, complete Shensha, nominal / actual age, blind-school structure, Nayin classical plate.
- **Timing**: major luck / annual / monthly / daily / hourly / minor luck (Cartesian combinations of several period levels); the Shensha panel follows the selected period.
- **Calibre options**: life-palace method (including the Xingming method, which places the body palace at You), solar terms (as computed, or shifted by latitude), how the birth time is compared with a solar-term boundary (the corrected birth time, or the absolute moment of birth), how the Jianlu and Yangren patterns are set, and how the trigrams are paired with the stems.

#### Ziwei (Purple Star astrology)
- Twelve-palace natal chart (default output is byte-for-byte stable; any variant switch runs the frontend's local engine as a second path).
- **Sihua (four transformations) schools**: common Feixing (default base table) / Quanshu lineage / Zhongzhou school / Northern school · general Feixing / Feixing school / Tou school.
- **Divergence switches**: major-limit span, Tianma basis, star set, three plates, Tianshang / Tianshi (fixed / yin-yang swap), leap month, late Zi hour, year boundary, Huo / Ling (triple-harmony / Southern school), Kong / Jie naming.
- Heaven / Earth / Human plates, localized patterns (with verdicts / sources / breaking conditions), a long-life label layer.
- On the Earth and Human plates, the life lord either stays with the Heaven plate (default) or is re-derived from that plate's life palace.
- **Timing (luck periods)**: major limit / annual (incl. minor limit) / monthly / daily / hourly; stacked Sihua cards up to 3 layers (self-transformation only when no period is selected).

#### Qizheng (Qizheng Siyu / Guolao)
- The 28-mansion degree system + the seven governors (Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn) + the four remainders (Rahu / Ketu / Ziqi / Yuebei).
- **Two engines**: Horosa's own / Kinastro (Qizheng). **Mansion degree systems**: true sidereal / classical tables / equatorial tropical.
- Dignities, transformations, true / mean nodes, Yuebei true / mean apogee, exaltation degrees, time-telling star by true solar time, mean solar time or clock time.
- **Major limits**: Dongwei (co-rotation) / Yumao (classical progressive). Natal and annual Shensha. Three plate views (ring major-limit plate / curated plate / Qizheng diagram).

#### Vedic astrology (Jyotish)
- North / South / East Indian chart styles with clockwise / counter-clockwise mirroring; many house systems and the same ayanāṃśa family as the Western module.
- **Vargas**: D1 Rashi … D60 (mainstream divisional charts + a divisional grid).
- **Dashas**: Vimshottari (default, 120 years) + Yogini (36) / Ashtottari (108) / KP (180); mahadasha / antardasha / third-level sub-periods; Naisargika natural dasha.
- Automatic Yoga detection, 27 Nakshatras, Shadbala, Ashtakavarga, Vimsopaka, KP (true Placidus system with corrections), Tajika / Argala / Gochara, Muhurta / Choghadia electional timing, octants, six-seat progressions, multi-school toolkits.

#### Auxiliary charts
- **Quantitative / Hamburg school**: four schools = classic / pure / Uranian (American symmetrical) / cosmobiology; 90° (or 45°) dial (22 dial bases), midpoint trees, midpoint aspects, midpoints in right ascension / declination, a formula solver with a focus factor, six-house frames, graphic ephemeris, trans-Neptunian points (TNPs), a secondary-progression layer, rectification, cosmogram.
- **Hellenistic**: the thirteen-division chart (13th harmonic; bounds / Arabic parts).
- **Twelfth-parts, astrocartography / relocation chart, harmonic charts (N-th), Draconic chart, horary charts (five schools), electional charts, mundane charts.**

#### Relationship charts
- Comparison (bi-directional aspects / midpoints / antiscia) / composite (a third chart from midpoints) / synastry (inner and outer rings) / time-space midpoint / Marks chart, plus quantitative relationship scoring.

#### Numerology (Shushu)
- Shaozi Shenshu / Tieban Shenshu (the "hooking" method + major luck) / Guigu Fendingjing (two-headed pincers) / Beiji Shenshu / Nanji Shenshu / Chunzi Shu / Shaozi Canping Shu (golden lock and silver key) / Heluo Lishu (pre- and post-heaven trigrams with line texts).

#### Other (Fate)
- Yanqin / Wanhua Xianqin (three palaces / star-bird / devouring); Cetian Feixing (18 stars, two schools: book method / original method).

### Divination (卜) · The Yi and the Three Formulae

The Yi and the Three Formulae are more than independent tabs: San Shi United is a genuinely working integrated surface.

#### San Shi United (the Three Formulae together)
- Qimen + Taiyi + Liuren presented on one surface, **same input, same result and same rich display** as each standalone page.
- Quick tabs: Overview / Taiyi / Liuren / Qimen (right-hand rich display aligned with the standalone pages); every school option matches the standalone page (local Qimen plate methods of each lineage, monthly-formula plate setting, Taiyi time basis).

#### Qimen Dunjia
- Plate-setting methods (intercalation / split-and-supplement / Maoshan / no-leap / yin-plate by number); plate styles (rotating / flying / hybrid); hour / day / month / year formulae; void and post-horse (day / hour); duty envoy.
- Useful-god selection (basic + lookup + generation/control classes); eight-palace panel.

#### Da Liuren
- Four lessons, three transmissions + the 64 lesson classics (lesson bodies).
- Five noble-person methods, three monthly-general schools, three day/night divisions, harm-involvement selection (with boundary conventions), major patterns, minor situations, Bifa (a 64-lesson matching library), a Qizheng Siyu sub-page.
- **AI / storage**: school-aware mounted snapshots (with export supplements).

#### Liuyao (Najia hexagrams)
- A full-layer engine; **school presets + custom**: general / Zengshan Buyi · Yehe / Bushi Zhengzong / Yiyin / Shao Weihua's new school / blind school / custom.
- Casting methods: coins / yarrow stalks / time (Meihua) / numbers / manual; verdict settings (question type / monthly break / earth long-life / changing-line range / hexagram body / flying-hidden / changed-hexagram installation / Shensha / six beasts / year boundary); original / nuclear / changed / inverse / reversed hexagrams.

#### Taiyi (Taiyi Shenshu)
- Accumulated years for the reckoning deity (several classical constants); plate styles (hour / year / month / day / minute reckoning + fate-method layouts); host–guest reckoning geometry (default / plus one palace / without); pattern win-lose; field allocation; the deities' reckonings (several numerical classes).
- **School overlay layer** (multi-axis switches, derived purely on the frontend); fate-method specialization; major and minor limits. Palace highlighting + pattern lines + click-through panels.

#### Solstices & Equinoxes (solar-term chart)
- The 24-solar-term chart + tropical / sidereal planetary positions + solar-term times.

#### Feng Shui
- **Two families, eight schools**: floor-plan residential (Naqi plate method / Bagua residential method); compass-based Liqi charting (Bazhai · Da Youmian / Xuankong Feixing / Sanhe · twelve-stage water method / Jinsuo Yuguan / Qiankun Guobao / Zibai Feixing).
- Advanced Xuankong (replacement trigram with inclined facing / city gate / seven-star robbery / monthly stars); period / sitting-facing / annual & monthly / water mouth / sitting trigram / fate.

#### Other (Divination)
- **Mansion divination** (28 / 27 lunar mansions + mansion lord + Nayin), **Tongshe method** (four images mapped onto the eight trigrams), **Huangji Jingshi / Huangji Guice** (four casting methods + a time-space plate), **Wuzhao** (five plate methods + five division methods), **Taixuan** (the 81 heads of the Taixuan Jing with stalk casting + reading depth), **Jingjue**, **Shenyishu**.
- **Feigong** (flying-palace charting), **Xiaochengtu** (the Great Derivation yarrow method, two- / three-division variants), **Xiao Liuren** (palm six-deity method).
- **Jinkou Jue** (several schools): noble-person systems / monthly-general replacement / plate styles; five movements and three movements / patterns / four-position generation and control / useful gods / Shensha / timing / earth division / void / Nayin.
- **Geomancy (astrological geomancy)**: the sixteen figures in a shield chart (four mothers, four daughters, four nieces + judge + reconciler + two witnesses) / figures in houses / astrological house assignment / perfection and companionship. **Several schools** (classical house assignment / planetary resonance / modern synthesis / Arabic sand divination / Indian dice divination / Sikidy / Hakata); scope L0–L4 / zodiac (classical / planetary) / casting (random / reproducible time seed / manual seed); figure-by-figure meanings.
- **Tarot**: **many decks** (the core four + BOTA / Wirth / Egyptian / Etteilla / Lenormand 36 / Grand Tableau / Kipper 36 / Sibilla 52 / playing cards 52 / Visconti / Minchiate 97); **many spreads**; reading methods (yes-no / quintessence / life card / year card / counting chains / composite narrative); variants A/B/C / reversals / one seed gives the same result across schools.

### Tools (工具) · Workbenches

#### AI Analysis
- **Multi-LLM access**: OpenAI / DeepSeek / Anthropic / Gemini / OpenRouter / Ollama (local) / Moonshot (Kimi) / Zhipu / SiliconFlow / Groq / xAI / any custom OpenAI-compatible endpoint.
- **Thinking / reasoning levels** (off / low / medium / high / xhigh / max), mapped per protocol family (Anthropic thinking budget / OpenAI reasoning effort / Gemini thinking config); vision-capable models are detected automatically.
- Streaming chat (SSE, stoppable) + conversation history + a materials library (RAG: chunking / vector embeddings / retrieval / keyword + vector re-ranking).
- **Technique mounting**: every chart-type and case-type technique, plus techniques castable from a casting time; one click mounts them all.
- **Structured export**: filter sections by technique / tab; md / html / json / csv / pdf / docx.

#### Planetarium
- Real-time 3D sky on Babylon.js. **Pure astronomy**: it borrows only the house frame and applies no sidereal (precession) offset.
- Sun, Moon, planets + lunar nodes + planetary tracks; Chinese asterisms (the 28 mansions in four symbols / the three enclosures / the Big Dipper / asterisms / the Milky Way, always on their real stars); the 88 Western constellations + IAU boundaries + star names; four coordinate grids (horizon / equatorial / ecliptic / mansion degrees); scale overlays; poles and the precession circle / the analemma; magnitude filter (1.0–6.5, default 4.0); click to read coordinates / angular-distance measurement / rise, transit and set times (Bennett atmospheric refraction).

#### Almanac
- Lunar calendar dates / 24 solar terms / date selection / suitable and unsuitable activities.

#### Database
- A built-in catalog of high-confidence celebrity charts (tens of thousands of A/AA-rated birth records), fully offline with sub-second search: keyword / sign / gender / birth year / rating / category filters and sorting.
- Each entry shows a zodiac wheel (counter-clockwise, increasing longitude), life events and category tags; **one click adds it to chart management** — import any celebrity into your local chart library and cast it directly on the astrology / Bazi / Ziwei pages.

#### History of Chinese Metaphysics
- Built on public-domain classics (the Twenty-Four Histories, the Taiping Guangji and others): a compilation of figures, stories, the lineages of the arts and celestial-event records (thousands of events and tens of thousands of observations).
- An offline historical map of China + a force-directed relationship graph + a chronological timeline, searchable by dynasty / discipline / person; any historical moment can be sent straight into a chart, with the original classical text available for cross-checking.

#### Classics
- An offline library of 186 classical works on the arts (about 1,700 fascicles, 6.6 million characters). Each work lists its author and period, how complete it is, its base edition and the source of the digital text. Browse it as a bookshelf or a catalogue; books you have opened appear under "Continue reading".
- The reader shows a fascicle → section outline, keeps interlinear notes and verses laid out as in the original, and links each page number to the scanned base text. Persons, books and terms are marked; you can highlight, annotate and keep notes, and search the whole library or one book.
- Send any passage to AI analysis as a reference, cited by paragraph number and source (short form, GB/T 7714 or academic footnote), or send a verdict you read straight to Verify.

#### Verify
- Turn a verdict, from the classics or your own, into a claim — a chart condition and a life outcome — and test it against the built-in celebrity database. Try it on 60 people first to check the criteria, then run the full set.
- The result is stated in plain words, with the risk ratio and its 95% interval, an exact test's p-value against a fixed threshold, a forest plot by data rating, sex and birth decade, and an evidence chain from casting to verdict that you can recompute step by step.
- A claim is locked before its first full run, so the criteria are fixed before you see the result; later edits are saved as new versions and kept on record. Changes can be undone, and deleted claims go to a recycle bin.

#### Reference
- Trigram imagery / the twelve chained palaces / quick Bazi rule lookups; a true-solar-time calculator.

### Cross-technique capabilities

- **Local storage**: chart records and case records are saved locally (tags, snapshots, raw structured backend data), with JSON import / export and full state restore on reopen.
- **Chart notes** (memo), the charting configuration drawer (aspect selection / orbs / displayed bodies / chart components / chart distribution), and a small-tools drawer.
- **Command palette and shortcuts**: ⌘K opens a command palette that reaches every page, sub-page and main action; ⌘/ lists the keyboard shortcuts. The system menu uses the same command list.
- **AI that works the current page** (with Agent Actions on in AI analysis): the assistant can switch pages, change options and cast a chart when you ask; anything that would replace what you are looking at asks first, according to the approval level you set. Deleting, restoring, keys, permissions, import / export and installing updates are left to you.
- **Readable and reachable**: icon-only buttons are labelled, charts and canvases have text descriptions, the planetarium has a Body List, and pages can be used from the keyboard alone.

---

## 4. Download & Install

Regular users should go straight to the offline installer and open Horosa like any other macOS app.

**[⬇︎ Horosa-Installer-macos-arm64-offline.pkg](https://github.com/Horace-Maxwell/Horosa-MacOS/releases/download/v3.17.0/Horosa-Installer-macos-arm64-offline.pkg)**

Best for:

- Apple Silicon Macs on macOS 12 or later
- weak-network or fully offline environments
- a first install, or forwarding the package to someone else
- anyone who wants the first launch to work without a separate runtime download

You do not need to install Python or Java yourself — the runtime ships inside the package. Updates replace the program and the shared runtime; they are not designed to touch your saved charts and cases. In-app updates are incremental: components that did not change are reused, so a typical upgrade downloads only the parts that actually changed.

---

## 5. Run the Web Version from Source

Prefer running from source instead of the `.pkg`? One double-click:

- **Start**: double-click `Horosa_OneClick_Mac.command` in the repo root. With build artifacts present it opens your browser in seconds; the first run bootstraps the toolchain and builds automatically (Mongo / Redis are optional for this product and skipped by default — set `HOROSA_SKIP_DB_SETUP=0` to install them).
- **Stop**: double-click `Horosa_Stop_Mac.command` — it reclaims every port instance and only touches processes carrying this product's fingerprint, never other software.
- **Downloaded as ZIP?** GitHub's "Download ZIP" drops the executable bit — run `chmod +x horosa *.command tools/mac/*.command scripts/mac/*.sh` once, and use right-click → Open the first time to pass Gatekeeper. `git clone` needs neither.
- **Ports busy?** It automatically falls back to free ports starting at 18899 / 19999 / 18000 — nothing to do by hand.
- All tunables (ports, skip-build flags, download mirrors, …) are documented in [docs/WEB_LOCAL_LAUNCH.md](docs/WEB_LOCAL_LAUNCH.md); mainland-China mirror fallbacks (TUNA / npmmirror) are built in.

---

<a id="mcp"></a>

## 5b. Headless mode · terminal · MCP · REST (no app needed; ready for AI agents)

Every Horosa AI tool (records, chart casting, synastry data, election by school, the celebrity database, history-of-metaphysics (Xuanshi) search …) works without opening the app:

- **One command each** (macOS only; the first setup takes a dozen-odd minutes, about 5 GB, and needs network access): `./horosa setup` (first run: toolchain + build) → `./horosa start` (local compute services + headless API server) → `./horosa doctor` (self-check).
- **Hand it to an AI**: open this repo in Claude Code and it offers the `horosa` MCP server automatically (root `.mcp.json` registers `./horosa mcp`); for Claude Desktop / Cursor / Codex, register the repo's `horosa` (argument `mcp`) as an MCP server — see [docs/HEADLESS.md](docs/HEADLESS.md).
- **Terminal**: `./horosa tools` / `./horosa call <tool> k=v …` / `./horosa records <name>` … (same subcommands as the desktop app's terminal command; `--json` for machine-readable output).
- **REST**: after `./horosa start`, `http://127.0.0.1:<port>/api/v1` (OpenAPI generated live; the token is in the endpoint file).
- **Models and data**: `./horosa ai add <provider>` configures a model for `run_analysis` (key typed hidden and stored encrypted; or set `HOROSA_AI_PROVIDER` etc. as environment variables, never written to disk); `./horosa export` / `./horosa import` use the same format as the desktop full backup.
- **Batch validation**: `./horosa batch cases.csv -t bazi,astrochart -o out.jsonl` casts every case with every chosen technique and writes one JSONL line per case plus a summary (resumable, adjustable parallelism; `--celebrities` uses the built-in ~59k-chart celebrity database). `./horosa batch-pack` builds a runtime bundle that runs on a headless Linux server with just Node + Python (+ JDK) — see [docs/HEADLESS.md](docs/HEADLESS.md).
- Full usage, client setup and troubleshooting: [docs/HEADLESS.md](docs/HEADLESS.md). Self-test: `./horosa selftest` (real tools, temporary data dir, no windows).

## 6. FAQ

**Do I need to clone the repository to use Horosa?**
No. Download the offline installer from the latest release.

**Do I need to install Python or Java myself?**
No. The offline installer carries the complete runtime.

**Why are there other files in the release?**
The installer, the in-app updater, the notarization flow and the runtime publishing pipeline need them. For end users, the offline `.pkg` is the only thing that matters.

**Will updates remove my data?**
No. Application and runtime updates replace the program and the shared runtime; they are not designed to erase your saved charts and cases.

**Is an Intel Mac supported?**
Not at the moment — the release targets macOS 12+ on Apple Silicon (`arm64`) only.

**Is there an English interface?**
Yes. Choose English under Settings in the page header: pages, chart labels, the help manual, the system menu and the app's own windows switch to English. Quotations from the classics and historical records stay in the original Chinese.

---

## 7. License & Third-Party Notices

- **This project**: [AGPL-3.0-only](LICENSE).
- **Legal & privacy**: Terms of Service / Privacy Policy / Security / Network / Open-source notices — see [docs/legal](docs/legal/) (Chinese and English).
- **Third parties**: the complete list with license texts is in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
  - Vendored traditional-method engines: some upstreams declare MIT (license texts kept in the corresponding `Horosa-Web/vendor/*/LICENSE`); some upstreams declare no license — these are listed separately and no open-source license is assumed for them.
  - Celestial reference data from d3-celestial (BSD 3-Clause; constellation lines / IAU boundaries / Chinese three-enclosure derivations).
  - flatlib (modified).
  - Swiss Ephemeris (`pyswisseph`).

---

## 8. Acknowledgements

The lineage matters. Horosa was originally created by **郑大哥**, with **荀爽-Herakleios** contributing to the design, and they released the related App and Web versions so that others could study, learn from and extend them. This macOS edition stands on the Horosa system, the divination workflows and the spirit of open sharing they established, and continues the work: macOS delivery, runtime packaging, feature integration and experience refinements.

Special thanks to [kentang2017](https://github.com/kentang2017) for the long-running, openly shared Python projects on traditional Chinese divination — Horosa integrates or adapts several of their calculation engines. Upstreams identified as MIT-licensed keep their licenses in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) and the corresponding vendored directories; projects without an explicit open-source declaration are listed separately, so no license is assumed where none was declared. Thanks as well to everyone who keeps testing, reporting and fixing things to make Horosa more complete.

---

## 9. Documentation & Entry Points

- Installer and release pipeline: [Horosa_Desktop_Installer/README.md](Horosa_Desktop_Installer/README.md)
- Community documents: [CONTRIBUTING.md](CONTRIBUTING.md) · [SECURITY.md](SECURITY.md) · [SUPPORT.md](SUPPORT.md) · [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- Legal & privacy: [docs/legal](docs/legal/) (Terms of Service · Privacy Policy · Security · Network · Open-source notices)
- Third-party licensing: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)
- Application source: `Horosa-Web/` — frontend in `astrostudyui`, backends in `astrostudysrv` and `astropy`, vendored engines in `vendor`
- Language editions: [README.md](README.md) (Chinese portal) · [README_ZH.md](README_ZH.md) (Chinese guide) · [README_ZH_HANT.md](README_ZH_HANT.md) (Traditional Chinese) · [README_JA.md](README_JA.md) (Japanese)

---

## 10. Other projects by the author

- **[FactPack](https://github.com/Horace-Maxwell/factpack)**: a personal daily news briefing agent
- **[Horosa Skill](https://github.com/Horace-Maxwell/horosa-skill)**: the Horosa engines as an agent skill your AI can call
- **[Horosa for Windows](https://github.com/Horace-Maxwell/Horosa-Windows)**: the same workstation for Windows
- **[Horosa for Linux (beta)](https://github.com/Horace-Maxwell/Horosa-Linux)**: the same workstation for Linux, currently in beta (x64 AppImage and .deb)
- **[Horosa for Apple Watch](https://apps.apple.com/app/id6812405168)**: almanac, Bazi, Da Liuren, Qimen and Liuyao, all computed offline on the watch with no iPhone needed; free on the App Store (not yet available in mainland China)
- **[Horosa 3D for Meta Quest](https://github.com/Horace-Maxwell/Horosa-3D)**: the planetarium, 3D chart and primary-direction sphere in a Meta Quest headset, opening with you standing at the centre of the sky; everything is computed on the headset and works offline; now on the Meta Horizon Store
- **[Horosa mobile app for Mac](https://github.com/Horace-Maxwell/Horosa-PhoneAPP-Mac)**: a Mac port of the Horosa phone app released by Xun Shuang; credit to him and the original team
- **[UI-Studio](https://github.com/Horace-Maxwell/UI-Studio)**: the whole UI and UX process for coding agents, with checks you can verify

---

## Star History

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=horace-maxwell/horosa-web-app-comprehensively-improved-macos&type=Date&theme=dark" />
  <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=horace-maxwell/horosa-web-app-comprehensively-improved-macos&type=Date" width="100%" />
</picture>

<sub>[star-history.com](https://star-history.com/#Horace-Maxwell/Horosa-MacOS&Date)</sub>
