import React, {PureComponent, Component} from 'react';
import {
    DeviceEventEmitter,
    Image,
    NativeModules,
    Platform,
    StyleSheet,
    TouchableOpacity,
    View
} from "react-native";
import Display from "../core/Display";
import api from "../core/api";
import RedBadge from "../component/RedBadge";
import TextView from "../component/TextView";
//import AnalyticsUtil from "../AnalyticsUtil";
import NavView from "../core/NavView";
import {connect} from "react-redux";
import constant from "../core/constant";
import {switchModeAction} from "../login/redux/action/UserInfoAction";

const {StatusBarManager} = NativeModules;

class SwitchBottomView extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            unReadCount: 0,
            selectTabC: 'MainHome',
            selectTabB: 'MyBusinessCardList',
        }
        this.defaultTab = constant.SHOPPING;
    }

    static defaultProps = {
        showMerchants: false,
    };

    props: {
        showMerchants: any,
    };

    componentDidMount() {
        this.listenLogout = DeviceEventEmitter.addListener('Logout', () => {
            const {switchModeReducer, dispatch} = this.props;
            if (switchModeReducer && switchModeReducer == constant.BUSINESS) {
                this.timer = setTimeout(() => {
                    //在背地里切换成商城模式
                    dispatch(switchModeAction(constant.SHOPPING));
                    //保存到本地
                    api.d.switchMode = constant.SHOPPING;
                    api.save('switchMode', constant.SHOPPING);

                    this.popHomeTab('MyBusinessCardList')
                    this.setState({selectTabB: 'MyBusinessCardList', selectTabC: 'MainHome'});
                }, 500)

            } else {
                this.popHomeTab('MainHome')
                this.setState({selectTabC: 'MainHome'});
            }
        })

        //监听tab变化，外部主动调整tab
        this.tabJump = DeviceEventEmitter.addListener('TabJump', (e) => {
            if (e && e.tabName) {
                const {switchModeReducer} = this.props;
                if (switchModeReducer && switchModeReducer == constant.BUSINESS) {
                    this.setState({selectTabB: e.tabName});
                } else {
                    this.setState({selectTabC: e.tabName});
                }
            }
        })

        this.listenerView = DeviceEventEmitter.addListener('ChooseClient', this.openChoose);
    }

    componentWillUnmount() {
        this.listenLogout && this.listenLogout.remove();
        this.timer && clearTimeout(this.timer);
        this.tabJump && this.tabJump.remove();
        this.listenerView && this.listenerView.remove();
    }

    openChoose = (e) => {
        //测试用
        if (!api.d.showChoose) {
            let scenes = api.d.scenes;
            for (let i = scenes.length - 1; i > 0; i--) {
                let routeName = scenes[i].route.routeName;
                if (routeName == "Login" || routeName == "LoginPhone" || routeName == "Register") {
                    DeviceEventEmitter.emit('NavView', {func: 'pop'});
                } else {
                    //如果最顶层不是这几个view则退出
                    break;
                }
            }
            api.d.showChoose = true;
            setTimeout(() => {
                if(!(e && e.notSwitchClient)){
                    DeviceEventEmitter.emit('NavView', {func: 'navigate', name: 'ChooseClient'});
                }
            }, 100)
        }
    }

    listenerEvent = (e) => {
    }
    tabBarOnPress = (routeName) => {
        const {switchModeReducer} = this.props;
        let user = api.d.user;
        if (!user && routeName != 'MainHome') {
            //切回首页
            this.popHomeTab('MainHome')
            //调起登录
            this.openView('Login');
            return;
        }
        //跳转路由
        this.popHomeTab(routeName);
        //双击置顶
        if (this.preRouteName && this.preRouteName == 'MainHome' && routeName == 'MainHome') {
            DeviceEventEmitter.emit('MainHomeToTop', null);
        }
        this.preRouteName = routeName;
        if (switchModeReducer && switchModeReducer == constant.BUSINESS) {
            this.setState({selectTabB: routeName});
        } else {
            this.setState({selectTabC: routeName});
        }

        //点击tab埋点
        if (routeName == 'MainHome') {
            //AnalyticsUtil.eventCount('home_index');
            if (Platform.OS === 'ios') {
                StatusBarManager.setStyle(0, true);
            }
        } else if (routeName == 'MainProduct') {
            //AnalyticsUtil.eventCount('home_produce');
        } else if (routeName == 'MyBusinessCardList') {
            //AnalyticsUtil.eventCount('home_im');
            if (Platform.OS === 'ios') {
                StatusBarManager.setStyle(1, true);
            }
        } else if (routeName == 'RelateEnterpriseList') {
            //AnalyticsUtil.eventCount('home_relate');
        } else if (routeName == 'MainMine') {
            //AnalyticsUtil.eventCount('home_usercenter');
            if (Platform.OS === 'ios') {
                StatusBarManager.setStyle(0, true);
            }
        } else if (routeName == 'IMSessionList') {
            if (Platform.OS === 'ios') {
                StatusBarManager.setStyle(1, true);
            }
        }
    };

    render() {
        const {switchModeReducer} = this.props;

        if (switchModeReducer) {
            if (switchModeReducer != this.defaultTab) {
                this.defaultTab = switchModeReducer;
                this.setState({selectTabC: 'MainHome'})
                this.setState({selectTabB: 'MyBusinessCardList'})
            }
        }
        const cTabArray = [
            {
                name: "MainHome",
                resource: require('./img/home.png'),
                resourceCheck: require('./img/home-blue.png'),
                text: '首页'
            },
            {
                name: "IMSessionList",
                resource: require('./img/messege.png'),
                resourceCheck: require('./img/messege-blue.png'),
                text: '消息'
            },
            {
                name: "MainMine",
                resource: require('./img/mine.png'),
                resourceCheck: require('./img/mine-blue.png'),
                text: '我的'
            }];
        const bTabArray = [
            {
                name: "MyBusinessCardList",
                resource: require('./img/icon_id_card.png'),
                resourceCheck: require('./img/id_card_blue.png'),
                text: '名片'
            },
            {
                name: "IMSessionList",
                resource: require('./img/messege.png'),
                resourceCheck: require('./img/messege-blue.png'),
                text: '消息'
            },
            {
                name: "MainMine",
                resource: require('./img/icon_work.png'),
                resourceCheck: require('./img/work-blue.png'),
                text: '工作台'
            }];
        let tabArray = switchModeReducer && switchModeReducer == constant.BUSINESS ? bTabArray : cTabArray;
        let tabName = switchModeReducer && switchModeReducer == constant.BUSINESS ? this.state.selectTabB : this.state.selectTabC;


        return (
            <View style={
                styles.container
            }>
                <TouchableOpacity activeOpacity={1} onPress={() => {
                    this.tabBarOnPress(tabArray[0].name)
                }} style={
                    styles.tabContainer
                }>
                    <MainTabBusinessCardIconImage
                        index={0}
                        resource={
                            tabName == tabArray[0].name ?
                                tabArray[0].resourceCheck : tabArray[0].resource}

                    />
                    <TextView style={{
                        fontSize: 12,
                        color: tabName == tabArray[0].name ? "#0063E1" : "#27292B",
                        backgroundColor: "#ffffff"
                    }}>{tabArray[0].text}</TextView>
                </TouchableOpacity>
                <TouchableOpacity activeOpacity={1} onPress={
                    () => {
                        this.tabBarOnPress(tabArray[1].name)
                    }} style={
                    styles.tabContainer
                }>
                    <MainTabBusinessCardIconImage
                        index={1}
                        resource={
                            tabName == tabArray[1].name ?
                                tabArray[1].resourceCheck : tabArray[1].resource}
                    />
                    <TextView style={{
                        fontSize: 12,
                        color: tabName == tabArray[1].name ? "#0063E1" : "#27292B",
                        backgroundColor: "#ffffff"
                    }}>{tabArray[1].text}</TextView>
                </TouchableOpacity>
                <TouchableOpacity activeOpacity={1} onPress={() => {
                    this.tabBarOnPress(tabArray[2].name)
                }} style={
                    styles.tabContainer
                }>
                    <MainTabBusinessCardIconImage
                        index={2}
                        resource={
                            tabName == tabArray[2].name ?
                                tabArray[2].resourceCheck : tabArray[2].resource}
                    />
                    <TextView style={{
                        fontSize: 12,
                        color: tabName == tabArray[2].name ? "#0063E1" : "#27292B",
                        backgroundColor: "#ffffff"
                    }}>{tabArray[2].text}</TextView>
                </TouchableOpacity>
            </View>
        );
    }
};

