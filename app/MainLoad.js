"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';

import { default as Sound } from 'react-native-sound';

import {
    Image,
    View,
    Platform,
    DeviceEventEmitter,
    TouchableOpacity,
    Alert,
    AlertIOS,
    AppState,
    StatusBar
} from 'react-native';
import {NativeModules, NativeEventEmitter} from 'react-native';
import SplashScreen from 'react-native-splash-screen';
import {IndicatorViewPager, PagerDotIndicator} from 'rn-viewpager';

import Client from "./client/Client";

import StatusBarAndroid from "./component/StatusBarAndroid";
import Display from "./core/Display";
import api from './core/api';
import press from "./core/press";
import constant from './core/constant';

//引入界面
import AppUtils from './AppUtils';
import Refresh from "./Refresh";
import Push from "./Push";

import styles from "./core/styles";
import MainLoading from "./MainLoading";
import WalletSettlementWaitingBill from "./wallet/WalletSettlementWaitingBill";
import * as OpenNativeModule from "./OpenNativeModule";
import MerchantsChannelPendingNotice from "./channel/MerchantsChannelPendingNotice";
import GroupGoodsManagement from "./pages/goodsManage/GroupGoodsManagement";
import MessagePushServiceReceive from "./noticemessege/MessagePushServiceReceive";
import MainIMMessageMgr from "./noticemessege/MainIMMessageMgr";
import GroupGoodsDetail from "./group/GroupGoodsDetail";
import PageAgentGoods from './pages/goodsManage/agent/pageAgentGoods'
import LivePushRoomView from "./liveplay/LivePushRoomView";
import CustomerOrderDetail from "./order/CustomerOrderDetail";
import MerchantOrderDetail from "./order/MerchantOrderDetail";
import * as stroeUitl from "./message/util/storeUtil";
import imUtil from "./message/util/imUtil";
import util from "./core/util";
import DeviceInfo from "react-native-device-info";

const MessageModules = NativeModules.CalendarManager;

const { HZPushManager } = NativeModules;
const calendarManagerEmitter = new NativeEventEmitter(HZPushManager);

class MainLoad extends Component<{}> {

    constructor(props) {
        super(props);
        this.JumpPageParam = null;
        this.reload = 0;
        this.state = {
            showGuide:false,
            showContent:true,
            wHeight:constant.WINDOW.height,
        };
        this.networkStatus = 0;
        this.soundCount = 0; //播放声音的次数
        this.dataMap = {};
        this.sending = false;
        Sound.setCategory('Playback') // 在静音模式下启用播放';
        api.load('uniqueId',this.getUniqueId)

        //订单批次号map 同一批次的订单推送只做一次处理
        this.orderPatchMap = {};

        this.checkUpdate();
    }

    //涉及到获取设备信息延后处理
    checkUpdate =(e)=>{
        api.load("version",this.loadInitLocal);
    }

    getUniqueId=(error)=>{
        if(error || !api.d.uniqueId){
            const uniqueId  = util.random(16);
            api.d.uniqueId = uniqueId;
            api.save('uniqueId',uniqueId);
        }

    }
    resetAccount = () => {
        try{
            let user = api.d.user;
            if(user){
                let account = user.id;
                Push.bindAccount(account);
            } else {
                Push.unbindAccount();
            }
        } catch (e){
        }
    };

