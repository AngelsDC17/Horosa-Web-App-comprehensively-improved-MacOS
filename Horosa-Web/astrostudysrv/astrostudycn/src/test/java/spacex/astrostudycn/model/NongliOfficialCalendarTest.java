package spacex.astrostudycn.model;

import org.junit.Assert;
import org.junit.Test;

import spacex.astrostudy.helper.NongliHelper;
import spacex.astrostudy.model.NongLi;

/**
 * 公元 1–9999 年农历月首照官方历书(计算服务查与前端农历库同一份月表):八字与紫微同一个生日的农历一致。
 * 少数月份初一与实朔不在同一天,查月要比日期、合朔时刻只标在实朔当天。
 * 需本地 Python 计算服务(127.0.0.1:8899)在线。
 */
public class NongliOfficialCalendarTest {

	private static NongLi nongli(String birth) {
		return NongliHelper.getNongLi(1, birth, "+08:00", "120e00", true, true, true);
	}

	@Test
	public void beijingLocalTimeAlmanacOf1914() {
		// 1914 年历书按北京地方平时编算:十月朔在东八区 11-18 00:01:42,地方时仍在 11-17,初一是 11-17
		NongLi first = nongli("1914-11-17 12:00:00");
		Assert.assertEquals("十月", first.month);
		Assert.assertEquals(1, first.dayInt);
		Assert.assertNull("初一不是实朔当天,不标合朔时刻", first.moonTime);
		NongLi second = nongli("1914-11-18 12:00:00");
		Assert.assertEquals(2, second.dayInt);
		Assert.assertEquals("00:01:42", second.moonTime);
		NongLi eve = nongli("1914-11-16 12:00:00");
		Assert.assertEquals("九月", eve.month);
		Assert.assertEquals(29, eve.dayInt);
	}

	@Test
	public void historicalAlmanacStartsAfterTheConjunction() {
		// 苏轼生于景祐三年十二月十九日(1037-01-08,儒略历)。当年腊月初一是 1036-12-21,实朔在前一天 19:56
		NongLi su = nongli("1037-01-08 12:00:00");
		Assert.assertEquals("腊月", su.month);
		Assert.assertEquals(19, su.dayInt);
		NongLi conj = nongli("1036-12-20 12:00:00");
		Assert.assertEquals("冬月", conj.month);
		Assert.assertEquals(30, conj.dayInt);
		Assert.assertEquals("19:56:55", conj.moonTime);
		NongLi first = nongli("1036-12-21 12:00:00");
		Assert.assertEquals("腊月", first.month);
		Assert.assertEquals(1, first.dayInt);
		Assert.assertNull(first.moonTime);
	}

	@Test
	public void twentyEightDayMonthHandsOverToTheNextMonth() {
		// 景初改历,公元 236 年腊月只有 28 天(237-01-15 起):237-02-12 正月初一,02-13 正月初二(此前误成上年腊月初二)
		for(String zone : new String[] {"+08:00", "-05:00"}) {
			NongLi last = NongliHelper.getNongLi(1, "0237-02-11 12:00:00", zone, "120e00", true, true, true);
			Assert.assertEquals(zone, "腊月", last.month);
			Assert.assertEquals(zone, 28, last.dayInt);
			NongLi first = NongliHelper.getNongLi(1, "0237-02-12 12:00:00", zone, "120e00", true, true, true);
			Assert.assertEquals(zone, "正月", first.month);
			Assert.assertEquals(zone, 1, first.dayInt);
			NongLi second = NongliHelper.getNongLi(1, "0237-02-13 12:00:00", zone, "120e00", true, true, true);
			Assert.assertEquals(zone, "丁巳", second.year);
			Assert.assertEquals(zone, "正月", second.month);
			Assert.assertEquals(zone, 2, second.dayInt);
		}
	}

	@Test
	public void decemberLayueFirstKeepsItsOwnConjunction() {
		// 腊月初一落在公历十二月:冬月是本年表最后一格,下个月在次年表里
		// 2022-12-23 腊月初一,朔在当天 18 点多 —— 此前当天不标合朔时刻
		NongLi la = nongli("2022-12-23 12:00:00");
		Assert.assertEquals("腊月", la.month);
		Assert.assertEquals(1, la.dayInt);
		Assert.assertNotNull("实朔当天要标合朔时刻", la.moonTime);
		Assert.assertTrue(la.moonTime, la.moonTime.startsWith("18:"));
		NongLi eve = nongli("2022-12-22 12:00:00");
		Assert.assertEquals("冬月", eve.month);
		Assert.assertEquals(29, eve.dayInt);
		Assert.assertNull(eve.moonTime);
		// 148 年腊月初一是 12-28,实朔在次日 01:20 —— 初一不标,次日标一次(此前两天都标)
		NongLi first = nongli("0148-12-28 12:00:00");
		Assert.assertEquals("腊月", first.month);
		Assert.assertEquals(1, first.dayInt);
		Assert.assertNull(first.moonTime);
		NongLi conj = nongli("0148-12-29 12:00:00");
		Assert.assertEquals(2, conj.dayInt);
		Assert.assertEquals("01:20:51", conj.moonTime);
	}

	@Test
	public void ordinaryMonthsUnchanged() {
		// 初一与实朔同日的月份照旧:2024 春节 2 月 10 日,朔 06:59:11
		NongLi first = nongli("2024-02-10 12:00:00");
		Assert.assertEquals("正月", first.month);
		Assert.assertEquals(1, first.dayInt);
		Assert.assertEquals("甲辰", first.year);
		Assert.assertEquals("06:59:11", first.moonTime);
	}
}
