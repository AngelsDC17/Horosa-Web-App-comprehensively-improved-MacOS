// 姓名本:存 / 同名更新 / 满了不挤 / 删去 / 坏数据;页面上存入、打开、随改随存、改名即脱开、从当前命盘存;中栏总览与三才带、选名空表的说明。
jest.mock('../../../utils/moduleAiSnapshot', () => {
	const actual = jest.requireActual('../../../utils/moduleAiSnapshot');
	return { __esModule: true, ...actual, saveModuleAISnapshot: () => {} };
});
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import XingMingMain from '../XingMingMain';
import XingMingBoard, { wxColor } from '../XingMingBoard';
import { analyzeName } from '../core/xingmingEngine';
import { upsertLocalChart } from '../../../utils/localcharts';
import { listBook, findBookEntry, saveBookEntry, removeBookEntry, normalizeBookEntry, XINGMING_BOOK_KEY, XINGMING_BOOK_MAX } from '../xingmingBook';

const chartFields = (cid, name, gender)=>({ cid: { value: cid }, name: { value: name }, gender: { value: gender } });
const mk = (props)=>{
	const i = new XingMingMain({ fields: null, ...props });
	i.setState = (st, cb)=>{ i.state = { ...i.state, ...(typeof st === 'function' ? st(i.state) : st) }; if(cb){ cb(); } };
	return i;
};

describe('姓名本(存储)', ()=>{
	beforeEach(()=>{ window.localStorage.clear(); });

	test('同一姓名只占一条:再存是更新,编号与建立时间不变,排到最前', ()=>{
		const a = saveBookEntry({ surname: '张', given: '伟华', gender: 'male', note: '一' }, 1000);
		const b = saveBookEntry({ surname: '李', given: '明', gender: 'female' }, 2000);
		expect(a).toMatchObject({ ok: true, created: true });
		expect(b).toMatchObject({ ok: true, created: true });
		expect(listBook().map((e)=>e.given)).toEqual(['明', '伟华']);
		const c = saveBookEntry({ surname: '张', given: '伟华', gender: 'female', note: '二' }, 3000);
		expect(c).toMatchObject({ ok: true, created: false });
		expect(c.entry.id).toBe(a.entry.id);
		const list = listBook();
		expect(list).toHaveLength(2);
		expect(list[0]).toMatchObject({ id: a.entry.id, gender: 'female', note: '二', createdAt: 1000, updatedAt: 3000 });
		expect(findBookEntry('张', '伟华').id).toBe(a.entry.id);
	});

	test(`满 ${XINGMING_BOOK_MAX} 条不挤掉旧的,回 full;已在本里的仍能更新`, ()=>{
		for(let k = 0; k < XINGMING_BOOK_MAX; k++){
			expect(saveBookEntry({ surname: '王', given: String.fromCodePoint(0x4E00 + k) }, 1000 + k).ok).toBe(true);
		}
		expect(saveBookEntry({ surname: '赵', given: '一' }, 9000)).toEqual({ ok: false, reason: 'full' });
		expect(listBook()).toHaveLength(XINGMING_BOOK_MAX);
		expect(saveBookEntry({ surname: '王', given: '一', note: '改' }, 9001)).toMatchObject({ ok: true, created: false });
	});

	test('删去一条;删不存在的不报错', ()=>{
		const a = saveBookEntry({ surname: '张', given: '伟华' }, 1000);
		saveBookEntry({ surname: '李', given: '明' }, 2000);
		expect(removeBookEntry(a.entry.id)).toBe(true);
		expect(listBook().map((e)=>e.given)).toEqual(['明']);
		expect(removeBookEntry('nope')).toBe(true);
	});

	test('坏数据:整段坏 JSON 当空;缺姓名 / 姓超两字 / 名超四字的条目丢掉;其余字段校正', ()=>{
		window.localStorage.setItem(XINGMING_BOOK_KEY, '{not json');
		expect(listBook()).toEqual([]);
		expect(normalizeBookEntry({ surname: '', given: '明' })).toBeNull();
		expect(normalizeBookEntry({ surname: '诸葛司马', given: '明' })).toBeNull();
		expect(normalizeBookEntry({ surname: '张', given: '一二三四五' })).toBeNull();
		expect(normalizeBookEntry({ id: 'x', surname: '张', given: '明', gender: 'x', note: 5, candidates: '坏' })).toMatchObject({ gender: '', note: '', candidates: [] });
		expect(saveBookEntry({ surname: 'abc', given: '明' })).toEqual({ ok: false, reason: 'invalid' });
	});
});

