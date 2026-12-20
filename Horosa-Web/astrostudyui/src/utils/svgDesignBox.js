// 按像素绘制的 svg 盘面在「盘变小」时的统一出路:设计尺寸下限 + viewBox 等比缩放。
//
// 背景:这类盘面(六爻主盘等)用 svg 的布局尺寸(clientWidth / clientHeight)直接当绘制坐标,列宽、字号却是写死的 px;
// 放大档(布局视口 = 物理 / z)或窄中栏里盘只剩三百来 px 时,「格宽 − 固定列宽」变成负数 → 爻线不画、字互叠、表头两端被裁。
// 修法:布局尺寸不低于设计下限时照旧(不写 viewBox,逐像素不变);低于下限时把绘制坐标系放大到下限(k = max(下限宽 / 宽, 下限高 / 高)),
// 再写 viewBox 让浏览器整体等比缩回 —— 字、线、留白同比缩小,永远不出现负宽,也不需要知道缩放档是多少(直接量容器)。
//
// 用法:const { width, height } = fitSvgDesignBox(svgdom, 720, 640); 之后全部按返回的 width / height 绘制。

import { SCRIPT_APPLIED_EVENT } from './scriptMode';

const MARK = 'data-horosa-design-box';
// 设计下限本身也写在 svg 上:盘面最小字视觉下限(utils/chartTextFloor)据此按「设计尺寸 × 9 / (最小字号 × 档位)」反推最小渲染尺寸
const MIN_MARK = 'data-horosa-design-min';

export function fitSvgDesignBox(svgdom, minWidth, minHeight){
	if(!svgdom){
		return { width: 0, height: 0, scale: 1 };
	}
	const width = svgdom.clientWidth;
	const height = svgdom.clientHeight;
	if(!(width > 0 && height > 0)){
		return { width, height, scale: 1 };
	}
	const k = Math.max(1, (Number(minWidth) || 0) / width, (Number(minHeight) || 0) / height);
	if(k <= 1){
		// 放得下:撤掉本函数之前写过的 viewBox(只撤自己写的),回到按像素绘制
		if(svgdom.getAttribute(MARK) === '1'){
			svgdom.removeAttribute('viewBox');
			svgdom.removeAttribute('preserveAspectRatio');
			svgdom.removeAttribute(MARK);
			svgdom.removeAttribute(MIN_MARK);
		}
		return { width, height, scale: 1 };
	}
	const vw = Math.round(width * k * 100) / 100;
	const vh = Math.round(height * k * 100) / 100;
	svgdom.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
	svgdom.setAttribute('preserveAspectRatio', 'xMidYMid meet');
	svgdom.setAttribute(MARK, '1');
	svgdom.setAttribute(MIN_MARK, `${Number(minWidth) || 0},${Number(minHeight) || 0}`);
	return { width: vw, height: vh, scale: k };
}

// svg 单行文字放不下给定宽度时按实测长度缩字号(再不够就压字距),放得下时不动(逐像素不变)。
// jsdom 等没有 getComputedTextLength 的环境直接跳过。
//
// 量与改分趟批量做:fitSvgTextWidth 只登记(写 data-fit-* 属性,不读排版);本轮同步绘制结束后、上屏前的微任务里统一量、统一改。
// 盘面是一格一格画的(加节点 → 量字 → 再加节点 → 再量……),逐个量会让一次重画强制排版十几到几十次;
// 批量后一次重画最多三趟读(量 → 复位过的重量 → 缩过的复核),与标签数无关。每个标签的结果与逐个量逐个改完全相同。
// 微任务而不是下一帧:上屏前就收好字号,英文界面不会先闪一下没收过的样子;界面改写文字的微任务排在前面,量到的就是改写后的字。

const FIT_W = 'data-fit-w';
const FIT_MIN = 'data-fit-min';
const FIT_SIZE0 = 'data-fit-size0';
const FIT_TEXT = 'data-fit-text';
const FIT_LAST = 'data-fit-last';

