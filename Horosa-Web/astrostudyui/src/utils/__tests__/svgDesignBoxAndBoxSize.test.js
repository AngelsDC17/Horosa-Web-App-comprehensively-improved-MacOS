/**
 * 盘变小时自适应的两件通用件:
 *   · svgDesignBox:按像素绘制的 svg 盘低于设计下限时放大绘制坐标 + viewBox 等比缩回(放得下时不写 viewBox,逐像素不变);
 *     单行 svg 文字超宽按实测长度缩字号。
 *   · boxSizeVars:直接量容器(布局域)写变量 / 开关属性(取代在缩放档按视觉像素评估的容器查询)。
 * 末尾用真绘制验证六爻主盘:窄盘(1.8 档实测 349×428)不再画出非正宽的爻线。
 */
import { fitSvgDesignBox, fitSvgTextWidth, flushSvgTextFits } from '../svgDesignBox';
import { applyBoxSizeVars, indiaSquareSizeVars, narrowBoardVars, INDIA_SQUARE_COMPACT_CELL, NARROW_BOARD_WIDTH } from '../boxSizeVars';
import GZChart, { GZ_DESIGN_MIN_W, GZ_DESIGN_MIN_H } from '../../components/guazhan/GZChart';

function sized(tag, w, h){
	const el = document.createElementNS(tag === 'svg' ? 'http://www.w3.org/2000/svg' : 'http://www.w3.org/1999/xhtml', tag);
	Object.defineProperty(el, 'clientWidth', { configurable: true, get: ()=>w });
	Object.defineProperty(el, 'clientHeight', { configurable: true, get: ()=>h });
	return el;
}

describe('fitSvgDesignBox', () => {
	test('放得下:不写 viewBox,原尺寸', () => {
		const s = sized('svg', 976, 894);
		expect(fitSvgDesignBox(s, 720, 660)).toEqual({ width: 976, height: 894, scale: 1 });
		expect(s.getAttribute('viewBox')).toBeNull();
	});
	test('比下限小:按 k=max(下限宽/宽, 下限高/高) 放大绘制坐标,viewBox 同比例(不变形)', () => {
		const s = sized('svg', 349, 428);
		const r = fitSvgDesignBox(s, 720, 660);
		const k = 720 / 349;
		expect(r.scale).toBeCloseTo(k, 6);
		expect(r.width).toBeCloseTo(349 * k, 1);
		expect(r.height).toBeCloseTo(428 * k, 1);
		expect(s.getAttribute('viewBox')).toBe(`0 0 ${r.width} ${r.height}`);
		expect(s.getAttribute('preserveAspectRatio')).toBe('xMidYMid meet');
	});
	test('变回放得下:只撤自己写的 viewBox,别人写的不碰', () => {
		let w = 300;
		const s = sized('svg', 0, 0);
		Object.defineProperty(s, 'clientWidth', { configurable: true, get: ()=>w });
		Object.defineProperty(s, 'clientHeight', { configurable: true, get: ()=>w });
		fitSvgDesignBox(s, 600, 600);
		expect(s.getAttribute('viewBox')).not.toBeNull();
		w = 800;
		fitSvgDesignBox(s, 600, 600);
		expect(s.getAttribute('viewBox')).toBeNull();
		const own = sized('svg', 800, 800);
		own.setAttribute('viewBox', '0 0 1000 1000');
		fitSvgDesignBox(own, 600, 600);
		expect(own.getAttribute('viewBox')).toBe('0 0 1000 1000');
	});
});

