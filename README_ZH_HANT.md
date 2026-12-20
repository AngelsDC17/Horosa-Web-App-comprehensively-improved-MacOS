<div align="center">

[简体中文](README.md) · **繁體中文** · [English](README_EN.md) · [日本語](README_JA.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-hant-dark.png">
  <img alt="星闕 Horosa：把所有玄學放進一個原生 Mac 軟體裡" src="docs/assets/banner-hant-light.png" width="100%">
</picture>

### 地表最強全能玄學術數 Mac 工作站

中西術數一站式桌面工作站：占星、八字、紫微、奇門、六壬等 26 門技法，離線排盤、推運與 AI 解讀<br />
*An all-in-one desktop workstation for Chinese and Western divination arts: 26 techniques, offline charts, timing and AI analysis*

[![License](https://img.shields.io/github/license/Horace-Maxwell/Horosa-MacOS?style=for-the-badge&color=9a7536)](LICENSE)
[![Release](https://img.shields.io/github/v/release/Horace-Maxwell/Horosa-MacOS?style=for-the-badge&label=release&color=15130f)](https://github.com/Horace-Maxwell/Horosa-MacOS/releases/latest)
[![Platform](https://img.shields.io/badge/macOS%2012%2B-Apple%20Silicon-15130f?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/Horace-Maxwell/Horosa-MacOS/releases/latest)
[![Installer downloads](https://img.shields.io/badge/installer%20downloads-5.5k-9a7536?style=for-the-badge)](https://github.com/Horace-Maxwell/Horosa-MacOS/releases)

[![Signed & Notarized](https://img.shields.io/badge/Developer%20ID-signed%20%26%20notarized-1f6feb?style=flat-square)](https://github.com/Horace-Maxwell/Horosa-MacOS/releases/latest)
[![Discussions](https://img.shields.io/github/discussions/Horace-Maxwell/Horosa-MacOS?style=flat-square&label=discussions)](https://github.com/Horace-Maxwell/Horosa-MacOS/discussions)
[![MCP](https://img.shields.io/badge/AI-MCP%20%C2%B7%20CLI%20%C2%B7%20REST-8a8270?style=flat-square)](#mcp)
[![Stars](https://img.shields.io/github/stars/Horace-Maxwell/Horosa-MacOS?style=flat-square)](https://github.com/Horace-Maxwell/Horosa-MacOS/stargazers)

**[⬇️ 下載安裝檔](https://github.com/Horace-Maxwell/Horosa-MacOS/releases/download/v3.17.0/Horosa-Installer-macos-arm64-offline.pkg)** · **[🖼 截圖](#截圖)** · **[📚 全功能清單](#三全功能清單)** · [🤖 交給 AI](#mcp) · [📜 所有版本](https://github.com/Horace-Maxwell/Horosa-MacOS/releases)

</div>

---

## 目錄

1. [星闕是什麼](#一星闕是什麼)
2. [技術棧](#二技術棧)
3. [全功能清單（命 / 卜 / 工具）](#三全功能清單)
4. [下載與安裝](#四下載與安裝)
5. [網頁版一鍵啟動（從原始碼）](#五網頁版一鍵啟動從原始碼)
   - [無頭模式 · 終端 · MCP · REST](#五之二無頭模式--終端--mcp--rest不開-appai-拿到儲存庫即用)
6. [常見問題](#六常見問題)
7. [許可與第三方](#七許可與第三方)
8. [致謝](#八致謝)
9. [文件與入口](#九文件與入口)

---

## 一、星闕是什麼

星闕 Horosa 是一套桌面端玄學工作站，把幾乎所有玄學術數放進同一個原生 macOS 應用裡。從西方占星（本命、推運鏈、合盤）到中國術數（八字、紫微、奇門、六壬、太乙、六爻、風水、七政四餘），再到印度吠陀、希臘化、漢堡量化、塔羅、地占等，外加內建多 LLM AI 分析。

目標是：**不再在十幾個單一用途的網頁排盤器之間來回切換，也不用手工拼裝底層的 Python / Java / 星曆執行環境**。下載一個簽章、公證、離線的安裝檔，打開就是成品。

本儲存庫承擔 macOS 這一側的交付：應用原始碼、共享執行環境、Tauri 桌面外殼，以及把這一切打成單個 `.pkg` 的發佈鏈路。

- **當前版本**：3.17.0（執行環境 `3.17.0-runtime1`）
- **平臺**：僅 macOS 12+ / Apple Silicon（`arm64`）
- **介面**：簡體中文 / 繁體中文 / English
- **許可**：AGPL-3.0-only

### 介面語言

星闕有簡體中文、繁體中文、English 三種介面，在頁頭「設置」裡切換，立刻生效、重開沿用。

- **安裝時就能選**：安裝器「安裝類型」一步可選 English、简体中文或繁體中文，裝好後第一次打開就是這種語言（更新安裝預設保持原來的設定）。安裝器本身的頁面依系統語言顯示。
- **整套都換**：按鈕、說明、盤面標註、右欄各頁、幫助手冊，連同系統選單欄、系統對話框、啟動視窗、偏好設置和診斷中心。
- **術語照英文文獻**：各門術數用本行英文專著與學術譯法裡通行的名稱（如奇門、太乙的八門作 Gate，六壬四課作 Four Prognostications），同一個詞在同一門術數裡只有一個譯名；幫助手冊附中英術語對照。
- **原文不譯**：古籍引文、歷史條目與人名照原文顯示，名家印章保留漢字。
- **英文單獨排版**：標籤列、頁籤與盤面文字按英文長度排過，不折行斷詞、不溢出；中文介面一字不變。來回切換不留痕。

### 截圖

<p align="center"><img src="docs/assets/tour.gif" alt="星闕 Horosa 六個工作區巡覽：占星、八字、紫微、奇門、六壬、三式合一（虛構盤例）" width="900" /></p>

<table>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hant/astrology-dark.webp"><img src="docs/assets/screenshots/hant/astrology-light.webp" alt="占星（西方本命盤）" /></picture><br/><sub><b>占星（西方本命盤）</b>——左欄時間地點與流派預設，中欄星盤，右欄信息 / 相位 / 行星 / 古典 / 可能性 / 格局頁籤；格局速覽列出命主星、三圍、互容與接納。</sub></td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hant/bazi-dark.webp"><img src="docs/assets/screenshots/hant/bazi-light.webp" alt="八字" /></picture><br/><sub><b>八字</b>——簡 / 細 / 古法三盤，十神、藏干與神煞，五行力量、格局用神；大運、流年、流月、流日逐層聯動。</sub></td>
</tr>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hant/ziwei-dark.webp"><img src="docs/assets/screenshots/hant/ziwei-light.webp" alt="紫微斗數" /></picture><br/><sub><b>紫微斗數</b>——十二宮命盤與四化飛線；右欄基本信息、四柱與行運大限，另有運限、格局、資料參考頁籤。</sub></td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hant/vedic-dark.webp"><img src="docs/assets/screenshots/hant/vedic-light.webp" alt="印度占星（吠陀）" /></picture><br/><sub><b>印度占星（吠陀）</b>——南印 / 北印 / 東印盤式，D1–D60 分盤，Vimshottari 等大運逐層展開，分盤、大運、八分、KP 等頁籤。</sub></td>
</tr>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hant/directions-dark.webp"><img src="docs/assets/screenshots/hant/directions-light.webp" alt="星運 · 主限法" /></picture><br/><sub><b>星運 · 主限法</b>——方法、弧法、宮制、時間鍵、順逆一排設定，逐條列出推運的年齡與日期；右側一列直達其餘三十多種推運法。</sub></td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hant/planetarium-dark.webp"><img src="docs/assets/screenshots/hant/planetarium-light.webp" alt="天文館" /></picture><br/><sub><b>天文館</b>——地表觀測 / 天球外觀雙模，即時星空、黃赤交角與恆星時；點選天體讀座標與出沒、中天時刻。</sub></td>
</tr>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hant/sanshi-dark.webp"><img src="docs/assets/screenshots/hant/sanshi-light.webp" alt="三式合一" /></picture><br/><sub><b>三式合一</b>——太乙、六壬、遁甲同一畫面：四課三傳嵌在九宮盤中宮，概覽 / 太乙 / 六壬 / 遁甲 / 紫微四化頁籤。</sub></td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hant/qimen-dark.webp"><img src="docs/assets/screenshots/hant/qimen-light.webp" alt="奇門遁甲" /></picture><br/><sub><b>奇門遁甲</b>——時家轉盤置閏，九宮星 / 門 / 神 / 干，擊刑、入墓、門迫、空亡、驛馬標在盤上；概覽 / 神煞 / 八宮 / 化解 / 用神頁籤。</sub></td>
</tr>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hant/liuren-dark.webp"><img src="docs/assets/screenshots/hant/liuren-light.webp" alt="大六壬" /></picture><br/><sub><b>大六壬</b>——天地盤、四課三傳與十二天將；右欄格局、畢法、參考、占斷等頁籤。</sub></td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hant/liuyao-dark.webp"><img src="docs/assets/screenshots/hant/liuyao-light.webp" alt="六爻納甲" /></picture><br/><sub><b>六爻納甲</b>——時間、數字、銅錢、手動起卦，本卦 / 之卦 / 伏神，世應、六親、六獸逐爻排列；裝卦、斷訣、占類、卦辭頁籤。</sub></td>
</tr>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hant/classics-dark.webp"><img src="docs/assets/screenshots/hant/classics-light.webp" alt="典籍" /></picture><br/><sub><b>典籍</b>——186 種術數古籍的離線書庫，按門類瀏覽，每部標朝代、作者、完整度與底本；可按書名或正文全庫檢索。</sub></td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hant/almanac-dark.webp"><img src="docs/assets/screenshots/hant/almanac-light.webp" alt="黃曆" /></picture><br/><sub><b>黃曆</b>——月曆網格標農曆、節氣與日干支，另有老黃曆、通書擇日、日子館頁籤。</sub></td>
</tr>
</table>

<div align="center">
<picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hant/navigation-dark.webp"><img src="docs/assets/screenshots/hant/navigation-light.webp" alt="導航彈層" width="900" /></picture>
<p><em>導航彈層——命盤與推運、易與三式、工具工作臺三組歸類，支援搜尋與最近使用。</em></p>
</div>

---

## 二、技術棧

| 層 | 技術 | 說明 |
| --- | --- | --- |
| 桌面殼 | **Tauri 2（Rust）** | 原生外殼：生命週期 / 視窗 / 執行環境引導 / 應用內更新 / 縮放持久化；Developer ID 簽章 + Apple 公證；離線執行環境隨包交付 |
| 前端 | **React 17 + UMI 3 + TypeScript / JS**，Ant Design | D3 繪盤、Babylon.js / Three.js 三維、Plotly 星體地圖、Monaco 編輯 AI 匯出模板 |
| 後端（業務） | **Java 17 / Spring Boot 2.7**（多模組 Maven） | 承載占星與中國術數核心服務；監聽 `:9999`（前端請求體 RSA 加密），重計算轉發 Python |
| 後端（計算） | **Python 3.11+**（桌面包內建 3.12） | 封裝 Swiss Ephemeris（`pyswisseph`）+ flatlib（改寫版）+ vendored 傳統術數計算引擎；CherryPy REST `:8899` |

**連接埠約定**：前端 ↔ Java `:9999`（RSA 加密信封）；Java ↔ Python `:8899`；前端靜態連接埠動態分配（多實例不撞）。

### 架構圖

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/architecture-runtime-hant-dark.png">
  <img alt="星闕 Horosa 執行架構：原生外殼託管介面；介面經本機 Java 業務後端（:9999，RSA 加密）與 Python 計算引擎（:8899）排盤；外部 AI 代理經 MCP / REST 接入；更新從 GitHub Releases 按部件下載" src="docs/assets/architecture-runtime-hant-light.png" width="100%">
</picture>

- **本機執行**：原生外殼（Rust / Tauri 2）啟動隨安裝檔附帶的 Java 業務後端和 Python 計算引擎，介面跑在外殼的 WebView 裡。介面的請求經 RSA 加密發給 `:9999`，重計算再轉給 `:8899`；奇門、太乙、金口訣等術數引擎由介面直連 `:8899`。星曆、典籍書庫等資料隨安裝檔附帶，排盤與推運不用連網。
- **AI 分析**：經業務後端轉發給你配置的模型介面（Anthropic / OpenAI / Gemini / Ollama 等），金鑰存在本機。
- **外部 AI 代理**：在 AI 分析裡開啟「外部智能體連接」後，Claude、Cursor、Codex 等可經外殼的 MCP / REST 介面呼叫星闕的工具；不開 App 時用儲存庫裡的 `./horosa`（見下文「無頭模式」）。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/architecture-pipeline-hant-dark.png">
  <img alt="星闕 Horosa 從原始碼到更新：前端、業務後端、計算引擎三塊原始碼過發佈自檢，打成簽章公證的安裝檔和 8 個增量元件，發到 GitHub Releases；App 內更新只下載變了的部件，校驗、暫存後原子替換" src="docs/assets/architecture-pipeline-hant-light.png" width="100%">
</picture>

- **從原始碼到更新**：三塊原始碼先過發佈自檢（測試 + 預檢閘門），再打成簽章、公證的 `.pkg` 安裝檔和 8 個按內容雜湊（SHA-256）區分的增量元件，一起發到 GitHub Releases。App 內更新只下載雜湊變了的部件，校驗、暫存後原子替換；任何一步失敗，已裝的版本原封不動，自動改走完整更新。

兩張圖由 [`docs/assets/src/architecture.py`](docs/assets/src/architecture.py) 生成（簡繁英、明暗各一版，生成前自帶版面檢查），改了重跑即可。

---

## 三、全功能清單

導航把所有模組歸為三組：**命**（命盤與推運）、**卜**（易與三式）、**工具**。模組名與應用內頁籤一一對應。

### 命 · 命盤與推運

這一層的強項是連貫：讀本命、沿時間推開、再帶進第二個人，全程不離開同一個工作面。

#### 占星（西方本命盤）
- 回歸 / 恆星黃道本命盤；左欄起盤參數、中欄 D3 圓盤、右欄多頁籤資訊。
- **流派一鍵預設**（含自訂）：Brennan / Valens / Ptolemy / Dykes / Houlding / Zoller —— 每檔聯動黃道·宮制·界系·三分；預設 Brennan 檔 = 零回歸基線。
- **黃道系統**：回歸 + 多種恆星 ayanāṃśa（印度主流族 / 真星定標 / 西占恆星 / 銀道銀心 / 歷史巴比倫 + 曆元）。
- **宮位制**：整宮 Whole Sign、Alcabitius、Koch、Porphyry、Equal、Meridian、Sunshine、Pullen SD/SR、APC、福點整宮 等多種。
- **界系（Bounds）**：Egyptian（預設）/ Ptolemaic / Lilly。**三分（Triplicity）**：Dorothean（預設）/ Ptolemaic / Ptolemaic Water Variant。
- **古典參數**（右欄「古典」頁籤）：日夜生盤（sect）、出界（out-of-bounds）、喜樂宮（joy）、宗派、野逸、月站、Thema Mundi、衍生宮、顯赫度（eminence）、klimata。
- **右欄頁籤**：信息 / 相位 / 行星（+希臘點 Lots）/ 古典 / 可能性 / 格局 / 埃及。
- **3D 盤**（Babylon.js，與 2D 同資料源）、**星體地圖 / 占星地理定位 ACG**（含地圖選點）。
- **AI / 儲存**：底部快捷塢導航各推運法；多類快照；存為命盤、批註。

#### 星運（推運總檯）
- **主限法（Primary Directions）**：
  - **方位法（弧算法）**：Ptolemy（半弧比例，預設）/ Alcabitius / Meridian / Porphyry / Equal（黃道）/ Equal（時圈）/ Placidus / Regiomontanus / Campanus / Topocentric / Morinus / Horizontal / Koch / Along-Ecliptic / Edmund Jones 等，均按幾何定義實現；兩種寫法結果確有不同的方法分「（改進）」（嚴格球面幾何，預設）與「（經典）」（傳統程式的寫法）兩項。
  - **方向類型**：In Zodiaco（黃道，預設）/ In Mundo（世俗，各方位法按自身世俗位置定義，含世俗子午 / 地平平行與急動平行）/ Field Plane（場平面）。
  - **取點與方向設置**：相位側、忽略應星 / 迫星黃緯、傳統逆向、月亮視差、真位置、相位點黃緯（五檔）、日期年長、恆星迫星；當前組合下不起作用的設定置灰並說明原因。
  - **向運方向**：順向 Direct / 逆向 Converse / 順逆合展；**迫星**：映點迫星（antiscia）/ 界限迫星（terms）。
  - **時間換算（time keys，38 檔）**：Ptolemy（預設）、Naibod、Cardano、Umar、Wöllner、Plantiko、真太陽弧、Simmonite、Kepler、Brahe、上升弧 / 垂直弧計時等，逐檔按定義實現，另有 7 檔「（經典）」傳統寫法。
- **其它推運法**（各獨立子頁 / 頁籤）：太陽弧、法達（Firdaria）、小限（Profections）、太陽返照、太陰返照、十年法、十年分段、黃道星釋（Zodiacal Releasing）、行星年齡、印占推運、Jaynes 二次推運、行星弧、波斯向運、129 年體系、Balbillus、三分主星、關鍵點、月相推運、其它回歸、產前朔望、二次推運總檯、返照時間線、分佈、年齡推進點、星曆。

#### 八字（四柱）
- 四柱排盤走前端本地引擎；十神、五行力量旺衰、天干地支雙層解讀。
- **斷命流派選擇器**：傳統綜合（預設）/ 扶抑 / 格局 / 調候 / 病藥 / 盲派 / 納音古法。
- **解讀層**：命宮數法、五行旺衰、格局（正格 / 變格 / 雜格）、用神三派（扶抑 / 格局 / 調候 + 病藥 / 通關）、月律分野、神煞補全、虛歲 / 週歲、盲派結構、納音古法盤。
- **推運**：大運 / 流年 / 流月 / 流日 / 流時 / 小運（多運限笛卡爾組合）；神煞面板隨所選運限更新。
- **口徑選項**：命宮起法（含星命式「逢酉安身」）、節氣（不調整 / 按緯度調整）、交節比較（按換算後的出生時刻 / 按出生的絕對時刻）、祿刃定格、卦釋配卦。

#### 紫微（紫微斗數）
- 十二宮本命盤（預設位元組零回歸；任一傳本開關走前端本地引擎雙路）。
- **四化流派**：通行·飛星（預設基表）/ 全書系 / 中州派 / 北派·通用飛星 / 飛星派 / 透派。
- **分歧點開關**：大限跨度、天馬基準、星集、三盤、天傷天使（固定 / 陰陽互換）、閏月、晚子時、定年界線、火鈴（三合 / 南派）、空劫命名。
- 天地人三盤、格局本地化（含斷語 / 來源 / 破條件）、長生標籤層。
- 切到地盤 / 人盤時，命主可固定取天盤命主（預設）或隨觀察盤命宮重取。
- **推運（運限）**：大限 / 流年（含小限）/ 流月 / 流日 / 流時；四化滑窗最多 3 層（自化僅無運限時）。

#### 七政（七政四餘 / 果老星宗）
- 28 宿度系 + 七政（日月水金火木土）+ 四餘（羅睺 / 計都 / 紫炁 / 月孛）。
- **雙引擎**：Horosa 自研 / Kinastro（Qizheng）。**宿度制**：正恆星 / 古法立成 / 赤道回歸。
- 廟旺陷落、化曜、虛實強弱、羅計真平交點 / 月孛真平遠地點、七政擢升度數、報時星按真太陽時 / 平太陽時 / 鐘錶時。
- **大限**：洞微大限（共轉法）/ 羽毛大限（古法漸進）。出生神煞 / 流年神煞。三盤面（環形大限盤 / 精選盤 / Qizheng 圖）。

#### 印占（印度吠陀占星）
- 北 / 南 / 東印盤式 + 順逆時針鏡像；多種宮制 + 與西占同族 ayanāṃśa。
- **分盤 Vargas**：D1 Rashi … D60（主流分盤 + 分盤集網格）。
- **大運 Dasha**：Vimshottari（預設 120 年）+ Yogini（36）/ Ashtottari（108）/ KP（180）；主期 / Antardasha / 三級子期；Naisargika 自然大運。
- Yoga 自動識別、27 Nakshatra、Shadbala、Ashtakavarga、Vimsopaka、KP（真 Placidus 體系 + 訂正）、Tajika / Argala / Gochara、Muhurta / Choghadia 擇時、八分點、六座運、多流派器。

#### 輔盤
- **量化盤 / 漢堡學派**：四派 = classic / pure / uranian 美國對稱 / cosmo 宇宙生物學；90°（或 45°）撥盤（盤基共 22 檔）、中點樹、中點相位、中點赤經 / 赤緯座標、公式求解與聚焦因子、六宮框、圖形星曆、超海王星虛星（TNP）、次限推運層、校時、宇宙圖。
- **希臘星術**：十三分盤（13 次諧波，界限 / 阿拉伯點）。
- **十二分盤、占星地圖 / 重置盤、諧波盤（N 次）、龍盤（Draconic）、卜卦盤（五流派）、擇日盤、世俗盤**。

#### 合盤
- 關係盤：比較盤（雙向相位 / 中點 / 映點）/ 組合盤（中點生成第三盤）/ 影響盤（Synastry，內外雙層）/ 時空中點盤 / 馬克斯盤 + 關係量化評分。

#### 數算
- 邵子神數 / 鐵板神數（扣入法 + 大運）/ 鬼谷分定經（兩頭鉗）/ 北極神數 / 南極神數 / 蠢子數 / 邵子參評數（金鎖銀匙）/ 河洛理數（先後天八卦 + 爻辭）。

#### 其他（命）
- 演禽 / 萬化仙禽（三宮 / 星禽 / 吞啖）；策天飛星（18 星飛布，兩派：書法 / 原法）。

### 卜 · 易與三式

易與三式不止是幾個獨立頁籤，三式合一已做成一個真正能工作的整合面。

#### 三式（合一）
- 奇門 + 太乙 + 六壬整合呈現於一面，與三式各獨立頁**同輸入同結果 + 同富顯示**。
- 快捷頁籤：概覽 / 太乙 / 六壬 / 遁甲（右欄富顯示對齊獨立頁）；全選項流派對齊獨立頁（奇門各家本地局法、月家定局法、太乙 timeBasis）。

#### 遁甲（奇門遁甲）
- 起局法（置閏 / 拆補 / 茅山 / 無閏 / 陰盤報數）；盤式（轉盤 / 飛盤 / 混合）；時家 / 日家 / 月家 / 年家；空亡驛馬（日 / 時）；直使。
- 用神取用（基本類 + 查用類 + 生剋類）；八宮面板。

#### 六壬（大六壬）
- 四課三傳 + 64 課經（課體）。
- 貴人五法、月將三派、分晝夜三派、涉害取捨（含邊界口徑）、大格、小局、畢法（64 課匹配庫）、七政四餘子頁。
- **AI / 儲存**：流派掛載快照（含匯出補登）。

#### 六爻（六爻納甲）
- 全層引擎；**流派預設 + 自訂**：通用 / 增刪卜易·野鶴 / 卜筮正宗 / 易隱 / 邵偉華新派 / 盲派 / custom。
- 起卦法：搖卦 / 蓍草 / 時間（梅花）/ 報數 / 裝卦；斷卦設定（占類 / 月破 / 土長生 / 變爻範圍 / 卦身 / 飛伏 / 變卦裝法 / 神煞 / 六神 / 年界線）；本 / 互 / 之 / 錯 / 綜卦。

#### 太乙（太乙神數）
- 計神積年（多種古法常數）；盤式（時 / 年 / 月 / 日 / 分計 + 命法式樣）；主客算幾何（預設 / 加一宮 / 不加一宮）；格局勝負；分野；諸神之算（多類數理）。
- **流派覆蓋層**（多軸開關，純前端派生覆蓋）；命法特化；大小限運。盤面落宮高亮 + 格局連線 + 點選面板。

#### 分至（節氣盤）
- 24 節氣盤 + 回歸 / 恆星黃道行星位置 + 節氣時刻。

#### 風水
- **兩類八派**：戶型圖陽宅（納氣盤法 / 八卦陽宅法）；理氣起盤羅盤（八宅·大遊年 / 玄空飛星 / 三合·十二長生水法 / 金鎖玉關 / 乾坤國寶 / 紫白飛星）。
- 玄空進階（替卦兼向 / 城門 / 七星打劫 / 流月）；元運 / 坐向 / 流年流月 / 水口 / 坐卦 / 命。

#### 其他（卜）
- **宿占**（28 / 27 宿月宿 + 宿主 + 納音）、**統攝法**（四象映八卦）、**皇極經世 / 皇極軌策**（四起卦法 + 時空盤）、**五兆**（五起盤法 + 五分法）、**太玄**（太玄經 81 首揲筮 + 讀卦深度）、**荊訣**、**神易數**。
- **飛宮**（飛宮排盤）、**小成圖**（大衍筮法，兩分 / 三分變體）、**小六壬**（掌訣六神）。
- **金口訣**（多流派）：貴人體系 / 月將換將 / 盤式；五動三動 / 格局 / 四位生剋 / 用神 / 神煞 / 應期 / 地分 / 空亡 / 納音。
- **地占（天文地占）**：16 圖盾牌（四母四女四甥 + 判官 + 調和者 + 兩見證）/ 宮位圖形入宮 / 占星定局 / 完美相位同伴。**多流派**（古典定局 / 行星共鳴 / 現代綜合 / 阿拉伯沙占 / 印度骰占 / Sikidy / Hakata）；範圍 L0–L4 / 黃道（古典 / 行星）/ 起卦（隨機 / 時間 seed 可復現 / 手工 seed）；斷語逐圖含義。
- **塔羅**：**多牌組**（核心四套 + BOTA / Wirth / Egyptian / Etteilla / Lenormand 36 / Grand Tableau / Kipper 36 / Sibilla 52 / 撲克 52 / Visconti / Minchiate 97）；**多牌陣**；定局法（是否 / 精華 / 生命牌 / 年牌 / 計數鏈 / 合成敘事）；變體 A/B/C / 尊位 / 同 seed 跨流派一致。

### 工具 · 工作臺

#### AI 分析
- **多 LLM 接入**：OpenAI / DeepSeek / Anthropic / Gemini / OpenRouter / Ollama（本地）/ Moonshot(Kimi) / 智譜 / 硅基流動 / Groq / xAI / 自訂 OpenAI 相容端點。
- **思考 / 推理檔**（off / low / medium / high / xhigh / max）；按協議族映射（Anthropic thinking budget / OpenAI reasoning_effort / Gemini thinkingConfig）；視覺模型自動識別。
- 流式對話（SSE，可停止）+ 歷史記錄 + 資料庫（RAG：分塊 / 向量嵌入 / 檢索 / 關鍵詞 + 向量重排）。
- **技法掛載**：命盤類與事盤類各式法 + 起課時間可鑄式法；一鍵掛載全部式法。
- **結構化匯出**：按技法 / 頁籤過濾段；md / html / json / csv / pdf / docx。

#### 天文館
- Babylon.js 即時三維天象。**純天文**：只借宮位，無歲差。
- 日月行星 + 南北交點 + 行星軌跡；中國星官（28 宿四象 / 三垣 / 北斗 / 星官 / 銀河，恆真實距星）；西方 88 星座 + IAU 邊界 + 星名；四套座標網格（地平 / 赤道 / 黃道 / 宿度）；刻度疊加；極點與歲差圈 / 日行跡；星等過濾（1.0~6.5，預設 4.0）；點選讀座標 / 角距測量 / 升落中天時刻（大氣折射 Bennett）。

#### 黃曆
- 農曆日期 / 24 節氣 / 擇日 / 宜忌。

#### 數據庫
- 內建高可信名人星盤目錄（數萬條 A/AA 級名人出生資料），全程離線、秒級檢索：關鍵詞 / 星座 / 性別 / 出生年 / 評級 / 分類多維篩選與排序。
- 詳情含黃道星盤輪（逆時針、經度遞增）、生平事件與分類標籤；**一鍵加入命盤管理**——任選名人匯入本地命盤庫，在占星 / 八字 / 紫微等任意技法頁直接排盤。

#### 玄學史（中國玄學史）
- 以二十四史、太平廣記等公有古籍為底，彙編歷代玄學人物 · 故事 · 術數源流與天象記錄（數千條玄學事件 + 上萬條星象記錄）。
- 離線中國歷史地圖 + 人物關係力導圖 + 編年時間軸，按朝代 / 技法 / 人物檢索；選中歷史時刻可一鍵帶入排盤，古籍原文支援反查對照。

#### 典籍
- 離線古籍書庫：186 部術數典籍、約 1,700 卷、660 萬字，每部寫明作者與時代、完整程度、底本與數位文本來源。書架與書目兩種看法，讀過的書排在「接著讀」。
- 閱讀器：卷 → 篇兩級目錄、雙行小注與歌訣照原書排，頁碼點一下即對照影印底本；人名、書名、術語自動標出；劃線、批註與筆記，全庫與書內檢索。
- 原文可一鍵加入 AI 分析的參考，引用時附段號與出處（簡短 / GB/T 7714 / 學術腳註）；讀到的斷語可直接送去「驗證」。

#### 驗證
- 把一句斷語（來自典籍或你自己）寫成命題：盤面條件 × 生平結果，拿內建名人庫實測。先試 60 人看判據準不準，再跑全量。
- 結論用白話寫明，附風險比與 95% 區間、精確檢驗的 p 值與門檻、按資料等級 / 性別 / 出生年代分組的森林圖，以及從起盤到裁決一步一行、可照著復算的證據鏈。
- 第一次完整執行前鎖定命題（先定判據、再看結果），之後的改動另存新版並留檔；可撤銷，刪除進回收站。

#### 輔助（參考）
- 八卦類象 / 十二串宮 / 八字規則速查；真太陽時計算器。

### 跨技法能力

- **本地儲存**：命盤與事盤本地儲存（標籤、快照、後端原始結構化資料），JSON 匯入匯出，重開恢復現場。
- **命盤批註**（memo）、起盤配置抽屜（相位選擇 / 容許度 / 顯示星體 / 星盤組件 / 星盤分佈）、小工具抽屜。
- **命令面板與快速鍵**：⌘K 打開命令面板，每個頁面、子頁和主要功能都能搜到、按 Enter 就去；⌘/ 看快速鍵一覽。系統選單與命令面板用同一張命令表。
- **AI 照你的話操作當前頁**（在 AI 分析裡開著行動能力時）：翻頁、換選項、起一課；會換掉當前內容的按你定的審批檔先問。刪除、恢復、金鑰、授權、匯入匯出、裝更新只有你本人能點。
- **看得清、點得準**：只顯圖示的按鈕都有名字，盤面與畫布有文字說明，天文館有「天體清單」；頁面可以只用鍵盤操作。

---

## 四、下載與安裝

普通使用者直接下載離線安裝檔，像任何 macOS 軟體一樣安裝、打開即可。

**[⬇︎ Horosa-Installer-macos-arm64-offline.pkg](https://github.com/Horace-Maxwell/Horosa-MacOS/releases/download/v3.17.0/Horosa-Installer-macos-arm64-offline.pkg)**

適合場景：

- Apple Silicon、macOS 12 及以上
- 弱網或完全離線的環境
- 第一次安裝，或者要把安裝檔轉發給別人
- 希望首次打開就能用，不再額外連網拉執行環境

無需自備 Python 或 Java，執行環境已隨包交付。更新只替換程式與共享執行環境，不會動你已經保存的命例與事盤資料。

應用內更新為增量更新:未改變的部件直接複用,一次典型升級只下載真正變化的那幾個部件。

---

## 五、網頁版一鍵啟動（從原始碼）

不裝 .pkg,直接從原始碼把星闕跑成本地網頁版:

- **啟動**:雙擊儲存庫根目錄的 `Horosa_OneClick_Mac.command` —— 有現成建置產物幾秒即開瀏覽器;首次執行自動補齊工具鏈並建置(Mongo/Redis 對本產品是可選相依,預設跳過;需要時 `HOROSA_SKIP_DB_SETUP=0` 開啟)。
- **停止**:雙擊 `Horosa_Stop_Mac.command`(回收全部連接埠實例,只停帶本產品指紋的行程,絕不誤傷其它軟體)。
- **用 ZIP 下載的注意**:GitHub「Download ZIP」會丟腳本執行位——先執行一次 `chmod +x horosa *.command tools/mac/*.command scripts/mac/*.sh`;首次雙擊若被 Gatekeeper 攔截,右鍵該檔案 → 打開。`git clone` 獲取則兩者皆免。
- **連接埠被佔**:自動換用 18899/19999/18000 起的空閒口,無需手動處理。
- 全部可調項(連接埠/跳過建置/下載鏡像等)見 [docs/WEB_LOCAL_LAUNCH.md](docs/WEB_LOCAL_LAUNCH.md);大陸網路已內建 TUNA/npmmirror 鏡像回退。

---

<a id="mcp"></a>

## 五之二、無頭模式 · 終端 · MCP · REST(不開 App,AI 拿到儲存庫即用)

星闕的全部 AI 工具(建檔、起盤、合盤取數、各流派擇日、名人庫、玄學史……)不開 App 也能用:

- **一鍵**(僅 macOS;首次 setup 約十幾分鐘、裝完約 5 GB、需連網):`./horosa setup`(首次:工具鏈 + 建置)→ `./horosa start`(起本機計算服務 + 無頭介面服務)→ `./horosa doctor`(自檢)。
- **交給 AI**:用 Claude Code 打開本儲存庫會自動提示接入(根目錄 `.mcp.json` 已登記 `./horosa mcp`);Claude Desktop / Cursor / Codex 等把儲存庫裡的 `horosa`(參數 `mcp`)配成 MCP 伺服器,寫法見 [docs/HEADLESS.md](docs/HEADLESS.md#交给-ai)。
- **終端**:`./horosa tools` / `./horosa call <工具> k=v …` / `./horosa records 張` …(與桌面 App 的終端命令同一組子命令;`--json` 機器可讀)。
- **REST**:`./horosa start` 後 `http://127.0.0.1:<連接埠>/api/v1`(OpenAPI 現生成;令牌在端點檔案裡)。
- **模型與資料**:`./horosa ai add <介面類型>` 配模型介面(金鑰隱藏輸入、加密存放;或只用環境變數 `HOROSA_AI_PROVIDER` 等不落盤)供 `run_analysis` 用;`./horosa export` / `./horosa import` 與桌面「全量備份」互通。
- **批次驗證**:`./horosa batch 命例.csv -t bazi,astrochart -o out.jsonl`(一批命例逐例逐技法起盤,一行一例 JSONL + 彙總;斷點續跑、並行數可調;`--celebrities` 用內建名人庫約 5.9 萬例);`./horosa batch-pack` 打執行包,Linux 伺服器上只要 Node + Python(+ JDK)即可跑。見 [docs/HEADLESS.md](docs/HEADLESS.md#批量验证一批命例--一组技法linux-服务器上也能跑)。
- 全部用法、各 AI 客戶端配法與排障見 [docs/HEADLESS.md](docs/HEADLESS.md);自測 `./horosa selftest`(真工具、臨時資料目錄、零視窗)。

## 六、常見問題

**我只是普通使用者，需要下載原始碼嗎？**
不需要。直接在最新 release 裡下載離線 `.pkg` 即可。

**安裝完還要自己裝 Python 或 Java 嗎？**
不需要。離線安裝路徑已經把執行所需內容納入流程。

**為什麼 release 裡還有別的檔案？**
自動更新器、安裝器、公證與執行環境發佈鏈路需要它們。對普通使用者來說，真正要點的只有離線 `.pkg`。

**更新時會刪掉我的資料嗎？**
不會。應用更新與執行環境切換替換的是程式與共享執行環境，不會清空你保存的命例與事盤。

**支援 Intel 的 Mac 嗎？**
暫不支援——當前發佈只面向 macOS 12+ 的 Apple Silicon（`arm64`）。

**有英文介面嗎？**
有。在頁頭「設置」裡選 English：各頁、盤面標註、幫助手冊、系統選單與軟體自己的視窗都換成英文；古籍引文與歷史記載保留中文原文。

---

## 七、許可與第三方

- **本專案**：[AGPL-3.0-only](LICENSE)。
- **法律與隱私**：服務條款 / 隱私政策 / 安全說明 / 網路說明 / 開源聲明,見 [docs/legal](docs/legal/)(中英雙語)。
- **第三方**：完整清單與許可證文本見 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
  - vendored 傳統術數計算引擎：部分上游聲明 MIT（許可證文本在對應 `Horosa-Web/vendor/*/LICENSE` 保留）；部分上游未聲明許可，單獨標註、不擅自假定為任何開源許可。
  - 天球座標參考資料 d3-celestial（BSD 3-Clause；星座線 / IAU 邊界 / 中國三垣派生）。
  - flatlib（改寫版）。
  - Swiss Ephemeris（`pyswisseph`）。

---

## 八、致謝

星闕的源流不能忘。最早的星闕 Horosa 由**鄭大哥**一手創建，**荀爽-Herakleios** 參與輔助設計，並把相關 App 與 Web 公開出來，後來者才有得研究、學習與延展。本 macOS 版正是在他們搭好的星闕體系、術數工作流與公開分享精神之上，繼續做 macOS 交付、執行環境打包、功能整合與體驗改良。

特別感謝 [kentang2017](https://github.com/kentang2017) 長期公開的傳統術數 Python 專案 —— 星闕接入或適配了其中多項計算引擎；已聲明 MIT 的上游在 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) 與對應 vendored 目錄保留許可證，未找到明確開源聲明的專案則單獨標註、避免混同。也感謝每一位持續測試、回饋、修復，推動星闕變得更完整的人。

---

## 九、文件與入口

- 安裝器與發佈鏈路：[Horosa_Desktop_Installer/README.md](Horosa_Desktop_Installer/README.md)
- 社群文件：[CONTRIBUTING.md](CONTRIBUTING.md) · [SECURITY.md](SECURITY.md) · [SUPPORT.md](SUPPORT.md) · [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- 法律與隱私：[docs/legal](docs/legal/)(服務條款 · 隱私政策 · 安全 · 網路 · 開源聲明)
- 第三方許可：[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)
- 應用原始碼：`Horosa-Web/` —— 前端 `astrostudyui`，後端 `astrostudysrv` / `astropy`，引擎 `vendor`
- 語言版本：[README.md](README.md)（簡體中文首頁）· [README_ZH.md](README_ZH.md)（簡體中文詳版）· [README_EN.md](README_EN.md)（English Guide）· [README_JA.md](README_JA.md)（日本語）

---

## 十、作者的其他專案

- **[FactPack](https://github.com/Horace-Maxwell/factpack)**：個人每日新聞簡報助手
- **[Horosa Skill](https://github.com/Horace-Maxwell/horosa-skill)**：星闕術數 Skill，讓 AI 直接呼叫星闕的排盤引擎
- **[星闕 Horosa · Windows 版](https://github.com/Horace-Maxwell/Horosa-Windows)**：同一套功能的 Windows 桌面版
- **[星闕 Horosa · Linux 版（測試版）](https://github.com/Horace-Maxwell/Horosa-Linux)**：同一套功能的 Linux 桌面版，目前是測試版，提供 x64 的 AppImage 與 deb 安裝檔
- **[星闕 Horosa · Apple Watch 版](https://apps.apple.com/app/id6812405168)**：黃曆、八字、六壬、奇門、六爻，全部在手錶上離線計算，不需要 iPhone；App Store 免費下載（中國大陸區暫未上架）
- **[星闕 3D · Meta Quest 版](https://github.com/Horace-Maxwell/Horosa-3D)**：把天文館、3D 星盤與主限法天球帶進 Meta Quest 頭戴裝置，一打開就站在天球正中；全部在頭戴裝置本機計算、斷網可用；已上架 Meta Horizon Store
- **[星闕 Horosa 手機版 · Mac 適配](https://github.com/Horace-Maxwell/Horosa-PhoneAPP-Mac)**：參考荀爽所發的星闕手機 App 做的 Mac 適配，請不要忘記爽哥和所有開發團隊人員的貢獻
- **[UI-Studio](https://github.com/Horace-Maxwell/UI-Studio)**：從調研到交付的完整介面設計流程

---

## Star History

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=horace-maxwell/horosa-web-app-comprehensively-improved-macos&type=Date&theme=dark" />
  <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=horace-maxwell/horosa-web-app-comprehensively-improved-macos&type=Date" width="100%" />
</picture>

<sub>[star-history.com](https://star-history.com/#Horace-Maxwell/Horosa-MacOS&Date)</sub>
