// 奇门用神分论 / 六壬参考卡的英文整行:各行由数据拼成(宫名 + 洛书号、干名、六害、六亲),逐节点对照对不上,靠句式整行译。
// 分区串照界面实际取到的写:奇门页 dunjia(盘外文字带 glyphtext)、三式合一 sanshiunited、择日内嵌奇门 zeri dunjia;
// 六壬参考卡固定按六壬页分区(择日页内嵌时卡片外包了一层六壬分区),这里同样只按 liureng 查。
import { toEn } from '../scriptConvert/enConverter';

const CJK = /[一-鿿]/;
const QM_SCOPES = ['dunjia glyphtext', 'sanshiunited', 'zeri dunjia'];

describe('奇门用神分论:整行英文', ()=>{
	it('用神落宫:八宫、中宫、不在盘中;别的写法不硬套「不在盘中」', ()=>{
		QM_SCOPES.forEach((sc)=>{
			expect(toEn('用神＝日干「丙」（阳·实质），落 离9宫；时干为平台（事之表象）。', sc)).toMatch(/^Useful God = Day Stem "Bing" .*in Li 9 Palace; the Hour Stem/);
			expect(toEn('用神＝日干「丙」（阳·实质），落 中5宫；时干为平台（事之表象）。', sc)).toContain('in Center 5 Palace');
		});
		// 择日页内嵌奇门走全站句式,「落 —」照原样写 in —;奇门页 / 三式合一按奇门句式写 not in chart
		['dunjia glyphtext', 'sanshiunited'].forEach((sc)=>{
			expect(toEn('用神＝日干「丙」（阳·实质），落 —；时干为平台（事之表象）。', sc)).toContain('not in chart');
		});
		expect(toEn('用神＝日干「丙」（阳·实质），落 离；时干为平台（事之表象）。', 'dunjia')).not.toContain('not in chart');
	});
	it('六亲行:有一干落中宫也整行译', ()=>{
		QM_SCOPES.forEach((sc)=>{
			const a = toEn('六亲：父母长辈(甲离9宫)　兄弟同辈(乙坎1宫)　自己(丙中5宫)　子女晚辈(丁未现)', sc);
			expect(a).not.toMatch(CJK);
			expect(a).toContain('Self (Bing, Center 5 Palace)');
			expect(a).toContain('Children & Juniors (Ding, not in chart)');
		});
	});
	it('事业「诸干」行与财富「干财」行', ()=>{
		QM_SCOPES.forEach((sc)=>{
			expect(toEn('大老板(丙乾6宫)　同事(庚未现)　下属(丁中5宫)', sc)).toBe('Big Boss (Bing, Qian 6 Palace) · Colleagues (Geng, not in chart) · Subordinates (Ding, Center 5 Palace)');
			const w = toEn('日干财庚(坎1宫·庚)　日干财辛(艮8宫)　生年财甲(未现)　生年财乙(中5宫·空亡/庚)', sc);
			expect(w).not.toMatch(CJK);
			expect(w).toContain('Day Stem Wealth Geng (Kan 1 Palace · Geng)');
			expect(w).toContain('Birth Year Wealth Jia (not in chart)');
			expect(w).toContain('Center 5 Palace · Kong Wang (Void)/Geng');
		});
	});
	it('有一项认不出:整行不动(不出半句英文)', ()=>{
		const s = '大老板(丙乾6宫)　同事(庚某处)';
		expect(toEn(s, 'dunjia')).toBe(s);
	});
	it('六害多项标签;单独一个「庚」照单字规矩不动', ()=>{
		expect(toEn('空亡/庚', 'dunjia')).toBe('Kong Wang (Void)/Geng');
		expect(toEn('击刑/庚/白虎', 'dunjia')).toBe('Ji Xing/Geng/Bai Hu');
		expect(toEn('庚', 'dunjia')).toBe('庚');
	});
	it('孤辰 / 寡宿六合化解整行', ()=>{
		QM_SCOPES.forEach((sc)=>{
			expect(toEn('孤辰（子）：于 坎·正北 用「丑（牛）」六合住', sc)).toBe('Lonely Star (Zi): At Kan · North, bind it with its Six Harmony partner "Chou (Ox)"');
		});
	});
	it('旺相休囚死卡的星名与盘上同名;「表象」与「实质」同为首字母大写', ()=>{
		QM_SCOPES.forEach((sc)=>{
			expect(toEn('星内', sc)).toBe('Tian Rui');
			expect(toEn('星禽', sc)).toBe('Tian Qin');
			expect(toEn('表象', sc)).toBe('Appearance');
		});
		// 别页的「星禽」(演禽一类)不受奇门页译名影响
		expect(toEn('星禽', 'astrochart')).not.toBe('Tian Qin');
	});
});

describe('六壬参考卡:拼串整句译', ()=>{
	const LR = 'liureng glyphtext';
	it('空亡真假卡头与逐支', ()=>{
		expect(toEn('旬空戌亥', LR)).toBe('Void branches: Xu, Hai');
		expect(toEn('戌土·真空', LR)).toBe('Xu Earth · True Void');
		expect(toEn('寅木·假空', LR)).toBe('Yin Wood · False Void');
	});
	it('落空之处:位名 + 支 + 空', ()=>{
		expect(toEn('干上神亥空', LR)).toBe('Spirit over Stem: Hai, Void');
		expect(toEn('初传戌空', LR)).toBe('Initial Transmission: Xu, Void');
		expect(toEn('行年上神亥空', LR)).toBe('Spirit over Moving Year: Hai, Void');
	});
	it('年命行十二支都按「Moving Year / Natal」', ()=>{
		'子丑寅卯辰巳午未申酉戌亥'.split('').forEach((z)=>{
			expect(toEn(`行年${z}`, LR)).toMatch(/^Moving Year [A-Z][a-z]+$/);
			expect(toEn(`本命${z}`, LR)).toMatch(/^Natal [A-Z][a-z]+$/);
		});
	});
	it('遁干标签与细目同写 Dun', ()=>{
		expect(toEn('遁癸', LR)).toBe('Dun Gui');
		expect(toEn('遁甲', LR)).toBe('Dun Jia');
		expect(toEn('遁丙·妻财', LR)).toMatch(/^Dun Bing/);
	});
});