describe('fitSvgTextWidth', () => {
	const fakeText = (len, size)=>{
		const attrs = { 'font-size': String(size) };
		let cur = len;
		return {
			getAttribute: (k)=>attrs[k] === undefined ? null : attrs[k],
			setAttribute: (k, v)=>{ attrs[k] = String(v); if(k === 'font-size'){ cur = len * Number(v) / size; } },
			getComputedTextLength: ()=>cur,
			attrs,
		};
	};
	test('放得下不动', () => {
		const t = fakeText(300, 16);
		expect(fitSvgTextWidth(t, 320)).toBe(true);   // 登记上了
		flushSvgTextFits();
		expect(t.attrs['font-size']).toBe('16');
	});
	test('超宽按比例缩字号到行宽内', () => {
		const t = fakeText(600, 16);
		fitSvgTextWidth(t, 300, 8);
		expect(t.attrs['font-size']).toBe('16');   // 登记时只写标记、不量不改
		flushSvgTextFits();
		expect(Number(t.attrs['font-size'])).toBeLessThanOrEqual(8.01);
		expect(t.getComputedTextLength()).toBeLessThanOrEqual(300.5);
	});
	test('字号到底线仍超宽 → textLength 压字距', () => {
		const t = fakeText(2000, 16);
		fitSvgTextWidth(t, 300, 9);
		flushSvgTextFits();
		expect(t.attrs.textLength).toBe('300');
		expect(t.attrs.lengthAdjust).toBe('spacingAndGlyphs');
	});
	test('没有 getComputedTextLength(jsdom)跳过', () => {
		expect(fitSvgTextWidth({ getAttribute: ()=>null }, 100)).toBe(false);
	});
	// 绘制后界面文字被就地改写(英文更长):下一帧按原字号重量;字没变(中文界面)不动
	const liveText = (perChar, size, text)=>{
		const attrs = { 'font-size': String(size) };
		const node = {
			textContent: text,
			isConnected: true,
			getAttribute: (k)=>attrs[k] === undefined ? null : attrs[k],
			hasAttribute: (k)=>attrs[k] !== undefined,
			setAttribute: (k, v)=>{ attrs[k] = String(v); },
			removeAttribute: (k)=>{ delete attrs[k]; },
			getComputedTextLength: ()=>node.textContent.length * perChar * Number(attrs['font-size']) / size,
			attrs,
		};
		return node;
	};
	const withFrames = async (fn)=>{
		await new Promise((r)=>setTimeout(r, 60));   // 先让前面用例排进真帧的那一拍跑完
		const cbs = [];
		const spy = jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb)=>{ cbs.push(cb); return cbs.length; });
		try{ fn(()=>{ while(cbs.length){ cbs.shift()(0); } }); }finally{ spy.mockRestore(); }
	};
	test('字在绘制后变长 → 下一帧从原字号重新缩到行宽', async () => {
		await withFrames((flush)=>{
			const t = liveText(10, 16, '真太阳时');   // 40 宽
			fitSvgTextWidth(t, 100, 8);
			flushSvgTextFits();
			expect(t.attrs['font-size']).toBe('16');
			t.textContent = 'True Solar Time';   // 150 宽
			flush();
			expect(Number(t.attrs['font-size'])).toBeLessThan(16);
			expect(t.getComputedTextLength()).toBeLessThanOrEqual(100.5);
		});
	});
	test('字没变 → 下一帧不动', async () => {
		await withFrames((flush)=>{
			const t = liveText(10, 16, '真太阳时真太阳时真太阳时');   // 120 宽 → 缩
			fitSvgTextWidth(t, 100, 8);
			flushSvgTextFits();
			const after = t.attrs['font-size'];
			flush();
			expect(t.attrs['font-size']).toBe(after);
		});
	});
	test('节点复用时画的一方改了字号 → 以新字号为原字号重量,不复位回首帧字号', async () => {
		await withFrames((flush)=>{
			const t = liveText(10, 16, '天蝎');   // 字号 16 → 宽 20
			fitSvgTextWidth(t, 100, 7);
			flushSvgTextFits();
			flush();
			t.attrs['font-size'] = '10';   // 重渲染:React 把新 fontSize 写进同一节点,再调一次 ref
			fitSvgTextWidth(t, 100, 7);
			flushSvgTextFits();
			flush();
			expect(t.attrs['font-size']).toBe('10');
			t.attrs['font-size'] = '16';   // 再换回宽段
			fitSvgTextWidth(t, 100, 7);
			flushSvgTextFits();
			flush();
			expect(t.attrs['font-size']).toBe('16');
		});
	});
	test('量不到(隐藏页签,长度 0):不复位已收的字号、不记新字;回到可见后再重量才收', async () => {
		await withFrames((flush)=>{
			const t = liveText(10, 16, '真太阳时真太阳时真太阳时');   // 120 宽 → 缩
			fitSvgTextWidth(t, 100, 8);
			flushSvgTextFits();
			flush();
			const shrunk = t.attrs['font-size'];
			expect(Number(shrunk)).toBeLessThan(16);
			let hidden = true;
			const real = t.getComputedTextLength;
			t.getComputedTextLength = ()=>(hidden ? 0 : real());
			t.textContent = 'True Solar Time';   // 隐藏时字被改写、盘也重画了一次(同一节点再量)
			fitSvgTextWidth(t, 100, 8);
			flushSvgTextFits();
			flush();
			expect(t.attrs['font-size']).toBe(shrunk);   // 没被复位回 16
			expect(t.attrs['data-fit-text']).not.toBe(t.textContent);   // 新字没被记成「已量过」
			hidden = false;
			fitSvgTextWidth(t, 100, 8);   // 回到可见后再画
			flushSvgTextFits();
			flush();
			expect(t.getComputedTextLength()).toBeLessThanOrEqual(100.5);   // 可见后按新字重收
		});
	});
	test('原来没有字号属性(继承):重量时去掉属性而不是留着缩过的字号', async () => {
		await withFrames((flush)=>{
			const t = liveText(10, 16, '真太阳时真太阳时真太阳时');
			delete t.attrs['font-size'];
			t.getComputedTextLength = ()=>t.textContent.length * 10 * (t.attrs['font-size'] ? Number(t.attrs['font-size']) : 16) / 16;
			fitSvgTextWidth(t, 100, 8);
			flushSvgTextFits();
			expect(t.attrs['font-size']).toBeDefined();
			t.textContent = '短';
			flush();
			expect(t.attrs['font-size']).toBeUndefined();
		});
	});
});

