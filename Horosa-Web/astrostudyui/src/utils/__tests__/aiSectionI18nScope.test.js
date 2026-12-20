// AI 导出 / 挂载「纳入内容段」段名的英文:每个技法都有对应页面分区,每条段名在它所属技法的分区下都译得出英文。
import { AI_EXPORT_TECHNIQUES, AI_EXPORT_PRESET_SECTIONS } from '../aiExport/presets';
import { aiSectionI18nScope, aiSectionPagesOf, AI_SECTION_SCOPE } from '../aiSectionI18nScope';
import { toEn } from '../scriptConvert/enConverter';

const CJK = /[㐀-鿿]/;

describe('段名英文分区', ()=>{
	it('每个可导出技法都对上了页面分区,分区串以段名专用分区打头', ()=>{
		const missing = AI_EXPORT_TECHNIQUES.map((t)=>t.key).filter((k)=>!aiSectionPagesOf(k));
		expect(missing).toEqual([]);
		AI_EXPORT_TECHNIQUES.forEach((t)=>{ expect(aiSectionI18nScope(t.key).split(' ')[0]).toBe(AI_SECTION_SCOPE); });
	});
	it('每条预设段名在所属技法分区下都有英文', ()=>{
		const left = [];
		Object.entries(AI_EXPORT_PRESET_SECTIONS).forEach(([k, arr])=>{
			arr.forEach((sec)=>{ if(CJK.test(toEn(sec, aiSectionI18nScope(k)))){ left.push(`${k}:${sec}`); } });
		});
		expect(left).toEqual([]);
	});
	it('同名段按技法取那一页的叫法', ()=>{
		expect(toEn('定局', aiSectionI18nScope('tarot'))).toBe('Verdict');
		expect(toEn('大格', aiSectionI18nScope('liureng'))).toBe('Major Patterns');
		expect(toEn('宫位力（Bhava Bala）', aiSectionI18nScope('indiachart'))).toBe('House Strength (Bhava Bala)');
		expect(toEn('大运', aiSectionI18nScope('bazizeri'))).toBe(toEn('大运', aiSectionI18nScope('bazi')));
		expect(toEn('三传', aiSectionI18nScope('xiaoliuren'))).toBe('Three Transmissions');
	});
});
