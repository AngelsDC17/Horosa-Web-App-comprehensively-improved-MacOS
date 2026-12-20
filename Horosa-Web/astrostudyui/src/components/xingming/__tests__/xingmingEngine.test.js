// 姓名学引擎:原书实例黄金测试 + 五格算法 / 数理 / 三才的逐条核对。
import {
	analyzeName, computeWuge, splitFullName, charInfo, judgeNumber, searchStrokeCombos, charsWithStrokes, kangxiStrokes, strokeBreakdown,
} from '../core/xingmingEngine';
import { judgeSancai, TIAN_REN, REN_DI, WX_ORDER } from '../data/sancai';
import { reduceNumber, wuxingOfNumber } from '../data/shuli81';

const values = (r)=>({ tian: r.ge.tian.value, ren: r.ge.ren.value, di: r.ge.di.value, wai: r.ge.wai.value, zong: r.ge.zong.value });

describe('原书实例(五格数值逐格与原书一致)', ()=>{
	test('荒木貞夫:《最新姓名学》第 53 页 —— 天 16 人 13 地 13 外 16 总 29', ()=>{
		const r = analyzeName({ surname: '荒木', given: '貞夫' });
		expect(r.surnameChars.map((c)=>c.strokes)).toEqual([12, 4]);
		expect(r.givenChars.map((c)=>c.strokes)).toEqual([9, 4]);
		expect(values(r)).toEqual({ tian: 16, ren: 13, di: 13, wai: 16, zong: 29 });
	});
	test('九條武子:《大奥義》地之卷第 65 页 —— 天 20 人 19 地 11 外 12 总 31(九按数值 9 画)', ()=>{
		const r = analyzeName({ surname: '九條', given: '武子' });
		expect(values(r)).toEqual({ tian: 20, ren: 19, di: 11, wai: 12, zong: 31 });
		// 原书说人格 19 是短命数、天人地为「海河幹」
		expect(r.ge.ren.flags).toContain('shortLife');
		expect([r.ge.tian.shenhao, r.ge.ren.shenhao, r.ge.di.shenhao]).toEqual(['海', '河', '幹']);
	});
	test('濱口雄幸:《大奥義》地之卷第 71 页 —— 天 21 人 15 地 20 外 26 总 41;三才落「天克人」与「木土水」', ()=>{
		const r = analyzeName({ surname: '濱口', given: '雄幸' });
		expect(values(r)).toEqual({ tian: 21, ren: 15, di: 20, wai: 26, zong: 41 });
		expect(r.sancai.upper.key).toBe('tianKeRen');
		expect(r.sancai.whole.map((w)=>w.key)).toEqual(['isolated']);
		expect(r.sancai.whole[0].note).toBeTruthy();   // 木土水 是原书点名的最危配置之一
	});
	test('原敬(单姓单名):《最新姓名学》第 71 页 —— 天 11 人 23 地 14;外格 2、总格不加假数(第 43 页)', ()=>{
		const r = analyzeName({ surname: '原', given: '敬' });
		expect(values(r)).toEqual({ tian: 11, ren: 23, di: 14, wai: 2, zong: 23 });
		expect(r.summary.singleSingle).toBe(true);
	});
	test('简体输入换成繁体再数:滨口雄幸 = 濱口雄幸、九条武子 = 九條武子', ()=>{
		expect(values(analyzeName({ surname: '滨口', given: '雄幸' }))).toEqual({ tian: 21, ren: 15, di: 20, wai: 26, zong: 41 });
		expect(values(analyzeName({ surname: '九条', given: '武子' }))).toEqual({ tian: 20, ren: 19, di: 11, wai: 12, zong: 31 });
	});
});

describe('五格算法(第 42–43 页)', ()=>{
	test('单姓复名:天 = 姓 + 1,外 = 末字 + 1', ()=>{
		expect(computeWuge([11], [6, 10])).toEqual({ tian: 12, ren: 17, di: 16, wai: 11, zong: 27, tianJia: true, diJia: false });
	});
	test('复姓单名:地 = 名 + 1,外 = 姓首字 + 1', ()=>{
		expect(computeWuge([15, 12], [8])).toEqual({ tian: 27, ren: 20, di: 9, wai: 16, zong: 35, tianJia: false, diJia: true });
	});
	test('任意长度都满足 外格 = 总格 − 人格(无假数时)', ()=>{
		const w = computeWuge([5, 7], [3, 9, 11]);
		expect(w.wai).toBe(w.zong - w.ren);
	});
	test('笔画缺失或非正数时不出五格', ()=>{
		expect(computeWuge([], [3])).toBeNull();
		expect(computeWuge([3], [0])).toBeNull();
	});
});

