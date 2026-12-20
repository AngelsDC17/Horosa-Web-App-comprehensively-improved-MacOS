// 灵签快照:七段段头恒出且与 AI 导出预设逐字一致;签文照原书;显示项只动段内;
// 无头重算只按 payload 回放、齿轮三态覆盖;问类高亮区间;签号中文序数。
import {
	buildLingqianSnapshotText, buildLingqianSnapshotForCase, lingqianOrdinal, lingqianHighlightRanges,
	findLingqianSign, lingqianNoteText,
} from '../lingqianSnapshot';
import { AI_EXPORT_PRESET_SECTIONS } from '../../../utils/aiExport/presets';
import { LINGQIAN_SETS } from '../data/lingqianSets';
import { DEFAULT_LINGQIAN_VISIBLE, LINGQIAN_JIE_META, LINGQIAN_CATEGORY_OPTIONS, LINGQIAN_FENLEI_LABEL } from '../lingqianMeta';

const heads = (t)=>(t.match(/^\[[^\]]+\]$/gm) || []).map((h)=>h.slice(1, -1));
const section = (t, name)=>{
	const lines = t.split('\n');
	const i = lines.indexOf(`[${name}]`);
	const out = [];
	for(let k = i + 1; k < lines.length && !/^\[[^\]]+\]$/.test(lines[k]); k++){ if(lines[k]){ out.push(lines[k]); } }
	return out;
};

describe('灵签快照', ()=>{
	it('签号中文序数', ()=>{
		expect([1, 10, 11, 20, 23, 53, 100, 101, 110].map(lingqianOrdinal)).toEqual(['第一签', '第十签', '第十一签', '第二十签', '第二十三签', '第五十三签', '第一百签', '第一百零一签', '第一百一十签']);
		expect(lingqianOrdinal(0)).toBe('');
	});
	it('七段段头恒出,与 AI 导出预设逐字一致(四套签谱都是)', ()=>{
		[['guandi', 23], ['jiangdong', 39], ['hongen', 50], ['zhusheng', 64]].forEach(([set, no])=>{
			const t = buildLingqianSnapshotText({ set, no, rounds: [{ no, throws: ['sheng'], ok: true }], jiao: 'one' });
			expect(heads(t)).toEqual(AI_EXPORT_PRESET_SECTIONS.lingqian);
		});
	});
	it('签诗照原书字形;关帝签解签各段与分类断齐全,所问之类排在最前', ()=>{
		const t = buildLingqianSnapshotText({ set: 'guandi', no: 23, rounds: [], manualPick: true, category: 'marriage', question: '婚事成否' });
		expect(section(t, '签诗')[0]).toBe('花開花謝在春風 / 貴賤窮通百歲中 / 羨子榮華今已矣 / 到頭萬事總成空');
		expect(section(t, '签题')[0]).toBe('第二十三签 · 下下');
		const jie = section(t, '解签').map((l)=>l.split(':')[0]);
		expect(jie).toEqual(['圣意', '东坡解', '碧仙注', '解曰', '释义']);
		expect(section(t, '分类断')[0]).toMatch(/^【所问】婚姻:明知不合/);
		expect(section(t, '起盘信息')[0]).toBe('所问:婚事成否(问类:婚姻)');
		expect(section(t, '求签')).toContain('方式:手动查签(按已求得的签号查签文,本机未摇签)');
		expect(section(t, '典故')[0]).toMatch(/^【吳王愛西施】/);
	});
	it('显示项只动段内文本,段头不少', ()=>{
		const t = buildLingqianSnapshotText({ set: 'guandi', no: 23, visible: { dongpo: false, fenlei: false, gushi: false } });
		expect(heads(t)).toEqual(AI_EXPORT_PRESET_SECTIONS.lingqian);
		expect(section(t, '解签').map((l)=>l.split(':')[0])).toEqual(['圣意', '碧仙注', '解曰', '释义']);
		expect(section(t, '分类断')).toEqual(['(分类断显示已关闭)']);
		expect(section(t, '典故')).toEqual(['(典故显示已关闭)']);
	});
	it('只有签诗的签谱:解签段如实写明原书没有', ()=>{
		const t = buildLingqianSnapshotText({ set: 'hongen', no: 1 });
		expect(section(t, '解签')).toEqual(['(本签谱原书只有签诗,无解签文字)']);
		expect(section(t, '分类断')).toEqual(['(本签无分类断)']);
	});
	it('多轮求签的经过写进快照', ()=>{
		const rounds = [{ no: 5, throws: ['xiao'], ok: false }, { no: 7, throws: ['sheng', 'yin'], ok: false }, { no: 9, throws: ['sheng', 'sheng', 'sheng'], ok: true }];
		const t = buildLingqianSnapshotText({ set: 'guandi', no: 9, rounds, jiao: 'three' });
		expect(section(t, '求签')).toContain('确认:连三圣筊');
		expect(section(t, '求签')).toContain('经过:第 3 轮得第九签(前 2 轮未得圣筊,签放回重求) · 掷筊:圣筊 圣筊 圣筊');
	});
	it('查不到的签谱 / 签号回空串', ()=>{
		expect(buildLingqianSnapshotText({ set: 'nope', no: 1 })).toBe('');
		expect(buildLingqianSnapshotText({ set: 'hongen', no: 54 })).toBe('');
	});
});

