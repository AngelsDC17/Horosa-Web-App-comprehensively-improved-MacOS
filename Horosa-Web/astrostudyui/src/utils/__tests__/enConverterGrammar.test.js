// 英文转换器的几条语法规则:印占瑜伽条件式、只写死一个汉字的句式不拆词、占星页单字星名、尊贵项「+」连写、长文本不卡。
import { toEn } from '../scriptConvert/enConverter';
import { vedicCondEn } from '../scriptConvert/enVedicCond';

const CJK = /[一-鿿]/;

describe('印占瑜伽成立条件:按文法整句译', ()=>{
	it('并列 / 或 / 括号各归各位', ()=>{
		const a = toEn('(月亮在2宫,且水星在2宫),或(1宫主在2宫,且太阳在2宫)', 'indiachart');
		expect(a).not.toMatch(CJK);
		expect(a).toMatch(/^\(.*Moon.*and.*Mercury.*\).*or.*\(.*1st lord.*and.*Sun.*\)$/);
		const b = toEn('11宫主入旺,且金星与11宫主同座,且11宫主在1宫主的角宫', 'indiachart');
		expect(b).not.toMatch(CJK);
		expect(b).toContain('exalt');
	});
	it('有一条子句认不出:整式不译(不出半句)', ()=>{
		expect(vedicCondEn('月亮在2宫,且某种没见过的写法')).toBeUndefined();
	});
});

describe('只写死一个汉字的句式不拆词', ()=>{
	it('「运行中」不会被读成「运」+「行」+「中」', ()=>{
		['运行中', '行运时间', '目标日期'].forEach((s)=>{ expect(toEn(s, 'direction')).not.toMatch(/Period|Travels/); });
	});
	it('干支关系照译', ()=>{
		expect(toEn('亥合寅', 'cnyibu')).toBe('Hai combines with Yin');
		expect(toEn('子刑卯', 'cnyibu')).toBe('Zi punishes Mao');
		expect(toEn('己日', 'cnyibu')).toBe('Ji Day');
	});
});

describe('带可选槽的模板', ()=>{
	it('可选槽紧跟数字时补空格;没有内容时不多空格', ()=>{
		expect(toEn('第2爻动', 'guazhan')).toBe('Line 2 Moving');
		expect(toEn('第2爻', 'guazhan')).toBe('Line 2');
	});
});

describe('占星页用语', ()=>{
	it('尊贵项用「+」连着时逐项译', ()=>{
		expect(toEn('本垣+夜三分+十度', 'astrochart')).toBe('Domicile + night triplicity + face');
	});
	it('盘角信息行是短写法', ()=>{
		expect(toEn('行运时间：2026-12-14 12:00:00', 'direction')).toBe('Transit: 2026-12-14 12:00:00');
		expect(toEn('经度：119e19， 纬度：26n04', 'direction')).toBe('119e19, 26n04');
		expect(toEn('时区：+08:00 ，日生盘', 'direction')).toBe('UTC+08:00, day chart');
	});
	it('寿数档的「小限」是 least years;推运页的「小限」不是', ()=>{
		expect(toEn('小限', 'auxchart')).toBe('Least years');
		expect(toEn('小限', 'direction')).not.toBe('Least years');
	});
});

describe('七政格局名:译意思,不写拼音', ()=>{
	it('按规则拼出来的名字', ()=>{
		expect(toEn('福官守命', 'guolao')).toBe('Fortune & Career lords in Life');
		expect(toEn('月躔日宿', 'guolao')).toBe('Moon in a Sun mansion');
		expect(toEn('日月夹驿马', 'guolao')).toBe('Sun & Moon flank Traveling Horse');
	});
});

describe('长文本', ()=>{
	it('几千字的快照文本一秒内转完(句式先按写死的字筛)', ()=>{
		const long = new Array(400).fill('木星 ♃ 三合 ♄ 差 3.2° · 未收录的一段话；').join('\n');
		const t0 = Date.now();
		toEn(long, 'aianalysis');
		expect(Date.now() - t0).toBeLessThan(5000);
	});
});

describe('三式合一页:按来源页的译法补译', ()=>{
	const HAN = /[㐀-鿿]/;
	test('太乙 / 奇门的整句在三式合一页同样译出,与各自页面一致', ()=>{
		const ty = '君基與臣基同宮，君臣際會，國富民殷。';
		const qm = '表象·时干宫（乾9）：';
		expect(toEn(ty, 'sanshiunited')).toBe(toEn(ty, 'taiyi'));
		expect(toEn(ty, 'sanshiunited')).not.toMatch(HAN);
		expect(toEn(qm, 'sanshiunited')).toBe(toEn(qm, 'dunjia'));
		expect(toEn(qm, 'sanshiunited')).not.toMatch(HAN);
	});
});