describe('数理与五行', ()=>{
	test('八十一以上除去八十(第 223 页);81 自身不折', ()=>{
		expect(reduceNumber(81)).toBe(81);
		expect(reduceNumber(82)).toBe(2);
		expect(reduceNumber(161)).toBe(1);
		expect(reduceNumber(0)).toBeNull();
	});
	test('数的五行按个位:一二木 三四火 五六土 七八金 九十水', ()=>{
		expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n)=>wuxingOfNumber(n).wx).join('')).toBe('木木火火土土金金水水');
		expect(wuxingOfNumber(23).yin).toBe(false);
		expect(wuxingOfNumber(24).yin).toBe(true);
	});
	test('头领运 21 / 23 / 33 / 39:男性吉,女性大凶(第 45 页)', ()=>{
		[21, 23, 33, 39].forEach((n)=>{
			expect(judgeNumber(n, 'male').grade).toBe('ji');
			expect(judgeNumber(n, 'female').grade).toBe('daxiong');
		});
	});
	test('天格不论吉凶,只判其余四格', ()=>{
		const r = analyzeName({ surname: '荒木', given: '貞夫' });
		expect(r.ge.tian.judged).toBe(false);
		expect(['ren', 'di', 'wai', 'zong'].every((k)=>r.ge[k].judged)).toBe(true);
	});
});

describe('三才配置(《大奥義》人之卷第 142–155 页)', ()=>{
	test('125 种组合都给出上下两条,且条目都在表里', ()=>{
		WX_ORDER.forEach((t)=>WX_ORDER.forEach((r)=>WX_ORDER.forEach((d)=>{
			const j = judgeSancai(t, r, d);
			expect(TIAN_REN[j.upper.key]).toBeTruthy();
			expect(REN_DI[j.lower.key]).toBeTruthy();
		})));
	});
	test('原书点名的各条:天水人木 = 天生人且成功率最高;人木地土 = 人克地而完全安定;人木地金 = 地克人', ()=>{
		expect(judgeSancai('水', '木', '火').upper).toMatchObject({ key: 'tianShengRen', note: '成功率最高' });
		expect(judgeSancai('水', '木', '土').lower.key).toBe('renKeDi');
		expect(judgeSancai('水', '木', '土').lower.note).toMatch('完全的安定');
		expect(judgeSancai('水', '木', '金').lower.grade).toBe('daxiong');
	});
	test('三格同性 / 天地同性 / 天地相克的整体条目', ()=>{
		expect(judgeSancai('木', '木', '木').whole[0].key).toBe('allSame');
		expect(judgeSancai('金', '木', '金').whole[0].key).toBe('tianDiSame');
		expect(judgeSancai('木', '火', '木').whole).toEqual([]);   // 天地同性而人格上下皆相生:无妨
		const tossed = judgeSancai('土', '木', '水').whole[0];   // 原书例:天土人木地水
		expect(tossed.key).toBe('tossed');
		expect(tossed.byRen).toMatch('薄弱');
	});
	test('地生人而天地成水火:附带「多少动摇」', ()=>{
		expect(judgeSancai('火', '木', '水').caveats.map((c)=>c.mark)).toEqual(['ロ']);
	});
});

