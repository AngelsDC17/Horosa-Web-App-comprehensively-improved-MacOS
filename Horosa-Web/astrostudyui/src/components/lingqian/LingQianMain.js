// 灵签 · 三栏主组件(左栏 求签 / 显示 / 问事 · 中栏 签筒与签题 · 右栏 解签 / 分类 / 典故 / 出处)。
// 🔴 宿主范式 = CnYiBuMain 每个子页只渲染一次 → 自出三栏(照同页邻居 LingQiMain)。
// 🔴 签是【冻结值】:摇出 / 查出即冻结(签谱 + 签号 + 求签经过),改时地 / 显示只刷渲染,绝不重求;存档原样回放。
// 🔴 签文照原书字形保真;「文字」档只换屏上字形(典籍页同一套转换,字数不变),存档与发给 AI 的仍是原文;
//    签文容器挂 horosa-script-keep,界面简繁 / 英文切换不改签文。
import React, { Component, createRef } from 'react';
import { wrapperPropsEqual } from '../../utils/chartUpdateGuard';
import { XQSideSection, XQSegmented, XQInput as Input, XQInputNumber as InputNumber, XQButton as Button, XQSwitch as Switch, XQSelect as Select, XQCheckbox } from '../xq-ui';
import { Tabs, Tag } from 'antd';
import { rareSafeText } from '../../utils/rareChars';
import { loadDianjiScriptView, DIANJI_SCRIPT_VIEWS } from '../../utils/dianjiScriptView';
import { drawLingqian, resolveLingqianSeed, JIAO_MODES, JIAO_FACES } from './core/lingqianCast';
import {
	buildLingqianSnapshotText, findLingqianSet, findLingqianSign, lingqianOrdinal, lingqianSetLabel,
	lingqianCategory, lingqianHighlightRanges, lingqianNoteText,
	LINGQIAN_SET_META, LINGQIAN_SET_KEYS, DEFAULT_LINGQIAN_SET, LINGQIAN_JIE_META, DEFAULT_LINGQIAN_VISIBLE,
	LINGQIAN_CATEGORY_OPTIONS, LINGQIAN_FENLEI_LABEL, LINGQIAN_VISIBLE_LABELS,
} from './lingqianSnapshot';
import { saveModuleAISnapshot, clearModuleAISnapshot } from '../../utils/moduleAiSnapshot';
import { SCRIPT_KEEP_CLASS } from '../../utils/scriptMode';
import { openKentangCaseDrawer, getKentangSavedCasePayload } from '../../utils/kentangCaseSave';
import { definePageSettings } from '../../utils/pageSettingsStore';
import SpaceTimePanel, { buildDateTimeFromFields } from '../comp/SpaceTimePanel';
import { sideSectionIcon } from '../../constants/sideSectionIcons';
import { ownedBoxSizeRef, narrowBoardVars } from '../../utils/boxSizeVars';
import {
	subscribeRemoteNongli, timePatchFromDateTime, geoPatchFromRec, snapshotMetaFromFields, buildQiKeTimeLines,
} from '../../utils/divinationTimeDraft';

const TabPane = Tabs.TabPane;
const Option = Select.Option;
// 摇签动画时长(与样式里 horosa-lingqian-shake 的 0.9s 同值;到点才撤 is-shaking)
const SHAKE_MS = 900;
// 签筒里画几支签(只是画面)
const TUBE_STICKS = 9;

// 排盘设置跨会话保留(全站单源件)。签谱 / 确认方式 / 种子来源 / 文字 / 问类 / 显示项是口径;
// 签号、手动种子、所问是每一签的输入,不进。「手动」种子来源不进候选(与灵棋、塔罗同口径)。
export const LINGQIAN_PAGE_SETTINGS = definePageSettings('horosa.lingqian.settings.v1', {
	set: { label: '签谱', def: DEFAULT_LINGQIAN_SET, oneOf: LINGQIAN_SET_KEYS.slice() },
	jiao: { label: '掷筊确认', def: 'one', oneOf: JIAO_MODES.map((m)=>m.value) },
	seedMode: { label: '种子来源', def: 'random', oneOf: ['random', 'time_seed'] },
	display: { label: '文字', def: 'hans', oneOf: DIANJI_SCRIPT_VIEWS.map((v)=>v.value) },
	category: { label: '问类', def: 'general', oneOf: LINGQIAN_CATEGORY_OPTIONS.map((o)=>o.value) },
	visible: { label: '显示项', type: 'map', keys: Object.keys(DEFAULT_LINGQIAN_VISIBLE).reduce((acc, k)=>{ acc[k] = { def: DEFAULT_LINGQIAN_VISIBLE[k] }; return acc; }, {}) },
});

