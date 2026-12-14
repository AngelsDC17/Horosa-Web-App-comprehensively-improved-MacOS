// 英文界面对照表(显示层用;键 = 界面上的中文原文,值 = 英文)。只放「显示文字」,不放数据。
// 新增:照页面上实际显示的整段文字加一条;拼起来的字(「宫制:Placidus」)只要各段在表里就会逐段换,不必整段收。
// 术语口径:中式术数名词用通行拼音(BaZi / Zi Wei / Qi Men …),西洋占星用英文通行术语。
// 查漏:英文界面下在控制台跑 window.__horosaI18n.misses() 看本次运行里还没翻的字。

/* eslint-disable quote-props */
// 星盘释义浮窗的长文(AstroMeaningData 两段参考文)逐行对照:浮窗渲染前整行换(见 AstroMeaningPopover),键是原文一行
import ASTRO_MEANING_LINES from './en/astroMeaning.json';

export const PHRASES = {
	// ── 品牌 / 导航分组 ─────────────────────────────────────────────
	'星阙': 'Horosa',
	'星阙 Horosa': 'Horosa',
	'工具': 'Tools',
	'导航': 'Navigate',
	// ── 主导航 ───────────────────────────────────────────────────
	'占星': 'Astrology',
	'星运': 'Forecasting',
	'八字': 'BaZi',
	'紫微': 'Zi Wei',
	'七政': 'Qi Zheng',
	'印占': 'Vedic',
	'辅盘': 'Aux Charts',
	'合盘': 'Synastry',
	'数算': 'Number Arts',
	'其他': 'Other',
	'三式': 'San Shi',
	'六壬': 'Liu Ren',
	'遁甲': 'Qi Men',
	'六爻': 'Liu Yao',
	'太乙': 'Tai Yi',
	'分至': 'Ingresses',
	'风水': 'Feng Shui',
	'塔罗': 'Tarot',
	'AI分析': 'AI Analysis',
	'天文馆': 'Planetarium',
	'黄历': 'Almanac',
	'辅助': 'Utilities',
	'玄学史': 'History',
	'3D星盘': '3D Chart',
	'数据库': 'Database',
	'择日': 'Electional',
	'典籍': 'Classics',
	'验证': 'Verify',
	// ── 页头 / 设置菜单 / 账户菜单 ─────────────────────────────────
	'设置': 'Settings',
	'帮助': 'Help',
	'操作手册': 'Manual',
	'AI导出': 'AI Export',
	'新命盘': 'New Chart',
	'星盘设置': 'Chart Display',
	'显示星体': 'Displayed Bodies',
	'相位设置': 'Aspects',
	'容许度': 'Orbs',
	'AI导出设置': 'AI Export Settings',
	'全局设置': 'Global Settings',
	'检查更新': 'Check for Updates',
	'诊断报告': 'Diagnostic Report',
	'关于星阙': 'About Horosa',
	'管理命盘': 'Manage Charts',
	'管理事盘': 'Manage Cases',
	'命盘分布': 'Chart Map',
	'新增命盘': 'Add Chart',
	'我的命盘列表': 'My Charts',
	'我的星盘分布': 'My Chart Map',
	'新增星盘数据': 'Add Chart Data',
	'一键复制+导出全部': 'Copy & Export All',
	'复制AI纯文字': 'Copy AI Text',
	'导出TXT': 'Export TXT',
	'导出Word': 'Export Word',
	'导出PDF': 'Export PDF',
	'完成': 'Done',
	'知道了': 'Got it',
	'用户协议与隐私政策': 'Terms & Privacy',
	'官方下载渠道': 'Official Downloads',
	'开源 · 永久免费。': 'Open source · Free forever.',
	'真太阳时': 'True Solar Time',
	'平太阳时': 'Mean Solar Time',
	'直接时间': 'Clock Time',
	'23点算第二天': 'New day at 23:00',
	'24点算第二天': 'New day at 24:00',
	'晚子时按次日日柱计算': 'Late Zi hour: next day’s pillar',
	'晚子时按当日柱计算': 'Late Zi hour: same day’s pillar',
	// ── 本命盘页 / 星体 / 星座 / 希腊点 / 盘面显示项 ─────────────────
	'继续切换': 'Switch anyway',
	'方形盘不分外环样式,仅经典圆盘下生效': 'Outer ring style applies only to the classic round chart, not the square chart',
	'外环样式': 'Outer Ring',
	'盘面美术': 'Chart Art',
	'未排盘': 'No chart yet',
	'未命名地点': 'Unnamed place',
	'昼夜未定': 'Day/night unknown',
	'日生盘': 'Day chart',
	'夜生盘': 'Night chart',
	'本命盘': 'Natal Chart',
	'相位线': 'Aspect Lines',
	'四角': 'Angles',
	'度数': 'Degrees',
	'界限': 'Bounds',
	'合盘设置': 'Synastry Settings',
	'命盘设置': 'Chart Settings',
	'单盘': 'Single',
	'多盘': 'Multi',
	'时间与地点': 'Time & Place',
	'时间': 'Time',
	'当地时间': 'Local Time',
	'地点': 'Place',
	'盘制与流派': 'System & School',
	'流派预设': 'School Preset',
	'黄道': 'Zodiac',
	'宫制': 'House System',
	'印度宫制': 'Vedic Houses',
	'整宫制': 'Whole Sign',
	'星盘样式': 'Chart Style',
	'显示': 'Display',
	'重算合盘': 'Recalculate Synastry',
	'重算星盘': 'Recalculate',
	'解读': 'Reading',
	'笔记': 'Notes',
	'暂无笔记': 'No notes yet',
	'批注': 'Annotations',
	'暂无批注': 'No annotations yet',
	'宫位制与黄道': 'Houses & Zodiac',
	'显示与样式': 'Display & Style',
	'快捷切换': 'Quick Switch',
	'快捷显示': 'Quick Display',
	'相位选择': 'Aspect Selection',
	'宫位与黄道': 'Houses & Zodiac',
	'主限法': 'Primary Directions',
	'法达星限': 'Firdaria',
	'黄道星释': 'Zodiacal Releasing',
	'小限法': 'Profections',
	'太阳返照': 'Solar Return',
	'高频功能': 'Frequently Used',
	'信息': 'Info',
	'相位': 'Aspects',
	'行星': 'Planets',
	'希腊点': 'Lots',
	'古典': 'Classical',
	'衍化': 'Derived',
	'格局': 'Patterns',
	'埃及': 'Egyptian',
	'细节': 'Details',
	'主相位': 'Major Aspects',
	'次相位': 'Minor Aspects',
	'托勒密五相位': 'The five Ptolemaic aspects',
	'半刑': 'Semi-square',
	'合相': 'Conjunction',
	'白羊': 'Aries',
	'牡羊': 'Aries',
	'金牛': 'Taurus',
	'双子': 'Gemini',
	'巨蟹': 'Cancer',
	'狮子': 'Leo',
	'处女': 'Virgo',
	'室女': 'Virgo',
	'天秤': 'Libra',
	'天蝎': 'Scorpio',
	'射手': 'Sagittarius',
	'摩羯': 'Capricorn',
	'水瓶': 'Aquarius',
	'宝瓶': 'Aquarius',
	'双鱼': 'Pisces',
	'白羊座': 'Aries',
	'金牛座': 'Taurus',
	'双子座': 'Gemini',
	'巨蟹座': 'Cancer',
	'狮子座': 'Leo',
	'处女座': 'Virgo',
	'天秤座': 'Libra',
	'天蝎座': 'Scorpio',
	'射手座': 'Sagittarius',
	'摩羯座': 'Capricorn',
	'水瓶座': 'Aquarius',
	'双鱼座': 'Pisces',
	'太阳': 'Sun',
	'月亮': 'Moon',
	'水星': 'Mercury',
	'金星': 'Venus',
	'火星': 'Mars',
	'木星': 'Jupiter',
	'土星': 'Saturn',
	'天王星': 'Uranus',
	'海王星': 'Neptune',
	'冥王星': 'Pluto',
	'凯龙星': 'Chiron',
	'凯龙': 'Chiron',
	'北交': 'North Node',
	'南交': 'South Node',
	'北交点': 'North Node',
	'南交点': 'South Node',
	'月亮朔望点': 'Prenatal Syzygy',
	'福点': 'Lot of Fortune',
	'宿命点': 'Vertex',
	'反宿命点': 'Anti-Vertex',
	'东点': 'East Point',
	'白羊点': 'Aries Point',
	'莉莉丝(暗月)': 'Lilith (Black Moon)',
	'暗月': 'Black Moon',
	'紫气-木余': 'Zi Qi',
	'紫气': 'Zi Qi',
	'人龙星': 'Pholus',
	'谷神星': 'Ceres',
	'智神星': 'Pallas',
	'婚神星': 'Juno',
	'灶神星': 'Vesta',
	'阋神星': 'Eris',
	'月亮平均远地点': 'Mean Lunar Apogee',
	'月亮平均近地点': 'Mean Lunar Perigee',
	'上升': 'Ascendant',
	'下降': 'Descendant',
	'天顶': 'Midheaven',
	'中天': 'Midheaven',
	'天底': 'IC',
	'日月中点': 'Sun/Moon midpoint',
	'火土中点': 'Mars/Saturn midpoint',
	'金木中点': 'Venus/Jupiter midpoint',
	'七政命度点': 'Qi Zheng life degree',
	'丘比特': 'Cupido',
	'哈迪斯': 'Hades',
	'宙斯': 'Zeus',
	'克洛诺斯': 'Kronos',
	'阿波罗': 'Apollon',
	'阿德墨托斯': 'Admetos',
	'伏尔甘': 'Vulkanus',
	'波塞冬': 'Poseidon',
	'恒星黄道': 'Sidereal',
	'回归黄道': 'Tropical',
	'精神点': 'Lot of Spirit',
	'信心点': 'Lot of Faith',
	'占有点': 'Lot of Substance',
	'婚姻点（男性）': 'Lot of Marriage (men)',
	'婚姻点（女性）': 'Lot of Marriage (women)',
	'子女点': 'Lot of Children',
	'父权点': 'Lot of the Father',
	'母爱点': 'Lot of the Mother',
	'友情点': 'Lot of Siblings',
	'灾厄点': 'Lot of Illness',
	'死亡点': 'Lot of Death',
	'旅行点': 'Lot of Travel',
	'朋友点': 'Lot of Friends',
	'宿敌点': 'Lot of Enemies',
	'罪点': 'Lot of Nemesis (Saturn)',
	'赢点': 'Lot of Victory (Jupiter)',
	'勇点': 'Lot of Courage (Mars)',
	'爱点': 'Lot of Eros (Venus)',
	'弱点': 'Lot of Necessity (Mercury)',
	'驾驭点': 'Lot of Horsemanship',
	'生命点': 'Lot of Life',
	'光耀点': 'Lot of the Radix',
	'爱欲点': 'Lot of Eros',
	'必然点': 'Lot of Necessity',
	'勇气点': 'Lot of Courage',
	'胜利点': 'Lot of Victory',
	'报应点': 'Lot of Nemesis',
	'根基点': 'Lot of the Basis',
	'擢升点': 'Lot of Exaltation',
	'儿子点': 'Lot of Sons',
	'女儿点': 'Lot of Daughters',
	'事业点': 'Lot of Praxis',
	'婚姻点（通式）': 'Lot of Marriage (general)',
	'未知': 'Unknown',
	'否': 'No',
	'是': 'Yes',
	'二十七宿': '27 Nakshatras',
	'三分主星（仅经典）': 'Triplicity rulers (classic only)',
	'行星与落座同色': 'Color planets by sign',
	'显示宫头度数': 'Show cusp degrees',
	'信息在星盘中心': 'Info in chart center',
	'显示四角点连线': 'Show angle axes',
	'行星文本正向': 'Upright planet labels',
	'星座入垣擢升星（仅经典）': 'Sign rulers & exaltations (classic only)',
	'界限环': 'Bounds ring',
	'外刻度线': 'Outer ticks',
	'内刻度线': 'Inner ticks',
	'行星度数': 'Planet degrees',
	'三王星间相位线': 'Aspects among outer planets',
	'行星二十八宿度数': 'Planet lunar-mansion degrees',
	'角宫三元组': 'Angular triads',
	'盘心行星时·日主星': 'Center: planetary hour & day ruler',
	'盘心赤经上升(RAMC)': 'Center: RAMC',
	'符号盘(隐度数)': 'Glyph-only chart (hide degrees)',
	// ── 壳底栏 / 本命盘右栏 ─────────────────
	'日三分': 'Day triplicity',
	'夜三分': 'Night triplicity',
	'玄学与星座云平台': 'Metaphysics & Astrology Platform',
	'更多命盘操作': 'More chart actions',
	'切换昼夜模式': 'Toggle day/night mode',
	'管理：命盘与事盘管理': 'Manage: charts & cases',
	'管理': 'Manage',
	'系统提示': 'System notice',
	'正在探测后端…': 'Detecting backend…',
	'本地后端:正在探测后端…。打开详情': 'Local backend: detecting… Open details',
	'日常启动': 'Startup',
	'正在打开星阙': 'Opening Horosa',
	'请稍候': 'Please wait',
	'正在连接本地排盘服务，通常十秒左右。': 'Connecting to the local chart service, usually about ten seconds.',
	'启动步骤': 'Startup steps',
	'检查程序': 'Check program',
	'本机组件': 'Local components',
	'排盘服务': 'Chart service',
	'进入主界面': 'Enter main window',
	'只做检查，不改动你的命盘、事盘和设置。': 'Check only; your charts, cases and settings are not changed.',
	'本地后端:后端在线。打开详情': 'Local backend: online. Open details',
	'后端在线': 'Backend online',
	'单击打开时间编辑器；双击可直接键入 14 位数字（年月日时分秒），输满或回车即生效，Esc 取消': 'Click to open the time editor; double-click to type 14 digits (YYYYMMDDhhmmss) — applies when full or on Enter, Esc cancels',
	'此刻': 'Now',
	'确定': 'OK',
	'四分钟': '4 min',
	'本盘动作': 'Chart actions',
	'这张盘还没存': 'This chart is not saved',
	'同盘看': 'Side by side',
	'打开黄历': 'Open Almanac',
	'打开典籍': 'Open Classics',
	'打开验证': 'Open Verify',
	'自定义底栏:中间放哪些常用按钮(同一类页共用)': 'Customize the bottom bar: which shortcuts to show (shared by pages of this kind)',
	'自定义': 'Custom',
	'命主实况': 'Native status',
	'AI助手': 'AI Assistant',
	'载入中...': 'Loading...',
	'加载中…': 'Loading…',
	'暂无': 'None yet',
	'展开': 'Expand',
	'清简': 'Minimal',
	'经典圆盘': 'Classic wheel',
	'选项': 'Options',
	'默认': 'Default',
	'不显示': 'Hidden',
	'启用': 'On',
	'标准': 'Standard',
	'可能性': 'Possibilities',
	'基本信息': 'Basic Info',
	'名称': 'Name',
	'出生时间': 'Birth Time',
	'时区': 'Time Zone',
	'宫位制': 'House System',
	'日主星': 'Day Ruler',
	'时主星': 'Hour Ruler',
	'格局速览': 'Patterns at a Glance',
	'三围': 'Besiegement',
	'无围攻 / 围荣 / 围耀': 'No besiegement / enclosure',
	'无围攻/围荣/围耀': 'No besiegement / enclosure',
	'先验权力': 'A-priori power',
	'互容': 'Mutual reception',
	'接纳': 'Reception',
	'位于': 'In',
	'落座': 'Sign',
	'落宫': 'House',
	'映点': 'Antiscion',
	'反映点': 'Contra-antiscion',
	'映点 / 反映点': 'Antiscion / Contra-antiscion',
	'平均速度': 'Mean speed',
	'当前速度': 'Current speed',
	'真地平纬度': 'True altitude',
	'视地平纬度': 'Apparent altitude',
	'地坪经度': 'Azimuth',
	'黄经': 'Longitude',
	'黄纬': 'Latitude',
	'赤经': 'Right ascension',
	'赤纬': 'Declination',
	'东出星': 'Oriental',
	'西入星': 'Occidental',
	'东出': 'Oriental',
	'西入': 'Occidental',
	'汇合恒星': 'Fixed-star conjunction',
	'误差': 'Orb',
	'星体': 'Body',
	'相对': 'Relative',
	'凌驾': 'Overcoming',
	'禀赋': 'Dignities',
	'分值': 'Score',
	'入垣宫': 'Domicile',
	'宰制星座': 'Ruling sign',
	'自由光': 'Free of the beams',
	'宗派': 'Sect',
	'不合意（无相）': 'Aversion (no aspect)',
	'擢升宫': 'Exaltation',
	'出界': 'Out of bounds',
	'平行星体': 'Parallels',
	'单度': 'Monomoiria',
	'九分': 'Navamsa',
	'偕日相': 'Heliacal phase',
	'三分压制': 'Trine overcoming',
	'其它': 'Other',
	'入相': 'Applying',
	'离相': 'Separating',
	'同宗': 'Same sect',
	'异宗': 'Contrary sect',
	'传光予': 'Transfers light to',
	'行星点': 'Planetary points',
	'七点': 'Seven lots',
	'互换': 'Exchange',
	'无情': 'Without favor',
	'有情': 'With favor',
	'世俗纯粹': 'Worldly pure',
	'围绕': 'Surrounding',
	'降·趋近地点': 'Descending · toward perigee',
	'升·趋远地点': 'Ascending · toward apogee',
	'数增·渐疾': 'Increasing in number · speeding',
	'数减·渐迟': 'Decreasing in number · slowing',
	'阴性度': 'Feminine degree',
	'阳性度': 'Masculine degree',
	'光明·增吉': 'Bright · increases good',
	'上方': 'Above',
	'下方': 'Below',
	'四分压制': 'Square overcoming',
	'六分压制': 'Sextile overcoming',
	'元素': 'Elements',
	'半球': 'Hemispheres',
	'气质': 'Temperament',
	'性质': 'Quality',
	'核心': 'Core',
	'亲属': 'Relatives',
	'野逸': 'Feral',
	'游走': 'Wandering',
	'围攻': 'Besieged',
	'宫主': 'House ruler',
	'托勒密': 'Ptolemy',
	'释放位': 'Releaser',
	'模式': 'Mode',
	'婚配': 'Marriage',
	'专题主星': 'Topic rulers',
	'龙截': 'Node axis',
	'转宫': 'Derived house',
	'二体宫': 'Bicorporeal',
	'正相位（partile）：按 设置→星盘设置 的判据': 'Partile aspect: criteria from Settings → Chart Settings',
	'正合': 'Partile',
	'反映': 'Contra-antiscion',
	'（回归）': '(returning)',
	'太阳关系': 'Solar relation',
	'本垣+日三分': 'Domicile + day triplicity',
	'本垣+夜三分': 'Domicile + night triplicity',
	'共管三分+十度': 'Participating triplicity + decan',
	'宫主落座': 'Ruler’s sign',
	'得时得地': 'In sect & in place',
	'陷度': 'Debility degree',
	'落此度力弱受损': 'Weak and afflicted in this degree',
	'落在风象星座中': 'In an air sign',
	'东升': 'Rising',
	'西没': 'Setting',
	'行星时 Planetary Hours': 'Planetary Hours',
	'位置': 'Position',
	'护卫': 'Doryphory',
	'分类': 'Category',
	'项目': 'Item',
	'分数': 'Score',
	'旬名录': 'Decan list',
	'迦勒底面': 'Chaldean faces',
	'改进': 'Improved',
	'日光蔽匿': 'Under the beams',
	'位于燃烧之路': 'In the via combusta',
	'共管三分': 'Participating triplicity',
	'灼伤': 'Combust',
	'格局补充': 'More patterns',
	'正接纳：': 'Proper reception:',
	'邪接纳：': 'Improper reception:',
	'正互容：': 'Proper mutual reception:',
	'邪互容：': 'Improper mutual reception:',
	'光线围攻': 'Besieged by rays',
	'围攻详断': 'Besiegement analysis',
	'夹宫': 'Enclosed house',
	'夹星': 'Enclosed planet',
	'主宰星链 与 宫主两表': 'Dispositor chain & house-ruler tables',
	'最终主宰：': 'Final dispositor:',
	'无（全部成环）': 'None (all in loops)',
	'互容环：': 'Reception loops:',
	'整宫星座': 'Whole-sign sign',
	'宫主落宫(整宫)': 'Ruler’s house (whole sign)',
	'当前分宫制': 'Current house system',
	'宫头座': 'Cusp sign',
	'宫主落宫': 'Ruler’s house',
	'相位动态': 'Aspect dynamics',
	'纬照': 'Latitude aspect',
	'状态': 'State',
	'喜乐': 'Joy',
	'无行星处其喜乐宫': 'No planet in its joy',
	'宗派光：': 'Sect light:',
	'日盘': 'Day chart',
	'同宗吉/凶星：': 'Benefic/malefic of sect:',
	'远地点': 'Apogee',
	'光增·渐盈': 'Waxing',
	'行星状态盘': 'Planet condition',
	'得时': 'In sect',
	'日下': 'Under the beams',
	'出没': 'Rising/setting',
	'行度': 'Motion',
	'同区分': 'Same sect',
	'日光束下': 'Under the beams',
	'月站': 'Lunar mansion',
	'月亮宿': 'Moon’s mansion',
	'上升宿': 'Ascendant’s mansion',
	'度数性质': 'Degree qualities',
	'标准相位': 'Standard aspects',
	'立即相位': 'Immediate aspects',
	'星座相位': 'Sign aspects',
	'无相': 'No aspect',
	'月限': 'Moon phase',
	'强吉木星': 'Strong Jupiter',
	'后天凶星': 'Accidental malefic',
	'主宰循环': 'Rulership loop',
	'孤月独明': 'Lone Moon',
	'龙脉': 'Node line',
	'心性·智识': 'Mind · intellect',
	'职业·主业': 'Career · main work',
	'宫主 / 主宰口径：自上升星座起算，与行星标签「nR」宫主标记同源。': 'House rulers / dispositors: counted from the Ascendant sign; same source as the “nR” ruler tag on planets.',
	'行星力量 / 角续果 / 实际落宫口径，不是主宰依据。': 'Planet strength / angularity / actual house placement — not used for rulership.',
	'整宫制宫主表(wholeSignRulers)': 'Whole-sign house rulers',
	'宫神星表(houseRows)': 'House table',
	'Besiegement Analysis · 三围 / 势 / 极 / 救': 'Besiegement Analysis',
	'母亲': 'Mother',
	'子女': 'Children',
	'事业': 'Career',
	'财帛': 'Wealth',
	'疾厄': 'Health',
	'婚姻点': 'Lot of Marriage',
	'旬 ·': 'Decan ·',
};

