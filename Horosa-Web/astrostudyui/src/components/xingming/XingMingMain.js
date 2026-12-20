// 命 · 其他 · 姓名:熊崎式五格剖象(天 / 人 / 地 / 外 / 总)+ 八十一数理 + 三才;比名、起名。
// 版式按要做的事分:左栏只放输入(整名一个框、姓的字数、性别、用当前命盘的姓名、逐字笔画);中栏结论在上、五格图、三才带;
// 右栏页签 解读 / 比名 / 起名 / 依据;底栏是卜类那一套(当前这一课 ▾ · 存为事盘 · 断语与结果 · AI助手)。
// 两种来源:当前命盘(读档案的姓名与性别;逐字选的繁体 / 手填笔画 / 比名候选随该命盘记录存)与自己填。
// 自己填的姓名存成事盘(类型「姓名」,走全站事盘库:搜索、标签、置顶、回收站、版本历史、导入导出、AI 读取);
// 载入的或刚存的那一条连在页面上:之后改性别、姓的字数、逐字选择、候选,随改随存回那一条;改了姓名本身就断开(不改那一条的名字)。
// 纯前端计算(core/xingmingEngine),AI 挂载无头重算与本页同一份引擎与快照正文(xingmingSnapshot)。
import React, { Component } from 'react';
import { getDvaApp } from 'umi';
import { XQSelect as Select, XQTabs as Tabs, XQSideSection, XQInput as Input, XQInputNumber as InputNumber, XQButton as Button, XQSegmented } from '../xq-ui';
import XQIcon from '../xq-icons';
import { sideSectionIcon } from '../../constants/sideSectionIcons';
import { SmallTable } from '../astro/AstroExtraCommon';
import { saveModuleAISnapshot, clearModuleAISnapshot } from '../../utils/moduleAiSnapshot';
import { wrapperPropsEqual } from '../../utils/chartUpdateGuard';
import { getLocalChart, upsertLocalChart } from '../../utils/localcharts';
import { getLocalCase, upsertLocalCase, getCaseTypeMeta, listLocalCases } from '../../utils/localcases';
import { openKentangCaseDrawer, caseRestoreKey, parseKentangCasePayload } from '../../utils/kentangCaseSave';
import { getStore } from '../../utils/storageutil';
import { SCRIPT_KEEP_CLASS, SCRIPT_APPLIED_EVENT } from '../../utils/scriptMode';
import QuickDockBar from '../common/QuickDockBar';
import { markCaseDetached } from '../common/quickDockTargets';
import XingMingBoard, { gradeColor } from './XingMingBoard';
import { analyzeName, searchStrokeCombos, charsWithStrokes, hanOnly, foreignLetters, judgeNumber, GE_LABEL } from './core/xingmingEngine';
import {
	XINGMING_TABS, XINGMING_PAGE_SETTINGS, CANDIDATE_MAX, XINGMING_NAME_MAX, normalizeXingmingRecord, normalizeXingmingCasePayload, xingmingCasePayload, sameXingmingCase,
	splitName, genderOf, nameFromText, buildXingmingSnapshotText, compareCandidates, gradeLabel,
} from './xingmingSnapshot';
import { shuliDetailParts, reminderLines } from './core/xingmingText';
import { SHULI_SOURCE } from './data/shuli81';
import { SANCAI_SOURCE } from './data/sancai';
import { UNIHAN_VERSION } from './data/kangxiStrokes';
import './xingming.less';

const { TabPane } = Tabs;
const { Option } = Select;
const FOUR = ['ren', 'di', 'wai', 'zong'];
const PICK_MAX_STROKE = 30;
const PICK_ROWS = 60;
const EMPTY_FREE = { name: '', split: undefined, gender: 'male', trad: {}, overrides: {}, candidates: [] };
const CASE_TYPE = 'xingming';

const cellKey = (position, ch)=>`${position === 'surname' ? 's' : 'g'}:${ch}`;
// 同一个姓名:汉字与假名等非汉字的「字」都算;拉丁字母不算(拼音输入法组字中途)
const nameKeyOf = (name)=>`${nameFromText(name)}|${foreignLetters(name).join('')}`;
const genderCode = (g)=>(g === 'male' ? 1 : (g === 'female' ? 0 : ''));
const pillClass = (grade, judged = true)=>(!judged ? 'is-none' : (grade === 'ji' ? 'is-ji' : (grade === 'xiong' || grade === 'daxiong' ? 'is-xiong' : 'is-mid')));

// 切到同页别的法再切回来(本组件会卸载):自己填的姓名、连着的事盘都还在(只在本次打开里)
let SESSION = null;
// 已还原过的那次载入(读档去重键,含载入代次):重挂时不把同一次载入再还原一遍 —— 否则改了名、切走再切回来,又被盖回事盘里的名
let LAST_RESTORED = '';
export function resetXingmingSession(){ SESSION = null; LAST_RESTORED = ''; }

function dvaStore(){ try{ const app = getDvaApp(); return app && app._store ? app._store : null; }catch(e){ return null; } }
function userStateNow(){
	const st = dvaStore();
	try{ const s = st ? st.getState() : null; if(s && s.user){ return s.user; } }catch(e){ /* 退回全局快照 */ }
	const g = getStore();
	return g && g.user ? g.user : null;
}
const currentCaseCid = (us)=>{
	const c = us && us.currentCase;
	return c && c.cid && c.cid.value !== undefined && c.cid.value !== null && c.cid.value !== '' ? `${c.cid.value}` : '';
};
const isXingmingCase = (rec)=>!!rec && getCaseTypeMeta(rec.caseType || rec.sourceModule).value === CASE_TYPE;
const casePayloadOf = (rec)=>normalizeXingmingCasePayload(parseKentangCasePayload(rec && rec.payload));

// 三才配置(如「木金木」):天、人、地三个五行各占一段 —— 英文档逐段译成 Wood / Metal / Wood,段间连接号由样式补
function sancaiEls(sc){
	return (
		<span className="horosa-xingming-sancai">
			{[sc.tian, sc.ren, sc.di].map((w, i)=><span key={i} className="horosa-xingming-sancai-el">{w}</span>)}
		</span>
	);
}

export default class XingMingMain extends Component{
	constructor(props){
		super(props);
		const sess = SESSION;
		this.state = {
			...XINGMING_PAGE_SETTINGS.load(),
			// 载入事盘换上的复姓识别 / 释义详略只属于自己填的那一课(不写进你的缺省):切走再切回照旧。
			// 没载入过事盘的,回来照你的缺省(离开期间缺省改了 —— AI 改页面设置、设置里恢复默认 —— 下次打开就按新的)
			...(sess && sess.source === 'free' && sess.opts ? sess.opts : {}),
			optsFromCase: !!(sess && sess.source === 'free' && sess.opts),
			source: sess ? sess.source : 'chart',
			free: sess ? sess.free : { ...EMPTY_FREE },
			chartX: {},          // 当前命盘的 record.xingming(未存档的命盘只在本次会话)
			chartKey: '',        // 读 chartX 时的命盘:存档的按记录号,未存档的按姓名(换到另一张未存档的盘要重来)
			candidateDraft: '',
			pickRow: -1, pickA: '', pickB: '', pickSig: '',
			preview: '',         // 中栏正在预览的名(不含姓;空 = 看当前的名)
			// 连在页面上的那条姓名事盘:改动随改随存回去。不在这页时当前事盘换成了别的 = 不再连着(与在这页时同一规则)
			linkedCid: sess && sess.linkedCid && currentCaseCid(userStateNow()) === sess.linkedCid ? sess.linkedCid : '',
			caseMsg: '',         // 存回事盘失败时的提示(write)
		};
		this.pendingSave = null;   // 点了「存为事盘」、表单还没交:交了以后把新存的那一条连上
		this.lastCaseKey = '';
		this.onSnapRefresh = this.onSnapRefresh.bind(this);
		this.onScriptApplied = this.onScriptApplied.bind(this);
		this.onStoreChange = this.onStoreChange.bind(this);
	}

