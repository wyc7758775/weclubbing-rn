"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';
import { TouchableOpacity, View, DeviceEventEmitter, Platform, Dimensions, Text } from 'react-native';
import ScrollableTabView from 'react-native-scrollable-tab-view'
import PropTypes from 'prop-types';
import HomeBarComponent from '../mainClerk/renders/HomeBarComponent';
import StatusBarAndroid from '../../component/StatusBarAndroid';
import StatusBarIOS from '../../component/StatusBar';

import styles from "../../core/styles";
import NavView from '../../core/NavView';
import TitleBar from "../../component/TitleBar";
import UserView from "../../core/UserView"
import Display from "../../core/Display";
import PageAgentGoods from "./agent/pageAgentGoods";
import PageSelfGoods from "./selfSell/pageSelfGoods";
import api from "../../core/api";
import TextView from "../../component/TextView";
import util
    from "../../core/util";
import SwitchConstant from "../../switch/constant";
import QuickNavigation from "../../switch/QuickNavigation";
import QuickButton from "../../switch/QuickButton";

const screenW = Dimensions.get('window').width
const screenH = Dimensions.get('window').height

class GroupGoodsManagement extends NavView {

    constructor(props) {
        super(props)
        this.state = {
            merchant: true,
            status: 1,
        }

        //控制只有一个更多按钮弹框
        this.refMap = {}
        this.refShowMore = null

        this.jumpTabName = null
        if (this.props.navigation.state.params && this.props.navigation.state.params.jumpTabName) {
            this.jumpTabName = this.props.navigation.state.params.jumpTabName
        }
    }

    componentDidMount() {
        // 检测公域流量
        util.promptForPublicTraffic('original');
    }

    tabBarOnPress = (props) => {
        if (Platform.OS === 'ios') {
            if (props.navigation.state.routeName == 'PageSelfGoods') {
            } else if (props.navigation.state.routeName == 'PageAgentGoods') {
                DeviceEventEmitter.emit('GroupAgentgoodsPageTabBarOnPress');
            }
            props.navigation.navigate(props.navigation.state.routeName);
        }
        if (Platform.OS === 'android') {
            if (props.scene.index == 0) {
            } else if (props.scene.index == 1) {
                DeviceEventEmitter.emit('GroupAgentgoodsPageTabBarOnPress');
            } else if (props.scene.index == 2) {
            } else if (props.scene.index == 3) {
                DeviceEventEmitter.emit('GroupGoodsAlreadyEndPageTabBarOnPress');
            }
            props.jumpToIndex(props.scene.index);
        }
    }

    renderView = () => {
        let initialPage = 0 
        if (this.jumpTabName) {
            initialPage = this.jumpTabName === 'PageSelfGoods'? 0 : 1
        }

        return (
            <View style={styles.container}>
                <StatusBarAndroid />
                <StatusBarIOS />

                <ScrollableTabView
                    renderTabBar={() =>
                        <HomeBarComponent
                            rightRender={() => {
                                return (
                                    <QuickButton callBack={() => {
                                        if (this.quickNRef) {
                                            this.quickNRef.showQuick();
                                        }
                                    }} />
                                )
                            }}
                            leftRender={this.getBackView} />}
                    locked={false}
                    initialPage={initialPage}
                    tabBarPosition={'top'}
                >
                    <View tabLabel={'自卖商品'} style={[styles.container]} >
                        <PageSelfGoods />
                    </View>
                    <View tabLabel={'代理商品'} style={[styles.container]}>
                        <PageAgentGoods />
                    </View>
                </ScrollableTabView>

                <QuickNavigation
                    ref={(ref) => {
                        this.quickNRef = ref;
                    }}
                    routerType={SwitchConstant.PRODUCT_MANAGE}
                    navigation={this.props.navigation} />
            </View>
        )
    }

    render() {
        return (
            <UserView view={this.renderView} isInnerView={true} />
        )
    }
}
export default GroupGoodsManagement

class MainTaskTabLabel extends Component<{}> {

    constructor(props) {
        super(props);
        var count = 0;
        if (this.props.message && this.props.message.length > 0) {
            count = api.d[this.props.message];
        }
        this.state = {
            count: count,
        };
    }

    static defaultProps = {
        message: '',
        tintColor: null,
        label: null,
    };

    static props = {
        message: PropTypes.string,
        tintColor: PropTypes.any,
        label: PropTypes.any,
    };

    listenerEvent = (e) => {
        try {
            this.setState({ count: e });
        } catch (e) {
        }
    };

    componentDidMount() {
        this.listener = DeviceEventEmitter.addListener(this.props.message, this.listenerEvent);
    }

    componentWillUnmount() {
        this.listener.remove();
    }

    render() {
        var isActive = false;
        if (this.props.tintColor != "#ffffff") {
            isActive = true;
        }

        return (
            <View style={[styles.line, styles.middle, styles.center, { width: screenW / 2, height: Display.w1(36), backgroundColor: 'red' }]}>
                {
                    <View style={[styles.centerView, { width: '100%', height: '100%' }]}>
                        <View style={[styles.centerView, { height: Display.w1(36) }]}>
                            <TextView style={{ fontSize: isActive ? 16 : 14, color: isActive ? global_mainColor.mainColor : "#202020" }}>{this.props.label}</TextView>
                            <View style={[styles.absolute, { bottom: 0, height: Display.w1(2), width: Display.w1(16), backgroundColor: isActive ? global_mainColor.mainColor : "#ffffff", borderRadius: 6 }]}></View>
                        </View>
                    </View>
                }

            </View>
        );
    }
}
