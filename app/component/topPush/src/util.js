import {DeviceEventEmitter} from "react-native";
import api from "../../../core/api";
import coreUtil from '../../../core/util';
import storage from "../../../core/storage";
/**
 * 动态归类消息，如果同时有同样类型的消息，则需要归类
 */
exports.dynamicDealData = (messegeQueu,data) =>{
    let msg = {};
    if(messegeQueu){
        msg = messegeQueu;
    }
    try{
        let d = data;
        if(d){
            let type = d.mqType;
            if(type){
                if(type == 'im_single' || type == 'im_group'){
                    if(data.userId){
                        let imType = type + data.userId;
                        if(msg[imType]){
                            msg[imType].push(d);
                        }else{
                            msg[imType] = [];
                            msg[imType].push(d);
                        }
                    }
                }else if(type == 'im_multiple'){
                    msg[type] = [];
                    msg[type].push(d);
                }else if(type == 'order_merchant' || type == 'order_customer'){
                    if(data.orderCode && data.role){
                        let imType = type + data.orderCode;
                        msg[imType] = [];
                        msg[imType].push(d);
                    }
                }else if(type == 'clerkApply' || type == 'clerkApplyAgree' || type == 'clerkApplyDisagree'){
                    if(data._patch){
                        let imType = type + data._patch;
                        msg[imType] = [];
                        msg[imType].push(d);
                    }
                }else if(type == 'newEvent'){
                    if(data.code){
                        let imType = type + data.code;
                        msg[imType] = [];
                        msg[imType].push(d);
                    }
                }else if(type == 'newProduct'){
                    if(data.code){
                        let imType = type + data.code;
                        msg[imType] = [];
                        msg[imType].push(d);
                    }
                }else if(type == 'closeProduct'){
                    if(data.code){
                        let imType = type + data.code;
                        msg[imType] = [];
                        msg[imType].push(d);
                    }
                }else if(type == 'updateProductInfo'){
                    if(data.code){
                        let imType = type + data.code;
                        msg[imType] = [];
                        msg[imType].push(d);
                    }
                }else if(type == 'newProductAgent'){
                    if(data.role){
                        let imType = type + data.role;
                        msg[imType] = [];
                        msg[imType].push(d);
                    }
                }else if(type == 'productAgentRejectedAll'){
                    if(data.role){
                        let imType = type + data.role;
                        msg[imType] = [];
                        msg[imType].push(d);
                    }
                }else if(type == 'productAgentAcceptedAll'){
                    if(data.role){
                        let imType = type + data.role;
                        msg[imType] = [];
                        msg[imType].push(d);
                    }
                }else if(type == 'productAgentAccepted'){
                    if(data.role){
                        let imType = type + data.role;
                        msg[imType] = [];
                        msg[imType].push(d);
                    }
                }else if(type == 'share_clerk' || type == 'share_product' || type == 'share_product'
                    || type == 'view_merchant' || type == 'view_product' || type == 'view_clerk'
                    || type == 'stay_merchant' || type == 'stay_product' || type == 'stay_clerk'){
                    if(data.clerkId){
                        let imType = type + data.clerkId;
                        if(!msg[imType]){
                            msg[imType] = [];
                            msg[imType].push(d);
                            console.warn(JSON.stringify(d))
                        }
                    }
                }else if(type == 'bgAudit'){
                    if(data.type){
                        let imType = type + data.type;
                        msg[imType] = [];
                        msg[imType].push(d);
                    }
                }else{
                    msg[type] = [];
                    msg[type].push(d);
                }
            }
        }
    }catch (e) {
    }
    return msg;
}

/**
 * 跳转路由，根据类型进行跳转
 * @param data
 */
