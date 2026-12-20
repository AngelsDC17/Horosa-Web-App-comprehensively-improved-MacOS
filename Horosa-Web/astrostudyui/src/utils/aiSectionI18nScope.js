// AI 导出 / 挂载「纳入内容段」勾选项的英文分区:先查段名专用分区 aisection(整条段名的译名,不进 PAGE_SCOPES,
// 别页借不到),再按所属技法那一页的用语译(同一个「大运」八字是 Luck Pillars、印占是 Dasha;「定局」
// 多数页是 Set Ju、塔罗是 Verdict)。择日类先查技法本页、再查择日页。只管英文显示,段名本身(存储键)不变。
export const AI_SECTION_SCOPE = 'aisection';

const DIRECTION = ['primarydirect', 'primarydirchart', 'zodialrelease', 'firdaria', 'distributions', 'agepoint', 'ephemeris',
	'returntimeline', 'prenatalsyzygy', 'profection', 'solararc', 'solarreturn', 'lunarreturn', 'givenyear', 'decennials',
	'planetaryages', 'prog', 'vedicprog', 'jaynesprog', 'planetaryarc', 'persiandirected', 'yearsystem129', 'balbillus',
	'triplicityrulers', 'keypoints', 'lunationphase', 'extrareturns', 'neroman', 'bezzafigure', 'jayprofection', 'michon', 'timelords'];
const AUX = ['astrochart_like', 'hellenastro', 'dwadasamsa', 'harmonic', 'draconic', 'transformchart', 'zodiacsystems', 'relocation',
	'locastro', 'mundane', 'babylon', 'germany', 'horary', 'election'];
const DIVINATION_OTHER = ['suzhan', 'tongshefa', 'huangji', 'wuzhao', 'taixuan', 'guice', 'xiaoliuren', 'xiaochengtu', 'feigong',
	'jingjue', 'shenyishu', 'geomancy', 'lingqi', 'lingqian', 'jinkou', 'otherbu'];
const SHUSUAN = ['shaozi', 'tieban', 'fendjing', 'beiji', 'nanji', 'chunzi', 'canping', 'heluo', 'zhengchuan'];

const PAGE_OF = {
	astrochart: 'astrochart', indiachart: 'indiachart', relative: 'relativechart', bazi: 'bazi', ziwei: 'ziwei',
	sixyao: 'guazhan', tarot: 'tarot', liureng: 'liureng', qimen: 'dunjia', sanshiunited: 'sanshiunited', taiyi: 'taiyi',
	guolao: 'guolao', qizhengkin: 'guolao', xianqin: 'mingother', cetian: 'mingother', zhufang: 'mingother', xingming: 'xingming mingother',
	yizhangjing: 'yizhangjing mingother', dongya: 'dongya mingother', jieqi: 'jieqichart', jieqi_meta: 'jieqichart',
	jieqi_chunfen: 'jieqichart', jieqi_xiazhi: 'jieqichart', jieqi_qiufen: 'jieqichart', jieqi_dongzhi: 'jieqichart',
	fengshui: 'fengshui', tianxing: 'astrochart zeri',
	qimenzeri: 'dunjia zeri', huanglizeri: 'calendar zeri', bazizeri: 'bazi zeri', taiyizeri: 'taiyi zeri', ziweizeri: 'ziwei zeri',
	liurengzeri: 'liureng zeri', sanshizeri: 'sanshiunited zeri', qizhengzeri: 'guolao zeri', indiazeri: 'indiachart zeri',
	calendar: 'calendar', huangli: 'calendar', tongshu: 'calendar',
};
DIRECTION.forEach((k)=>{ PAGE_OF[k] = 'direction'; });
AUX.forEach((k)=>{ PAGE_OF[k] = 'auxchart astrochart'; });
DIVINATION_OTHER.forEach((k)=>{ PAGE_OF[k] = 'cnyibu'; });
SHUSUAN.forEach((k)=>{ PAGE_OF[k] = 'shusuan'; });

export function aiSectionPagesOf(techKey){
	return Object.prototype.hasOwnProperty.call(PAGE_OF, techKey) ? PAGE_OF[techKey] : '';
}

// 写在勾选项文字外层的 data-horosa-i18n 值
export function aiSectionI18nScope(techKey){
	const pages = aiSectionPagesOf(techKey);
	return pages ? `${AI_SECTION_SCOPE} ${pages}` : AI_SECTION_SCOPE;
}
