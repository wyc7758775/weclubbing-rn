/**
 * MessagePushServiceReceive
 */
import {DeviceEventEmitter} from "react-native";
import api from "../core/api";
import AppUtils from "../AppUtils"
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";
import MainClerkMessageMgr from "./MainClerkMessageMgr";
import MainIMMessageMgr from "./MainIMMessageMgr";
import MainMineMessageMgr from "./MainMineMessageMgr";
import storage from "../core/storage";

const MsgDataAnnotation = [
    {key:'clerkApplyCount', name:'名片申请数量'},
    {key:'exchangeClerkApplyCount', name:'交换名片申请数量'},
    {key:'msgSystemUnread', name:'系统消息未读'},
    {key:'collectMsgCount', name:'雷达消息未读'},
    {key:'msgPermissonUnread', name:'权限消息未读'},
    {key:'groupApplyCount', name:'审核通知-申请人数量'},

    {key:'orderRevenueBillCount', name:'我的收益未读'},
    {key:'promotionRevenueBillCount', name:'推广员收益未读'},
    {key:'offShelfEventCount', name:'自卖商品：已下架'},
    {key:'publishedEventCount', name:'自卖商品：已发布'},
    {key:'unpublishedEventCount', name:'自卖商品：未发布'},
    {key:'selfSellingWaitingEventCount', name:'自卖商品：待审核'},
    {key:'onShelfEventCount', name:'代理商品:售卖中'},
    {key:'waitingReleaseEventCount', name:'代理商品:待发布'},
    {key:'offShelfByAgentEventCount', name:'代理商品:已下架'},
    {key:'waitingEventCount', name:'代理商品:待审核'},

    {key:'publishedProductCount', name:'货源管理：已发布'},
    {key:'unpublishedProductCount', name:'货源管理：未发布'},
    {key:'offShelfProductCount', name:'货源管理：已下架'},
    {key:'agentCount', name:'货源管理-代理申请数量'},

    {key:'orderBusinessPayCount', name:'商家订单-待支付'},
    {key:'orderBusinessDeliverCount', name:'商家订单-待发货'},
    {key:'orderBusinessCancelCount', name:'商家订单-待核销'},
    {key:'orderBusinessReceiveCount', name:'商家订单-待收货'},
    {key:'orderBusinessAfterSaleCount', name:'商家订单-售后'},

    {key:'merchantTypeStatus', name:'企业状态'},
    {key:'merchantType', name:'企业类型'},
    {key:'dataStatus', name:'企业资质状态'},
    {key:'jobAdCount', name:'合伙人招聘广告数量'},

    {key:'orderUserUnPayCount', name:'用户订单-待支付'},
    {key:'orderUserUnUsedCount', name:'用户订单-待核销'},
    {key:'orderUserUnExpressCount', name:'用户订单-待发货'},
    {key:'orderUserUnTakeCount', name:'用户订单-待收货'},
    {key:'orderUserAfterSaleCount', name:'用户订单-售后'},


]
exports.PersonalMsgTipsDataAnnotation = MsgDataAnnotation;

const InitPersonalMsgTipsData = {
    clerkApplyCount:0,
    exchangeClerkApplyCount:0,

    msgSystemUnread:0,
    collectMsgCount:0,
    msgPermissonUnread:0,
    groupApplyCount:0,

    orderRevenueBillCount:0,
    promotionRevenueBillCount:0,
    offShelfEventCount:0,
    publishedEventCount:0,
    unpublishedEventCount:0,
    selfSellingWaitingEventCount:0,
    onShelfEventCount:0,
    waitingReleaseEventCount:0,
    offShelfByAgentEventCount:0,
    waitingEventCount:0,

    publishedProductCount:0,
    unpublishedProductCount:0,
    offShelfProductCount:0,
    agentCount:0,

    orderBusinessPayCount:0,
    orderBusinessDeliverCount:0,
    orderBusinessCancelCount:0,
    orderBusinessReceiveCount:0,
    orderBusinessAfterSaleCount:0,

    merchantTypeStatus:0,
    merchantType:'',
    dataStatus:0,
    jobAdCount:0,

    orderUserUnPayCount:0,
    orderUserUnUsedCount:0,
    orderUserUnExpressCount:0,
    orderUserUnTakeCount:0,
    orderUserAfterSaleCount:0,
}

