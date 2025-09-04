"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    FlatList,
    Platform,
    Dimensions,
    ScrollView,
    RefreshControl,
    BackHandler} from 'react-native';

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import press from "../core/press";
import NavView from "../core/NavView";
import util from "../core/util";
import UserView from "../core/UserView";

import constant from "../core/constant";
import VideoCache from "../component/VideoCache";
import FitImage from "../FitImage";
import Divider from "../component/Divider";
import ImageCache from "../component/ImageCache";
import TitleBar from "../component/TitleBar";
import ArrowRight from "../component/ArrowRight";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import ButtonText from "../component/ButtonText";
import PlayVideoView from "../PlayVideoView";
import {createMaterialTopTabNavigator} from "react-navigation";
import MerchantsChannelSalesSource from "../channel/MerchantsChannelSalesSource";
import MerchantsChannelSourceEnd from "../channel/MerchantsChannelSourceEnd";
import IMMessageNoticeClassList from "./IMMessageNoticeClassList"
import Toast from "react-native-root-toast";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;


class IMMessageNoticeClass extends NavView {

    constructor(props) {
        super(props);

        var params = this.props.navigation.state.params;

        if (params && params.tag != null && params.tag != undefined){
            this.tag = params.tag;
        }

        this.state = {
            status:'content',
        }

    }

    componentDidMount() {
    }
    componentWillUnmount(){
    }

    btnNewDragon = () => {
        // if (this.state.pastDue) {
        //     this.setState({closePastDueTips:false});
        //     Toast.show('您的企业入驻时间已到期，暂时不能使用该功能', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        // }else{
        //     this.openView('MerchantActivityNew', {merchantData:this.state.merchantData})
        // }
        //{merchantData:this.state.merchantData}
    }

    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.screenH = height;
    }

    renderContentView = () => {
        var tabNameArr = ['IMMessageNoticeClassList','IMMessageNoticeClassList2','IMMessageNoticeClassList3','IMMessageNoticeClassList4'];
        var tabName = tabNameArr[this.tag];
        if (!tabName){
            tabName = 'IMMessageNoticeClassList';
        }

        let Tab = createMaterialTopTabNavigator(
            {
                IMMessageNoticeClassList: {
                    screen: IMMessageNoticeClassList,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {return (
                            tintColor !="#ffffff" ?
                                <View style={[styles.center,styles.middle]}>
                                    <TextView style={{fontSize:14, color:'#323232'}}>订单通知</TextView>
                                    <View style={{borderRadius:8,marginTop:3,height:3,width:20,backgroundColor:global_mainColor.mainColor}}></View>
                                </View>:
                                <View style={[styles.center,styles.middle]}>
                                    <TextView style={{fontSize:14, color:'#a0a0a0'}}>订单通知</TextView>
                                    <View style={{borderRadius:8,marginTop:3,height:3,width:20,backgroundColor:"#ffffff"}}></View>
                                </View>
                        )},
                    }
                },
                IMMessageNoticeClassList2: {
                    screen: IMMessageNoticeClassList,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {return (
                            tintColor !="#ffffff" ?
                                <View style={[styles.center,styles.middle]}>
                                    <TextView style={{fontSize:14, color:'#323232'}}>互动消息</TextView>
                                    <View style={{borderRadius:8,marginTop:3,height:3,width:20,backgroundColor:global_mainColor.mainColor}}></View>
                                </View>:
                                <View style={[styles.center,styles.middle]}>
                                    <TextView style={{fontSize:14, color:'#a0a0a0'}}>互动消息</TextView>
                                    <View style={{borderRadius:8,marginTop:3,height:3,width:20,backgroundColor:"#ffffff"}}></View>
                                </View>
                        )},
                    },
                },
                IMMessageNoticeClassList3: {
                    screen: IMMessageNoticeClassList,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {return (
                            tintColor !="#ffffff" ?
                                <View style={[styles.center,styles.middle]}>
                                    <TextView style={{fontSize:14, color:'#323232'}}>系统消息</TextView>
                                    <View style={{borderRadius:8,marginTop:3,height:3,width:20,backgroundColor:global_mainColor.mainColor}}></View>
                                </View>:
                                <View style={[styles.center,styles.middle]}>
                                    <TextView style={{fontSize:14, color:'#a0a0a0'}}>系统消息</TextView>
                                    <View style={{borderRadius:8,marginTop:3,height:3,width:20,backgroundColor:"#ffffff"}}></View>
                                </View>
                        )},
                    },
                },
                IMMessageNoticeClassList4: {
                    screen: IMMessageNoticeClassList,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {return (
                            tintColor !="#ffffff" ?
                                <View style={[styles.center,styles.middle]}>
                                    <TextView style={{fontSize:14, color:'#323232'}}>活动通知</TextView>
                                    <View style={{borderRadius:8,marginTop:3,height:3,width:20,backgroundColor:global_mainColor.mainColor}}></View>
                                </View>:
                                <View style={[styles.center,styles.middle]}>
                                    <TextView style={{fontSize:14, color:'#a0a0a0'}}>活动通知</TextView>
                                    <View style={{borderRadius:8,marginTop:3,height:3,width:20,backgroundColor:"#ffffff"}}></View>
                                </View>
                        )},
                    },
                },
            },
            {
                initialRouteName:tabName,
                tabBarPosition : 'top',
                animationEnabled : false,
                swipeEnabled : true,
                backBehavior: 'none',
                tabBarOptions : {
                    tintColor : '#ffffff',
                    activeTintColor : global_mainColor.mainColor,
                    activeBackgroundColor : '#DFDFDF',
                    inactiveTintColor : '#ffffff',
                    inactiveBackgroundColor : '#DFDFDF',
                    showIcon : false,
                    showLabel : true,
                    indicatorStyle : {height:0,width:20,backgroundColor:global_mainColor.mainColor},
                    style: {width:constant.WINDOW.width,backgroundColor: 'transparent'},
                    labelStyle:{padding:0, margin:0, fontSize:14},
                    tabStyle:{padding:0, margin:0, height:Display.w1(36)},
                    iconStyle:{width:56, height:56}
                },
            }
        );


        //{backgroundColor: this.state.merchantData ? global_mainColor.mainColor : "#bfbfbf", height:Display.w1(48)}]}
        //onPress={this.state.merchantData ? press.onPress(this.btnNewDragon) : null}
        return (
            <View onLayout={this._onLayout} style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={'消息'}/>
                <Tab/>
            </View>
        );
    }

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView view={this.renderView} />
        );
    }
}
export default IMMessageNoticeClass;