const styles = StyleSheet.create({
    container: {

        flexDirection: 'row',
        width: Display.w1(327),
        paddingTop: Display.w1(10),
        paddingBottom: Display.w1(10),
        borderRadius: Display.w1(40),
        backgroundColor: '#ffffff',
        shadowColor: "rgba(0, 0, 0, 0.16)",
        shadowOffset: {
            width: 1,
            height: 2
        },
        shadowRadius: 2,
        shadowOpacity: 1,
        elevation: 5,

    },
    tabContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },

    rowMidStyle: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    centerStyle: {
        alignItems: 'center',
        justifyContent: 'center',
    }

})
const mapStateToProps = (state) => {
    const {SwitchModeReducer} = state
    return {
        switchModeReducer: SwitchModeReducer,
    }
}
export default connect(mapStateToProps)(SwitchBottomView);

class MainTabBusinessCardIconImage extends Component<{}> {
    constructor(props) {
        super(props);
        const {index} = this.props
        this.state = {
            index: index,
            unReadCount: 0
        };
    }

    static defaultProps = {
        resource: null,
        text: null,
    };

    props: {
        resource: any,
        text: any,
    };

    componentDidMount() {
        const {index} = this.state
        switch (index) {
            case 0:
                this.listenerMessageCount = DeviceEventEmitter.addListener('msgCenter_clerkAllCount', (count) => {
                    // console.warn('unReadCount:'+count);
                    this.setState({unReadCount: count});
                });
                break
            case 1:
                this.listenerMessageCount = DeviceEventEmitter.addListener('msgCenter_allMsgCount', this.setUnReadCount);
                break
            case 2:
                this.listenerMessageCount = DeviceEventEmitter.addListener('msgCenter_unread_bMainMineTab', this.setUnReadCount);
                break
            default:
                break
        }
    }

    componentWillUnmount() {
        this.listenerMessageCount && this.listenerMessageCount.remove();
    }

    setUnReadCount = (count) => {
        this.setState({unReadCount: count});
    }

    render() {
        const {index} = this.state
        let TabHeight = 24
        if (Platform.isPad) {
            TabHeight = 18
        } else {
            TabHeight = 24
        }
        const TabWidth = Display.w1(60)

        const currentType = index !== 1 ? 'circle' : 'number'
        const badgeStyles = index !== 1 ? {
            top: Display.w1(2),
            left: Display.w1(38),
            padding: 0,
        } : {
            top: 0,
            left: Display.w1(35),
            padding: 0,
        }

        return (
            <View style={[{
                justifyContent: 'center',
                alignItems: 'center',
                width: TabWidth,
                height: Display.w1(30),
                backgroundColor: "#ffffff"
            }]}>
                <Image style={{width: Display.w1(TabHeight), height: Display.w1(TabHeight)}}
                       source={this.props.resource}></Image>
                <RedBadge type={currentType} count={this.state.unReadCount} propsStyles={badgeStyles}/>
            </View>
        );
    }
}