exports.dealRoute = function (data) {
    let routeName = '';
    let options = {};
    if(!api.d.user){
        return;
    }
    try{
        if(data){
            let type = data.mqType;
            switch (type) {
                case 'order_merchant'://企业管理订单
                    routeName = 'MerchantOrderDetail';
                    options.orderCode = data.orderCode;
                    break;
                case 'order_customer'://个人管理订单
                    routeName = 'CustomerOrderDetail';
                    options.orderCode = data.orderCode;
                    break;
                case 'im_single':
                    routeName = 'IMSingleChatPage';
                    options.data = data;
                    clearIMData(data);
                    break;
                case 'im_group':
                    routeName = 'IMGroupChatPage';
                    options.data = data;
                    clearIMData(data);
                    break;
                case 'release_product'://商品详情
                    routeName = coreUtil.judgeIsEstate(data.typeCode);
                    options.eventCode = data.eventCode;
                    options.typeCode = data.typeCode;
                    break;
                case 'release_news'://动态详情
                    routeName = 'MerchantNewsDetail';
                    options.code = data.merchantCode;
                    options.newsId = data.newsId;
                    break;
                case 'clerkApply'://动态详情
                    routeName = 'MerchantsChannelPendingNotice';
                    options.jumpTabName = 'MerchantsChannelPendingNoticeClerkApplyList';
                    options.merchantCode = data.merchantCode;
                    break;
                case 'clerkApplyAgree':
                    // if(data.styleType){
                    //     if(data.styleType == 'business'){
                    //         routeName = 'WorkCard';
                    //         options.id = data.clerkId;
                    //     }else if(data.styleType == 'video'){
                    //         routeName = 'MediaCard';
                    //         options.id = data.clerkId;
                    //     }else if(data.styleType == 'festival'){
                    //         routeName = 'GreetingCard';
                    //         options.id = data.clerkId;
                    //     }else{
                    //         routeName = 'WorkCard';
                    //         options.id = data.clerkId;
                    //     }
                    // }
                    break;
                case 'live':
                    options.userId = data.merchantUserId;
                    options.code = data.merchantCode;
                    if(data && data.isPrivate){
                        let d = {};
                        if(data.password){
                            d.password = data.password;
                            d.userId = data.merchantUserId;
                            d.code = data.merchantCode;
                            DeviceEventEmitter.emit('showAlertInputPopups', { item: d, userId: data.merchantUserId, code: data.merchantCode, title: '房间密码', placeholder: '请输入0~6位密码', pageType: 'live' });
                        }
                    }else{
                        routeName = 'LivePalyRoomView';
                    }
                    break;
                case 'stay_product':
                    routeName = 'Statistics';
                    if(data.userId && data.customerId && data.merchantCode){
                        options.userId = data.userId;
                        options.customerId = data.customerId;
                        options.merchantCode = data.merchantCode;
                    }else{
                        options.clerkId = data.clerkId;
                    }
                    break;
                case 'stay_merchant':
                    routeName = 'Statistics';
                    if(data.userId && data.customerId && data.merchantCode){
                        options.userId = data.userId;
                        options.customerId = data.customerId;
                        options.merchantCode = data.merchantCode;
                    }else{
                        options.clerkId = data.clerkId;
                    }
                    break;
                case 'stay_clerk':
                    routeName = 'Statistics';
                    if(data.userId && data.customerId && data.merchantCode){
                        options.userId = data.userId;
                        options.customerId = data.customerId;
                        options.merchantCode = data.merchantCode;
                    }else{
                        options.clerkId = data.clerkId;
                    }
                    break;
                case 'share_product':
                    routeName = 'Statistics';
                    if(data.userId && data.customerId && data.merchantCode){
                        options.userId = data.userId;
                        options.customerId = data.customerId;
                        options.merchantCode = data.merchantCode;
                    }else{
                        options.clerkId = data.clerkId;
                    }
                    break;
                case 'share_merchant':
                    routeName = 'Statistics';
                    if(data.userId && data.customerId && data.merchantCode){
                        options.userId = data.userId;
                        options.customerId = data.customerId;
                        options.merchantCode = data.merchantCode;
                    }else{
                        options.clerkId = data.clerkId;
                    }
                    break;
                case 'share_clerk':
                    routeName = 'Statistics';
                    if(data.userId && data.customerId && data.merchantCode){
                        options.userId = data.userId;
                        options.customerId = data.customerId;
                        options.merchantCode = data.merchantCode;
                    }else{
                        options.clerkId = data.clerkId;
                    }
                    break;
                case 'view_merchant':
                    routeName = 'Statistics';
                    if(data.userId && data.customerId && data.merchantCode){
                        options.userId = data.userId;
                        options.customerId = data.customerId;
                        options.merchantCode = data.merchantCode;
                    }else{
                        options.clerkId = data.clerkId;
                    }
                    break;
                case 'view_product':
                    routeName = 'Statistics';
                    if(data.userId && data.customerId && data.merchantCode){
                        options.userId = data.userId;
                        options.customerId = data.customerId;
                        options.merchantCode = data.merchantCode;
                    }else{
                        options.clerkId = data.clerkId;
                    }
                    break;
                case 'view_clerk':
                    routeName = 'Statistics';
                    if(data.userId && data.customerId && data.merchantCode){
                        options.userId = data.userId;
                        options.customerId = data.customerId;
                        options.merchantCode = data.merchantCode;
                    }else{
                        options.clerkId = data.clerkId;
                    }
                    break;
                case 'notification_center':
                        routeName = 'MessageService';
                    break;
                case 'merchant_order_center':
                    routeName = 'MerchantOrderManager';
                    break;
                case 'customer_order_center':
                    routeName = 'CustomerOrderManager';
                    break;
                case 'type_income':
                    routeName = 'WalletSettlementWaitingBill';
                    break;
                case 'merchantPay':
                    //routeName = 'MineMerchantManage';
                    break;
                case 'merchantCheckIn':
                    //routeName = 'MineMerchantManage';
                    break;
                case 'merchantCheckInApply':
                    //入驻申请提交成功，跳转完善资料页面
                    routeName = 'MerchantInfoAuditEdit';
                    break;
                case 'merchantCheckInApplyOffline':
                    //线下缴费成功，可以进入管理页面
                    //routeName = 'MineMerchantManage';
                    break;
                case 'merchantCheckInAgree':
                    //入驻成功，可以进入管理页面
                   // routeName = 'MineMerchantManage';
                    break;
                case 'merchantCheckInDisagree':
                    //入驻审核失败，进管理页面修改入驻
                   // routeName = 'MineMerchantManage';
                    break;
                case 'merchantDocsAuditAgree':
                    //资质审核通过，进管理页面修改入驻
                    //routeName = 'MineMerchantManage';
                    break;
                case 'merchantDocsAuditDisagree':
                    //资质审核失败，重新填写资料
                    routeName = 'MerchantInfoAuditEdit';
                    break;
                case 'merchantPayRenew':
                    //续费成功
                    //routeName = 'MineMerchantManage';
                    break;
                case 'merchantPayUpgrade':
                    //升级成功
                   // routeName = 'MineMerchantManage';
                    break;
                case 'merchantCheckOut':
                    //routeName = 'MineMerchantManage';
                    break;
                case 'merchantAgree':
                    //routeName = 'MineMerchantManage';
                    break;
                case 'merchantHidden0':
                   // routeName = 'MineMerchantManage';
                    break;
                case 'merchantHidden1':
                    //routeName = 'MineMerchantManage';
                    break;
                case 'merchantDisagree':
                   // routeName = 'MineMerchantManage';
                    break;
                case 'merchantTips':
                   // routeName = 'MineMerchantManage';
                    break;
                case 'merchantDocsAudit':
                   // routeName = 'MineMerchantManage';
                    break;
                case 'merchantAudit':
                   // routeName = 'MineMerchantManage';
                    break;
                case 'promoterTips':
                    routeName = 'MinePromoter';
                    break;
                case 'promoterIncome':
                    routeName = 'MinePromoter';
                    break;
                case 'promoterAgree':
                    routeName = 'MinePromoter';
                    break;
                case 'promoterDisagree':
                    routeName = 'MinePromoterApply';
                    break;
                case 'partnerAgree':
                    routeName = 'MinePromoter';
                    break;
                case 'partnerCancel':
                    routeName = 'MinePromoter';
                    break;
                case 'newEvent':
                    if(data.typeCode){
                        routeName = coreUtil.judgeIsEstate(data.typeCode);
                        options.eventCode = data.code;
                        options.typeCode = data.typeCode;
                    }
                    break;
                case 'newProduct':
                    routeName = 'GroupGoodsDetail';
                    options.productCode = data.code;
                    break;
                case 'closeProduct':
                    routeName = 'GroupGoodsDetail';
                    options.productCode = data.code;
                    break;
                case 'updateProductInfo':
                    routeName = 'GroupGoodsManagement';
                    options.jumpTabName = 'PageAgentGoods';
                    break;
                case 'newProductAgent':
                    if(data.role){
                        if(data.role == 'store'){
                            routeName = 'MerchantsChannelPendingNotice';
                            options.jumpTabName = 'MerchantsChannelApplicationAgency';
                        }else if(data.role == 'agent'){
                            //代理商品中待审核
                            routeName = 'GroupGoodsManagement';
                            options.jumpTabName = 'PageAgentGoods';
                        }
                    }
                    break;
                case 'productAgentAccepted':
                    if(data.role){
                        if(data.role == 'store'){
                            routeName = 'MerchantsChannelCooperator';
                            options.jumpTabIndex = 1;
                        }else if(data.role == 'agent'){
                            routeName = 'MerchantsChannelCooperator';
                            options.jumpTabIndex = 0;
                            //routeName = 'GroupGoodsManagement';
                            //jumpTabName = 'PageAgentGoods';
                        }
                    }
                    break;
                case 'productAgentRejectedAll':

                    break;
                case 'productAgentAcceptedAll':
                    if(data.role){
                        if(data.role == 'store'){
                            routeName = 'MerchantsChannelCooperator';
                            options.jumpTabIndex = 1;
                        }else if(data.role == 'agent'){
                            routeName = 'MerchantsChannelCooperator';
                            options.jumpTabIndex = 0;
                            // routeName = 'GroupGoodsManagement';
                            // options.jumpTabName = 'PageAgentGoods';
                        }
                    }
                    break;
                default:
                    break;
            }
        }
    }catch (e) {
    }
    //如果是同一个页面则替换
    if(routeName){
        let scenes = api.d.scenes;
        if(scenes && scenes.length>0){
            if(scenes[scenes.length-1].route.routeName == routeName){
                DeviceEventEmitter.emit('NavView',{func:'replace', name:routeName, options:options});
            }else{
                DeviceEventEmitter.emit('NavView',{func:'navigate', name:routeName, options:options});
            }
        }else{
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:routeName, options:options});
        }
    }
}


