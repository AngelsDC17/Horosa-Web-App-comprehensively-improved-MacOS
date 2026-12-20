// 姓名事盘:存(走全站同一张事盘表单)→ 刚存的那一条连上页面 → 随改随存(内容没变不写)→ 改了姓名断开;
// 从事盘列表显式载入 → 还原成自己填并连上(同一次载入不重复还原);载入不改当前命盘的时间地点性别;AI 挂载读事盘内容。
var mockDrawer = [];
jest.mock('../../../utils/kentangCaseSave', () => {
	const actual = jest.requireActual('../../../utils/kentangCaseSave');
	return { __esModule: true, ...actual, openKentangCaseDrawer: (args) => { mockDrawer.push(args); } };
});
var mockDetached = [];
jest.mock('../../common/quickDockTargets', () => {
	const actual = jest.requireActual('../../common/quickDockTargets');
	return { __esModule: true, ...actual, markCaseDetached: (...a) => { mockDetached.push(a); } };
});
jest.mock('../../../utils/aiAnalysisStore', () => ({
	AI_ANALYSIS_STORES: { contextCache: 'contextCache' },
	getStoreRecord: jest.fn(async () => null),
	putStoreRecord: jest.fn(async (s, r) => r),
	schedulePruneContextCache: jest.fn(),
}));
import XingMingMain, { resetXingmingSession } from '../XingMingMain';
import * as localcases from '../../../utils/localcases';
import { upsertLocalCase, getLocalCase, getCaseTypeMeta, caseTypeHasCastTime } from '../../../utils/localcases';
import { parseKentangCasePayload } from '../../../utils/kentangCaseSave';
import { setGlobalStore } from '../../../utils/storageutil';
import { xingmingCasePayload, normalizeXingmingCasePayload, sameXingmingCase, buildXingmingSnapshotForCase, XINGMING_SECTIONS, XINGMING_PAGE_SETTINGS } from '../xingmingSnapshot';
import { getAnalysisTechniqueContextWithOptions } from '../../../utils/aiAnalysisContext';
import { effectiveMountBaseline } from '../../../utils/techniqueMountSettings';
import { regenerateCaseTechniqueSnapshot } from '../../../utils/aiAnalysisContext/regenCase';
import userModel from '../../../models/user';

const chartFields = (cid, name, gender)=>({ cid: { value: cid }, name: { value: name }, gender: { value: gender } });
const mk = (props)=>{
	const i = new XingMingMain({ fields: null, dispatch: ()=>{}, ...props });
	i.setState = (st, cb)=>{ i.state = { ...i.state, ...(typeof st === 'function' ? st(i.state) : st) }; if(cb){ cb(); } };
	i._mounted = true;
	return i;
};
// 照 React 17 事件里的合并更新:setState 先排队,一次点击结束才按序生效(函数式的按排队时的最新状态算)
const mkBatched = (props)=>{
	const i = new XingMingMain({ fields: null, dispatch: ()=>{}, ...props });
	const q = [];
	i.setState = (st, cb)=>{ q.push([st, cb]); };
	i.flush = ()=>{
		while(q.length){
			const cbs = [];
			while(q.length){ const [st, cb] = q.shift(); i.state = { ...i.state, ...((typeof st === 'function' ? st(i.state) : st) || {}) }; if(cb){ cbs.push(cb); } }
			cbs.forEach((f)=>f());
		}
	};
	i._mounted = true;
	return i;
};
const userWith = (cid, applied, seq)=>({ currentCase: cid ? { cid: { value: cid } } : null, appliedCaseCid: applied || null, caseApplySeq: seq || 0 });
// 表单交了:addCase 存下记录并设为当前事盘(不是显式载入,不推进载入代次)
const submitDrawer = (cid)=>{
	const args = mockDrawer[mockDrawer.length - 1];
	upsertLocalCase({ cid, caseType: 'xingming', sourceModule: 'xingming', event: args.recordPatch.event, gender: args.recordPatch.gender, payload: JSON.stringify(args.payload) });
	setGlobalStore({ user: userWith(cid) });
};

