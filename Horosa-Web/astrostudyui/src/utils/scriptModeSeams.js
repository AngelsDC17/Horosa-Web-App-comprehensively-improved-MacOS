// 英文档接缝补空格(显示层 scriptMode.js 用;纯字串与 DOM 邻居判断,不碰转换状态)。
//
// 英文档接缝补空格:中文一句被加粗 / 链接切成几个节点时原文接缝处不带空格,换成英文后词会粘在一起
// (「设为<b>宿度制</b>时」→ "set toMansion Degree System")。译文在接缝那头是字母数字、
// 相邻兄弟节点那头也是字母数字(或还是中文,稍后也会换成英文)才补;原文本来带空白、邻居是空的 / 图标 / 标点都不动
const SEAM_WORD = /[A-Za-z0-9)\]”’%]/;
const SEAM_WORD_START = /[A-Za-z0-9(\[“‘]/;
const SEAM_CJK = /[㐀-鿿豈-﫿]/;
// 句末 / 句中标点(邻居那侧可能还没换成英文,全角的也认);对面要是一段话(有单词或中文),纯数字 / 时刻不补
const SEAM_STOP = /[:;,.!?…]/;
const SEAM_STOP_PREV = /[:;,.!?…：；，。！？]/;
const SEAM_WORDY = /[A-Za-z]{2}|[㐀-鿿豈-﫿]/;
// 只穿过句内强调一类标签(span / label 是控件外壳,穿出去会把并排的控件当成一句)
export const SEAM_INLINE = new Set(['B', 'STRONG', 'EM', 'A', 'CODE', 'SMALL', 'MARK', 'U', 'SUB', 'SUP', 'FONT']);
const SEAM_BLOCK = new Set(['DIV', 'P', 'LI', 'UL', 'OL', 'TABLE', 'TR', 'TD', 'TH', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'SECTION', 'BR', 'HR']);
function seamText(n){
	if(!n){ return ''; }
	if(n.nodeType === 3){ return n.nodeValue || ''; }
	return n.nodeType === 1 && !SEAM_BLOCK.has(n.tagName) ? n.textContent || '' : '';
}
// 本节点在那一侧没有兄弟时,沿句内强调父元素(加粗 / 链接一类)往外找邻居,最多两层
function seamNeighbor(node, side){
	let n = node;
	for(let depth = 0; depth < 3 && n; depth += 1){
		const sib = side === 'next' ? n.nextSibling : n.previousSibling;
		if(sib){ return sib; }
		const p = n.parentElement;
		if(!p || !SEAM_INLINE.has(p.tagName)){ return null; }
		n = p;
	}
	return null;
}
// 译文自带的首尾空格(为接缝预留的):原文这一侧没有空白、而邻居是标点 / 开括号 / 没有邻居时去掉(免得「The bottom :」)
const SEAM_PUNCT_START = /[,.;:!?)\]，。；：！？）】、」』]/;
const SEAM_OPEN_END = /[\s(\[（【「『“‘]/;
export function spaceAtSeams(node, v, out){
	let s = out;
	const next = seamText(seamNeighbor(node, 'next'));
	// 「57'；」单独包在 span 里、span 后面才是「in ♄ bounds」:本节点没有兄弟,但标点后的空格要留,否则粘成「57';in」
	const keepPunctSpace = !next && /[;,:] $/.test(s) && !node.nextSibling && node.parentElement
		&& !SEAM_BLOCK.has(node.parentElement.tagName) && /^[A-Za-z0-9(\[“‘㐀-鿿]/.test(seamText(node.parentElement.nextSibling));
	// 「<span>农历:</span><span>2026年…</span>」:标签与取值各包一个行内标签,冒号后补一格(弹性布局里行尾空格不占位,不影响已有间距)
	const labelNext = !node.nextSibling && node.parentElement && !SEAM_BLOCK.has(node.parentElement.tagName) ? node.parentElement.nextSibling : null;
	// 取值常比标签晚到:右邻是还空着的行内标签也先补上
	const labelColon = !next && /[:：]$/.test(v) && /:$/.test(s) && !!labelNext
		&& (/^[A-Za-z0-9([“‘㐀-鿿]/.test(seamText(labelNext)) || (labelNext.nodeType === 1 && labelNext.tagName === node.parentElement.tagName && !labelNext.textContent));
	if(labelColon){ s = `${s} `; }
	else if(!keepPunctSpace && /\s$/.test(s) && !/\s$/.test(v) && (!next || SEAM_PUNCT_START.test(next[0]))){ s = s.replace(/\s+$/, ''); }
	const prev0 = seamText(seamNeighbor(node, 'prev'));
	if(/^\s/.test(s) && !/^\s/.test(v) && (!prev0 || SEAM_OPEN_END.test(prev0.slice(-1)))){ s = s.replace(/^\s+/, ''); }
	if(next && !/\s$/.test(v) && SEAM_WORD.test(s.slice(-1)) && (SEAM_WORD_START.test(next[0]) || SEAM_CJK.test(next[0]))){ s = `${s} `; }
	// 原文以全角 / 紧排标点收尾(「写成一句话:」「……吗?」「……。」),后面紧接另一段话:英文标点后要空一格
	if(next && SEAM_STOP.test(s.slice(-1)) && !/\s$/.test(v) && SEAM_WORDY.test(next) && (SEAM_WORD_START.test(next[0]) || SEAM_CJK.test(next[0]))){ s = `${s} `; }
	const prev = seamText(seamNeighbor(node, 'prev'));
	const last = prev.slice(-1);
	if(last && SEAM_STOP_PREV.test(last) && !/^\s/.test(v) && SEAM_CJK.test(v[0]) && SEAM_WORD_START.test(s[0]) && SEAM_WORDY.test(prev)){ s = ` ${s}`; }
	if(last && !/^\s/.test(v) && SEAM_WORD_START.test(s[0]) && (SEAM_WORD.test(last) || SEAM_CJK.test(last))){ s = ` ${s}`; }
	return s;
}