class LingQianMain extends Component {
	shouldComponentUpdate(nextProps, nextState){
		if(nextState !== this.state){ return true; }
		return !wrapperPropsEqual(this.props, nextProps);
	}

	constructor(p){
		super(p);
		const stored = LINGQIAN_PAGE_SETTINGS.load();
		this.state = {
			set: DEFAULT_LINGQIAN_SET, jiao: 'one', seedMode: 'random', display: 'hans', category: 'general',
			...stored,
			visible: { ...DEFAULT_LINGQIAN_VISIBLE, ...(stored.visible || {}) },
			no: null, rounds: [], origin: null,   // origin: 'cast' 摇出 / 'manual' 手动查签 / 'case' 载自事盘
			castJiao: null,   // 这一签求得时的掷筊确认方式(随签冻结;之后改左栏档位只管下一次求签)
			shaking: false, manualPick: false, pickNo: 1,
			manualSeed: null, lastSeed: '',
			question: '', conv: null,
			localFields: null,   // [自由起盘] 时间地点草稿(null = 跟主命盘;只作占时记录,恒不参与求签)
		};
		this.rootRef = createRef();
		this.shakeTimer = null;
		this.convSeq = 0;
		this.onTimeChanged = this.onTimeChanged.bind(this);
		this.changeGeo = this.changeGeo.bind(this);
		this.doCast = this.doCast.bind(this);
	}
	componentDidMount(){
		// 占时农历远程回包后重存快照(与灵棋同一条桥契约)
		this._unsubNongli = subscribeRemoteNongli(()=>{
			this.forceUpdate();
			if(this.state.no){ this.saveSnap(); }
		});
		if(typeof window !== 'undefined'){
			this._onSnapRefresh = (evt)=>{
				if(!evt || !evt.detail || evt.detail.module !== 'lingqian' || !this.state.no){ return; }
				const t = this.buildSnapshot();
				if(t){ saveModuleAISnapshot('lingqian', t); evt.detail.snapshotText = t; }
			};
			window.addEventListener('horosa:refresh-module-snapshot', this._onSnapRefresh);
		}
		this.loadConv(this.state.display);
		this.restoreFromCurrentCase(true);
	}
	componentWillUnmount(){
		this.convSeq += 1;
		if(this._unsubNongli){ this._unsubNongli(); }
		if(typeof window !== 'undefined' && this._onSnapRefresh){
			window.removeEventListener('horosa:refresh-module-snapshot', this._onSnapRefresh);
		}
		if(this.shakeTimer !== null){ clearTimeout(this.shakeTimer); this.shakeTimer = null; }
	}
	componentDidUpdate(prev, prevState){
		if(prev.value !== this.props.value && this.state.no){ this.saveSnap(); }
		if(prev.fields !== this.props.fields && this.props.fields){ this.restoreFromCurrentCase(); }
		if(prevState && (prevState.no !== this.state.no || prevState.set !== this.state.set) && typeof this.props.onResultChange === 'function'){
			this.props.onResultChange();
		}
	}

	// 显示字形:按档异步取换字函数(只认最新一次)
	loadConv(view){
		this.convSeq += 1;
		const mySeq = this.convSeq;
		loadDianjiScriptView(view).then((fn)=>{
			if(mySeq !== this.convSeq){ return; }
			this.setState({ conv: fn || null });
		});
	}