//过去时间与当前时间对比值
exports.formatDate = function (timestamp) {
    try{
        if(timestamp){
            let time = parseInt(timestamp);
            let date = new Date(time);//时间戳为10位需*1000，时间戳为13位的话不需乘1000
            let Y = date.getFullYear();
            let M = (date.getMonth()+1 < 10 ? '0'+(date.getMonth()+1) : date.getMonth()+1);
            let D = date.getDate();
            let h = date.getHours();
            let m = date.getMinutes();
            let s = date.getSeconds();

            var date3 = GetDateStr(-1);//昨天
            var str3=date3.split("-");
            str3[1]=str3[1].length == 1 ? '0'+str3[1]:str3[1];
            str3[2]=str3[2].length == 1 ? '0'+str3[2]:str3[2];

            var date0 = GetDateStr(0);//今天
            var str0=date0.split("-");
            str0[1]=str0[1].length == 1 ? '0'+str0[1]:str0[1];
            str0[2]=str0[2].length == 1 ? '0'+str0[2]:str0[2];

            var date1 = GetDateStr(1);//明天
            var str1=date1.split("-");
            str1[1]=str1[1].length == 1 ? '0'+str1[1]:str1[1];
            str1[2]=str1[2].length == 1 ? '0'+str1[2]:str1[2];

            var date2 = GetDateStr(2);//后天
            var str2=date2.split("-");
            str2[1]=str2[1].length == 1 ? '0'+str2[1]:str2[1];
            str2[2]=str2[2].length == 1 ? '0'+str2[2]:str2[2];

            let minute = m;
            if (minute < 10){
                minute = "0" + m;
            }
            if(Y == str3[0] && M == str3[1] && D == str3[2]){
                return "昨天"+ " "+h+":"+minute;
            }else if(Y == str0[0] && M == str0[1] && D == str0[2]){
                return "今天"+ " "+h+":"+minute;
            }else if(Y == str1[0] && M == str1[1] && D == str1[2]){
                return "明天"+ " "+h+":"+minute;
            }else if(Y == str2[0] && M == str2[1] && D == str2[2]){
                return "后天"+ " "+h+":"+minute;
            }else{
                return M +'月'+D+'日'+' '+h+":"+ minute;
            }
        }
    }catch (e) {

    }
}
let GetDateStr = function(AddDayCount) {
    var dd = new Date();
    dd.setDate(dd.getDate()+AddDayCount);//获取AddDayCount天后的日期
    var y = dd.getFullYear();
    var m = dd.getMonth()+1;//获取当前月份的日期
    var d = dd.getDate();
    return y+"-"+m+"-"+d;
}