// 模板:[正则, 替换串或函数(m, tr)];tr(片段) = 再查一次对照(整段 / 模板),对不上回 undefined
const CN_DIGIT = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
// 一 ~ 九十九的中文数字 → 阿拉伯数字
// 一 ~ 九十九;写法不合(一二 / 十十 / 九九)→ undefined,调用方据此不出译文
const CN_NUM_RE = /^(?:[一二三四五六七八九]|十[一二三四五六七八九]?|[二三四五六七八九]十[一二三四五六七八九]?)$/;
function cnNum(t){
	if(!CN_NUM_RE.test(t)){ return undefined; }
	if(t === '十'){ return 10; }
	const i = t.indexOf('十');
	if(i < 0){ return CN_DIGIT[t]; }
	return (i === 0 ? 1 : CN_DIGIT[t[0]]) * 10 + (t[i + 1] ? CN_DIGIT[t[i + 1]] : 0);
}
const SPEED = { 平均: 'average', 慢速: 'slow', 快速: 'fast', 停滞: 'stationary' };
const DIR = { 东: 'E', 西: 'W', 南: 'S', 北: 'N' };
// 盘面单字简称(盘上单字不换,带度数的标签里才换)
const POINT = { 日: 'Sun', 月: 'Moon', 水: 'Mercury', 金: 'Venus', 火: 'Mars', 木: 'Jupiter', 土: 'Saturn',
	天: 'Uranus', 海: 'Neptune', 冥: 'Pluto', 北交: 'North Node', 南交: 'South Node', 福点: 'Fortune' };