	shouldComponentUpdate(nextProps, nextState){
		if(nextState !== this.state){ return true; }
		return !wrapperPropsEqual(this.props, nextProps);
	}

	componentDidMount(){
		this._mounted = true;
		this.markRuntime();
		this.loadChartX();
		if(typeof window !== 'undefined'){
			window.addEventListener('horosa:refresh-module-snapshot', this.onSnapRefresh);
			window.addEventListener(SCRIPT_APPLIED_EVENT, this.onScriptApplied);
		}
		// 载入姓名事盘不改左栏(不触发 fields 变化):看全局状态里的「载入代次」变没变
		const store = dvaStore();
		if(store && typeof store.subscribe === 'function'){ this._unsubscribe = store.subscribe(this.onStoreChange); }
		this.restoreFromCase();
		this.saveSnapshot();
	}

	componentWillUnmount(){
		this._mounted = false;
		SESSION = {
			source: this.state.source, free: this.state.free, linkedCid: this.state.linkedCid,
			opts: this.state.source === 'free' && this.state.optsFromCase ? { surnameMode: this.state.surnameMode, detail: this.state.detail } : null,
		};
		if(this._unsubscribe){ this._unsubscribe(); this._unsubscribe = null; }
		if(typeof window !== 'undefined'){
			window.removeEventListener('horosa:refresh-module-snapshot', this.onSnapRefresh);
			window.removeEventListener(SCRIPT_APPLIED_EVENT, this.onScriptApplied);
		}
	}

	// 切简 / 繁 / 英:五格图的画布按显示出来的格名宽度收紧,换档后重画一次
	onScriptApplied(){
		if(this._mounted){ this.forceUpdate(); }
	}

	componentDidUpdate(prevProps){
		if(prevProps.fields !== this.props.fields){
			if(this.chartKey() !== this.state.chartKey){ this.loadChartX(); }
			this.saveSnapshot();
		}
	}

	markRuntime(){
		try{
			if(typeof window === 'undefined'){ return; }
			if(!window.__horosaKinAstroCurrent || typeof window.__horosaKinAstroCurrent !== 'object'){ window.__horosaKinAstroCurrent = {}; }
			window.__horosaKinAstroCurrent.mingother = 'xingming';
			window.__horosaKinAstroCurrent.technique = 'xingming';
		}catch(e){ /* 只影响导出上下文 */ }
	}

	chartCid(){
		const f = this.props.fields || {};
		return f.cid && f.cid.value ? `${f.cid.value}` : '';
	}

	chartKey(){
		const cid = this.chartCid();
		if(cid){ return cid; }
		const f = this.props.fields || {};
		return `~${nameFromText(f.name ? f.name.value : '')}`;
	}

	chartNameRaw(){
		const f = this.props.fields || {};
		return f.name ? `${f.name.value || ''}` : '';
	}

	loadChartX(){
		const cid = this.chartCid();
		let x = {};
		if(cid){
			try{ const rec = getLocalChart(cid); x = normalizeXingmingRecord(rec && rec.xingming); }catch(e){ x = {}; }
		}
		this.setState({ chartX: x, chartKey: this.chartKey(), pickRow: -1, pickA: '', pickB: '', preview: this.state.source === 'chart' ? '' : this.state.preview }, ()=>this.saveSnapshot());
	}

	// 当前命盘的那一份写回记录(只写 xingming 一个键;命盘名与性别不动)。未存档的命盘只留在本次会话
	persistChartX(next){
		const x = normalizeXingmingRecord(next);
		this.setState({ chartX: x }, ()=>this.saveSnapshot());
		const cid = this.chartCid();
		if(!cid){ return; }
		let exists = false;
		try{ exists = !!getLocalChart(cid); }catch(e){ exists = false; }
		if(!exists){ return; }
		const payload = { cid, xingming: x };
		if(this.props.dispatch){ this.props.dispatch({ type: 'user/refreshLocalChartQuiet', payload }); }
		else{ try{ upsertLocalChart(payload); }catch(e){ /* 存不进只影响下次打开 */ } }
	}

	chartSaved(){
		const cid = this.chartCid();
		if(!cid){ return false; }
		try{ return !!getLocalChart(cid); }catch(e){ return false; }
	}

	settings(){ return { surnameMode: this.state.surnameMode, detail: this.state.detail }; }

	// 当前的引擎输入(两种来源同一形状)
	input(){
		if(this.state.source === 'free'){
			const f = this.state.free;
			const parts = splitName(f.name, { split: f.split, surnameMode: this.state.surnameMode });
			return { ...parts, gender: f.gender, fullName: nameFromText(f.name), trad: f.trad || {}, overrides: f.overrides || {}, candidates: f.candidates || [], split: f.split };
		}
		const fields = this.props.fields || {};
		const x = this.state.chartX || {};
		const name = this.chartNameRaw();
		const parts = splitName(name, { split: x.split, surnameMode: this.state.surnameMode });
		return {
			...parts, gender: genderOf(fields.gender ? fields.gender.value : ''), fullName: nameFromText(name),
			trad: x.trad || {}, overrides: x.overrides || {}, candidates: x.candidates || [], split: x.split,
		};
	}

	// 改「逐字选择 / 候选 / 姓的字数 / 性别」:按来源写到自己填(连着事盘就随手存回去)或命盘记录
	patchChoice(patch){
		if(this.state.source === 'free'){
			this.setState({ free: { ...this.state.free, ...patch } }, ()=>{ this.saveSnapshot(); this.saveLinkedCase(); });
			return;
		}
		this.persistChartX({ ...this.state.chartX, ...patch });
	}

	saveSnapshot(){
		try{
			const text = buildXingmingSnapshotText(this.input(), this.settings());
			// 姓名清空 / 换成没有中文姓名的盘:清掉上一份,不让导出读到别的名字
			if(text){ saveModuleAISnapshot('xingming', text); }else{ clearModuleAISnapshot('xingming'); }
			return text;
		}catch(e){ return ''; }
	}

	onSnapRefresh(evt){
		if(!evt || !evt.detail || evt.detail.module !== 'xingming'){ return; }
		const t = this.saveSnapshot();
		if(t){ evt.detail.snapshotText = t; }
	}

	setOpt(patch){
		XINGMING_PAGE_SETTINGS.save(patch);
		// 复姓识别 / 释义详略随事盘存(AI 读的快照按它写):连着一条时一并存回
		const caseOpt = patch.surnameMode !== undefined || patch.detail !== undefined;
		this.setState(patch, ()=>{ this.saveSnapshot(); if(caseOpt){ this.saveLinkedCase(); } });
	}

