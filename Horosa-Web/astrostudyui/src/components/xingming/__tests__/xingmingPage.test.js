// 姓名页:两种来源的输入、逐字选择随命盘记录存(自己填不存)、比名候选、AI 快照与五个页签都渲染得出。
var mockSnaps = [];
jest.mock('../../../utils/moduleAiSnapshot', () => {
	const actual = jest.requireActual('../../../utils/moduleAiSnapshot');
	return { __esModule: true, ...actual, saveModuleAISnapshot: (m, t) => { mockSnaps.push([m, t]); } };
});
import { renderToStaticMarkup } from 'react-dom/server';
import XingMingMain from '../XingMingMain';
import { upsertLocalChart, getLocalChart } from '../../../utils/localcharts';
import { XINGMING_TABS, XINGMING_SECTIONS, xingmingInputFromRecord, buildXingmingSnapshotText, buildXingmingSnapshotLines, compareCandidates, normalizeXingmingRecord } from '../xingmingSnapshot';
import { analyzeName, GE_KEYS } from '../core/xingmingEngine';

const chartFields = (cid, name, gender)=>({ cid: { value: cid }, name: { value: name }, gender: { value: gender } });
const mk = (props)=>{
	const i = new XingMingMain({ fields: null, ...props });
	i.setState = (st, cb)=>{ i.state = { ...i.state, ...(typeof st === 'function' ? st(i.state) : st) }; if(cb){ cb(); } };
	return i;
};

describe('姓名页', ()=>{
	beforeEach(()=>{ window.localStorage.clear(); mockSnaps = []; });

	test('当前命盘:读档案姓名与性别,复姓按《百家姓》自动拆', ()=>{
		const i = mk({ fields: chartFields('', '欧阳修', 1) });
		const inp = i.input();
		expect(inp).toMatchObject({ surname: '欧阳', given: '修', gender: 'male' });
	});

	test('🔴 当前命盘已存档:改繁体 / 手填笔画 / 比名候选写进该命盘记录;命盘名与性别不动', ()=>{
		upsertLocalChart({ cid: 'xm-1', name: '叶后', birth: '1990-01-01 12:00:00', gender: 0 });
		const i = mk({ fields: chartFields('xm-1', '叶后', 0) });
		i.loadChartX();
		i.setTrad('given', '后', '后');
		i.setOverride('surname', '叶', 13);
		i.addCandidate('薇');
		const rec = getLocalChart('xm-1');
		expect(rec.xingming).toEqual({ trad: { 'g:后': '后' }, overrides: { 's:叶': 13 }, candidates: ['薇'] });
		expect(rec.name).toBe('叶后');
		expect(rec.gender).toBe(0);
		// 换繁体时原先手填的笔画作废
		i.setTrad('surname', '叶', '叶');
		expect(getLocalChart('xm-1').xingming.overrides).toBeUndefined();
		i.removeCandidate('薇');
		expect(getLocalChart('xm-1').xingming.candidates).toBeUndefined();
	});

	test('自己填:输入与逐字选择只在页面里,不写任何命盘记录', ()=>{
		upsertLocalChart({ cid: 'xm-2', name: '张伟', birth: '1990-01-01 12:00:00', gender: 1 });
		const i = mk({ fields: chartFields('xm-2', '张伟', 1) });
		i.loadChartX();
		i.setSource('free');
		i.setFree({ surname: '荒木', given: '貞夫' });
		i.setOverride('given', '夫', 5);
		i.addCandidate('正夫');
		expect(i.input()).toMatchObject({ surname: '荒木', given: '貞夫', overrides: { 'g:夫': 5 }, candidates: ['正夫'] });
		expect(getLocalChart('xm-2').xingming).toBeUndefined();
	});

	test('AI 快照:模块名 xingming,六段齐全(有候选时)', ()=>{
		const i = mk({ fields: null });
		i.setSource('free');
		i.setFree({ surname: '荒木', given: '貞夫' });
		i.addCandidate('正夫');
		const [mod, text] = mockSnaps[mockSnaps.length - 1];
		expect(mod).toBe('xingming');
		XINGMING_SECTIONS.forEach((sec)=>expect(text).toContain(`[${sec}]`));
		expect(text).toMatch(/天格 16.*\n人格 13.*\n地格 13.*\n外格 16.*\n总格 29/);
	});

	test('五个页签与两种来源都渲染得出(含查不到笔画、没有名的情形)', ()=>{
		const cases = [
			{ source: 'free', free: { surname: '荒木', given: '貞夫', gender: 'male', trad: {}, overrides: {}, candidates: ['正夫'] } },
			{ source: 'free', free: { surname: '王', given: '', gender: '', trad: {}, overrides: {}, candidates: [] } },
			{ source: 'chart' },
		];
		XINGMING_TABS.forEach((t)=>{
			cases.forEach((c)=>{
				const i = mk({ fields: chartFields('', '原敬', 1) });
				i.state = { ...i.state, ...c, tab: t.key };
				const html = renderToStaticMarkup(i.render());
				expect(html).toContain('horosa-xingming-page');
			});
		});
	});

	test('选名:点一行后按笔画列字,选好的名字可加入比名', ()=>{
		const i = mk({ fields: null });
		i.setSource('free');
		i.setFree({ surname: '张', given: '伟' });
		i.state.tab = 'xuanming';
		// 照真点:从选名表上取 onRowClick 点第一行
		const findProp = (el, name)=>{
			if(!el || typeof el !== 'object'){ return null; }
			if(Array.isArray(el)){ for(const x of el){ const r = findProp(x, name); if(r){ return r; } } return null; }
			if(el.props && typeof el.props[name] === 'function'){ return el.props[name]; }
			return el.props ? findProp(el.props.children, name) : null;
		};
		const inp = i.input();
		findProp(i.renderXuanming(inp, analyzeName(inp)), 'onRowClick')({}, 0);
		const html = renderToStaticMarkup(i.render());
		expect(html).toContain('horosa-xingming-chip');
		// 姓的笔画 / 性别 / 选项一变,表换了,旧的点选作废(不再列字)
		i.state.free = { ...i.state.free, gender: 'female' };
		expect(renderToStaticMarkup(i.render())).not.toContain('horosa-xingming-chip');
		i.addCandidate('子轩');
		expect(i.input().candidates).toEqual(['子轩']);
	});
});