// 量完记下当时字号属性;下次再量时字号属性跟它不同 = 画的一方(React 改了 fontSize / d3 重设)改过字号 ——
// 改过的字号才是新的「原字号」,不能复位回第一次见到的旧值(否则节点复用时字号锁死在首帧)
function noteFitSize(n){
	n.setAttribute(FIT_LAST, n.getAttribute('font-size') || '');
}
function adoptOwnerSize(n){
	if(n.hasAttribute(FIT_LAST) && (n.getAttribute('font-size') || '') !== n.getAttribute(FIT_LAST)){
		n.setAttribute(FIT_SIZE0, n.getAttribute('font-size') || '');
	}
}

// 量不到(隐藏页签 / display:none 里是 0,或抛错)一律记 0
function measureLen(n){
	try{
		const len = n.getComputedTextLength();
		return len > 0 ? len : 0;
	}catch(e){
		return 0;
	}
}

// 回到第一次见到的字号:原来写在属性上的写回去,原来没有属性(继承 / 样式给的)就去掉属性。
// 本来就是原样的不写(不弄脏排版);返回是否真改了
function resetFit(n){
	let changed = false;
	const size0 = n.getAttribute(FIT_SIZE0);
	const cur = n.getAttribute('font-size');
	if(size0){
		if(cur !== size0){ n.setAttribute('font-size', size0); changed = true; }
	}else if(cur !== null && cur !== undefined){
		n.removeAttribute('font-size');
		changed = true;
	}
	['textLength', 'lengthAdjust'].forEach((k)=>{
		const v = n.getAttribute(k);
		if(v !== null && v !== undefined){ n.removeAttribute(k); changed = true; }
	});
	return changed;
}

// 一批标签统一量、统一改。每项 { n, reset(同一节点再量:从原字号起量), refit(界面改写文字后的重量), maxW, min }
// 量得到才动:隐藏页签里量到 0 —— 不复位字号、不记新字,留着已收好的字号等下一次重量;
// 否则会把收过的字复位回原字号又量不到,回到被裁的样子
function runFits(items){
	// ① 读:当前长度(只读,一次排版)
	const live = [];
	items.forEach((it)=>{
		const n = it.n;
		if(!n){ return; }
		if(it.refit){
			if(!n.isConnected || !n.hasAttribute(FIT_W)){ return; }
			// 字没变(中文界面)直接跳过,逐像素不变
			if((n.textContent || '') === n.getAttribute(FIT_TEXT)){ return; }
		}
		const len = measureLen(n);
		if(!(len > 0)){
			if(!it.refit){ noteFitSize(n); }
			return;
		}
		live.push({ it, n, len });
	});
	// ② 写:需要从原字号起量的统一复位,记下量的是哪段字
	live.forEach((x)=>{
		if(x.it.refit){ adoptOwnerSize(x.n); }
		x.dirty = (x.it.refit || x.it.reset) ? resetFit(x.n) : false;
		x.n.setAttribute(FIT_TEXT, x.n.textContent || '');
	});
	// ③ 读:复位真改过字号的重量(没改的沿用 ① 的读数)
	live.forEach((x)=>{
		if(x.dirty){ x.len = measureLen(x.n); }
	});
	// ④ 写:超宽的按比例缩字号
	const shrunk = [];
	live.forEach((x)=>{
		const n = x.n;
		const maxW = x.it.refit ? Number(n.getAttribute(FIT_W)) : x.it.maxW;
		const min = x.it.refit ? (Number(n.getAttribute(FIT_MIN)) || 8) : x.it.min;
		if(!(x.len > maxW)){ return; }
		const size = parseFloat(n.getAttribute('font-size')) || 16;
		const next = Math.max(min, Math.floor(size * maxW / x.len * 100) / 100);
		n.setAttribute('font-size', next);
		shrunk.push({ n, maxW, len2: x.len * next / size });
	});
	// ⑤ 读:缩过的复核(量不到就用估算值)
	shrunk.forEach((s)=>{
		try{
			s.len2 = s.n.getComputedTextLength();
		}catch(e){ /* 用估算值 */ }
	});
	// ⑥ 写:字号到底线仍超宽 → 压字距
	shrunk.forEach((s)=>{
		if(s.len2 > s.maxW){
			s.n.setAttribute('textLength', s.maxW);
			s.n.setAttribute('lengthAdjust', 'spacingAndGlyphs');
		}
	});
	live.forEach((x)=>noteFitSize(x.n));
}