	// ── 事盘 ──
	onStoreChange(){
		if(!this._mounted){ return; }
		const us = userStateNow();
		// 当前事盘换成了别的(载入别的事盘、开了新的存档表单):不再连着原来那一条 —— 左栏「已存」与底栏「当前这一课」同一个依据
		// 按排队时的最新状态判:一次点击里连着派发好几次(载入 B 的那一次刚把 B 连上,之后几次读到的 this.state 仍是旧的 A)
		const cur = currentCaseCid(us);
		if(this.state.linkedCid && this.state.linkedCid !== cur){
			this.setState((st)=>(st.linkedCid && st.linkedCid !== cur ? { linkedCid: '', caseMsg: '' } : null));
		}
		const key = caseRestoreKey(CASE_TYPE, us) || '';
		if(key !== this.lastCaseKey){
			this.lastCaseKey = key;
			if(key){ this.restoreFromCase(us); }
		}
		if(this.pendingSave){
			const cid = currentCaseCid(us);
			if(cid && cid !== this.pendingSave.prevCid){
				const rec = getLocalCase(cid);
				const fresh = !this.pendingSave.known.has(`${cid}`);
				this.pendingSave = null;   // 存下的是别的(或别处换了当前事盘):不再等
				// 只连上这次表单新建出来的那一条;表单取消后在事盘列表里编辑别的同名事盘,不会被当成刚存的
				if(fresh && isXingmingCase(rec)){ this.adoptSavedCase(rec); }
			}
		}
	}

	// 从事盘列表 / 底栏「当前这一课 ▾」显式载入的姓名事盘:还原成「自己填」,并连上那一条
	restoreFromCase(us){
		const user = us || userStateNow();
		const key = caseRestoreKey(CASE_TYPE, user);
		this.lastCaseKey = key || '';
		if(!key || key === LAST_RESTORED){ return false; }
		const cid = currentCaseCid(user);
		const rec = cid ? getLocalCase(cid) : null;
		if(!isXingmingCase(rec)){ return false; }
		LAST_RESTORED = key;
		this.pendingSave = null;
		const p = casePayloadOf(rec);
		// 复姓识别 / 释义详略按这一条存下的口径(页面、存下的快照、AI 挂载三处一致)。
		// 只进这一课的状态,不写页面保存值:载入事盘回灌不改你的缺省(pageSettingsStore 口径)
		const opt = { surnameMode: p.options.surnameMode, detail: p.options.detail };
		this.setState({
			...opt, optsFromCase: true,
			source: 'free',
			free: { name: p.name, split: p.split, gender: p.gender, trad: p.trad, overrides: p.overrides, candidates: p.candidates },
			linkedCid: cid, caseMsg: '', preview: '', candidateDraft: '', pickRow: -1, pickA: '', pickB: '',
		}, ()=>this.saveSnapshot());
		return true;
	}

	// 刚存下的那一条就是页面上这一名:连上(当前命盘来源下存的,转成自己填 —— 之后的改动写回这一条,不再写命盘)
	adoptSavedCase(rec){
		const p = casePayloadOf(rec);
		if(nameKeyOf(p.name) !== nameKeyOf(this.state.source === 'free' ? this.state.free.name : this.input().fullName)){ return; }
		this.setState({
			source: 'free',
			free: { name: p.name, split: p.split, gender: p.gender, trad: p.trad, overrides: p.overrides, candidates: p.candidates },
			linkedCid: `${rec.cid}`, caseMsg: '',
		}, ()=>this.saveSnapshot());
	}

	linkedCase(){
		if(this.state.source !== 'free' || !this.state.linkedCid){ return null; }
		const rec = getLocalCase(this.state.linkedCid);
		return isXingmingCase(rec) ? rec : null;
	}

	// 连着的那一条随改随存:内容没变不写(不刷「最近改动」、不留空版本);那一条删了 / 不在了就断开
	saveLinkedCase(){
		const cid = this.state.linkedCid;
		if(!cid || this.state.source !== 'free'){ return; }
		const rec = getLocalCase(cid);
		if(!isXingmingCase(rec)){ this.setState({ linkedCid: '' }); return; }
		const old = parseKentangCasePayload(rec.payload) || {};
		// 还连着 = 姓名(汉字与假名)没变:名字照存下的原样写回 —— 拼音输入法组字途中框里夹着的字母不写进事盘
		const oldName = typeof old.name === 'string' ? old.name : '';
		if(nameKeyOf(oldName) !== nameKeyOf(this.state.free.name)){ this.setState(this.unlinkCase()); return; }
		const body = xingmingCasePayload({ ...this.state.free, name: oldName }, this.settings());
		if(sameXingmingCase(old, body)){ return; }
		try{
			upsertLocalCase({ cid, payload: { ...old, ...body, savedAt: new Date().toISOString() }, gender: genderCode(body.gender) });
			if(this.state.caseMsg){ this.setState({ caseMsg: '' }); }
		}catch(e){
			this.setState({ caseMsg: 'write' });
		}
	}

	// 页面上不再是那一条(改了姓名 / 回到当前命盘):断开,底栏「当前这一课」改回「还没存」
	unlinkCase(){
		const cid = this.state.linkedCid;
		if(!cid){ return {}; }
		const us = userStateNow();
		if(currentCaseCid(us) === cid){ markCaseDetached(CASE_TYPE, cid, caseRestoreKey('dock', us)); }
		return { linkedCid: '', caseMsg: '' };
	}

	// 底栏「存为事盘」:打开全站同一张事盘表单(标题、备注、标签在那里填)。两种来源都能存;存下后这一名连上那一条
	saveCase(){
		const inp = this.input();
		if(!analyzeName(inp).ok){ return; }
		const s = this.state;
		const src = s.source === 'free' ? s.free : { name: inp.fullName, split: inp.split, gender: inp.gender, trad: inp.trad, overrides: inp.overrides, candidates: inp.candidates };
		const payload = xingmingCasePayload(src, this.settings());
		this.pendingSave = { prevCid: currentCaseCid(userStateNow()), known: new Set(listLocalCases({ includeArchived: true }).map((r)=>`${r && r.cid}`)) };
		openKentangCaseDrawer({
			dispatch: this.props.dispatch,
			fields: this.props.fields,
			module: CASE_TYPE,
			label: '姓名',
			payload,
			// 这类事盘没有起课时刻:时间记存下的这一刻、不带左栏地点;性别是这个名字的(不是当前命盘的)
			recordPatch: { event: `姓名 · ${inp.surname}${inp.given}`, gender: genderCode(payload.gender), divTime: undefined, lat: undefined, lon: undefined, gpsLat: undefined, gpsLon: undefined, pos: '' },
		});
	}

	// ── 输入 ──
	// 整名一个框:当前命盘来源下一改就转成自己填(沿用这张盘的性别与逐字选择);清空 = 重新来(选择与候选一并清掉)
	typeName(text){
		const s = this.state;
		const raw = Array.from(`${text || ''}`).slice(0, XINGMING_NAME_MAX).join('');
		let prev = s.free;
		let prevName = s.free.name;
		if(s.source === 'chart'){
			const cur = this.input();
			prevName = this.chartNameRaw();
			prev = { name: prevName, split: cur.split, gender: cur.gender, trad: { ...cur.trad }, overrides: { ...cur.overrides }, candidates: [...cur.candidates] };
		}
		let free;
		if(!nameFromText(raw) && !foreignLetters(raw).length){
			free = { ...EMPTY_FREE, name: raw, gender: prev.gender };
		}else{
			// 手选的姓的字数只在姓没变时沿用(张小明不会被套上上一个名字的「复姓」)
			const head = (t, k)=>Array.from(nameFromText(t)).slice(0, k).join('');
			const split = prev.split && head(raw, prev.split) === head(prevName, prev.split) ? prev.split : undefined;
			free = { ...prev, name: raw, split };
		}
		// 改了姓名就与那条事盘断开(改回原名也不自动连上 —— 改走期间的选择不能悄悄写回去);要再连上:重新载入那一条
		const unlink = s.linkedCid && nameKeyOf(raw) !== nameKeyOf(prevName) ? this.unlinkCase() : {};
		this.setState({ source: 'free', free, ...unlink, preview: '', pickRow: -1, pickA: '', pickB: '' }, ()=>{ this.saveSnapshot(); this.saveLinkedCase(); });
	}

