// 灵签签谱数据:四套签谱的签数、签号连续、签诗四句、正文无录本占位符、出处与许可齐全;
// 轻量口径表(lingqianMeta)的签谱键集与数据一致;关帝签的分类断类名都在显示名表里。
import { LINGQIAN_SETS } from '../data/lingqianSets';
import { LINGQIAN_SET_KEYS, LINGQIAN_SET_META, LINGQIAN_FENLEI_LABEL, LINGQIAN_JIE_META, LINGQIAN_CATEGORY_OPTIONS } from '../lingqianMeta';

const BODY_KEYS = ['story', 'shengyi', 'dongpo', 'bixian', 'jieyue', 'shiyi', 'zhanyan', 'gushi'];

describe('灵签签谱数据', ()=>{
	it('四套签谱、签数照原书(关帝 100 / 江东王 100 / 洪恩 53 / 注生堂 64)', ()=>{
		expect(LINGQIAN_SETS.map((s)=>[s.key, s.count, s.signs.length])).toEqual([
			['guandi', 100, 100], ['jiangdong', 100, 100], ['hongen', 53, 53], ['zhusheng', 64, 64],
		]);
	});
	it('轻量口径表的签谱键与数据一致,每套都有短名', ()=>{
		expect(LINGQIAN_SET_KEYS.slice()).toEqual(LINGQIAN_SETS.map((s)=>s.key));
		LINGQIAN_SET_KEYS.forEach((k)=>expect(LINGQIAN_SET_META[k].label).toMatch(/灵签$/));
	});
	it('签号 1..N 连续,每签签诗四句、每句是汉字', ()=>{
		LINGQIAN_SETS.forEach((s)=>{
			s.signs.forEach((g, i)=>{
				expect(`${s.key}:${g.no}`).toBe(`${s.key}:${i + 1}`);
				expect(`${s.key}#${g.no}:${g.verse.length}`).toBe(`${s.key}#${g.no}:4`);
				g.verse.forEach((line)=>expect(line).toMatch(/^[㐀-鿿豈-﫿\u{20000}-\u{3134f}]{4,9}$/u));
			});
		});
	});
	it('正文字段里没有录本的占位符(■)与「未录入」标记;校记单列', ()=>{
		LINGQIAN_SETS.forEach((s)=>{
			s.signs.forEach((g)=>{
				BODY_KEYS.forEach((k)=>{
					if(g[k] === undefined){ return; }
					expect(`${s.key}#${g.no}.${k}:${/■|未录入/.test(g[k])}`).toBe(`${s.key}#${g.no}.${k}:false`);
				});
				(g.notes || []).forEach((n)=>{ expect(typeof n.v).toBe('string'); expect(n.text).toBeUndefined(); });
			});
		});
	});
	it('签谱声明的段(fields)与实际数据对得上:声明了的段至少有一签有,没声明的段一签都没有', ()=>{
		LINGQIAN_SETS.forEach((s)=>{
			BODY_KEYS.forEach((k)=>{
				const has = s.signs.some((g)=>g[k] !== undefined);
				expect(`${s.key}.${k}:${has}`).toBe(`${s.key}.${k}:${s.fields.indexOf(k) >= 0}`);
			});
		});
	});
	it('解签段名表覆盖签谱声明的全部解签段', ()=>{
		const jie = LINGQIAN_JIE_META.map((m)=>m.key);
		LINGQIAN_SETS.forEach((s)=>{
			s.fields.filter((k)=>k !== 'story' && k !== 'gushi').forEach((k)=>expect(jie).toContain(k));
		});
	});
	it('关帝签:签等都有;分类断类名都在显示名表里;问类映射的分类断键都真实存在', ()=>{
		const g = LINGQIAN_SETS[0];
		g.signs.forEach((x)=>expect(x.grade).toBeTruthy());
		const seen = new Set();
		g.signs.forEach((x)=>Object.keys(x.fenlei || {}).forEach((k)=>seen.add(k)));
		seen.forEach((k)=>expect(Object.keys(LINGQIAN_FENLEI_LABEL)).toContain(k));
		LINGQIAN_CATEGORY_OPTIONS.forEach((o)=>o.fenlei.forEach((k)=>expect(seen.has(k)).toBe(true)));
	});
	it('校记只收短的异文 / 释字注:正文(故事、解签)不许被整段当成校记', ()=>{
		LINGQIAN_SETS.forEach((s)=>s.signs.forEach((g)=>(g.notes || []).forEach((n)=>{
			// 录本校记是「甲■乙」或句首小注,一条至多两行、几十字;超出 = 生成器把正文误归了校记
			expect(`${s.key}#${g.no}:${n.v.length <= 60 && n.v.split('\n').length <= 2}`).toBe(`${s.key}#${g.no}:true`);
		})));
		const g = LINGQIAN_SETS[0].signs;
		// 「■标题\n正文」同块 / 「■标题。正文」一行 / 单独一行「■」隔开两本:这些签的故事与东坡解都在正文里
		[12, 18, 19, 34, 45, 51, 54, 66, 71, 79, 87, 97].forEach((no)=>expect(`${no}:${/^【[^】]+】\n/.test(g[no - 1].gushi || '') && (g[no - 1].gushi || '').length > 40}`).toBe(`${no}:true`));
		expect(g[45].dongpo).toMatch(/^本自富貴/);
		expect(g[45].dongpo).toMatch(/本等富貴/);
	});
	it('江东王签:聖意不夹卷末题名,每签聖意二十余字', ()=>{
		const jd = LINGQIAN_SETS.find((s)=>s.key === 'jiangdong');
		jd.signs.forEach((g)=>{
			expect(g.shengyi).not.toMatch(/靈[籤籖签]/);
			expect(g.shengyi.length).toBeLessThanOrEqual(26);
		});
	});
	it('出处与许可齐全(CC BY-SA 4.0,带来源地址)', ()=>{
		LINGQIAN_SETS.forEach((s)=>{
			expect(s.source.license).toBe('CC BY-SA 4.0');
			expect(s.source.sourceUrl).toMatch(/^https:\/\//);
			expect(s.source.edition).toBeTruthy();
			expect(s.book).toBeTruthy();
			// 数据键避开界面字串提取器认的显示键:签文与书名不进英文待译批次
			expect(Object.keys(s).filter((k)=>['name', 'title', 'text', 'label'].indexOf(k) >= 0)).toEqual([]);
			expect(Object.keys(s.source).filter((k)=>['name', 'title', 'text', 'label'].indexOf(k) >= 0)).toEqual([]);
		});
	});
});
