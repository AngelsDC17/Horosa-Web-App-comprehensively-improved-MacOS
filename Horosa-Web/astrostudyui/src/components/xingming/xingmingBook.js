// 姓名本:用户存下的姓名(自己填的,或从当前命盘存进来的)—— 姓、名、性别、逐字选的繁体与手填笔画、比名候选、备注。
// 用户数据(随全量备份走、恢复时按条目并集);读走 readUserDataJson(坏内容先留档再当空),写走 safeJsonStringifyToStorage,
// 写不进回失败、界面如实提示。一个姓名只占一条(口径见 xingmingBookSpec):再存同名 = 更新那一条,不出两条。
import { readUserDataJson, safeJsonStringifyToStorage } from '../../utils/safeStorage';
import { hanOnly } from './core/xingmingEngine';
import { normalizeXingmingRecord } from './xingmingSnapshot';
import { XINGMING_BOOK_KEY, XINGMING_BOOK_MAX } from './xingmingBookSpec';

export { XINGMING_BOOK_KEY, XINGMING_BOOK_MAX };
export const XINGMING_BOOK_NOTE_MAX = 200;

let seq = 0;
function newId(now){ seq += 1; return `xm${now.toString(36)}${seq.toString(36)}`; }

// 坏条目(缺姓或名、姓超过两字、名超过四字)整条丢掉;其余字段各自校正
export function normalizeBookEntry(e){
	if(!e || typeof e !== 'object' || Array.isArray(e)){ return null; }
	const surname = hanOnly(e.surname);
	const given = hanOnly(e.given);
	if(!surname || !given || Array.from(surname).length > 2 || Array.from(given).length > 4){ return null; }
	const x = normalizeXingmingRecord(e);
	const num = (v)=>(Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : 0);
	const out = {
		id: typeof e.id === 'string' && e.id ? e.id.slice(0, 40) : '',
		surname, given,
		gender: e.gender === 'male' || e.gender === 'female' ? e.gender : '',
		trad: x.trad || {}, overrides: x.overrides || {}, candidates: x.candidates || [],
		note: typeof e.note === 'string' ? e.note.slice(0, XINGMING_BOOK_NOTE_MAX) : '',
		createdAt: num(e.createdAt), updatedAt: num(e.updatedAt),
	};
	if(!out.createdAt){ out.createdAt = out.updatedAt; }
	return out;
}

export function listBook(){
	const raw = readUserDataJson(XINGMING_BOOK_KEY, []);
	const list = (Array.isArray(raw) ? raw : []).map(normalizeBookEntry).filter((e)=>e && e.id);
	return list.sort((a, b)=>b.updatedAt - a.updatedAt);
}

export function findBookEntry(surname, given){
	const s = hanOnly(surname);
	const g = hanOnly(given);
	if(!s || !g){ return null; }
	return listBook().find((e)=>e.surname === s && e.given === g) || null;
}

// 存一条:同一姓名已在本里就更新那一条(编号与建立时间不变),否则新建;满了不挤掉旧的,回 full
// 回值 { ok, entry, created } 或 { ok: false, reason: 'invalid' | 'full' | 'write' }
export function saveBookEntry(entry, now = Date.now()){
	const e = normalizeBookEntry({ ...entry, updatedAt: now });
	if(!e){ return { ok: false, reason: 'invalid' }; }
	const list = listBook();
	const i = list.findIndex((x)=>x.surname === e.surname && x.given === e.given);
	let saved;
	let next;
	if(i >= 0){
		saved = { ...e, id: list[i].id, createdAt: list[i].createdAt || now };
		next = [saved, ...list.filter((_, j)=>j !== i)];
	}else{
		if(list.length >= XINGMING_BOOK_MAX){ return { ok: false, reason: 'full' }; }
		saved = { ...e, id: newId(now), createdAt: now };
		next = [saved, ...list];
	}
	if(!safeJsonStringifyToStorage(XINGMING_BOOK_KEY, next)){ return { ok: false, reason: 'write' }; }
	return { ok: true, entry: saved, created: i < 0 };
}

export function removeBookEntry(id){
	const list = listBook();
	const next = list.filter((x)=>x.id !== id);
	if(next.length === list.length){ return true; }
	return safeJsonStringifyToStorage(XINGMING_BOOK_KEY, next);
}