	setGender(gender){
		const s = this.state;
		if(s.source === 'chart'){
			const cur = this.input();
			const free = { name: cur.fullName, split: cur.split, gender, trad: { ...cur.trad }, overrides: { ...cur.overrides }, candidates: [...cur.candidates] };
			this.setState({ source: 'free', free, preview: '' }, ()=>this.saveSnapshot());
			return;
		}
		this.patchChoice({ gender });
	}

	setSplit(v){
		const split = v === '1' ? 1 : (v === '2' ? 2 : undefined);
		this.setState({ preview: '', pickRow: -1, pickA: '', pickB: '' });
		this.patchChoice({ split });
	}

	useChartName(){
		const unlink = this.unlinkCase();
		// 命盘来源按你的缺省口径(载入事盘时换上的那一条的口径只属于自己填的那一课)
		const d = XINGMING_PAGE_SETTINGS.load();
		this.setState({ source: 'chart', surnameMode: d.surnameMode, detail: d.detail, optsFromCase: false, ...unlink, preview: '', candidateDraft: '', pickRow: -1, pickA: '', pickB: '' }, ()=>this.saveSnapshot());
	}

	setTrad(position, ch, trad){
		const key = cellKey(position, ch);
		const cur = this.input();
		const next = { ...(cur.trad || {}) };
		next[key] = trad;
		const overrides = { ...(cur.overrides || {}) };
		delete overrides[key];   // 换了繁体,原先手填的笔画作废
		this.patchChoice({ trad: next, overrides });
	}

	setOverride(position, ch, value){
		const key = cellKey(position, ch);
		const cur = this.input();
		const overrides = { ...(cur.overrides || {}) };
		const v = Number(value);
		if(value === null || value === '' || !Number.isInteger(v) || v < 1 || v > 99){ delete overrides[key]; }
		else{ overrides[key] = v; }
		this.patchChoice({ overrides });
	}

	resetChar(position, ch){
		const key = cellKey(position, ch);
		const cur = this.input();
		const trad = { ...(cur.trad || {}) };
		const overrides = { ...(cur.overrides || {}) };
		delete trad[key];
		delete overrides[key];
		this.patchChoice({ trad, overrides });
	}

	addCandidate(raw){
		const given = hanOnly(raw);
		if(!given || Array.from(given).length > 4){ return; }
		const cur = this.input();
		// 与当前的名相同:第一列已经是它
		if(given === hanOnly(cur.given)){ this.setState({ candidateDraft: '' }); return; }
		const list = (cur.candidates || []).filter((c)=>c !== given);
		list.unshift(given);
		this.patchChoice({ candidates: list.slice(0, CANDIDATE_MAX) });
		this.setState({ candidateDraft: '' });
	}

	removeCandidate(given){
		const cur = this.input();
		if(this.state.preview === given){ this.setState({ preview: '' }); }
		this.patchChoice({ candidates: (cur.candidates || []).filter((c)=>c !== given) });
	}

	// 星号:不在候选里就加进去,已在候选里再点一下就拿掉(预览照旧开着,可以再点回来)
	toggleCandidate(given){
		const cur = this.input();
		if((cur.candidates || []).indexOf(given) >= 0){
			this.patchChoice({ candidates: (cur.candidates || []).filter((c)=>c !== given) });
			return;
		}
		this.addCandidate(given);
	}

	// 预览:中栏换成这个名(姓与姓的逐字选择照旧);点当前的名 / 「回到」就收起
	setPreview(given){
		const g = hanOnly(given);
		this.setState({ preview: g && g !== hanOnly(this.input().given) ? g : '' });
	}

	// ── 左栏 ──
	renderNameSection(inp, result){
		const s = this.state;
		const chartName = this.chartNameRaw();
		const chartUsable = Array.from(nameFromText(chartName)).length >= 2;
		const shownName = s.source === 'chart' ? chartName : s.free.name;
		const n = Array.from(inp.fullName || '').length;
		const splitValue = inp.split === 1 || inp.split === 2 ? String(inp.split) : 'auto';
		const linked = this.linkedCase();
		const gender = inp.gender || '';
		return (
			<XQSideSection iconName={sideSectionIcon('input')} title="姓名" collapsible={false}>
				<div className="horosa-side-fields-inner horosa-xingming-name">
					<div className="horosa-side-field">
						<Input value={shownName} maxLength={XINGMING_NAME_MAX} placeholder="如:欧阳修" aria-label="姓名" allowClear
							className={`horosa-xingming-name-input ${SCRIPT_KEEP_CLASS}`} onChange={(e)=>this.typeName(e.target.value)} />
					</div>
					{n >= 2 ? (
						<div className="horosa-xingming-split">
							<span className="horosa-xingming-split-parts">
								<span className="horosa-xingming-muted">姓</span><b className={SCRIPT_KEEP_CLASS}>{inp.surname}</b>
								<span className="horosa-xingming-muted">名</span><b className={SCRIPT_KEEP_CLASS}>{inp.given}</b>
							</span>
							<XQSegmented value={splitValue} aria-label="姓的字数" onChange={(e)=>this.setSplit(e.target.value)}
								options={[{ label: '自动', value: 'auto' }, { label: '单姓', value: '1' }, { label: '复姓', value: '2', disabled: n < 3 }]} />
						</div>
					) : null}
					<div className="horosa-side-field">
						<div className="horosa-side-field-label">性别</div>
						<XQSegmented value={gender} aria-label="性别" onChange={(e)=>this.setGender(e.target.value)}
							options={[{ label: '男', value: 'male' }, { label: '女', value: 'female' }, { label: '未定', value: '' }]} />
					</div>
					{s.source === 'chart' ? (
						<div className="horosa-xingming-src" role="status">
							<span className="horosa-xingming-pill is-none">当前命盘</span>
							<span>{!chartUsable ? '当前命盘没有中文姓名,在上面直接填一个。' : (this.chartSaved() ? '逐字选择与候选随这张命盘存。' : '这张命盘未存档:逐字选择与候选只在本次打开有效。')}</span>
						</div>
					) : (
						<Button className="horosa-xingming-usechart" disabled={!chartUsable} onClick={()=>this.useChartName()}>
							{chartUsable ? <>用当前命盘的姓名<span className={`horosa-xingming-usechart-name ${SCRIPT_KEEP_CLASS}`}>{nameFromText(chartName)}</span></> : '当前命盘没有中文姓名'}
						</Button>
					)}
					{linked ? (
						<div className="horosa-xingming-src is-case" role="status">
							<span className="horosa-xingming-pill is-ji">已存</span>
							<span>改动自动存回事盘<b className={`horosa-xingming-quoted ${SCRIPT_KEEP_CLASS}`}>{linked.event || inp.fullName}</b></span>
						</div>
					) : (s.source === 'free' && result.ok ? <div className="horosa-xingming-hint">要留下这个名字与候选:底栏「存为事盘」。</div> : null)}
					{s.caseMsg === 'write' ? <div className="horosa-xingming-msg is-bad" role="alert">没能存回事盘(本机存储写不进),请稍后再改一次。</div> : null}
				</div>
			</XQSideSection>
		);
	}