// 本轮登记、还没量的标签(同一节点登记多次按最后一次的行宽量)
const pendingFit = new Map();
let fitQueued = false;

function queueFitFlush(){
	if(fitQueued){
		return;
	}
	fitQueued = true;
	const run = ()=>{
		fitQueued = false;
		flushSvgTextFits();
	};
	if(typeof queueMicrotask === 'function'){
		queueMicrotask(run);
	}else{
		Promise.resolve().then(run);
	}
}

// 立刻把已登记的标签量完改完(平时由微任务自动做;要在同一段同步代码里读收好后的字号时才需要手动调)
export function flushSvgTextFits(){
	if(!pendingFit.size){
		return;
	}
	const items = Array.from(pendingFit, ([n, e])=>({ n, reset: e.reset, maxW: e.maxW, min: e.min, refit: false }));
	pendingFit.clear();
	runFits(items);
}

// 界面换语言 / 简繁是在绘制之后就地改写文字的(MutationObserver 微任务):绘制后字若又变了(英文往往长出一截 →
// 盘头一行两端被 svg 裁掉),量过的字记着目标行宽与原字号,下一帧字变了的从原字号统一重量一次;字没变(中文界面)跳过。
const pendingRefit = new Set();
let refitRaf = 0;

function flushRefit(){
	refitRaf = 0;
	flushSvgTextFits();   // 还没量的先量完(微任务通常早已跑过)
	const nodes = Array.from(pendingRefit);
	pendingRefit.clear();
	runFits(nodes.map((n)=>({ n, refit: true })));
}

function scheduleRefit(n){
	if(typeof requestAnimationFrame !== 'function'){
		return;
	}
	pendingRefit.add(n);
	if(!refitRaf){
		refitRaf = requestAnimationFrame(flushRefit);
	}
}

if(typeof window !== 'undefined' && typeof window.addEventListener === 'function' && typeof document !== 'undefined'){
	// 切换界面语言时已画好的盘不一定重画:把量过的字全部排进下一帧重量
	window.addEventListener(SCRIPT_APPLIED_EVENT, ()=>{
		document.querySelectorAll('text[' + FIT_W + ']').forEach(scheduleRefit);
	});
}

// 登记一个要「放不下就收字号」的 svg 单行字;真正的量与改在本轮同步代码结束后的微任务里统一做(见上)。
// 返回是否登记上(没有 getComputedTextLength 的环境、行宽不正时不登记)
export function fitSvgTextWidth(textNode, maxWidth, minFontSize = 8){
	if(!textNode || typeof textNode.getComputedTextLength !== 'function' || !(maxWidth > 0) || typeof textNode.setAttribute !== 'function'){
		return false;
	}
	// 同一节点再量(React 重渲染沿用旧节点 / 下一帧复量):从第一次见到的原字号起量,不在已缩过的字号上越缩越小
	const seen = typeof textNode.hasAttribute === 'function' && textNode.hasAttribute(FIT_SIZE0);
	const size = textNode.getAttribute('font-size') || '';
	const prev = pendingFit.get(textNode);
	if(!seen){
		textNode.setAttribute(FIT_SIZE0, size);
	}else if(prev){
		// 这一轮已登记、还没量(同一段同步代码里第二次画它):登记以来画的一方改过字号就认新字号
		// (逐个量改时上一次已量完、记下了 FIT_LAST,这里没量过,只能拿上次登记时的字号比)
		if(size !== prev.size){ textNode.setAttribute(FIT_SIZE0, size); }
	}else{
		adoptOwnerSize(textNode);
	}
	textNode.setAttribute(FIT_W, maxWidth);
	textNode.setAttribute(FIT_MIN, minFontSize);
	scheduleRefit(textNode);
	pendingFit.set(textNode, { reset: seen || !!(prev && prev.reset), maxW: maxWidth, min: minFontSize, size });
	queueFitFlush();
	return true;
}

// React 里写死在 JSX 的 svg 单行字:ref={svgFitRef(行宽, 最小字号)} —— 挂上即登记(提交阶段结束后的微任务里量),界面文字改写后下一帧按原字号重量(见上)
export function svgFitRef(maxWidth, minFontSize = 8){
	return (node)=>{
		if(node){
			fitSvgTextWidth(node, maxWidth, minFontSize);
		}
	};
}
