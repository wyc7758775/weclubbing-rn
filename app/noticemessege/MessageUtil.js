import {DeviceEventEmitter} from "react-native";
import CheckinConstant from "../merchantCheckin/CheckinConstant";
import * as api from "../core/api";
import Toast from "react-native-root-toast";
import util from "../core/util";
/**
 * 体验入驻跳转，已经入驻不能再使用入驻优惠券，续费只能升级续费，不能降级，升级只能往上升
 * @param data
 */
exports.jumpCheckin = function (data) {
    if(data && data.channel && data.code){
        let type = data.channel.toLowerCase();
        let options = {};
        options.ticketCode = data.code;
        options.increaseServiceCode = data.serviceCode;
        options.increaseServiceName = '公域流量功能';
        let user = api.d.user;

        let isMerchant = 0;
        let ischannel = 0;
        let isUltimate = 0;
        if(user){
            isMerchant = user.merchant;
            ischannel = user.channel;
            isUltimate = user.ultimate;
        }

        switch (type) {
            case 'channel.checkin':
                if(isMerchant == 0){
                    options.checkinType = CheckinConstant.channel;
                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MerchantEnter", options:options});
                }else{
                    util.AlertDialogNotice("跳转提示",'您已经是入驻企业，不能重复入驻！')
                    //Toast.show('您已经是入驻企业，不能重复入驻！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }

                break;
            case 'channel.renew':
                if(isUltimate != 0){
                   util.AlertDialogNotice("跳转提示",'您已经是旗舰企业身份，请使用旗舰续费优惠券！')

                   //Toast.show('您已经是旗舰企业身份，请使用旗舰续费优惠券！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }else if(isMerchant == 0){
                   util.AlertDialogNotice("跳转提示",'您还不是企业身份，请入驻企业后再续费！')
                }else{
                    util.merchantRenewPage(options);
                }
                break;
            case 'channel.upgrade':
                if(ischannel != 0){
                    util.AlertDialogNotice("跳转提示",'您已经是品牌企业身份，不需要再升级为品牌企业！')

                    //Toast.show('您已经是品牌企业身份，不需要再升级为品牌企业！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }else if(isUltimate != 0){
                    util.AlertDialogNotice("跳转提示",'您已经是旗舰企业身份，不需要再升级为品牌企业！')

                    //Toast.show('您已经是旗舰企业身份，不需要再升级为品牌企业！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }else if(isMerchant == 0){
                    util.AlertDialogNotice("跳转提示",'您还不是企业身份，请入驻企业后再升级！')
                }else{
                    options.checkinType = CheckinConstant.channel;
                    util.merchantUpgradePage({checkinType:CheckinConstant.channel, ticketCode:data.code});
                }
                break;
            case 'merchant.checkin':
                if(isMerchant == 0){
                    options.checkinType = CheckinConstant.merchant;
                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MerchantEnter", options:options});
                }else{
                    util.AlertDialogNotice("跳转提示",'您已经是入驻企业，不能重复入驻！')
                    //Toast.show('您已经是入驻企业，不能重复入驻！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
                break;
            case 'merchant.renew':
                if(ischannel != 0){
                    util.AlertDialogNotice("跳转提示",'您已经是品牌企业身份，请使用品牌续费优惠券！')

                    //Toast.show('您已经是品牌企业身份，请使用品牌续费优惠券！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }else if(isUltimate != 0){
                    util.AlertDialogNotice("跳转提示",'您已经是旗舰企业身份，请使用旗舰续费优惠券！')

                   // Toast.show('您已经是旗舰企业身份，请使用旗舰续费优惠券！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }else if(isMerchant == 0){
                    util.AlertDialogNotice("跳转提示",'您还不是企业身份，请入驻企业后再续费！')
                }else{
                    util.merchantRenewPage(options);
                }

                break;
            case 'ultimate.checkin':
                if(isMerchant == 0){
                    options.checkinType = CheckinConstant.ultimate;
                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MerchantEnter", options:options});
                }else{
                    util.AlertDialogNotice("跳转提示",'您已经是入驻企业，不能重复入驻！')
                    //Toast.show('您已经是入驻企业，不能重复入驻！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
                break;
            case 'ultimate.renew':
                if(isMerchant == 0){
                    util.AlertDialogNotice("跳转提示",'您还不是企业身份，请入驻企业后再续费！')
                }else{
                    util.merchantRenewPage(options);
                }
                break;
            case 'ultimate.upgrade':
                if(isUltimate != 0){
                    util.AlertDialogNotice("跳转提示",'您已经是旗舰企业身份，不需要再升级为旗舰企业！')
                    //Toast.show('您已经是旗舰企业身份，不需要再升级为旗舰企业！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }else if(isMerchant == 0){
                    util.AlertDialogNotice("跳转提示",'您还不是企业身份，请入驻企业后再升级！')
                }else{
                    util.merchantUpgradePage({checkinType:CheckinConstant.ultimate});
                }
                break;
        }
    }

}