//防止同一个消息重复提示
var IMSHOW = {};
let clearIMData = function(data){
    try {
        if(data && data.userId && data.timestamp){
            let id  = data.userId + 'Im' + data.timestamp;
            IMSHOW[id] = null;
        }
    }catch (e) {

    }
}

exports.initIMData = function(){
    storage.getItem(
        'ImUnReadTopPush',
        (error, str) => {
            try{
                IMSHOW = JSON.parse(str);
            }catch(e){
            }
        }
    );
}

exports.imNotAgain = function (data) {
    try {
        if(data && data.userId && data.timestamp){
            let id  = data.userId + 'Im';
            if(!IMSHOW){
                IMSHOW = {};
            }
            if(IMSHOW[id]){
                if(IMSHOW[id] < data.timestamp){
                    IMSHOW[id] = data.timestamp;
                    let saveData = JSON.stringify(IMSHOW);
                    storage.setItem("ImUnReadTopPush",saveData);
                    return true;
                }else{
                    return false;
                }
            }else{
                IMSHOW[id] = data.timestamp;
                let saveData = JSON.stringify(IMSHOW);
                storage.setItem("ImUnReadTopPush",saveData);
                return true;
            }
        }else{
            return false;
        }
    }catch (e) {
        return false;
    }

}

//订单数据处理
exports.dealOrderData = function (data) {
    let d = data;
    d.title = '您有新的订单状态';
    try{
        if(data){
            let role = data.role;
            if(role){
                if(role == 'store'){
                    let status = data.status;
                    d.mqType = 'order_merchant';
                    if(status != null && status != undefined){
                        let productName = data.productName;
                        let statusName = data.statusName;
                        if(status == 2){
                            d.title = '您有新的订单请求，请及时受理';
                        }else if(status == 2){
                            d.title = '您有一笔订单已完成';
                        }else{
                            d.title = '您有新的订单状态';
                        }
                        if(productName && statusName){
                            if(productName.length >10){
                                productName = productName.substring(0,9)+"..";
                            }
                            d.content = '订单'+"["+ productName +"]"+'等待待处理'
                        }
                    }
                }else{
                    let status = data.status;
                    d.mqType = 'order_customer';
                    if(status != null && status != undefined){
                        let productName = data.productName;
                        let statusName = data.statusName;
                        if(status == 2){
                            d.title = '您的订单已生成';
                        }else if(status == 2){
                            d.title = '您的订单已完成';
                        }else{
                            d.title = '您有新的订单状态';
                        }
                        if(productName && statusName){
                            if(productName.length >10){
                                productName = productName.substring(0,9)+"..";
                            }
                            d.content = '订单'+"["+ productName +"]"+'已生成'
                        }
                    }
                }
            }

        }
    }catch (e) {
    }
    return d;
}

