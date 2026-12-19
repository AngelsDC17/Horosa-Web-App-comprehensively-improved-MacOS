// 姓名学数据验收:笔画表(生成文件)自洽、八十一数理齐全且与原书明列清单一致、三才表结构完整。
import {
	UNIHAN_VERSION, STROKE_GROUPS, TRAD_OF, SURNAME_PICK, BJX_SINGLE, BJX_COMPOUND, GB_LEVEL1, RADICAL_CHARS, RADICAL_STROKES, RADICAL_GROUPS,
} from '../data/kangxiStrokes';
import { SHULI81, LISTED_JI, LISTED_XIONG, SHORT_LIFE, DESTRUCTION, LEADER_FEMALE_XIONG, SHULI_SOURCE } from '../data/shuli81';
import { TIAN_REN, REN_DI, WHOLE, TRIPLE_NOTES, WX_ORDER, SANCAI_SOURCE } from '../data/sancai';
import { kangxiStrokes, strokeBreakdown, charInfo } from '../core/xingmingEngine';

describe('笔画表', ()=>{
	test('Unihan 版本与收字量', ()=>{
		expect(UNIHAN_VERSION).toBe('18.0.0');
		const all = Object.values(STROKE_GROUPS).join('');
		expect(Array.from(all).length).toBe(16376);
		expect(new Set(Array.from(all)).size).toBe(16376);   // 一字只在一个笔画组
	});
	test('部首表:214 部,本字笔画与部首字自身的笔画一致', ()=>{
		expect(Array.from(RADICAL_CHARS).length).toBe(214);
		expect(RADICAL_STROKES.length).toBe(214);
		const radChars = Array.from(RADICAL_CHARS);
		const checked = radChars.filter((c)=>kangxiStrokes(c) !== null && !'一二八十'.includes(c));
		expect(checked.length).toBeGreaterThan(180);
		checked.forEach((c, i)=>{
			const b = strokeBreakdown(c);
			expect([c, b && b.rest]).toEqual([c, kangxiStrokes(c) - RADICAL_STROKES[radChars.indexOf(c)]]);
		});
	});
	test('部首分组与笔画组收的是同一批字;一级字里部首外笔画为负的只有「王」(Unihan 记作玉部 −1,单用的王本身 4 画)', ()=>{
		const byRad = Object.values(RADICAL_GROUPS).join('');
		expect(Array.from(byRad).length).toBe(16376);
		const negative = Array.from(GB_LEVEL1).filter((c)=>{
			const b = strokeBreakdown(c);
			expect(b).toBeTruthy();
			return b.kind === 'radical' && b.rest < 0;
		});
		expect(negative).toEqual(['王']);
		expect(strokeBreakdown('王')).toMatchObject({ radical: '玉', radicalStrokes: 5, rest: -1, total: 4 });
	});
	test('逐字算式:江 = 水 4 + 3;花 = 艸 6 + 4;郭 = 邑 7 + 8;七 按数值', ()=>{
		expect(strokeBreakdown('江')).toMatchObject({ radical: '水', radicalStrokes: 4, rest: 3, total: 7 });
		expect(strokeBreakdown('花')).toMatchObject({ radical: '艸', radicalStrokes: 6, rest: 4, total: 10 });
		expect(strokeBreakdown('郭')).toMatchObject({ radical: '邑', radicalStrokes: 7, rest: 8, total: 15 });
		expect(strokeBreakdown('七')).toEqual({ kind: 'numeral', total: 7 });
		expect(charInfo('张', 'surname').breakdown).toMatchObject({ radical: '弓', total: 11 });
	});
	test('简→繁候选都查得到笔画;姓氏缺省都在候选里', ()=>{
		Object.entries(TRAD_OF).forEach(([k, v])=>{
			Array.from(v).forEach((t)=>expect([k, t, kangxiStrokes(t) !== null]).toEqual([k, t, true]));
		});
		Object.entries(SURNAME_PICK).forEach(([k, v])=>{
			expect([k, Array.from(TRAD_OF[k] || k).includes(v)]).toEqual([k, true]);
		});
	});
	test('《百家姓》:单姓 444、复姓 63(繁体原文 + 简体写法),国标一级字 3755 且都查得到笔画', ()=>{
		expect(Array.from(BJX_SINGLE).length).toBe(444);
		expect(BJX_COMPOUND.length).toBe(63);
		BJX_COMPOUND.forEach(([t, s])=>{ expect(Array.from(t).length).toBe(2); expect(Array.from(s).length).toBe(2); });
		expect(Array.from(GB_LEVEL1).length).toBe(3755);
		expect(new Set(Array.from(GB_LEVEL1)).size).toBe(3755);
		Array.from(GB_LEVEL1).forEach((c)=>expect([c, charInfo(c, 'given').strokes !== null]).toEqual([c, true]));
	});
});