describe('姓名事盘', ()=>{
	beforeEach(()=>{ window.localStorage.clear(); mockDrawer = []; mockDetached = []; resetXingmingSession(); setGlobalStore({ user: userWith('') }); });

	test('事盘类型「姓名」:回到命·其他的姓名页;不带起课时刻;别名认得', ()=>{
		expect(getCaseTypeMeta('xingming')).toMatchObject({ value: 'xingming', tab: 'mingother', subTab: 'xingming' });
		expect(caseTypeHasCastTime('xingming')).toBe(false);
		expect(caseTypeHasCastTime('liureng')).toBe(true);
		expect(getCaseTypeMeta('姓名学').value).toBe('xingming');
	});

	test('存的内容:输入原样 + 名里还有的字的选择 + 快照正文;形状不对的一律丢', ()=>{
		const body = xingmingCasePayload({ name: '欧阳修', gender: 'male', trad: { 'g:修': '脩', 'g:发': '髮' }, overrides: { 's:阳': 17 }, candidates: ['询'] }, { surnameMode: 'auto', detail: 'brief' });
		expect(body).toMatchObject({ name: '欧阳修', gender: 'male', trad: { 'g:修': '脩' }, overrides: { 's:阳': 17 }, candidates: ['询'], options: { surnameMode: 'auto', detail: 'brief' } });
		expect(body.split).toBeUndefined();
		XINGMING_SECTIONS.forEach((sec)=>expect(body.snapshot).toContain(`[${sec}]`));
		expect(normalizeXingmingCasePayload({ name: 3, gender: 'x', trad: { bad: 1 }, options: { detail: 'zzz' } })).toEqual({
			name: '', split: undefined, gender: '', trad: {}, overrides: {}, candidates: [], options: { surnameMode: 'auto', detail: 'brief' },
		});
		expect(sameXingmingCase(body, { ...body, snapshot: 'x', savedAt: 'y' })).toBe(true);
		expect(sameXingmingCase(body, { ...body, options: { ...body.options, detail: body.options.detail === 'full' ? 'brief' : 'full' } })).toBe(false);
		expect(sameXingmingCase(body, { ...body, gender: 'female' })).toBe(false);
	});

	test('🔴 底栏「存为事盘」:开全站事盘表单,不带起课时间与地点、性别是这个名字的;交了以后页面连上那一条', ()=>{
		const i = mk({ fields: chartFields('', '张伟', 1) });
		i.typeName('李清照');
		i.setGender('female');
		i.saveCase();
		const args = mockDrawer[0];
		expect(args.module).toBe('xingming');
		expect(args.payload).toMatchObject({ name: '李清照', gender: 'female' });
		expect(args.recordPatch).toMatchObject({ event: '姓名 · 李清照', gender: 0, pos: '' });
		['divTime', 'lat', 'lon', 'gpsLat', 'gpsLon'].forEach((k)=>{
			expect(Object.prototype.hasOwnProperty.call(args.recordPatch, k)).toBe(true);
			expect(args.recordPatch[k]).toBeUndefined();
		});
		submitDrawer('xm-c1');
		i.onStoreChange();
		expect(i.state).toMatchObject({ source: 'free', linkedCid: 'xm-c1' });
		expect(i.linkedCase().cid).toBe('xm-c1');
	});

	test('当前命盘来源下也能存;存下后转成自己填、连上,之后的改动写事盘不写命盘', ()=>{
		const i = mk({ fields: chartFields('', '欧阳修', 1) });
		i.saveCase();
		expect(mockDrawer[0].payload).toMatchObject({ name: '欧阳修', gender: 'male' });
		submitDrawer('xm-c2');
		i.onStoreChange();
		expect(i.state).toMatchObject({ source: 'free', linkedCid: 'xm-c2' });
		i.addCandidate('询');
		expect(parseKentangCasePayload(getLocalCase('xm-c2').payload).candidates).toEqual(['询']);
	});

	test('表单取消、之后别处换了当前事盘(不是姓名):不连', ()=>{
		const i = mk({ fields: null });
		i.typeName('李清照');
		i.saveCase();
		upsertLocalCase({ cid: 'other', caseType: 'liureng', payload: '{}' });
		setGlobalStore({ user: userWith('other') });
		i.onStoreChange();
		expect(i.state.linkedCid).toBe('');
		expect(i.pendingSave).toBe(null);
	});

	test('🔴 表单取消后,在事盘列表里编辑另一条同名的姓名事盘:不当成刚存的去连', ()=>{
		upsertLocalCase({ cid: 'xm-old', caseType: 'xingming', payload: JSON.stringify(xingmingCasePayload({ name: '李清照', gender: 'female', candidates: ['易安'] }, {})) });
		const i = mk({ fields: null });
		i.typeName('李清照');
		i.addCandidate('照雪');
		i.saveCase();
		setGlobalStore({ user: userWith('xm-old') });   // 编辑那一条:当前事盘换成它(不是显式载入)
		i.onStoreChange();
		expect(i.state.linkedCid).toBe('');
		expect(i.pendingSave).toBe(null);
		expect(i.input().candidates).toEqual(['照雪']);
		expect(parseKentangCasePayload(getLocalCase('xm-old').payload).candidates).toEqual(['易安']);
	});

	test('🔴 当前事盘换成了别的(载入别类事盘 / 开了新的存档表单):不再连着,左栏与底栏同一依据', ()=>{
		const i = mk({ fields: null });
		i.typeName('李清照');
		i.saveCase();
		submitDrawer('xm-c9');
		i.onStoreChange();
		expect(i.state.linkedCid).toBe('xm-c9');
		upsertLocalCase({ cid: 'lr2', caseType: 'liureng', payload: '{}' });
		setGlobalStore({ user: userWith('lr2') });
		i.onStoreChange();
		expect(i.state.linkedCid).toBe('');
		i.setGender('male');
		expect(parseKentangCasePayload(getLocalCase('xm-c9').payload).gender).toBe('');
		// 开了新的存档表单(当前事盘换成还没存的空白一条)同样断开
		const j = mk({ fields: null });
		j.typeName('李易安');
		j.saveCase();
		submitDrawer('xm-c10');
		j.onStoreChange();
		setGlobalStore({ user: userWith('') });
		j.onStoreChange();
		expect(j.state.linkedCid).toBe('');
	});

	test('🔴 复姓识别 / 释义详略:载入时换成那一条存下的口径;连着时改了一并存回(快照正文跟着变)', ()=>{
		XINGMING_PAGE_SETTINGS.save({ surnameMode: 'single', detail: 'brief' });
		upsertLocalCase({ cid: 'xm-o1', caseType: 'xingming', payload: JSON.stringify(xingmingCasePayload({ name: '司马光', gender: 'male' }, { surnameMode: 'auto', detail: 'full' })) });
		setGlobalStore({ user: userWith('xm-o1', 'xm-o1', 7) });
		const i = mk({ fields: null });
		i.componentDidMount();
		expect(i.state).toMatchObject({ surnameMode: 'auto', detail: 'full', linkedCid: 'xm-o1' });
		expect(i.input()).toMatchObject({ surname: '司马', given: '光' });
		// 载入回灌不改你的缺省(只在亲手改控件时落盘)
		expect(XINGMING_PAGE_SETTINGS.load()).toMatchObject({ surnameMode: 'single', detail: 'brief' });
		// 切走再切回:这一课照旧按那一条的口径、照旧连着
		i.componentWillUnmount();
		const j = mk({ fields: null });
		expect(j.state).toMatchObject({ surnameMode: 'auto', detail: 'full', linkedCid: 'xm-o1', source: 'free' });
		const before = parseKentangCasePayload(getLocalCase('xm-o1').payload).snapshot;
		j.setOpt({ surnameMode: 'single' });
		const p = parseKentangCasePayload(getLocalCase('xm-o1').payload);
		expect(p.options).toEqual({ surnameMode: 'single', detail: 'full' });
		expect(p.snapshot).not.toBe(before);
		expect(XINGMING_PAGE_SETTINGS.load()).toMatchObject({ surnameMode: 'single', detail: 'brief' });
		// 回到命盘姓名:换回你的缺省
		j.setOpt({ surnameMode: 'auto' });
		j.useChartName();
		expect(j.state).toMatchObject({ source: 'chart', surnameMode: 'auto', detail: 'brief' });
	});

	test('没载入过事盘、自己打的名:切走期间你的缺省改了(AI 改页面设置 / 恢复默认),回来按新的', ()=>{
		XINGMING_PAGE_SETTINGS.save({ surnameMode: 'auto', detail: 'brief' });
		const i = mk({ fields: null });
		i.typeName('司马光');
		i.componentWillUnmount();
		XINGMING_PAGE_SETTINGS.save({ surnameMode: 'single', detail: 'full' });
		const j = mk({ fields: null });
		expect(j.state).toMatchObject({ source: 'free', surnameMode: 'single', detail: 'full' });
		expect(j.input()).toMatchObject({ surname: '司', given: '马光' });
	});

	test('🔴 一次点击里连着派发好几次(合并更新):连着 A 时载入 B,最后连上的是 B', ()=>{
		const pay = (name)=>JSON.stringify(xingmingCasePayload({ name, gender: 'male' }, {}));
		upsertLocalCase({ cid: 'xm-a', caseType: 'xingming', payload: pay('司马光') });
		upsertLocalCase({ cid: 'xm-b', caseType: 'xingming', payload: pay('欧阳修') });
		const i = mkBatched({ fields: null });
		setGlobalStore({ user: userWith('xm-a', 'xm-a', 1) });
		i.onStoreChange(); i.onStoreChange(); i.flush();
		expect(i.state.linkedCid).toBe('xm-a');
		setGlobalStore({ user: userWith('xm-b', 'xm-b', 2) });
		i.onStoreChange(); i.onStoreChange(); i.onStoreChange(); i.flush();
		expect(i.state.linkedCid).toBe('xm-b');
		expect(i.input().fullName).toBe('欧阳修');
		// 之后换成别类事盘:照样断开
		upsertLocalCase({ cid: 'lr3', caseType: 'liureng', payload: '{}' });
		setGlobalStore({ user: userWith('lr3', 'lr3', 3) });
		i.onStoreChange(); i.onStoreChange(); i.flush();
		expect(i.state.linkedCid).toBe('');
	});

	test('🔴 连着时切走,别处换了当前事盘再切回:不再连着(改动不写回原来那一条)', ()=>{
		const i = mk({ fields: null });
		i.typeName('李清照');
		i.saveCase();
		submitDrawer('xm-r1');
		i.onStoreChange();
		expect(i.state.linkedCid).toBe('xm-r1');
		i.componentWillUnmount();
		upsertLocalCase({ cid: 'lr4', caseType: 'liureng', payload: '{}' });
		setGlobalStore({ user: userWith('lr4') });
		const j = mk({ fields: null });
		expect(j.state.linkedCid).toBe('');
		expect(j.input().fullName).toBe('李清照');
		j.setGender('male');
		expect(parseKentangCasePayload(getLocalCase('xm-r1').payload).gender).toBe('');
		// 没换:切回照旧连着
		const k = mk({ fields: null });
		k.typeName('李易安'); k.saveCase(); submitDrawer('xm-r2'); k.onStoreChange();
		k.componentWillUnmount();
		expect(mk({ fields: null }).state.linkedCid).toBe('xm-r2');
	});

	test('🔴 随改随存:性别 / 姓的拆法 / 逐字 / 候选写回那一条;内容没变不写;拼音组字途中的字母不写进名字', ()=>{
		const i = mk({ fields: null });
		i.typeName('荒木貞夫');
		i.saveCase();
		submitDrawer('xm-c3');
		i.onStoreChange();
		i.setSplit('2');
		i.setGender('');
		i.setOverride('given', '夫', 5);
		let p = parseKentangCasePayload(getLocalCase('xm-c3').payload);
		expect(p).toMatchObject({ name: '荒木貞夫', split: 2, gender: '', overrides: { 'g:夫': 5 } });
		expect(getLocalCase('xm-c3').gender).toBeUndefined();   // 未定 = 记录上不带性别
		const spy = jest.spyOn(localcases, 'upsertLocalCase');
		i.saveLinkedCase();
		expect(spy).not.toHaveBeenCalled();
		i.typeName('荒木貞夫zh');
		expect(i.state.linkedCid).toBe('xm-c3');
		i.setGender('male');
		spy.mockRestore();
		p = parseKentangCasePayload(getLocalCase('xm-c3').payload);
		expect(p).toMatchObject({ name: '荒木貞夫', gender: 'male' });
		expect(getLocalCase('xm-c3').gender).toBe(1);
	});

	test('🔴 改了姓名就断开:原来那条不动;当前这一课是它时底栏标成「没在看」', ()=>{
		const i = mk({ fields: null });
		i.typeName('李清照');
		i.saveCase();
		submitDrawer('xm-c4');
		i.onStoreChange();
		i.typeName('李清');
		expect(i.state.linkedCid).toBe('');
		expect(mockDetached.length).toBe(1);
		expect(mockDetached[0][0]).toBe('xingming');
		expect(mockDetached[0][1]).toBe('xm-c4');
		i.setGender('male');
		expect(parseKentangCasePayload(getLocalCase('xm-c4').payload)).toMatchObject({ name: '李清照' });
		// 改回原名也不自动连上
		i.typeName('李清照');
		expect(i.state.linkedCid).toBe('');
	});

	test('那一条删了:下一次改动时断开,不报错', ()=>{
		const i = mk({ fields: null });
		i.typeName('李清照');
		i.saveCase();
		submitDrawer('xm-c5');
		i.onStoreChange();
		window.localStorage.clear();
		i.setGender('male');
		expect(i.state.linkedCid).toBe('');
	});

	test('🔴 显式载入:还原成自己填并连上;同一次载入重挂不重复还原(改过的名不被盖回);再载入一次照还原', ()=>{
		upsertLocalCase({ cid: 'xm-c6', caseType: 'xingming', payload: JSON.stringify(xingmingCasePayload({ name: '诸葛亮', gender: 'male', candidates: ['瞻'] }, {})) });
		setGlobalStore({ user: userWith('xm-c6', 'xm-c6', 4) });
		const a = mk({ fields: chartFields('', '张伟', 1) });
		a.componentDidMount();
		expect(a.state).toMatchObject({ source: 'free', linkedCid: 'xm-c6' });
		expect(a.input()).toMatchObject({ surname: '诸葛', given: '亮', candidates: ['瞻'] });
		a.typeName('诸葛瞻');
		a.componentWillUnmount();
		const b = mk({ fields: chartFields('', '张伟', 1) });
		b.componentDidMount();
		expect(b.input().fullName).toBe('诸葛瞻');
		expect(b.state.linkedCid).toBe('');
		setGlobalStore({ user: userWith('xm-c6', 'xm-c6', 5) });
		b.onStoreChange();
		expect(b.input().fullName).toBe('诸葛亮');
		expect(b.state.linkedCid).toBe('xm-c6');
		b.componentWillUnmount();
	});

	test('载入的不是姓名事盘:不动', ()=>{
		upsertLocalCase({ cid: 'lr', caseType: 'liureng', payload: '{}' });
		setGlobalStore({ user: userWith('lr', 'lr', 1) });
		const i = mk({ fields: chartFields('', '张伟', 1) });
		i.componentDidMount();
		expect(i.state.source).toBe('chart');
		i.componentWillUnmount();
	});

	test('🔴 主应用载入姓名事盘:只切到姓名页,不改左栏时间地点性别、不重排当前盘', ()=>{
		const put = (a)=>({ PUT: a });
		const select = (f)=>({ SELECT: f });
		const gen = userModel.effects.applyCase({ payload: { cid: 'xm-c7', caseType: 'xingming', divTime: '2026-12-19 10:00:00', gender: 0 } }, { put, select, call: ()=>({}) });
		const puts = [];
		let step = gen.next();
		while(!step.done){
			if(step.value && step.value.PUT){ puts.push(step.value.PUT); }
			step = gen.next(step.value && step.value.SELECT ? 0 : undefined);
		}
		const types = puts.map((x)=>x.type);
		expect(types).toEqual(['save', 'setCurrentCase', 'astro/closeDrawer', 'astro/save']);
		expect(puts[3].payload).toEqual({ currentTab: 'mingother', currentSubTab: 'xingming' });
	});

	test('AI 挂载:按事盘内容重算,与存下的快照同一正文;挂载齿轮可盖过存下的口径', async ()=>{
		const body = xingmingCasePayload({ name: '欧阳修', gender: 'male' }, { surnameMode: 'auto', detail: 'brief' });
		const rec = { cid: 'xm-c8', caseType: 'xingming', payload: JSON.stringify(body) };
		const text = await regenerateCaseTechniqueSnapshot(rec, 'xingming', body);
		expect(await regenerateCaseTechniqueSnapshot({ ...rec, xingmingDetail: 'full' }, 'xingming', body)).not.toBe(body.snapshot);
		expect(text).toBe(body.snapshot);
		expect(buildXingmingSnapshotForCase(body, { surnameMode: 'single' })).toContain('欧');
		expect(buildXingmingSnapshotForCase(body, { surnameMode: 'single' })).not.toBe(body.snapshot);
	});

	test('🔴 AI 挂载齿轮:基线是这条事盘存下的口径(不是页面现值);改了齿轮按事盘内容重算,不落到命盘管道读不到姓名', async ()=>{
		XINGMING_PAGE_SETTINGS.save({ surnameMode: 'single', detail: 'full' });
		const body = xingmingCasePayload({ name: '司马光', gender: 'male' }, { surnameMode: 'auto', detail: 'brief' });
		const record = { cid: 'xm-m1', caseType: 'xingming', sourceModule: 'xingming', event: '姓名 · 司马光', payload: JSON.stringify(body) };
		expect(effectiveMountBaseline('xingming', record)).toMatchObject({ xingmingSurnameMode: 'auto', xingmingDetail: 'brief' });
		const ctx = await getAnalysisTechniqueContextWithOptions({ id: 'xm-m1', sourceType: 'case', record }, 'xingming', { xingmingSurnameMode: 'single' });
		expect(ctx && ctx.status).toBe('regenerated');
		const want = buildXingmingSnapshotForCase(body, { surnameMode: 'single' });
		expect(want).not.toBe(body.snapshot);
		expect(ctx.content).toContain(want.split('\n').find((l)=>l.indexOf('马光') >= 0));
	});
});
