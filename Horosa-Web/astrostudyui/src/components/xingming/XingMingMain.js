// 命 · 其他 · 姓名:熊崎式五格剖象(天 / 人 / 地 / 外 / 总)+ 八十一数理 + 三才;比名、选名。
// 与「其他」页其余技法同一版式:左栏姓名与逐字笔画,中栏五格图,右栏页签,最右技法切换,底部快捷栏。
// 来源二选一:当前命盘(读档案里的姓名与性别,只读;逐字选的繁体 / 手填笔画 / 比名候选随该命盘记录存)或自己填。
// 姓名本(xingmingBook):两种来源的姓名都能存进去;打开的那一条是自己填,之后的改动(性别 / 逐字选择 / 候选 / 备注)随改随存。
// 纯前端计算(core/xingmingEngine),AI 挂载无头重算与本页同一份引擎与快照正文(xingmingSnapshot)。
import React, { Component } from 'react';
import { XQSelect as Select, XQTabs as Tabs, XQSideSection, XQInput as Input, XQInputNumber as InputNumber, XQButton as Button, XQSegmented, XQPopconfirm } from '../xq-ui';
import { sideSectionIcon } from '../../constants/sideSectionIcons';
import { SmallTable } from '../astro/AstroExtraCommon';
import { saveModuleAISnapshot, clearModuleAISnapshot } from '../../utils/moduleAiSnapshot';
import { wrapperPropsEqual } from '../../utils/chartUpdateGuard';
import { getLocalChart, upsertLocalChart } from '../../utils/localcharts';
import { SCRIPT_KEEP_CLASS, SCRIPT_APPLIED_EVENT } from '../../utils/scriptMode';
import QuickDockBar from '../common/QuickDockBar';
import XingMingBoard, { gradeColor } from './XingMingBoard';
import { analyzeName, searchStrokeCombos, charsWithStrokes, hanOnly, foreignLetters, judgeNumber, GE_LABEL, GE_KEYS, wxYinYangLabel } from './core/xingmingEngine';
import {
	XINGMING_TABS, XINGMING_PAGE_SETTINGS, CANDIDATE_MAX, normalizeXingmingRecord, splitName, genderOf, nameFromText,
	buildXingmingSnapshotText, compareCandidates, gradeLabel, GENDER_LABEL,
} from './xingmingSnapshot';
import { shuliDetailParts, reminderLines } from './core/xingmingText';
import { SHULI_SOURCE } from './data/shuli81';
import { SANCAI_SOURCE } from './data/sancai';
import { UNIHAN_VERSION } from './data/kangxiStrokes';
import { listBook, findBookEntry, saveBookEntry, removeBookEntry, XINGMING_BOOK_MAX, XINGMING_BOOK_NOTE_MAX } from './xingmingBook';
import './xingming.less';

const { TabPane } = Tabs;
const { Option } = Select;
const FOUR = ['ren', 'di', 'wai', 'zong'];
const PICK_MAX_STROKE = 30;
const PICK_ROWS = 60;
const EMPTY_FREE = { surname: '', given: '', gender: 'male', trad: {}, overrides: {}, candidates: [] };