describe('姓名本(页面)', ()=>{
	beforeEach(()=>{ window.localStorage.clear(); });

	test('自己填:存入后连着这一条,性别 / 逐字选择 / 候选 / 备注随改随存', ()=>{
		const i = mk();
		i.setSource('free');
		i.setFree({ surname: '张', given: '伟华' });
		expect(listBook()).toHaveLength(0);
		i.saveToBook();
		expect(i.state.bookMsg).toBe('saved');
		const id = i.state.bookId;
		expect(findBookEntry('张', '伟华').id).toBe(id);
		i.setFree({ gender: 'female' });
		i.setOverride('given', '华', 12);
		i.addCandidate('伟明');
		i.autosaveBook({ note: '候选一' });
		expect(findBookEntry('张', '伟华')).toMatchObject({ id, gender: 'female', overrides: { 'g:华': 12 }, candidates: ['伟明'], note: '候选一' });
		expect(renderToStaticMarkup(i.render())).toContain('改动自动保存');
	});

	test('🔴 改了姓名就脱开:改走期间的性别 / 逐字选择不写回原条目,改回原名也不自动连上', ()=>{
		const i = mk();
		i.setSource('free');
		i.setFree({ surname: '张', given: '伟华' });
		i.saveToBook();
		const before = findBookEntry('张', '伟华');
		i.setFree({ given: '伟明' });
		expect(i.state.bookId).toBe('');
		i.setFree({ gender: 'female' });
		i.setOverride('given', '明', 9);
		expect(listBook()).toHaveLength(1);
		expect(renderToStaticMarkup(i.render())).toContain('存入姓名本');
		i.setFree({ given: '伟华' });
		i.setFree({ gender: 'female' });
		expect(findBookEntry('张', '伟华')).toEqual(before);
		const html = renderToStaticMarkup(i.render());
		expect(html).toContain('打开存下的');
		expect(html).not.toContain('改动自动保存');
	});

	test('内容没变不写:重开同一条再设回同样的值,最近改动时间不变', ()=>{
		saveBookEntry({ surname: '张', given: '伟华', gender: 'male' }, 1000);
		const i = mk();
		i.openBookEntry(listBook()[0]);
		i.setFree({ gender: 'male' });
		expect(findBookEntry('张', '伟华').updatedAt).toBe(1000);
	});

	test('换了来源就断开:在当前命盘下覆盖过的,回到自己填再改也不会把旧草稿盖回去', ()=>{
		upsertLocalChart({ cid: 'xb-2', name: '张伟华', birth: '1990-01-01 12:00:00', gender: 1 });
		const i = mk({ fields: chartFields('xb-2', '张伟华', 1) });
		i.loadChartX();
		i.setSource('free');
		i.setFree({ surname: '张', given: '伟华' });
		i.saveToBook();
		i.setSource('chart');
		i.setOverride('given', '华', 12);
		i.saveToBook();
		expect(findBookEntry('张', '伟华').overrides).toEqual({ 'g:华': 12 });
		i.setSource('free');
		i.setFree({ gender: 'female' });
		expect(findBookEntry('张', '伟华')).toMatchObject({ gender: 'male', overrides: { 'g:华': 12 } });
	});

	test('备注:正在改的字以输入框为准;写不进存储时提示、不吞字', ()=>{
		const i = mk();
		i.setSource('free');
		i.setFree({ surname: '张', given: '伟华' });
		i.saveToBook();
		const spy = jest.spyOn(window.localStorage.__proto__, 'setItem').mockImplementation(()=>{ throw new Error('QuotaExceededError'); });
		try{
			const findInput = (el)=>{
				if(!el || typeof el !== 'object'){ return null; }
				if(Array.isArray(el)){ for(const x of el){ const r = findInput(x); if(r){ return r; } } return null; }
				if(el.props && el.props['aria-label'] === '备注'){ return el; }
				return el.props ? findInput(el.props.children) : null;
			};
			findInput(i.renderBookSection(i.input(), listBook())).props.onChange({ target: { value: '写不进' } });
			expect(i.state.bookMsg).toBe('write');
			expect(findInput(i.renderBookSection(i.input(), listBook())).props.value).toBe('写不进');
		}finally{ spy.mockRestore(); }
		expect(findBookEntry('张', '伟华').note).toBe('');
	});

	test('备注上次没写进去:之后别的改动写成功时把它一并存上,不被本里的旧备注冲掉', ()=>{
		const i = mk();
		i.setSource('free');
		i.setFree({ surname: '张', given: '伟华' });
		i.saveToBook();
		const spy = jest.spyOn(window.localStorage.__proto__, 'setItem').mockImplementation(()=>{ throw new Error('QuotaExceededError'); });
		try{
			i.setState({ noteDraft: '留着' });
			i.autosaveBook({ note: '留着' });
			expect(i.state.bookMsg).toBe('write');
		}finally{ spy.mockRestore(); }
		i.setFree({ gender: 'female' });
		expect(findBookEntry('张', '伟华')).toMatchObject({ gender: 'female', note: '留着' });
	});

	test('连着一条时往名里夹进假名:当作改了姓名,断开(界面不再显示「已存」,改动也不写进那一条)', ()=>{
		const i = mk();
		i.setSource('free');
		i.setFree({ surname: '张', given: '伟华' });
		i.saveToBook();
		const before = findBookEntry('张', '伟华');
		i.setFree({ given: '伟华ゆ' });
		expect(i.state.bookId).toBe('');
		i.setFree({ gender: 'female' });
		i.setFree({ given: '伟华' });
		i.setFree({ gender: 'male' });
		i.setFree({ gender: 'female' });
		expect(findBookEntry('张', '伟华')).toEqual(before);
		// 拼音组字中途夹着拉丁字母不算改名
		const j = mk();
		j.openBookEntry(before);
		j.setFree({ given: '伟华h' });
		expect(j.state.bookId).toBe(before.id);
	});

	test('姓名里夹着假名等非汉字:不给存(去掉非汉字会变成另一个名字)', ()=>{
		const i = mk();
		i.setSource('free');
		i.setFree({ surname: '田', given: '美ゆき' });
		expect(renderToStaticMarkup(i.render())).not.toContain('存入姓名本</');
		i.saveToBook();
		expect(i.state.bookMsg).toBe('invalid');
		expect(listBook()).toHaveLength(0);
	});

	test('换了一张命盘:上一张盘「已存入」的提示清掉', ()=>{
		const i = mk({ fields: chartFields('', '叶后', 0) });
		i.loadChartX();
		i.saveToBook();
		expect(i.state.bookMsg).toBe('saved');
		i.props = { fields: chartFields('', '李明', 1) };
		i.componentDidUpdate({ fields: chartFields('', '叶后', 0) });
		expect(i.state.bookMsg).toBe('');
	});

	test('打开存下的:来源转为自己填、填回逐字选择与候选;删去打开着的那条后不再连着', ()=>{
		saveBookEntry({ surname: '欧阳', given: '修', gender: 'male', overrides: { 'g:修': 10 }, candidates: ['询'], note: '史家' }, 1000);
		const i = mk({ fields: chartFields('', '张伟', 1) });
		const e = listBook()[0];
		i.openBookEntry(e);
		expect(i.state.source).toBe('free');
		expect(i.input()).toMatchObject({ surname: '欧阳', given: '修', overrides: { 'g:修': 10 }, candidates: ['询'] });
		expect(i.linkedEntry().id).toBe(e.id);
		const html = renderToStaticMarkup(i.render());
		expect(html).toContain('horosa-xingming-book-item is-active');
		expect(html).toContain('史家');
		i.deleteBookEntry(e);
		expect(listBook()).toHaveLength(0);
		expect(i.state.bookId).toBe('');
		expect(i.input().given).toBe('修');
	});

	test('当前命盘的姓名也能存;同名已在本里时给「打开」与「覆盖」,覆盖保留备注', ()=>{
		upsertLocalChart({ cid: 'xb-1', name: '叶后', birth: '1990-01-01 12:00:00', gender: 0 });
		const i = mk({ fields: chartFields('xb-1', '叶后', 0) });
		i.loadChartX();
		i.saveToBook();
		expect(i.state.source).toBe('chart');
		expect(i.state.bookId).toBe('');
		expect(findBookEntry('叶', '后')).toMatchObject({ gender: 'female' });
		i.autosaveBook({ note: '不该写' });
		expect(findBookEntry('叶', '后').note).toBe('');
		saveBookEntry({ ...findBookEntry('叶', '后'), note: '留着' });
		i.setTrad('given', '后', '后');
		const html = renderToStaticMarkup(i.render());
		expect(html).toContain('打开存下的');
		expect(html).toContain('用现在的覆盖');
		i.saveToBook();
		expect(i.state.bookMsg).toBe('updated');
		expect(findBookEntry('叶', '后')).toMatchObject({ note: '留着', trad: { 'g:后': '后' } });
	});

	test('本子满了:存不进时如实说', ()=>{
		for(let k = 0; k < XINGMING_BOOK_MAX; k++){ saveBookEntry({ surname: '王', given: String.fromCodePoint(0x4E00 + k) }, 1000 + k); }
		const i = mk();
		i.setSource('free');
		i.setFree({ surname: '张', given: '伟华' });
		i.saveToBook();
		expect(i.state.bookMsg).toBe('full');
		expect(renderToStaticMarkup(i.render())).toContain(`姓名本已满 ${XINGMING_BOOK_MAX} 条`);
	});
});

