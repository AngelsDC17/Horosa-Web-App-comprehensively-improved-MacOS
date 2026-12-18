// 英文界面:奇门象意说明框(十天干 / 八门 / 九星 / 八神 / 地支 / 八卦宫)整框译全;
// 说明框自带对照分区,框里的单字取象(「心」「合」「钱」)只在框里这样译,页面其余处的同一个字不受影响。
import React from 'react';
import { toEn } from '../../../utils/scriptConvert/enConverter';
import { GLYPH_SCOPE } from '../../../utils/scriptConvert/enGlyphText';
import { buildQimenXiangTipObj, formatQimenDocLineToHtml, qimenDocI18nScope, QIMEN_DOC_I18N_SCOPE } from '../QimenXiangDoc';
import { toQimenMeaningTip } from '../../sanshi/main/meaningTips';
import { renderToStaticMarkup } from 'react-dom/server';
import { renderMeaningContent } from '../../astro/AstroMeaningPopover';
import DunJiaBoard from '../DunJiaBoard';

// 被测文件按构建期自动注入 React 写 JSX;测试里补全局
global.React = React;

const CJK = /[㐀-鿿]/;
const ENTRIES = {
	stem: ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'],
	door: ['休门', '生门', '伤门', '杜门', '景门', '死门', '惊门', '开门'],
	star: ['天蓬', '天任', '天冲', '天辅', '天英', '天芮', '天禽', '天柱', '天心'],
	god: ['值符', '螣蛇', '太阴', '六合', '白虎', '玄武', '九地', '九天', '勾陈', '太常', '朱雀'],
	branch: ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'],
	palace: ['坎', '坤', '震', '巽', '乾', '兑', '艮', '离'],
};

// 说明框里实际显示的字:标题、小标题、每行整行,以及加粗 / 红字切开后的各段
function shownStrings(tip){
	const out = [tip.title];
	tip.blocks.forEach((b)=>{
		if(b.type === 'subTitle'){ out.push(b.text); }
		if(b.type === 'text'){
			const html = formatQimenDocLineToHtml(b.text);
			out.push(html.replace(/<[^>]+>/g, ''));
			html.split(/<[^>]+>/).forEach((p)=>out.push(p));
		}
	});
	return out.filter((s)=>s && CJK.test(s));
}

describe('奇门象意说明框:英文整框译全', ()=>{
	const tips = [];
	Object.keys(ENTRIES).forEach((type)=>ENTRIES[type].forEach((name)=>tips.push([type, name, buildQimenXiangTipObj(type, name)])));

	it('58 个条目都查得到', ()=>{
		expect(tips.length).toBe(58);
		expect(tips.filter(([, , t])=>!t).map(([ty, n])=>`${ty}:${n}`)).toEqual([]);
	});

	['dunjia', 'sanshiunited'].forEach((page)=>{
		it(`${page} 页的说明框:每一段都换成英文`, ()=>{
			const scope = `${qimenDocI18nScope(page)} ${GLYPH_SCOPE}`;
			const left = [];
			tips.forEach(([, , tip])=>shownStrings(tip).forEach((s)=>{
				const en = toEn(s, scope);
				if(!en || CJK.test(en)){ left.push(s); }
			}));
			expect([...new Set(left)]).toEqual([]);
		});
	});

	it('代表句:分隔符「．」按「 · 」译;红字切开的半句、整句注释照常', ()=>{
		const scope = `${qimenDocI18nScope('dunjia')} ${GLYPH_SCOPE}`;
		expect(toEn('挺立．老大', scope)).toBe('Upright · Number One');
		expect(toEn('，名贵，', scope)).toBe(', Precious,');
		expect(toEn('鼠。水。正北、坎宫。冬、夜半。', scope)).toBe('Rat. Water. North, Kan Palace. Winter, midnight.');
	});

	it('分区只在说明框里生效:页面其余处的单字不受影响', ()=>{
		['心', '合', '钱', '风'].forEach((w)=>{
			expect(toEn(w, `dunjia ${GLYPH_SCOPE}`)).toBe(w);
			expect(toEn(w, `sanshiunited ${GLYPH_SCOPE}`)).toBe(w);
		});
		expect(toEn('心', `${qimenDocI18nScope('dunjia')} ${GLYPH_SCOPE}`)).toBe('Heart');
	});

	it('三式合一的释义对象带上分区(通用释义框按它标根节点)', ()=>{
		const t = toQimenMeaningTip(buildQimenXiangTipObj('door', '休门'));
		expect(t.i18n).toBe(`${QIMEN_DOC_I18N_SCOPE} sanshiunited`);
		expect(renderToStaticMarkup(renderMeaningContent(t))).toMatch(/^<div data-horosa-i18n="qmxiang sanshiunited"/);
		// 别的释义(星盘星曜等)不带分区属性,照所在页取
		expect(renderToStaticMarkup(renderMeaningContent({ title: '太阳', tips: ['光明'] }))).not.toMatch(/data-horosa-i18n/);
	});

	it('奇门盘的说明(悬停框与导出网页用的 HTML)根节点带分区', ()=>{
		const tip = buildQimenXiangTipObj('stem', '丙');
		const html = DunJiaBoard.prototype.qimenDocTipHtml.call({ tipTitleOf: (o)=>o.title }, tip);
		expect(html).toMatch(/^<div data-horosa-i18n="qmxiang dunjia"/);
		const pop = renderToStaticMarkup(DunJiaBoard.prototype.renderQimenDocPopover.call({ tipTitleOf: (o)=>o.title }, tip));
		expect(pop).toMatch(/^<div data-horosa-i18n="qmxiang dunjia"/);
	});
});
