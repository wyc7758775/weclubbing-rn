"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {TouchableOpacity, View, DeviceEventEmitter, Platform, Dimensions} from 'react-native';
import { createMaterialTopTabNavigator, } from 'react-navigation';

import PropTypes from 'prop-types';

import styles from "../core/styles";
import NavView from '../core/NavView';
import TitleBar from "../component/TitleBar";
import UserView from "../core/UserView"
import Display from "../core/Display";
import GroupApplicationForAgency from "./GroupApplicationForAgency";
import GroupAgentgoodsPage from "./GroupAgentgoodsPage";
import GroupSelfSellingGoods from "./GroupSelfSellingGoods";
import GroupGoodsAlreadyEndPage from "./GroupGoodsAlreadyEndPage";
import press from "../core/press";
import api from "../core/api";
import TextView from "../component/TextView";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//销售管理
class GroupGoodsManagement extends NavView {

    constructor(props) {
        super(props);
        this.state={
            merchant:true,
            status:1,
        }

        //控制只有一个更多按钮弹框
        this.refMap = {};
        this.refShowMore = null;

        this.jumpTabName = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.jumpTabName) {
            this.jumpTabName = this.props.navigation.state.params.jumpTabName;
        }
    }

    componentDidMount() {

    }

    tabBarOnPress = (props) => {
        if(Platform.OS === 'ios'){
            if(props.navigation.state.routeName == 'GroupSelfSellingGoods'){
                // DeviceEventEmitter.emit('GroupSelfSellingGoodsTabBarOnPress');
            }else if(props.navigation.state.routeName == 'GroupAgentgoodsPage'){
                DeviceEventEmitter.emit('GroupAgentgoodsPageTabBarOnPress');
            }else if(props.navigation.state.routeName == 'GroupApplicationForAgency'){
                // DeviceEventEmitter.emit('GroupApplicationForAgencyTabBarOnPress');
            }else if(props.navigation.state.routeName == 'GroupGoodsAlreadyEndPage'){
                DeviceEventEmitter.emit('GroupGoodsAlreadyEndPageTabBarOnPress');
            }
            props.navigation.navigate(props.navigation.state.routeName);
        }
        if(Platform.OS === 'android'){
            if(props.scene.index == 0){
                // DeviceEventEmitter.emit('GroupSelfSellingGoodsTabBarOnPress');
            }else if(props.scene.index == 1){
                DeviceEventEmitter.emit('GroupAgentgoodsPageTabBarOnPress');
            }else if(props.scene.index == 2){
                // DeviceEventEmitter.emit('GroupApplicationForAgencyTabBarOnPress');
            }else if (props.scene.index == 3) {
                DeviceEventEmitter.emit('GroupGoodsAlreadyEndPageTabBarOnPress');
            }
            props.jumpToIndex(props.scene.index);
        }
    }

    renderView=()=>{
        var tabName = 'GroupSelfSellingGoods';
        if (this.jumpTabName) {
            tabName = this.jumpTabName;
        }

        let TabMerchant = createMaterialTopTabNavigator(
            {
                GroupSelfSellingGoods: {
                    screen: GroupSelfSellingGoods,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {
                            return <MainTaskTabLabel tintColor={tintColor} message="" label='自卖商品' />
                        },
                        tabBarOnPress:this.tabBarOnPress,
                    }
                },
                GroupAgentgoodsPage: {
                    screen: GroupAgentgoodsPage,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel: ({tintColor}) => {
                            return <MainTaskTabLabel tintColor={tintColor} message="msgCenter_unread_agentSellPriceChangeCount" label='代理商品' />},
                        tabBarOnPress:this.tabBarOnPress,
                    }
                },
                GroupApplicationForAgency: {
                    screen: GroupApplicationForAgency,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {
                            return <MainTaskTabLabel tintColor={tintColor} message="" label='代理申请' />
                        },
                        tabBarOnPress:this.tabBarOnPress,
                    }
                },
                GroupGoodsAlreadyEndPage: {
                    screen: GroupGoodsAlreadyEndPage,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {
                            return <MainTaskTabLabel tintColor={tintColor} message="msgCenter_unread_sellEndCount" label='已结束' />
                        },
                        tabBarOnPress:this.tabBarOnPress,
                    }
                },
            },
            {
                initialRouteName:tabName,
                tabBarPosition : 'top',
                animationEnabled : false,
                swipeEnabled : true,
                backBehavior: 'none',
                tabBarOptions : {
                    allowFontScaling : false,   //IOS屏蔽系统字体大小设置
                    tintColor : '#ffffff',
                    activeTintColor : global_mainColor.mainColor,
                    activeBackgroundColor : '#a0a0a0',
                    inactiveTintColor : '#ffffff',
                    inactiveBackgroundColor : '#a0a0a0',
                    showIcon : false,
                    showLabel : true,
                    indicatorStyle : {height:0},
                    style: {backgroundColor: 'transparent',height:Display.w1(36), justifyContent: 'center',},
                    labelStyle:{padding:0, margin:0, fontSize:14},
                    tabStyle:{padding:0, margin:0, height:Display.w1(36)},
                },
            }
        );

        return (
            <View style={styles.container}>
                <TitleBar dividerHeight={0} leftView={this.getBackView()} titleView={"销售管理"} />
                <TabMerchant/>
            </View>
        );

    }
    render() {
        return (
            <UserView view={this.renderView} isInnerView={true}/>
        );
    }
}
export default GroupGoodsManagement;

class MainTaskTabLabel extends Component<{}> {

    constructor(props) {
        super(props);
        var count = 0;
        if (this.props.message && this.props.message.length > 0) {
            count = api.d[this.props.message];
        }
        this.state = {
            count:count,
        };
    }

    static defaultProps = {
        message:'',
        tintColor:null,
        label:null,
    };

    props : {
        message:PropTypes.string,
        tintColor:any,
        label:any,
    };

    listenerEvent = (e) => {
        try{
            this.setState({count:e});
        } catch(e){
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
        if (this.props.tintColor !="#ffffff") {
            isActive = true;
        }

        return (
            <View style={[styles.line, styles.middle, styles.center, {width:screenW/4, height:Display.w1(36)}]}>
                {
                    <View style={[styles.centerView, {width:'100%', height:'100%'}]}>
                        <View style={[styles.centerView, {padding:6}]}>
                            <TextView style={{fontSize:isActive ? 16 : 14, color: isActive ? global_mainColor.mainColor : "#202020"}}>{this.props.label}</TextView>
                            <View style={[styles.absolute, {bottom:0, height:Display.w1(2),width:Display.w1(16),backgroundColor:isActive ? global_mainColor.mainColor : "#ffffff",borderRadius:6}]}></View>
                            <View style={[{
                                width:6,
                                height:6,
                                top:0,
                                right:0,
                                position:'absolute',
                                borderRadius:3,
                                borderWidth:this.state.count > 0 ? 1 : 0,
                                borderColor:this.state.count > 0 ? '#FF0000' : '#fff000',
                                backgroundColor:this.state.count > 0 ? '#FF0000' : '#00000000',}]}/>
                        </View>
                    </View>
                }

            </View>
        );
    }
}