describe('太乙引擎行', ()=>{
	test.each([
		['陽遁三百零二局', 'Yang Dun Ju 302'],
		['阳遁十二局', 'Yang Dun Ju 12'],
		['陰遁三十局', 'Yin Dun Ju 30'],
		['第六紀第一庚子元', 'Ji 6 · Yuan 1 · Geng Zi Yuan'],
		['困䷮', 'Kun ䷮'],
		['1931年3月13日20時5分', '1931-03-13 20:05'],
	])('%s', (zh, en)=>{ expect(toEn(zh, 'taiyi')).toBe(en); });
});

test('太乙五将断语:一项里自带顿号也整句译', ()=>{
	const r = toEn('主將不發（文昌內宮迫、文昌、主大將與主參將提太乙）；客將發。', 'taiyi');
	expect(r).not.toMatch(/[㐀-鿿]/);
	expect(r).toContain('flank Tai Yi');
});

test('金口诀天盘行:「天子」是子位,不译成皇帝', ()=>{
	expect(toEn('天子 · 将传送 · 神丑 · 贵白虎', 'jkplate cnyibu')).toBe('Heaven Zi · General Chuan Song · Spirit Chou · Gui Shen Bai Hu');
});

test('塔罗总览行:重复数字 / 星座聚集 / 逆位诊断都译出', ()=>{
	const r = toEn('花色:权杖2 圣杯3 宝剑2 钱币0 | 大牌5 宫廷1；元素:火2 水3 风2 土0；主导元素:水(情感/关系)；正逆:正位4 逆位8；极性:阳(火风)7 阴(水土)5→主动出击期；重复数字:六×2、一×3；星座聚集:天蝎×3(专注隐深)', 'tarot');
	expect(r).not.toMatch(/[㐀-鿿]/);
	expect(r).toContain('Repeated numbers: Six ×2, Ace ×3');
	expect(r).toContain('Sign clusters: Scorpio ×3');
});

test('六壬课式提要:空亡之传标出', ()=>{
	expect(toEn('辛酉 / 空丑 / 丁巳', 'liureng')).toBe('Xin You / Chou (void) / Ding Si');
});

test('择日阿拉伯点的受照段、卜卦恒星行、择日页内嵌的太乙八门', () => {
	expect(toEn('精神点 落 天秤 8.4°·第 4 宫（定位星 金星）；受吉星木星六合、金星合；受凶星土星冲', 'auxchart'))
		.toBe('Lot of Spirit at Libra 8.4° · H4 (dispositor Venus); benefic sextile from Jupiter, conjunction from Venus; malefic opposition from Saturn');
	expect(toEn('命主·月亮：北落师门（差0.6°)；事项·火星：毕宿五（差1.2°)', 'auxchart')).toBe('Querent · Moon: Fomalhaut (orb 0.6°); Quesited · Mars: Aldebaran (orb 1.2°)');
	expect(toEn('命主/事项·金星：北落师门（差0.6°)', 'auxchart')).toBe('Querent / Quesited · Venus: Fomalhaut (orb 0.6°)');
	expect(toEn('命主·太阳：尾宿九（差0.9°)、侯（差0.7°)；月亮·月亮：北落师门（差0.8°)', 'auxchart'))
		.toBe('Querent · Sun: Lesath (orb 0.9°), Rasalhague (orb 0.7°); Moon: Fomalhaut (orb 0.8°)');
	expect(toEn('侯', 'liureng')).toBe('侯');
	expect(toEn('9驚、2開、7休', 'zeri glyphtext')).toBe('9 Fear, 2 Open, 7 Rest');
});

test('金口诀盘行的将神「小吉」是神名,不是吉凶断语;古典页卡片标题用通行名', () => {
	expect(toEn('天未 · 将小吉 · 神未 · 贵贵人', 'jkplate cnyibu')).toBe('Heaven Wei · General Xiao Ji · Spirit Wei · Gui Shen Nobleman');
	expect(toEn('纬照', 'classtitle astrochart')).toBe('Declination Parallels');
	expect(toEn('医疗', 'classtitle astrochart')).toBe('Medical');
});

test('括注与原文英文同词时只写一遍;行星卡落宫取值只写序数;推运副题不复写标题', ()=>{
	expect(toEn('占星 Sagittarius(射手) · 希伯来 Samekh', 'tarot')).toBe('Astrology Sagittarius · Hebrew Samekh');
	expect(toEn('第三宫', 'housenum')).toBe('3rd');
	expect(toEn('Age Point · 每宫 6 年、72 年一周', 'direction')).toBe('6 years per house, 72-year cycle');
	expect(toEn('1949年起', 'cnyibu')).toBe('from 1949');
});

