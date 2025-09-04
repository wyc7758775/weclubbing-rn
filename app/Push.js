"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */

import React, {Component} from 'react';
import {DeviceEventEmitter, Platform} from 'react-native';

import AliyunPush from 'react-native-aliyun-push';
import constant from "./core/constant";
import util from "./core/util";
import api from "./core/api";

var handleAliyunPushMessage = function(e){
    try{
        var param = null;
        var data = null;
        if(e.type == 'message'){
            param = e.body;
        } else {
            param = e.extras;
        }
        if(typeof param == 'string'){
            param = JSON.parse(param);
        }
        if(!param){
            param = {};
        }
        if(param){
            data = param.data;
        }
        if(data){
            if(typeof data == 'string'){
                try{
                    data = JSON.parse(data);
                } catch(e){
                }
            }
        }

        if(!e.actionIdentifier){
            if(param.type){
                //订单推送处理
                if (data && data.msgType == 'msg.type.order') {
                   DeviceEventEmitter.emit('orderNotification', data);
                }else if (param.type == 'pay' || param.type == 'submit_tracking_num' || param.type == 'sign' || param.type == 'finish' || param.type == 'cancel' || param.type == 'aftersale') {
                   DeviceEventEmitter.emit('orderNotification', data);
                }else {
                    DeviceEventEmitter.emit(param.type, data);
                }
            }
        } else if(e.actionIdentifier == 'opened'){
            // 点击的推送
            if(e.extras){
                DeviceEventEmitter.emit("notificationOpen", e.extras);
            }
            if(param.type) {
                //订单推送点击处理
                if (data && data.msgType == 'msg.type.order') {
                    //手动点击
                    DeviceEventEmitter.emit('orderNotificationOpen', data);
                }else if (param.type == 'pay' || param.type == 'submit_tracking_num' || param.type == 'sign' || param.type == 'finish' || param.type == 'cancel' || param.type == 'aftersale') {
                    //手动点击
                    DeviceEventEmitter.emit('orderNotificationOpen', data);
                }

                if(param.type == 'type_recharge' || param.type == 'type_pay' || param.type == 'type_refund'
                    || param.type == 'type_withdraw' || param.type == 'type_income' || param.type == 'gift'
                    || param.type == 'promoterAgree'
                    || param.type == 'clerkApply' || param.type == 'clerkApplyAgree' || param.type == 'clerkApplyDisagree'
                    || param.type == 'partnerAgree' || param.type == 'promoterTips'
                    || param.type == 'newProductAgent' || param.type == 'productAgentAccepted'
                    || param.type == 'msgTips' || param.type == 'newProduct' || param.type == 'updateProductInfo'  || param.type == 'updateProductPrice'
                    || param.type == 'closeProduct' || param.type == 'selfToAgentProduct' || param.type == 'newEvent'
                    || param.type == 'updateEventPrice' || param.type == 'promoterIncome' || param.type == 'videoAgree' || param.type == 'videoDisAgree'
                ){
                    //手动点击
                    var type = param.type + "Open";
                    DeviceEventEmitter.emit(type, data);
                }
                else if (param.type === 'merchantConfigValue') {
                    // DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name: "PageSelfGoods"})
                    DeviceEventEmitter.emit('goodsManageNotificationOpen', data);
                }
                else{
                    DeviceEventEmitter.emit(param.type, data);
                }
            }
        } else if(e.actionIdentifier == 'removed'){
        }
    } catch(err){
    }
};
var convert = function(key){
    var nkey = key;
    if(constant.DOMAIN != "www.vicpalm.com"){
        nkey = 'test_'+key;
    }
    return nkey;
}

exports.init = function(func) {
    AliyunPush.addListener(handleAliyunPushMessage);
    if(func){
        if(!api.d.uniqueId){
            const uniqueId  = util.random(16);
            api.d.uniqueId = uniqueId;
            api.save('uniqueId',uniqueId);
        }
        func(api.d.uniqueId);
    }
    // if(false && __DEV__ && Platform.OS == 'android') {
    //     if(func){
    //         func(null);
    //     }
    // } else {
    //     AliyunPush.getDeviceId(
    //     (result) => {
    //         if(func){
    //             func(result);
    //         }
    //     });
    // }

    // console.warn('sss')
    // AliyunPush.getDeviceId(
    // (result) => {
    //     console.warn(result)
    //     if(func){
    //         func(result);
    //     }
    // });
}

exports.uninit = function() {
    AliyunPush.removeListener(handleAliyunPushMessage);
}

exports.bindAccount = function(account,func) {
    AliyunPush.bindAccount(convert(account))
    .then((result)=>{
        if(func){
            func();
        }
    })
    .catch((error, message)=>{
        if(func){
            func();
        }
    });
};

exports.unbindAccount = function(func) {
    AliyunPush.unbindAccount()
        .then((result)=>{
            if(func){
                func();
            }
        })
        .catch((error, message)=>{
            if(func){
                func();
            }
        });
};
//
// "BiddingChannel_" + channelId;
exports.bindTag = function(tag, func) {
    AliyunPush.bindTag(1, [convert(tag)], "tag")
        .then((result)=>{
            if(func){
                func();
            }
        })
        .catch((error, message)=>{
            if(func){
                func();
            }
        });
};
//
// "BiddingChannel_" + channelId;
exports.unbindTag = function(tag, func) {
    AliyunPush.unbindTag(1, [convert(tag)], "tag")
        .then((result)=>{
            if(func){
                func();
            }
        })
        .catch((error, message)=>{
            if(func){
                func();
            }
        });
};