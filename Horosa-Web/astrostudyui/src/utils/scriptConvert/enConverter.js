// 英文界面对照(显示层,见 utils/scriptMode.js 的 UI_EN 档):页面上一段字 → 英文。
// 查法三层,前一层对上就不往下走:
//   ① 整段对照(去掉首尾空白后整段在 PHRASES 里)
//   ② 模板(PATTERNS:带数字 / 变量的句式,如「第 3 宫」)
//   ③ 按分隔符逐段对照(「宫制:Placidus」「太阳 / 月亮」这类拼起来的字):能对上的段换英文、标点换半角,对不上的段保持原文
// 都对不上 → 原样返回(界面照常显示中文),并记进「未翻译清单」—— 那张清单就是翻译工作量的实测仪表:
//   window.__horosaI18n.misses() 列出本次运行里出现过、还没有英文的字(按出现次数排),reset() 清零。
// 只改显示:存储、导出、发给 AI 的内容不经过这里(数据层永远是中文原文)。
// 对照来源(先查先得):该页分区(手写 enCatalog.SCOPED → 生成 en/scoped.json)→ 全站(手写 enCatalog.PHRASES → 生成 en/phrases.json)
// → 帮助手册(en/help.json,量大,单独一块:打开英文档后由 scriptMode 后台加载、setHelpTable 交进来,到之前查不到就保持原文)。
// en/*.json 是生成物,不手改。
import { PHRASES, PATTERNS, SCOPED } from './enCatalog';
import GEN_PHRASES from './en/phrases.json';
import GEN_SCOPED from './en/scoped.json';

// 附加对照(缺省为空)
let EXTRA_PHRASES = {};
let EXTRA_SCOPED = {};

const CJK = /[㐀-鿿豈-﫿]/;
const HAS = Object.prototype.hasOwnProperty;

// 帮助手册对照(后台加载完才有)
let HELP = {};
// 帮助手册正文里夹在两个加粗词之间、单独成节点的连接字:只在手册里(调用方传 inHelp)按连接词译
const HELP_JOINERS = { 和: 'and', 与: 'and', 及: 'and', 或: 'or' };
let curHelp = false;
export function setHelpTable(t){
	HELP = t && typeof t === 'object' ? t : {};
}
const ONLY_CJK_PUNCT = /^\s*[：、，；／（）【】「」《》〈〉。！？]+\s*$/;
const SEP = /(\s*[：:、，,；;／/|·•（）()【】[\]「」《》〈〉。！？]\s*|\s+)/;
// 只换全角标点;半角标点(时刻 12:30、千分位 1,234、日期 2026/12/11、时区 +8:00 里的)原样保留
const PUNCT = { '：': ': ', '、': ', ', '，': ', ', '；': '; ', '／': ' / ',
	'·': ' · ', '•': ' • ', '（': ' (', '）': ')', '【': '[', '】': ']', '「': '"', '」': '"',
	'《': '“', '》': '”', '〈': '‹', '〉': '›', '。': '. ', '！': '! ', '？': '? ' };

const misses = new Map();   // 原文 → { count, scope(首次出现所在的页面分区) }
const MISS_MAX = 20000;
const MISS_KEY_MAX = 120;   // 长文(流式 AI 回答每次增长都是新串)只按开头记一条,清单占用有上限
let curScope;
function noteMiss(raw){
	if(!raw || !CJK.test(raw)){ return; }
	const s = raw.length > MISS_KEY_MAX ? `${raw.slice(0, 60)}…(长文)` : raw;
	const hit = misses.get(s);
	if(hit){ hit.count += 1; return; }
	if(misses.size < MISS_MAX){ misses.set(s, { count: 1, scope: curScope }); }
}

// 当前这段字所在的页面分区(toEn 进出时设;转换是同步的,不会交错)。
// 分区可以写几个(空格隔开,如「zeri ziwei」= 择日页里的紫微择日):按先后逐个查各分区的对照(每个分区内手写 → 生成 → 附加),都没有再查全站
let scopeTables = [];
let curScopes = [];
function exact(core){
	if(curHelp && HAS.call(HELP_JOINERS, core)){ return HELP_JOINERS[core]; }
	for(let i = 0; i < scopeTables.length; i += 1){
		if(HAS.call(scopeTables[i], core)){ return scopeTables[i][core]; }
	}
	if(HAS.call(PHRASES, core)){ return PHRASES[core]; }
	if(HAS.call(GEN_PHRASES, core)){ return GEN_PHRASES[core]; }
	if(HAS.call(EXTRA_PHRASES, core)){ return EXTRA_PHRASES[core]; }
	return HAS.call(HELP, core) ? HELP[core] : undefined;
}

