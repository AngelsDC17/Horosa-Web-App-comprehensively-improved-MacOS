// 农历月首前后端同一份:后端计算服务查的官方月表(astropy/astrostudy/jieqi/data/official_lunar_months.json)
// 必须等于当前 lunar-javascript 导出的结果 —— 前端八字与各页本地农历直接用这个库,后端紫微、六壬等查那份表,
// 两边任一处变了而另一处没跟上,同一个生日的农历就会差一天。
// 判红时的修法:在 astrostudyui 下运行 node scripts/export-official-lunar-months.js 重新导出(同时核对后端测试)。
import fs from 'fs';
import { Solar } from 'lunar-javascript';

const { render, build, OUT } = require('../../../scripts/export-official-lunar-months');

describe('官方农历月表与前端农历库同源', ()=>{
	it('后端月表 = 当前 lunar-javascript 导出(逐字节)', ()=>{
		const lunar = require('lunar-javascript');
		const ok = fs.readFileSync(OUT, 'utf8') === render(lunar);
		expect(ok).toBe(true);
	});

	it('抽查:史料记载的农历生日与 1914 年按北京地方时编算的月首', ()=>{
		// 苏轼生于景祐三年十二月十九日(1037-01-08,儒略历);纯天文推算会得腊月二十
		const su = Solar.fromYmd(1037, 1, 8).getLunar();
		expect([su.getMonth(), su.getDay()]).toEqual([12, 19]);
		// 1914 年十月初一:当年历书按北京地方平时编算,朔在东八区 11-18 00:01,地方时仍在 11-17
		const d = Solar.fromYmd(1914, 11, 17).getLunar();
		expect([d.getMonth(), d.getDay()]).toEqual([10, 1]);
		const table = build(require('lunar-javascript'));
		// 首年 = 公元前 2 年(天文纪年 -1),只收冬月起:与后端天文推算在这个冬月同日同名接缝
		expect(table.firstYear).toBe(-1);
		expect(table.lastYear).toBe(9999);
	});
});
