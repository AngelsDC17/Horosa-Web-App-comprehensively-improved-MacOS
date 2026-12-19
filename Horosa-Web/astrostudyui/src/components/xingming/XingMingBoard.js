// 姓名中栏图:五格剖象 —— 姓名竖排(单姓上 / 单名下补假数 1 的虚框),逐字标笔画;
// 右侧括线标天格 / 地格(同一列)与人格(外一列),左侧括线标外格,底部总格。
// 颜色只用主题变量(吉 / 凶 / 参半),切明暗不用重画。字形格挂 horosa-script-keep:显示的是数笔画用的那个字,界面简繁 / 英文都不改它。
import React from 'react';
import { SCRIPT_KEEP_CLASS, toDisplayScript } from '../../utils/scriptMode';
import { GE_LABEL } from './core/xingmingEngine';
import { gradeLabel } from './xingmingSnapshot';

const COL_X = 0;         // 字列中心(画布按内容收紧,原点随意)
const BOX = 64;          // 字框边长
const PITCH = 80;        // 字框间距

// 格名标注三行里最宽的一行(按字数估:汉字 15、其余 8;数值 17 一位)—— 画布按它收紧。
// 量的是界面上实际显示的字(英文档下格名是 Heavenly Grid 这类长词),不量中文原文,英文档下标注才不出画布
const SCOPE = 'xingming mingother';
function subText(key, g){ return `${g.wx} · ${key !== 'tian' ? gradeLabel(g.grade) : '不论吉凶'}`; }
function textW(str, cjk, other){ return Array.from(toDisplayScript(str, SCOPE)).reduce((w, ch)=>w + (/[\u3000-\u9fff\uf900-\ufaff]/.test(ch) ? cjk : other), 0); }
export function labelWidth(key, g){
	return Math.max(textW(GE_LABEL[key], 16, 9), String(g.value).length * 17, textW(subText(key, g), 15, 8));
}
const TEXT = 'var(--horosa-text)';
const SOFT = 'var(--horosa-text-soft)';
const LINE = 'var(--horosa-border-strong)';
const ACCENT = 'var(--horosa-accent)';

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
			<text x={x} y={y + 33} fontSize={15} fill={color} textAnchor={anchor}>{subText(key, g)}</text>
		</g>
	);
}

export default function XingMingBoard({ result, emptyText }){
	// 还排不出五格时只有一句说明:用 HTML 段落(会折行),不画进 SVG —— 英文长句与「查不到笔画」清单在 SVG 里一行放不下
	if(!result || !result.ok){
		return <div className="horosa-xingming-board-empty" role="status">{emptyText || '填入姓名后显示五格'}</div>;
	}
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
