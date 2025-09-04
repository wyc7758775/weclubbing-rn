import React, {PureComponent, Component} from 'react';
import {
    Platform,
    View
} from "react-native";
import Display from "../core/Display";
import api from '../core/api';
import util from "../core/util";
import {createBottomTabNavigator} from "react-navigation";
import MainHome from '../MainHome/index';
import MainClerk from "../pages/mainClerk/Connected";
import MainMine from '../pages/mainMine/MainMine'

import IMSessionList from "../message/page/sessionlist/IMSessionList";
import NavView from "../core/NavView";
import SwitchBottomView from "./SwitchBottomView";
import constant from "../core/constant";
import {connect} from "react-redux";
import {switchModeAction} from "../login/redux/action/UserInfoAction";

class SwitchTab extends NavView {

    constructor(props) {
        super(props);
        this.switchMode = null;
    }

    static defaultProps = {};
    static props = {};

    componentDidMount() {
        if (this.props.onRef) {
            this.props.onRef(this)
        }

        ///以防万一启动拿不到模式
        this.timer = setTimeout(this.defaultMode, 25000)
    }

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer);
    }

    componentDidUpdate(prevProps, prevState, snapshot): void {
    }

    //防止存储没有回调
    defaultMode = () => {
        console.log('defaultMode' + api.d.switchMode)
        if (api.d.switchMode && (api.d.switchMode == constant.SHOPPING || api.d.switchMode == constant.BUSINESS)) {
            this.switchMode = api.d.switchMode;
        } else {
            this.switchMode = constant.SHOPPING;
        }
        const {dispatch} = this.props;
        dispatch(switchModeAction(this.switchMode));
        api.d.switchMode = this.switchMode;
        api.save('switchMode', this.switchMode);
    }

    render() {
        const {switchModeReducer} = this.props;
        if (!switchModeReducer) {
            return null;
        }
        this.switchMode = switchModeReducer;
        var Style = {backgroundColor: '#ffffff', height: Display.w1(0)};
        var tabLabelStyle = {
            padding: 0,
            margin: 0,
            fontSize: util.displayFontSizeLock(11),
            bottom: Platform.OS === "ios" ? 4 : 0
        };
        var tabStyle = {margin: 0, padding: 0, opacity: 1};
        let Tab = createBottomTabNavigator(
            {
                MainHome: {
                    screen: MainHome,
                },
                IMSessionList: {
                    screen: IMSessionList,
                },
                MainMine: {
                    screen: MainMine,
                },
            },

            {
                initialRouteName: 'MainHome',
                tabBarPosition: 'bottom',
                animationEnabled: true,
                swipeEnabled: false,
                backBehavior: 'none',
                tabBarOptions: {
                    activeTintColor: global_mainColor.mainColor,
                    activeBackgroundColor: '#ffffff',
                    inactiveTintColor: '#808080',
                    inactiveBackgroundColor: '#ffffff',
                    allowFontScaling: false,
                    showIcon: true,
                    showLabel: true,
                    indicatorStyle: {height: 0},
                    style: Style,
                    labelStyle: tabLabelStyle,
                    iconStyle: {width: Display.w1(70), height: Display.w1(30)},
                    tabStyle: tabStyle,

                },
            }
        );

        if (switchModeReducer && switchModeReducer == constant.BUSINESS) {
            Tab = createBottomTabNavigator(
                {
                    MyBusinessCardList: {
                        screen: MainClerk,
                    },
                    IMSessionList: {
                        screen: IMSessionList,
                    },
                    MainMine: {
                        screen: MainMine,
                    },
                },

                {
                    initialRouteName: 'MyBusinessCardList',
                    tabBarPosition: 'bottom',
                    animationEnabled: true,
                    swipeEnabled: false,
                    backBehavior: 'none',
                    tabBarOptions: {
                        activeTintColor: global_mainColor.mainColor,
                        activeBackgroundColor: '#ffffff',
                        inactiveTintColor: '#808080',
                        inactiveBackgroundColor: '#ffffff',
                        allowFontScaling: false,
                        showIcon: true,
                        showLabel: true,
                        indicatorStyle: {height: 0},
                        style: Style,
                        labelStyle: tabLabelStyle,
                        iconStyle: {width: Display.w1(70), height: Display.w1(30)},
                        tabStyle: tabStyle,

                    },
                }
            );
        }

        return (
            <View style={{
                flex: 1
            }}>
                <Tab/>
                <View style={{
                    width: '100%',
                    position: 'absolute',
                    bottom: Display.w1(20),
                    justifyContent: 'center',
                    alignItems: 'center',
                }}>
                    <SwitchBottomView/>
                </View>

            </View>

        );
    }
};
const mapStateToProps = (state) => {
    const {SwitchModeReducer} = state
    return {
        switchModeReducer: SwitchModeReducer,
    }
}
export default connect(mapStateToProps)(SwitchTab);