	setPersisted(key, val, thenSnap){
		this.setState({ [key]: val }, ()=>{ if(thenSnap && this.state.no){ this.saveSnap(); } });
		LINGQIAN_PAGE_SETTINGS.save({ [key]: val });
		if(key === 'display'){ this.loadConv(val); }
	}
	setVisible(k, on){
		this.setState({ visible: { ...this.state.visible, [k]: on } }, ()=>{ if(this.state.no){ this.saveSnap(); } });
		LINGQIAN_PAGE_SETTINGS.saveMapEntry('visible', k, on);
	}
	// 换签谱:已求得的签属于原签谱,换谱即清空(签号在另一套里是另一支签),AI 快照槽一并清掉;
	// 手动查签开着时按框里的签号在新签谱里重查
	changeSet(key){
		LINGQIAN_PAGE_SETTINGS.save({ set: key });
		const set = findLingqianSet(key);
		const pickNo = Math.min(this.state.pickNo || 1, set ? set.count : 1);
		clearModuleAISnapshot('lingqian');
		this.setState({ set: key, no: null, rounds: [], origin: null, castJiao: null, lastSeed: '', pickNo }, ()=>{
			if(this.state.manualPick){ this.pick(pickNo); }
		});
	}

	// ── 时地(只作占时记录;恒不重求) ──
	activeFields(){ return this.state.localFields || this.props.fields || {}; }
	onTimeChanged(value){
		const dt = value && value.time;
		if(!dt){ return; }
		const base = this.state.localFields || this.props.fields || {};
		this.setState({ localFields: { ...base, ...timePatchFromDateTime(dt) } }, ()=>{ if(this.state.no){ this.saveSnap(); } });
	}
	changeGeo(rec){
		const base = this.state.localFields || this.props.fields || {};
		this.setState({ localFields: { ...base, ...geoPatchFromRec(rec, base) } }, ()=>{ if(this.state.no){ this.saveSnap(); } });
	}

