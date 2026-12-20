import { sabianDegree } from '../AstroHelper';

describe('萨比恩度数:星座内经度所在的那一整度', () => {
	test('有零头进到下一度,整度停在本度,0°00′ 记第 1 度', () => {
		expect(sabianDegree(15.3833)).toBe(16);
		expect(sabianDegree(15)).toBe(15);
		expect(sabianDegree(0)).toBe(1);
		expect(sabianDegree(0.0001)).toBe(1);
		expect(sabianDegree(29.99)).toBe(30);
	});
	test('超出 0–30 的按星座内取余;缺值给 null', () => {
		expect(sabianDegree(45.5)).toBe(16);
		expect(sabianDegree(-0.5)).toBe(30);
		expect(sabianDegree(null)).toBe(null);
		expect(sabianDegree(undefined)).toBe(null);
		expect(sabianDegree('')).toBe(null);
		expect(sabianDegree('abc')).toBe(null);
	});
});
