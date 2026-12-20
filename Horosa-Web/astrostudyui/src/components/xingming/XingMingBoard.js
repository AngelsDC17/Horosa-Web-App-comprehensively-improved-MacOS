// 姓名中栏图:五格剖象 —— 姓名竖排(单姓上 / 单名下补假数 1 的虚框),逐字标笔画;
// 右侧括线标天格 / 地格(同一列)与人格(外一列),左侧括线标外格,底部总格。
// 颜色只用主题变量(吉 / 凶 / 参半与全站五行色),切明暗不用重画。字形格挂 horosa-script-keep:显示的是数笔画用的那个字,界面简繁 / 英文都不改它。
// 图上方是总览(姓名、性别、四格吉凶计数、三才、特别数 —— 先看结论),下方是三才带(天 → 人 → 地 三格五行与相生相克);都是 HTML,会折行、随界面语言换字。
import React from 'react';
import { SCRIPT_KEEP_CLASS, toDisplayScript } from '../../utils/scriptMode';
import { GE_LABEL } from './core/xingmingEngine';
import { gradeLabel, GENDER_LABEL } from './xingmingSnapshot';

const COL_X = 0;         // 字列中心(画布按内容收紧,原点随意)
const BOX = 64;          // 字框边长
const PITCH = 80;        // 字框间距

// 格名标注三行里最宽的一行(按字数估:汉字 15、其余 8;数值 17 一位)—— 画布按它收紧。
// 量的是界面上实际显示的字(英文档下格名是 Heavenly Grid 这类长词),不量中文原文,英文档下标注才不出画布
const SCOPE = 'xingming mingother';
function gradeText(key, g){ return key !== 'tian' ? gradeLabel(g.grade) : '不论吉凶'; }
function subText(key, g){ return `${g.wx} · ${gradeText(key, g)}`; }
function textW(str, cjk, other){ return Array.from(toDisplayScript(str, SCOPE)).reduce((w, ch)=>w + (/[\u3000-\u9fff\uf900-\ufaff]/.test(ch) ? cjk : other), 0); }
export function labelWidth(key, g){
	return Math.max(textW(GE_LABEL[key], 16, 9), String(g.value).length * 17, textW(subText(key, g), 15, 8));
}
const TEXT = 'var(--horosa-text)';
const SOFT = 'var(--horosa-text-soft)';
const LINE = 'var(--horosa-border-strong)';
const ACCENT = 'var(--horosa-accent)';

// 五行色:与八字 / 六壬等页同一组全站令牌(亮暗两套)
const WX_TOKEN = { 木: 'wood', 火: 'fire', 土: 'earth', 金: 'metal', 水: 'water' };
export function wxColor(wx){ return WX_TOKEN[wx] ? `var(--horosa-bazi-${WX_TOKEN[wx]})` : SOFT; }

export function gradeColor(grade, judged = true){
	if(!judged){ return SOFT; }
	if(grade === 'ji'){ return 'var(--horosa-jx-ji)'; }
	if(grade === 'xiong' || grade === 'daxiong'){ return 'var(--horosa-jx-xiong)'; }
	return 'var(--horosa-jx-other)';
}

// 竖排的格:[{ kind: 'jia' | 'char', info }]
export function boardCells(result){
	const cells = [];
	if(result.wuge.tianJia){ cells.push({ kind: 'jia', group: 'surname' }); }
	result.surnameChars.forEach((c)=>cells.push({ kind: 'char', group: 'surname', info: c }));
	result.givenChars.forEach((c)=>cells.push({ kind: 'char', group: 'given', info: c }));
	if(result.wuge.diJia){ cells.push({ kind: 'jia', group: 'given' }); }
	return cells;
}

function bracket(x, y1, y2, dir){
	// dir = 1:括口朝左(在字列右侧);-1:括口朝右(在字列左侧)
	const tick = 10 * dir;
	return <path d={`M ${x - tick} ${y1} H ${x} V ${y2} H ${x - tick}`} fill="none" stroke={LINE} strokeWidth={1.5} />;
}