describe('中栏总览与三才带 · 选名空表', ()=>{
	test('总览:写法、性别、四格吉凶计数;三才带:天 → 人 → 地 三格五行色与两段生克', ()=>{
		const r = analyzeName({ surname: '张', given: '伟华', gender: 'male' });
		const html = renderToStaticMarkup(<XingMingBoard result={r} />);
		expect(html).toContain('horosa-xingming-hero');
		expect(html).toContain('張偉華');
		expect(html).toContain('吉 2');
		expect(html).toContain('凶 2');
		expect(html).toContain('horosa-xingming-strip');
		expect(html).toContain(r.sancai.upper.name);
		expect(html).toContain(r.sancai.lower.name);
		expect(html).toContain('to-right');
		expect(html).toContain(wxColor('木'));
		expect(wxColor('土')).toBe('var(--horosa-bazi-earth)');
	});

	test('总览的头领数:男命不标;女命标「女命大凶」;性别未定标「按男命判」', ()=>{
		// 张 11 + 華 14 → 人格 25? 用直接构造:找人格为 21 的名 —— 王(4) + 一个 17 画的字
		const base = { surname: '王', given: '鍾', overrides: { 'g:鍾': 17 } };
		const male = analyzeName({ ...base, gender: 'male' });
		expect(male.ge.ren.value).toBe(21);
		const htmlOf = (r)=>renderToStaticMarkup(<XingMingBoard result={r} />);
		expect(htmlOf(male)).not.toContain('头领数');
		expect(htmlOf(analyzeName({ ...base, gender: 'female' }))).toContain('头领数 · 女命大凶');
		expect(htmlOf(analyzeName({ ...base, gender: '' }))).toContain('头领数 · 按男命判');
	});

	test('还排不出时只有一句说明,不画总览', ()=>{
		const html = renderToStaticMarkup(<XingMingBoard result={null} emptyText="先填姓名" />);
		expect(html).toContain('先填姓名');
		expect(html).not.toContain('horosa-xingming-hero');
	});

	test('选名:单姓单名没有组合时说明外格恒为 2,不出空表', ()=>{
		window.localStorage.clear();
		const i = mk();
		i.setSource('free');
		i.setFree({ surname: '张', given: '伟' });
		i.state.pickLen = 1;
		const inp = i.input();
		const html = renderToStaticMarkup(i.renderXuanming(inp, analyzeName(inp)));
		expect(html).toContain('外格两头都是假数');
		expect(html).not.toContain('<table');
	});

	test('选名:复姓单名外格 = 姓首字 + 1;不是吉数时照实说明,不叫人改三才', ()=>{
		window.localStorage.clear();
		const i = mk();
		i.setSource('free');
		i.setFree({ surname: '上官', given: '婉' });
		i.state.pickLen = 1;
		i.state.pickSancai = 'noXiong';
		const inp = i.input();
		const html = renderToStaticMarkup(i.renderXuanming(inp, analyzeName(inp)));
		expect(html).toContain('复姓单名的外格是姓首字笔画加 1,恒为 4');
		expect(html).not.toContain('改成「不限」');
	});
});
