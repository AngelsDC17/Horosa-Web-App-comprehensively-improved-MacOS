// 单文件交互盘面网页:把此刻看到的盘存成一个 .html。
//
//   离线能开:零外链 —— 样式全部写进文件,符号字体内嵌,图片转 data:;页头 CSP 禁止一切网络请求。
//   亮暗两套:在同一段同步代码里把调色板与根属性临时切到另一套、当场重画、取下、再切回来重画,
//             中间不让出主线程,屏幕上一帧都不会画出另一套。网页里跟随系统,也可以手动切。
//   手机可读:矢量盘按宽度缩放;HTML 画的盘按比例整体缩放;页面本身不横向滚动。
//   能交互:盘上有说明的字,鼠标悬停、手指点按、键盘聚焦都能看说明(与软件里悬停的是同一份,按当前界面语言)。
//
// 存的是「此刻看到的」(与页面截图同口径):界面繁体 / 英文时存繁体 / 英文。
// 盘面说明来自 utils/chartTipRegistry(绑悬停的地方顺手登记)与元素的 title 提示。

import ReactDOM from 'react-dom';
import { findActiveTechniquePane, buildScreenshotFontEmbedCSS } from './pageScreenshot';
import { currentAppearance, syncChartPalette, APPEARANCE_DARK, APPEARANCE_LIGHT } from './appearance';
import { redrawChartsNowForExport } from './chartDrawGuard';
import { chartTipHtml } from './chartTipRegistry';
import { currentScriptMode, convertForDisplayNow, toDisplayScript, SCRIPT_HANT, UI_EN, I18N_SCOPE_ATTR } from './scriptMode';
import { SVG_EXPORT_STYLE_PROPS } from './svgExportStyles';
import { civilYmdOfLocalDate } from './civilCalendar';
import { flushSvgTextFits } from './svgDesignBox';

// 页面里明确标出「这就是盘」的容器(HTML 画的盘用:八字、奇门);没有标记时取活动页里最大的一张矢量盘
export const EXPORT_ROOT_ATTR = 'data-horosa-export-root';
const APPEARANCE_ATTR = 'data-horosa-appearance';
const SVG_NS = 'http://www.w3.org/2000/svg';
const XLINK_NS = 'http://www.w3.org/1999/xlink';
const MIN_EDGE = 160;
const MIN_SVG_NODES = 20;

// ── 找盘 ──────────────────────────────────────────────────────────────────────
function boxOf(el){
	try{
		const w = el.clientWidth || el.offsetWidth || 0;
		const h = el.clientHeight || el.offsetHeight || 0;
		if(w >= MIN_EDGE && h >= MIN_EDGE){ return { w, h }; }
		const r = el.getBoundingClientRect();
		return r.width >= MIN_EDGE && r.height >= MIN_EDGE ? { w: r.width, h: r.height } : null;
	}catch(_){ return null; }
}

function largest(list){
	let best = null;
	let bestArea = 0;
	list.forEach((el)=>{
		const b = boxOf(el);
		if(b && b.w * b.h > bestArea){ bestArea = b.w * b.h; best = el; }
	});
	return best;
}

// 缺省在整个主工作区里找:看不见的页签(display:none)量不出尺寸,自然落选;
// 不只看「最大的活动页签」—— 六壬这类页右栏是很长的滚动页签,面积比盘所在的中栏还大
export function findChartExportRoot(scope){
	const pane = scope || (typeof document !== 'undefined' && document.getElementById('mainContent')) || findActiveTechniquePane();
	if(!pane || typeof pane.querySelectorAll !== 'function'){ return null; }
	const marked = largest(Array.from(pane.querySelectorAll(`[${EXPORT_ROOT_ATTR}]`)));
	if(marked){ return marked; }
	const svgs = Array.from(pane.querySelectorAll('svg')).filter((svg)=>{
		const up = svg.parentElement;
		if(up && typeof up.closest === 'function' && up.closest('svg')){ return false; }   // 套在别的 svg 里的不算一张盘
		return svg.getElementsByTagName('*').length >= MIN_SVG_NODES;
	});
	return largest(svgs);
}