// 量与改分趟批量:一次绘制登记 N 个标签,强制排版次数不随 N 增长;结果与逐个量逐个改完全相同
describe('fitSvgTextWidth 批量量字', () => {
	// 假排版引擎:改字号 / 字距(或加节点)弄脏排版,脏着去量 = 一次强制排版
	const engine = ()=>{
		const st = { dirty: false, layouts: 0 };
		const mk = (text, perChar, size)=>{
			const attrs = size === null ? {} : { 'font-size': String(size) };
			const n = {
				textContent: text,
				isConnected: true,
				hidden: false,
				getAttribute: (k)=>attrs[k] === undefined ? null : attrs[k],
				hasAttribute: (k)=>attrs[k] !== undefined,
				setAttribute: (k, v)=>{ attrs[k] = String(v); if(/^(font-size|textLength|lengthAdjust)$/.test(k)){ st.dirty = true; } },
				removeAttribute: (k)=>{ delete attrs[k]; if(/^(font-size|textLength|lengthAdjust)$/.test(k)){ st.dirty = true; } },
				getComputedTextLength: ()=>{
					if(st.dirty){ st.layouts += 1; st.dirty = false; }
					if(n.hidden){ return 0; }
					const fs = attrs['font-size'] === undefined ? 16 : Number(attrs['font-size']);
					return n.textContent.length * perChar * fs / 16;
				},
				attrs,
			};
			return n;
		};
		return { st, mk, append: ()=>{ st.dirty = true; } };
	};
	const drawLayouts = (count)=>{
		const { st, mk, append } = engine();
		const nodes = [];
		for(let i = 0; i < count; i++){
			const n = mk('宫名干支'.repeat(1 + (i % 4)), 12, 16);   // 48 / 96 / 144 / 192 宽:一半放得下、一半要缩
			append();
			fitSvgTextWidth(n, 100, i % 8 === 3 ? 14 : 8);   // 每八个有一个(最长那档 192 宽)缩到底线 14 还超宽 → 压字距
			nodes.push(n);
		}
		flushSvgTextFits();
		// 同一批节点再画一次(React 沿用旧节点):从原字号起量,要复位
		nodes.forEach((n, i)=>{ append(); fitSvgTextWidth(n, 100, i % 8 === 3 ? 14 : 8); });
		const first = st.layouts;
		flushSvgTextFits();
		return { first, second: st.layouts - first, nodes };
	};
	test('一次绘制登记 N 个标签,强制排版次数与 N 无关(≤ 3 趟读)', () => {
		const small = drawLayouts(5);
		const big = drawLayouts(60);
		expect(small.first).toBeLessThanOrEqual(3);
		expect(big.first).toBe(small.first);
		expect(small.second).toBeLessThanOrEqual(3);
		expect(big.second).toBe(small.second);
		// 真缩了、真压了字距
		expect(big.nodes.some((n)=>Number(n.attrs['font-size']) < 16)).toBe(true);
		expect(big.nodes.some((n)=>n.attrs.textLength === '100')).toBe(true);
	});

	// 逐个量逐个改的旧做法(批量化之前的原样),作为对照
	const oldFit = (()=>{
		const note = (n)=>n.setAttribute('data-fit-last', n.getAttribute('font-size') || '');
		const adopt = (n)=>{ if(n.hasAttribute('data-fit-last') && (n.getAttribute('font-size') || '') !== n.getAttribute('data-fit-last')){ n.setAttribute('data-fit-size0', n.getAttribute('font-size') || ''); } };
		const measurable = (n)=>{ try{ return n.getComputedTextLength() > 0; }catch(e){ return false; } };
		const reset = (n)=>{ const s0 = n.getAttribute('data-fit-size0'); if(s0){ n.setAttribute('font-size', s0); }else{ n.removeAttribute('font-size'); } n.removeAttribute('textLength'); n.removeAttribute('lengthAdjust'); };
		const once = (n, maxW, min)=>{
			let len = 0; try{ len = n.getComputedTextLength(); }catch(e){ return; }
			if(!(len > maxW)){ return; }
			const size = parseFloat(n.getAttribute('font-size')) || 16;
			const next = Math.max(min, Math.floor(size * maxW / len * 100) / 100);
			n.setAttribute('font-size', next);
			let len2 = len * next / size; try{ len2 = n.getComputedTextLength(); }catch(e){ /* 估算 */ }
			if(len2 > maxW){ n.setAttribute('textLength', maxW); n.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
		};
		return {
			draw: (n, maxW, min)=>{
				const seen = n.hasAttribute('data-fit-size0');
				if(!seen){ n.setAttribute('data-fit-size0', n.getAttribute('font-size') || ''); }else{ adopt(n); }
				n.setAttribute('data-fit-w', maxW); n.setAttribute('data-fit-min', min);
				if(!measurable(n)){ note(n); return; }
				if(seen){ reset(n); }
				n.setAttribute('data-fit-text', n.textContent || '');
				once(n, maxW, min); note(n);
			},
			refit: (n)=>{
				if(!n.isConnected || !n.hasAttribute('data-fit-w')){ return; }
				const text = n.textContent || '';
				if(text === n.getAttribute('data-fit-text') || !measurable(n)){ return; }
				adopt(n); reset(n); n.setAttribute('data-fit-text', text);
				once(n, Number(n.getAttribute('data-fit-w')), Number(n.getAttribute('data-fit-min')) || 8); note(n);
			},
		};
	})();
	test('不手动 flush:本轮同步代码结束后的微任务里自动量完(不等下一帧)', async () => {
		const { mk } = engine();
		const n = mk('真太阳时真太阳时真太阳时', 10, 16);   // 120 宽
		fitSvgTextWidth(n, 100, 8);
		expect(n.attrs['font-size']).toBe('16');
		await Promise.resolve();
		expect(Number(n.attrs['font-size'])).toBeLessThan(16);
	});
	test('同步读字号的地方先量完:runChartTextFloor 一进来就把登记了还没量的单行字量完', () => {
		const { runChartTextFloor } = require('../chartTextFloor');
		const { mk } = engine();
		const n = mk('真太阳时真太阳时真太阳时', 10, 16);   // 120 宽
		fitSvgTextWidth(n, 100, 8);
		expect(n.attrs['font-size']).toBe('16');
		runChartTextFloor();
		expect(Number(n.attrs['font-size'])).toBeLessThan(16);
	});
	test('与逐个量逐个改结果逐属性相同(首画 / 再画 / 画的一方改字号 / 继承字号 / 量不到 / 换语言后重量 / 同一次绘制画两次)', async () => {
		await new Promise((r)=>setTimeout(r, 60));
		const cbs = [];
		const spy = jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb)=>{ cbs.push(cb); return cbs.length; });
		try{
			let seed = 7;
			const rnd = ()=>{ seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x80000000; };
			const specs = Array.from({ length: 200 }, ()=>({
				text: '天机'.repeat(1 + Math.floor(rnd() * 6)), perChar: 6 + rnd() * 10,
				size: rnd() < 0.15 ? null : 9 + Math.floor(rnd() * 12), maxW: 30 + rnd() * 120, min: rnd() < 0.2 ? 13 : 7 + Math.floor(rnd() * 3),
				hidden: rnd() < 0.1, redraw: rnd() < 0.5, ownerSize: rnd() < 0.2 ? 11 : null, en: rnd() < 0.4 ? 'Tian Ji Palace of Wealth'.slice(0, 6 + Math.floor(rnd() * 18)) : null,
			}));
			const A = engine(); const B = engine();
			const a = specs.map((sp)=>{ const n = A.mk(sp.text, sp.perChar, sp.size); n.hidden = sp.hidden; return n; });
			const b = specs.map((sp)=>{ const n = B.mk(sp.text, sp.perChar, sp.size); n.hidden = sp.hidden; return n; });
			const nextFrame = ()=>{ while(cbs.length){ cbs.shift()(0); } };
			const same = (step)=>specs.forEach((sp, i)=>{ expect([step, i, b[i].attrs]).toEqual([step, i, a[i].attrs]); });
			// 首画:旧做法逐个量改;新做法登记 → 微任务统一量改
			specs.forEach((sp, i)=>oldFit.draw(a[i], sp.maxW, sp.min));
			specs.forEach((sp, i)=>fitSvgTextWidth(b[i], sp.maxW, sp.min));
			flushSvgTextFits();
			same('首画');
			// 界面就地改写文字(英文更长),下一帧重量
			specs.forEach((sp, i)=>{ if(sp.en){ a[i].textContent = sp.en; b[i].textContent = sp.en; } });
			a.forEach((n)=>oldFit.refit(n));
			nextFrame();
			same('换语言后重量');
			// 再画一部分:有的由画的一方改了字号,有的这回量不到 / 又量得到
			const redrawn = [];
			specs.forEach((sp, i)=>{
				if(!sp.redraw){ return; }
				[a[i], b[i]].forEach((n)=>{ if(sp.ownerSize){ n.attrs['font-size'] = String(sp.ownerSize); } n.hidden = !sp.hidden && i % 3 === 0; });
				oldFit.draw(a[i], sp.maxW, sp.min);
				fitSvgTextWidth(b[i], sp.maxW, sp.min);
				redrawn.push(i);
			});
			flushSvgTextFits();
			redrawn.forEach((i)=>oldFit.refit(a[i]));
			nextFrame();
			same('再画');
			expect(redrawn.length).toBeGreaterThan(50);
			expect(specs.filter((sp, i)=>Number(b[i].attrs['font-size']) < (sp.ownerSize || sp.size || 16)).length).toBeGreaterThan(20);
			expect(b.filter((n)=>n.attrs.textLength).length).toBeGreaterThan(5);
			// 同一段同步代码里同一节点画两次(重画级联 / 换档帧):两次之间画的一方改了字号,第二次要认新字号
			// (x.5 字号:不会碰巧等于上一回量出来的字号 —— 那种巧合下旧做法认不出画的一方改过字号)
			// 新节点(从没量过)与已量过的节点各一批
			const twice = [];
			specs.forEach((sp, i)=>{
				if(i % 5 !== 1){ return; }
				const x = `${9.5 + (i % 7)}`;
				const fresh = i % 10 === 1;
				const na = fresh ? A.mk(sp.text, sp.perChar, sp.size) : a[i];
				const nb = fresh ? B.mk(sp.text, sp.perChar, sp.size) : b[i];
				oldFit.draw(na, sp.maxW, sp.min); na.attrs['font-size'] = x; oldFit.draw(na, sp.maxW, sp.min);
				fitSvgTextWidth(nb, sp.maxW, sp.min); nb.attrs['font-size'] = x; fitSvgTextWidth(nb, sp.maxW, sp.min);
				twice.push([na, nb, fresh]);
			});
			flushSvgTextFits();
			twice.forEach(([na])=>oldFit.refit(na));
			nextFrame();
			twice.forEach(([na, nb, fresh], k)=>{ expect(['同一次绘制里画两次、中间改了字号', fresh, k, nb.attrs]).toEqual(['同一次绘制里画两次、中间改了字号', fresh, k, na.attrs]); });
			expect(twice.filter((t)=>t[2]).length).toBeGreaterThan(15);
			expect(twice.filter((t)=>!t[2]).length).toBeGreaterThan(15);
		}finally{ spy.mockRestore(); }
	});
});

