// 盘面悬停说明的登记处:绑悬停说明的地方顺手登记「这个节点的说明怎么生成」,导出交互盘面网页时按节点取回同一份说明。
//
// 只登记、不改 DOM(不加属性、不加监听);WeakMap 随节点回收,盘重画后旧节点连同登记一起消失。
// 登记的是生成函数而不是成品:说明在导出那一刻才生成(按此刻的开关,比如紫微「显示说明」关了就是空)。

const TIPS = new WeakMap();

// render():返回说明的 HTML 片段(与软件里悬停浮窗里的是同一份);返回空 = 此刻没有说明
export function markChartTip(node, render){
	if(!node || typeof node !== 'object' || typeof render !== 'function'){
		return;
	}
	try{ TIPS.set(node, render); }catch(_){ /* 非对象节点 */ }
}

// d3 选择集里每个节点都登记(一个选择集可能选中多个节点,悬停绑在每一个上)
export function markChartTipSelection(selection, render){
	if(!selection || typeof selection.each !== 'function'){
		return;
	}
	selection.each(function eachTipNode(){ markChartTip(this, render); });
}

export function hasChartTip(node){
	return !!(node && typeof node === 'object' && TIPS.has(node));
}

export function chartTipHtml(node){
	const render = node && typeof node === 'object' ? TIPS.get(node) : null;
	if(!render){
		return '';
	}
	try{
		const html = render();
		return html === undefined || html === null ? '' : `${html}`;
	}catch(_){
		return '';
	}
}

// 纯文字说明(换行分段)转成说明片段:转义后按原样换行
export function plainTipHtml(text){
	const s = text === undefined || text === null ? '' : `${Array.isArray(text) ? text.join('\n') : text}`;
	if(!s.trim()){
		return '';
	}
	const esc = s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
	return `<div style="white-space:pre-line;">${esc}</div>`;
}
