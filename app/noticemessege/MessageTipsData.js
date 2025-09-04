/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    TextInput,
    AppRegistry,
    Text,
    View,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    FlatList,
    Easing,
    Dimensions,
    RefreshControl
} from "react-native";
import * as Animatable from 'react-native-animatable';
import Toast from "react-native-root-toast";

import NavView from "../core/NavView";
import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import TextView from "../component/TextView";
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive";
import TitleBar from "../component/TitleBar";

class MessageTipsData extends NavView {
    constructor(props) {
        super(props);

        this.state = {
            msgTipsData:null,
        }
    }

    componentDidMount() {
        if (api.d.user) {
            api.messageUnReadCountTips(
                (status, resultCode, message, data)=>{
                    this.setState({msgTipsData:data});
                },
                (status, resultCode, message, data)=>{

                },
            );
        }
    }

    componentWillUnmount() {
    }

    render() {
        let arr = [];
        for (let i = 0; i < MessagePushServiceReceive.PersonalMsgTipsDataAnnotation.length; i++) {
            let item = MessagePushServiceReceive.PersonalMsgTipsDataAnnotation[i];
            let msgTipsDataItem = '';
            if (this.state.msgTipsData && this.state.msgTipsData[item.key] !== null && this.state.msgTipsData[item.key] !== undefined) {
                msgTipsDataItem = this.state.msgTipsData[item.key];
            }
            let annotationStr = '（' + item.name + '）';
            arr.push(<TextView key={''+arr.length} style={{fontSize:14, color:'#323232', marginLeft:Display.w1(12), marginTop:Display.w1(12)}}>{annotationStr}</TextView>)
            arr.push(<TextView key={''+arr.length} style={{fontSize:14, color:'#323232', marginLeft:Display.w1(12), marginTop:Display.w1(4)}}>{item.key + ':' + api.d.personalMsgTipsData[item.key]}</TextView>)
            arr.push(<TextView key={''+arr.length} style={{fontSize:14, color:'#323232', marginLeft:Display.w1(12), marginTop:Display.w1(4)}}>{'apiData:' + msgTipsDataItem}</TextView>)
        }

        arr.push(<TextView key={''+arr.length} style={{fontSize:14, color:'#323232', marginLeft:Display.w1(12), marginTop:Display.w1(12)}}>{'（IM聊天消息总未读）allMessageCount:' + api.d.allMessageCount}</TextView>)
        arr.push(<TextView key={''+arr.length} style={{fontSize:14, color:'#323232', marginLeft:Display.w1(12), marginTop:Display.w1(12)}}>{'（商家后台管理-商品管理红点）msgCenter_eventMgrAllCount:' + api.d.msgCenter_eventMgrAllCount}</TextView>)
        arr.push(<TextView key={''+arr.length} style={{fontSize:14, color:'#323232', marginLeft:Display.w1(12), marginTop:Display.w1(12)}}>{'（商家后台管理-货源管理红点）msgCenter_productMgrAllCount:' + api.d.msgCenter_productMgrAllCount}</TextView>)
        arr.push(<TextView key={''+arr.length} style={{fontSize:14, color:'#323232', marginLeft:Display.w1(12), marginTop:Display.w1(12)}}>{'（商家后台管理-订单管理红点）msgCenter_orderBusinessAllCount:' + api.d.msgCenter_orderBusinessAllCount}</TextView>)
        arr.push(<TextView key={''+arr.length} style={{fontSize:14, color:'#323232', marginLeft:Display.w1(12), marginTop:Display.w1(12)}}>{'（工作台-订单管理红点）msgCenter_orderUserAllCount:' + api.d.msgCenter_orderUserAllCount}</TextView>)
        arr.push(<TextView key={''+arr.length} style={{fontSize:14, color:'#323232', marginLeft:Display.w1(12), marginTop:Display.w1(12)}}>{'（名片tab页红点）msgCenter_clerkAllCount:' + api.d.msgCenter_clerkAllCount}</TextView>)
        arr.push(<TextView key={''+arr.length} style={{fontSize:14, color:'#323232', marginLeft:Display.w1(12), marginTop:Display.w1(12)}}>{'（APP消息tab页未读）msgCenter_allMsgCount:' + api.d.msgCenter_allMsgCount}</TextView>)
        arr.push(<TextView key={''+arr.length} style={{fontSize:14, color:'#323232', marginLeft:Display.w1(12), marginTop:Display.w1(12)}}>{'（APP工作台tab页红点）msgCenter_unread_bMainMineTab:' + api.d.msgCenter_unread_bMainMineTab}</TextView>)
        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView="红点数据"/>
                <ScrollView style={[styles.flex]}>
                    {arr}
                    <View style={{height: Display.w1(16)}}/>
                </ScrollView>
            </View>
        );
    }
}

export default MessageTipsData;

