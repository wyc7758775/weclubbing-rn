"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import { DeviceEventEmitter, TouchableOpacity, Platform, View, StatusBar } from 'react-native';
import { createMaterialTopTabNavigator } from 'react-navigation';
import styles from "../core/styles";
import NavView from '../core/NavView';
import TitleBar from "../component/TitleBar";
import UserView from "../core/UserView"
import MainTaskTabLabel from "../MainTaskTabLabel";
import Display from "../core/Display";
import TextView from "../component/TextView";
import CustomerOrderManagerUnPayTab from "./CustomerOrderManagerUnPayTab";
import CustomerOrderManagerPayTab from "./CustomerOrderManagerPayTab";
import CustomerOrderManagerUnUsedTab from "./CustomerOrderManagerUnUsedTab";
import CustomerOrderManagerUnTakeTab from "./CustomerOrderManagerUnTakeTab";
import api from "../core/api";
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive";

// 用户订单管理
class CustomerOrderManager extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            merchant: true,
            userCount: api.d["newTaskCount"],
        }

        this.tabName = 'CustomerOrderManagerUnPayTab';
        if (this.props.navigation.state.params && this.props.navigation.state.params.tabName) {
            this.tabName = this.props.navigation.state.params.tabName;
        }
        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key) {
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }
    }

    componentDidMount() {
    }

    componentWillUnmount() {
        if (this.goBackKey) {
            this.props.navigation.goBack(this.goBackKey);
        }

    }

    tabBarOnPress = (props) => {
        if (Platform.OS === 'ios') {
            props.navigation.navigate(props.navigation.state.routeName);
        }
        if (Platform.OS === 'android') {
            props.jumpToIndex(props.scene.index);
        }
    }

    /**
     * 关于红点。每个页面下拉刷新的时候都派发到主页的加载订单信息的接口, 然后其他地方更新
     */
    renderView = () => {
        let TabMerchant = createMaterialTopTabNavigator(
            {
                CustomerOrderManagerUnPayTab: {
                    screen: CustomerOrderManagerUnPayTab,
                    initialRouteParams: this.props.navigation.state.params,
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => { return <MainTaskTabLabel isMine={true} tintColor={tintColor} message="isMineOrderUserUnPayCount" label='待支付' /> },
                        tabBarOnPress: this.tabBarOnPress,
                    }
                },
                CustomerOrderManagerUnUsedTab: {
                    screen: CustomerOrderManagerUnUsedTab,
                    initialRouteParams: this.props.navigation.state.params,
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => { return <MainTaskTabLabel isMine={true} tintColor={tintColor} message="isMineOrderUserUnUsedCount" label='待核销' /> },
                        tabBarOnPress: this.tabBarOnPress,
                    }
                },
                CustomerOrderManagerPayTab: {
                    screen: CustomerOrderManagerPayTab,
                    initialRouteParams: this.props.navigation.state.params,
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => { return <MainTaskTabLabel isMine={true} tintColor={tintColor} message="isMineOrderUserUnExpressCount" label='待发货' /> },
                        tabBarOnPress: this.tabBarOnPress,
                    }
                },
                CustomerOrderManagerUnTakeTab: {
                    screen: CustomerOrderManagerUnTakeTab,
                    initialRouteParams: this.props.navigation.state.params,
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => { return <MainTaskTabLabel isMine={true} tintColor={tintColor} message="isMineOrderUserUnTakeCount" label='待收货' /> },
                        tabBarOnPress: this.tabBarOnPress,
                    }
                },
            },
            {
                initialRouteName: this.tabName,
                tabBarPosition: 'top',
                animationEnabled: true,
                swipeEnabled: true,
                backBehavior: 'none',
                tabBarOptions: {
                    tintColor: '#ffffff',
                    activeTintColor: global_mainColor.mainColor,
                    activeBackgroundColor: '#DFDFDF',
                    inactiveTintColor: '#ffffff',
                    inactiveBackgroundColor: '#DFDFDF',
                    showIcon: false,
                    showLabel: true,
                    indicatorStyle: { height: 0, backgroundColor: global_mainColor.mainColor },
                    style: { backgroundColor: 'transparent', height: Display.w(150), justifyContent: 'center', },
                    labelStyle: { padding: 8, margin: 8, fontSize: 16 },
                    tabStyle: { padding: 8, margin: 0 },
                    iconStyle: { width: 56, height: 56 }
                },
            }
        )

        const titleView = 
            <View style={[styles.center, styles.middle]}>
                <TextView style={[styles.fontTitle18]}>我的订单</TextView>
            </View>
        const rightView = 
            <TouchableOpacity 
                style={{ paddingRight: Display.w1(15), paddingLeft: Display.w1(15) }}
                onPress={() => {
                    DeviceEventEmitter.emit('NavView', {
                        func: 'navigate',
                        name: "CustomerOrderManagerFinished"
                    })
                }}>
                <TextView style={[styles.fontDeep14]}>完成订单</TextView>
            </TouchableOpacity>
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={titleView} rightView={rightView}></TitleBar>
                <View style={{ flex: 1, marginTop: Display.w1(6) }}>
                    <TabMerchant />
                </View>
            </View>
        )
    }

    render() {
        return (
            <UserView view={this.renderView} isInnerView={true} />
        )
    }
}
export default CustomerOrderManager