describe('boxSizeVars', () => {
	test('方盘:格边 = 短边 / 4;单盘 < 150、分盘集 < 80 才挂紧凑;盘边 ≤ 360 挂 tiny', () => {
		expect(INDIA_SQUARE_COMPACT_CELL).toBe(150);
		expect(indiaSquareSizeVars(893, 811, null)).toEqual({ vars: { '--isq-cell': '202.8px' }, attrs: { 'data-isq-compact': false, 'data-isq-tiny': false } });
		expect(indiaSquareSizeVars(266, 266, null).attrs).toEqual({ 'data-isq-compact': true, 'data-isq-tiny': true });
		const multi = document.createElement('div');
		multi.className = 'horosa-india-varga-grid-multi';
		const board = document.createElement('div');
		multi.appendChild(board);
		expect(indiaSquareSizeVars(476, 406, board).attrs['data-isq-compact']).toBe(false);   // 分盘集 100% 档格 101px:常规
		expect(indiaSquareSizeVars(259, 231, board).attrs['data-isq-compact']).toBe(true);
	});
	test('窄盘阈值 480', () => {
		expect(NARROW_BOARD_WIDTH).toBe(480);
		expect(narrowBoardVars(479).attrs['data-board-narrow']).toBe(true);
		expect(narrowBoardVars(480).attrs['data-board-narrow']).toBe(false);
	});
	test('applyBoxSizeVars:写变量 / 开关属性;0×0(隐藏页签)保留上次读数', () => {
		let w = 266;
		const el = sized('div', 0, 0);
		Object.defineProperty(el, 'clientWidth', { configurable: true, get: ()=>w });
		Object.defineProperty(el, 'clientHeight', { configurable: true, get: ()=>w });
		applyBoxSizeVars(el, indiaSquareSizeVars);
		expect(el.hasAttribute('data-isq-compact')).toBe(true);
		expect(el.style.getPropertyValue('--isq-cell')).toBe('66.5px');
		w = 0;
		applyBoxSizeVars(el, indiaSquareSizeVars);
		expect(el.hasAttribute('data-isq-compact')).toBe(true);
		w = 893;
		applyBoxSizeVars(el, indiaSquareSizeVars);
		expect(el.hasAttribute('data-isq-compact')).toBe(false);
	});
});

