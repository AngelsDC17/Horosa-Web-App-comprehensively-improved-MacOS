// 盘面名词「白话一句」覆盖率:紫微星曜、八字十神 / 十二长生 / 神煞 / 纳音,对着各自的名字全集逐个查,一个不漏。
// 名字全集从算的地方取(后端紫微星曜表、八字神煞实算、六十甲子纳音),不另抄一份。
import fs from 'fs';
import path from 'path';
import { LunarUtil } from 'lunar-javascript';
import { toEn } from '../../utils/scriptConvert/enConverter';
import { calcFourPillarShenSha, calcFlowShenSha, SHENSHA_GROUP_TAGS } from '../../utils/baziShenShaLocal';
import {
	ZIWEI_STAR_PLAIN, BAZI_TENGOD_PLAIN, BAZI_SHENSHA_PLAIN, NAYIN_PLAIN, CHANGSHENG_PLAIN,
	ziweiStarTips, baziTenGodPlain, baziHiddenStemPlain, baziShenshaPlain, nayinPlain, changshengPlain,
} from '../plainGloss';

const ZW_DIR = path.join(__dirname, '../../../../astrostudysrv/astrostudycn/src/main/java/spacex/astrostudycn/helper');
const readZw = (f)=>JSON.parse(fs.readFileSync(path.join(ZW_DIR, f), 'utf8'));
const JIAZI = Array.from({ length: 60 }, (_, i)=>`${'甲乙丙丁戊己庚辛壬癸'[i % 10]}${'子丑寅卯辰巳午未申酉戌亥'[i % 12]}`);
const P = (gz)=>({ stem: { cell: gz[0] }, branch: { cell: gz[1] } });
const missing = (names, fn)=>Array.from(new Set(names)).filter((n)=>!fn(n));

describe('紫微星曜白话覆盖', ()=>{
	const rules = readZw('zwrules.json');
	const small = readZw('ziweismallstars.json');
	const jiang = readZw('ziweijiang.json');
	const names = [
		...rules.ZWStarArray, ...Object.keys(rules.RuleStars),
		...small.changsheng, ...small.bosi, ...small.taisui,
		...Object.keys(jiang[Object.keys(jiang)[0]]),
		...['ziweiyeargan.json', 'ziweiyearzi.json', 'ziweimonth.json', 'ziweitimezi.json'].flatMap((f)=>Object.keys(readZw(f))),
		'副截空', '副旬空',   // 截空 / 旬空的副位(盘上单列)
	];
	it('后端会排上盘的每颗星都有一句白话', ()=>{
		expect(missing(names, (n)=>ZIWEI_STAR_PLAIN[n])).toEqual([]);
		expect(names.length).toBeGreaterThanOrEqual(110);
	});
	it('悬停:白话在前、判语在后;没有判语的星也有白话;借紫微盘的其他技法(空判语表)不加', ()=>{
		const tips = ziweiStarTips(rules.RuleStars, '紫微');
		expect(tips[0]).toBe(ZIWEI_STAR_PLAIN.紫微);
		expect(tips.slice(1)).toEqual(rules.RuleStars.紫微);
		expect(ziweiStarTips(rules.RuleStars, '副旬空')).toEqual([ZIWEI_STAR_PLAIN.副旬空]);
		expect(ziweiStarTips({}, '紫微')).toBe(null);
		expect(ziweiStarTips(null, '紫微')).toBe(null);
		expect(ziweiStarTips(rules.RuleStars, '流禄')).toBe(rules.RuleStars.流禄 || null);   // 流年星不套本命星
	});
});

