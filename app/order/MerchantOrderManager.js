"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import { DeviceEventEmitter, Platform, TouchableOpacity, View, } from 'react-native';
import { createMaterialTopTabNavigator } from 'react-navigation';
import api from "../core/api";
import styles from "../core/styles";
import NavView from '../core/NavView';
import TitleBar from "../component/TitleBar";
import UserView from "../core/UserView"
import OrderMgrTabLabel from "./OrderMgrTabLabel";
import Display from "../core/Display";
import TextView from "../component/TextView";
import SearchTouch from '../pages/components/searchTouch'

import List from '../pages/OrderMerchantManage/page/list'

class MerchantOrderManager extends NavView {

    constructor(props) {
        super(props);
        var props = 0;
        this.state = {
            merchant: true,
            count: api.d["storeFinishRedDot"],
        }
        //string类型
        console.log('商家订单列表：', this.props.navigation.state.params)
        this.tabName = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.tabName) {
            this.tabName = this.props.navigation.state.params.tabName;
        }
    }

    listenerEvent = (e) => {
        try {
            this.setState({ count: e });
        } catch (e) {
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

    renderView = () => {
        const tabName = this.tabName || 'orderUserUnPayCount';

        let TabMerchant = createMaterialTopTabNavigator(
            {
                orderUserUnPayCount: {
                    screen: List,
                    initialRouteParams: this.props.navigation.state.params,
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => { return <OrderMgrTabLabel tabNumber={5} message="orderBusinessPayCount" tintColor={tintColor}  label='待支付' /> },
                        tabBarOnPress: this.tabBarOnPress,
                    }
                },
                orderManagerPayTab     : {
                    screen: List,
                    initialRouteParams: this.props.navigation.state.params,
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => { return <OrderMgrTabLabel tabNumber={5} tintColor={tintColor} message="orderBusinessDeliverCount" label='待发货' /> },
                        tabBarOnPress: this.tabBarOnPress,
                    }
                },
                orderManagerUnUsedTab: {
                    screen: List,
                    initialRouteParams: this.props.navigation.state.params,
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => { return <OrderMgrTabLabel tabNumber={5} tintColor={tintColor} message="orderBusinessCancelCount" label='待核销' /> },
                        tabBarOnPress: this.tabBarOnPress,
                    }
                },
                orderManagerUnTakeTab: {
                    screen: List,
                    initialRouteParams: this.props.navigation.state.params,
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => { return <OrderMgrTabLabel tabNumber={5} tintColor={tintColor} message="orderBusinessReceiveCount" label='待收货' /> },
                        tabBarOnPress: this.tabBarOnPress,
                    }
                },
                orderManagerIssueTab: {
                    screen: List,
                    initialRouteParams: this.props.navigation.state.params,
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => { return <OrderMgrTabLabel tabNumber={5} tintColor={tintColor} message="orderBusinessAfterSaleCount" label='售后' /> },
                        tabBarOnPress: this.tabBarOnPress,
                    }
                },
            },
            {
                initialRouteName: tabName,
                tabBarPosition: 'top',
                animationEnabled: true,
                swipeEnabled: true,
                backBehavior: 'none',
                lazy: true,
                tabBarOptions: {
                    tintColor: '#ffffff',
                    activeTintColor: global_mainColor.mainColor,
                    activeBackgroundColor: '#DFDFDF',
                    inactiveTintColor: '#ffffff',
                    inactiveBackgroundColor: '#DFDFDF',
                    pressOpacity: 0.7,
                    showIcon: false,
                    showLabel: true,
                    indicatorStyle: { height: 0, backgroundColor: global_mainColor.mainColor },
                    style: { backgroundColor: 'transparent', justifyContent: 'center',  },
                    tabStyle: { backgroundColor: 'transparent', height: Display.w1(32), opacity: 1 }
                },
            }
        );

        const rightView =
            <TouchableOpacity
                style={{ paddingHorizontal: Display.w1(16) }}
                onPress={() => {
                    DeviceEventEmitter.emit('NavView', {
                        func: 'navigate',
                        name: "MerchantOrderManagerFinish"
                    })
                }}>
                <TextView style={[styles.fontDeep14]}>已完成订单</TextView>
            </TouchableOpacity>
        return (
            <View style={styles.container}>
                <TitleBar dividerHeight={0} leftView={this.getBackView()} titleView={"订单管理"} rightView={rightView} />
                <SearchTouch
                    boxStyles={{ paddingTop: Display.w1(10) }}
                    searchStyles={{ width: Display.w1(343), height: Display.w1(32), marginBottom: Display.w1(5) }}
                    contentStyles={styles.centerView}
                    placeHolderText={'搜索订单'}
                    onPress={this.routerSearchList}
                />
                <TabMerchant />
            </View>
        )

    }
    render() {
        return (
            <UserView view={this.renderView} isInnerView={true} />
        );
    }
    routerSearchList = () => {
        this.openView('SearchListInOrder', { type: 'merchant' })
    }
}
export default MerchantOrderManager;
