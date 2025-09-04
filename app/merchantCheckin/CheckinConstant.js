import Toast from "react-native-root-toast";
import {DeviceEventEmitter, NativeModules, PermissionsAndroid, Platform} from 'react-native';
import util from "../core/util";
import * as RequestPermissionAndroid from "../RequestPermissionAndroid";

var getCheckinTypeStrFunc = function (type) {
    var merchantName = '企业';
    if (type == CheckinConstant.merchant) {
        merchantName = '企业';
    }else if (type == CheckinConstant.channel) {
        merchantName = '品牌';
    }else if (type == CheckinConstant.channelPro) {
        merchantName = '品牌专业版';
    }else if (type == CheckinConstant.personal365) {
        merchantName = '企业';
    }else if (type == CheckinConstant.personal365store) {
        merchantName = '企业';
    }else if (type == CheckinConstant.official) {
        merchantName = '';
    }else if (type == CheckinConstant.ultimate) {
        merchantName = '品牌旗舰店';
    }else if (type == CheckinConstant.mainStore) {
        merchantName = '智控旗舰店';
    }else if (type == CheckinConstant.branchStore) {
        merchantName = '智控分店';
    }
    return {merchantName:merchantName};
}

//判断入驻类型
var getCheckinTypeFunc = function (merchantData) {
    if (merchantData) {
        return merchantData.merchantType;
    }
    return CheckinConstant.merchant;
}

//判断merchant是否需要身份证, 返回0需要身份证
var isMerchantNatureFunc = function (merchantData) {
    if (merchantData && merchantData.merchantType == CheckinConstant.merchant && merchantData.nature == 0) {
        return 0;
    }
    return 1;
}

var getItemsAuditStatusArrFunc = function (data) {
    if (!data) {
        return [];
    }
    return [data.natureAudit, data.headimgAudit, data.albumBgAudit, data.nameAudit, data.shortNameAudit, data.tagCodeAudit, data.addrAudit, data.inchargeAudit, data.inchargePhoneAudit, data.docsAudit];
}

//计算分步支付到期时间
var getPayStepEndTimeFunc = function (createTime) {
    let endTime = new Date().getTime();
    if (createTime) {
        endTime = createTime + 7 * 24 * 60 * 60 * 1000;
    }
    return endTime;
};

var stepTypeJumpPageFunc = function (payStepInfo) {
    if (payStepInfo) {
        if (payStepInfo.status !== 1) {
            if (payStepInfo.stepType == CheckinConstant.stepDeposit) {
                Toast.show('您有未支付的线下支付订单', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                DeviceEventEmitter.emit('NavView',{func:'navigate', name:'CorporateAccountInformation'});
            }
            if (payStepInfo.stepType == CheckinConstant.stepOfflineOnce) {
                Toast.show('您有未支付的线下支付订单', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                DeviceEventEmitter.emit('NavView',{func:'navigate', name:'CorporateAccountInformation'});
            }
            if (payStepInfo.stepType == CheckinConstant.stepOnlineMore) {
                Toast.show('您有未完成的线上支付订单', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                DeviceEventEmitter.emit('NavView',{func:'navigate', name:'PaymentStepInfo'});
            }
        }
    }
}
var openIdCardCameraFunc = async (bIsFront, func) => {
    if(Platform.OS == "android"){
        const granted = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
            PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
            PermissionsAndroid.PERMISSIONS.CAMERA,
        ])
        if (granted['android.permission.WRITE_EXTERNAL_STORAGE'] === PermissionsAndroid.RESULTS.GRANTED && granted['android.permission.READ_EXTERNAL_STORAGE'] === PermissionsAndroid.RESULTS.GRANTED) {
            if(granted['android.permission.CAMERA'] != PermissionsAndroid.RESULTS.GRANTED){
                util.AlertDialog("相机权限被禁止","请在-应用设置-权限-中，开启相机权限，否则无法使用该功能,开启后关闭并重新打开该功能",()=>{
                    NativeModules.OpenSettings.openNetworkSettings(data => {
                    })
                })
            }else{
                DeviceEventEmitter.emit('NavView', {func: 'navigate', name: 'CheckInIdCardCamera', options: {bIsFront:bIsFront, onPress:func}});
            }

        } else {
            util.AlertDialog('存储权限被禁止',"请在-应用设置-权限-中，开启存储权限，否则无法使用该功能,开启后关闭并重新打开该功能",()=>{
                NativeModules.OpenSettings.openNetworkSettings(data => {
                })
            })
        }
    }else{
        util.iosPermissionsToDetect('Camera',()=>{
        },(access)=>{
            if(access){
                DeviceEventEmitter.emit('NavView', {func: 'navigate', name: 'CheckInIdCardCamera', options: {bIsFront:bIsFront, onPress:func}});
            }
        });
    }
}

const CheckinConstant = {
    merchant:'merchant',     //企业 nature:0 传身份证，1 传营业执照
    channel:'channel',      //渠道
    channelPro:'channelPro',      //渠道
    personal365:'365',     //个人   365版入驻
    personal365store:'365store',     //个人   365小店
    official:'official',       //公共事务
    ultimate:'ultimate',       //品牌旗舰店
    mainStore:'mainStore',       //智控旗舰店
    branchStore:'branchStore',       //智控分店
    stepOnlineMore:'stepOnlineMore',       //在线多次支付
    stepOnlineOnce:'stepOnlineOnce',       //在线一次支付
    stepDeposit:'stepDeposit',              //定金支付，先线上在线下
    stepOfflineOnce:'stepOfflineOnce',       //线下一次支付
    getCheckinTypeStr:getCheckinTypeStrFunc,
    auditStatusNot:0,    //未审核
    auditStatusFail:-1,    //审核不通过
    auditStatusPass:1,    //审核通过
    auditStatusProgress:2,    //审核中
    getItemsAuditStatusArr:getItemsAuditStatusArrFunc,
    getPayStepEndTime:getPayStepEndTimeFunc,
    getCheckinType:getCheckinTypeFunc,
    stepTypeJumpPage:stepTypeJumpPageFunc,          //未完成的支付跳转
    openIdCardCamera:openIdCardCameraFunc,          //身份证拍照跳转
    isMerchantNature:isMerchantNatureFunc,          //merchant类型是否需要身份证
}

export default CheckinConstant;

