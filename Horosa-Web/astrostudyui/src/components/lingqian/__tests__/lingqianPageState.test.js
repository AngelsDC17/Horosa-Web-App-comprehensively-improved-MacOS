// 灵签页的签态:确认方式随签冻结、换签谱清 AI 快照槽、手动查签三处边角(签号框清空 / 开查签不顶掉已求的签 / 查签中换签谱重查)。
var mockSaved = null;
var mockDrawer = [];
var mockCleared = [];
var mockSnaps = [];
jest.mock('../../../utils/kentangCaseSave', () => {
	const actual = jest.requireActual('../../../utils/kentangCaseSave');
	return { __esModule: true, ...actual, getKentangSavedCasePayload: () => mockSaved, openKentangCaseDrawer: (o) => { mockDrawer.push(o); } };
});
jest.mock('../../../utils/moduleAiSnapshot', () => {
	const actual = jest.requireActual('../../../utils/moduleAiSnapshot');
	return { __esModule: true, ...actual, saveModuleAISnapshot: (m, t) => { mockSnaps.push([m, t]); }, clearModuleAISnapshot: (m) => { mockCleared.push(m); } };
});
import LingQianMain from '../LingQianMain';
import { drawLingqian } from '../core/lingqianCast';

const mk = ()=>{
	const i = new LingQianMain({ fields: null });
	i.setState = (st, cb)=>{ i.state = { ...i.state, ...(typeof st === 'function' ? st(i.state) : st) }; if(cb){ cb(); } };
	return i;
};

describe('灵签页签态', ()=>{
	beforeEach(()=>{ window.localStorage.clear(); mockSaved = null; mockDrawer = []; mockCleared = []; mockSnaps = []; jest.useFakeTimers(); });
	afterEach(()=>{ jest.runOnlyPendingTimers(); jest.useRealTimers(); });

	test('🔴 求得签后再改掷筊档位:快照与存档仍记求签时那一档,按存档种子能复现同一支签', ()=>{
		const i = mk();
		i.state.set = 'guandi'; i.state.jiao = 'three'; i.state.seedMode = 'manual'; i.state.manualSeed = '42';
		i.doCast();
		const castNo = i.state.no;
		expect(castNo).toBe(drawLingqian('42', { count: 100, jiao: 'three' }).no);
		i.setPersisted('jiao', 'none', true);
		expect(i.state.jiao).toBe('none');   // 档位本身照改(管下一次求签)
		expect(i.buildSnapshot()).toMatch(/确认:连三圣筊/);
		i.clickSaveCase();
		const opts = mockDrawer[0].payload.options;
		expect(opts.jiao).toBe('three');
		expect(drawLingqian(opts.seed, { count: 100, jiao: opts.jiao }).no).toBe(mockDrawer[0].payload.no);
	});

	test('载入存档:确认方式取存档那一档', ()=>{
		const i = mk();
		mockSaved = { caseVersion: 1, payload: { set: 'guandi', no: 9, rounds: [], options: { jiao: 'three', seed: '42', seedMode: 'manual' } } };
		i.state.jiao = 'one';
		expect(i.restoreFromCurrentCase(true)).toBe(true);
		i.setPersisted('jiao', 'none', true);
		expect(i.buildSnapshot()).toMatch(/确认:连三圣筊/);
	});

	test('🔴 换签谱:签清空,AI 快照槽一并清掉(不让挂载读到上一套的签)', ()=>{
		const i = mk();
		i.state.set = 'guandi';
		i.pick(57);
		expect(i.state.no).toBe(57);
		i.state.manualPick = false;
		i.changeSet('jiangdong');
		expect(i.state.no).toBe(null);
		expect(mockCleared).toEqual(['lingqian']);
	});

	test('手动查签开着时换签谱:按框里的签号在新签谱里重查', ()=>{
		const i = mk();
		i.state.set = 'guandi';
		i.toggleManualPick(true);
		i.pick(23);
		i.changeSet('jiangdong');
		expect(i.state.set).toBe('jiangdong');
		expect(i.state.no).toBe(23);
		expect(i.state.origin).toBe('manual');
		i.changeSet('hongen');   // 洪恩 53 签:签号收进范围内
		expect(i.state.no).toBe(23);
	});

	test('签号框清空(回传 null / 空串)不落第一签', ()=>{
		const i = mk();
		i.state.set = 'guandi';
		i.toggleManualPick(true);
		i.pick(23);
		i.pick(null);
		i.pick('');
		expect(i.state.no).toBe(23);
		expect(i.state.pickNo).toBe(23);
	});

	test('已摇出一支签再开手动查签:不顶掉那支签,签号框对到它', ()=>{
		const i = mk();
		i.state.set = 'guandi'; i.state.jiao = 'none'; i.state.seedMode = 'manual'; i.state.manualSeed = '7';
		i.doCast();
		const no = i.state.no;
		const n = mockSnaps.length;
		i.toggleManualPick(true);
		expect(i.state.no).toBe(no);
		expect(i.state.origin).toBe('cast');
		expect(i.state.pickNo).toBe(no);
		expect(mockSnaps.length).toBe(n);   // 快照没被改写
	});
});
