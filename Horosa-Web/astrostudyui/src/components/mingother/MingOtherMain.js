import { Component } from 'react';
import { wrapperPropsEqual } from '../../utils/chartUpdateGuard';
import KinAstroMain from '../kinastro/KinAstroMain';
import EastAsiaMain from '../dongya/EastAsiaMain';
import ZhufangMain from '../zhufang/ZhufangMain';
import XingMingMain from '../xingming/XingMingMain';

const MING_OTHER_TECHNIQUE_TABS = [
	{ key: 'cetian', label: '策天飞星' },
	{ key: 'xianqin', label: '演禽' },
	{ key: 'yizhangjing', label: '一掌经' },
	{ key: 'dongya', label: '东亚' },
	{ key: 'zhufang', label: '诸方' },
	{ key: 'xingming', label: '姓名' },
];
const MING_OTHER_TECHNIQUE_KEYS = MING_OTHER_TECHNIQUE_TABS.map((t) => t.key);

export default class MingOtherMain extends Component{
	// 渲染守卫:宿主无关 dispatch 不再全树重渲(nextState 引用变照常放行;
	// 开关 horosa.perf.chartSCU,语义详 chartUpdateGuard.wrapperPropsEqual)。
	shouldComponentUpdate(nextProps, nextState){
		if(nextState !== this.state){
			return true;
		}
		return !wrapperPropsEqual(this.props, nextProps);
	}

	constructor(props){
		super(props);
		// 载入事盘(姓名)时 applyCase 把子页签写进 currentSubTab:本页第一次挂上就是因为它的,直接落在那一法
		const sub = props.currentSubTab;
		this.state = {
			technique: MING_OTHER_TECHNIQUE_KEYS.indexOf(sub) >= 0 ? sub : 'cetian',
		};
		this.onTechniqueChange = this.onTechniqueChange.bind(this);
	}

	// 外部改了 currentSubTab(从事盘列表载入姓名事盘):切到那一法。不是本页的键(切主导航时清成 null 等)不理
	componentDidUpdate(prevProps){
		const sub = this.props.currentSubTab;
		if(sub !== prevProps.currentSubTab && MING_OTHER_TECHNIQUE_KEYS.indexOf(sub) >= 0 && sub !== this.state.technique){
			this.setState({ technique: sub });
		}
	}

	onTechniqueChange(technique){
		const next = MING_OTHER_TECHNIQUE_KEYS.indexOf(technique) >= 0 ? technique : 'cetian';
		this.setState({ technique: next });
		// 记下当前子页签:停在别的法上时再载入一条姓名事盘,currentSubTab 才会变、才切得回来
		if(this.props.dispatch){ this.props.dispatch({ type: 'astro/save', payload: { currentSubTab: next } }); }
	}

	render(){
		if(this.state.technique === 'xingming'){
			// 姓名学(熊崎式五格):前端本地计算,读当前命盘的姓名与性别
			return (
				<XingMingMain
					{...this.props}
					activeTechnique={this.state.technique}
					techniqueTabs={MING_OTHER_TECHNIQUE_TABS}
					onTechniqueChange={this.onTechniqueChange}
				/>
			);
		}
		if(this.state.technique === 'zhufang'){
			// 诸方杂术:玛雅历 / 十三月亮历前端算,人类图 / 灵名字母走 /astroextra/zhufang
			return (
				<ZhufangMain
					{...this.props}
					activeTechnique={this.state.technique}
					techniqueTabs={MING_OTHER_TECHNIQUE_TABS}
					onTechniqueChange={this.onTechniqueChange}
				/>
			);
		}
		if(this.state.technique === 'dongya'){
			// 东亚诸术是前端本地计算的独立页面,不走 KinAstro 的后端管道;技法切换条同一份
			return (
				<EastAsiaMain
					{...this.props}
					activeTechnique={this.state.technique}
					techniqueTabs={MING_OTHER_TECHNIQUE_TABS}
					onTechniqueChange={this.onTechniqueChange}
				/>
			);
		}
		return (
			<KinAstroMain
				{...this.props}
				hostModuleKey="mingother"
				technique={this.state.technique}
				activeTechnique={this.state.technique}
				techniqueTabs={MING_OTHER_TECHNIQUE_TABS}
				onTechniqueChange={this.onTechniqueChange}
			/>
		);
	}
}