function byPattern(core){
	for(let i = 0; i < PATTERNS.length; i += 1){
		const [re, to, only] = PATTERNS[i];
		// 第三项 = 只在这些页面分区里用(同一个字在别页另有所指:印占的「火」是火星、塔罗的「火」是火元素)
		if(only && !only.some((sc)=>curScopes.indexOf(sc) >= 0)){ continue; }
		const m = core.match(re);
		if(!m){ continue; }
		const out = typeof to === 'function' ? to(m, translatePiece) : core.replace(re, to);
		if(out !== undefined && out !== null){ return out; }
	}
	return undefined;
}

// 单段(不再切):整段 → 模板
function translatePiece(core){
	const e = exact(core);
	if(e !== undefined){ return e; }
	return byPattern(core);
}

function punct(sep){
	const t = sep.trim();
	if(!t){ return sep; }
	return HAS.call(PUNCT, t) ? PUNCT[t] : sep;
}

function bySegments(core){
	const parts = core.split(SEP);
	if(parts.length < 2){ return undefined; }
	// 要么带中文的段全部有译文、整段换英文,要么整段保持原文(半中半英的句子不比原文好读;
	// 用户自己写的备注、AI 回答这类长句一般对不全,也就原样不动)。对不上的段记进未翻译清单
	const pending = [];
	const out = parts.map((p, i)=>{
		if(i % 2 === 1){ return p; }   // 分隔符先原样,整段换英文时再换全角标点
		if(!p || !CJK.test(p)){ return p; }
		const t = translatePiece(p);
		if(t !== undefined){ return t; }
		pending.push(p);
		return p;
	});
	if(pending.length){
		pending.forEach(noteMiss);
		return null;   // 切开了、但有段对不上(已按段记进清单)
	}
	return out.map((p, i)=>(i % 2 === 1 ? punct(p) : p)).join('').replace(/ {2,}/g, ' ').trim();
}

// 「标签：取值」一行(局注： 一大段注解):标签、取值各按整段对照(取值的键在抽取时收拢了空白);
// 任一对不上 → undefined,交给切段。取值不带中文的(时间：12:30)不走这里
// 取值超过对照表最长单条(约 7k 字)就不按标签拆,免得长文白跑两遍模板
const BY_LABEL_MAX = 8000;
function byLabel(core){
	const m = core.match(/^([^：:\n]{1,8})[：:]\s*([\s\S]+)$/);
	if(!m || m[2].length > BY_LABEL_MAX || !CJK.test(m[2])){ return undefined; }
	const a = translatePiece(m[1].trim());
	if(a === undefined || a === null){ return undefined; }
	let b = translatePiece(m[2]);
	if(b === undefined && /\s/.test(m[2])){ b = translatePiece(m[2].replace(/\s+/g, ' ').trim()); }
	return b === undefined || b === null ? undefined : `${a}: ${b}`;
}