describe('六爻主盘真绘制', () => {
	const drawAt = (w, h)=>{
		document.body.innerHTML = '';
		const svg = sized('svg', w, h);
		svg.setAttribute('id', 'gzTestSvg');
		document.body.appendChild(svg);
		const yao = [1, 0, 1, 1, 0, 0].map((v, i)=>({ value: v, change: i === 2, color: '#000', god: null, name: null, nameColor: null }));
		const chart = new GZChart({ id: 'gzTestSvg', chartObj: {}, fields: {}, yao, nongli: null });
		chart.draw();
		const rects = Array.from(svg.querySelectorAll('rect'));
		return { svg, rects, nonPositive: rects.filter((r)=>!(parseFloat(r.getAttribute('width')) > 0) || !(parseFloat(r.getAttribute('height')) > 0)).length };
	};
	test(`窄盘(349×428 < 设计下限 ${GZ_DESIGN_MIN_W}×${GZ_DESIGN_MIN_H}):viewBox 等比缩、没有非正宽的格 / 爻线`, () => {
		const r = drawAt(349, 428);
		expect(r.svg.getAttribute('viewBox')).not.toBeNull();
		expect(r.rects.length).toBeGreaterThan(10);
		expect(r.nonPositive).toBe(0);
	});
	test('常规盘(976×894):不写 viewBox(按像素绘制,逐像素同旧)', () => {
		const r = drawAt(976, 894);
		expect(r.svg.getAttribute('viewBox')).toBeNull();
		expect(r.nonPositive).toBe(0);
	});
});