function geLabel(x, y, key, g, anchor = 'start'){
	const judged = key !== 'tian';
	const color = gradeColor(g.grade, judged);
	return (
		<g key={key}>
			<text x={x} y={y - 18} fontSize={16} fill={SOFT} textAnchor={anchor}>{GE_LABEL[key]}</text>
			<text x={x} y={y + 11} fontSize={30} fill={color} textAnchor={anchor} style={{ fontVariantNumeric: 'tabular-nums' }}>{g.value}</text>
			<text x={x} y={y + 33} fontSize={15} textAnchor={anchor}>
				<tspan fill={wxColor(g.wx)} fontWeight={700}>{g.wx}</tspan>
				<tspan fill={SOFT}>{' · '}</tspan>
				<tspan fill={color}>{gradeText(key, g)}</tspan>
			</text>
		</g>
	);
}

function WugeSvg({ result }){
	const cells = boardCells(result);
	const top = 0;
	const yOf = (i)=>top + i * PITCH + PITCH / 2;   // 第 i 格中心
	const firstGiven = cells.findIndex((c)=>c.group === 'given');
	const lastSurname = firstGiven - 1;
	const surnameIdx = cells.map((c, i)=>(c.group === 'surname' ? i : -1)).filter((i)=>i >= 0);
	const givenIdx = cells.map((c, i)=>(c.group === 'given' ? i : -1)).filter((i)=>i >= 0);
	const half = BOX / 2;
	const ge = result.ge;
	const xA = COL_X + half + Math.max(52, 8 + Math.max(textW('假数', 14, 8), 22) + 14);    // 天 / 地格括线(让开字框右边的笔画数 / 假数)
	const xB = xA + 12 + Math.max(labelWidth('tian', ge.tian), labelWidth('di', ge.di)) + 22;   // 人格括线(让开天 / 地格的标注)
	const xL = COL_X - half - 20;    // 外格括线
	const tianY1 = yOf(surnameIdx[0]) - half + 4;
	const tianY2 = yOf(surnameIdx[surnameIdx.length - 1]) + half - 4;
	const diY1 = yOf(givenIdx[0]) - half + 4;
	const diY2 = yOf(givenIdx[givenIdx.length - 1]) + half - 4;
	const renY1 = yOf(lastSurname);
	const renY2 = yOf(firstGiven);
	const waiY1 = yOf(0);
	const waiY2 = yOf(cells.length - 1);
	const bottom = yOf(cells.length - 1) + half;
	// 画布收紧到内容:中栏窄时整图按比例放大到能放下的最大,不留大片空白
	const pad = 16;
	const vx = Math.min(xL - 12 - labelWidth('wai', ge.wai), COL_X - 96) - pad;
	const vy = top - 30;
	const vw = (xB + 12 + labelWidth('ren', ge.ren) + pad) - vx;
	const vh = (bottom + 72 + 40 + pad) - vy;
	return (
		<svg role="img" aria-label="姓名五格图" className="horosa-plain-text-board horosa-xingming-board" viewBox={`${vx} ${vy} ${vw} ${vh}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style={{ display: 'block', maxHeight: '100%' }}>
			{cells.map((c, i)=>{
				const y = yOf(i);
				if(c.kind === 'jia'){
					return (
						<g key={`jia-${i}`}>
							<rect x={COL_X - half} y={y - half} width={BOX} height={BOX} rx={6} fill="none" stroke={LINE} strokeDasharray="5 4" />
							<text x={COL_X} y={y} textAnchor="middle" dominantBaseline="central" fontSize={26} fill={SOFT}>1</text>
							<text x={COL_X + half + 8} y={y} dominantBaseline="central" fontSize={14} fill={SOFT}>假数</text>
						</g>
					);
				}
				const info = c.info;
				const manual = info.source === 'manual';
				return (
					<g key={`ch-${i}`}>
						<rect x={COL_X - half} y={y - half} width={BOX} height={BOX} rx={6} fill="var(--horosa-accent-soft)" stroke={LINE} />
						<text className={SCRIPT_KEEP_CLASS} x={COL_X} y={y} textAnchor="middle" dominantBaseline="central" fontSize={40} fill={TEXT}>{info.trad}</text>
						<text x={COL_X + half + 8} y={y} dominantBaseline="central" fontSize={18} fill={manual ? ACCENT : SOFT} style={{ fontVariantNumeric: 'tabular-nums' }}>{info.strokes}</text>
					</g>
				);
			})}
			{bracket(xA, tianY1, tianY2, 1)}
			{geLabel(xA + 12, (tianY1 + tianY2) / 2, 'tian', ge.tian)}
			{bracket(xA, diY1, diY2, 1)}
			{geLabel(xA + 12, (diY1 + diY2) / 2, 'di', ge.di)}
			{bracket(xB, renY1, renY2, 1)}
			{geLabel(xB + 12, (renY1 + renY2) / 2, 'ren', ge.ren)}
			{bracket(xL, waiY1, waiY2, -1)}
			{geLabel(xL - 12, (waiY1 + waiY2) / 2, 'wai', ge.wai, 'end')}
			<line x1={COL_X - 96} x2={COL_X + 96} y1={bottom + 22} y2={bottom + 22} stroke={LINE} strokeWidth={1.5} />
			{geLabel(COL_X, bottom + 72, 'zong', ge.zong, 'middle')}
		</svg>
	);
}

const FOUR = ['ren', 'di', 'wai', 'zong'];
const FLAG_LABEL = { shortLife: '短命数', destruction: '破坏数' };

// 四格里命中的特别数:短命 / 破坏数标凶;头领数男命为吉,不标 —— 女命标「女命大凶」,性别未定标中性的「按男命判」(同右栏提醒的口径)
function heroFlags(result){
	const out = [];
	const seen = new Set();
	const push = (key, label, cls)=>{ if(!seen.has(key)){ seen.add(key); out.push({ key, label, cls }); } };
	FOUR.forEach((k)=>{
		const f = result.ge[k].flags || [];
		f.forEach((x)=>{ if(FLAG_LABEL[x]){ push(x, FLAG_LABEL[x], 'is-flag'); } });
		if(f.includes('femaleXiong')){ push('leader', '头领数 · 女命大凶', 'is-flag'); }
		else if(f.includes('leader') && !result.gender){ push('leader', '头领数 · 按男命判', 'is-mid is-dashed'); }
	});
	return out;
}

// 三才一句话:人格对天格、人格对地格、整体配置里有凶就是「有凶」;全吉为「吉」;其余(含原书断为平的)为「平」
export function sancaiVerdict(sc){
	if(!sc){ return null; }
	const grades = [sc.upper.grade, sc.lower.grade, ...sc.whole.map((w)=>w.grade)];
	if(grades.some((g)=>g === 'xiong' || g === 'daxiong')){ return { cls: 'is-xiong', label: '有凶' }; }
	if(grades.every((g)=>g === 'ji')){ return { cls: 'is-ji', label: '吉' }; }
	return { cls: 'is-mid', label: '平' };
}

// 总览:姓名(数笔画用的字形)与输入的写法、性别、复姓时姓怎么拆;右边四格吉凶计数、三才与命中的特别数
function Hero({ result }){
	const chars = [...result.surnameChars, ...result.givenChars];
	const shown = chars.map((c)=>c.trad).join('');
	const typed = `${result.surname}${result.given}`;
	const ge = result.ge;
	const count = (pred)=>FOUR.filter((k)=>pred(ge[k].grade)).length;
	const ji = count((g)=>g === 'ji');
	const xiong = count((g)=>g === 'xiong' || g === 'daxiong');
	const ban = FOUR.length - ji - xiong;
	const flags = heroFlags(result);
	const sc = result.sancai;
	const scv = sancaiVerdict(sc);
	return (
		<div className="horosa-xingming-hero">
			<div className="horosa-xingming-hero-name">
				<span className={`horosa-xingming-hero-shown ${SCRIPT_KEEP_CLASS}`}>{shown}</span>
				<span className="horosa-xingming-hero-meta">
					{shown !== typed ? <span className={SCRIPT_KEEP_CLASS}>{typed}</span> : null}
					<span>{result.gender ? GENDER_LABEL[result.gender] : '性别未定'}</span>
					{result.compound ? <span>{`复姓「${result.surname}」`}</span> : null}
				</span>
			</div>
			<div className="horosa-xingming-hero-stats">
				{result.summary.allFourJi ? <span className="horosa-xingming-pill is-ji">四格全吉</span> : (
					<span className="horosa-xingming-hero-count">
						<span className="horosa-xingming-muted">四格</span>
						<span className="horosa-xingming-pill is-ji">{`吉 ${ji}`}</span>
						{xiong ? <span className="horosa-xingming-pill is-xiong">{`凶 ${xiong}`}</span> : null}
						{ban ? <span className="horosa-xingming-pill is-mid">{`参半 ${ban}`}</span> : null}
					</span>
				)}
				{sc ? (
					<span className="horosa-xingming-hero-count">
						<span className="horosa-xingming-muted">三才</span>
						<span className="horosa-xingming-sancai">
							{[sc.tian, sc.ren, sc.di].map((w, i)=><span key={i} className="horosa-xingming-sancai-el" style={{ color: wxColor(w) }}>{w}</span>)}
						</span>
						<span className={`horosa-xingming-pill ${scv.cls}`}>{scv.label}</span>
					</span>
				) : null}
				{flags.map((f)=><span key={f.key} className={`horosa-xingming-pill ${f.cls}`}>{f.label}</span>)}
			</div>
		</div>
	);
}

// 三才带:上一行是天 → 人 → 地 三格的五行(全站五行色),格与格之间的连线表示生克 —— 相生实线、相克虚线、同性双线,箭头指向被生 / 被克的一格;
// 下面逐行写两段关系与整体配置的名称和原书吉凶。名称放在连线下面时,窄中栏(尤其英文)一栏只剩二三十像素、字被拆碎,所以分行写
const UPPER_DIR = { tianShengRen: ['sheng', 1], renShengTian: ['sheng', -1], tianKeRen: ['ke', 1], renKeTian: ['ke', -1], same: ['same', 0] };
const LOWER_DIR = { renShengDi: ['sheng', 1], diShengRen: ['sheng', -1], renKeDi: ['ke', 1], diKeRen: ['ke', -1], same: ['same', 0] };
function pillClass(grade){
	if(grade === 'ji'){ return 'is-ji'; }
	if(grade === 'xiong' || grade === 'daxiong'){ return 'is-xiong'; }
	return 'is-mid';
}
function Seal({ k, g }){
	return (
		<div className="horosa-xingming-seal" style={{ '--horosa-xingming-el': wxColor(g.wx) }}>
			<span className="horosa-xingming-seal-ring">{g.wx}</span>
			<span className="horosa-xingming-seal-label">{GE_LABEL[k]}</span>
		</div>
	);
}
function Link({ rel, dir }){
	const [kind, way] = dir || ['same', 0];
	return (
		<div className={`horosa-xingming-link is-${kind}`} title={rel.name} aria-hidden="true">
			<span className={`horosa-xingming-link-line${way > 0 ? ' to-right' : (way < 0 ? ' to-left' : '')}`} />
		</div>
	);
}
function RelRow({ lead, rel }){
	return (
		<div className="horosa-xingming-strip-rel">
			{lead ? <span className="horosa-xingming-muted">{lead}</span> : null}
			<span>{rel.name}</span>
			<span className={`horosa-xingming-pill ${pillClass(rel.grade)}`}>{gradeLabel(rel.grade)}</span>
		</div>
	);
}
function SancaiStrip({ result }){
	const sc = result.sancai;
	const ge = result.ge;
	return (
		<div className="horosa-xingming-strip">
			<div className="horosa-xingming-strip-title">三才</div>
			<div className="horosa-xingming-strip-row">
				<Seal k="tian" g={ge.tian} />
				<Link rel={sc.upper} dir={UPPER_DIR[sc.upper.key]} />
				<Seal k="ren" g={ge.ren} />
				<Link rel={sc.lower} dir={LOWER_DIR[sc.lower.key]} />
				<Seal k="di" g={ge.di} />
			</div>
			<div className="horosa-xingming-strip-rels">
				<RelRow rel={sc.upper} />
				<RelRow rel={sc.lower} />
				{sc.whole.map((w)=><RelRow key={w.key} lead="整体" rel={w} />)}
			</div>
		</div>
	);
}

export default function XingMingBoard({ result, emptyText }){
	// 还排不出五格时只有一句说明:用 HTML 段落(会折行),不画进 SVG —— 英文长句与「查不到笔画」清单在 SVG 里一行放不下
	if(!result || !result.ok){
		return <div className="horosa-xingming-board-empty" role="status">{emptyText || '填入姓名后显示五格'}</div>;
	}
	return (
		<div className="horosa-xingming-stage">
			<Hero result={result} />
			<div className="horosa-xingming-stage-svg"><WugeSvg result={result} /></div>
			{result.sancai ? <SancaiStrip result={result} /> : null}
		</div>
	);
}