// 两个设置项各档的语义(选项语义合同的锚;五格按《最新姓名学》第 42–43 页:单姓 / 单名各补假数 1,外格 = 总格 − 人格 + 假数)
describe('姓名设置语义', ()=>{
	const grids = (inp)=>{ const r = analyzeName(inp); return GE_KEYS.map((k)=>r.ge[k].value); };
	test('复姓识别 auto:欧阳修按《百家姓》复姓拆成 欧阳 + 修,五格 天32 人27 地11 外16 总42', ()=>{
		const inp = xingmingInputFromRecord({ name: '欧阳修', gender: 1 }, { surnameMode: 'auto' });
		expect([inp.surname, inp.given]).toEqual(['欧阳', '修']);
		expect(grids(inp)).toEqual([32, 27, 11, 16, 42]);
	});
	test('复姓识别 single:欧阳修一律按单姓拆成 欧 + 阳修,五格 天16 人32 地27 外11 总42', ()=>{
		const inp = xingmingInputFromRecord({ name: '欧阳修', gender: 1 }, { surnameMode: 'single' });
		expect([inp.surname, inp.given]).toEqual(['欧', '阳修']);
		expect(grids(inp)).toEqual([16, 32, 27, 11, 42]);
	});
	test('释义 brief:只给四格断语,不附吉凶依据与特别数,天格不列释义', ()=>{
		const t = buildXingmingSnapshotText({ surname: '九条', given: '武子', gender: 'female' }, { detail: 'brief' });
		expect(t).toContain('人格 19:凶');
		expect(t).not.toContain('吉凶依据');
		expect(t).not.toContain('特别数');
		expect(t).not.toMatch(/天格 20:不论吉凶/);
	});
	test('释义 full:各格附吉凶依据与特别数(人格 19 为短命数),天格也列释义并注明不论吉凶', ()=>{
		const t = buildXingmingSnapshotText({ surname: '九条', given: '武子', gender: 'female' }, { detail: 'full' });
		expect(t).toMatch(/人格 19:凶 —— [^\n]*;吉凶依据:第 44 页吉凶数表明列;特别数:短命数\(第 44 页\)/);
		expect(t).toContain('天格 20:不论吉凶(第 43 页)');
	});
});