	// ── 求签(两入口:摇签 doCast / 手动查签 pick;皆冻结) ──
	currentSet(){ return findLingqianSet(this.state.set); }
	doCast(){
		if(this.state.shaking || this.state.manualPick){ return; }
		const set = this.currentSet();
		if(!set){ return; }
		const seed = resolveLingqianSeed(this.state.seedMode, this.state.manualSeed, this.activeFields());
		const r = drawLingqian(seed, { count: set.count, jiao: this.state.jiao });
		const reduce = (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
		if(this.shakeTimer !== null){ clearTimeout(this.shakeTimer); }
		this.setState({ no: r.no, rounds: r.rounds, origin: 'cast', castJiao: this.state.jiao, lastSeed: `${seed}`, shaking: !reduce }, ()=>{
			this.saveSnap();
			if(reduce){ return; }
			this.shakeTimer = setTimeout(()=>{ this.shakeTimer = null; this.setState({ shaking: false }); }, SHAKE_MS);
		});
	}
	pick(n){
		const set = this.currentSet();
		// 签号框清空时回传 null:不当作第一签,等用户输入
		if(n === null || n === undefined || `${n}`.trim() === ''){ return; }
		let v = Math.floor(Number(n));
		if(!set || !Number.isFinite(v)){ return; }
		v = Math.max(1, Math.min(set.count, v));
		this.setState({ pickNo: v, no: v, rounds: [], origin: 'manual', castJiao: null, lastSeed: '' }, ()=>this.saveSnap());
	}
	// 开手动查签:已有一支签就把签号框对到它、不顶掉;还没求签才按框里的签号查
	toggleManualPick(on){
		if(on && this.state.no){
			this.setState({ manualPick: true, pickNo: this.state.no });
			return;
		}
		this.setState({ manualPick: !!on }, ()=>{ if(on){ this.pick(this.state.pickNo || 1); } });
	}
	clickReproduce(){
		if(!this.state.lastSeed){ return; }
		this.setState({ seedMode: 'manual', manualSeed: this.state.lastSeed });
	}

	// ── 快照 / 事盘 ──
	currentSign(){ return this.state.no ? findLingqianSign(this.state.set, this.state.no) : null; }
	buildSnapshot(){
		return buildLingqianSnapshotText({
			set: this.state.set, no: this.state.no, rounds: this.state.rounds, jiao: this.frozenJiao(),
			manualPick: this.state.origin === 'manual',
			question: this.state.question, category: this.state.category, visible: this.state.visible,
			timeLines: buildQiKeTimeLines(this.activeFields()),
		});
	}
	// 这一签的确认方式:求得时冻结的那一档(载自事盘的照存档);手动查签没有掷筊,沿用当前档只作说明
	frozenJiao(){ return this.state.castJiao || this.state.jiao; }
	saveSnap(){
		const t = this.buildSnapshot();
		if(t){ saveModuleAISnapshot('lingqian', t, snapshotMetaFromFields(this.activeFields(), { source: 'react', savedAt: Date.now() })); }
	}
	restoreFromCurrentCase(force){
		const saved = getKentangSavedCasePayload('lingqian');
		const p = saved && saved.payload;
		if(!p || !p.set || !findLingqianSign(p.set, p.no)){ return false; }
		if(!force && this.lastRestoredCaseId === saved.caseVersion){ return !!this.state.no; }
		const o = p.options && typeof p.options === 'object' ? p.options : {};
		this.lastRestoredCaseId = saved.caseVersion;
		this.setState({
			set: p.set, no: p.no, rounds: Array.isArray(p.rounds) ? p.rounds : [],
			origin: o.manualPick ? 'manual' : 'case', shaking: false, manualPick: false, pickNo: p.no,
			lastSeed: o.seed !== undefined && o.seed !== null ? `${o.seed}` : '',
			jiao: o.jiao || this.state.jiao,
			castJiao: o.jiao || null,
			// 种子来源随档(灵棋同口径):存档是手动种子才切到手动并带回那段种子;空种子的手动档不切
			seedMode: (o.seedMode === 'manual' && !(o.seed !== undefined && o.seed !== null && `${o.seed}` !== '')) ? this.state.seedMode : (o.seedMode || this.state.seedMode),
			manualSeed: (o.seedMode === 'manual' && o.seed !== undefined && o.seed !== null && `${o.seed}` !== '') ? `${o.seed}` : this.state.manualSeed,
			display: o.display || this.state.display,
			question: o.question || '',
			category: o.category || this.state.category,
			visible: { ...DEFAULT_LINGQIAN_VISIBLE, ...(o.visible || {}) },
			localFields: null,
		}, ()=>this.saveSnap());
		if(o.display && o.display !== this.state.display){ this.loadConv(o.display); }
		return true;
	}
	clickSaveCase(){
		if(!this.state.no){ return; }
		openKentangCaseDrawer({
			dispatch: this.props.dispatch,
			fields: this.activeFields(),
			module: 'lingqian',
			label: '灵签',
			payload: {
				options: {
					jiao: this.frozenJiao(),
					seedMode: this.state.seedMode,
					seed: this.state.lastSeed,
					manualPick: this.state.origin === 'manual',
					question: this.state.question,
					category: this.state.category,
					display: this.state.display,
					visible: { ...this.state.visible },
					timeLines: buildQiKeTimeLines(this.activeFields()),
				},
				set: this.state.set,
				no: this.state.no,                       // 🔴 冻结签号(重算只回放,绝不重求)
				rounds: this.state.rounds.slice(),
				snapshot: this.buildSnapshot(),
			},
		});
	}
	getQuickDockConfig(){
		return {
			hasResult: !!this.state.no,
			primary: { key: 'cast', label: '求签', onClick: ()=>this.doCast() },
			save: ()=>this.clickSaveCase(),
		};
	}

	// ── 文字:显示字形 + 罕见字回退 + 问类高亮(区间按原文算,换字形字数不变) ──
	shown(str){
		const s = `${str || ''}`;
		return this.state.conv ? this.state.conv(s) : s;
	}
	rich(text, keyPrefix){
		const src = `${text || ''}`;
		if(!src){ return null; }
		const shown = this.shown(src);
		const ranges = lingqianHighlightRanges(src, this.state.category);
		if(!ranges.length){ return rareSafeText(shown); }
		const out = [];
		let at = 0;
		ranges.forEach(([a, b], i)=>{
			if(a > at){ out.push(<span key={`${keyPrefix}-t${i}`}>{rareSafeText(shown.slice(at, a))}</span>); }
			out.push(<mark key={`${keyPrefix}-m${i}`} className="horosa-lingqian-mark">{rareSafeText(shown.slice(a, b))}</mark>);
			at = b;
		});
		if(at < shown.length){ out.push(<span key={`${keyPrefix}-tail`}>{rareSafeText(shown.slice(at))}</span>); }
		return out;
	}
	paragraphs(text, keyPrefix){
		return `${text || ''}`.split('\n').filter(Boolean).map((line, i)=><p key={`${keyPrefix}-${i}`}>{this.rich(line, `${keyPrefix}-${i}`)}</p>);
	}

	/** 左栏 */
	field(label, node, hint, row){
		return (
			<label className={`horosa-huangji-select-field${row ? ' horosa-heluo-switch-field' : ' is-wide'}`} key={label}>
				<span>{label}</span>
				{node}
				{hint ? <em className="horosa-guice-hint">{hint}</em> : null}
			</label>
		);
	}
	renderControls(){
		const s = this.state;
		const fields = this.activeFields();
		const set = this.currentSet();
		return (
			<>
			<XQSideSection iconName={sideSectionIcon('time')} title="时间与地点" collapsible={false}>
				<SpaceTimePanel
					fields={fields}
					value={buildDateTimeFromFields(fields)}
					onTimeChange={this.onTimeChanged}
					onGeoChange={this.changeGeo}
				/>
			</XQSideSection>
			<XQSideSection iconName={sideSectionIcon('target')} title="求签" storageKey="lingqian.cast" className="horosa-side-input-section">
				<div className="horosa-xlr-controls horosa-cnx-controls">
					{this.field('签谱', (
						<Select size="small" style={{ width: '100%' }} dropdownMatchSelectWidth={false} value={s.set}
							onChange={(v)=>this.changeSet(v)}>
							{LINGQIAN_SET_KEYS.map((k)=><Option key={k} value={k} title={LINGQIAN_SET_META[k] ? LINGQIAN_SET_META[k].note : ''}>{lingqianSetLabel(k)}</Option>)}
						</Select>
					), set ? `共 ${set.count} 签` : null)}
					{this.field('掷筊确认', (
						<XQSegmented value={s.jiao} disabled={s.manualPick}
							onChange={(e)=>this.setPersisted('jiao', e.target.value)}
							options={JIAO_MODES.map((m)=>({ value: m.value, label: m.label }))} />
					), s.jiao === 'none' ? '落出哪支就是哪支' : '不得圣筊则签放回重求')}
					{this.field('种子来源', (
						<XQSegmented value={s.seedMode} disabled={s.manualPick}
							onChange={(e)=>this.setPersisted('seedMode', e.target.value)}
							options={[{ value: 'random', label: '随机' }, { value: 'time_seed', label: '时间' }, { value: 'manual', label: '手动' }]} />
					), s.seedMode === 'time_seed' ? '同一分钟同种子,可复现' : null)}
					{s.seedMode === 'manual' && !s.manualPick ? this.field('手动种子',
						<Input size="small" style={{ width: '100%' }} value={s.manualSeed === undefined || s.manualSeed === null ? '' : `${s.manualSeed}`}
							onChange={(e)=>this.setState({ manualSeed: e.target.value })} placeholder="任意数字或文字" />) : null}
					<div className="horosa-lingqian-actions">
						<Button type="primary" size="small" className="horosa-lingqian-cast-btn" block
							disabled={s.manualPick || s.shaking} onClick={this.doCast}>求 签</Button>
						<div className="horosa-lingqian-actions-row">
							<Button size="small" disabled={!s.lastSeed} onClick={()=>this.clickReproduce()}>锁定复现</Button>
							<Button size="small" disabled={!s.no} onClick={()=>this.clickSaveCase()}>保存</Button>
						</div>
					</div>
					{s.lastSeed ? <div className="horosa-lingqian-seed-hint"><i>种子</i><code>{s.lastSeed}</code></div> : null}
					{this.field('手动查签', <Switch size="small" checked={s.manualPick} onChange={(v)=>this.toggleManualPick(v)} />,
						s.manualPick ? '在庙里已求得签,按签号查签文' : null, true)}
					{s.manualPick ? this.field('签号', (
						<InputNumber size="small" min={1} max={set ? set.count : 1} style={{ width: '100%' }}
							value={s.pickNo} onChange={(v)=>this.pick(v)} />
					), set ? `1–${set.count}` : null) : null}
				</div>
			</XQSideSection>
			<XQSideSection iconName={sideSectionIcon('display')} title="显示" storageKey="lingqian.display" className="horosa-side-input-section">
				<div className="horosa-xlr-controls horosa-cnx-controls">
					{this.field('文字', (
						<XQSegmented value={s.display}
							onChange={(e)=>this.setPersisted('display', e.target.value)}
							options={DIANJI_SCRIPT_VIEWS.map((v)=>({ value: v.value, label: v.label }))} />
					), s.display === 'orig' ? '照原书字形' : null)}
					<div className="horosa-guazhan-set-group">
						<div className="horosa-guazhan-set-subhead">显示项</div>
						<div className="horosa-lingqian-vis-grid">
							{Object.keys(LINGQIAN_VISIBLE_LABELS).map((k)=>(
								<XQCheckbox key={k} checked={s.visible[k] !== false} onChange={(e)=>this.setVisible(k, e.target.checked)}>{LINGQIAN_VISIBLE_LABELS[k]}</XQCheckbox>
							))}
						</div>
					</div>
				</div>
			</XQSideSection>
			<XQSideSection iconName={sideSectionIcon('input')} title="问事" storageKey="lingqian.ask" className="horosa-side-input-section">
				<div className="horosa-xlr-controls horosa-cnx-controls">
					{this.field('所问之事', <Input size="small" placeholder="所占何事(入快照)" value={s.question}
						onChange={(e)=>this.setState({ question: e.target.value })}
						onBlur={()=>{ if(this.state.no){ this.saveSnap(); } }} />)}
					{this.field('问类', (
						<Select size="small" style={{ width: '100%' }} dropdownMatchSelectWidth={false} value={s.category}
							onChange={(v)=>this.setPersisted('category', v, true)}>
							{LINGQIAN_CATEGORY_OPTIONS.map((o)=><Option key={o.value} value={o.value}>{o.label}</Option>)}
						</Select>
					), s.category !== 'general' ? '签文中相关词句将高亮' : null)}
				</div>
			</XQSideSection>
			</>
		);
	}

	/** 中栏:签筒 + 签题 */
	renderTube(){
		const s = this.state;
		const sticks = [];
		for(let i = 0; i < TUBE_STICKS; i++){ sticks.push(<span key={i} className="horosa-lingqian-tube-stick" style={{ '--i': i }} />); }
		return (
			<div className={`horosa-lingqian-tube${s.shaking ? ' is-shaking' : ''}`} aria-hidden="true">
				<div className="horosa-lingqian-tube-sticks">{sticks}</div>
				<div className="horosa-lingqian-tube-body"><span>签</span></div>
			</div>
		);
	}
	renderJiao(){
		const s = this.state;
		const last = s.rounds.length ? s.rounds[s.rounds.length - 1] : null;
		if(!last || !last.throws.length){ return null; }
		return (
			<div className="horosa-lingqian-jiao">
				{last.throws.map((f, i)=>(
					<span key={i} className={`horosa-lingqian-jiao-pill is-${f}`} title={JIAO_FACES[f] ? JIAO_FACES[f].tip : ''}>{JIAO_FACES[f] ? JIAO_FACES[f].label : f}</span>
				))}
			</div>
		);
	}
	renderCenter(){
		const s = this.state;
		const set = this.currentSet();
		const sign = this.currentSign();
		return (
			<div className="horosa-lingqian-board" ref={ownedBoxSizeRef(this, 'board', narrowBoardVars)}>
				<div className="horosa-cnx-board-header">
					<div>
						<div className="horosa-cnx-board-title">灵签 · {lingqianSetLabel(s.set)}</div>
						<div className="horosa-cnx-board-kicker">{set ? `${LINGQIAN_SET_META[set.key] ? LINGQIAN_SET_META[set.key].note : set.book}` : ''}</div>
					</div>
					{sign ? <span className="horosa-cnx-board-badge">{lingqianOrdinal(sign.no)}</span>
						: <span className="horosa-cnx-board-badge is-idle">未求签</span>}
				</div>
				<div className="horosa-lingqian-stage">
					{this.renderTube()}
					{sign ? (
						<div className="horosa-lingqian-stick-drawn">
							<span>{lingqianOrdinal(sign.no)}</span>
						</div>
					) : null}
				</div>
				{sign ? (
					<div className="horosa-lingqian-result-band">
						<div className="horosa-lingqian-result-main">
							<span className="horosa-lingqian-result-ordinal">{lingqianOrdinal(sign.no)}</span>
							{sign.grade ? <span className="horosa-lingqian-result-grade">{this.shown(sign.grade)}</span> : null}
							{sign.stems ? <span className={`horosa-lingqian-result-stems ${SCRIPT_KEEP_CLASS}`}>{this.shown(sign.stems)}</span> : null}
						</div>
						{sign.story ? <div className={`horosa-lingqian-result-story ${SCRIPT_KEEP_CLASS}`}>{rareSafeText(this.shown(sign.story))}</div> : null}
						<div className={`horosa-lingqian-verse ${SCRIPT_KEEP_CLASS}`}>
							{sign.verse.length ? sign.verse.map((v, i)=><div key={i}>{this.rich(v, `v${i}`)}</div>) : <div className="horosa-lingqian-missing">本签原书无签诗</div>}
						</div>
						<div className="horosa-lingqian-result-sub">
							{this.renderJiao()}
							{s.origin === 'case' ? <Tag className="horosa-lingqian-origin-tag">载自事盘</Tag> : null}
							{s.origin === 'manual' ? <Tag className="horosa-lingqian-origin-tag">手动查签</Tag> : null}
						</div>
						{s.origin === 'cast' && s.rounds.length > 1 ? <div className="horosa-lingqian-rounds">{`第 ${s.rounds.length} 轮才算数:前 ${s.rounds.length - 1} 轮未得圣筊,签放回重求`}</div> : null}
					</div>
				) : (
					<div className="horosa-lingqian-empty-hint">
						{s.jiao !== 'none'
							? '左栏「求签」摇出一支签,再掷筊请示 —— 不得圣筊就把签放回重求;已在庙里求得签的,开「手动查签」按签号查签文。'
							: '左栏「求签」摇出一支签;已在庙里求得签的,开「手动查签」按签号查签文。'}
					</div>
				)}
			</div>
		);
	}

	/** 右栏 */
	renderAux(){
		const s = this.state;
		const set = this.currentSet();
		const sign = this.currentSign();
		const wait = (txt)=><div className="horosa-cnx-wait">{txt}</div>;
		const card = (title, body, extra, key, plain)=>(
			<div className="horosa-cnx-vcard horosa-lingqian-vcard" key={key || (typeof title === 'string' ? title : 'card')}>
				<div className="horosa-cnx-vcard-top">
					<span className="horosa-cnx-vcard-name">{title}</span>
					{extra || null}
				</div>
				<div className={plain ? 'horosa-cnx-body' : `horosa-cnx-body ${SCRIPT_KEEP_CLASS}`}>{body}</div>
			</div>
		);
		const cat = lingqianCategory(s.category);
		const jieCards = sign ? LINGQIAN_JIE_META.filter((m)=>sign[m.key] && s.visible[m.key] !== false) : [];
		const fenleiKeys = sign && sign.fenlei ? Object.keys(sign.fenlei) : [];
		const askedFenlei = fenleiKeys.filter((k)=>cat.fenlei.indexOf(k) >= 0);
		return (
			<Tabs size="small" className="horosa-xlr-aux horosa-cnx-aux horosa-lingqian-aux">
				<TabPane tab="解签" key="jie">
					{!sign ? wait('求签后显示签诗的各家解说。') : <>
						{jieCards.map((m)=>card(m.label, this.paragraphs(sign[m.key], m.key), null, m.key))}
						{!jieCards.length ? <div className="horosa-cnx-note">{set && set.fields.length ? '解签各段已在左栏关闭,或本签原书缺。' : '本签谱原书只有签诗,没有解签文字。'}</div> : null}
					</>}
				</TabPane>
				<TabPane tab="分类" key="fenlei">
					{!sign ? wait('求签后按所问之类显示分类断。') : (s.visible.fenlei === false
						? <div className="horosa-cnx-note">分类断显示已在左栏关闭。</div>
						: (!fenleiKeys.length ? <div className="horosa-cnx-note">本签没有分类断。</div> : (
							<div className="horosa-lingqian-fenlei">
								{askedFenlei.concat(fenleiKeys.filter((k)=>askedFenlei.indexOf(k) < 0)).map((k)=>(
									<div key={k} className={`horosa-lingqian-fenlei-row${askedFenlei.indexOf(k) >= 0 ? ' is-asked' : ''}`}>
										<b>{LINGQIAN_FENLEI_LABEL[k] || k}</b>
										<span className={SCRIPT_KEEP_CLASS}>{rareSafeText(this.shown(sign.fenlei[k]))}</span>
									</div>
								))}
							</div>
						)))}
				</TabPane>
				<TabPane tab="典故" key="gushi">
					{!sign ? wait('求签后显示签题典故。') : (s.visible.gushi === false
						? <div className="horosa-cnx-note">典故显示已在左栏关闭。</div>
						: <>
							{sign.story ? card('签题', <p>{rareSafeText(this.shown(sign.story))}</p>) : null}
							{sign.gushi ? card('故事', this.paragraphs(sign.gushi, 'gushi')) : <div className="horosa-cnx-note">本签没有故事记载。</div>}
						</>)}
				</TabPane>
				<TabPane tab="出处" key="source">
					{set ? card(<span className={SCRIPT_KEEP_CLASS}>{set.book}</span>, (
						<div className="horosa-lingqian-source">
							<p className={SCRIPT_KEEP_CLASS}>{set.source.edition || ''}</p>
							<p>许可:{set.source.license}</p>
							{set.source.sourceUrl ? <p className="horosa-lingqian-url">{set.source.sourceUrl}</p> : null}
						</div>
					), <span className="horosa-cnx-vcard-meta">{`共 ${set.count} 签`}</span>, 'source', true) : null}
					{sign && Array.isArray(sign.notes) && sign.notes.length ? card('校记', (
						<div className="horosa-lingqian-notes">
							{sign.notes.map((n, i)=><p key={i}>{rareSafeText(this.shown(lingqianNoteText(n.v)))}</p>)}
						</div>
					), <span className="horosa-cnx-vcard-meta">录本原样</span>) : null}
				</TabPane>
			</Tabs>
		);
	}

	render(){
		const slot = this.props.slot;
		if(slot === 'controls'){ return this.renderControls(); }
		if(slot === 'center'){ return <div className="horosa-huangji-page horosa-lingqian-page horosa-huangji-redesign" data-horosa-i18n='lingqian cnyibu'>{this.renderCenter()}</div>; }
		if(slot === 'aux'){ return <div className="horosa-huangji-page horosa-lingqian-page horosa-huangji-redesign" data-horosa-i18n='lingqian cnyibu'>{this.renderAux()}</div>; }
		return (
			<div className="horosa-huangji-page horosa-xlr-page horosa-lingqian-page horosa-astro-redesign horosa-huangji-redesign" data-horosa-i18n='lingqian cnyibu' ref={this.rootRef}
				style={{ height: this.props.height || '100%', minHeight: 0, display: 'flex', flexDirection: 'column' }}>
				<div className="horosa-astro-layout horosa-astro-redesign-layout horosa-huangji-redesign-layout">
					<div className="horosa-astro-redesign-grid horosa-huangji-redesign-grid">
						<div className="horosa-astro-context-panel horosa-astro-input-panel horosa-huangji-input-panel">
							<div className="horosa-side-panel-heading">
								<div>
									<div className="horosa-side-panel-title">灵签设置</div>
									<div className="horosa-side-panel-subtitle">签谱 · 掷筊 · 问类</div>
								</div>
							</div>
							{this.renderControls()}
						</div>
						<div className="horosa-chart-stage horosa-chart-stage-redesign horosa-huangji-chart-panel xq-chart-renderer">
							<div className="horosa-huangji-board-host">{this.renderCenter()}</div>
						</div>
						<div className="horosa-inspector-panel horosa-astro-content-panel horosa-huangji-info-panel">
							<div className="horosa-side-panel-heading horosa-huangji-info-heading-main">
								<div>
									<div className="horosa-side-panel-title">签文</div>
									<div className="horosa-side-panel-subtitle">解签 · 分类 · 典故 · 出处</div>
								</div>
							</div>
							{this.renderAux()}
						</div>
					</div>
				</div>
			</div>
		);
	}
}
export default LingQianMain;
