// 不靠起课时刻的事盘类型:存的不是「某一刻起的一课」,载入时不把记录的时间 / 地点 / 性别写进左栏、不重排当前盘
// (姓名:当前命盘照旧,只回到姓名页还原那个姓名)。存案表单也不问起课时间、起课地与性别。
// 单独一个小文件:主应用模型与存案表单按已规整的类型值(getCaseTypeMeta(x).value)判,不因测试替身换掉事盘库而失效
export const CASE_TYPES_WITHOUT_CAST_TIME = Object.freeze(['xingming']);
export function caseTypeValueHasCastTime(value){
	return CASE_TYPES_WITHOUT_CAST_TIME.indexOf(`${value || ''}`.trim()) < 0;
}