describe('审查回归(页面与记录)', ()=>{
	beforeEach(()=>{ window.localStorage.clear(); mockSnaps = []; });

	test('比名候选沿用当前姓的逐字选择:叶改选「叶」后,候选的天格与当前名一样,快照同口径', ()=>{
		const input = { surname: '叶', given: '伟', gender: 'male', trad: { 's:叶': '叶' }, overrides: {}, candidates: ['明'] };
		const cur = analyzeName(input);
		const [c] = compareCandidates(input, input.candidates);
		expect(cur.ge.tian.value).toBe(6);
		expect(c.result.ge.tian.value).toBe(cur.ge.tian.value);
		const t = buildXingmingSnapshotText(input, {});
		expect(t).toContain(`叶明:人 ${c.result.ge.ren.value} `);
		// 名里的选择不带进候选(候选名按缺省繁体,与选名列字同一口径)
		const [c2] = compareCandidates({ ...input, trad: { 'g:发': '髮' } }, ['发']);
		expect(c2.result.givenChars[0].trad).toBe('發');
	});

	test('姓里的字手填过,候选也能算', ()=>{
		const input = { surname: '𫖯', given: '明', gender: '', trad: {}, overrides: { 's:𫖯': 15 }, candidates: ['华'] };
		expect(analyzeName(input).ok).toBe(true);
		expect(compareCandidates(input, input.candidates)[0].result.ok).toBe(true);
	});

	test('扩展区的字:手填笔画存得进命盘记录', ()=>{
		expect(normalizeXingmingRecord({ overrides: { 'g:𫖯': 15 }, trad: { 'g:𫖯': '𫖯' } })).toEqual({ overrides: { 'g:𫖯': 15 }, trad: { 'g:𫖯': '𫖯' } });
		upsertLocalChart({ cid: 'xm-astral', name: '赵孟𫖯', birth: '1990-01-01 12:00:00', gender: 1 });
		const i = mk({ fields: chartFields('xm-astral', '赵孟𫖯', 1) });
		i.loadChartX();
		i.setOverride('given', '𫖯', 15);
		expect(getLocalChart('xm-astral').xingming.overrides).toEqual({ 'g:𫖯': 15 });
		expect(analyzeName(i.input()).ok).toBe(true);
	});

	test('叠字名:逐字行的 key 各不相同', ()=>{
		const i = mk({ fields: null });
		i.setSource('free');
		i.setFree({ surname: '王', given: '丽丽' });
		const r = analyzeName(i.input());
		const keys = [...r.surnameChars, ...r.givenChars].map((c, n)=>i.renderCharRow(c, n).key);
		expect(new Set(keys).size).toBe(3);
	});

	test('候选与当前的名相同:不加', ()=>{
		const i = mk({ fields: null });
		i.setSource('free');
		i.setFree({ surname: '王', given: '丽' });
		i.addCandidate('丽');
		expect(i.input().candidates || []).toEqual([]);
	});

	test('两张未存档的命盘之间切换:逐字选择不串过去', ()=>{
		const i = mk({ fields: chartFields('', '王小明', 1) });
		i.loadChartX();
		i.persistChartX({ ...i.state.chartX, split: 2 });
		expect(i.input().surname).toBe('王小');
		const prev = i.props;
		i.props = { ...prev, fields: chartFields('', '李小龙', 1) };
		i.componentDidUpdate(prev);
		expect(i.input()).toMatchObject({ surname: '李', given: '小龙' });
	});

	test('命盘名里有日文假名:整名不算,不出快照', ()=>{
		const inp = xingmingInputFromRecord({ name: '田中さくら', gender: 0 }, {});
		expect(analyzeName(inp)).toMatchObject({ ok: false, reason: 'foreign' });
		expect(buildXingmingSnapshotLines(inp, {})).toEqual([]);
		// 带拼音的命盘名照常算
		expect(analyzeName(xingmingInputFromRecord({ name: '李小龙 Bruce Lee', gender: 1 }, {})).ok).toBe(true);
	});
});