exports.messagePushListenerInit = function() {
    //所有消息的推送
    this.msgTips = DeviceEventEmitter.addListener('msgTips', msgCenterTipsEvent);
    this.loginSucc = DeviceEventEmitter.addListener('onLoginSuccess', loginSuccessEvent);

    initData();
    messageUnReadCountReq();
}

exports.messagePushListenerRelease = function() {
    this.msgTips && this.msgTips.remove();
    this.loginSucc && this.loginSucc.remove();
}

exports.messageReq = function() {
    messageUnReadCountReq();
}

exports.switchMode = function() {
    setUnRead(api.d.personalMsgTipsData);
}

function initData() {
    api.d.personalMsgTipsData = JSON.parse(JSON.stringify(InitPersonalMsgTipsData));

    api.d.msgCenter_clerkAllCount = 0;
    api.d.msgCenter_allMsgCount = 0;
    api.d.allMessageCount = 0;

    api.d.msgCenter_eventMgrAllCount = 0;
    api.d.msgCenter_productMgrAllCount = 0;
    api.d.msgCenter_orderBusinessAllCount = 0;
    api.d.msgCenter_orderUserAllCount = 0;
    api.d.msgCenter_unread_bMainMineTab = 0;
}

function messageUnReadCountReq(){
    // console.warn('msgTips接口请求')
    if (api.d.user) {
        api.messageUnReadCountTips(
            (status, resultCode, message, data)=>{
                // console.warn('msgTips接口请求 success')
                setUnRead(data);
            },
            (status, resultCode, message, data)=>{
                // console.warn('msgTips接口请求 err：'+message)
                // loadStorageData();
            },
        );
    }
}

function msgCenterTipsEvent(data){
    // console.warn('msgTips推送')
    if (data) {
        setUnRead(data);
    }else {
        messageUnReadCountReq();
    }
}

function loginSuccessEvent(){
    messageUnReadCountReq();
}

//清除所有未读
exports.cleanAllUnRead = function () {
    //红点数据清零
    api.d.allMessageCount = 0;
    let initMsgTipsData = JSON.parse(JSON.stringify(InitPersonalMsgTipsData));
    setUnRead(initMsgTipsData);
    AppUtils.setBadgeCount("您有"+0+"条消息", 0);
}

function setUnRead (data) {
    if (data) {
        // 检查是否有为空的字段或者缺失的字段
        for (let key in InitPersonalMsgTipsData) {
            if ((data[key] === undefined || data[key] === null)) {
                data[key] = InitPersonalMsgTipsData[key];
            }
        }
        if (api.d.allMessageCount === undefined || api.d.allMessageCount === null) {
            api.d.allMessageCount = 0;
        }

        MainClerkMessageMgr.setMainClerkTabMsg(data);
        MainIMMessageMgr.setMainIMTabMsgData(data);
        MainMineMessageMgr.setMainMineTabMsgData(data);
        api.save("personalMsgTipsData", data);
    }
}

// function loadStorageData () {
//     storage.getItem(
//         "personalMsgTipsData",
//         (error, str) => {
//             let data = null;
//             try{
//                 data = JSON.parse(str);
//             }catch(e){
//             }
//             if (api.d.personalMsgTipsData) {
//                 MainClerkMessageMgr.setMainClerkTabMsg(data);
//                 MainIMMessageMgr.setMainIMTabMsgData(data);
//                 MainMineMessageMgr.setMainMineTabMsgData(data);
//             }
//         }
//     );
// }
