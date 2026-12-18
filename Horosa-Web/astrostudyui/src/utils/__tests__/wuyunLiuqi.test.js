// 五运六气引擎:中运、主运、司天在泉、主客气、加临、同化按《素问》运气七篇的经文表逐项核,客运按教材「太少相间」核(六十甲子全查,不抽样)。
import {
	wuyunOfGanzhi, wuyunGanzhiOfYear, wuyunTimeline, wuyunAt, wuyunYear, beijingJdOf, jialinRelation, LIUQI,
} from '../wuyunLiuqi';

const GAN = '甲乙丙丁戊己庚辛壬癸';
const ZHI = '子丑寅卯辰巳午未申酉戌亥';
const JIAZI = Array.from({ length: 60 }, (_, i)=>`${GAN[i % 10]}${ZHI[i % 12]}`);
const ALL = JIAZI.map((gz)=>wuyunOfGanzhi(gz));
const yearsWith = (tag)=>ALL.filter((w)=>w.tonghua.indexOf(tag) >= 0).map((w)=>w.gz).sort();
const sorted = (s)=>s.split(' ').sort();

describe('五运六气 · 年结构', ()=>{
	test('六十甲子都排得出;非干支 / 阴阳错配的输入返回 null', ()=>{
		expect(ALL.every(Boolean)).toBe(true);
		expect(wuyunOfGanzhi('甲丑')).toBe(null);
		expect(wuyunOfGanzhi('')).toBe(null);
	});
	test('中运:甲己土 乙庚金 丙辛水 丁壬木 戊癸火,阳干太过阴干不及', ()=>{
		const want = { 甲: '太宫', 乙: '少商', 丙: '太羽', 丁: '少角', 戊: '太徵', 己: '少宫', 庚: '太商', 辛: '少羽', 壬: '太角', 癸: '少徵' };
		ALL.forEach((w)=>expect(`${w.gz}:${w.zhongyun.label}`).toBe(`${w.gz}:${want[w.gan]}`));
		expect(wuyunOfGanzhi('甲子').zhongyun.text).toBe('土运太过');
		expect(wuyunOfGanzhi('癸亥').zhongyun.text).toBe('火运不及');
	});
	test('主运:恒从角起;甲乙丙壬癸年初运太角,丁戊己庚辛年少角,五步太少相间', ()=>{
		ALL.forEach((w)=>{
			expect(w.zhuyun.map((s)=>s.tone).join('')).toBe('角徵宫商羽');
			expect(`${w.gz}:${w.zhuyun[0].label}`).toBe(`${w.gz}:${'甲乙丙壬癸'.indexOf(w.gan) >= 0 ? '太角' : '少角'}`);
			for(let i = 1; i < 5; i++){ expect(w.zhuyun[i].tai).toBe(!w.zhuyun[i - 1].tai); }
			// 中运那一音在主运里与中运同太少
			expect(w.zhuyun.find((s)=>s.tone === w.zhongyun.tone).tai).toBe(w.zhongyun.tai);
		});
		expect(wuyunOfGanzhi('丁卯').zhuyun.map((s)=>s.label).join(' ')).toBe('少角 太徵 少宫 太商 少羽');
	});
	test('客运:中运为初运,五行相生五步,太少相间', ()=>{
		expect(wuyunOfGanzhi('甲子').keyun.map((s)=>s.label).join(' ')).toBe('太宫 少商 太羽 少角 太徵');
		expect(wuyunOfGanzhi('乙丑').keyun.map((s)=>s.label).join(' ')).toBe('少商 太羽 少角 太徵 少宫');
		ALL.forEach((w)=>expect(w.keyun[0].label).toBe(w.zhongyun.label));
	});
	test('司天在泉:子午少阴 丑未太阴 寅申少阳 卯酉阳明 辰戌太阳 巳亥厥阴;在泉一阴一阳相对', ()=>{
		const st = { 子: 'shaoyin', 午: 'shaoyin', 丑: 'taiyin', 未: 'taiyin', 寅: 'shaoyang', 申: 'shaoyang', 卯: 'yangming', 酉: 'yangming', 辰: 'taiyang', 戌: 'taiyang', 巳: 'jueyin', 亥: 'jueyin' };
		const zq = { shaoyin: 'yangming', taiyin: 'taiyang', shaoyang: 'jueyin', yangming: 'shaoyin', taiyang: 'taiyin', jueyin: 'shaoyang' };
		ALL.forEach((w)=>{
			expect(w.sitian).toBe(st[w.zhi]);
			expect(w.zaiquan).toBe(zq[w.sitian]);
		});
	});
	test('客气:司天居三之气、在泉居终之气;子午年 太阳 厥阴 少阴 太阴 少阳 阳明', ()=>{
		expect(wuyunOfGanzhi('甲子').keqi.map((k)=>LIUQI[k].name).join(' ')).toBe('太阳 厥阴 少阴 太阴 少阳 阳明');
		ALL.forEach((w)=>{ expect(w.keqi[2]).toBe(w.sitian); expect(w.keqi[5]).toBe(w.zaiquan); });
	});
	test('主气六步年年不变:厥阴风木 少阴君火 少阳相火 太阴湿土 阳明燥金 太阳寒水', ()=>{
		ALL.forEach((w)=>expect(w.zhuqi.map((k)=>LIUQI[k].full).join(' ')).toBe('厥阴风木 少阴君火 少阳相火 太阴湿土 阳明燥金 太阳寒水'));
	});
	test('运气同化(《六元正纪大论》表):天符十二、岁会八、太乙天符四、同天符六、同岁会六,合计二十六年', ()=>{
		expect(yearsWith('天符')).toEqual(sorted('己丑 己未 戊寅 戊申 戊子 戊午 乙卯 乙酉 丁巳 丁亥 丙辰 丙戌'));
		expect(yearsWith('岁会')).toEqual(sorted('丁卯 戊午 甲辰 甲戌 己丑 己未 乙酉 丙子'));
		expect(yearsWith('太乙天符')).toEqual(sorted('戊午 乙酉 己丑 己未'));
		expect(yearsWith('同天符')).toEqual(sorted('甲辰 甲戌 庚子 庚午 壬寅 壬申'));
		expect(yearsWith('同岁会')).toEqual(sorted('辛丑 辛未 癸卯 癸酉 癸巳 癸亥'));
		expect(ALL.filter((w)=>w.tonghua.length).length).toBe(26);
	});
	test('平气:运太过而被司天所抑、运不及而得司天或岁支之助', ()=>{
		const ping = ALL.filter((w)=>w.pingqi);
		expect(ping.filter((w)=>w.pingqi === '太过被司天所抑').map((w)=>w.gz).sort()).toEqual(sorted('戊辰 戊戌 庚子 庚午 庚寅 庚申'));
		expect(ping.filter((w)=>w.pingqi === '不及得司天之助').map((w)=>w.gz).sort()).toEqual(sorted('乙卯 乙酉 丁巳 丁亥 己丑 己未'));
		expect(ping.filter((w)=>w.pingqi === '不及得岁支之助').map((w)=>w.gz).sort()).toEqual(sorted('丁卯 辛亥 癸巳'));
	});
	test('运气五格:顺化 / 天刑 / 小逆 / 不和 / 天符', ()=>{
		expect(wuyunOfGanzhi('甲子').yunqi.kind).toBe('shunhua');   // 君火司天生土运
		expect(wuyunOfGanzhi('庚子').yunqi.kind).toBe('tianxing');  // 君火司天克金运
		expect(wuyunOfGanzhi('甲寅').yunqi.kind).toBe('shunhua');   // 相火生土
		expect(wuyunOfGanzhi('丙子').yunqi.kind).toBe('buhe');      // 水运克君火
		expect(wuyunOfGanzhi('甲申').yunqi.kind).toBe('shunhua');
		expect(wuyunOfGanzhi('乙丑').yunqi.kind).toBe('shunhua');   // 湿土司天生金运
		expect(wuyunOfGanzhi('壬子').yunqi.kind).toBe('xiaoni');    // 木运生君火
		expect(wuyunOfGanzhi('己丑').yunqi.kind).toBe('tianfu');
	});
	test('客主加临:君位臣顺、臣位君逆;客胜主为从、主胜客为逆', ()=>{
		expect(jialinRelation('shaoyin', 'shaoyang').label).toBe('君位臣(顺)');
		expect(jialinRelation('shaoyang', 'shaoyin').label).toBe('臣位君(逆)');
		expect(jialinRelation('taiyang', 'jueyin').label).toBe('相得·客生主');
		expect(jialinRelation('yangming', 'jueyin').label).toBe('不相得·客胜主(从)');
		expect(jialinRelation('jueyin', 'yangming').label).toBe('不相得·主胜客(逆)');
		expect(jialinRelation('taiyin', 'taiyin').label).toBe('同气');
	});
});