//订单数据处理
exports.dealOrderTrackingData = function (data) {
    let d = data;
    d.title = '您购买的商品已成功发货！';
    try{
        if(data){
            let role = data.role;
            if(role){
                if(role == 'store'){
                    d.mqType = 'order_merchant';
                    let productName = data.productName;
                    let statusName = data.statusName;
                    if(productName && statusName){
                        if(productName.length >10){
                            productName = productName.substring(0,9)+"..";
                        }
                        d.content = "["+ productName +"]"+'成功发货'
                    }
                }else{
                    d.mqType = 'order_customer';
                    let productName = data.productName;
                    let statusName = data.statusName;
                    if(productName && statusName){
                        if(productName.length >10){
                            productName = productName.substring(0,9)+"..";
                        }
                        d.content = "["+ productName +"]"+'已发货'
                    }
                }
            }

        }
    }catch (e) {
    }
    return d;
}

//订单数据处理
exports.dealOrderFinishData = function (data) {
    let d = data;
    d.title = '您的订单已完成';
    try{
        if(data){
            let role = data.role;
            if(role){
                if(role == 'store'){
                    d.mqType = 'order_merchant';
                    let productName = data.productName;
                    let statusName = data.statusName;
                    if(productName && statusName){
                        if(productName.length >10){
                            productName = productName.substring(0,9)+"..";
                        }
                        d.content = "["+ productName +"]"+'订单已完成'
                    }
                }else{
                    d.mqType = 'order_customer';
                    let productName = data.productName;
                    let statusName = data.statusName;
                    if(productName && statusName){
                        if(productName.length >10){
                            productName = productName.substring(0,9)+"..";
                        }
                        d.content = "["+ productName +"]"+'订单已完成'
                    }
                }
            }

        }
    }catch (e) {
    }
    return d;
}


//动态数据处理
exports.dealNewsData = function (data) {
    let d = data;
    try{
        if(d){
            d.name = data.merchantName;
        }
    }catch (e) {
    }
    return d;
}

//名片数据处理
//动态数据处理
exports.dealClerkData = function (data) {
    let d = data;
    try{
        if(d){
            d.mqType = 'clerk_apply';
            d.headimg = data.bgUrl;
            if(d.type){
                if(d.type == 'clerkApply'){
                    d.title = '您有新的名片申请！';
                }else if(d.type == 'clerkApplyAgree'){
                    d.title = '名片申请拒绝！';
                }else if(d.type == 'clerkApplyDisAgree'){
                    d.title = '名片申请通过！';
                }
            }
        }
    }catch (e) {
    }
    return d;
}


exports.fen2yuan = function (data) {
    return coreUtil.fen2yuan(data);
}
