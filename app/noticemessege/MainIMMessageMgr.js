/**
 * MainIMMessageMgr  首页IMtab页及以上层级红点
 */
import {DeviceEventEmitter} from "react-native";
import api from "../core/api";
import AppUtils from "../AppUtils"
import constant from "../core/constant";
import MerchantTypePermission from "../core/util/MerchantTypePermission";

//设置名片tab消息红点（所有层级）
function setMainIMTabMsgData (data) {
    dispatchIMTabMsgCount(data);
}
exports.setMainIMTabMsgData = setMainIMTabMsgData;

function dispatchIMTabMsgCount (data) {
    const {msgSystemUnread, collectMsgCount, msgPermissonUnread, groupApplyCount} = data;
    let imMsgCount = api.d.allMessageCount;
    let mainClerkTabMsgCount = msgSystemUnread + imMsgCount;
    if (api.d.switchMode == constant.BUSINESS) {
        mainClerkTabMsgCount += collectMsgCount;
        if (api.d.user && api.d.user.merchantPermissions && api.d.user.merchantPermissions) {
            mainClerkTabMsgCount += msgPermissonUnread;
        }
        if (MerchantTypePermission.hasGroupApplyPermission()) {
            mainClerkTabMsgCount += groupApplyCount;
        }
    }


    if (api.d.msgCenter_allMsgCount !== mainClerkTabMsgCount) {
        api.d.msgCenter_allMsgCount = mainClerkTabMsgCount;
        // api.save("msgCenter_allMsgCount", mainClerkTabMsgCount, () => {
            DeviceEventEmitter.emit('msgCenter_allMsgCount', mainClerkTabMsgCount);
        // });
    }

    //系统消息未读数派发
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.msgSystemUnread !== msgSystemUnread) {
        api.d.personalMsgTipsData.msgSystemUnread = msgSystemUnread;
        DeviceEventEmitter.emit('msgCenter_unread_msgSystemUnread', msgSystemUnread);
    }

    //权限消息未读数派发
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.msgPermissonUnread !== msgPermissonUnread) {
        api.d.personalMsgTipsData.msgPermissonUnread = msgPermissonUnread;
        DeviceEventEmitter.emit('msgCenter_unread_msgPermissonUnread', msgPermissonUnread);
    }

    //雷达消息派发
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.collectMsgCount !== collectMsgCount) {
        api.d.personalMsgTipsData.collectMsgCount = collectMsgCount;
        DeviceEventEmitter.emit('msgCenter_unread_msgCollectMsgUnread', collectMsgCount);
    }
    //审核通知-申请人数量
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.groupApplyCount !== groupApplyCount) {
        api.d.personalMsgTipsData.groupApplyCount = groupApplyCount;
        DeviceEventEmitter.emit('msgCenter_unread_msgGroupApplyCount', groupApplyCount);
    }
    setAppUnReads();
}
exports.dispatchIMTabMsgCount = dispatchIMTabMsgCount;

//type: system, permisson, radar
exports.sysMessageReadAll = function(type) {
    if (api.d.personalMsgTipsData) {
        let data = JSON.parse(JSON.stringify(api.d.personalMsgTipsData));
        if (type == 'system') {
            data.msgSystemUnread = 0;
        }else if (type == 'permisson') {
            data.msgPermissonUnread = 0;
        }else if (type == 'radar') {
            data.collectMsgCount = 0;
        }
        dispatchIMTabMsgCount(data);
    }
}

//type: system, permisson, radar
exports.sysMessageReadCount = function(count, type) {
    if (api.d.personalMsgTipsData) {
        let data = JSON.parse(JSON.stringify(api.d.personalMsgTipsData));
        if (type == 'system') {
            data.msgSystemUnread -= count;
            if (data.msgSystemUnread < 0) {
                data.msgSystemUnread = 0
            }
        }else if (type == 'permisson') {
            data.msgPermissonUnread -= count;
            if (data.msgPermissonUnread < 0) {
                data.msgPermissonUnread = 0
            }
        }else if (type == 'radar') {
            data.collectMsgCount -= count;
            if (data.collectMsgCount < 0) {
                data.collectMsgCount = 0
            }
        }
        dispatchIMTabMsgCount(data);
    }
}

exports.getGroupApplyCount = () => {
    let groupApplyCount = 0;
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.groupApplyCount) {
        groupApplyCount = api.d.personalMsgTipsData.groupApplyCount;
    }
    return groupApplyCount;
}
exports.getSystemMessageCount = () => {
    let msgSystemUnread = 0;
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.msgSystemUnread) {
        msgSystemUnread = api.d.personalMsgTipsData.msgSystemUnread;
    }
    return msgSystemUnread;
}
//系统消息未读数
exports.getPermissonMessageCount = () => {
    let msgPermissonUnread = 0;
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.msgPermissonUnread) {
        msgPermissonUnread = api.d.personalMsgTipsData.msgPermissonUnread;
    }
    return msgPermissonUnread;
}
exports.getRadarMessageCount = () => {
    let collectMsgCount = 0;
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.collectMsgCount) {
        collectMsgCount = api.d.personalMsgTipsData.collectMsgCount;
    }
    return collectMsgCount;
}

exports.setIMMessageCount = (unreadCount) => {
    api.d.allMessageCount = unreadCount;
    dispatchIMTabMsgCount(api.d.personalMsgTipsData);
}

//审核通知-申请人数量 -1
exports.groupApplyCountOp = () => {
    if (api.d.personalMsgTipsData) {
        let data = JSON.parse(JSON.stringify(api.d.personalMsgTipsData));
        data.groupApplyCount -= 1;
        if (data.groupApplyCount < 0 ) {
            data.groupApplyCount = 0;
        }
        dispatchIMTabMsgCount(data);
    }
}

//设置APP桌面角标未读：未读聊天消息数+系统消息+权限消息
function setAppUnReads (){
    //消息总未读
    var unReadTotalCount = api.d.msgCenter_allMsgCount;
    if (!unReadTotalCount) {
        unReadTotalCount = 0;
    }
    if (AppUtils.setBadgeCount) {
        AppUtils.setBadgeCount("您有"+unReadTotalCount+"条消息", unReadTotalCount);
    }
}