describe('八字白话覆盖', ()=>{
	it('十神全名与盘上一字简称都对得上', ()=>{
		expect(Object.keys(BAZI_TENGOD_PLAIN).length).toBe(11);
		expect(missing(['比', '劫', '食', '伤', '才', '财', '杀', '官', '枭', '印', '日元', ...Object.values(LunarUtil.SHI_SHEN).filter((v)=>!/[{}]/.test(v))], baziTenGodPlain)).toEqual([]);
		expect(baziTenGodPlain('才')).toBe(BAZI_TENGOD_PLAIN.偏财);
		expect(baziHiddenStemPlain('丁比')).toBe(BAZI_TENGOD_PLAIN.比肩);
		Object.entries(BAZI_TENGOD_PLAIN).forEach(([k, v])=>expect(v.startsWith(`${k}:`)).toBe(true));
	});
	it('十二长生', ()=>{
		expect(missing(['长生', '沐浴', '冠带', '临官', '帝旺', '衰', '病', '死', '墓', '绝', '胎', '养'], changshengPlain)).toEqual([]);
		expect(Object.keys(CHANGSHENG_PLAIN).length).toBe(12);
	});
	it('神煞:分组表全集 + 六十甲子四柱 / 流运实算出来的每个名字', ()=>{
		const got = [...Object.keys(SHENSHA_GROUP_TAGS)];
		['xieji', 'ziping'].forEach((tianyiSchool)=>{
			for(let i = 0; i < 60; i += 1){
				for(const step of [1, 7, 13, 29]){
					const four = { year: P(JIAZI[i]), month: P(JIAZI[(i + step) % 60]), day: P(JIAZI[(i * 7 + step) % 60]), time: P(JIAZI[(i * 11 + step * 3) % 60]) };
					['year', 'day'].forEach((pos)=>{
						const r = calcFourPillarShenSha(four, pos, { tianyiSchool });
						Object.values(r).forEach((arr)=>got.push(...arr));
					});
					JIAZI.forEach((gz)=>got.push(...calcFlowShenSha(four, gz[0], gz[1], { tianyiSchool })));
				}
			}
		});
		expect(missing(got, baziShenshaPlain)).toEqual([]);
		expect(Object.keys(BAZI_SHENSHA_PLAIN).length).toBeGreaterThanOrEqual(49);
	});
	it('神煞:后端排盘(远古年份等)的写法也认 —— 斜杠两种叫法、别名;冷僻的几个有意不配(没把握不编)', ()=>{
		const GODS = path.resolve(__dirname, '../../../../astrostudysrv/astrostudy/src/main/java/spacex/astrostudy/helper/gods.json');
		const names = JSON.parse(fs.readFileSync(GODS, 'utf8')).map((g)=>g.name).filter(Boolean);
		expect(names.length).toBeGreaterThan(40);
		const NO_GLOSS = ['倒戈', '倒插', '刃符', '干墓(水土同)', '披头', '日破', '游都', '长生(水土同)', '阴刃', '黄幡', '豹尾'];
		expect(names.filter((n)=>!baziShenshaPlain(n) && NO_GLOSS.indexOf(n) < 0)).toEqual([]);
		expect(NO_GLOSS.filter((n)=>names.indexOf(n) < 0)).toEqual([]);   // 名单不留过期项
		expect(baziShenshaPlain('咸池/桃花')).toBe(BAZI_SHENSHA_PLAIN.桃花);
		expect(baziShenshaPlain('阳刃')).toBe(BAZI_SHENSHA_PLAIN.羊刃);
		expect(baziShenshaPlain('禄勋/干禄')).toBe(BAZI_SHENSHA_PLAIN.禄神);
		expect(baziShenshaPlain('不存在')).toBe('');
	});
	it('纳音:六十甲子三十音全有,旧写法别名也认', ()=>{
		const all = Array.from(new Set(JIAZI.map((gz)=>LunarUtil.NAYIN[gz])));
		expect(all.length).toBe(30);
		expect(missing(all, nayinPlain)).toEqual([]);
		expect(Object.keys(NAYIN_PLAIN).length).toBe(30);
		expect(nayinPlain('井泉水')).toBe(NAYIN_PLAIN.泉中水);
	});
});

describe('写法', ()=>{
	it('每句都是一句话:不空、不超 60 字、句末有句号', ()=>{
		[ZIWEI_STAR_PLAIN, BAZI_TENGOD_PLAIN, BAZI_SHENSHA_PLAIN, NAYIN_PLAIN].forEach((tbl)=>Object.entries(tbl).forEach(([k, v])=>{
			expect([k, typeof v === 'string' && v.length > 4 && v.length <= 60 && /[。)]$/.test(v)]).toEqual([k, true]);
		}));
	});
	it('英文界面每句都有整句译文(紫微盘悬停按紫微页、八字按八字页查)', ()=>{
		const CJK = /[\u3400-\u9fff]/;
		const left = [];
		[[ZIWEI_STAR_PLAIN, 'ziwei'], [BAZI_TENGOD_PLAIN, 'bazi'], [BAZI_SHENSHA_PLAIN, 'bazi'], [NAYIN_PLAIN, 'bazi'], [CHANGSHENG_PLAIN, 'bazi']].forEach(([tbl, scope])=>{
			Object.entries(tbl).forEach(([k, v])=>{ if(CJK.test(toEn(v, scope))){ left.push(`${scope}:${k}`); } });
		});
		expect(left).toEqual([]);
	});
});