	// 一字一行:字 · 用的繁体 · 笔画(可手填)· 怎么数的 · 还原。i = 在整串里的序号:叠字(王丽丽)两行同字,React 的 key 要带序号
	renderCharRow(c, i, firstGiven){
		const key = cellKey(c.position, c.ch);
		const b = c.breakdown;
		let how = '';
		let howTitle;   // 一行放不下时鼠标停上去看全(部首那一种有字形节点,另给纯文字)
		if(c.source === 'manual'){ how = `手填 · 康熙 ${c.kangxi === null ? '—' : c.kangxi}`; }
		else if(b && b.kind === 'numeral'){ how = '数字按数值'; }
		else if(b && b.rest === 0){ how = `部首本字 ${b.radicalStrokes}`; }
		// 部首照康熙本字写(是字形本身,不随简繁 / 英文转换)
		else if(b){
			const tail = ` ${b.radicalStrokes} ${b.rest < 0 ? '−' : '+'} ${Math.abs(b.rest)}`;
			how = <><span className={SCRIPT_KEEP_CLASS}>{b.radical}</span>{tail}</>;
			howTitle = `${b.radical}${tail}`;
		}
		else{ how = '查不到,请手填'; }
		if(howTitle === undefined){ howTitle = how; }
		const inp = this.input();
		const touched = c.source === 'manual' || Object.prototype.hasOwnProperty.call(inp.trad || {}, key);
		return (
			<div className={`horosa-xingming-char-row${firstGiven ? ' is-first-given' : ''}`} key={`${key}-${i}`}>
				<span className={`horosa-xingming-char ${SCRIPT_KEEP_CLASS}`}>{c.ch}</span>
				{c.candidates.length > 1 ? (
					<Select size="small" value={c.trad} aria-label={`${c.ch} 的繁体`} className={`horosa-xingming-trad ${SCRIPT_KEEP_CLASS}`}
						onChange={(v)=>this.setTrad(c.position, c.ch, v)}>
						{c.candidates.map((x)=><Option key={x.ch} value={x.ch}>{`${x.ch} ${x.strokes === null ? '—' : x.strokes}`}</Option>)}
					</Select>
				) : <span className={`horosa-xingming-trad-text ${SCRIPT_KEEP_CLASS}`}>{c.trad !== c.ch ? c.trad : ''}</span>}
				<InputNumber size="small" min={1} max={99} precision={0} className="horosa-xingming-strokes" aria-label={`${c.ch} 的笔画`}
					value={c.source === 'manual' ? c.strokes : null} placeholder={c.kangxi === null ? '?' : String(c.kangxi)}
					onChange={(v)=>this.setOverride(c.position, c.ch, v)} />
				<span className="horosa-xingming-how" title={howTitle}>{how}</span>
				{touched ? <Button size="small" className="horosa-xingming-reset" aria-label={`还原 ${c.ch}`} onClick={()=>this.resetChar(c.position, c.ch)}>还原</Button> : <span />}
			</div>
		);
	}

	renderStrokeSection(result){
		const chars = [...(result.surnameChars || []), ...(result.givenChars || [])];
		const firstGiven = (result.surnameChars || []).length;
		return (
			<XQSideSection iconName={sideSectionIcon('list')} title="逐字笔画" storageKey="xingming.strokes" className="horosa-side-input-section">
				<div className="horosa-side-fields-inner horosa-xingming-chars">
					{chars.length ? chars.map((c, i)=>this.renderCharRow(c, i, i === firstGiven && firstGiven > 0)) : <div className="horosa-xingming-hint">填入姓名后逐字列出所用繁体与康熙笔画。</div>}
				</div>
			</XQSideSection>
		);
	}

	renderOptionSection(){
		const s = this.state;
		return (
			<XQSideSection iconName={sideSectionIcon('switches')} title="选项" storageKey="xingming.options" className="horosa-side-input-section">
				<div className="horosa-side-fields-inner">
					<div className="horosa-side-field">
						<div className="horosa-side-field-label">复姓识别</div>
						<Select value={s.surnameMode} onChange={(v)=>this.setOpt({ surnameMode: v })}>
							<Option value="auto">自动认《百家姓》复姓</Option>
							<Option value="single">一律按单姓</Option>
						</Select>
					</div>
				</div>
			</XQSideSection>
		);
	}

	renderInputPanel(inp, result){
		return (
			<div className="horosa-huangji-input-stack horosa-kinastro-input-stack">
				<div>
					<div className="horosa-side-panel-title">姓名设置</div>
					<div className="horosa-side-panel-subtitle">熊崎式五格剖象</div>
				</div>
				{this.renderNameSection(inp, result)}
				{this.renderStrokeSection(result)}
				{this.renderOptionSection()}
			</div>
		);
	}

	// ── 右栏 ──
	gradePill(g, judged = true){
		return <span className={`horosa-xingming-pill ${pillClass(g.grade, judged)}`}>{judged ? gradeLabel(g.grade) : '不论吉凶'}</span>;
	}

	waitText(result){
		if(result.reason === 'foreign'){ return `姓名里有汉字以外的字(${(result.foreign || []).slice(0, 6).join('、')}),本页不算:熊崎原书只按汉字的康熙笔画剖象。`; }
		if(result.reason === 'unknownChar'){ return `查不到笔画的字:${(result.unknown || []).join('、')}。请在左栏「逐字笔画」手填。`; }
		if(this.state.source === 'chart'){ return '当前命盘没有可用的中文姓名。在左栏直接填一个姓名。'; }
		return '在左栏填入姓名(姓和名)后显示。';
	}

	// 解读:四格逐格的数理(各一张卡)· 天格一句 · 三才逐段 · 提醒。五个数在中栏图上已有,这里不再列表
	renderJiedu(result){
		if(!result.ok){ return <div className="horosa-xingming-wait">{this.waitText(result)}</div>; }
		const s = this.state;
		const full = s.detail === 'full';
		const sc = result.sancai;
		const tian = result.ge.tian;
		const rem = reminderLines(result);
		const relCard = (title, e, k)=>(
			<div className="horosa-xingming-card" key={k}>
				<div className="horosa-xingming-card-top">
					<span className="horosa-xingming-card-name">{title}</span>
					<span className="horosa-xingming-card-rel">{e.name}</span>
					{this.gradePill(e)}
				</div>
				<div className="horosa-xingming-card-body">{e.text}</div>
				{e.note ? <div className="horosa-xingming-card-sub">{e.note}</div> : null}
				{e.byRen ? <div className="horosa-xingming-card-sub">{e.byRen}</div> : null}
				{e.byTianDi ? <div className="horosa-xingming-card-sub">{e.byTianDi}</div> : null}
				<div className="horosa-xingming-card-meta">{`原书第 ${e.page} 页`}</div>
			</div>
		);
		return (
			<div className="horosa-xingming-pane">
				<div className="horosa-xingming-pane-head">
					<span className="horosa-xingming-section-title">五格数理</span>
					<XQSegmented value={s.detail} aria-label="释义" onChange={(e)=>this.setOpt({ detail: e.target.value })}
						options={[{ label: '简要', value: 'brief' }, { label: '详细', value: 'full' }]} />
				</div>
				<div className="horosa-xingming-cards">
					{FOUR.map((k)=>{
						const g = result.ge[k];
						return (
							<div className="horosa-xingming-card" key={k}>
								<div className="horosa-xingming-card-top">
									<span className="horosa-xingming-card-name">{GE_LABEL[k]}</span>
									<span className="horosa-xingming-card-num">{g.value}</span>
									{g.reduced !== g.value ? <span className="horosa-xingming-muted">{`按 ${g.reduced} 论`}</span> : null}
									{this.gradePill(g)}
								</div>
								<div className="horosa-xingming-card-body">{g.summary}</div>
								{full ? shuliDetailParts(g).map((t, j)=><div className="horosa-xingming-card-sub" key={j}>{t}</div>) : null}
							</div>
						);
					})}
				</div>
				<div className="horosa-xingming-note">
					{`天格 ${tian.value}${result.wuge.tianJia ? '(含假数 1)' : ''}:祖先传下的数,原书不论吉凶。`}
					{full ? tian.summary : ''}
				</div>
				<div className="horosa-xingming-section-title">三才</div>
				<div className="horosa-xingming-cards">
					{relCard('人格对天格', sc.upper, 'upper')}
					{relCard('人格对地格', sc.lower, 'lower')}
					{sc.whole.map((w)=>relCard('整体', w, w.key))}
					{sc.caveats.map((c, i)=><div className="horosa-xingming-remind" key={`cv${i}`}>{c.text}</div>)}
					{sc.triple ? (
						<div className="horosa-xingming-card">
							<div className="horosa-xingming-card-top">
								<span className="horosa-xingming-card-name">三字配置</span>
								<span className="horosa-xingming-card-rel">{sc.triple.key}</span>
								{this.gradePill(sc.triple)}
							</div>
							<div className="horosa-xingming-card-body">{sc.triple.text}</div>
							<div className="horosa-xingming-card-meta">原书第 154 页</div>
						</div>
					) : null}
				</div>
				<div className="horosa-xingming-section-title">提醒</div>
				{rem.length ? rem.map((r, i)=><div className="horosa-xingming-remind" key={i}>{r}</div>) : <div className="horosa-xingming-note">没有需要特别留意的数。</div>}
				<div className="horosa-xingming-note">{`释义为本软件的概括,吉凶依熊崎健翁《${SHULI_SOURCE.book}》(${SHULI_SOURCE.year})第 ${SHULI_SOURCE.listPages} 页与第 ${SHULI_SOURCE.detailPages} 页;三才依同一作者《${SANCAI_SOURCE.book}》${SANCAI_SOURCE.volume}第 ${SANCAI_SOURCE.pages} 页,原书以数理为主、三才为辅。`}</div>
			</div>
		);
	}