// ── 取样式 ────────────────────────────────────────────────────────────────────
// 会往下继承的属性:与父元素的计算值相同就不写(根元素一律写)
const INHERITED = new Set([
	'color', 'font-family', 'font-size', 'font-weight', 'font-style', 'font-variant', 'font-stretch', 'line-height',
	'letter-spacing', 'word-spacing', 'text-align', 'text-indent', 'text-transform', 'white-space', 'word-break',
	'overflow-wrap', 'writing-mode', 'text-orientation', 'direction', 'visibility', 'text-shadow', 'list-style-type',
	'border-collapse', 'border-spacing', 'font-feature-settings', 'font-variant-numeric', 'text-rendering',
	'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-opacity', 'stroke-width', 'stroke-dasharray', 'stroke-dashoffset',
	'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'text-anchor', 'dominant-baseline', 'paint-order',
]);
// HTML 元素要的版面 + 绘制属性(不继承的与「同标签的浏览器默认值」相同就不写)
const HTML_PROPS = [
	'display', 'position', 'top', 'right', 'bottom', 'left', 'z-index', 'float', 'clear', 'box-sizing',
	'width', 'height', 'min-width', 'min-height', 'max-width', 'max-height',
	'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
	'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
	'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width',
	'border-top-style', 'border-right-style', 'border-bottom-style', 'border-left-style',
	'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color',
	'border-top-left-radius', 'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius',
	'background-color', 'background-image', 'background-size', 'background-position', 'background-repeat', 'background-clip',
	'box-shadow', 'opacity', 'overflow-x', 'overflow-y', 'transform', 'transform-origin', 'filter', 'clip-path',
	'flex-direction', 'flex-wrap', 'flex-grow', 'flex-shrink', 'flex-basis', 'order',
	'justify-content', 'align-items', 'align-content', 'align-self', 'justify-items', 'justify-self', 'row-gap', 'column-gap',
	'grid-template-columns', 'grid-template-rows', 'grid-column-start', 'grid-column-end', 'grid-row-start', 'grid-row-end',
	'grid-auto-flow', 'grid-auto-rows', 'grid-auto-columns', 'vertical-align', 'table-layout',
	'text-decoration-line', 'text-decoration-color', 'text-decoration-style', 'text-overflow', 'object-fit', 'aspect-ratio',
	'color', 'font-family', 'font-size', 'font-weight', 'font-style', 'font-variant', 'font-stretch', 'line-height',
	'letter-spacing', 'word-spacing', 'text-align', 'text-indent', 'text-transform', 'white-space', 'word-break',
	'overflow-wrap', 'writing-mode', 'text-orientation', 'direction', 'visibility', 'text-shadow', 'list-style-type',
	'border-collapse', 'border-spacing', 'font-feature-settings', 'font-variant-numeric',
];
// svg 内部元素:几何靠属性,样式只取绘制与文字(svg 变换照旧走 transform 属性,不取 CSS transform)
const SVG_PROPS = SVG_EXPORT_STYLE_PROPS.concat(['font-variant', 'word-spacing', 'text-decoration-line', 'writing-mode', 'text-orientation']);
// 最外层 svg:要版面(在 HTML 里排)也要绘制(往下继承给盘里的字和线)
const OUTER_SVG_PROPS = Array.from(new Set(HTML_PROPS.concat(SVG_PROPS)));
// 盘根上不取的(位置 / 外边距 / 尺寸由导出页自己排)
const ROOT_DROP = new Set(['position', 'top', 'right', 'bottom', 'left', 'z-index', 'float', 'clear', 'transform', 'transform-origin',
	'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'width', 'height', 'min-width', 'min-height', 'max-width', 'max-height']);
// 宽高:排出来的实际尺寸,不与样板盒子比;盒模型:导出页全局重置为 border-box,与空白页缺省(content-box)不同,一律写
const SIZE_PROPS = new Set(['width', 'height', 'box-sizing']);
// 按钮一类控件(导出页里点不动,提示不当说明)
const CONTROL_TAGS = new Set(['button', 'a', 'input', 'select', 'textarea', 'label', 'summary']);
// 整个不要的元素
const DROP_TAGS = new Set(['script', 'style', 'link', 'meta', 'noscript', 'template', 'iframe', 'object', 'embed', 'audio', 'video']);
// 克隆体上只留这些属性(其余:事件、类名、data-*、内联样式一律去掉,样式另行写)
const KEEP_ATTRS_HTML = new Set(['colspan', 'rowspan', 'dir', 'lang', 'aria-label', 'role', 'alt', 'width', 'height']);

function isTransparent(v){
	return !v || v === 'transparent' || /^rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)$/.test(v);
}

// 同标签在空白页里的默认样式(不继承的属性等于默认值就不写,文件小一个量级)
function makeDefaultStyles(){
	let frame = null;
	let doc = null;
	let svgHost = null;
	const cache = new Map();
	try{
		frame = document.createElement('iframe');
		frame.setAttribute('aria-hidden', 'true');
		frame.tabIndex = -1;
		frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:10px;height:10px;border:0;visibility:hidden;pointer-events:none;';
		document.body.appendChild(frame);
		doc = frame.contentDocument;
		doc.open();
		doc.write('<!DOCTYPE html><html><head></head><body></body></html>');
		doc.close();
		svgHost = doc.createElementNS(SVG_NS, 'svg');
		doc.body.appendChild(svgHost);
	}catch(_){
		doc = null;
	}
	return {
		get(el, props){
			if(!doc){ return null; }
			const isSvg = el.namespaceURI === SVG_NS;
			const tag = `${el.localName || el.nodeName || 'div'}`.toLowerCase();
			const key = `${isSvg ? 's' : 'h'}:${tag}`;
			if(cache.has(key)){ return cache.get(key); }
			let out = null;
			try{
				const probe = isSvg ? doc.createElementNS(SVG_NS, tag) : doc.createElement(tag);
				(isSvg && tag !== 'svg' ? svgHost : doc.body).appendChild(probe);
				const cs = frame.contentWindow.getComputedStyle(probe);
				out = {};
				props.forEach((p)=>{ out[p] = cs.getPropertyValue(p); });
				probe.remove();
			}catch(_){ out = null; }
			cache.set(key, out);
			return out;
		},
		dispose(){
			try{ if(frame){ frame.remove(); } }catch(_){ /* noop */ }
		},
	};
}

// ── 说明片段:净化(只留排版标签与安全的内联样式)──────────────────────────────
const TIP_TAGS = new Set(['div', 'span', 'p', 'br', 'b', 'strong', 'i', 'em', 'u', 's', 'small', 'sub', 'sup', 'mark', 'code', 'pre',
	'ul', 'ol', 'li', 'dl', 'dt', 'dd', 'blockquote', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
	'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th', 'caption']);
const TIP_DROP = new Set(['script', 'style', 'iframe', 'object', 'embed', 'link', 'meta', 'svg', 'math', 'img', 'video', 'audio', 'form', 'input', 'button', 'textarea', 'select', 'template']);
const UNSAFE_STYLE = /url\s*\(|expression\s*\(|javascript:|@import|behavior\s*:|-moz-binding/i;

export function sanitizeTipHtml(html){
	const src = `${html || ''}`;
	if(!src.trim()){ return ''; }
	let doc;
	try{ doc = document.implementation.createHTMLDocument(''); }catch(_){ return ''; }
	const host = doc.createElement('div');
	host.innerHTML = src;   // 无浏览上下文的文档:脚本不执行、图片不加载
	const out = doc.createElement('div');
	const copy = (from, to)=>{
		Array.from(from.childNodes).forEach((n)=>{
			if(n.nodeType === 3){ to.appendChild(doc.createTextNode(n.nodeValue)); return; }
			if(n.nodeType !== 1){ return; }
			const tag = n.localName.toLowerCase();
			if(TIP_DROP.has(tag)){ return; }
			if(tag === 'font' || !TIP_TAGS.has(tag)){
				const span = doc.createElement('span');
				const color = tag === 'font' ? n.getAttribute('color') : '';
				if(color && /^[#a-z0-9(),.\s%]+$/i.test(color)){ span.setAttribute('style', `color:${color}`); }
				copy(n, span);
				to.appendChild(span);
				return;
			}
			const el = doc.createElement(tag);
			const style = n.getAttribute('style');
			if(style && !/\\/.test(style) && !UNSAFE_STYLE.test(style)){ el.setAttribute('style', style); }   // 带反斜杠转义的一律不要(转义能藏住 url( )
			['colspan', 'rowspan'].forEach((a)=>{
				const v = n.getAttribute(a);
				if(v && /^\d{1,3}$/.test(v)){ el.setAttribute(a, v); }
			});
			// 说明自带的英文对照分区(奇门象意说明框):转写时按它取对照,只认小写字母 / 数字 / 空格
			const scope = n.getAttribute(I18N_SCOPE_ATTR);
			if(scope && /^[a-z0-9 ]{1,60}$/.test(scope)){ el.setAttribute(I18N_SCOPE_ATTR, scope); }
			copy(n, el);
			to.appendChild(el);
		});
	};
	copy(host, out);
	return out.innerHTML;
}

function escapeHtml(v){
	return `${v === undefined || v === null ? '' : v}`.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// 登记的说明是简体原文:临时挂到页面上(与软件里浮窗同处 body)按当前界面档当场转好再取下
function tipForDisplay(html, ctx){
	const cache = ctx && ctx.tipCache;
	if(cache && cache.has(html)){ return cache.get(html); }
	const out = convertTip(html);
	if(cache){ cache.set(html, out); }
	return out;
}
function convertTip(html){
	const clean = sanitizeTipHtml(html);
	if(!clean){ return ''; }
	const mode = currentScriptMode();
	if(mode !== SCRIPT_HANT && mode !== UI_EN){ return clean; }
	const holder = document.createElement('div');
	holder.style.cssText = 'position:fixed;left:-10000px;top:0;width:480px;visibility:hidden;pointer-events:none;';
	holder.innerHTML = clean;
	document.body.appendChild(holder);
	try{
		convertForDisplayNow(holder);
		return sanitizeTipHtml(holder.innerHTML);
	}finally{
		holder.remove();
	}
}

// ── 取一套(某一主题下)的盘面快照 ──────────────────────────────────────────────
// 结构与原件一一对应的深克隆;每个元素的计算样式按「同样式归一个类」写进样式表;id 加前缀(两套同页不撞);
// 有说明的元素记 data-tip(说明表下标,两套共用一张表)。
function snapshotVariant(root, prefix, ctx){
	const rules = new Map();      // 声明串 → 类名
	const idMap = new Map();      // 原 id → 新 id
	const rewriteRefs = (v)=>`${v}`.replace(/url\(\s*(['"]?)#([^'")\s]+)\1\s*\)/g, (m, q, id)=>`url("#${prefix}-${id}")`);
	const outerIsSvg = root.namespaceURI === SVG_NS;
	const classFor = (decls)=>{
		if(!decls.length){ return ''; }
		const key = decls.join(';');
		if(!rules.has(key)){ rules.set(key, `${prefix}${rules.size.toString(36)}`); }
		return rules.get(key);
	};
	const styleDecls = (src, pcs, isRoot, pseudo)=>{
		const isSvg = src.namespaceURI === SVG_NS;
		const outer = isSvg && (src === root || !src.parentElement || src.parentElement.namespaceURI !== SVG_NS);
		const props = pseudo ? HTML_PROPS : (isSvg ? (outer ? OUTER_SVG_PROPS : SVG_PROPS) : HTML_PROPS);
		let cs = null;
		try{ cs = window.getComputedStyle(src, pseudo || null); }catch(_){ cs = null; }
		if(!cs){ return { decls: [], cs: null }; }
		const def = pseudo ? null : ctx.defaults.get(src, props);
		const decls = [];
		props.forEach((p)=>{
			if(isRoot && ROOT_DROP.has(p)){ return; }
			let v = cs.getPropertyValue(p);
			if(!v){ return; }
			v = `${v}`.trim();
			if(p === 'transform-origin'){
				// 原点只在有变换时有意义;它的缺省值随盒子大小变(空白页里的样板盒子是 0×0),不能拿来比
				if(`${cs.getPropertyValue('transform') || 'none'}`.trim() === 'none'){ return; }
			}else if(INHERITED.has(p)){
				if(!isRoot && pcs && `${pcs.getPropertyValue(p)}`.trim() === v){ return; }
			}else if(SIZE_PROPS.has(p)){
				if(v === 'auto'){ return; }   // 宽高是排出来的实际尺寸,与样板盒子比没有意义:有值就写
			}else if(def && `${def[p] || ''}`.trim() === v){
				return;
			}
			if(/url\(/i.test(v)){
				if(/url\(\s*['"]?#/.test(v)){ v = rewriteRefs(v); }
				else if(!/url\(\s*['"]?data:/i.test(v)){ return; }   // 外链图(离线打不开,CSP 也不放)不要
			}
			decls.push(`${p}:${v}`);
		});
		return { decls, cs };
	};
	const missingRefs = new Set();
	const visit = (src, pcs, isRoot)=>{
		if(src.nodeType === 3){ return src.ownerDocument.createTextNode(src.nodeValue); }
		if(src.nodeType !== 1){ return null; }
		const tag = `${src.localName || ''}`.toLowerCase();
		if(DROP_TAGS.has(tag)){ return null; }
		const isSvg = src.namespaceURI === SVG_NS;
		const { decls, cs } = styleDecls(src, pcs, isRoot, null);
		if(cs && cs.display === 'none' && !isRoot){ return null; }   // 看不见的不带(两套里的显隐各取各的)
		let el;
		if(tag === 'canvas'){
			el = document.createElement('img');
			try{ el.setAttribute('src', src.toDataURL('image/png')); }catch(_){ return null; }
			el.setAttribute('alt', '');
		}else if(tag === 'input' || tag === 'textarea' || tag === 'select'){
			el = document.createElement('span');
			let text = '';
			try{ text = tag === 'select' ? ((src.options && src.options[src.selectedIndex] && src.options[src.selectedIndex].text) || '') : (src.value || ''); }catch(_){ text = ''; }
			el.textContent = text;
		}else if(tag === 'img'){
			el = document.createElement('img');
			const s = src.getAttribute('src') || '';
			if(/^data:image\//i.test(s)){ el.setAttribute('src', s); }
			else{
				try{
					const c = document.createElement('canvas');
					c.width = src.naturalWidth || src.width || 1;
					c.height = src.naturalHeight || src.height || 1;
					c.getContext('2d').drawImage(src, 0, 0);
					el.setAttribute('src', c.toDataURL('image/png'));
				}catch(_){ /* 画不进(跨源 / 未加载):只留占位 */ }
			}
			el.setAttribute('alt', src.getAttribute('alt') || '');
		}else{
			el = isSvg ? document.createElementNS(SVG_NS, src.localName) : document.createElement(src.localName);
			Array.from(src.attributes || []).forEach((a)=>{
				const name = a.name;
				const low = name.toLowerCase();
				if(low === 'class' || low === 'style' || low === 'title' || low === 'tabindex' || low.startsWith('on') || low.startsWith('data-')
					|| low === 'contenteditable' || low === 'draggable'){ return; }
				let v = a.value;
				if(low === 'id'){
					const nid = `${prefix}-${v}`;
					idMap.set(v, nid);
					el.setAttribute('id', nid);
					return;
				}
				if(low === 'href' || low === 'xlink:href'){
					if(/^#/.test(v)){
						const id = v.slice(1);
						if(!root.ownerDocument.getElementById(id) || !root.contains(root.ownerDocument.getElementById(id))){ missingRefs.add(id); }
						v = `#${prefix}-${id}`;
						if(low === 'xlink:href'){ el.setAttributeNS(XLINK_NS, 'xlink:href', v); }
						else{ el.setAttribute('href', v); }
					}else if((tag === 'image' || tag === 'feimage') && /^data:image\//i.test(`${v}`.trim())){
						// 内嵌图(ACG 地图的热力层等)本来就离线,照带
						if(low === 'xlink:href'){ el.setAttributeNS(XLINK_NS, 'xlink:href', v); }
						else{ el.setAttribute('href', v); }
					}
					return;   // 外链一律不带
				}
				if(/^javascript:/i.test(`${v}`.trim())){ return; }
				if(!isSvg && !KEEP_ATTRS_HTML.has(low) && !low.startsWith('aria-')){ return; }
				if(isSvg && /url\(/i.test(v)){ v = rewriteRefs(v); }
				try{
					if(a.namespaceURI){ el.setAttributeNS(a.namespaceURI, name, v); }
					else{ el.setAttribute(name, v); }
				}catch(_){ /* 不合法的属性名 */ }
			});
		}
		const cls = classFor(decls);
		if(cls){ el.setAttribute('class', cls); }
		// 说明:登记过的优先;否则元素自己的 title 提示(已是界面上的写法);svg 的 <title> 子元素同样当说明。
		// 按钮一类控件在导出页里点不动,它的提示(「收起……」)不是盘面说明,不取
		let tip = chartTipHtml(src);
		tip = tip ? tipForDisplay(tip, ctx) : '';
		const control = CONTROL_TAGS.has(tag) || /^(button|switch|checkbox|radio|tab|menuitem|slider)$/.test(`${src.getAttribute('role') || ''}`);
		if(!tip && !control){
			let t = src.getAttribute && src.getAttribute('title');
			if(!(t && t.trim()) && isSvg){
				const own = Array.from(src.children || []).find((c)=>c.localName === 'title');
				t = own ? own.textContent : '';
			}
			if(t && t.trim()){ tip = `<div style="white-space:pre-wrap;">${escapeHtml(t.trim())}</div>`; }
		}
		if(tip){
			el.setAttribute('data-tip', `${ctx.tipIndex(tip)}`);
			el.setAttribute('tabindex', '0');
		}
		// ::before / ::after 里写着的字(内容是字符串时)补成真元素
		const pseudoSpan = (pseudo)=>{
			if(isSvg){ return null; }
			let pc = null;
			try{ pc = window.getComputedStyle(src, pseudo); }catch(_){ pc = null; }
			const content = pc ? `${pc.getPropertyValue('content') || ''}` : '';
			const m = content.match(/^"((?:[^"\\]|\\.)*)"$/);
			if(!m || !m[1]){ return null; }
			const span = document.createElement('span');
			span.textContent = m[1].replace(/\\(.)/g, '$1');
			const pcls = classFor(styleDecls(src, cs, false, pseudo).decls);
			if(pcls){ span.setAttribute('class', pcls); }
			return span;
		};
		const leaf = tag === 'canvas' || tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'img';
		if(!leaf){
			const before = pseudoSpan('::before');
			if(before){ el.appendChild(before); }
			const kids = src.childNodes;
			for(let i = 0; i < kids.length; i += 1){
				if(isSvg && kids[i].localName === 'title'){ continue; }   // 已转成说明;留着会冒出原生提示(「点击查看……」在导出页里不成立)
				const c = visit(kids[i], cs, false);
				if(c){ el.appendChild(c); }
			}
			const after = pseudoSpan('::after');
			if(after){ el.appendChild(after); }
		}
		return el;
	};
	const parent = root.parentElement;
	let pcs = null;
	try{ pcs = parent ? window.getComputedStyle(parent) : null; }catch(_){ pcs = null; }
	const clone = visit(root, pcs, true);
	if(!clone){ return null; }
	// 矢量盘取内容区尺寸(viewBox 用);HTML 盘取含边框的布局尺寸(外框按它裁切,边框不能被裁掉)
	let w = Math.round((outerIsSvg ? root.clientWidth : root.offsetWidth) || root.clientWidth || root.getBoundingClientRect().width);
	let h = Math.round((outerIsSvg ? root.clientHeight : root.offsetHeight) || root.clientHeight || root.getBoundingClientRect().height);
	if(!outerIsSvg){
		let rw = '';
		try{ rw = `${window.getComputedStyle(root).width || ''}`.trim(); }catch(_){ rw = ''; }
		if(/^[\d.]+px$/.test(rw)){ clone.setAttribute('style', `width:${rw}`); }   // 根保持原宽(外框按内容放宽时,根里的弹性排布不跟着摊开)
		const cb = contentBox(root);
		if(cb){
			// 不超过根的盒子只收窄、不放宽(内边距算法的零头不会让盘变宽一像素);伸出根的照实放宽
			w = cb.clipX ? Math.min(w, cb.w) : Math.max(w, cb.w);
			h = cb.clipY ? Math.min(h, cb.h) : cb.h;
		}
	}
	// 盘外的引用(图标精灵表里的符号等):补进本套
	const defs = [];
	missingRefs.forEach((id)=>{
		const target = root.ownerDocument.getElementById(id);
		if(!target){ return; }
		const sub = visit(target, null, false);
		if(sub){ sub.setAttribute('id', `${prefix}-${id}`); defs.push(sub); }
	});
	if(defs.length){
		if(outerIsSvg){
			const d = document.createElementNS(SVG_NS, 'defs');
			defs.forEach((n)=>d.appendChild(n));
			clone.insertBefore(d, clone.firstChild);
		}else{
			const holder = document.createElementNS(SVG_NS, 'svg');
			holder.setAttribute('width', '0');
			holder.setAttribute('height', '0');
			holder.setAttribute('aria-hidden', 'true');
			holder.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
			const d = document.createElementNS(SVG_NS, 'defs');
			defs.forEach((n)=>d.appendChild(n));
			holder.appendChild(d);
			clone.insertBefore(holder, clone.firstChild);
		}
	}
	if(outerIsSvg){
		if(!clone.getAttribute('viewBox')){ clone.setAttribute('viewBox', `0 0 ${w} ${h}`); }
		clone.setAttribute('width', `${w}`);
		clone.setAttribute('height', `${h}`);
		clone.setAttribute('xmlns', SVG_NS);
		clone.setAttribute('role', 'img');
	}
	// 盘底色:盘自己没底色就取最近一层有底色的祖先(页面底)
	let bg = '';
	for(let n = root; n && n.nodeType === 1; n = n.parentElement){
		let c = '';
		try{ c = window.getComputedStyle(n).backgroundColor; }catch(_){ c = ''; }
		if(!isTransparent(c)){ bg = c; break; }
	}
	const css = Array.from(rules.entries()).map(([decl, cls])=>`.${cls}{${decl}}`).join('\n');
	return { html: clone.outerHTML, css, w, h, svg: outerIsSvg, bg };
}

// HTML 盘真正占的范围(布局尺寸):各子孙可见盒子的最右 / 最低点(按盘根自身的缩放折回)+ 根的右 / 下内边距与边框。
// 根裁切溢出的(overflow 非 visible):不超过根本身(撑满滚动区的留白不带);不裁的:伸出根的部分(盘下的图例行)也算进来
function contentBox(root){
	try{
		const rr = root.getBoundingClientRect();
		if(!(rr.height > 0) || !(rr.width > 0)){ return null; }
		const kx = (root.offsetWidth || rr.width) / rr.width;
		const ky = (root.offsetHeight || rr.height) / rr.height;
		let right = rr.left;
		let bottom = rr.top;
		const all = root.getElementsByTagName('*');
		for(let i = 0; i < all.length; i += 1){
			const r = all[i].getBoundingClientRect();
			if(r.width > 0 && r.height > 0){
				if(r.right > right){ right = r.right; }
				if(r.bottom > bottom){ bottom = r.bottom; }
			}
		}
		const cs = window.getComputedStyle(root);
		const clipX = cs.overflowX !== 'visible';
		const clipY = cs.overflowY !== 'visible';
		if(clipX){ right = Math.min(right, rr.right); }
		if(clipY){ bottom = Math.min(bottom, rr.bottom); }
		return {
			w: Math.ceil((right - rr.left) * kx + (parseFloat(cs.paddingRight) || 0) + (parseFloat(cs.borderRightWidth) || 0)),
			h: Math.ceil((bottom - rr.top) * ky + (parseFloat(cs.paddingBottom) || 0) + (parseFloat(cs.borderBottomWidth) || 0)),
			clipX,
			clipY,
		};
	}catch(_){ return null; }
}

// 页面要用到的主题色(读软件自己的设计变量,当前根属性下的值)
const THEME_VARS = ['--horosa-bg', '--horosa-text', '--horosa-text-soft', '--horosa-muted', '--horosa-border', '--horosa-border-strong',
	'--horosa-surface-solid', '--horosa-accent', '--horosa-accent-soft', '--horosa-on-accent', '--horosa-gold'];
function readThemeVars(extra){
	const out = {};
	let cs = null;
	try{ cs = window.getComputedStyle(document.documentElement); }catch(_){ cs = null; }
	const names = Array.from(new Set(THEME_VARS.concat(extra || [])));
	names.forEach((n)=>{
		const v = cs ? `${cs.getPropertyValue(n) || ''}`.trim() : '';
		if(v && !/[;{}<>]/.test(v)){ out[n] = v; }
	});
	let bodyBg = '';
	try{ bodyBg = window.getComputedStyle(document.body).backgroundColor; }catch(_){ bodyBg = ''; }
	if(!isTransparent(bodyBg)){ out['--hx-page'] = bodyBg; }
	return out;
}

function setAppearanceAttrs(value){
	const html = document.documentElement;
	if(value === null){ html.removeAttribute(APPEARANCE_ATTR); }else{ html.setAttribute(APPEARANCE_ATTR, value); }
	if(document.body){
		if(value === null){ document.body.removeAttribute(APPEARANCE_ATTR); }else{ document.body.setAttribute(APPEARANCE_ATTR, value); }
	}
}

// 两套快照。另一套在 try 里做,finally 一定切回原主题并当场重画(出任何错都不留在另一套上)
export function captureChartVariants(root){
	const tips = [];
	const tipIdx = new Map();
	const defaults = makeDefaultStyles();
	const ctx = {
		defaults,
		tipCache: new Map(),   // 同一份原文的说明只转一次(盘上同类字很多,每套都要取)
		tipIndex(html){
			if(!tipIdx.has(html)){ tipIdx.set(html, tips.length); tips.push(html); }
			return tipIdx.get(html);
		},
	};
	const cur = currentAppearance();
	const other = cur === APPEARANCE_DARK ? APPEARANCE_LIGHT : APPEARANCE_DARK;
	const variants = {};
	const vars = {};
	// 取样期间冻结过渡 / 动画:切主题后马上取计算样式,带过渡的属性(按钮底色等)读到的是过渡起点 = 旧主题的颜色
	const freeze = document.createElement('style');
	freeze.setAttribute('data-horosa-export-freeze', '');
	freeze.textContent = '*,*::before,*::after{transition:none!important;animation:none!important}';
	(document.head || document.documentElement).appendChild(freeze);
	try{
		variants[cur] = snapshotVariant(root, cur === APPEARANCE_DARK ? 'd' : 'l', ctx);
		const prevHtml = document.documentElement.getAttribute(APPEARANCE_ATTR);
		const prevBody = document.body ? document.body.getAttribute(APPEARANCE_ATTR) : null;
		try{
			syncChartPalette(other);
			setAppearanceAttrs(other);
			redrawChartsNowForExport(ReactDOM.flushSync);
			if(root.isConnected){
				convertForDisplayNow(root);
				flushSvgTextFits();   // 当场重画登记的单行字量字平时在微任务里量,这里取快照前就地量完(量的是转换后的显示文字)
				variants[other] = snapshotVariant(root, other === APPEARANCE_DARK ? 'd' : 'l', ctx);
				vars[other] = readThemeVars(tipCssVars(tips));   // 说明里用到的设计变量也取(两套说明同一份,变量名在此已齐)
			}
		}catch(_){
			variants[other] = null;
		}finally{
			syncChartPalette(cur);
			setAppearanceAttrs(prevHtml);
			if(document.body){
				if(prevBody === null){ document.body.removeAttribute(APPEARANCE_ATTR); }else{ document.body.setAttribute(APPEARANCE_ATTR, prevBody); }
			}
			redrawChartsNowForExport(ReactDOM.flushSync);
		}
		vars[cur] = readThemeVars(tipCssVars(tips));   // 已切回原主题
	}finally{
		// 先让切回来的样式在冻结状态下落定,再解冻:否则下一帧会从另一套的颜色过渡回来(按钮闪一下)
		try{ void document.documentElement.offsetHeight; }catch(_){ /* 量不了也照样解冻 */ }
		freeze.remove();
		defaults.dispose();
	}
	return { current: cur, variants, vars, tips };
}

// ── 页面 ─────────────────────────────────────────────────────────────────────
function t(text){
	return toDisplayScript(text);
}

function varsBlock(v){
	if(!v){ return ''; }
	return Object.keys(v).map((k)=>`${k}:${v[k]};`).join('');
}

function variantMarkup(v, cls){
	if(!v){ return ''; }
	const bg = v.bg ? `background:${escapeHtml(v.bg)};` : '';
	if(v.svg){
		return `<div class="hx-v ${cls}"><div class="hx-card hx-card-svg" style="${bg}max-width:${v.w + 18}px">${v.html}</div></div>`;
	}
	return `<div class="hx-v ${cls}"><div class="hx-card" style="${bg}"><div class="hx-fit" data-w="${v.w}" data-h="${v.h}"><div class="hx-fit-inner" style="width:${v.w}px;height:${v.h}px">${v.html}</div></div></div></div>`;
}

const PAGE_SCRIPT = `(function(){
var d=document,root=d.documentElement;
var tipsNode=d.getElementById('hx-tips');var tips=[];try{tips=JSON.parse(tipsNode?tipsNode.textContent:'[]')}catch(e){tips=[]}
var panel=d.getElementById('hx-tip'),body=panel?panel.querySelector('.hx-tip-body'):null,closeBtn=panel?panel.querySelector('.hx-tip-close'):null;
var pinned=null,hoverEl=null,lit=null,quiet=false;
function tipOf(n){while(n&&n!==d&&n.nodeType===1){if(n.hasAttribute('data-tip'))return n;n=n.parentNode}return null}
function mark(el){if(lit)lit.classList.remove('hx-on');lit=el;if(el)el.classList.add('hx-on')}
function place(el,x,y){if(!panel)return;var sheet=pinned&&innerWidth<=640;panel.classList.toggle('hx-sheet',!!sheet);if(sheet){panel.style.left='';panel.style.top='';return}
var r=el.getBoundingClientRect();if(x==null){x=r.left+Math.min(r.width,40);y=r.bottom}
var pw=panel.offsetWidth,ph=panel.offsetHeight,vw=innerWidth,vh=innerHeight;
var left=Math.max(8,Math.min(x+14,vw-pw-8));var top=y+14;if(top+ph>vh-8){top=Math.max(8,y-ph-14)}
panel.style.left=left+'px';panel.style.top=top+'px'}
function show(el,x,y,pin){if(!panel||!body)return;var i=+el.getAttribute('data-tip');if(!(i>=0&&i<tips.length))return;
body.innerHTML=tips[i];panel.hidden=false;panel.classList.toggle('hx-pinned',!!pin);place(el,x,y);mark(el)}
function hide(){if(!panel)return;panel.hidden=true;pinned=null;hoverEl=null;mark(null)}
d.addEventListener('mouseover',function(e){if(pinned)return;var el=tipOf(e.target);if(el){if(el!==hoverEl){hoverEl=el;show(el,e.clientX,e.clientY,false)}}else if(hoverEl&&!(panel&&panel.contains(e.target))){hide()}});
d.addEventListener('mousemove',function(e){if(hoverEl&&!pinned&&panel&&!panel.hidden)place(hoverEl,e.clientX,e.clientY)});
d.addEventListener('click',function(e){if(panel&&panel.contains(e.target))return;var el=tipOf(e.target);if(el){pinned=el;show(el,e.clientX,e.clientY,true)}else{hide()}});
d.addEventListener('keydown',function(e){if(e.key==='Escape'){var back=pinned||hoverEl;hide();if(back&&back.focus){quiet=true;try{back.focus()}finally{quiet=false}}return}
var el=tipOf(d.activeElement);if(el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pinned=el;show(el,null,null,true)}});
d.addEventListener('focusin',function(e){if(quiet)return;var el=tipOf(e.target);if(!el)return;if(pinned){if(el!==pinned){pinned=el;show(el,null,null,true)}return}hoverEl=el;show(el,null,null,false)});
d.addEventListener('focusout',function(e){if(pinned||quiet)return;var el=tipOf(e.target);var to=tipOf(e.relatedTarget);if(el&&el===hoverEl&&!to&&!(panel&&e.relatedTarget&&panel.contains(e.relatedTarget)))hide()});
if(closeBtn)closeBtn.addEventListener('click',function(e){e.stopPropagation();hide()});
var btns=d.querySelectorAll('[data-hx-theme]');
function setTheme(v){if(v==='system')root.removeAttribute('data-theme');else root.setAttribute('data-theme',v);
for(var i=0;i<btns.length;i++)btns[i].setAttribute('aria-pressed',btns[i].getAttribute('data-hx-theme')===v?'true':'false');fit()}
for(var i=0;i<btns.length;i++)btns[i].addEventListener('click',function(){setTheme(this.getAttribute('data-hx-theme'))});
function fit(){var stage=d.getElementById('hx-stage');if(!stage)return;var boxes=d.querySelectorAll('.hx-fit');
for(var i=0;i<boxes.length;i++){var b=boxes[i],w=+b.getAttribute('data-w'),h=+b.getAttribute('data-h');var card=b.parentNode;
var cs=card?getComputedStyle(card):null;var pad=cs?(parseFloat(cs.paddingLeft)||0)+(parseFloat(cs.paddingRight)||0)+(parseFloat(cs.borderLeftWidth)||0)+(parseFloat(cs.borderRightWidth)||0):0;
var avail=Math.max(1,stage.clientWidth-pad);var s=Math.min(1,avail/w);var inner=b.firstElementChild;
if(inner){inner.style.transform='scale('+s+')'}b.style.width=(w*s)+'px';b.style.height=(h*s)+'px';b.style.overflow='hidden'}}
addEventListener('resize',fit);fit();
})();`;

export function buildChartHtmlDocument(capture, { title, fontCss = '', exportedAt = new Date() } = {}){
	const mode = currentScriptMode();
	const lang = mode === UI_EN ? 'en' : (mode === SCRIPT_HANT ? 'zh-Hant' : 'zh-Hans');
	const cur = capture.current;
	const light = capture.variants[APPEARANCE_LIGHT];
	const dark = capture.variants[APPEARANCE_DARK];
	const both = !!(light && dark);
	const lv = capture.vars[APPEARANCE_LIGHT] || capture.vars[cur] || {};
	const dv = capture.vars[APPEARANCE_DARK] || capture.vars[cur] || {};
	const pad = (n)=>`${n}`.padStart(2, '0');
	const day = civilYmdOfLocalDate(exportedAt);
	const stamp = `${day.year}-${pad(day.month)}-${pad(day.day)} ${pad(exportedAt.getHours())}:${pad(exportedAt.getMinutes())}`;
	const brand = mode === UI_EN ? 'Horosa' : `${t('星阙')} Horosa`;
	const heading = `${title || t('盘面')}`;
	const hasTips = capture.tips.length > 0;
	// 只有一套时(另一套没取成):两种主题都显示这一套,盘自带底色的卡片在深浅页面上都看得清
	const lightMarkup = variantMarkup(light || dark, 'hx-light');
	const darkMarkup = both ? variantMarkup(dark, 'hx-dark') : '';
	const chartCss = [light && light.css, both && dark && dark.css].filter(Boolean).join('\n').replace(/</g, '\\3c ');
	const themeSwitch = both ? `<div class="hx-theme" role="group" aria-label="${escapeHtml(t('外观'))}">`
		+ `<button type="button" data-hx-theme="system" aria-pressed="true">${escapeHtml(t('跟随系统'))}</button>`
		+ `<button type="button" data-hx-theme="light" aria-pressed="false">${escapeHtml(t('亮色'))}</button>`
		+ `<button type="button" data-hx-theme="dark" aria-pressed="false">${escapeHtml(t('暗色'))}</button></div>` : '';
	const css = `
:root{${varsBlock(lv)}color-scheme:light;}
${both ? `@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){${varsBlock(dv)}color-scheme:dark;}}
:root[data-theme="dark"]{${varsBlock(dv)}color-scheme:dark;}` : ''}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{margin:0;background:var(--hx-page, var(--horosa-bg, #faf7f0));color:var(--horosa-text, #1f1f1f);font:15px/1.6 -apple-system, BlinkMacSystemFont, "PingFang SC", "PingFang TC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif;overflow-x:hidden}
.hx-page{max-width:1240px;margin:0 auto;padding:20px 16px 28px;display:flex;flex-direction:column;gap:14px}
.hx-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 16px}
.hx-head h1{margin:0;font-size:20px;line-height:1.35;font-weight:600;letter-spacing:.02em;text-wrap:balance}
.hx-brand{display:block;margin-top:2px;font-size:12px;letter-spacing:.06em;color:var(--horosa-muted, #8c8577)}
.hx-theme{display:inline-flex;border:1px solid var(--horosa-border, #ddd6c8);border-radius:8px;overflow:hidden}
.hx-theme button{appearance:none;border:0;margin:0;padding:6px 12px;font:inherit;font-size:13px;line-height:1.3;background:transparent;color:var(--horosa-text, #1f1f1f);cursor:pointer}
.hx-theme button+button{border-left:1px solid var(--horosa-border, #ddd6c8)}
.hx-theme button[aria-pressed="true"]{background:var(--horosa-accent-soft, rgba(160,120,40,.14));font-weight:600}
.hx-theme button:focus-visible,.hx-tip-close:focus-visible{outline:2px solid var(--horosa-accent, #a07828);outline-offset:-2px}
#hx-stage{width:100%;min-width:0}
.hx-card{border:1px solid var(--horosa-border, #ddd6c8);border-radius:10px;padding:8px;overflow:hidden;margin:0 auto;width:fit-content;max-width:100%}
.hx-card-svg{width:100%}
.hx-card-svg>svg{display:block;width:100%;height:auto}
.hx-fit{position:relative;overflow-x:auto;max-width:100%}
.hx-fit-inner{transform-origin:0 0}
.hx-dark{display:none}
${both ? `@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .hx-light{display:none}:root:not([data-theme="light"]) .hx-dark{display:block}}
:root[data-theme="dark"] .hx-light{display:none}:root[data-theme="dark"] .hx-dark{display:block}` : ''}
[data-tip]{cursor:pointer}
[data-tip]:focus{outline:none}
[data-tip]:focus-visible,.hx-on{filter:drop-shadow(0 0 2px var(--horosa-accent, #a07828)) drop-shadow(0 0 1px var(--horosa-accent, #a07828))}
.hx-hint{margin:0;font-size:13px;color:var(--horosa-muted, #8c8577)}
.hx-foot{margin:4px 0 0;font-size:12px;color:var(--horosa-muted, #8c8577);display:flex;flex-wrap:wrap;gap:4px 14px}
#hx-tip{position:fixed;z-index:10;left:8px;top:8px;width:max-content;max-width:min(480px, calc(100 * var(--horosa-lvw, 1vw) - 16px));max-height:min(calc(60 * var(--horosa-lvh, 1vh)), 460px);overflow:auto;
background:var(--horosa-surface-solid, #fff);color:var(--horosa-text, #1f1f1f);border:1px solid var(--horosa-border, #ddd6c8);border-radius:10px;
box-shadow:0 10px 28px rgba(0,0,0,.18);padding:12px 14px;font-size:14px;line-height:1.6}
#hx-tip[hidden]{display:none}
#hx-tip:not(.hx-pinned) .hx-tip-close{display:none}
.hx-tip-close{position:sticky;top:0;float:right;margin:-4px -6px 4px 8px;appearance:none;border:0;background:transparent;color:inherit;font:inherit;font-size:20px;line-height:1;width:32px;height:32px;border-radius:6px;cursor:pointer}
#hx-tip.hx-sheet{left:0!important;right:0;top:auto!important;bottom:0;width:auto;max-width:none;max-height:calc(55 * var(--horosa-lvh, 1vh));border-radius:14px 14px 0 0;padding-bottom:calc(14px + env(safe-area-inset-bottom, 0px))}
@media (max-width:640px){.hx-page{padding:14px 10px 22px}.hx-head h1{font-size:18px}.hx-card{padding:4px;border-radius:8px}}
@media (prefers-reduced-motion: reduce){*{transition:none!important;animation:none!important}}
${fontCss || ''}
${chartCss}`;
	const tipsJson = JSON.stringify(capture.tips).replace(/</g, '\\u003c');
	return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:">
<meta name="color-scheme" content="${both ? 'light dark' : (cur === APPEARANCE_DARK ? 'dark' : 'light')}">
<meta name="generator" content="Horosa">
<title>${escapeHtml(heading)} · ${escapeHtml(brand)}</title>
<style>${css}</style>
</head>
<body>
<div class="hx-page">
<header class="hx-head"><div><h1>${escapeHtml(heading)}</h1><span class="hx-brand">${escapeHtml(brand)}</span></div>${themeSwitch}</header>
<main id="hx-stage">${lightMarkup}${darkMarkup}</main>
${hasTips ? `<p class="hx-hint">${escapeHtml(t('悬停或点按盘上的字,看它的说明。'))}</p>` : ''}
<footer class="hx-foot"><span>${escapeHtml(brand)} · ${escapeHtml(stamp)}</span><span>${escapeHtml(t('本文件不联网,可以离线打开、转发。'))}</span></footer>
</div>
${hasTips ? `<div id="hx-tip" role="dialog" aria-label="${escapeHtml(t('盘面说明'))}" hidden><button type="button" class="hx-tip-close" aria-label="${escapeHtml(t('关闭'))}">×</button><div class="hx-tip-body"></div></div>` : ''}
<script type="application/json" id="hx-tips">${tipsJson}</script>
<script>${PAGE_SCRIPT}</script>
</body>
</html>
`;
}

function tipCssVars(tips){
	const names = new Set();
	tips.forEach((h)=>{ (`${h}`.match(/var\(\s*(--horosa-[a-z0-9-]+)/g) || []).forEach((m)=>names.add(m.replace(/var\(\s*/, ''))); });
	// 布局视口变量(--horosa-lvw / --horosa-lvh)是应用里按缩放实测的,带进独立网页会把说明框尺寸钉死在导出那一刻;
	// 不带它们,var(--horosa-lv?, 1v?) 落回真实视口单位
	return Array.from(names).filter((n)=>!/^--horosa-lv[wh]/.test(n));
}

// 整条:找盘 → 两套快照 → 拼页面。找不到盘回 null(调用方提示「这一页没有能导出的盘面」)
export async function buildInteractiveChartHtml({ title, root } = {}){
	let target = root || findChartExportRoot();
	if(!target){ return null; }
	let fontCss = '';
	try{ fontCss = await buildScreenshotFontEmbedCSS(); }catch(_){ fontCss = ''; }
	// 第一次导出要抓字体,等的这段时间盘可能重画换了节点:取快照前再认一次
	if(!target.isConnected){ target = root ? null : findChartExportRoot(); }
	if(!target){ return null; }
	const capture = captureChartVariants(target);
	if(!capture.variants[capture.current]){ return null; }
	return buildChartHtmlDocument(capture, { title, fontCss });
}

// 文件名:技法名 + 时刻(去掉文件系统不认的字符)
export function chartHtmlFileName(title, at = new Date()){
	const pad = (n)=>`${n}`.padStart(2, '0');
	const base = `${title || 'chart'}`.replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 60) || 'chart';
	const day = civilYmdOfLocalDate(at);
	return `${base}_${day.year}${pad(day.month)}${pad(day.day)}-${pad(at.getHours())}${pad(at.getMinutes())}.html`;
}