const cellKey = (position, ch)=>`${position === 'surname' ? 's' : 'g'}:${ch}`;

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
		this.state = {
			...XINGMING_PAGE_SETTINGS.load(),
			source: 'chart',
			free: { ...EMPTY_FREE },
			chartX: {},          // 当前命盘的 record.xingming(未存档的命盘只在本次会话)
			chartKey: '',        // 读 chartX 时的命盘:存档的按记录号,未存档的按姓名(换到另一张未存档的盘要重来)
			candidateDraft: '',
			pickRow: -1, pickA: '', pickB: '', pickSig: '',
			bookId: '',          // 自己填时打开 / 刚存的那一条姓名本编号:姓名仍是那一条时,改动随改随存
			bookMsg: '',         // 存姓名本的结果(saved / updated / full / write / invalid)
			bookTick: 0,
			noteDraft: null,     // 正在改的备注:输入框以它为准(写不进存储时不回退、不吞字),换一条 / 断开时清掉
		};
		this.onSnapRefresh = this.onSnapRefresh.bind(this);
		this.onScriptApplied = this.onScriptApplied.bind(this);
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
		this.saveSnapshot();
	}

	componentWillUnmount(){
		this._mounted = false;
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

	loadChartX(){
		const cid = this.chartCid();
		let x = {};
		if(cid){
			try{ const rec = getLocalChart(cid); x = normalizeXingmingRecord(rec && rec.xingming); }catch(e){ x = {}; }
		}
		this.setState({ chartX: x, chartKey: this.chartKey(), pickRow: -1, pickA: '', pickB: '', bookMsg: '' }, ()=>this.saveSnapshot());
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
			return {
				surname: hanOnly(f.surname), given: hanOnly(f.given), gender: f.gender, trad: f.trad, overrides: f.overrides, candidates: f.candidates, how: 'manual',
				foreign: [...foreignLetters(f.surname), ...foreignLetters(f.given)],
			};
		}
		const fields = this.props.fields || {};
		const x = this.state.chartX || {};
		const name = fields.name ? fields.name.value : '';
		const parts = splitName(name, { split: x.split, surnameMode: this.state.surnameMode });
		return {
			...parts, gender: genderOf(fields.gender ? fields.gender.value : ''), fullName: nameFromText(name),
			trad: x.trad || {}, overrides: x.overrides || {}, candidates: x.candidates || [], split: x.split,
		};
	}

	// 改「逐字选择 / 候选」:按来源写到自填草稿或命盘记录
	patchChoice(patch){
		if(this.state.source === 'free'){
			this.setState({ free: { ...this.state.free, ...patch } }, ()=>{ this.saveSnapshot(); this.autosaveBook(); });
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
		this.setState(patch, ()=>this.saveSnapshot());
	}

	setSource(source){
		// 换来源就与姓名本那一条断开:回到自己填时草稿可能已比本里那条旧(期间在当前命盘下点过「覆盖」),再改不能把旧的盖回去
		this.setState({ source, pickRow: -1, pickA: '', pickB: '', bookMsg: '', bookId: '', noteDraft: null }, ()=>this.saveSnapshot());
	}

	setFree(patch){
		const free = { ...this.state.free, ...patch };
		const next = { free, pickRow: -1, pickA: '', pickB: '', bookMsg: '' };
		// 改了姓名就与姓名本那一条断开(改回原名也不自动连上 —— 改走期间的性别 / 逐字选择不能悄悄写回去);
		// 要再连上:点列表里那一条重新打开
		// 比对时汉字与假名等非汉字的「字」都算(夹进假名后本页不算、界面不再显示「已存」,也就不能再往那一条里存);拉丁字母不算(拼音组字中途)
		const key = (t)=>`${hanOnly(t)}|${foreignLetters(t).join('')}`;
		if(this.state.bookId && (key(free.surname) !== key(this.state.free.surname) || key(free.given) !== key(this.state.free.given))){
			next.bookId = '';
			next.noteDraft = null;
		}
		this.setState(next, ()=>{ this.saveSnapshot(); this.autosaveBook(); });
	}

	// ── 姓名本 ──
	// 自己填、且姓名仍是打开 / 刚存的那一条:那一条;改了姓名就不再连着(不改别的条,也不把这一条改名)
	linkedEntry(){
		if(this.state.source !== 'free' || !this.state.bookId){ return null; }
		const e = findBookEntry(this.state.free.surname, this.state.free.given);
		return e && e.id === this.state.bookId ? e : null;
	}

	autosaveBook(extra){
		const e = this.linkedEntry();
		if(!e){ return; }
		const f = this.state.free;
		// 备注:这次传进来的 → 输入框里正在改的(上次没写进去的不能被别的改动冲掉)→ 本里那条
		const note = extra && typeof extra.note === 'string' ? extra.note : (this.state.noteDraft !== null ? this.state.noteDraft : e.note);
		const next = { ...e, gender: f.gender, trad: f.trad, overrides: f.overrides, candidates: f.candidates, ...(extra || {}), note };
		// 内容没变(例如把姓名改走又改回来)不写:不改「最近改动」的时间,列表次序不跳
		const pick = (x)=>JSON.stringify([x.gender, x.trad || {}, x.overrides || {}, x.candidates || [], x.note || '']);
		if(pick(next) === pick(e)){ return; }
		const r = saveBookEntry(next);
		this.setState({ bookMsg: r.ok ? '' : r.reason, bookTick: this.state.bookTick + 1 });
	}

	// 把现在的姓名(两种来源)存进姓名本:同一姓名已在本里就更新那一条(备注留着)
	saveToBook(){
		const inp = this.input();
		if((inp.foreign || []).length){ this.setState({ bookMsg: 'invalid' }); return; }
		const prev = findBookEntry(inp.surname, inp.given);
		const r = saveBookEntry({ surname: inp.surname, given: inp.given, gender: inp.gender, trad: inp.trad, overrides: inp.overrides, candidates: inp.candidates, note: prev ? prev.note : '' });
		if(!r.ok){ this.setState({ bookMsg: r.reason }); return; }
		const patch = { bookMsg: r.created ? 'saved' : 'updated', noteDraft: null, bookTick: this.state.bookTick + 1 };
		if(this.state.source === 'free'){ patch.bookId = r.entry.id; }
		this.setState(patch);
	}

	openBookEntry(e){
		const free = { surname: e.surname, given: e.given, gender: e.gender, trad: e.trad, overrides: e.overrides, candidates: e.candidates };
		this.setState({ source: 'free', free, bookId: e.id, bookMsg: '', noteDraft: null, candidateDraft: '', pickRow: -1, pickA: '', pickB: '' }, ()=>this.saveSnapshot());
	}

	newFreeName(){
		this.setState({ source: 'free', free: { ...EMPTY_FREE }, bookId: '', bookMsg: '', noteDraft: null, candidateDraft: '', pickRow: -1, pickA: '', pickB: '' }, ()=>this.saveSnapshot());
	}

	deleteBookEntry(e){
		const ok = removeBookEntry(e.id);
		const unlink = ok && this.state.bookId === e.id;
		this.setState({ bookMsg: ok ? '' : 'write', bookId: unlink ? '' : this.state.bookId, noteDraft: unlink ? null : this.state.noteDraft, bookTick: this.state.bookTick + 1 });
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
		// 与当前的名相同:第一张卡已经是它
		if(given === hanOnly(cur.given)){ this.setState({ candidateDraft: '' }); return; }
		const list = (cur.candidates || []).filter((c)=>c !== given);
		list.unshift(given);
		this.patchChoice({ candidates: list.slice(0, CANDIDATE_MAX) });
		this.setState({ candidateDraft: '' });
	}

	removeCandidate(given){
		const cur = this.input();
		this.patchChoice({ candidates: (cur.candidates || []).filter((c)=>c !== given) });
	}

	// ── 左栏 ──
	renderNameSection(inp){
		const s = this.state;
		const fields = this.props.fields || {};
		const chartName = fields.name ? `${fields.name.value || ''}` : '';
		const nChars = Array.from(nameFromText(chartName)).length;
		const splitValue = inp.split === 1 || inp.split === 2 ? String(inp.split) : 'auto';
		return (
			<XQSideSection iconName={sideSectionIcon('input')} title="姓名" collapsible={false}>
				<div className="horosa-side-fields-inner horosa-xingming-name">
					<div className="horosa-side-field">
						<div className="horosa-side-field-label">来源</div>
						<XQSegmented value={s.source} onChange={(e)=>this.setSource(e.target.value)} aria-label="来源"
							options={[{ label: '当前命盘', value: 'chart' }, { label: '自己填', value: 'free' }]} />
					</div>
					{s.source === 'chart' ? (
						<>
							<div className="horosa-xingming-chartname">
								<span className="horosa-xingming-muted">命盘</span>
								<b className={SCRIPT_KEEP_CLASS}>{chartName || '—'}</b>
								<span className="horosa-xingming-muted">{GENDER_LABEL[inp.gender]}</span>
							</div>
							{nChars < 2 ? <div className="horosa-xingming-hint">当前命盘没有中文姓名;改用「自己填」,或在命盘档案里填上姓名。</div> : null}
							{nChars >= 2 ? (
								<div className="horosa-side-field">
									<div className="horosa-side-field-label">姓</div>
									<XQSegmented value={splitValue} aria-label="姓"
										onChange={(e)=>{ const v = e.target.value; this.persistChartX({ ...s.chartX, split: v === 'auto' ? undefined : Number(v) }); }}
										options={[{ label: '自动', value: 'auto' }, { label: '单姓', value: '1' }, { label: '复姓', value: '2', disabled: nChars < 3 }]} />
								</div>
							) : null}
							{!this.chartSaved() && nChars >= 2 ? <div className="horosa-xingming-hint">当前命盘未存档:逐字选择与比名候选只在本次打开有效。在左下角存档这张盘,或存入姓名本。</div> : null}
						</>
					) : (
						<>
							<div className="horosa-xingming-inputs">
								<div className="horosa-side-field">
									<div className="horosa-side-field-label">姓</div>
									<Input value={s.free.surname} maxLength={2} placeholder="如:欧阳" aria-label="姓" onChange={(e)=>this.setFree({ surname: e.target.value })} />
								</div>
								<div className="horosa-side-field">
									<div className="horosa-side-field-label">名</div>
									<Input value={s.free.given} maxLength={4} placeholder="如:修" aria-label="名" onChange={(e)=>this.setFree({ given: e.target.value })} />
								</div>
							</div>
							<div className="horosa-side-field">
								<div className="horosa-side-field-label">性别</div>
								<XQSegmented value={s.free.gender || ''} aria-label="性别" onChange={(e)=>this.setFree({ gender: e.target.value })}
									options={[{ label: '男', value: 'male' }, { label: '女', value: 'female' }, { label: '未定', value: '' }]} />
							</div>
						</>
					)}
				</div>
			</XQSideSection>
		);
	}

	// i = 在整串里的序号:叠字(王丽丽)两行同字,React 的 key 要带序号;选择仍按「位置:字」记,同字一起改
	renderCharRow(c, i){
		const key = cellKey(c.position, c.ch);
		const b = c.breakdown;
		let how = '';
		if(b && b.kind === 'numeral'){ how = '数字按数值'; }
		else if(b && b.rest === 0){ how = `部首本字 ${b.radicalStrokes}`; }
		// 部首照康熙本字写(是字形本身,不随简繁 / 英文转换)
		else if(b){ how = <><span className={SCRIPT_KEEP_CLASS}>{b.radical}</span>{` ${b.radicalStrokes} ${b.rest < 0 ? '−' : '+'} ${Math.abs(b.rest)}`}</>; }
		const inp = this.input();
		const touched = c.source === 'manual' || Object.prototype.hasOwnProperty.call(inp.trad || {}, key);
		return (
			<div className="horosa-xingming-char-row" key={`${key}-${i}`}>
				<span className={`horosa-xingming-char ${SCRIPT_KEEP_CLASS}`}>{c.ch}</span>
				<span className="horosa-xingming-pos">{c.position === 'surname' ? '姓' : '名'}</span>
				{c.candidates.length > 1 ? (
					<Select size="small" value={c.trad} aria-label={`${c.ch} 的繁体`} className={`horosa-xingming-trad ${SCRIPT_KEEP_CLASS}`}
						onChange={(v)=>this.setTrad(c.position, c.ch, v)}>
						{c.candidates.map((x)=><Option key={x.ch} value={x.ch}>{`${x.ch} ${x.strokes === null ? '—' : x.strokes}`}</Option>)}
					</Select>
				) : <span className={`horosa-xingming-trad-text ${SCRIPT_KEEP_CLASS}`}>{c.trad !== c.ch ? `→ ${c.trad}` : ''}</span>}
				<InputNumber size="small" min={1} max={99} precision={0} className="horosa-xingming-strokes" aria-label={`${c.ch} 的笔画`}
					value={c.source === 'manual' ? c.strokes : null} placeholder={c.kangxi === null ? '?' : String(c.kangxi)}
					onChange={(v)=>this.setOverride(c.position, c.ch, v)} />
				<span className="horosa-xingming-how">{c.source === 'manual' ? `手填 · 康熙 ${c.kangxi === null ? '—' : c.kangxi}` : (how || '查不到笔画,请手填')}</span>
				{touched ? <Button size="small" className="horosa-xingming-reset" onClick={()=>this.resetChar(c.position, c.ch)}>还原</Button> : null}
			</div>
		);
	}

	renderStrokeSection(result){
		const chars = [...(result.surnameChars || []), ...(result.givenChars || [])];
		return (
			<XQSideSection iconName={sideSectionIcon('list')} title="逐字笔画" storageKey="xingming.strokes" className="horosa-side-input-section">
				<div className="horosa-side-fields-inner">
					{chars.length ? chars.map((c, i)=>this.renderCharRow(c, i)) : <div className="horosa-xingming-hint">填入姓名后逐字列出所用繁体与康熙笔画。</div>}
					{chars.length ? <div className="horosa-xingming-hint">笔画按康熙字典:部首按本字计(氵 = 水 4、艹 = 艸 6、辶 = 辵 7),一至十按数值;简体先换繁体。一简对多繁的字可在下拉里改,查不到或要按别的数法的可手填。</div> : null}
				</div>
			</XQSideSection>
		);
	}

	// 姓名本:存现在的姓名;已存的那一条显示「自动保存」与备注;下面列出存过的,点开 / 删去(删去先确认)
	renderBookSection(inp, book){
		const s = this.state;
		const surname = hanOnly(inp.surname);
		const given = hanOnly(inp.given);
		// 夹着假名等非汉字的姓名本页不算,也不存(去掉非汉字后会变成另一个名字)
		const ready = !!(surname && given) && Array.from(surname).length <= 2 && Array.from(given).length <= 4 && !(inp.foreign || []).length;
		const existing = ready ? book.find((e)=>e.surname === surname && e.given === given) : null;
		const linked = s.source === 'free' && existing && existing.id === s.bookId ? existing : null;
		const msg = {
			saved: '已存入姓名本', updated: '已更新姓名本里的这一名',
			full: `姓名本已满 ${XINGMING_BOOK_MAX} 条,先删去几条再存`, write: '没能写进本机存储,请稍后再试', invalid: '姓名不完整,存不进',
		}[s.bookMsg] || '';
		const bad = s.bookMsg === 'full' || s.bookMsg === 'write' || s.bookMsg === 'invalid';
		let head = null;
		if(linked){
			head = (
				<>
					<div className="horosa-xingming-book-status"><span className="horosa-xingming-pill is-ji">已存</span><span>改动自动保存</span></div>
					<Input value={s.noteDraft !== null ? s.noteDraft : linked.note} maxLength={XINGMING_BOOK_NOTE_MAX} placeholder="备注(可选)" aria-label="备注"
						onChange={(e)=>{ const note = e.target.value; this.setState({ noteDraft: note }); this.autosaveBook({ note }); }} />
					<Button className="horosa-xingming-book-new" onClick={()=>this.newFreeName()}>新填一个姓名</Button>
				</>
			);
		}else if(ready && existing){
			head = (
				<>
					<div className="horosa-xingming-hint">{`姓名本里已有「${surname}${given}」。`}</div>
					<div className="horosa-xingming-book-actions">
						<Button onClick={()=>this.openBookEntry(existing)}>打开存下的</Button>
						<Button onClick={()=>this.saveToBook()}>用现在的覆盖</Button>
					</div>
				</>
			);
		}else if(ready){
			head = <Button type="primary" className="horosa-xingming-book-save" onClick={()=>this.saveToBook()}>存入姓名本</Button>;
		}
		return (
			<XQSideSection iconName={sideSectionIcon('archive')} title="姓名本" storageKey="xingming.book" className="horosa-side-input-section">
				<div className="horosa-side-fields-inner horosa-xingming-book">
					{head}
					{msg ? <div className={`horosa-xingming-book-msg${bad ? ' is-bad' : ''}`} role="status">{msg}</div> : null}
					<div className="horosa-xingming-book-list">
						{book.length ? book.map((e)=>{
							const r = analyzeName({ surname: e.surname, given: e.given, gender: e.gender, trad: e.trad, overrides: e.overrides });
							const nBad = r.ok ? FOUR.filter((k)=>r.ge[k].grade !== 'ji').length : 0;
							const active = linked && linked.id === e.id;
							const full = `${e.surname}${e.given}`;
							return (
								<div className={`horosa-xingming-book-item${active ? ' is-active' : ''}`} key={e.id}>
									<button type="button" className="horosa-xingming-book-open" onClick={()=>this.openBookEntry(e)} aria-label={`打开 ${full}`} aria-current={active ? 'true' : undefined}>
										<span className="horosa-xingming-book-line">
											<b className={`horosa-xingming-book-name ${SCRIPT_KEEP_CLASS}`}>{full}</b>
											<span className="horosa-xingming-muted">{GENDER_LABEL[e.gender]}</span>
											{r.ok ? (nBad ? <span className="horosa-xingming-pill is-xiong">{`不吉 ${nBad}`}</span> : <span className="horosa-xingming-pill is-ji">四格全吉</span>) : null}
										</span>
										{e.note ? <span className="horosa-xingming-book-note">{e.note}</span> : null}
									</button>
									<XQPopconfirm title={`从姓名本删去「${full}」?`} okText="删去" cancelText="取消" onConfirm={()=>this.deleteBookEntry(e)}>
										<Button size="small" className="horosa-xingming-book-del" aria-label={`删去 ${full}`}>删去</Button>
									</XQPopconfirm>
								</div>
							);
						}) : <div className="horosa-xingming-hint">还没有存下的姓名。</div>}
					</div>
					<div className="horosa-xingming-hint">姓名本存在本机,随全量备份一起带走。</div>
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
					<div className="horosa-side-field">
						<div className="horosa-side-field-label">释义</div>
						<Select value={s.detail} onChange={(v)=>this.setOpt({ detail: v })}>
							<Option value="brief">简要</Option>
							<Option value="full">详细(附吉凶依据与特别数)</Option>
						</Select>
					</div>
				</div>
			</XQSideSection>
		);
	}

	renderInputPanel(inp, result, book){
		return (
			<div className="horosa-huangji-input-stack horosa-kinastro-input-stack">
				<div>
					<div className="horosa-side-panel-title">姓名设置</div>
					<div className="horosa-side-panel-subtitle">熊崎式五格剖象</div>
				</div>
				{this.renderNameSection(inp)}
				{this.renderBookSection(inp, book)}
				{this.renderStrokeSection(result)}
				{this.renderOptionSection()}
			</div>
		);
	}

	// ── 右栏 ──
	gradePill(g, judged = true){
		const cls = !judged ? 'is-none' : (g.grade === 'ji' ? 'is-ji' : (g.grade === 'xiong' || g.grade === 'daxiong' ? 'is-xiong' : 'is-mid'));
		return <span className={`horosa-xingming-pill ${cls}`}>{judged ? gradeLabel(g.grade) : '不论吉凶'}</span>;
	}

	waitText(result){
		if(result.reason === 'foreign'){ return `姓名里有汉字以外的字(${(result.foreign || []).slice(0, 6).join('、')}),本页不算:熊崎原书只按汉字的康熙笔画剖象。`; }
		if(result.reason === 'unknownChar'){ return `查不到笔画的字:${(result.unknown || []).join('、')}。请在左栏「逐字笔画」手填。`; }
		if(this.state.source === 'chart'){ return '当前命盘没有可用的中文姓名。'; }
		return '左栏填入姓和名后显示。';
	}

	renderShuli(result){
		if(!result.ok){ return <div className="horosa-xingming-wait">{this.waitText(result)}</div>; }
		const full = this.state.detail === 'full';
		const rows = GE_KEYS.map((k)=>{
			const g = result.ge[k];
			const jia = (k === 'tian' && result.wuge.tianJia) || (k === 'di' && result.wuge.diJia);
			return { key: k, ge: GE_LABEL[k], value: `${g.value}${g.reduced !== g.value ? ` → ${g.reduced}` : ''}${jia ? '*' : ''}`, wx: wxYinYangLabel(g), g };
		});
		const rem = reminderLines(result);
		return (
			<div className="horosa-xingming-pane">
				<SmallTable rowKey={(r)=>r.key}
					// 格名与五行同一列(「人格 · 阳水」):英文译名长(Personality Grid · Yang Water),四列排不进右栏,合成一列后在词间折行;
					// 格名包一层 horosa-xingming-wrap-en —— 中文不折行,英文可折;五行(Yang Water)整词不拆
					columns={[
						{ key: 'ge', title: <><span className="horosa-xingming-wrap-en">五格</span>{' · '}<span className="horosa-xingming-wrap-en">五行</span></>,
							render: (v, r)=><><span className="horosa-xingming-wrap-en">{v}</span>{' · '}<span className="horosa-xingming-nowrap">{r.wx}</span></> },
						{ key: 'value', title: <span className="horosa-xingming-wrap-en">数</span>, align: 'right' },
						{ key: 'g', title: <span className="horosa-xingming-wrap-en">吉凶</span>, render: (g, r)=>this.gradePill(g, r.key !== 'tian') },
					]}
					rows={rows} />
				{(result.wuge.tianJia || result.wuge.diJia) ? <div className="horosa-xingming-note">* 含假数 1:单姓在姓上、单名在名下各补一。</div> : null}
				<div className="horosa-xingming-cards">
					{FOUR.map((k)=>{
						const g = result.ge[k];
						return (
							<div className="horosa-xingming-card" key={k}>
								<div className="horosa-xingming-card-top">
									<span className="horosa-xingming-card-name">{GE_LABEL[k]}</span>
									<span className="horosa-xingming-card-num">{g.reduced}</span>
									{this.gradePill(g)}
								</div>
								<div className="horosa-xingming-card-body">{g.summary}</div>
								{full ? shuliDetailParts(g).map((t, j)=><div className="horosa-xingming-card-sub" key={j}>{t}</div>) : null}
							</div>
						);
					})}
				</div>
				<div className="horosa-xingming-section-title">提醒</div>
				{rem.length ? rem.map((r, i)=><div className="horosa-xingming-remind" key={i}>{r}</div>) : <div className="horosa-xingming-note">没有需要特别留意的数。</div>}
				<div className="horosa-xingming-verdict" style={{ color: gradeColor(result.summary.allFourJi ? 'ji' : 'xiong') }}>
					{result.summary.allFourJi ? '人格、地格、外格、总格四格都是吉数' : `四格中不吉的:${[...result.summary.bad, ...result.summary.mixed].map((k)=>GE_LABEL[k]).join('、')}`}
				</div>
				<div className="horosa-xingming-note">{`释义为本软件的概括,吉凶依熊崎健翁《${SHULI_SOURCE.book}》(${SHULI_SOURCE.year})第 ${SHULI_SOURCE.listPages} 页与第 ${SHULI_SOURCE.detailPages} 页。天格是祖先传下的数,原书不论吉凶。`}</div>
			</div>
		);
	}

	renderSancai(result){
		if(!result.ok){ return <div className="horosa-xingming-wait">{this.waitText(result)}</div>; }
		const sc = result.sancai;
		const relCard = (title, e)=>(
			<div className="horosa-xingming-card" key={title}>
				<div className="horosa-xingming-card-top">
					<span className="horosa-xingming-card-name">{title}</span>
					<span className="horosa-xingming-card-rel">{e.name}</span>
					{this.gradePill(e)}
				</div>
				<div className="horosa-xingming-card-body">{e.text}</div>
				{e.note ? <div className="horosa-xingming-card-sub">{e.note}</div> : null}
				<div className="horosa-xingming-card-meta">{`原书第 ${e.page} 页`}</div>
			</div>
		);
		return (
			<div className="horosa-xingming-pane">
				<div className="horosa-xingming-sancai-row">
					{['tian', 'ren', 'di'].map((k)=>(
						<div className="horosa-xingming-sancai-cell" key={k}>
							<span className="horosa-xingming-muted">{GE_LABEL[k]}</span>
							<b>{result.ge[k].wx}</b>
							<span className="horosa-xingming-muted">{result.ge[k].value}</span>
						</div>
					))}
				</div>
				<div className="horosa-xingming-cards">
					{relCard('人格对天格', sc.upper)}
					{relCard('人格对地格', sc.lower)}
					{sc.whole.map((w)=>(
						<div className="horosa-xingming-card" key={w.key}>
							<div className="horosa-xingming-card-top">
								<span className="horosa-xingming-card-name">整体</span>
								<span className="horosa-xingming-card-rel">{w.name}</span>
								{this.gradePill(w)}
							</div>
							<div className="horosa-xingming-card-body">{w.text}</div>
							{w.note ? <div className="horosa-xingming-card-sub">{w.note}</div> : null}
							{w.byRen ? <div className="horosa-xingming-card-sub">{w.byRen}</div> : null}
							{w.byTianDi ? <div className="horosa-xingming-card-sub">{w.byTianDi}</div> : null}
							<div className="horosa-xingming-card-meta">{`原书第 ${w.page} 页`}</div>
						</div>
					))}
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
				<div className="horosa-xingming-note">{`五行取各格之数的个位:一二木、三四火、五六土、七八金、九十水。依熊崎健翁《${SANCAI_SOURCE.book}》${SANCAI_SOURCE.volume}第 ${SANCAI_SOURCE.pages} 页;原书以数理为主,三才为辅。`}</div>
			</div>
		);
	}

	renderBiming(inp, result){
		const s = this.state;
		const hasSurname = !!(result.surname || inp.surname);
		const cands = result.ok ? compareCandidates(inp, inp.candidates) : [];
		// 一名一张卡(右栏窄,表格放不下四格 + 三才 + 操作):名字一行,四格数一行,三才配置一行,天人 / 人地生克一行
		const card = (given, r, current)=>(
			<div className="horosa-xingming-card horosa-xingming-bm-card" key={`${current ? 'cur' : 'cand'}-${given}`}>
				<div className="horosa-xingming-card-top">
					<b className={`horosa-xingming-bm-name ${SCRIPT_KEEP_CLASS}`}>{`${result.surname}${given}`}</b>
					{current ? <span className="horosa-xingming-muted">当前</span> : null}
					{r.ok && r.summary.allFourJi ? <span className="horosa-xingming-pill is-ji">四格全吉</span> : null}
					{current ? null : <Button size="small" className="horosa-xingming-bm-remove" aria-label={`移除 ${given}`} onClick={()=>this.removeCandidate(given)}>移除</Button>}
				</div>
				{r.ok ? (
					<>
						<div className="horosa-xingming-bm-nums">
							{FOUR.map((k)=>(
								<span key={k}><span className="horosa-xingming-muted">{GE_LABEL[k]}</span><b style={{ color: gradeColor(r.ge[k].grade) }}>{r.ge[k].value}</b></span>
							))}
						</div>
						<div className="horosa-xingming-card-sub"><span>三才</span>{' '}{sancaiEls(r.sancai)}</div>
						<div className="horosa-xingming-card-sub"><span>{r.sancai.upper.name}</span>{' · '}<span>{r.sancai.lower.name}</span></div>
					</>
				) : <div className="horosa-xingming-card-sub">{r.reason === 'unknownChar' ? `查不到笔画:${(r.unknown || []).join('、')}` : '无法剖象'}</div>}
			</div>
		);
		return (
			<div className="horosa-xingming-pane">
				<div className="horosa-xingming-add">
					<Input value={s.candidateDraft} maxLength={4} placeholder="候选的名(不含姓)" aria-label="候选的名" disabled={!hasSurname}
						onChange={(e)=>this.setState({ candidateDraft: e.target.value })} onPressEnter={()=>this.addCandidate(s.candidateDraft)} />
					<Button disabled={!hasSurname || !hanOnly(s.candidateDraft)} onClick={()=>this.addCandidate(s.candidateDraft)}>加入比名</Button>
				</div>
				{!result.ok ? <div className="horosa-xingming-wait">{this.waitText(result)}</div> : (
					<div className="horosa-xingming-cards">
						{card(result.given, result, true)}
						{cands.map((c)=>card(c.given, c.result, false))}
					</div>
				)}
				<div className="horosa-xingming-note">{this.state.source === 'chart'
					? (this.chartSaved() ? '候选名单随当前命盘存档,备份与导出时一并带走。' : '当前命盘未存档,候选名单只在本次打开有效。')
					: (this.linkedEntry() ? '候选名单随姓名本里的这一条自动保存。' : '「自己填」的候选名单要存入姓名本(左栏)才会保留。')}</div>
			</div>
		);
	}

	// 选名一种组合都没有时说明为什么:单名时外格只由姓定(单姓 = 两头假数 2;复姓 = 姓首字 + 假数 1),不是吉数就不可能四格全吉;
	// 只因三才筛掉的,提示改「不限」(先确认不限时确实有)
	xuanmingEmptyText(surnameStrokes, result){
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

	renderXuanming(inp, result){
		const s = this.state;
		if(!result.ok && !(result.surnameChars && result.surnameChars.length && result.surnameChars.every((c)=>c.strokes !== null))){
			return <div className="horosa-xingming-wait">先有姓(且查得到笔画)才能选名。</div>;
		}
		const surnameStrokes = result.surnameChars.map((c)=>c.strokes);
		const list = searchStrokeCombos(surnameStrokes, { givenLen: s.pickLen, maxStroke: PICK_MAX_STROKE, sancai: s.pickSancai, gender: result.gender });
		const shown = list.slice(0, PICK_ROWS);
		// 点中的行连同当时的姓笔画 / 性别 / 选项记一个签;姓的繁体、手填或性别改了,表换了,旧的点选作废
		const sig = `${surnameStrokes.join('+')}|${result.gender}|${s.pickLen}|${s.pickSancai}`;
		const sel = s.pickSig === sig && s.pickRow >= 0 && s.pickRow < shown.length ? shown[s.pickRow] : null;
		const surname = result.surname;
		const preview = sel ? (s.pickLen === 1 ? s.pickA : (s.pickA && s.pickB ? `${s.pickA}${s.pickB}` : '')) : '';
		const chipList = (n, value, onPick)=>(
			<div className={`horosa-xingming-chips ${SCRIPT_KEEP_CLASS}`}>
				{charsWithStrokes(n).map((ch)=>(
					<button type="button" key={ch} className={`horosa-xingming-chip${value === ch ? ' is-active' : ''}`} onClick={()=>onPick(ch)}>{ch}</button>
				))}
			</div>
		);
		return (
			<div className="horosa-xingming-pane">
				<div className="horosa-xingming-pick-opts">
					<XQSegmented value={String(s.pickLen)} aria-label="名的字数" onChange={(e)=>{ this.setOpt({ pickLen: Number(e.target.value) }); this.setState({ pickRow: -1, pickA: '', pickB: '' }); }}
						options={[{ label: '单名', value: '1' }, { label: '双名', value: '2' }]} />
					<Select size="small" value={s.pickSancai} onChange={(v)=>{ this.setOpt({ pickSancai: v }); this.setState({ pickRow: -1, pickA: '', pickB: '' }); }}>
						<Option value="any">三才不限</Option>
						<Option value="noXiong">三才不落凶</Option>
					</Select>
				</div>
				{list.length ? <div className="horosa-xingming-note">{`姓「${surname}」(${surnameStrokes.join(' + ')} 画)下,人格、地格、外格、总格都是吉数的名字笔画组合共 ${list.length} 种${list.length > PICK_ROWS ? `,列前 ${PICK_ROWS} 种` : ''}。三才列是天、人、地三格的五行,配置里没有凶的标成吉色。点一行列出该笔画的常用字(国标一级字)。`}</div> : null}
				{!list.length ? (
					<div className="horosa-xingming-wait" role="status">{this.xuanmingEmptyText(surnameStrokes, result)}</div>
				) : null}
				{list.length ? <SmallTable rowKey={(r, i)=>`${r.given.join('-')}-${i}`}
					onRowClick={(r, i)=>this.setState({ pickRow: sel && i === s.pickRow ? -1 : i, pickA: '', pickB: '', pickSig: sig })}
					rowStyle={(r, i)=>(sel && i === s.pickRow ? { background: 'var(--horosa-accent-soft)' } : null)}
					// 三才紧跟笔画(四格已全是吉数,区分各组合的主要是三才);表头包一层 horosa-xingming-wrap-en:中文不折行,英文长译名可折两行
					columns={[
						{ key: 'given', title: <span className="horosa-xingming-wrap-en">笔画</span>, render: (g)=><span className="horosa-xingming-nowrap">{g.join(' + ')}</span> },
						{ key: 'sc', title: <span className="horosa-xingming-wrap-en">三才</span>, render: (_, r)=><span className="horosa-xingming-nowrap" title={`${r.sancai.upper.name} · ${r.sancai.lower.name}`} style={{ color: r.sancaiOk ? gradeColor('ji') : gradeColor('xiong') }}>{sancaiEls(r.sancai)}</span> },
						...FOUR.map((k)=>({ key: k, title: <span className="horosa-xingming-wrap-en">{GE_LABEL[k]}</span>, align: 'right' })),
					]}
					rows={shown.map((c)=>({ ...c, ren: c.wuge.ren, di: c.wuge.di, wai: c.wuge.wai, zong: c.wuge.zong }))} /> : null}
				{sel ? (
					<div className="horosa-xingming-pick">
						<div className="horosa-xingming-section-title">{`第一字 ${sel.given[0]} 画`}</div>
						{chipList(sel.given[0], s.pickA, (ch)=>this.setState({ pickA: ch }))}
						{s.pickLen === 2 ? <>
							<div className="horosa-xingming-section-title">{`第二字 ${sel.given[1]} 画`}</div>
							{chipList(sel.given[1], s.pickB, (ch)=>this.setState({ pickB: ch }))}
						</> : null}
						<div className="horosa-xingming-add">
							<b className={SCRIPT_KEEP_CLASS}>{preview ? `${surname}${preview}` : ''}</b>
							<Button disabled={!preview} onClick={()=>this.addCandidate(preview)}>加入比名</Button>
						</div>
						<div className="horosa-xingming-note">笔画按名字位置的缺省繁体数;字义、读音与家族用字请自行斟酌。</div>
					</div>
				) : null}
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
					'简体先换成繁体再数。姓按《百家姓》的写法(叶 → 葉、后 → 后;复姓照原文,澹台 → 澹臺),名按本软件繁体界面同一套转换;一简对多繁的字可在左栏改。',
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
			shuli: this.renderShuli(result),
			sancai: this.renderSancai(result),
			biming: this.renderBiming(inp, result),
			xuanming: this.renderXuanming(inp, result),
			yiju: this.renderYiju(),
		};
		return (
			<Tabs activeKey={this.state.tab} onChange={(key)=>this.setOpt({ tab: key })} tabPosition="top" className="horosa-huangji-tabs horosa-kinastro-tabs horosa-xingming-tabs">
				{XINGMING_TABS.map((item)=>(<TabPane tab={item.label} key={item.key}><div className="horosa-xingming-scroll">{panes[item.key]}</div></TabPane>))}
			</Tabs>
		);
	}

	renderBottomQuickDock(result){
		return (
			<QuickDockBar
				page="xingming"
				className="horosa-huangji-quick-dock horosa-kinastro-quick-dock"
				hasResult={!!(result && result.ok)}
				note={()=>{ if(this.props.dispatch){ this.props.dispatch({ type: 'astro/openDrawer', payload: { key: 'memo' } }); } }} dispatch={this.props.dispatch}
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
						<div className="horosa-astro-context-panel horosa-astro-input-panel horosa-huangji-input-panel">{this.renderInputPanel(inp, result, listBook())}</div>
						<div className="horosa-chart-stage horosa-chart-stage-redesign horosa-huangji-chart-panel xq-chart-renderer" style={{ position: 'relative' }}>
							<div className="horosa-huangji-board-host horosa-kinastro-board-host" style={{ width: '100%', height: '100%' }}>
								<XingMingBoard result={result} emptyText={result.ok ? '' : this.waitText(result)} />
							</div>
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