describe('笔画口径(第 46 页)与简繁', ()=>{
	test('偏旁按本字:氵4 艹6 忄4 犭4 月(肉)6 辶7 扌4 王(玉)5 礻5 衤6 左阝8 右阝7', ()=>{
		const cases = { 江: 7, 花: 10, 情: 12, 猛: 12, 肚: 9, 近: 11, 拉: 9, 玲: 10, 福: 14, 被: 11, 陳: 16, 郭: 15 };
		Object.entries(cases).forEach(([c, n])=>expect([c, kangxiStrokes(c)]).toEqual([c, n]));
	});
	test('数字一至十按数值', ()=>{
		expect(Array.from('一二三四五六七八九十').map(kangxiStrokes)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
	});
	test('作为单字的部首照实际笔画:王 4、月 4、水 4', ()=>{
		expect([kangxiStrokes('王'), kangxiStrokes('月'), kangxiStrokes('水')]).toEqual([4, 4, 4]);
	});
	test('姓氏位置按《百家姓》:叶 → 葉 15、后 → 后 6、余 → 余 7;名字位置按界面繁体同一套', ()=>{
		expect(charInfo('叶', 'surname')).toMatchObject({ trad: '葉', strokes: 15, ambiguous: true });
		expect(charInfo('后', 'surname')).toMatchObject({ trad: '后', strokes: 6 });
		expect(charInfo('余', 'surname')).toMatchObject({ trad: '余', strokes: 7 });
		expect(charInfo('后', 'given').trad).toBe('後');
		expect(charInfo('钟', 'surname').trad).toBe('鍾');
	});
	test('手选繁体与手填笔画:手填优先', ()=>{
		expect(charInfo('后', 'given', { trad: '后' }).strokes).toBe(6);
		expect(charInfo('后', 'given', { trad: '后', override: 9 })).toMatchObject({ strokes: 9, source: 'manual' });
		expect(charInfo('后', 'given', { trad: '不在候选里' }).trad).toBe('後');
	});
	test('拆姓名:《百家姓》复姓认繁简两种写法', ()=>{
		expect(splitFullName('欧阳修')).toEqual({ surname: '欧阳', given: '修' });
		expect(splitFullName('歐陽修')).toEqual({ surname: '歐陽', given: '修' });
		expect(splitFullName('司马光')).toEqual({ surname: '司马', given: '光' });
		expect(splitFullName('张 伟')).toEqual({ surname: '张', given: '伟' });
		expect(splitFullName('欧阳')).toEqual({ surname: '欧', given: '阳' });   // 两字时不当复姓(否则没有名)
	});
	test('非汉字与查不到笔画的字给出原因,不硬算', ()=>{
		expect(analyzeName({ surname: '', given: '伟' })).toMatchObject({ ok: false, reason: 'noSurname' });
		expect(analyzeName({ surname: 'Smith', given: '伟' })).toMatchObject({ ok: false, reason: 'noSurname' });
	});
});

describe('选名', ()=>{
	test('找出的组合四格全吉', ()=>{
		const list = searchStrokeCombos([11], { givenLen: 2, maxStroke: 20 });
		expect(list.length).toBeGreaterThan(0);
		list.forEach((c)=>{
			['ren', 'di', 'wai', 'zong'].forEach((k)=>expect(judgeNumber(c.wuge[k]).grade).toBe('ji'));
		});
	});
	test('三才不落凶的筛选是原集合的子集', ()=>{
		const all = searchStrokeCombos([7], { givenLen: 2, maxStroke: 18 });
		const strict = searchStrokeCombos([7], { givenLen: 2, maxStroke: 18, sancai: 'noXiong' });
		expect(strict.length).toBeLessThanOrEqual(all.length);
		strict.forEach((c)=>expect(c.sancaiOk).toBe(true));
	});
	test('女性不出 21 / 23 / 33 / 39', ()=>{
		searchStrokeCombos([10], { givenLen: 2, maxStroke: 20, gender: 'female' }).forEach((c)=>{
			['ren', 'di', 'wai', 'zong'].forEach((k)=>expect([21, 23, 33, 39]).not.toContain(reduceNumber(c.wuge[k])));
		});
	});
	test('按笔画列常用字:每个字的笔画都对得上', ()=>{
		const list = charsWithStrokes(10);
		expect(list.length).toBeGreaterThan(50);
		list.slice(0, 30).forEach((c)=>expect(charInfo(c, 'given').strokes).toBe(10));
		expect(charsWithStrokes(4, '王木文水王')).toEqual(['王', '木', '文', '水']);
	});
});

describe('审查回归', ()=>{
	test('一字记了几种归部的,按康熙字典里的位置取:萬 = 艸 6 + 9、卿 = 卩 2 + 10、巡 = 巛 3 + 4', ()=>{
		expect(kangxiStrokes('萬')).toBe(15);
		expect(strokeBreakdown('萬')).toMatchObject({ radical: '艸', radicalStrokes: 6, rest: 9 });
		expect(kangxiStrokes('卿')).toBe(12);
		expect(strokeBreakdown('卿')).toMatchObject({ radical: '卩', rest: 10 });
		expect(kangxiStrokes('巡')).toBe(7);
		// 万姓按《百家姓》取萬
		const r = analyzeName({ surname: '万', given: '里' });
		expect(r.surnameChars[0]).toMatchObject({ trad: '萬', strokes: 15 });
	});
	test('复姓按《百家姓》原文字形数笔画:澹台 → 澹臺、谷梁 → 穀梁、万俟的万不换萬;手选仍优先', ()=>{
		expect(analyzeName({ surname: '澹台', given: '灭明' }).surnameChars.map((c)=>c.trad)).toEqual(['澹', '臺']);
		expect(analyzeName({ surname: '谷梁', given: '赤' }).surnameChars.map((c)=>c.trad)).toEqual(['穀', '梁']);
		const mq = analyzeName({ surname: '万俟', given: '卨' });
		expect(mq.surnameChars[0]).toMatchObject({ trad: '万', strokes: 3 });
		expect(analyzeName({ surname: '澹台', given: '灭明', trad: { 's:台': '台' } }).surnameChars[1].trad).toBe('台');
		// 单字的台、谷不受影响
		expect(analyzeName({ surname: '台', given: '明' }).surnameChars[0].trad).toBe('台');
	});
	test('扩展区的字按一个字切(不切成半个代理对)', ()=>{
		expect(splitFullName('𫖯明华')).toEqual({ surname: '𫖯', given: '明华' });
		expect(splitFullName('赵孟𫖯')).toEqual({ surname: '赵', given: '孟𫖯' });
	});
	test('名字里有假名等汉字以外的字:整名不算;拉丁字母、数字当注记略过', ()=>{
		expect(analyzeName({ surname: '田中', given: 'さくら' })).toMatchObject({ ok: false, reason: 'foreign', foreign: ['さ', 'く', 'ら'] });
		expect(analyzeName({ surname: '佐', given: '々木希' })).toMatchObject({ ok: false, reason: 'foreign' });
		expect(analyzeName({ surname: '李', given: '小龙 Bruce' }).ok).toBe(true);
	});
});