// 多行块(诗句 + 「荀注：」+ 多行注解 + 依据拼成的一整个文字节点)整块对不上时逐行对照:
// 从每行起,先找能拼成对照表整段键的最长连续几行(抽取时多行原文收成了一个空格;末行须有字,空行不并进来),
// 再退回单行(整句 → 模板 → 切段)。与切段同一口径:每个带中文的行都有着落(有译文,或对照记 null = 古籍原文留中文)
// 才整块换,否则整块原样(用户自己写的多行备注不会半中半英),对不上的行记进清单。
const LINES_MAX = 60;
const SPAN_MAX = 10;
function byLines(core){
	const lines = core.split('\n');
	if(lines.length < 2 || lines.length > LINES_MAX){ return undefined; }
	const out = [];
	let hit = false;
	let failed = false;
	let i = 0;
	while(i < lines.length){
		const raw = lines[i];
		if(!CJK.test(raw)){ out.push(raw); i += 1; continue; }
		let step = 0;
		for(let j = Math.min(lines.length, i + SPAN_MAX); j > i + 1 && !step; j -= 1){
			if(!lines[j - 1].trim()){ continue; }
			const e = exact(lines.slice(i, j).join(' ').replace(/\s+/g, ' ').trim());
			if(e === undefined){ continue; }
			if(e === null){ out.push(...lines.slice(i, j)); } else { out.push(`${raw.match(/^\s*/)[0]}${e}`); hit = true; }
			step = j - i;
		}
		if(step){ i += step; continue; }
		const mm = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
		let t = translatePiece(mm[2]);
		if(t === undefined){ t = byLabel(mm[2]); }
		if(t === undefined){
			t = bySegments(mm[2]);   // 切开后有段对不上 → null(已按段记进清单)
			if(t === undefined){ noteMiss(mm[2]); }
			if(t === undefined || t === null){ failed = true; }
		}
		if(t === undefined || t === null){ out.push(raw); } else { out.push(`${mm[1]}${t}${mm[3]}`); hit = true; }
		i += 1;
	}
	return hit && !failed ? out.join('\n') : null;
}

// scope:页面分区名(见 scriptMode.js 的 I18N_SCOPE_ATTR);该页有自己的对照就先查它。inHelp:这段字在帮助手册正文里
export function toEn(text, scope, inHelp){
	const s = text === undefined || text === null ? '' : `${text}`;
	// 单独成节点的中文标点(标签与取值之间的「：」、句末「。」)换成英文标点
	// (译文首尾的空格交给 scriptMode 的接缝处理:挨着标点 / 没有邻居时去掉)
	if(s && ONLY_CJK_PUNCT.test(s)){ return [...s.trim()].map((c)=>(HAS.call(PUNCT, c) ? PUNCT[c] : c)).join('').replace(/ {2,}/g, ' '); }
	if(!s || !CJK.test(s)){ return s; }
	const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/);
	const lead = m[1]; const core = m[2]; const trail = m[3];
	const scopes = scope ? `${scope}`.split(/\s+/).filter(Boolean) : [];
	scopeTables = [];
	scopes.forEach((sc)=>[SCOPED, GEN_SCOPED, EXTRA_SCOPED].forEach((t)=>{ if(HAS.call(t, sc)){ scopeTables.push(t[sc]); } }));
	curScope = scopes[0];
	curScopes = scopes;
	curHelp = !!inHelp;
	try{
		let out = translatePiece(core);
		// 对照表的键在抽取时把空白串(含换行)收成一个空格:多行原文(模板字面量的说明段)按收拢后的整段再对一次,
		// 免得整段译文在那里却退回逐段切词
		if(out === undefined && /\s\s|[\t\n\r\f\v]/.test(core)){ out = translatePiece(core.replace(/\s+/g, ' ')); }
		if(out === undefined && core.indexOf('\n') >= 0){ out = byLines(core); }
		if(out === undefined){ out = byLabel(core); }
		if(out === undefined){ out = bySegments(core); }
		if(out === null){ return s; }
		if(out === undefined){ noteMiss(core); return s; }
		// 译成空(英文语序已在别处表达的句尾字):两侧空白只留一份,免得「☉  (庙)」
		if(out === '' && lead && trail){ return lead; }
		return `${lead}${out}${trail}`;
	}finally{
		scopeTables = [];
		curScope = undefined;
		curScopes = [];
		curHelp = false;
	}
}

// 未翻译清单(按出现次数排;scope = 首次出现所在的页面分区,补译时据此归页);reset 清零。只读本次运行的统计,不碰任何存储。
export function enMisses(){
	return Array.from(misses.entries()).sort((a, b)=>b[1].count - a[1].count).map(([text, m])=>({ text, count: m.count, scope: m.scope }));
}
export function resetEnMisses(){
	misses.clear();
}
if(typeof window !== 'undefined'){
	window.__horosaI18n = { misses: enMisses, reset: resetEnMisses, phraseCount: ()=>Object.keys(PHRASES).length + Object.keys(GEN_PHRASES).length + Object.keys(EXTRA_PHRASES).length };
}

export default toEn;