describe('五运六气 · 时刻', ()=>{
	test('运气年干支按公历年(大寒起):2024 甲辰、1984 甲子', ()=>{
		expect(wuyunGanzhiOfYear(2024)).toBe('甲辰');
		expect(wuyunGanzhiOfYear(1984)).toBe('甲子');
		expect(wuyunGanzhiOfYear(4)).toBe('甲子');
	});
	test('交气照交节时刻,交运照《运气论奥》节后日数', ()=>{
		const tl = wuyunTimeline(2024, '+08:00');
		expect(tl.start.at).toBe('2024-01-20 22:07');
		expect(tl.end.at).toBe('2025-01-20 04:00');
		expect(tl.qi.map((q)=>q.at.slice(0, 10))).toEqual(['2024-01-20', '2024-03-20', '2024-05-20', '2024-07-22', '2024-09-22', '2024-11-22']);
		expect(tl.yun[1].at.slice(0, 10)).toBe('2024-04-02');   // 春分 03-20 后十三日
		// 当地钟表:纽约(-05:00)早 13 小时
		expect(wuyunTimeline(2024, '-05:00').start.at).toBe('2024-01-20 09:07');
	});
	test('大寒前后换运气年:2024-01-10 属癸卯年、2024-02-01(立春前)已属甲辰年', ()=>{
		expect(wuyunAt(beijingJdOf('2024/01/10', '12:00:00', '+08:00'), 2024, '+08:00').gz).toBe('癸卯');
		const a = wuyunAt(beijingJdOf('2024/02/01', '12:00:00', '+08:00'), 2024, '+08:00');
		expect(a.gz).toBe('甲辰');
		expect(a.yunIndex).toBe(0);
		expect(a.qiIndex).toBe(0);
		const b = wuyunAt(beijingJdOf('2024/08/01', '12:00:00', '+08:00'), 2024, '+08:00');
		expect(b.qiIndex).toBe(3);   // 大暑后 → 四之气
		expect(b.yunIndex).toBe(2);  // 芒种后十日之后、处暑后七日之前 → 三运
	});
	test('交节当天按时刻分:大寒交节前一分钟仍属上一年', ()=>{
		expect(wuyunAt(beijingJdOf('2024/01/20', '22:06:00', '+08:00'), 2024, '+08:00').gz).toBe('癸卯');
		expect(wuyunAt(beijingJdOf('2024/01/20', '22:08:00', '+08:00'), 2024, '+08:00').gz).toBe('甲辰');
	});
	test('流年整表:当下落在这一年里才标所在步;节气表覆盖不到的年份返回 null', ()=>{
		const now = beijingJdOf('2024/06/01', '00:00:00', '+08:00');
		expect(wuyunYear(2024, '+08:00', now).qiIndex).toBe(2);
		expect(wuyunYear(2025, '+08:00', now).qiIndex).toBe(-1);
		expect(wuyunTimeline(0, '+08:00')).toBe(null);
		expect(wuyunTimeline(9999, '+08:00')).toBe(null);
	});
});