describe('八十一数理', ()=>{
	test('1–81 逐条齐全,等级只取三种,每条有我们的概括', ()=>{
		for(let n = 1; n <= 81; n += 1){
			const r = SHULI81[n];
			expect(r && r.n).toBe(n);
			expect(['ji', 'ban', 'xiong']).toContain(r.g);
			expect(r.s.length).toBeGreaterThan(4);
		}
	});
	test('第 44 页明列的吉数都判吉、凶数都判凶;短命数 / 破坏运在凶数里;头领运本身为吉', ()=>{
		LISTED_JI.forEach((n)=>expect([n, SHULI81[n].g]).toEqual([n, 'ji']));
		LISTED_XIONG.forEach((n)=>expect([n, SHULI81[n].g]).toEqual([n, 'xiong']));
		[...SHORT_LIFE, ...DESTRUCTION].forEach((n)=>expect(LISTED_XIONG).toContain(n));
		LEADER_FEMALE_XIONG.forEach((n)=>expect(SHULI81[n].g).toBe('ji'));
		expect(SHULI81[LISTED_JI[0]].listed).toBe(true);
		expect(SHULI81[7].listed).toBe(false);
	});
	test('出处页码齐全', ()=>{
		expect(SHULI_SOURCE).toMatchObject({ book: '最新姓名学', year: 1939, ndl: '1107089', listPages: '44–45', beyondPage: '223' });
	});
});

describe('三才表', ()=>{
	const pairKeys = (notes)=>Object.keys(notes || {});
	test('天人 / 人地各五条,带条目记号、页码、等级、概括', ()=>{
		[TIAN_REN, REN_DI].forEach((tbl)=>{
			expect(Object.keys(tbl).sort()).toEqual(Object.keys(tbl === TIAN_REN ? TIAN_REN : REN_DI).sort());
			expect(Object.keys(tbl).length).toBe(5);
			Object.values(tbl).forEach((e)=>{
				expect(e.mark).toMatch(/^[イロハニホヘトチリヌル]$/);
				expect(e.page).toMatch(/^\d{3}(–\d{3})?$/);
				expect(['ji', 'ping', 'xiong', 'daxiong']).toContain(e.grade);
				expect(e.text.length).toBeGreaterThan(6);
				pairKeys(e.notes).forEach((k)=>{
					expect(Array.from(k).length).toBe(2);
					Array.from(k).forEach((c)=>expect(WX_ORDER).toContain(c));
				});
			});
		});
	});
	test('整体条目与三字配置注', ()=>{
		expect(Object.keys(WHOLE).sort()).toEqual(['allSame', 'isolated', 'tianDiSame', 'tossed']);
		Object.keys(TRIPLE_NOTES).forEach((k)=>{
			expect(Array.from(k).length).toBe(3);
			Array.from(k).forEach((c)=>expect(WX_ORDER).toContain(c));
		});
		expect(SANCAI_SOURCE).toMatchObject({ ndl: '1104872', pages: '142–155' });
	});
});
