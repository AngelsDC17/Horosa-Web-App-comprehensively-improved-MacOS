#!/usr/bin/env node
/*
 * export-official-lunar-months.js —— 把前端农历库 lunar-javascript 的月表导出给后端计算服务用。
 *
 * 农历月首(初一落在哪天)前后端必须是同一份:前端八字与各页本地农历直接用 lunar-javascript,
 * 后端排盘服务(紫微、六壬等)查这份导出表。lunar-javascript 按历代实际颁行的历法给月首
 * (古代的平朔与各朝历法、1914–1928 年按北京地方时编算的历书等),与后端纯天文推算在古代约四分之一的月份差一天。
 *
 * 用法(在 Horosa-Web/astrostudyui 下):
 *   node scripts/export-official-lunar-months.js            写出 ../astropy/astrostudy/jieqi/data/official_lunar_months.json
 *   node scripts/export-official-lunar-months.js --check    只比对,不一致时退出码 1
 *
 * 格式:
 *   firstYear / lastYear:农历年(天文纪年,0 = 公元前 1 年);firstJdn:firstYear 第一个月初一的儒略日数(当日正午)。
 *   首年(-1 = 公元前 2 年)只收它的冬月起几个月:这个冬月(公元前 2 年 11 月 27 日)与后端天文推算同日同名,
 *   后端在这里由天文推算接上这份表,接头处不重日、不错月(公元前 1 年整年都在表内;再早一年起两边几乎月月差一天)。
 *   这几个月取农历库换算公元前 1 年日期时所用的那份(LunarYear.fromYear(0) 里列出的上一年月份:冬月、闰冬月、腊月)。
 *   农历库的 LunarYear.fromYear(-1) 对这几个月另有一种排法(冬月后直接腊月,于是公元前 1 年初出现两个腊月),不取;
 *   同一算法的另一实现 sxtwl 逐日给出的也是冬月、闰冬月、腊月。
 *   years[i] 对应农历年 firstYear + i,写成「月序.大小月」:
 *     月序 —— 常规年只写闰月号(0 = 无闰);月序不规整的年(历史上改过岁首)写成 s 开头、逗号分隔的完整月序,负数为闰月;
 *     大小月 —— 按月序逐月一位(1 = 大月 30 天,0 = 小月 29 天),高位在前,写成十六进制;
 *              有不是 29 / 30 天的月(改历之际,如公元 236 年腊月 28 天)的年写成 n 开头(十六进制里不会出现的字母)、逗号分隔的逐月天数。
 *   各年首尾相接:下一年第一个月初一 = 上一年最后一个月初一 + 该月天数。
 */
const fs = require('fs');
const path = require('path');

const FIRST_YEAR = -1;
const LAST_YEAR = 9999;
const OUT = path.resolve(__dirname, '..', '..', 'astropy', 'astrostudy', 'jieqi', 'data', 'official_lunar_months.json');

function build(lunar){
	const { LunarYear } = lunar;
	const years = [];
	let firstJdn = null;
	let expectNext = null;
	for(let y = FIRST_YEAR; y <= LAST_YEAR; y++){
		// 首年取次年列出的上一年月份(从冬月起),见文件头
		const ms = LunarYear.fromYear(y === FIRST_YEAR ? y + 1 : y).getMonths().filter((m) => m.getYear() === y);
		if(y === FIRST_YEAR && (ms[0].getMonth() !== 11)){
			throw new Error(`农历 ${y} 年接缝月不是冬月`);
		}
		const seq = ms.map((m) => m.getMonth());
		const first = Math.round(ms[0].getFirstJulianDay());
		if(firstJdn === null){ firstJdn = first; }
		if(expectNext !== null && first !== expectNext){
			throw new Error(`农历 ${y} 年首月初一 ${first} 与上一年末 ${expectNext} 不相接`);
		}
		let leap = 0;
		seq.forEach((v) => { if(v < 0){ leap = -v; } });
		const regular = [];
		for(let k = 1; k <= 12; k++){ regular.push(k); if(k === leap){ regular.push(-k); } }
		const order = seq.join(',') === regular.join(',') ? String(leap) : `s${seq.join(',')}`;
		const days = ms.map((m) => m.getDayCount());
		let lens;
		if(days.every((n) => n === 29 || n === 30)){
			let bits = 0n;
			days.forEach((n) => { bits = (bits << 1n) | (n === 30 ? 1n : 0n); });
			lens = bits.toString(16);
		}else{
			lens = `n${days.join(',')}`;
		}
		years.push(`${order}.${lens}`);
		const last = ms[ms.length - 1];
		expectNext = Math.round(last.getFirstJulianDay()) + last.getDayCount();
	}
	return { firstYear: FIRST_YEAR, lastYear: LAST_YEAR, firstJdn, years };
}

function render(lunar){
	const pkg = require('lunar-javascript/package.json');
	const table = build(lunar);
	const doc = {
		source: `lunar-javascript ${pkg.version} (MIT) · LunarYear.getMonths()`,
		note: '农历月首(北京时间历日)前后端同一份;由 astrostudyui/scripts/export-official-lunar-months.js 生成,勿手改。格式见该脚本文件头。',
		...table,
	};
	return `${JSON.stringify(doc)}\n`;
}

module.exports = { build, render, OUT };

if(require.main === module){
	const text = render(require('lunar-javascript'));
	if(process.argv.includes('--check')){
		const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
		if(cur !== text){
			console.error(`不一致:${OUT} 与当前 lunar-javascript 导出结果不同,请重新运行本脚本`);
			process.exit(1);
		}
		console.log('一致');
	}else{
		fs.mkdirSync(path.dirname(OUT), { recursive: true });
		fs.writeFileSync(OUT, text);
		console.log(OUT);
	}
}
