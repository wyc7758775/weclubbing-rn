"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component, PureComponent } from 'react';

import { BackHandler, TouchableOpacity, View, Text, DeviceEventEmitter, Image, StyleSheet, Platform } from 'react-native';

import press from '../core/press';
import styles from '../core/styles';
import util from '../core/util';
import Display from '../core/Display';
import configureStore from "../core/redux/store/Store";
import { NavigationActions, StackActions } from "react-navigation";
import PropTypes from "prop-types";
import WrapComponent from "../component/wrap-component/WrapComponent"
import api from "./api";
import constant from "./constant";
import { switchModeAction } from "../login/redux/action/UserInfoAction";

const store = configureStore()

//基础组件
class NavView extends Component<{}> {

    constructor(props) {
        super(props);
        this.isExit = false;
    }

    createPressView = (view, func) => {
        if (view == null) {
            return null;
        }
        return <TouchableOpacity key={"to" + util.timestamp() + util.random(32)} onPress={press.onPress(func)}
            activeOpacity={0.8}><View style={[styles.line, styles.middle, {
                paddingLeft: Display.w1(16),
                paddingRight: Display.w1(26),
                paddingTop: Display.w1(16),
                paddingBottom: Display.w1(16)
            }]}>{view}</View></TouchableOpacity>
    };

    getBackView = (func) => {
        if (func === 'bgWhite') {
            return <NavViewBackView bgWhite={'bgWhite'} onPress={this.exitView} />;
        }

        if (func) {
            return <NavViewBackView onPress={func} />;
        } else {
            return <NavViewBackView onPress={this.exitView} />;
        }

    };

    getPressView = (view, func) => {
        let v = view
        if (typeof v == 'string') {

            if (Platform.OS === 'ios') {
                v = <View style={styless.container}>
                    <View style={styless.ViewForTextStyle}>
                        <Text allowFontScaling={false} style={styless.newTextStyle}>
                            {view}
                        </Text>
                    </View>
                </View>
            } else {
                v = <View style={[styles.line, styles.middle, { left: 15, }]}>
                    <Text allowFontScaling={false} style={[{ color: '#666666', fontSize: 16 }]}>{view}</Text>
                </View>
            }
        }
        return this.createPressView(v, func);
    };

    //替换界面
    changeView = (name, options) => {
        DeviceEventEmitter.emit('NavView', { func: 'replace', name: name, options: options });
    };

    //替换界面
    changeViewAuto = (name, options) => {
        DeviceEventEmitter.emit('NavView', { func: 'replaceAuto', name: name, options: options });
    };

    //打开新界面
    openView = (name, options) => {
        DeviceEventEmitter.emit('NavView', { func: 'navigate', name: name, options: options });
    };

    //返回主页
    popHome = () => {
        //先把首页Tab调过去，然后再去顶层，在MainMine那里监听就行了
        if (api.d.switchMode == constant.BUSINESS) {
            DeviceEventEmitter.emit('TabJump', { tabName: 'MyBusinessCardList' });
        } else {
            DeviceEventEmitter.emit('TabJump', { tabName: 'MainHome' });
        }

        if (Platform.OS == 'android' && NavigationActions) {
            this.props.navigation.dispatch(NavigationActions.popToTop())
        } else {
            if (StackActions) {
                this.props.navigation.dispatch(StackActions.popToTop())
            }
        }
    }

    //返回工作台
    popMainMine = async (modeName) => {
        if (api.d.switchMode !== modeName) {
            store.dispatch(switchModeAction(modeName));
            //保存到本地
            api.d.switchMode = modeName;
            api.save('switchMode', modeName);
        }

        if (Platform.OS == 'android' && NavigationActions) {
            this.props.navigation.dispatch(NavigationActions.popToTop())
        } else {
            if (StackActions) {
                this.props.navigation.dispatch(StackActions.popToTop())
            }
        }
        let timer = setInterval(() => {
            clearInterval(timer);
            DeviceEventEmitter.emit('TabJump', { tabName: 'MainMine' });
        }, 100);
    }

    //返回最顶层
    popALL = () => {
        //先把首页Tab调过去，然后再去顶层
        if (Platform.OS == 'android' && NavigationActions) {
            this.props.navigation.dispatch(NavigationActions.popToTop())
        } else {
            if (StackActions) {
                this.props.navigation.dispatch(StackActions.popToTop())
            }
        }
    }

    //返回主页
    popHomeTab = (tab) => {
        if (tab) {
            DeviceEventEmitter.emit('TabJump', { tabName: tab });
        }
    }

    //打开新界面
    openViewAuto = (name, options) => {
        DeviceEventEmitter.emit('NavView', { func: 'navigateAuto', name: name, options: options });
    };

    //替换标签界面
    tabView = (view, name, options) => {
        DeviceEventEmitter.emit(view, { func: 'navigate', name: name, options: options });
    };

    //退出界面
    exitView = () => {
        if (!this.isExit) {
            this.isExit = true;
            DeviceEventEmitter.emit('NavView', { func: 'pop' });
        }
    };

    //退出程序
    exitApp = () => {
        BackHandler.exitApp();
    };

}

const styless = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    newTextStyle: {
        fontSize: 14,
        color: '#666666',
    },
    ViewForTextStyle: {
        top: 5,
        left: 15,
        height: 20,
        alignItems: 'center',
        justifyContent: 'center',
        //   backgroundColor:'#666666',
        margin: 5
    }

});
export default WrapComponent(NavView);


//防止返回键被重新渲染多次而出现的闪烁问题，独立出来一个组件
class NavViewBackView extends PureComponent<{}> {
    constructor(props) {
        super(props);
    }

    static defaultProps = {
        onPress: null,
        bgWhite: null
    }

    props: {
        onPress: PropTypes.func,
        bgWhite: PropTypes.string
    }

    render() {
        return <TouchableOpacity
            key={"to" + util.timestamp() + util.random(32)} onPress={press.onPress(() => {
                if (this.props.onPress) {
                    this.props.onPress();
                }
            })} activeOpacity={0.8}
        >
            <View style={[styles.line, styles.middle, {
                paddingLeft: Display.w1(16),
                paddingRight: Display.w1(26),
                paddingTop: Display.w1(16),
                paddingBottom: Display.w1(16)
            }]}>
                {
                    this.props.bgWhite ?
                        <Image style={{ width: Display.w1(10), height: Display.w1(16), resizeMode: "contain" }}
                            source={require("../pages/myFavorite/images/icon_back.png")}></Image> :
                        <Image style={{ width: Display.w1(10), height: Display.w1(16), resizeMode: "contain" }}
                            source={require("../img/merchant/back.png")}></Image>
                }

            </View>
        </TouchableOpacity>;
    }
}
