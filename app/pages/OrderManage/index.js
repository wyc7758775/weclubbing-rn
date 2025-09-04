"use strict"
import React from 'react'
import { DeviceEventEmitter, TouchableOpacity, Platform, View, StatusBar } from 'react-native'
import { createMaterialTopTabNavigator } from 'react-navigation'
import styles from "../../core/styles"
import NavView from '../../core/NavView'
import TitleBar from "../../component/TitleBar"
import UserView from "../../core/UserView"
import MainTaskTabLabel from "../../MainTaskTabLabel"
import Display from "../../core/Display"
import TextView from "../../component/TextView"
import api from "../../core/api"
import MessagePushServiceReceive from "../../noticemessege/MessagePushServiceReceive"
import SearchTouch from '../components/searchTouch'


import List from './pages/list'
import QuickButton from "../../switch/QuickButton";
import SwitchConstant from "../../switch/constant";
import QuickNavigation from "../../switch/QuickNavigation";
// 用户订单管理
export default class OrderManager extends NavView {
    constructor(props) {
        super(props)
        this.state = {
            merchant: true,
            userCount: api.d["newTaskCount"],
            merchantCount: api.d["customerFinishRedDot"],
            placeHolderText: '搜索订单'
        }
        const nacRouterParams = this.props.navigation.state.params
        this.tabName = 'orderUserUnPayCount'
        this.goBackKey = null
        if (nacRouterParams) {
            this.tabName = nacRouterParams.tabName || 'AllTab'
            this.goBackKey = nacRouterParams.go_back_key || null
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
            props.navigation.navigate(props.navigation.state.routeName)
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
                AllTab: {
                    screen: List,
                    initialRouteParams: { name: '全部' },
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => { return <MainTaskTabLabel isMine={true} tintColor={tintColor} message="null" label='全部' noRedBage={true}/> },
                        tabBarOnPress: this.tabBarOnPress,
                    }
                },
                orderUserUnPayCount: {
                    screen: List,
                    initialRouteParams: { name: '待支付' },
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => { return <MainTaskTabLabel isMine={true} tintColor={tintColor} message="isMineOrderUserUnPayCount" label='待支付' noRedBage={true}/> },
                        tabBarOnPress: this.tabBarOnPress,
                    }
                },
                orderManagerUnUsedTab: {
                    screen: List,
                    initialRouteParams: { name: '待核销' },
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => { return <MainTaskTabLabel isMine={true} tintColor={tintColor} message="isMineOrderUserUnUsedCount" label='待核销' noRedBage={true}/> },
                        tabBarOnPress: this.tabBarOnPress,
                    }
                },
                orderManagerPayTab: {
                    screen: List,
                    initialRouteParams: { name: '待发货' },
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => { return <MainTaskTabLabel isMine={true} tintColor={tintColor} message="isMineOrderUserUnExpressCount" label='待发货' noRedBage={true}/> },
                        tabBarOnPress: this.tabBarOnPress,
                    }
                },
                orderManagerUnTakeTab: {
                    screen: List,
                    initialRouteParams: { name: '待收货' },
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => { return <MainTaskTabLabel isMine={true} tintColor={tintColor} message="isMineOrderUserUnTakeCount" label='待收货' noRedBage={true}/> },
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
                    activeTintColor: '#2E6DFF',
                    activeBackgroundColor: '#DFDFDF',
                    inactiveTintColor: '#ffffff',
                    inactiveBackgroundColor: '#ffffff',
                    showIcon: false,
                    showLabel: true,
                    indicatorStyle: { height: 0, backgroundColor: '#2E6DFF' },
                    style: { backgroundColor: 'transparent', justifyContent: 'center' },
                    tabStyle: { backgroundColor: 'transparent', height: Display.w1(32) }
                },
            }
        )
        const titleView =
            <View style={[styles.center, styles.middle]}>
                <TextView style={[styles.fontTitle18]}>我的订单</TextView>
            </View>
        const { placeHolderText } = this.state
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={titleView} rightView={
                    <QuickButton callBack={()=>{
                        if(this.quickNRef){
                            this.quickNRef.showQuick();
                        }}}
                    />
                }></TitleBar>
                <SearchTouch
                    boxStyles={{ paddingTop: Display.w1(10) }}
                    searchStyles={{ width: Display.w1(343), height: Display.w1(32) }}
                    contentStyles={styles.centerView}
                    placeHolderText={placeHolderText}
                    onPress={this.routerSearchList}
                />
                <View style={{ flex: 1, marginTop: Display.w1(6) }}>
                    <TabMerchant />
                </View>
                <QuickNavigation
                    ref={(ref)=>{
                        this.quickNRef = ref;
                    }}
                    routerType={SwitchConstant.ORDER_PERSONAL}
                    navigation={this.props.navigation}/>
            </View>
        )
    }
    render() {
        return (
            <UserView view={this.renderView} isInnerView={true} />
        )
    }
    // router
    routerSearchList = () => {
        this.openView("SearchListInOrder")
    }
}