const SIGN = { 白羊: 'Aries', 金牛: 'Taurus', 双子: 'Gemini', 巨蟹: 'Cancer', 狮子: 'Leo', 处女: 'Virgo',
	天秤: 'Libra', 天蝎: 'Scorpio', 射手: 'Sagittarius', 摩羯: 'Capricorn', 水瓶: 'Aquarius', 双鱼: 'Pisces' };
const SUIT = { 权杖: 'Wands', 圣杯: 'Cups', 宝剑: 'Swords', 星币: 'Pentacles', 钱币: 'Pentacles' };
const PAIR_HEAD_VERB = /^[不未非无没入选拿把对向从用含连按跟]/;
const PAIR_TAIL_PARTICLE = /[与和及或问入含于以在对向的给跟]$/;
const COURT = { 侍从: 'Page', 骑士: 'Knight', 王后: 'Queen', 皇后: 'Queen', 国王: 'King' };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad2 = (n)=>`${n}`.padStart(2, '0');
// 公历年月日 → ISO(月日不合法的不认;二月一律放宽到 29,不按年份判闰,历史年份另有儒略历口径)
const MONTH_DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
function isoDate(y, mo, d){
	const M = +mo; const D = +d;
	return M >= 1 && M <= 12 && D >= 1 && D <= MONTH_DAYS[M - 1] ? `${y}-${pad2(M)}-${pad2(D)}` : undefined;
}
const HAS_OWN = Object.prototype.hasOwnProperty;
// 农历:月名(正 / 冬 / 腊 与数字月)、日名(初一 ~ 三十)、〇 写的年份
const LUNAR_MON = { 正: 1, 冬: 11, 腊: 12 };
const ordinal = (n)=>`${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'}`;
const lunarMonth = (t)=>(HAS_OWN.call(LUNAR_MON, t) ? LUNAR_MON[t] : cnNum(t));
function lunarDay(t){
	if(t[0] === '初'){ return cnNum(t.slice(1)); }
	if(t[0] === '廿'){ return 20 + cnNum(t.slice(1)); }
	return t === '二十' ? 20 : t === '三十' ? 30 : cnNum(t);
}
const STEM_PY = { 甲: 'Jia', 乙: 'Yi', 丙: 'Bing', 丁: 'Ding', 戊: 'Wu', 己: 'Ji', 庚: 'Geng', 辛: 'Xin', 壬: 'Ren', 癸: 'Gui' };
const BRANCH_PY = { 子: 'Zi', 丑: 'Chou', 寅: 'Yin', 卯: 'Mao', 辰: 'Chen', 巳: 'Si', 午: 'Wu', 未: 'Wei', 申: 'Shen', 酉: 'You', 戌: 'Xu', 亥: 'Hai' };
const LUNAR_M_RE = '(闰)?(正|冬|腊|十[一二]|[二三四五六七八九十])月';
const LUNAR_D_RE = '(初[一二三四五六七八九十]|十[一二三四五六七八九]|二十|廿[一二三四五六七八九]|三十)';
const CN_YEAR_DIGIT = { 〇: 0, 零: 0, 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const cnYear = (t)=>Array.from(t).map((c)=>CN_YEAR_DIGIT[c]).join('');
const pointName = (t, tr)=>(HAS_OWN.call(POINT, t) ? POINT[t] : tr(t));
// 两段都译得出来才拼句(任一段对不上 → undefined,整段保持原文);第二段传 '' = 只要第一段
const ZODIAC_EN = { 鼠: 'Rat', 牛: 'Ox', 虎: 'Tiger', 兔: 'Rabbit', 龙: 'Dragon', 蛇: 'Snake', 马: 'Horse', 羊: 'Goat', 猴: 'Monkey', 鸡: 'Rooster', 狗: 'Dog', 猪: 'Pig' };
// 后天八卦方位(九宫):坎(北) / 乾(西北)…;五黄入中时记作「中宫」
const TRI_DIR = '(?:[乾坎艮震巽离坤兑]\\((?:东|南|西|北|东北|东南|西北|西南)\\)|中宫)';
const ok = (v)=>v !== undefined && v !== null;
const both = (a, b, fn)=>(ok(a) && (b === '' || ok(b)) ? fn(a, b) : undefined);
const orLead = (o, t)=>(o ? `or ${t.replace(/^Lord/, 'lord')}` : t);   // 星名首字母照旧大写
const ELEM4_EN = { 火: 'Fire', 水: 'Water', 风: 'Air', 土: 'Earth' };   // 塔罗四元素
const GUA8_PY = { 乾: 'Qian', 坎: 'Kan', 艮: 'Gen', 震: 'Zhen', 巽: 'Xun', 离: 'Li', 坤: 'Kun', 兑: 'Dui' };
const MODE3_EN = { 本位: 'Cardinal', 固定: 'Fixed', 变动: 'Mutable' };
const GRAHA_EN = { 日: 'Sun', 月: 'Moon', 火: 'Mars', 水: 'Mercury', 木: 'Jupiter', 金: 'Venus', 土: 'Saturn', 命: 'Lagna' };
const ORD = (n)=>{ const k = Number(n); const t = k % 100; return `${k}${t >= 11 && t <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' })[k % 10] || 'th'}`; };
const TRAD_XIU = { 婁: '娄', 參: '参', 張: '张', 虛: '虚', 畢: '毕', 軫: '轸' };
const GZ_PY = (c)=>STEM_PY[c] || BRANCH_PY[c];
const TAIYI_T2S = { 擊: '击', 內: '内', 將: '将', 參: '参', 驚: '惊', 傷: '伤', 開: '开', 沒: '没', 廢: '废', 陰: '阴', 陽: '阳', 筭: '算', 與: '与', 東: '东', 際: '际', 會: '会', 國: '国', 師: '师', 帥: '帅', 單: '单', 宮: '宫', 對: '对', 於: '于' };
const TAROT_RANK = { 一: 'Ace', 二: 'Two', 三: 'Three', 四: 'Four', 五: 'Five', 六: 'Six', 七: 'Seven', 八: 'Eight', 九: 'Nine', 十: 'Ten' };
const ELEM5_EN = { 木: 'Wood', 火: 'Fire', 土: 'Earth', 金: 'Metal', 水: 'Water' };
const WXQ_EN = { 旺: 'Prosperous', 相: 'Strong', 休: 'Resting', 囚: 'Imprisoned', 死: 'Dead' };
const XIU_PY = { 角: 'Jiao', 亢: 'Kang', 氐: 'Di', 房: 'Fang', 心: 'Xin', 尾: 'Wei', 箕: 'Ji', 斗: 'Dou', 牛: 'Niu', 女: 'Nü', 虚: 'Xu', 危: 'Wei', 室: 'Shi', 壁: 'Bi',
	奎: 'Kui', 娄: 'Lou', 胃: 'Wei', 昴: 'Mao', 毕: 'Bi', 觜: 'Zi', 参: 'Shen', 井: 'Jing', 鬼: 'Gui', 柳: 'Liu', 星: 'Xing', 张: 'Zhang', 翼: 'Yi', 轸: 'Zhen' };

export const PATTERNS = [
	[/^第(十[一二]?|[一二三四五六七八九])宫$/, (m)=>`House ${cnNum(m[1])}`],
	[/^(-?[\d.]+|NaN)度$/, '$1°'],
	[/^<\s*([\d.]+)度$/, '<$1°'],
	[/^(-?[\d.]+|NaN)度(；逆行)?;\s*(平均|慢速|快速|停滞)$/, (m)=>`${m[1]}°/day${m[2] ? '; retrograde' : ''}; ${SPEED[m[3]]}`],
	[/^(-?[\d.]+|NaN)度；逆行$/, '$1°/day; retrograde'],
	[/^([\d.]+)º，(东|西|南|北)偏(东|西|南|北)([\d.]+)º$/, (m)=>`${m[1]}°, ${DIR[m[2]]} ${m[4]}° ${DIR[m[3]]}`],
	[/^\(距日\s*([\d.]+)°\)$/, '($1° from Sun)'],
	[/^第\s*(\d+)\s*宫$/, 'House $1'],
	[/^(\d+)\s*宫$/, 'H$1'],
	[/^共\s*(\d+)\s*条$/, '$1 items'],
	[/^(\d+(?:\.\d+)?)\s*岁$/, 'age $1'],
	[/^([\d.]+)\s*岁\s*[-–~]\s*([\d.]+)\s*岁$/, 'age $1–$2'],
	// 印占大运:出生前已历的首段 / 出生余额(至多两位年数,不吃「2026年11月」这类年月)
	[/^出生前([\d.]+)年\s*[-–~]\s*([\d.]+)\s*岁$/, '$1 yr before birth – age $2'],
	[/^出生前([\d.]+)年$/, '$1 yr before birth'],
	[/^(\d{1,2})年(\d{1,2})月$/, '$1 yr $2 mo'],
	[/^日\/年[(（]全大运族统一取用[)）]$/, 'days/yr (shared by all dasha systems)'],
	// 主限法星点:★名 + 右 / 左(dexter / sinister)+ 度
	[/^(★?)(.+?)(左|右)(\d+(?:\.\d+)?)°$/, (m, tr)=>{
		const nm = pointName(m[2], tr);
		return nm === undefined || nm === null ? undefined : `${m[1]}${nm} ${m[3] === '右' ? 'dexter' : 'sinister'} ${m[4]}°`;
	}],
	[/^(\d+)年(\d+)个月$/, '$1 yr $2 mo'],
	// 农历日期:二〇二六年冬月初四 / 正月初十 / 闰四月初一(可带「日」:二零二六年冬月初七日)
	[new RegExp(`^(?:([〇零一二三四五六七八九]{4})年)?${LUNAR_M_RE}${LUNAR_D_RE}日?$`),
		(m)=>`${m[1] ? `${cnYear(m[1])}, ` : ''}${m[2] ? 'Leap ' : ''}${ordinal(lunarMonth(m[3]))} Month, Day ${lunarDay(m[4])}`],
	// 干支 + 年 / 月 / 日 / 时(整串一个文字节点时):壬戌日 → Ren Xu Day;属相:属马 → Year of the Horse
	[/^([甲乙丙丁戊己庚辛壬癸])([子丑寅卯辰巳午未申酉戌亥])([年月日时])$/, (m)=>`${STEM_PY[m[1]]} ${BRANCH_PY[m[2]]} ${({ 年: 'Year', 月: 'Month', 日: 'Day', 时: 'Hour' })[m[3]]}`],
	[/^属([鼠牛虎兔龙蛇马羊猴鸡狗猪])$/, (m)=>`Year of the ${ZODIAC_EN[m[1]]}`],
	// 黄历:冲煞的「冲X」、日禄的「X命互禄 / X命进禄」(几干同进禄时以逗号分开,逐段走这里)
	[/^冲([鼠牛虎兔龙蛇马羊猴鸡狗猪])$/, (m)=>`Clash ${ZODIAC_EN[m[1]]}`],
	// 宿度:轸十五度 → Zhen 15°(古籍原文的繁体「軫」同)
	[/^([角亢氐房心尾箕斗牛女虚危室壁奎娄胃昴毕觜参井鬼柳星张翼轸婁參張虛畢軫])([一二三四五六七八九十]{1,3})度$/, (m)=>{ const n = cnNum(m[2]); return n === undefined ? undefined : `${XIU_PY[TRAD_XIU[m[1]] || m[1]]} ${n}°`; }],
	// 只写度数的中文数字:三度 / 十五度
	[/^([一二三四五六七八九十]{1,3})度$/, (m)=>{ const n = cnNum(m[1]); return n === undefined ? undefined : `${n}°`; }],
	// 太玄方州部家:三方一州二部二家 → Region 3, Province 1, Department 2, Family 2
	[/^([一二三])方([一二三])州([一二三])部([一二三])家$/, (m)=>`Region ${cnNum(m[1])}, Province ${cnNum(m[2])}, Department ${cnNum(m[3])}, Family ${cnNum(m[4])}`],
	// 印占星期:日界取日出时民用日另记 —— 民用日为星期二 → civil day is Tuesday
	[/^民用日为(星期[一二三四五六日天])$/, (m, tr)=>{ const w = tr(m[1]); return ok(w) ? `civil day is ${w}` : undefined; }],
	// 寿命推算的释放位判定:第 3 宫非释放位
	[/^第(\d+|\?)宫非释放位$/, 'House $1 is not a releasing place'],
	// 塔罗四要素互动:火+水=相制费力 / 火+风=气机相生 / 单独的「火+水」;缺火、土=缺该性质;风中土 = Earth of Air
	[/^([火水风土])\+([火水风土])(?:=(气机相生|相制费力))?$/, (m)=>`${ELEM4_EN[m[1]]}+${ELEM4_EN[m[2]]}${m[3] ? `=${m[3] === '气机相生' ? 'Mutually Generating' : 'Conflicting & Strained'}` : ''}`],
	[/^缺([火水风土])$/, (m)=>`No ${ELEM4_EN[m[1]]}`],
	[/^(缺)?([火水风土])=缺该性质$/, (m)=>`${m[1] ? 'No ' : ''}${ELEM4_EN[m[2]]} = that quality is missing`],
	[/^([火水风土])中([火水风土])$/, (m)=>`${ELEM4_EN[m[2]]} of ${ELEM4_EN[m[1]]}`],
	// 牌名 + 花色记号拼成一串(宝剑侍从♠):牌名译得出来才拼
	[/^(.*[^♠♥♦♣◆♢✦\s])([♠♥♦♣◆♢✦])$/, (m, tr)=>{ const n = tr(m[1]); return ok(n) ? `${n}${m[2]}` : undefined; }],
	// —— 以下只在指定页面分区里用(第三项)——
	// 塔罗判定行:元素:火2 水1 风0 土1 / 三态:本位1 固定2 变动0→偏固定
	[/^([火水风土])(\d+)$/, (m)=>`${ELEM4_EN[m[1]]} ${m[2]}`, ['tarot']],
	[/^(本位|固定|变动)(\d+)(?:→偏(本位|固定|变动))?$/, (m)=>`${MODE3_EN[m[1]]} ${m[2]}${m[3] ? ` → leans ${MODE3_EN[m[3]]}` : ''}`, ['tarot']],
	// 印占:曜 + 力量值(金20.025×2)/ 序号 + 曜(1土 … 8命)/ 第 N 足 / 特殊相位「7视」/ 宫N / 主 + 英文曜名 / 星座 + 吉凶
	[/^([日月火水木金土])(\d+(?:\.\d+)?)(?:×(\d+))?$/, (m)=>`${GRAHA_EN[m[1]]} ${m[2]}${m[3] ? ` ×${m[3]}` : ''}`, ['indiachart']],
	[/^([1-9])([日月火水木金土命])$/, (m)=>`${m[1]} ${GRAHA_EN[m[2]]}`, ['indiachart']],
	[/^第([1-4])pada$/, 'Pada $1', ['indiachart']],
	[/^(\d{1,2})视$/, (m)=>`${ORD(m[1])} aspect`, ['indiachart']],
	[/^宫(\d{1,2})$/, 'House $1', ['indiachart']],
	[/^主([A-Z][a-z]+)$/, 'ruler $1', ['indiachart']],
	[/^(白羊|金牛|双子|巨蟹|狮子|处女|天秤|天蝎|射手|摩羯|水瓶|双鱼)(吉|凶)$/, (m, tr)=>{ const a = tr(m[1]); const b = tr(m[2]); return ok(a) && ok(b) ? `${a} ${b}` : undefined; }, ['indiachart']],
	// 印占:月亮–火星 一类曜对 / 上升第12宫 = 自上升起第 12 宫 / 11宫主在6
	[/^(太阳|月亮|火星|水星|木星|金星|土星|罗睺|计都)–(太阳|月亮|火星|水星|木星|金星|土星|罗睺|计都)$/, (m, tr)=>{ const a = tr(m[1]); const b = tr(m[2]); return ok(a) && ok(b) ? `${a}–${b}` : undefined; }, ['indiachart']],
	[/^(上升|太阳|月亮)第(\d{1,2})宫$/, (m, tr)=>{ const a = tr(m[1]); return ok(a) ? `${ORD(m[2])} from ${a}` : undefined; }, ['indiachart']],
	[/^(\d{1,2})宫主在(\d{1,2})$/, 'lord of $1 in $2', ['indiachart']],
	// 太乙:始击临3艮(宫数 + 卦名)
	[/^(始击|太乙|文昌|计神|合神|定目)临([1-9])([乾坎艮震巽离坤兑])$/, (m, tr)=>{ const a = tr(m[1]); return ok(a) ? `${a} at ${m[2]} ${GUA8_PY[m[3]]}` : undefined; }, ['taiyi']],
	// 八字:天干 + 十神简称(辛枭)
	[/^([甲乙丙丁戊己庚辛壬癸])(枭|印|官|杀|财|才|食|伤|比|劫)$/, (m, tr)=>{ const g = tr(m[2]); return ok(g) ? `${STEM_PY[m[1]]} ${g}` : undefined; }, ['bazi']],
	// 玄史:卷 N;星盘:地平上 N 星
	[/^卷(\d+)$/, 'Vol. $1', ['xuanshi']],
	[/^地平(上|下)(\d+)星$/, (m)=>`${m[2]} ${m[2] === '1' ? 'planet' : 'planets'} ${m[1] === '上' ? 'above' : 'below'} the horizon`, ['astrochart']],
	// 八字杂格破格条件:子填实 / 午冲开拱口 / 日支亥时支丑虚拱禄位子 / 时支丑 / 时干癸
	[/^([子丑寅卯辰巳午未申酉戌亥])填实$/, (m)=>`${BRANCH_PY[m[1]]} fills it`, ['bazi']],
	[/^([子丑寅卯辰巳午未申酉戌亥])冲开拱口$/, (m)=>`${BRANCH_PY[m[1]]} clashes the enclosed gap open`, ['bazi']],
	[/^日支([子丑寅卯辰巳午未申酉戌亥])时支([子丑寅卯辰巳午未申酉戌亥])虚拱禄位([子丑寅卯辰巳午未申酉戌亥])$/, (m)=>`Day Branch ${BRANCH_PY[m[1]]} and Hour Branch ${BRANCH_PY[m[2]]} enclose the empty Lu position ${BRANCH_PY[m[3]]}`, ['bazi']],
	[/^时支([子丑寅卯辰巳午未申酉戌亥])$/, (m)=>`Hour Branch ${BRANCH_PY[m[1]]}`, ['bazi']],
	[/^时干([甲乙丙丁戊己庚辛壬癸])$/, (m)=>`Hour Stem ${STEM_PY[m[1]]}`, ['bazi']],
	[/^(\d+)-(\d+)岁$/, '$1-$2 yrs', ['bazi']],
	// 太乙三算厄会:主算重阴厄 / 定算无门厄
	[/^(主算|客算|定算)(重阴厄|重阳厄|无门厄)$/, (m, tr)=>{ const a = tr(m[1]); const b = tr(m[2]); return ok(a) && ok(b) ? `${a} ${b}` : undefined; }, ['taiyi']],
	// 六爻手动起卦:几个背面
	[/^([0-3])背$/, (m)=>`${m[1]} ${m[1] === '1' ? 'back' : 'backs'}`, ['guazhan']],
	// 卦象符号 + 卦名(☳雷)
	[/^([☰☱☲☳☴☵☶☷])\s?(天|泽|火|雷|风|水|山|地)$/, (m)=>`${m[1]} ${({ 天: 'Heaven', 泽: 'Lake', 火: 'Fire', 雷: 'Thunder', 风: 'Wind', 水: 'Water', 山: 'Mountain', 地: 'Earth' })[m[2]]}`],
	[/^([子丑寅卯辰巳午未申酉戌亥])命互禄$/, (m)=>`${BRANCH_PY[m[1]]} Chart Mutual Lu`],
	[/^([甲乙丙丁戊己庚辛壬癸])命进禄$/, (m)=>`${STEM_PY[m[1]]} Chart Advancing Lu`],
	// 九宫方位列表(忌动土方 / 年神方位):坎(北)、离(南)… 与「坎(北)（子）」—— 括号会被切段,整串在这里一次对照
	[new RegExp(`^(${TRI_DIR}(?:、${TRI_DIR})*)(?:（([子丑寅卯辰巳午未申酉戌亥])）)?$`), (m, tr)=>{
		const parts = m[1].split('、').map((x)=>tr(x));
		if(parts.some((x)=>!ok(x))){ return undefined; }
		return `${parts.join(', ')}${m[2] ? ` (${BRANCH_PY[m[2]]})` : ''}`;
	}],
	// 干支纪年的农历日期(可带时辰):丙午年冬月初四午时
	[new RegExp(`^([甲乙丙丁戊己庚辛壬癸])([子丑寅卯辰巳午未申酉戌亥])年${LUNAR_M_RE}${LUNAR_D_RE}(?:([子丑寅卯辰巳午未申酉戌亥])时)?$`),
		(m)=>`${STEM_PY[m[1]]} ${BRANCH_PY[m[2]]} Year, ${m[3] ? 'Leap ' : ''}${ordinal(lunarMonth(m[4]))} Month, Day ${lunarDay(m[5])}${m[6] ? `, ${BRANCH_PY[m[6]]} Hour` : ''}`],
	// 中文数字的公历日期:二零二六年十一月四日
	[/^([〇零一二三四五六七八九]{4})年(十[一二]?|[一二三四五六七八九])月(三十一?|二十[一二三四五六七八九]?|十[一二三四五六七八九]?|[一二三四五六七八九])日$/,
		(m)=>isoDate(cnYear(m[1]), cnNum(m[2]), cnNum(m[3]))],
	// 页签条「还有 N 项」;小限上升落本命第 N 宫
	[/^还有\s*(\d+)\s*项$/, '$1 more'],
	// 星盘信息卡的数值短语:误差 0.597(映点 / 围攻)、通过 -60 相位、平行星体 3(赤纬平行组)、落 3 宫
	[/^误差\s*(-?\d+(?:\.\d+)?)$/, 'orb $1'],
	[/^通过\s*(-?\d+(?:\.\d+)?)\s*相位$/, 'via $1° aspect'],
	[/^平行星体\s*(\d+)$/, 'Parallel group $1'],
	[/^落\s*(\d{1,2})\s*宫$/, 'in House $1'],
	[/^(\d+)\s*项$/, (m)=>`${m[1]} ${+m[1] === 1 ? 'item' : 'items'}`],   // 分组标题后的计数「12 项」
	[/^小限上升落本命第\s*(\d+)\s*宫$/, 'Profected Ascendant in natal House $1'],
	// 阿拉伯数字的农历日期:2026年冬月4日 / 农历11月4日
	[/^(-?\d{1,4})年(闰)?(正|冬|腊)月(\d{1,2})日$/, (m)=>(+m[4] >= 1 && +m[4] <= 30 ? `${m[1]}, ${m[2] ? 'Leap ' : ''}${ordinal(LUNAR_MON[m[3]])} Month, Day ${+m[4]}` : undefined)],
	[/^农历\s*(?:(-?\d{1,4})年)?(闰)?(\d{1,2})月(\d{1,2})日$/, (m)=>(+m[3] >= 1 && +m[3] <= 12 && +m[4] >= 1 && +m[4] <= 30
		? `Lunar ${m[1] ? `${m[1]}, ` : ''}${m[2] ? 'Leap ' : ''}${ordinal(+m[3])} Month, Day ${+m[4]}` : undefined)],
	// 公历日期带时:2026年12月12日12时
	[/^(-?\d{1,4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2})时$/, (m)=>{
		const d = isoDate(m[1], m[2], m[3]);
		return d && +m[4] <= 24 ? `${d} ${pad2(m[4])}:00` : undefined;
	}],
	// 出生后 8年1个月20天起运
	[/^出生后\s*(?:(\d+)\s*年)?(?:(\d+)\s*个月)?(?:(\d+)\s*天)?(?:(\d+)\s*小?时)?\s*起运$/, (m)=>{
		const parts = [[m[1], 'yr'], [m[2], 'mo'], [m[3], 'd'], [m[4], 'h']].filter(([n])=>n !== undefined).map(([n, u])=>`${n} ${u}`);
		return parts.length ? `Luck starts ${parts.join(' ')} after birth` : undefined;
	}],
	// 节气等名目 + 后第 N 天(名目能对上才换)
	[/^(.+?)后第\s*(\d+)\s*天$/, (m, tr)=>{
		const nm = tr(m[1]);
		return nm === undefined || nm === null ? undefined : `Day ${m[2]} after ${nm}`;
	}],
	[/^(\d{1,2})\s*年$/, '$1 yr'],   // 三四位数多是纪年(历史年份),保持原样
	[/^(\d{1,3})\s*个月$/, '$1 mo'],
	[/^第?\s*(\d+)\s*宫头$/, 'House $1 cusp'],
	[/^(\d{3,4})\s*年出生$/, 'Born $1'],
	[/^(\d{3,4})\s*年逝世$/, 'Died $1'],
	[/^第\s*(\d+)\s*旬$/, 'Decan $1'],
	[/^(-?\d{1,4})年(\d{1,2})月(\d{1,2})日$/, (m)=>isoDate(m[1], m[2], m[3])],
	[/^(-?\d{1,4})年(\d{1,2})月(\d{1,2})日\s*[—–~-]\s*(-?\d{1,4})年(\d{1,2})月(\d{1,2})日$/, (m)=>{
		const a = isoDate(m[1], m[2], m[3]); const b = isoDate(m[4], m[5], m[6]);
		return a && b ? `${a} – ${b}` : undefined;
	}],
	[/^(\d{1,2})月(\d{1,2})日$/, (m)=>(+m[1] >= 1 && +m[1] <= 12 && +m[2] >= 1 && +m[2] <= MONTH_DAYS[+m[1] - 1] ? `${MON[+m[1] - 1]} ${+m[2]}` : undefined)],
	[/^(-?\d+)度(\d+)分(?:(\d+(?:\.\d+)?)秒)?$/, (m)=>`${m[1]}°${m[2]}′${m[3] ? `${m[3]}″` : ''}`],
	[/^(白羊|金牛|双子|巨蟹|狮子|处女|天秤|天蝎|射手|摩羯|水瓶|双鱼)\s*(\d+)$/, (m)=>`${SIGN[m[1]]} ${m[2]}`],
	[/^(权杖|圣杯|宝剑|星币|钱币)\s*(\d+)$/, (m)=>`${m[2]} of ${SUIT[m[1]]}`],
	// 塔罗小牌中文数字(权杖一 = Ace of Wands)与宫廷牌
	[/^(权杖|圣杯|宝剑|星币|钱币)(十|[一二三四五六七八九])$/, (m)=>`${m[2] === '一' ? 'Ace' : cnNum(m[2])} of ${SUIT[m[1]]}`],
	[/^(权杖|圣杯|宝剑|星币|钱币)(侍从|骑士|王后|皇后|国王)$/, (m)=>`${COURT[m[2]]} of ${SUIT[m[1]]}`],
	// 时辰(可带天干):未时 / 癸未时(繁体「時」同)
	[/^([甲乙丙丁戊己庚辛壬癸])?([子丑寅卯辰巳午未申酉戌亥])[时時]$/, (m)=>`${m[1] ? `${STEM_PY[m[1]]} ` : ''}${BRANCH_PY[m[2]]} Hour`],
	[/^(上午|下午)\s*(\d{1,2})(:\d{2})?$/, (m)=>(+m[2] >= 1 && +m[2] <= 12 ? `${m[2]}${m[3] || ''} ${m[1] === '上午' ? 'AM' : 'PM'}` : undefined)],
	[/^([1-6])\s*爻$/, 'Line $1'],
	// 时间步进按钮(带正负号的才算:「+1时」「-1日」「+10年」)
	// 典籍段落菜单:被引 N 次
	[/^被引\s*(\d+)\s*次$/, (m)=>`Cited ${m[1]}×`],
	// 八字五行力量三维小签:得令(旺) / 失令(囚) · 得地(2根) / 不得地 · 得势(1透) / 不得势
	[/^(得|失)令[(（](旺|相|休|囚|死)[)）]$/, (m)=>`${m[1] === '得' ? 'In Season' : 'Out of Season'} (${({ 旺: 'Prosperous', 相: 'Strong', 休: 'Resting', 囚: 'Confined', 死: 'Dead' })[m[2]]})`],
	[/^得地[(（](\d+)根[)）]$/, (m)=>`Rooted (${m[1]} root${m[1] === '1' ? '' : 's'})`],
	[/^得势[(（](\d+)透[)）]$/, (m)=>`Supported (${m[1]} exposed)`],
	[/^不得地$/, 'Not Rooted'],
	[/^不得势$/, 'Not Supported'],
	// 公历纪年:公元前 500 / 公元 1200(可带「年」)
	[/^公元前\s*(\d+)\s*年?$/, '$1 BCE'],
	[/^公元\s*(\d+)\s*年?$/, '$1 CE'],
	// 名单只列一部分:(列前 20 个)
	[/^[(（]列前\s*(\d+)\s*个[)）]$/, '(first $1 shown)'],
	// 日期选择里的公历月份(1月…12月;农历月另有冬月 / 腊月 / 正月等写法,不走这条)
	[/^(1[0-2]|[1-9])月$/, (m)=>`${MON[Number(m[1]) - 1]} (${m[1]})`],
	[/^([+\-−])\s*(\d+)\s*(小时|时|分钟|分|日|天|月|年)$/, (m)=>`${m[1] === '+' ? '+' : '−'}${m[2]}${({ 小时: 'h', 时: 'h', 分钟: 'min', 分: 'min', 日: 'd', 天: 'd', 月: 'mo', 年: 'y' })[m[3]]}`],
	// 中文名 + 空格 + 自带的英文名(「休整 Truce」「火中火 Fire of Fire」):中文一侧译出来就是这个英文、或没有译文时,只留英文,免得显示成「truce Truce」。
	// 中文一侧没有译文时要像个名字才只留英文:英文至少三个字母(「选星盘 A」「慢 L」不是)、中文不以动词 / 否定开头或以虚词结尾
	// (「不含 Pluto」「入 Kakshya」「保存与 AI」「拿原文问 AI」不是名字对照,丢了中文意思就反了或没了)
	[/^([\u3400-\u9fff]{1,6})\s+([A-Z][A-Za-z'’.\-]*(?:\s+(?:of|the|and|[A-Z][A-Za-z'’.\-]*))*)$/, (m, tr)=>{
		const zh = tr(m[1]);
		if(zh !== undefined && zh !== null){ return zh.toLowerCase() === m[2].toLowerCase() ? m[2] : undefined; }
		const nameLike = m[2].replace(/[^A-Za-z]/g, '').length >= 3 && !PAIR_HEAD_VERB.test(m[1]) && !PAIR_TAIL_PARTICLE.test(m[1]);
		return nameLike ? m[2] : undefined;
	}],
	// 名目 + 带号分数(行迟-2、自由光+5):名目能对上才换
	[/^([^\d+\-−]+?)\s*([+\-−]\d+(?:\.\d+)?)$/, (m, tr)=>{
		const nm = tr(m[1]);
		return nm === undefined || nm === null ? undefined : `${nm} ${m[2]}`;
	}],
	// 印占组合(Yoga)判据句:宫主关联 / 落宫 / 同宫 / 换座 / 照射 / 落陷(星名与宫位都对得上才换)
	// 判据条件句可带「或」开头(多条件之一):或 5 宫主在 9 宫 → or lord of H5 in H9
	[/^(或)?(\d+)宫主在角宫$/, (m)=>orLead(m[1], `Lord of H${m[2]} in a kendra`)],
	[/^(或)?(\d+)宫主在(\d+)宫$/, (m)=>orLead(m[1], `Lord of H${m[2]} in H${m[3]}`)],
	[/^(或)?(\d+)宫主照(\d+)宫主$/, (m)=>orLead(m[1], `Lord of H${m[2]} aspects lord of H${m[3]}`)],
	[/^(或)?(\d+)宫主与(\d+)宫主同座$/, (m)=>orLead(m[1], `Lords of H${m[2]} and H${m[3]} in the same sign`)],
	[/^(或)?(.+?)在角宫$/, (m, tr)=>both(tr(m[2]), '', (a)=>orLead(m[1], `${a} in a kendra`))],
	[/^第(\d+)宫主(.+?)与第(\d+)宫主(.+?)(?:发生)?关联$/, (m, tr)=>both(tr(m[2]), tr(m[4]), (a, b)=>`Lord of H${m[1]} (${a}) linked with lord of H${m[3]} (${b})`)],
	[/^第(\d+)宫主(.+?)位于第(\d+)宫$/, (m, tr)=>both(tr(m[2]), '', (a)=>`Lord of H${m[1]} (${a}) in H${m[3]}`)],
	[/^(.+?)位于(太阳|月亮|上升)第(\d+(?:\/\d+)*)宫$/, (m, tr)=>both(tr(m[1]), tr(m[2]), (a, b)=>`${a} in H${m[3]} from ${b}`)],
	[/^(.+?)位于第(\d+)宫$/, (m, tr)=>both(tr(m[1]), '', (a)=>`${a} in H${m[2]}`)],
	[/^(.+?)与(.+?)同宫$/, (m, tr)=>both(tr(m[1]), tr(m[2]), (a, b)=>`${a} conjunct ${b}`)],
	[/^(.+?)与(.+?)星座交换$/, (m, tr)=>both(tr(m[1]), tr(m[2]), (a, b)=>`${a}–${b} sign exchange`)],
	[/^(.+?)与(.+?)关联$/, (m, tr)=>both(tr(m[1]), tr(m[2]), (a, b)=>`${a} linked with ${b}`)],
	[/^(.+?)受(.+?)照射$/, (m, tr)=>both(tr(m[1]), tr(m[2]), (a, b)=>`${a} aspected by ${b}`)],
	[/^(.+?)在(.+?)落陷$/, (m, tr)=>both(tr(m[1]), tr(m[2]), (a, b)=>`${a} debilitated in ${b}`)],
	[/^(太阳|月亮)第(\d+(?:\/\d+)*)宫有(.+)$/, (m, tr)=>both(tr(m[1]), tr(m[3]), (a, b)=>`${b} in H${m[2]} from ${a}`)],
	[/^状态为(.+)$/, (m, tr)=>both(tr(m[1]), '', (a)=>`dignity: ${a}`)],
	// 天象馆宿区间标签:觜宿区间 → Zi Sector
	[/^(.)宿区间$/, (m)=>(HAS_OWN.call(XIU_PY, m[1]) ? `${XIU_PY[m[1]]} Sector` : undefined)],
	// 六壬:干支相克 / 相临、三传连写
	[/^([甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥])(克|临)([甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥])$/, (m)=>`${GZ_PY(m[1])} ${m[2] === '克' ? 'controls' : 'over'} ${GZ_PY(m[3])}`, ['liureng', 'sanshiunited']],
	[/^[子丑寅卯辰巳午未申酉戌亥](?:→[子丑寅卯辰巳午未申酉戌亥])+$/, (m)=>m[0].split('→').map((c)=>BRANCH_PY[c]).join('→'), ['liureng', 'sanshiunited']],
	[/^三传([子丑寅卯辰巳午未申酉戌亥](?:→[子丑寅卯辰巳午未申酉戌亥])+)尽入四课上神$/, (m)=>`Three Transmissions ${m[1].split('→').map((c)=>BRANCH_PY[c]).join('→')} all among the Four Lessons' upper spirits`, ['liureng', 'sanshiunited']],
	// 太乙:主客将与始击的内外宫击、提挟、对;阴阳遁局数;繁体写法的标签按简体再查
	[/^(始击|客大将|客参将|主大将|主参将)(内|外)宫击$/, (m, tr)=>both(tr(m[1]), '', (a)=>`${m[1] === '始击' ? a : `${a} Ji`} (${m[2] === '内' ? 'Inner' : 'Outer'} Palace)`), ['taiyi']],
	[/^(始击|太乙|客大将|客参将|主大将|主参将)与(始击|太乙|客大将|客参将|主大将|主参将)提(始击|太乙|客大将|客参将|主大将|主参将)$/, (m, tr)=>{ const a = tr(m[1]); const b = tr(m[2]); const c = tr(m[3]); return ok(a) && ok(b) && ok(c) ? `${a} and ${b} flank ${c}` : undefined; }, ['taiyi']],
	[/^(始击|客大将|客参将|主大将|主参将)对$/, (m, tr)=>both(tr(m[1]), '', (a)=>`${a} opposite`), ['taiyi']],
	[/^(阴|阳)遁(.+)局$/, (m)=>{ const n = cnNum(m[2]); return n === undefined ? undefined : `${m[1] === '阴' ? 'Yin' : 'Yang'} Dun Ju ${n}`; }, ['taiyi']],
	[/^六合([子丑寅卯辰巳午未申酉戌亥])$/, (m)=>`Liu He ${BRANCH_PY[m[1]]}`, ['taiyi']],
	[/^[\s\S]*[擊內將參驚傷開沒廢陰陽筭與東際會國師帥單宮對於][\s\S]*$/, (m, tr)=>{ const t = Array.from(m[0]).map((c)=>TAIYI_T2S[c] || c).join(''); return t === m[0] ? undefined : tr(t); }, ['taiyi']],
	// 塔罗:正 / 逆位计数、数字牌 × 张数
	[/^(正位|逆位)(\d+)$/, (m)=>`${m[1] === '正位' ? 'Upright' : 'Reversed'} ${m[2]}`, ['tarot']],
	[/^([一二三四五六七八九十])×(\d+)$/, (m)=>`${TAROT_RANK[m[1]]} ×${m[2]}`, ['tarot']],
	// 易卜:五行旺相休囚死、数 → 卦、干支 = 数
	[/^([木火土金水])(旺|相|休|囚|死)$/, (m)=>`${ELEM5_EN[m[1]]} ${WXQ_EN[m[2]]}`, ['cnyibu']],
	[/^(\d+)→([乾坎艮震巽离坤兑])$/, (m)=>`${m[1]} → ${GUA8_PY[m[2]]}`, ['cnyibu']],
	[/^([甲乙丙丁戊己庚辛壬癸])([子丑寅卯辰巳午未申酉戌亥])=(\d+)$/, (m)=>`${STEM_PY[m[1]]} ${BRANCH_PY[m[2]]} = ${m[3]}`, ['cnyibu']],
	// 塔罗:阴阳极性一行(数值与判语分在相邻节点,整行对照);单座制约某座
	[/^极性：阳\(火风\) (\d+) · 阴\(水土\) (\d+) →\s*(.*)$/, (m, tr)=>{ const v = m[3].trim(); const t = v ? tr(v) : ''; return ok(t) ? `Polarity: yang (Fire/Air) ${m[1]} · yin (Water/Earth) ${m[2]} →${t ? ` ${t}` : ''}` : undefined; }, ['tarot']],
	[/^单座制约(.+?)座?$/, (m)=>(HAS_OWN.call(SIGN, m[1]) ? `single-sign constraint: ${SIGN[m[1]]}` : undefined), ['tarot']],
	// 辅盘:木星照耀星数(拆开的一段)
	[/^照耀(\d+)星$/, (m)=>`shines on ${m[1]} planet${m[1] === '1' ? '' : 's'}`, ['auxchart']],
	// 印占:三对法寿数投票、Indu / Varṇada 补充上升的算式、同掌角宫与三分宫
	[/^(?:(\d+(?:\.\d+)?) 年)?（长(\d+)\/中(\d+)\/短(\d+)）$/, (m)=>`${m[1] ? `${m[1]} yrs ` : ''}(long ${m[2]} / medium ${m[3]} / short ${m[4]})`, ['indiachart']],
	[/^Kala和 (\d+) · 第(\d+)座$/, (m)=>`Kala sum ${m[1]} · sign ${m[2]}`, ['indiachart']],
	[/^A(\d+)\/B(\d+) · N(\d+)(?: · V法:(.+))?$/, (m, tr)=>{ const v = m[4] ? (/[\u4e00-\u9fff]/.test(m[4]) ? tr(m[4]) : m[4]) : ''; return ok(v) ? `A${m[1]}/B${m[2]} · N${m[3]}${v ? ` · V method: ${v}` : ''}` : undefined; }, ['indiachart']],
	[/^(.+?)同时掌管角宫\/三分宫：(.+)$/, (m, tr)=>{ const a = tr(m[1]); const b = m[2].replace(/第(\d+)宫/g, 'H$1').replace(/、/g, ', '); return ok(a) && !/[\u4e00-\u9fff]/.test(b) ? `${a} rules both an angle and a trine: ${b}` : undefined; }, ['indiachart']],
	// 日子评分:「N分」是得分,挂 rizscore 分区,与时分秒的「分」区分开
	[/^(\d+(?:\.\d+)?)分$/, (m)=>`${m[1]} pts`, ['rizscore']],
	// 八字杂格:条目尾缀「｜破」
	[/^(.+)｜破$/, (m, tr)=>both(tr(m[1]), '', (a)=>`${a} | Broken`), ['bazi']],
];