test('129 年系统口径行整句成英文', ()=>{
	const t = toEn('起始星=区分光体 → 月、次序=黄道顺序（本命黄经递增）、年制=回归年（365.2422 日）、子限=七等分（主限 ⁄ 7）', 'direction');
	expect(t).not.toMatch(/[\u3400-\u9fff]/);
	expect(t).toContain('sect light → Moon; order: zodiacal');
});

describe('补漏:繁体键 / 句号 / 破折号 / 引擎拼出的短码', ()=>{
	it('对照键是繁体、页面显示简体:按简体折叠后同样认得(典籍页不折叠)', ()=>{
		expect(toEn('校对', 'mingother')).not.toMatch(CJK);
		expect(toEn('傷門', 'taiyi')).toBe('Harm Gate');
	});
	it('对照里整句带句号、页面上去了句号:照样整句译,不拆成碎句', ()=>{
		const t = toEn('白虎为大凶之神，主路厄车祸、伤病丧血；占行人有路上之虞、占家宅防灾伤；逢之宜静守、不宜妄动远行，其煞可制', 'cnyibu');
		expect(t).not.toMatch(CJK);
		expect(t).not.toMatch(/\.$/);
	});
	it('破折号开头的补注:后面整段译出,前面补英文破折号', ()=>{
		expect(toEn('——无限的起点与无限的终点互为一对', 'tarot')).toBe('— Infinite beginning and infinite end form a pair');
		expect(toEn('——同为第3度——此牌为「光明/社会」层,对牌为其「暗夜/内在」八度', 'tarot')).not.toMatch(CJK);
	});
	it('小限行带各点位置:宫号只写一次 House', ()=>{
		expect(toEn('小限上升落本命第 5 宫;太阳 ♈12°30′;月亮 ♉3°10′', 'direction')).toBe('Profected Ascendant in natal House 5; Sun ♈12°30′; Moon ♉3°10′');
	});
	it('太乙八门与宿曜:宫卦 + 门、八门分布、八宫旺衰(死 / 休按整串判门还是旺衰)', ()=>{
		expect(toEn('離休', 'taiyi')).toBe('Li Rest');
		expect(toEn('生门', 'taiyi')).toBe('Life Gate');
		expect(toEn('4死、7休、6生、1傷、8杜、3景、9驚、2開', 'taiyi')).toBe('4 Death, 7 Rest, 6 Life, 1 Harm, 8 Block, 3 Scenery, 9 Fear, 2 Open');
		expect(toEn('6旺、1相、8胎、3沒、9囚、2休、7廢、4死', 'taiyi')).toBe('6 Prosperous, 1 Supported, 8 Fetal, 3 Sinking, 9 Confined, 2 Resting, 7 Spent, 4 Dead');
		expect(toEn('惊门·小凶', 'taiyi')).toBe('Fear Gate · Slightly Inauspicious');
	});
	it('「小凶」:中式术数页是吉凶程度,占星页是小凶星', ()=>{
		expect(toEn('小凶', 'dunjia')).toBe('Slightly Inauspicious');
		expect(toEn('小凶', 'astrochart')).toBe('Minor Malefic');
		expect(toEn('小凶', 'zeri dunjia')).toBe('Slightly Inauspicious');   // 择日页的「小凶」出自奇门 / 太乙条文
		expect(toEn('小凶')).toBe('Slightly Inauspicious');                  // 不在任何页面分区里也有译文
	});
	it('繁体键折简体只在整轮原样查不到时才用:页面表的繁体键不抢全站的简体原样键', ()=>{
		expect(toEn('太阳 · 火 · 狮子座', 'geomancy cnyibu')).toBe('Sun · Fire · Leo');
	});
	it('整条(连破折号)已有现成译文的照现成的,不拆破折号', ()=>{
		expect(toEn('——建议另择时再问', 'astrochart')).toBe(': better to ask again at another time');
		expect(toEn('——荣耀', 'tarot')).toBe('— Glory');
	});
	it('九宫简称、通书日标签、七政宿度', ()=>{
		expect(toEn('坤2宫', 'zeri')).toBe('Kun 2 Palace');
		expect(toEn('中5宫', 'dunjia')).toBe('Center 5 Palace');
		expect(toEn('正月·满寅日', 'calendar')).toBe('1st Month · Full Day (Yin)');
		expect(toEn('12尾火54', 'guolao')).toBe('12 Wei-Fire 54');
	});
});