describe('无头重算(按 payload 回放)', ()=>{
	const payload = { set: 'guandi', no: 23, rounds: [{ no: 23, throws: ['sheng'], ok: true }], options: { jiao: 'one', question: '问财', category: 'wealth', visible: { dongpo: false } } };
	it('与页面同一份快照;缺签谱或签号回空串', ()=>{
		const t = buildLingqianSnapshotForCase(payload, {});
		expect(section(t, '起盘信息')[0]).toBe('所问:问财(问类:求财)');
		expect(section(t, '解签').map((l)=>l.split(':')[0])).not.toContain('东坡解');
		expect(buildLingqianSnapshotForCase({ options: {} }, {})).toBe('');
	});
	it('齿轮三态:空 = 随档;1 显;0 隐;问类可覆盖', ()=>{
		const t = buildLingqianSnapshotForCase(payload, { show_dongpo: 1, show_shengyi: 0, show_bixian: '', category: 'health' });
		const jie = section(t, '解签').map((l)=>l.split(':')[0]);
		expect(jie).toContain('东坡解');
		expect(jie).not.toContain('圣意');
		expect(jie).toContain('碧仙注');
		expect(section(t, '分类断')[0]).toMatch(/^【所问】疾病:/);
	});
});

// 挂载齿轮逐档判别(选项语义合同的锚):每个显示项三档、问类十三档各自产出声称的效果,且与相邻档可分辨
describe('挂载齿轮逐档判别', ()=>{
	const guandi = LINGQIAN_SETS.find((s)=>s.key === 'guandi');
	const has = (g, k)=>(k === 'fenlei' ? !!g.fenlei : !!g[k]);
	const jieLabel = (k)=>(LINGQIAN_JIE_META.find((m)=>m.key === k) || {}).label;
	const shown = (t, k)=>{
		if(k === 'fenlei'){ return section(t, '分类断')[0] !== '(分类断显示已关闭)'; }
		if(k === 'gushi'){ return section(t, '典故')[0] !== '(典故显示已关闭)'; }
		return section(t, '解签').some((l)=>l.indexOf(`${jieLabel(k)}:`) === 0);
	};
	const caseOf = (no, saved)=>({ set: 'guandi', no, rounds: [], options: { jiao: 'one', category: 'general', visible: saved } });
	Object.keys(DEFAULT_LINGQIAN_VISIBLE).forEach((k)=>{
		it(`显示项 show_${k}:隐 / 显 / 随档三档`, ()=>{
			const sign = guandi.signs.find((g)=>has(g, k));
			expect(sign).toBeTruthy();
			const on = caseOf(sign.no, { [k]: true });
			const off = caseOf(sign.no, { [k]: false });
			// 0 = 隐:存档开着也不出
			expect(shown(buildLingqianSnapshotForCase(on, { [`show_${k}`]: '0' }), k)).toBe(false);
			// 1 = 显:存档关着也出
			expect(shown(buildLingqianSnapshotForCase(off, { [`show_${k}`]: '1' }), k)).toBe(true);
			// 空 = 随档:跟存档走,两份存档得两种结果
			expect(shown(buildLingqianSnapshotForCase(on, { [`show_${k}`]: '' }), k)).toBe(true);
			expect(shown(buildLingqianSnapshotForCase(off, { [`show_${k}`]: '' }), k)).toBe(false);
			// 只动这一项:别的显示项不受影响
			Object.keys(DEFAULT_LINGQIAN_VISIBLE).filter((x)=>x !== k && has(sign, x)).forEach((x)=>{
				expect(shown(buildLingqianSnapshotForCase(on, { [`show_${k}`]: '0' }), x)).toBe(true);
			});
		});
	});
	it('问类十三档:各档把本类断语标【所问】排最前,随档跟存档的问类', ()=>{
		const sign = guandi.signs.find((g)=>g.fenlei && Object.keys(g.fenlei).length >= 12);
		expect(sign).toBeTruthy();
		const asked = (t)=>section(t, '分类断').filter((l)=>l.indexOf('【所问】') === 0).map((l)=>l.slice(4).split(':')[0]);
		const seen = new Set();
		LINGQIAN_CATEGORY_OPTIONS.forEach((o)=>{
			const other = o.value === 'farm' ? 'travel' : 'farm';
			const t = buildLingqianSnapshotForCase({ ...caseOf(sign.no, {}), options: { category: other } }, { category: o.value });
			expect(section(t, '起盘信息')[0]).toBe(`(未录问事;问类:${o.label})`);
			expect(asked(t)).toEqual(o.fenlei.filter((k)=>sign.fenlei[k]).map((k)=>LINGQIAN_FENLEI_LABEL[k] || k));
			if(o.value !== 'general'){ expect(asked(t).length).toBeGreaterThan(0); }
			seen.add(asked(t).join('/'));
		});
		expect(seen.size).toBe(LINGQIAN_CATEGORY_OPTIONS.length);
		// 空 = 随档:存档问的是求财,就按求财排
		const follow = buildLingqianSnapshotForCase({ ...caseOf(sign.no, {}), options: { category: 'wealth' } }, { category: '' });
		expect(section(follow, '起盘信息')[0]).toBe('(未录问事;问类:求财)');
		expect(asked(follow)[0]).toBe('求财');
	});
});

describe('问类高亮与校记', ()=>{
	it('区间按原文字位,长词优先', ()=>{
		expect(lingqianHighlightRanges('婚姻未合', 'marriage')).toEqual([[0, 2]]);
		expect(lingqianHighlightRanges('病益加', 'health')).toEqual([[0, 1]]);
		expect(lingqianHighlightRanges('名與利', 'general')).toEqual([]);
	});
	it('校记的「甲■乙」显示成「甲 / 乙」', ()=>{
		expect(lingqianNoteText('益■愈')).toBe('益 / 愈');
		expect(findLingqianSign('guandi', 23).notes[0]).toEqual({ at: 'shengyi', v: '益■愈' });
	});
});
