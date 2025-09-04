/**
 * MainClerkMessageMgr  首页名片tab页及以上层级红点
 */
import {DeviceEventEmitter} from "react-native";
import api from "../core/api";
import AppUtils from "../AppUtils"
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";
import constant from "../core/constant";

//设置名片tab消息红点
function setMainClerkTabMsg (data) {
    dispatchMsgCount(data);
}
exports.setMainClerkTabMsg = setMainClerkTabMsg;

function dispatchMsgCount (data) {
    if (api.d.switchMode == constant.BUSINESS) {
        const {clerkApplyCount, exchangeClerkApplyCount} = data;
        if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.clerkApplyCount !== clerkApplyCount) {
            api.d.personalMsgTipsData.clerkApplyCount = clerkApplyCount;
            DeviceEventEmitter.emit('msgCenter_clerkApplyCount', clerkApplyCount);
        }

        if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.exchangeClerkApplyCount !== exchangeClerkApplyCount) {
            api.d.personalMsgTipsData.exchangeClerkApplyCount = exchangeClerkApplyCount;
            DeviceEventEmitter.emit('msgCenter_exchangeClerkApplyCount', exchangeClerkApplyCount);
        }
    }

    let mainClerkTabMsgCount = getMainClerkTabMessage(data);
    if (api.d.msgCenter_clerkAllCount !== mainClerkTabMsgCount) {
        api.d.msgCenter_clerkAllCount = mainClerkTabMsgCount;
        // api.save("msgCenter_clerkApplyCount", mainClerkTabMsgCount, () => {
        DeviceEventEmitter.emit('msgCenter_clerkAllCount', mainClerkTabMsgCount);
        // });
    }
}

//名片申请数量
function getMainClerkTabMessage (data) {
    if (api.d.switchMode == constant.SHOPPING) {
        // console.warn('shopping:0');
        return 0;
    }else if (api.d.switchMode == constant.BUSINESS) {
        const {clerkApplyCount, exchangeClerkApplyCount} = data;
        let clerkAllCount = 0;
        if (clerkApplyCount) {
            clerkAllCount += clerkApplyCount;
        }
        if (exchangeClerkApplyCount) {
            clerkAllCount += exchangeClerkApplyCount;
        }
        // console.warn('BUSINESS:'+clerkAllCount);
        return clerkAllCount;
    }
}

exports.getClerkApplyCount = () => {
    let clerkApplyCount = 0;
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.clerkApplyCount) {
        clerkApplyCount = api.d.personalMsgTipsData.clerkApplyCount;
    }
    return clerkApplyCount;
}

exports.getExchangeClerkApplyCount = () => {
    let exchangeClerkApplyCount = 0;
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.exchangeClerkApplyCount) {
        exchangeClerkApplyCount = api.d.personalMsgTipsData.exchangeClerkApplyCount;
    }
    return exchangeClerkApplyCount;
}

//名片申请列表处理
exports.clerkApplyNumOp = () => {
    if (api.d.personalMsgTipsData) {
        let data = JSON.parse(JSON.stringify(api.d.personalMsgTipsData));
        data.clerkApplyCount -= 1;
        if (data.clerkApplyCount < 0 ) {
            data.clerkApplyCount = 0;
        }
        dispatchMsgCount(data);
    }
}

//交换名片申请已读
exports.exchangeClerkApplySetRead = () => {
    if (api.d.user) {
        if (api.d.personalMsgTipsData) {
            let data = JSON.parse(JSON.stringify(api.d.personalMsgTipsData));
            data.exchangeClerkApplyCount = 0;
            dispatchMsgCount(data);
        }
        api.clerk_user_exchange_setRead(api.d.user.id,
            (status, resultCode, message, data)=>{
                // if (api.d.personalMsgTipsData) {
                //     let data = JSON.parse(JSON.stringify(api.d.personalMsgTipsData));
                //     data.exchangeClerkApplyCount = 0;
                //     dispatchMsgCount(data);
                // }
            },
        )
    }
}