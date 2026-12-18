// 灵签求签引擎:掷筊三面判定、确认方式的回合语义、同种子同结果、真随机种子按记录回放、落签分布不偏、种子来源三态。
import {
	drawLingqian, jiaoOf, jiaoNeed, resolveLingqianSeed, roundsSummary, computeTimeSeed,
	LINGQIAN_MAX_ROUNDS, LINGQIAN_ENTROPY_BYTES,
} from '../core/lingqianCast';
import { isEntropySeed, newEntropySeed } from '../../../utils/trueRandom';
import { lingqianOrdinal } from '../lingqianSnapshot';

describe('掷筊', ()=>{
	it('一平一凸 = 圣筊;两平 = 笑筊;两凸 = 阴筊', ()=>{
		expect(jiaoOf(true, false)).toBe('sheng');
		expect(jiaoOf(false, true)).toBe('sheng');
		expect(jiaoOf(true, true)).toBe('xiao');
		expect(jiaoOf(false, false)).toBe('yin');
	});
	it('确认方式要几次圣筊:不掷 0 / 一次 1 / 连三 3;认不出的档按一次', ()=>{
		expect([jiaoNeed('none'), jiaoNeed('one'), jiaoNeed('three'), jiaoNeed('x')]).toEqual([0, 1, 3, 1]);
	});
});

describe('求签', ()=>{
	it('同种子同结果(手动 / 时间种子确定性)', ()=>{
		const a = drawLingqian('abc', { count: 100, jiao: 'three' });
		const b = drawLingqian('abc', { count: 100, jiao: 'three' });
		expect(a).toEqual(b);
		expect(a.no).toBeGreaterThanOrEqual(1);
		expect(a.no).toBeLessThanOrEqual(100);
	});
	it('回合语义:最后一轮成立且得到所需次数的圣筊,之前每轮恰在第一个非圣筊处作废', ()=>{
		for(let i = 0; i < 200; i++){
			['none', 'one', 'three'].forEach((jiao)=>{
				const r = drawLingqian(`s${i}`, { count: 53, jiao });
				const need = jiaoNeed(jiao);
				const last = r.rounds[r.rounds.length - 1];
				expect(last.ok).toBe(true);
				expect(last.throws).toEqual(Array(need).fill('sheng'));
				expect(r.no).toBe(last.no);
				r.rounds.slice(0, -1).forEach((rd)=>{
					expect(rd.ok).toBe(false);
					expect(rd.throws.slice(0, -1).every((f)=>f === 'sheng')).toBe(true);
					expect(rd.throws[rd.throws.length - 1]).not.toBe('sheng');
				});
				if(jiao === 'none'){ expect(r.rounds.length).toBe(1); }
				expect(r.rounds.length).toBeLessThanOrEqual(LINGQIAN_MAX_ROUNDS);
			});
		}
	});
	it('真随机种子:同一段记录回放结果不变,签号落在范围内', ()=>{
		for(let i = 0; i < 50; i++){
			const seed = newEntropySeed(LINGQIAN_ENTROPY_BYTES);
			const a = drawLingqian(seed, { count: 64, jiao: 'three' });
			expect(drawLingqian(seed, { count: 64, jiao: 'three' })).toEqual(a);
			expect(a.no >= 1 && a.no <= 64).toBe(true);
		}
	});
	it('落签不偏:真随机种子 6400 次,每支签的次数都在期望值上下合理范围内', ()=>{
		const count = 64;
		const hits = Array(count).fill(0);
		for(let i = 0; i < 6400; i++){ hits[drawLingqian(newEntropySeed(LINGQIAN_ENTROPY_BYTES), { count, jiao: 'none' }).no - 1] += 1; }
		// 期望 100,标准差约 9.9;±50 远超 5 个标准差
		hits.forEach((h)=>{ expect(h).toBeGreaterThan(50); expect(h).toBeLessThan(150); });
	});
	it('一次圣筊:平均约两轮(每轮成立概率 1/2)', ()=>{
		let total = 0;
		const n = 4000;
		for(let i = 0; i < n; i++){ total += drawLingqian(newEntropySeed(LINGQIAN_ENTROPY_BYTES), { count: 100, jiao: 'one' }).rounds.length; }
		expect(total / n).toBeGreaterThan(1.8);
		expect(total / n).toBeLessThan(2.2);
	});
});

describe('种子来源', ()=>{
	const fields = { date: { value: { format: (f)=>({ YYYY: '2026', MM: '12', DD: '18' })[f] } }, time: { value: { format: (f)=>({ HH: '09', mm: '30' })[f] } } };
	it('手动原样(空回落 0)/ 时间 = 占时种子 / 随机 = 真随机记录', ()=>{
		expect(resolveLingqianSeed('manual', 'xyz', fields)).toBe('xyz');
		expect(resolveLingqianSeed('manual', '  ', fields)).toBe('0');
		expect(resolveLingqianSeed('time_seed', '', fields)).toBe(`t-${computeTimeSeed(fields)}`);
		expect(computeTimeSeed(fields)).toBe(2612180930 - 2147483647);
		expect(isEntropySeed(resolveLingqianSeed('random', '', fields))).toBe(true);
	});
});

describe('求签经过的一句话', ()=>{
	it('一轮成立 / 多轮重求', ()=>{
		expect(roundsSummary([{ no: 23, throws: ['sheng'], ok: true }], lingqianOrdinal)).toBe('得第二十三签 · 掷筊:圣筊');
		expect(roundsSummary([{ no: 5, throws: ['yin'], ok: false }, { no: 7, throws: [], ok: true }], lingqianOrdinal)).toBe('第 2 轮得第七签(前 1 轮未得圣筊,签放回重求)');
	});
});