    pageJumpWxMinEvent = (e) => {
        try{
            var msg = JSON.parse(e.messageExt);
            var type = msg.appUrl;
            var id = msg.id;
            var userId = msg.userId;
            var inviteCode = msg.code;
            //Toast.show("type = "+msg.appUrl+" id = "+msg.id+" userId = "+msg.userId, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            if (api.d.waitForLoading){
                this.JumpPageParam = {
                    type:type,
                    id:id,
                    userId:userId,
                    inviteCode:inviteCode,
                };
            }else{
                this.JumpSharePage(type, id, userId, inviteCode);
            }

        } catch(e){
        }
    };

    pageJumpEventIOS = (e) => {
        try{
            var msg = JSON.parse(e);
            var type = msg.appUrl;
            var id = msg.id;
            var userId = msg.userId;
            var inviteCode = msg.code;
            //Toast.show("type = "+msg.appUrl+" id = "+msg.id, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            if (api.d.waitForLoading){
                this.JumpPageParam = {
                    type:type,
                    id:id,
                    userId:userId,
                    inviteCode:inviteCode,
                };
            }else{
                this.JumpSharePage(type, id, userId, inviteCode);
            }
        } catch(e){
        }
    };

    pageCellClickOpen = (e) => {
        DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MineAddress",options:{orderCode:'7777'}});
    }

    pageJumpEvent = (e) => {
        try{
            var msg = e.shareCode;
            api.dealShareCode(msg, this.dealShareCodeSucc, this.dealShareCodeFail);
        } catch(e){
        }
    };

    JumpSharePage = (pageName, id, userId, inviteCode) => {
        DeviceEventEmitter.emit('SharePageJump', {pageName:pageName, id:id, userId:userId, code:inviteCode});
    }

    dealShareCodeSucc = (status, resultCode, message, data) => {
        if (data){
            if (api.d.waitForLoading){
                this.JumpPageParam = {
                    type:data.type,
                    id:data.id,
                    userId:data.userId,
                    inviteCode:data.inviteCode,
                };
            }else{
                this.JumpSharePage(data.type, data.id, data.userId, data.inviteCode);
            }
        }
    };

    dealShareCodeFail = (status, resultCode, message, data) => {
        console.log("解析分享码失败:"+message+"   resultCode："+resultCode);
    };

    componentDidMount() {
        // this.timer = setTimeout(() => {this.btnDel('嚯嚯');},
        //     20000
        // );

        this.taskl = DeviceEventEmitter.addListener('taskRefresh', this.taskEvent);
        this.biddingTaskl = DeviceEventEmitter.addListener('biddingTask',this.taskEvent);
        this.demandTaskl = DeviceEventEmitter.addListener('demandTask',this.taskEvent);
        this.tableTaskl = DeviceEventEmitter.addListener('tableTask',this.taskEvent);
        this.supplyTaskl = DeviceEventEmitter.addListener('supplyTask',this.taskEvent);

        this.type_recharge = DeviceEventEmitter.addListener('type_rechargeOpen', this.payChangeEvent);
        this.type_pay = DeviceEventEmitter.addListener('type_payOpen', this.payChangeEvent);
        this.type_refund = DeviceEventEmitter.addListener('type_refundOpen', this.payChangeEvent);
        this.type_withdraw = DeviceEventEmitter.addListener('type_withdrawOpen', this.payChangeEvent);
        this.type_income = DeviceEventEmitter.addListener('type_incomeOpen', this.payChangeEvent);

        this.messagel = DeviceEventEmitter.addListener('messageRefresh', this.msgEvent);
        this.userl = DeviceEventEmitter.addListener('user', this.userEvent);
        this.PageJump = DeviceEventEmitter.addListener('PageJump', this.pageJumpEvent);
        this.PageJumpWxMin = DeviceEventEmitter.addListener('PageJumpWxMin', this.pageJumpWxMinEvent);

        this.PageJumpXGWxMinIOS = calendarManagerEmitter.addListener('XGPushNoteRN',this.pageJumpEventIOS);
        this.pageCellClick = calendarManagerEmitter.addListener('XGPushNoteRN2',this.pageCellClickOpen);

        this.loginSucc = DeviceEventEmitter.addListener('onLoginSuccess', this.loginSuccEvent);

        //企业管理

        this.merchantCheckInl = DeviceEventEmitter.addListener('merchantCheckIn', this.merchantCheckInStatus);
        this.merchantDisagreeL = DeviceEventEmitter.addListener('merchantDisagree', this.merchantCheckInStatus);
        this.promoterIncome = DeviceEventEmitter.addListener('promoterIncomeOpen', this.promoterIncomeOpen);
        this.promoterAgree = DeviceEventEmitter.addListener('promoterAgreeOpen', this.promoterAgreeOpen);
        //推广员消息
        this.partnerTips = DeviceEventEmitter.addListener('promoterTipsOpen', this.partnerAgreeOpen);

        this.clerkApplyOpen = DeviceEventEmitter.addListener('clerkApplyOpen', this.clerkApplyOpenEvent);
        this.clerkApplyAgreeOpen = DeviceEventEmitter.addListener('clerkApplyAgreeOpen', this.clerkApplyAgreeOpenEvent);
        this.clerkApplyDisagreeOpen = DeviceEventEmitter.addListener('clerkApplyDisagreeOpen', this.clerkApplyDisagreeOpenEvent);
        this.receiveMessage = calendarManagerEmitter.addListener('receiveMessage',this.receiveMessageContent);
        this.merchantUpgrade = DeviceEventEmitter.addListener('merchantUpgrade', ()=>{api.profile()});
        this.pastDuePay = DeviceEventEmitter.addListener('pastDuePay', ()=>{api.profile()});
        this.newProductAgentOpen = DeviceEventEmitter.addListener('newProductAgentOpen', this.newProductAgentEventOpen);
        this.productAgentAcceptedOpen = DeviceEventEmitter.addListener('productAgentAcceptedOpen', this.productAgentAcceptedEventOpen);
        this.newEventOpen = DeviceEventEmitter.addListener('newEventOpen', this.eventTypeEventOpen);
        this.updateEventPriceOpen = DeviceEventEmitter.addListener('updateEventPriceOpen', this.eventTypeEventOpen);

        this.orderNotificationOpen = DeviceEventEmitter.addListener('orderNotificationOpen', this.orderStatusEventOpen);
        this.orderNotification = DeviceEventEmitter.addListener('orderNotification', this.orderEvent);
        this.goodsManageNotificationOpen = DeviceEventEmitter.addListener('goodsManageNotificationOpen', this.goodsManageOpen)
        // 监听环信连接状态
        this.NetworkMonitoring = calendarManagerEmitter.addListener('NetworkMonitoring',this.NetworkMonitoringListening);
        //群申请监听
        this.joinGroupRequestPost = calendarManagerEmitter.addListener('joinGroupRequestPost',this.joinGroupRequestDidReceive);

        this.newProductOpenListener = DeviceEventEmitter.addListener('newProductOpen', this.ProductEventOpen);
        this.updateProductInfoOpenListener = DeviceEventEmitter.addListener('updateProductInfoOpen', this.ProductEventOpen);
        this.updateProductPriceOpenListener = DeviceEventEmitter.addListener('updateProductPriceOpen', this.ProductEventOpen);
        this.closeProductOpenListener = DeviceEventEmitter.addListener('closeProductOpen', this.ProductEventOpen);
        this.selfToAgentProductOpenListener = DeviceEventEmitter.addListener('selfToAgentProductOpen', this.ProductEventOpen);

        this.videoAgreeOpenListener = DeviceEventEmitter.addListener('videoAgreeOpen', this.videoAgreeOpen);
        this.videoDisAgreeOpenListener = DeviceEventEmitter.addListener('videoDisAgreeOpen', this.videoDisAgreeOpen);

        this.timer = setInterval(this.timeCounter,3000);

        //更新检查
        //this.checkUpdateListener = DeviceEventEmitter.addListener('checkUpdate', this.checkUpdate);


        AppState.addEventListener('change', this._handleAppStateChange);

        this.checkVersion = false;
        //提前显示主页
        try{
            //SplashScreen.hide();
            AppUtils.checkVersion(constant.VERSION, constant.DOWNLOAD, false);
            //记录一下时间
            api.save('checkVersionTime',new Date().getTime())
        } catch (e){
        }
    }

    componentWillUnmount() {
        if (this.Sound) {
            this.Sound.stop();
            this.Sound.release();
        }
        MessagePushServiceReceive.messagePushListenerRelease();
        AppState.removeEventListener('change', this._handleAppStateChange);
        try {
            this.NetworkMonitoring.remove();

            this.timer && clearTimeout(this.timer);
            this.interval && clearInterval(this.interval);

            this.userl.remove();
            this.biddingTaskl.remove();
            this.demandTaskl.remove();
            this.tableTaskl.remove();
            this.supplyTaskl.remove();
            this.receiveMessage.remove();
            this.pageCellClick.remove();
            //this.checkUpdateListener.remove();

            this.type_recharge.remove();
            this.type_pay.remove();
            this.type_refund.remove();
            this.type_withdraw.remove();
            this.type_income.remove();

            this.taskl.remove();
            this.messagel.remove();
            this.PageJump.remove();
            this.PageJumpWxMin.remove();
            this.PageJumpXGWxMinIOS.remove();
            this.loginSucc.remove();
            this.merchantDisagreeL.remove();
            this.merchantCheckInl.remove();
            this.promoterAgree.remove();
            //this.partnerAgree.remove();
            this.promoterIncome.remove();

            this.clerkApplyOpen.remove();
            this.clerkApplyAgreeOpen.remove();
            this.clerkApplyDisagreeOpen.remove();
            this.partnerTips.remove();
            this.merchantUpgrade.remove();
            this.pastDuePay.remove();
            if(this.timer){
                clearInterval(this.timer);
            }

            this.newProductOpenListener.remove();
            this.updateProductInfoOpenListener.remove();
            this.updateProductPriceOpenListener.remove();
            this.closeProductOpenListener.remove();
            this.selfToAgentProductOpenListener.remove();
            this.newProductAgentOpen.remove();
            this.productAgentAcceptedOpen.remove();
            this.newEventOpen.remove();
            this.updateEventPriceOpen.remove();

            this.orderNotificationOpen.remove();
            this.videoAgreeOpenListener.remove();
            this.videoDisAgreeOpenListener.remove();
            this.orderNotification.remove();
            this.messageTimer && clearTimeout(this.messageTimer);

            this.goodsManageNotificationOpen.remove();
        } catch (e) {
            console.log('这里有remove的错误')
        }

    }

    //主要解决部分安卓手机状态栏消失问题
    _handleAppStateChange=(e)=>{
        if(AppState.currentState == "active"){
            if(Platform.OS === 'android'){
                //初始化颜色
                StatusBar.setHidden(false);
                if(this.checkVersion){
                    try{
                        api.load('checkVersionTime',(error,data)=>{
                            if(!error){
                                if(data){
                                    if(new Date().getTime() - parseInt(data) > 1000*60*5){
                                        api.save(
                                            'checkVersionTime',new Date().getTime(),(error)=>{
                                                if(!error){
                                                    //提前显示主页
                                                    AppUtils.checkVersion(constant.VERSION, constant.DOWNLOAD, false);
                                                }
                                            }
                                        )
                                    }
                                }else{
                                    api.save(
                                        'checkVersionTime',new Date().getTime(),(error)=>{
                                            if(!error){
                                                //提前显示主页
                                                AppUtils.checkVersion(constant.VERSION, constant.DOWNLOAD, false);
                                            }
                                        }
                                    )
                                }
                            }
                        })
                    }catch (e) {
                    }
                }
                this.checkVersion = true;
            }
        }
    }

    // 接收消息通知
    receiveMessageContent =(e)=> {
        this.messageTimer && clearTimeout(this.messageTimer);
        this.messageTimer = setTimeout(()=>{
            this.messageModules();
            this.messageTimer && clearTimeout(this.messageTimer);
        },1500);

        //测试接收消息
        stroeUitl.messageAccept(e);
    }

    messageModules =()=> {
        if(Platform.OS === "ios"){
            MessageModules.getAllConversations()
                .then(events =>{
                    this.messageReceiveRefresh(events);
                })
                .catch(error=>{});
        }else{
            OpenNativeModule.imGetAllConversations(events =>{
                this.messageReceiveRefresh(events);
            },error=>{
            });
        }
    }

    // 处理消息
    messageReceiveRefresh = (events) =>{
        MainIMMessageMgr.setIMMessageCount(0);
        let dguserIdArr = [];
        let unReadText = {};
        if (events && events.length > 0) {
            let dataSource = events;
            let unreadCount = 0;
            for (let i = 0; i < dataSource.length; i++)  {
                let data = dataSource[i];
                let count = parseInt(data.count);
                unreadCount += count;

                if(count){
                    //请求一些推送信息
                    if(!api.d.sessionId || api.d.sessionId != data.userId){
                        let parameter = {};
                        parameter.id = data.userId;
                        if (data.type == 0){
                            parameter.type = 0;
                        } else if (data.type == 1){
                            parameter.type = 1;
                        }
                        dguserIdArr.push(parameter);
                        if(data.userId){
                            unReadText[data.userId] = data;
                        }
                    }
                }

            }

            MainIMMessageMgr.setIMMessageCount(unreadCount);
            try {
                if (dguserIdArr && dguserIdArr.length > 0){
                    let jsonStr = JSON.stringify(dguserIdArr);
                    api.HuanXinImMsgChatlist(jsonStr, (status, resultCode, message, data)=>{
                        if(data){
                            let arrText = [];
                            for(let i = 0;i<data.length;i++){
                                let item = data[i];
                                if(item && unReadText){
                                    if(item.groupId && unReadText[item.groupId]){
                                        unReadText[item.groupId].groupId = item.groupId;
                                        unReadText[item.groupId].name = item.name;
                                        unReadText[item.groupId].headimg = item.headimg;
                                        //DeviceEventEmitter.emit('IMPushEvent',unReadText[item.groupId]);
                                        arrText.push(unReadText[item.groupId])
                                    }else if(item.userId && unReadText[item.userId]){
                                        if(item.merchantName){
                                            unReadText[item.userId].name = item.merchantName;
                                        }else{
                                            unReadText[item.userId].name = item.nickname;
                                        }
                                        unReadText[item.userId].merchantName = item.merchantName;
                                        unReadText[item.userId].nickname = item.nickname;
                                        unReadText[item.userId].headimg = item.headimg;
                                        //DeviceEventEmitter.emit('IMPushEvent',unReadText[item.userId]);
                                        arrText.push(unReadText[item.userId])
                                    }
                                }
                            }

                            if(arrText && arrText.length>0){
                                //全部一起发送
                                DeviceEventEmitter.emit('IMPushEvent',arrText);
                            }
                        }
                    }, ()=>{
                    });
                }
            }catch (e) {

            }
        }else {
            MainIMMessageMgr.setIMMessageCount(0);
        }
    }

    // 环信网络监听状态
    NetworkMonitoringListening  = (data) => {
        if (data) {
            let networkStatus = parseInt(data);
            if (networkStatus != 0) {
                this.networkStatus = 1;
            }
        }
    }

    joinGroupRequestDidReceive = (data) => {
        if (data){
            let obj = JSON.parse(data.json);
            let parameter = {};
            parameter.groupId = obj.groupId;
            parameter.userId = obj.userId;
            parameter.content = data.json;
            let json = JSON.stringify(parameter);

            if (api.d.user && api.d.user.id) {
                if(this.sending == false){
                    this.sending = true;
                    api.HuanXinImGroupApply(json,(status, resultCode, message, data) => {
                        this.sending = false;
                        DeviceEventEmitter.emit('HuanXinImGroupApplyPost',obj.groupId);
                        //this.dataMap[parameter.userId] = null;
                    }, () => {
                        this.sending = false;
                    })
                }else{
                    //this.dataMap[parameter.userId] = json;
                    this.doMessageItemListenings(json,obj.groupId);
                }

            }
        }
    }

    sleep= (n) => {
        let start = (new Date()).getTime();
        while ((new Date()).getTime() - start < n) {
            continue;
        }
    }

    doMessageItemListenings = (json,groupId) => {
        let count = 0;
        while(true){
            if(this.sending == false){
                this.sending = true;
                api.HuanXinImGroupApply(json,(status, resultCode, message, data) => {
                    this.sending = false;
                    DeviceEventEmitter.emit('HuanXinImGroupApplyPost',groupId);
                }, () => {
                    this.sending = false;
                })
                break;
            }else{
                this.sleep(20);
                count = count + 20;
            }
            if(count > 800){
                this.sending = false;
                return;
            }
        }

    }

    ProductEventOpen = (e) => {
        if (e && e.code) {
            DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"GroupGoodsDetail", options:{productCode:e.code}});
        }
    }

    videoAgreeOpen = (e) => {
        DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"ShortVideoManager", options:{defIndex:0}});
    }

    videoDisAgreeOpen = (e) => {
        if (e && e.id) {
            DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"ShortVideoEdit", options:{id:e.id}});
        }
    }

    personalInfo =(e)=> {
        if(api.d.user){
            api.profile();
        }
    }

    merchantCheckInStatus =(e)=> {
        if(api.d.user){
            api.profile();
        }
    }

    //商家续费成功，调整主页
    promoterIncomeOpen =(e)=> {
        if(api.d.user){
            if(e){
                DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"WalletSettlementWaitingBill"});
            }
        }

    }

    //推广员审核通过跳转MinePromoter
    promoterAgreeOpen =(e)=> {
        if(api.d.user){
            if(e){
                DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MinePromoter",options:{orderCode:e.code}});
                api.profile();
            }
        }

    }

    //合伙人审核通过跳转
    partnerAgreeOpen =(e)=>{
        if(api.d.user){
            if(e){
                DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MinePromoter"});
                api.profile();
            }
        }
    }

    clerkApplyOpenEvent =(e)=> {
        if(api.d.user){
            if(e){
                DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantsChannelPendingNotice", options:{jumpTabName:'MerchantsChannelPendingNoticeClerkApplyList'}});
            }
        }
    }
    clerkApplyAgreeOpenEvent =(e)=> {
        // if(api.d.user){
        //     if(e){
        //         DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantClerk"});
        //     }
        // }
    }
    clerkApplyDisagreeOpenEvent =(e)=> {
        // if(api.d.user){
        //     if(e){
        //         DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantClerkMineCompany"});
        //     }
        // }
    }

    //到店服务订单通知提示框
    btnDel = (e) =>{
        if (Platform.OS === 'ios'){
            AlertIOS.alert('温馨提示', '您有新的订单状态', [
                {
                    text: '取消',
                },
                {
                    text: '前往查看',
                    onPress:function() {
                        if(api.d.user){
                            if(e){
                                if(e.role == "store"){
                                    if(e.orderCode){
                                        DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantOrderDetail",options:{orderCode:e.orderCode}});
                                    }
                                }else{
                                    if(e.orderCode){
                                        DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"CustomerOrderDetail",options:{orderCode:e.orderCode}});
                                    }
                                }
                            }
                        }

                    }
                },
            ])
        }else{
            Alert.alert('温馨提示','您有新的订单状态',
                [
                    {
                        text:"取消",
                    },
                    {
                        text:"前往查看",
                        onPress:function() {
                            if(api.d.user){
                                if(e){
                                    if(e.role == "store"){
                                        if(e.orderCode){
                                            DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantOrderDetail",options:{orderCode:e.orderCode}});
                                        }
                                    }else{
                                        if(e.orderCode){
                                            DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"CustomerOrderDetail",options:{orderCode:e.orderCode}});
                                        }
                                    }
                                }
                            }

                        }
                    },
                ]
            );
        }
    }

    timeCounter =()=>{
        if(api.d.user){
            var now =(new Date()).getTime();
            for(var orderCode in api.d.merchantOrderNotice){
                if(api.d.merchantOrderNotice[orderCode] && api.d.merchantOrderNotice[orderCode].time){
                    if(now - api.d.merchantOrderNotice[orderCode].time>0){
                        let obj = api.d.merchantOrderNotice[orderCode].e;
                        // var notPlay = this.IsNotScenesOrderEffect();
                        // if (!notPlay) {
                        //     this.btnDel(obj);
                        // }
                        //this.btnDel(obj);
                        delete api.d.merchantOrderNotice[orderCode];
                        api.save("merchantOrderNotice",api.d.merchantOrderNotice,()=>{});
                        break;
                    }
                }
            }
        }
    }

    orderEvent =(e)=> {
        if(e && e.orderCode){
            //判断是否是同一批次推送 同一批次只做一次处理
            if (e._patch) {
                if (!this.orderPatchMap[e._patch]) {
                    this.orderPatchMap[e._patch] = 1;
                }else {
                    return;
                }
            }

            var arr = api.d.merchantOrderNotice;
            var obj = {};
            obj.e = e;
            var now =(new Date()).getTime();
            obj.time = now + 3000;
            arr[e.orderCode] = obj;
            api.d.merchantOrderNotice = arr;
            api.save("merchantOrderNotice",arr,()=>{});
            DeviceEventEmitter.emit("taskMerchantManage");

            if (e.operation == 'pay' && e.role == "store") {
                var notPlay = this.IsNotScenesOrderEffect();
                if (!notPlay) {
                    if (this.soundCount == 0) {
                        //this.playSound();
                    }
                    this.soundCount += 1;
                }else {
                    this.soundCount = 0;
                }
            }
        }
    }

    //在某些页面是否开启订单提醒
    IsNotScenesOrderEffect = () => {
        var notPlay = false;
        var scenes = api.d.scenes;
        //用户端直播间关闭订单音效，则不播放声音
        if(scenes && scenes.length>0){
            if(scenes[scenes.length-1].route.routeName == "LivePushRoomView"){
                if (api.d.LivePushRoomSoundSettingList && api.d.LivePushRoomSoundSettingList.length) {
                    for (var i = 0; i < api.d.LivePushRoomSoundSettingList.length; i++) {
                        var item = api.d.LivePushRoomSoundSettingList[i];
                        if ('订单音效' === item.name && item.value == 0) {
                            notPlay = true;
                            break;
                        }
                    }
                }
            }
        }

        return notPlay;
    }

    playSound = () => {
        if (this.Sound) {
            this.Sound.stop();
            this.Sound.release();
        }

        let musciPath = require('./img/huanxinIM/zsPromptOrder.mp3');
        this.Sound = new Sound(musciPath,  (error) => {
            this.Sound.play((success) => {
                this.Sound.release();
                this.Sound = null;
                this.soundCount -= 1;
                if (this.soundCount > 0) {
                    this.playSound();
                }else {
                    this.soundCount = 0;
                }
            })
        })
    }

    payChangeEvent =(e)=> {
        if(api.d.user){
            DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"WalletSettlementWaitingBill"});
        }
    }

    loginSuccEvent = (e) => {
        this.resetAccount();
    };

    userEvent = (e) => {
        //this.resetAccount();
        let user = api.d.user;
        if(user){
            api.personalWalletBalance();
            api.personalTagList();
            Refresh.task();
        } else {
            api.messageCheck();
        }
    };


    msgEvent = (e) => {
        Refresh.message();
    };

    taskEvent = (e) => {
        Refresh.task();
    };

    newProductAgentEventOpen = (e) => {
        if (e) {
            if (e.role == 'store') {
                DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantsChannelPendingNotice", options:{jumpTabName:'MerchantsChannelApplicationAgency'}});
            }else if (e.role == 'agent') {
                DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"GroupGoodsManagement", options:{jumpTabName:'PageAgentGoods'}});
            }
        }
    };

    productAgentAcceptedEventOpen = (e) => {
        if (api.d.user && e && e.storeCode == api.d.user.merchantCode) {
            DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantsChannelCooperator", options:{jumpTabIndex:1}});
        }else {
            DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantsChannelCooperator", options:{jumpTabIndex:0}});

            //DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"GroupGoodsManagement", options:{jumpTabName:'PageAgentGoods'}});
        }
    };

    eventTypeEventOpen = (e) => {
        if (e && e.code && e.typeCode) {
            DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantProduct", options:{eventCode:e.code, typeCode:e.typeCode}});
        }
    };

    orderStatusEventOpen = (e) => {
        if(e && e.orderCode && e.role == "store"){
            DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantOrderDetail",options:{orderCode:e.orderCode}});
        }else if (e && e.orderCode && e.role == "customer") {
            DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"CustomerOrderDetail",options:{orderCode:e.orderCode}});
        }
    };

    goodsManageOpen =  (e) => {
        if (e.value) {
            if (e.value === '1') {
                DeviceEventEmitter.emit('NavView', {func:'navigateAuto', name:"GroupGoodsManagement"})
            } else {
                DeviceEventEmitter.emit('NavView', {func:'navigateAuto', name:"PageAgentGoods", options: { showTitle: true }})
            }

        }

    }

    loadInitLocal = () => {
        var version = DeviceInfo.getVersion();
        if(api.d.version){
            if(version != api.d.version && !__DEV__ && this.props.showGuide){
                this.setState({showGuide:true, showContent:false});
            }
        }else{
            this.setState({showGuide:true, showContent:false});
        }

    };

    loadInit = () => {
        //this.setState({showGuide:true, showContent:false});
    };

    loadFinish = () => {
        if(this.props.finish){
            this.props.finish();
        }
        if (this.JumpPageParam){
            this.JumpSharePage(this.JumpPageParam.type, this.JumpPageParam.id, this.JumpPageParam.userId, this.JumpPageParam.inviteCode);
            this.JumpPageParam = null;
        }

        let rsa = api.d.rsa;
        if(rsa != null){
            api.initRsa(rsa.modulus, rsa.exponent);
        }
        let user = api.d.user;
        if(!api.d.balance){
            api.d.balance = 0;
        }
        if(user != null){
            api.profile();
            api.personalWalletBalance();
            api.personalTagList();
            api.personalTagUnselectedTree();
            api.personalTagTree();
            this.resetAccount();
        }
        api.cityList();

        if (user) {
            this.receiveMessageContent();
            util.addressProvinceCityArea();
            api.personalWalletCutRatio();

        }
        MessagePushServiceReceive.messagePushListenerInit();

        // Refresh.message();
        // Refresh.task();
        try{
            SplashScreen.hide();
            //AppUtils.checkVersion(constant.VERSION, constant.DOWNLOAD, false);
        } catch (e){
        }
        DeviceEventEmitter.emit('MainLoadFinish',null);
        this.loadTimer();
    };

    loadTimeStep = () =>{
        this.reload = (this.reload + 1) % 3600;
        if(this.reload % 60 == 0){
            if(__DEV__ || Client.client == 'ios.enterprise') {
                Refresh.message();
                Refresh.task();
                DeviceEventEmitter.emit('MainLoadFinish',null);
            }
            //Refresh.location();去掉一直在刷定位
        }
        if(this.reload % 5 == 0){
            if(__DEV__) {
                DeviceEventEmitter.emit('biddingBidListReload',null);
            }
        }
        if(this.reload == 0){
            DeviceEventEmitter.emit('advertReload',null);
            DeviceEventEmitter.emit('hotReload',null);
            DeviceEventEmitter.emit('biddingReload',null);
            DeviceEventEmitter.emit('tableTaskReload',null);
        }
    };

    loadTimer = () => {
        this.interval = setInterval(this.loadTimeStep, 1000);
    };

    static defaultProps = {
        renderContentView:null,
        showGuide:true,
        finish:null,
    }

    props: {
        renderContentView: PropTypes.func,
        showGuide:PropTypes.bool,
        finish:PropTypes.func,
    };

    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        if(Platform.OS == "android"){
            if(height != this.state.wHeight){
                this.setState({wHeight:height});
                constant.WHEIGHT = height;
            }
        }
    }

    toMain = (strType) =>{
        if (strType == 'skip') {
            //操作埋点
            //AnalyticsUtil.eventCount('guide_skip');
        }else if (strType == 'experience') {
            //操作埋点
            //AnalyticsUtil.eventCount('guide_experience');
        }
        var version = DeviceInfo.getVersion();
        api.save("version",version);
        this.setState({showGuide:false, showContent:true});
    }

    renderContentView =()=>{

        let showGuide = this.state.showGuide;
        let showGuideView = null;
        let showContent = this.state.showContent;
        let showContentView = null;
        var wHeight = this.state.wHeight;

        if(showGuide){
            let ads = [
                <View key={"dd" + 1} style={[styles.centerView,{width:constant.WINDOW.width,height:wHeight}]}>
                    <Image source={require("./img/loading/img_step_one.png")} style={[{resizeMode:'contain',width:Display.w1(375),height:'100%'}]}/>
                </View>,
                <View key={"dd" + 2} style={[styles.centerView,{width:constant.WINDOW.width,height:wHeight}]}>
                    <Image source={require("./img/loading/img_step_two.png")} style={[{resizeMode:'contain',width:Display.w1(375),height:'100%'}]}/>
                </View>,
                <View key={"dd" + 3} style={[styles.centerView,{width:constant.WINDOW.width,height:wHeight}]}>
                    <Image source={require("./img/loading/img_step_three.png")} style={[{resizeMode:'contain',width:Display.w1(375),height:'100%'}]}/>
                </View>,
                <View  key={"dd" + 4} style={[styles.centerView,{width:constant.WINDOW.width,height:wHeight}]}>
                    <Image source={require("./img/loading/img_step_four.png")} style={[{resizeMode:'contain',width:Display.w1(375),height:'100%'}]}/>
                    <TouchableOpacity style={[styles.absolute,{bottom:Display.w1(100)}]} activeOpacity={0.8} onPress={press.onPress(this.toMain, 'experience')}>
                        <Image source={require("./img/loading/btn_experience.png")} style={[{resizeMode:'contain',width:Display.w1(331),height:Display.w1(44)}]}/>
                    </TouchableOpacity>
                </View>
            ];
            let indicator = <PagerDotIndicator selectedDotStyle={{bottom:Display.w1(160),borderRadius:3,width:Display.w1(14),height:Display.w1(4),backgroundColor:global_mainColor.mainColor}} dotStyle={{bottom:Display.w1(160),borderRadius:3,width:Display.w1(14),height:Display.w1(4),backgroundColor:"#a0a0a0"}}  pageCount={4}/>;
            showGuideView = <View onLayout={this._onLayout} style={[styles.container,{backgroundColor:'#eff2f7'}]}>
                            <StatusBarAndroid isWhite={false}/>
                            <IndicatorViewPager style={[styles.absolute,{width:constant.WINDOW.width,height:wHeight}]} autoPlayEnable={false} keyboardDismissMode="none" indicator={indicator}>
                                {ads}
                            </IndicatorViewPager>
                            <TouchableOpacity style={[styles.absolute,{top:36,right:10}]} activeOpacity={0.8} onPress={press.onPress(this.toMain, 'skip')}>
                                <View style={[styles.line,styles.middle,{padding:10}]}>
                                    <Image source={require("./img/jump.png")} style={[{tintColor:'#2E6DFF',width:Display.w1(42),height:Display.w1(13)}]}/>
                                </View>
                            </TouchableOpacity>
                        </View>
        }
        showContentView = this.props.renderContentView();
        return (
            <React.Fragment>
                {showContentView}
                {
                    showGuide ?
                        <View style={{height:wHeight}}>
                            {showGuideView}
                        </View>:null
                }
            </React.Fragment>
        );
    }

    render() {
        let showLoading = false;
        return (
            <MainLoading init={this.loadInit} finish={this.loadFinish}  showLoading={showLoading} renderContentView={this.renderContentView}/>
        );
    }

}

export default MainLoad;