	// 比名:当前的名与各候选并排成列(一行一项);列多了横向滚,行名一列钉住。点列头的名字 = 中栏预览
	renderBiming(inp, result){
		const s = this.state;
		const hasSurname = !!(result.surname || inp.surname);
		const cands = result.ok ? compareCandidates(inp, inp.candidates) : [];
		const cols = result.ok ? [{ given: result.given, r: result, current: true }, ...cands.map((c)=>({ given: c.given, r: c.result, current: false }))] : [];
		const cell = (col, fn)=>(col.r.ok ? fn(col.r) : <span className="horosa-xingming-muted">{col.r.reason === 'unknownChar' ? `查不到笔画:${(col.r.unknown || []).join('、')}` : '无法剖象'}</span>);
		const rel = (e)=><span className="horosa-xingming-cmp-rel"><span>{e.name}</span><span className={`horosa-xingming-pill ${pillClass(e.grade)}`}>{gradeLabel(e.grade)}</span></span>;
		const rows = [
			...FOUR.map((k)=>({ key: k, label: GE_LABEL[k], render: (r)=>(
				<span className="horosa-xingming-cmp-ge"><b style={{ color: gradeColor(r.ge[k].grade) }}>{r.ge[k].value}</b><span className={`horosa-xingming-pill ${pillClass(r.ge[k].grade)}`}>{gradeLabel(r.ge[k].grade)}</span></span>
			) })),
			{ key: 'sancai', label: '三才', render: (r)=>sancaiEls(r.sancai) },
			{ key: 'upper', label: '人格对天格', render: (r)=>rel(r.sancai.upper) },
			{ key: 'lower', label: '人格对地格', render: (r)=>rel(r.sancai.lower) },
			{ key: 'sum', label: '四格', render: (r)=>{
				const nBad = FOUR.filter((k)=>r.ge[k].grade !== 'ji').length;
				return nBad ? <span className="horosa-xingming-pill is-xiong">{`不吉 ${nBad}`}</span> : <span className="horosa-xingming-pill is-ji">全吉</span>;
			} },
		];
		const linked = this.linkedCase();
		const colKey = (c)=>`${c.current ? 'cur' : 'cand'}-${c.given}`;
		const isPrev = (c)=>(c.current ? !s.preview : s.preview === c.given);
		return (
			<div className="horosa-xingming-pane">
				<div className="horosa-xingming-add">
					<Input value={s.candidateDraft} maxLength={4} placeholder="候选的名(不含姓)" aria-label="候选的名" disabled={!hasSurname}
						onChange={(e)=>this.setState({ candidateDraft: e.target.value })} onPressEnter={()=>this.addCandidate(s.candidateDraft)} />
					<Button disabled={!hasSurname || !hanOnly(s.candidateDraft)} onClick={()=>this.addCandidate(s.candidateDraft)}>加入比名</Button>
				</div>
				{!result.ok ? <div className="horosa-xingming-wait">{this.waitText(result)}</div> : (
					<div className="horosa-xingming-cmp-wrap">
						<table className="horosa-xingming-cmp">
							<thead>
								<tr>
									<th scope="col" className="horosa-xingming-cmp-corner" />
									{cols.map((c)=>(
										<th scope="col" key={colKey(c)} className={isPrev(c) ? 'is-preview' : ''}>
											<button type="button" className={`horosa-xingming-cmp-name ${SCRIPT_KEEP_CLASS}`} aria-pressed={isPrev(c)}
												aria-label={c.current ? `看当前的名 ${result.surname}${c.given}` : `在中栏预览 ${result.surname}${c.given}`}
												onClick={()=>this.setPreview(c.current ? '' : c.given)}>{`${result.surname}${c.given}`}</button>
											{c.current ? <span className="horosa-xingming-muted">当前</span> : (
												<Button size="small" className="horosa-xingming-cmp-remove" aria-label={`移除 ${c.given}`} onClick={()=>this.removeCandidate(c.given)}>移除</Button>
											)}
										</th>
									))}
								</tr>
							</thead>
							<tbody>
								{rows.map((row)=>(
									<tr key={row.key}>
										<th scope="row"><span className="horosa-xingming-wrap-en">{row.label}</span></th>
										{cols.map((c)=><td key={colKey(c)} className={isPrev(c) ? 'is-preview' : ''}>{cell(c, row.render)}</td>)}
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
				{result.ok && !cands.length ? <div className="horosa-xingming-note">还没有候选。在上面填一个名,或到「起名」页按笔画挑字。</div> : null}
				<div className="horosa-xingming-note">{s.source === 'chart'
					? (this.chartSaved() ? '候选名单随当前命盘存档。点列头的名字可在中栏看它的五格。' : '当前命盘未存档,候选名单只在本次打开有效。')
					: (linked ? '候选名单随事盘里的这一条自动保存。点列头的名字可在中栏看它的五格。' : '要留下候选名单:底栏「存为事盘」。点列头的名字可在中栏看它的五格。')}</div>
			</div>
		);
	}

	// 起名一种组合都没有时说明为什么:单名时外格只由姓定(单姓 = 两头假数 2;复姓 = 姓首字 + 假数 1),不是吉数就不可能四格全吉;
	// 只因三才筛掉的,提示改「不限」(先确认不限时确实有)
	qimingEmptyText(surnameStrokes, result){
		const s = this.state;
		if(s.pickLen === 1){
			const wai = surnameStrokes.length === 1 ? 2 : surnameStrokes[0] + 1;
			const j = judgeNumber(wai, result.gender);
			if(!j || j.grade !== 'ji'){
				return surnameStrokes.length === 1
					? '单姓单名的外格两头都是假数,恒为 2(凶数),四格不可能全吉。可改选双名。'
					: `复姓单名的外格是姓首字笔画加 1,恒为 ${wai},不是吉数,四格不可能全吉。可改选双名。`;
			}
		}
		if(s.pickSancai === 'noXiong'){
			const any = searchStrokeCombos(surnameStrokes, { givenLen: s.pickLen, maxStroke: PICK_MAX_STROKE, sancai: 'any', gender: result.gender });
			if(any.length){ return '没有四格全吉、三才也不落凶的组合。可把三才改成「不限」再看。'; }
		}
		return '这个姓下没有四格全吉的组合。';
	}

	// 起名:列出四格全吉的笔画组合 → 点一行按笔画列字 → 点字即在中栏预览这个名 → 点星加进比名候选
	renderQiming(inp, result){
		const s = this.state;
		if(!result.ok && !(result.surnameChars && result.surnameChars.length && result.surnameChars.every((c)=>c.strokes !== null))){
			return <div className="horosa-xingming-wait">先有姓(且查得到笔画)才能起名。</div>;
		}
		const surnameStrokes = result.surnameChars.map((c)=>c.strokes);
		const list = searchStrokeCombos(surnameStrokes, { givenLen: s.pickLen, maxStroke: PICK_MAX_STROKE, sancai: s.pickSancai, gender: result.gender });
		const shown = list.slice(0, PICK_ROWS);
		// 点中的行连同当时的姓笔画 / 性别 / 选项记一个签;姓的繁体、手填或性别改了,表换了,旧的点选作废
		const sig = `${surnameStrokes.join('+')}|${result.gender}|${s.pickLen}|${s.pickSancai}`;
		const sel = s.pickSig === sig && s.pickRow >= 0 && s.pickRow < shown.length ? shown[s.pickRow] : null;
		const surname = result.surname;
		const picked = sel ? (s.pickLen === 1 ? s.pickA : (s.pickA && s.pickB ? `${s.pickA}${s.pickB}` : '')) : '';
		const inCands = !!picked && (inp.candidates || []).indexOf(picked) >= 0;
		const pickChar = (slot, ch)=>{
			const a = slot === 'a' ? ch : s.pickA;
			const b = slot === 'b' ? ch : s.pickB;
			const g = s.pickLen === 1 ? a : (a && b ? `${a}${b}` : '');
			this.setState({ pickA: a, pickB: b });
			if(g){ this.setPreview(g); }
		};
		const chipList = (n, value, slot)=>(
			<div className={`horosa-xingming-chips ${SCRIPT_KEEP_CLASS}`}>
				{charsWithStrokes(n).map((ch)=>(
					<button type="button" key={ch} className={`horosa-xingming-chip${value === ch ? ' is-active' : ''}`} aria-pressed={value === ch} onClick={()=>pickChar(slot, ch)}>{ch}</button>
				))}
			</div>
		);
		const resetPick = { pickRow: -1, pickA: '', pickB: '', preview: '' };
		return (
			<div className="horosa-xingming-pane">
				<div className="horosa-xingming-pick-opts">
					<XQSegmented value={String(s.pickLen)} aria-label="名的字数" onChange={(e)=>{ this.setOpt({ pickLen: Number(e.target.value) }); this.setState(resetPick); }}
						options={[{ label: '单名', value: '1' }, { label: '双名', value: '2' }]} />
					<Select size="small" value={s.pickSancai} onChange={(v)=>{ this.setOpt({ pickSancai: v }); this.setState(resetPick); }}>
						<Option value="any">三才不限</Option>
						<Option value="noXiong">三才不落凶</Option>
					</Select>
				</div>
				{list.length ? <div className="horosa-xingming-note">{`姓「${surname}」(${surnameStrokes.join(' + ')} 画)下四格全吉的笔画组合 ${list.length} 种${list.length > PICK_ROWS ? `,列前 ${PICK_ROWS} 种` : ''}。点一行列出可用的字,点字即在中栏预览。`}</div> : null}
				{!list.length ? (
					<div className="horosa-xingming-wait" role="status">{this.qimingEmptyText(surnameStrokes, result)}</div>
				) : null}
				{sel ? (
					<div className="horosa-xingming-pick">
						<div className="horosa-xingming-pick-head">
							<span className="horosa-xingming-section-title">{`笔画 ${sel.given.join(' + ')}`}</span>
							<Button size="small" className="horosa-xingming-pick-close" onClick={()=>this.setState(resetPick)}>收起</Button>
						</div>
						<div className="horosa-xingming-muted">{`第一字 ${sel.given[0]} 画`}</div>
						{chipList(sel.given[0], s.pickA, 'a')}
						{s.pickLen === 2 ? <>
							<div className="horosa-xingming-muted">{`第二字 ${sel.given[1]} 画`}</div>
							{chipList(sel.given[1], s.pickB, 'b')}
						</> : null}
						<div className="horosa-xingming-add">
							<b className={SCRIPT_KEEP_CLASS}>{picked ? `${surname}${picked}` : ''}</b>
							<Button className={`horosa-xingming-star${inCands ? ' is-on' : ''}`} disabled={!picked} onClick={()=>this.toggleCandidate(picked)}
								aria-pressed={inCands} title={inCands ? '再点一下移出候选' : undefined}>
								<XQIcon name="star" /><span>{inCands ? '已在候选' : '加入候选'}</span>
							</Button>
						</div>
						<div className="horosa-xingming-note">笔画按名字位置的缺省繁体数;字义、读音与家族用字请自行斟酌。</div>
					</div>
				) : null}
				{list.length ? <SmallTable rowKey={(r, i)=>`${r.given.join('-')}-${i}`}
					onRowClick={(r, i)=>this.setState({ pickRow: sel && i === s.pickRow ? -1 : i, pickA: '', pickB: '', pickSig: sig, preview: '' })}
					rowStyle={(r, i)=>(sel && i === s.pickRow ? { background: 'var(--horosa-accent-soft)' } : null)}
					// 三才紧跟笔画(四格已全是吉数,区分各组合的主要是三才);表头包一层 horosa-xingming-wrap-en:中文不折行,英文长译名可折两行。
					// 四个数字列不用表格件的 align:'right'(它在右侧另留 14px,四列共 40px,英文六列因此放不下右栏),改由单元格里的块自己右对齐
					columns={[
						{ key: 'given', title: <span className="horosa-xingming-wrap-en">笔画</span>, render: (g)=><span className="horosa-xingming-nowrap">{g.join(' + ')}</span> },
						{ key: 'sc', title: <span className="horosa-xingming-wrap-en">三才</span>, render: (_, r)=><span className="horosa-xingming-nowrap horosa-xingming-pick-sc" title={`${r.sancai.upper.name} · ${r.sancai.lower.name}`} style={{ color: r.sancaiOk ? gradeColor('ji') : gradeColor('xiong') }}>{sancaiEls(r.sancai)}</span> },
						...FOUR.map((k)=>({ key: k, title: <span className="horosa-xingming-wrap-en horosa-xingming-num">{GE_LABEL[k]}</span>, render: (v)=><span className="horosa-xingming-num">{v}</span> })),
					]}
					rows={shown.map((c)=>({ ...c, ren: c.wuge.ren, di: c.wuge.di, wai: c.wuge.wai, zong: c.wuge.zong }))} /> : null}
			</div>
		);
	}

	renderYiju(){
		const card = (title, lines)=>(
			<div className="horosa-xingming-card" key={title}>
				<div className="horosa-xingming-card-top"><span className="horosa-xingming-card-name">{title}</span></div>
				{lines.map((l, i)=><div className="horosa-xingming-card-body" key={i}>{l}</div>)}
			</div>
		);
		return (
			<div className="horosa-xingming-pane horosa-xingming-cards">
				{card('五格', [
					`天格 = 姓的笔画和;人格 = 姓的末字 + 名的首字;地格 = 名的笔画和;总格 = 姓名笔画和;外格 = 总格 − 人格。`,
					'单姓在姓上、单名在名下各补「假数 1」:天格、地格、外格算进去,总格不算。单姓单名的外格因此恒为 2。',
					`依据:熊崎健翁《${SHULI_SOURCE.book}》(${SHULI_SOURCE.year})第 42–43 页。`,
				])}
				{card('笔画', [
					'按康熙字典的笔画:部首按本字计 —— 氵 = 水 4、扌 = 手 4、忄 = 心 4、犭 = 犬 4、艹 = 艸 6、王(玉部)= 玉 5、礻 = 示 5、衤 = 衣 6、月(肉部)= 肉 6、辶 = 辵 7、左阝 = 阜 8、右阝 = 邑 7;数字一至十按数值。',
					'简体先换成繁体再数。姓按《百家姓》的写法(叶 → 葉、后 → 后;复姓照原文,澹台 → 澹臺),名按本软件繁体界面同一套转换;一简对多繁的字可在左栏改,查不到或要按别的数法的可手填。',
					`依据:同书第 46 页。字表由 Unicode 汉字数据库(Unihan ${UNIHAN_VERSION})的部首与部首外笔画推出(一字记了几种归部的,按康熙字典里的位置取),收国标、大五码与日本标准字约一万六千字。`,
				])}
				{card('八十一数', [
					'超过 81 的数减去 80 再查(82 = 2,83 = 3 …)。21、23、33、39 是头领数:男命吉,女命大凶。',
					`依据:同书第 44–45 页的吉凶数表、第 47–53 页简表、第 198–223 页逐数详解。表中释义是本软件的概括,不是原文。`,
				])}
				{card('三才', [
					'天、人、地三格之数按个位配五行(一二木、三四火、五六土、七八金、九十水),看人格对天格、人格对地格的生克,以及天地之间的关系。',
					`依据:熊崎健翁《${SANCAI_SOURCE.book}》${SANCAI_SOURCE.volume}(${SANCAI_SOURCE.year})第 ${SANCAI_SOURCE.pages} 页。原书以数理为主,三才为辅。`,
				])}
				{card('本页不做的', [
					'不按八字喜用神配名字五行,不做生肖姓名学,也不做日文假名名字的笔画:这些不在熊崎原书里。',
				])}
			</div>
		);
	}

	renderTables(inp, result){
		const panes = {
			jiedu: ()=>this.renderJiedu(result),
			biming: ()=>this.renderBiming(inp, result),
			qiming: ()=>this.renderQiming(inp, result),
			yiju: ()=>this.renderYiju(),
		};
		return (
			<Tabs activeKey={this.state.tab} onChange={(key)=>this.setOpt({ tab: key })} tabPosition="top" className="horosa-huangji-tabs horosa-kinastro-tabs horosa-xingming-tabs">
				{XINGMING_TABS.map((item)=>(<TabPane tab={item.label} key={item.key}><div className="horosa-xingming-scroll">{panes[item.key]()}</div></TabPane>))}
			</Tabs>
		);
	}

	// 中栏:预览时上方一条(预览的是谁、加进候选、回到当前的名),下面是那个名的总览 · 五格图 · 三才带
	renderCenter(inp, result){
		const s = this.state;
		let shown = result;
		let bar = null;
		if(s.preview && result.surnameChars && result.surnameChars.length){
			const [c] = compareCandidates(inp, [s.preview]);
			shown = c.result;
			const inCands = (inp.candidates || []).indexOf(s.preview) >= 0;
			bar = (
				<div className="horosa-xingming-preview-bar" role="status">
					<span className="horosa-xingming-pill is-none">预览</span>
					<b className={SCRIPT_KEEP_CLASS}>{`${result.surname}${s.preview}`}</b>
					<span className="horosa-xingming-preview-actions">
						<Button size="small" className={`horosa-xingming-star${inCands ? ' is-on' : ''}`} onClick={()=>this.toggleCandidate(s.preview)}
							aria-pressed={inCands} title={inCands ? '再点一下移出候选' : undefined}>
							<XQIcon name="star" /><span>{inCands ? '已在候选' : '加入候选'}</span>
						</Button>
						<Button size="small" onClick={()=>this.setPreview('')}>{result.given ? <>回到<span className={`horosa-xingming-quoted ${SCRIPT_KEEP_CLASS}`}>{`${result.surname}${result.given}`}</span></> : '收起预览'}</Button>
					</span>
				</div>
			);
		}
		return (
			<div className="horosa-huangji-board-host horosa-kinastro-board-host horosa-xingming-center">
				{bar}
				<XingMingBoard result={shown} emptyText={shown.ok ? '' : this.waitText(shown)} />
			</div>
		);
	}

	renderBottomQuickDock(result){
		return (
			<QuickDockBar
				page="xingming"
				kind="bu"
				className="horosa-huangji-quick-dock horosa-kinastro-quick-dock"
				hasResult={!!(result && result.ok)}
				save={()=>this.saveCase()}
				dispatch={this.props.dispatch}
			/>
		);
	}

	renderTechniqueRail(){
		const tabs = Array.isArray(this.props.techniqueTabs) ? this.props.techniqueTabs : [];
		if(tabs.length <= 1){ return null; }
		return (
			<div className="horosa-kinastro-technique-rail">
				{tabs.map((item)=>(
					<button type="button" key={item.key} className={this.props.activeTechnique === item.key ? 'is-active' : ''}
						onClick={()=>this.props.onTechniqueChange && this.props.onTechniqueChange(item.key)}>{item.label}</button>
				))}
			</div>
		);
	}

	render(){
		const inp = this.input();
		const result = analyzeName(inp);
		const hasRail = Array.isArray(this.props.techniqueTabs) && this.props.techniqueTabs.length > 1;
		return (
			<div className="horosa-huangji-page horosa-astro-redesign horosa-huangji-redesign horosa-kinastro-redesign horosa-kinastro-module-mingother horosa-xingming-page" data-horosa-i18n="xingming mingother" style={{ height: '100%', minHeight: 0, overflow: 'hidden' }}>
				<div className="horosa-astro-layout horosa-astro-redesign-layout horosa-huangji-redesign-layout">
					<div className={`horosa-astro-redesign-grid horosa-huangji-redesign-grid horosa-kinastro-grid${hasRail ? ' has-technique-rail' : ''}`} style={{ position: 'relative' }}>
						<div className="horosa-astro-context-panel horosa-astro-input-panel horosa-huangji-input-panel">{this.renderInputPanel(inp, result)}</div>
						<div className="horosa-chart-stage horosa-chart-stage-redesign horosa-huangji-chart-panel xq-chart-renderer" style={{ position: 'relative' }}>
							{this.renderCenter(inp, result)}
						</div>
						<div className="horosa-inspector-panel horosa-astro-content-panel horosa-huangji-info-panel">
							<div className="horosa-side-panel-heading horosa-huangji-info-heading-main">
								<div>
									<div className="horosa-side-panel-title">姓名学</div>
									<div className="horosa-side-panel-subtitle">五格 · 八十一数 · 三才</div>
								</div>
							</div>
							{this.renderTables(inp, result)}
						</div>
						{this.renderTechniqueRail()}
					</div>
					{this.renderBottomQuickDock(result)}
				</div>
			</div>
		);
	}
}
