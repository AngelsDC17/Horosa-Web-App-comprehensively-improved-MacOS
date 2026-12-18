// 盘面名词「白话一句」按需加载:八字页随首屏批次走,白话表若静态引入会被并进首屏共享块(首屏字节预算会拦)。
// 表单独成块,第一次排盘时才下;没下完时悬停照旧(紫微只有判语、八字不出提示),下完由调用方重画一次。
let mod = null;
let pending = null;

export function plainGlossReady(){ return mod; }

export function loadPlainGloss(){
	if(mod){ return Promise.resolve(mod); }
	if(!pending){
		pending = import(/* webpackChunkName: "plain-gloss" */ '../data/plainGloss').then((m)=>{ mod = m; return m; }, (e)=>{ pending = null; throw e; });
	}
	return pending;
}

/**
 * 排盘前等白话表,最多等 ms 毫秒(本机通常几毫秒就到;网页版分包慢时不拖住排盘 —— 到点照常画,只有判语,
 * 表到了下一次画盘就有)。永不 reject。
 */
export function loadPlainGlossWithin(ms = 1500){
	if(mod){ return Promise.resolve(mod); }
	return new Promise((resolve)=>{
		const t = setTimeout(()=>resolve(null), ms);
		loadPlainGloss().then((m)=>{ clearTimeout(t); resolve(m); }, ()=>{ clearTimeout(t); resolve(null); });
	});
}

/** 紫微星曜悬停:表已加载 = 白话一句在前、判语在后;未加载 = 只有判语(与改动前相同) */
export function ziweiStarTipsLazy(rules, name){
	if(mod){ return mod.ziweiStarTips(rules, name); }
	return rules && Object.prototype.hasOwnProperty.call(rules, name) ? rules[name] : null;
}

/**
 * 类组件用:挂载时若表未到就去取,到了 forceUpdate 一次;卸载后不再回调。
 * 在 componentDidMount 里调,返回的函数放进 componentWillUnmount。
 */
export function refreshWhenPlainGlossLoads(component){
	if(mod){ return ()=>{}; }
	let alive = true;
	loadPlainGloss().then(()=>{ if(alive && component && typeof component.forceUpdate === 'function'){ component.forceUpdate(); } }, ()=>{});
	return ()=>{ alive = false; };
}