// 页面分区对照(分区名见 utils/scriptMode.js i18nScopeOf;区内先查这里)。各技法页的分区对照是生成物 en/scoped.json,
// 这里只放页面之外的固定区域
export const SCOPED = {
	// 星盘释义浮窗整行对照(只在浮窗渲染时按这个分区查)
	astromeaning: ASTRO_MEANING_LINES,
	// 导航分组名
	nav: {
		'命': 'Destiny',
		'卜': 'Divination',
	},
	// 月亮出界的去 / 回(远离赤道出界中 / 往回走)
	// 天文地占:十六图用通行拉丁名(与帮助手册一致);别名 群众 / 红色 / 失去 是传本五则里的称呼
	geomancy: {
		道路: 'Via', 民众: 'Populus', 群众: 'Populus', 大吉: 'Fortuna Maior', 小吉: 'Fortuna Minor',
		获得: 'Acquisitio', 损失: 'Amissio', 失去: 'Amissio', 喜悦: 'Laetitia', 忧伤: 'Tristitia',
		赤子: 'Puer', 少女: 'Puella', 会合: 'Coniunctio', 牢狱: 'Carcer', 白: 'Albus', 赤红: 'Rubeus', 红色: 'Rubeus',
		龙首: 'Caput Draconis', 龙头: 'Caput Draconis', 龙尾: 'Cauda Draconis',
		'一 龙尾': '1. Cauda Draconis', '二 红色': '2. Rubeus', '三 失去': '3. Amissio', '四 群众': '4. Populus', '五 盘式': '5. Chart Pattern',
	},
	// 七政四余星盘轮:土子 = 土星 + 子位(同轮其余「土丑 / 木寅 …」已在批次里;「土子」单独是印占的 Gulika,只在印度盘分区)
	guolao: { 土子: 'Saturn Zi' },
	// 东亚页九星气学:本命星是九星的「本命星」,不是占星的本命行星
	mingother: { 本命星: 'Natal Star', 月命星: 'Monthly Star' },
	// 择日方案:方案名
	zeri: { 方案名: 'Scheme Name' },
	// 典籍阅读状态栏
	dianji: { 本书断语: 'Judgments in This Book' },
	// 主限法「向运」顺推 / 逆推勾选
	pdmotion: { 顺: 'Direct', 逆: 'Converse' },
	// 占星地图点位面板:行星 × 轴线释义的拼句片段(interpretations.zh getInterpSegs)
	acginterp: { 在此地的: "At this location's", '上,': ':', ';主题关乎': '; themes:' },
	oob: {
		'远行': 'outbound',
		'回归': 'returning',
	},
	// 占星地图的月孛算法:平 / 真 = 平均 / 真实
	lilith: {
		'平': 'Mean',
		'真': 'True',
		'插值': 'Interpolated',
		'星体': 'Body',
	},
	// 卜卦盘判断的页签:完成 = 成局(perfection),时空 = 应期与方位
	horary: {
		'完成': 'Perfection',
		'时空': 'Time & Place',
	},
	// 相位写法(年龄点 / 分配法的事件与伙伴点):这里的「三分」是 120° 三分相,不是庙旺表里的三分性
	aspect: {
		'合': 'Conjunction',
		'本体': 'Body',
		'六合': 'Sextile',
		'四分': 'Square',
		'三分': 'Trine',
		'冲': 'Opposition',
		'对冲': 'Opposition',
		'左': 'sinister',
		'右': 'dexter',
	},
};
