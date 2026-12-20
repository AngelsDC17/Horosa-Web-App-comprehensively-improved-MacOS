// 灵签页的英文:界面现拼的字(签号序数、签等、分类断类名、签谱名 / 说明、掷筊结果、问类、显示项)在灵签页分区下一律不许留中文;
// 签文本身(签诗 / 解签 / 典故 / 签题)挂 horosa-script-keep 不译,不在此列。
import { toEn } from '../../../utils/scriptConvert/enConverter';
import { LINGQIAN_SETS } from '../data/lingqianSets';
import {
	LINGQIAN_SET_KEYS, LINGQIAN_SET_META, LINGQIAN_JIE_META, LINGQIAN_VISIBLE_LABELS, LINGQIAN_CATEGORY_OPTIONS, LINGQIAN_FENLEI_LABEL,
} from '../lingqianMeta';
import { lingqianOrdinal, lingqianSetLabel } from '../lingqianSnapshot';
import { JIAO_MODES, JIAO_FACES } from '../core/lingqianCast';

const CJK = /[㐀-鿿]/;
const SCOPE = 'lingqian cnyibu';
const en = (s)=>toEn(s, SCOPE);
const leftovers = (list)=>Array.from(new Set(list.filter(Boolean))).filter((s)=>CJK.test(en(s)));

describe('灵签页英文', ()=>{
	it('签号序数 1–100 换成 Lot N', ()=>{
		expect(en(lingqianOrdinal(1))).toBe('Lot 1');
		expect(en(lingqianOrdinal(10))).toBe('Lot 10');
		expect(en(lingqianOrdinal(23))).toBe('Lot 23');
		expect(en(lingqianOrdinal(100))).toBe('Lot 100');
		const bad = [];
		for(let n = 1; n <= 100; n += 1){ if(en(lingqianOrdinal(n)) !== `Lot ${n}`){ bad.push(`${n}:${lingqianOrdinal(n)}→${en(lingqianOrdinal(n))}`); } }
		expect(bad).toEqual([]);
	});
	it('四套签谱出现过的签等全有英文', ()=>{
		const grades = [];
		LINGQIAN_SETS.forEach((s)=>s.signs.forEach((g)=>grades.push(g.grade)));
		expect(leftovers(grades)).toEqual([]);
		expect(en('上上')).toBe('Upper-Upper');
		expect(en('下下')).toBe('Lower-Lower');
	});
	it('签谱名 / 说明、解签段名、显示项、问类、分类断类名、掷筊档与结果全有英文', ()=>{
		const labels = [];
		LINGQIAN_SET_KEYS.forEach((k)=>{ labels.push(lingqianSetLabel(k), LINGQIAN_SET_META[k].note); });
		Object.keys(LINGQIAN_JIE_META).forEach((k)=>labels.push(LINGQIAN_JIE_META[k].label));
		Object.keys(LINGQIAN_VISIBLE_LABELS).forEach((k)=>labels.push(LINGQIAN_VISIBLE_LABELS[k]));
		LINGQIAN_CATEGORY_OPTIONS.forEach((o)=>labels.push(o.label));
		Object.keys(LINGQIAN_FENLEI_LABEL).forEach((k)=>labels.push(LINGQIAN_FENLEI_LABEL[k]));
		JIAO_MODES.forEach((m)=>labels.push(m.label));
		Object.keys(JIAO_FACES).forEach((k)=>labels.push(JIAO_FACES[k].label, JIAO_FACES[k].tip));
		expect(leftovers(labels)).toEqual([]);
		// 签簿里的六甲是孕产,不是六甲旬首
		expect(en('六甲')).toBe('Pregnancy');
	});
	it('页面现拼的句子(求签回合 / 许可 / 签数)有整句英文', ()=>{
		expect(en('第 3 轮才算数:前 2 轮未得圣筊,签放回重求')).toBe('Counted on round 3: the first 2 rounds got no holy answer, so the lot went back and was drawn again');
		expect(en('许可:CC BY-SA 4.0')).toBe('License: CC BY-SA 4.0');
		expect(en('共 100 签')).toBe('100 lots');
	});
});
