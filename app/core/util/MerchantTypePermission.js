//MerchantTypePermission
/*
* merchantType = merchant企业商家/channel品牌厂家/ultimate品牌旗舰店/mainStore智控旗舰店/branchStore智控分店
* merchantTypeStatus = -1待支付/0已注销/1已入驻/2待审核/3已过期
* */

import Toast from "react-native-root-toast";
import { DeviceEventEmitter } from 'react-native';
import api from '../api';
import CheckinConstant from "../../merchantCheckin/CheckinConstant";
import MerchantTypeConstant from "./MerchantTypeConstant"


const MERCHANT_STATUS_NOT = MerchantTypeConstant.MERCHANT_STATUS_NOT;
const MERCHANT_STATUS_PSAA = MerchantTypeConstant.MERCHANT_STATUS_PSAA;
const MERCHANT_STATUS_AUDIT = MerchantTypeConstant.MERCHANT_STATUS_AUDIT;
const MERCHANT_STATUS_PASTDUE = MerchantTypeConstant.MERCHANT_STATUS_PASTDUE;
const MERCHANT_STATUS_FAIL = MerchantTypeConstant.MERCHANT_STATUS_FAIL;
const MERCHANT_STATUS_LOGOUT = MerchantTypeConstant.MERCHANT_STATUS_LOGOUT;

/**
 * 当前版本
 */
const MERCHANT_TYPE = ['365', '365store', 'official', 'merchant', 'channel', 'channelPro', 'ultimate', 'mainStore', 'branchStore']
exports.isCurrentMerchantType = (data) => {
    return MERCHANT_TYPE.includes(data)
}

const MERCHANT_TYPE_NAME_MAP = {
    '365': '智能名片',
    '365store': '智能小店',
    'merchant': '企业',
    'official': '公共事务',
    'channel': '品牌厂家',
    'channelPro': '品牌厂家专业版',
    'ultimate': '品牌旗舰店',
    'mainStore': '智控旗舰店',
    'branchStore': '智控分店',
}

const MerchantPermission = {
    '365': ['365'],
    '365store': ['365store'],
    'merchant': ['365store', 'merchant'],
    'channel': ['365store', 'merchant', 'channel'],
    'channelPro': ['365store', 'merchant', 'channel', 'channelPro'],
    'ultimate': ['365store', 'merchant', 'channel', 'ultimate'],
    'mainStore': ['365store', 'merchant', 'channel', 'ultimate', 'mainStore'],
    'branchStore': ['branchStore'],
    'official': ['official'],
    // 'alliance': ['alliance'], // 异业联盟店，不属于入驻企业的范围，只能在小程序上使用
}

exports.getMerchantTypeName = function (merchantType) {
    if (MERCHANT_TYPE_NAME_MAP[merchantType]) {
        return MERCHANT_TYPE_NAME_MAP[merchantType];
    }
    return '企业'
}

const isMerchantCheckIn = function () {
    if (api.d.user) {
        let merchantTypeStatus = api.d.user.merchantTypeStatus;
        if (api.d.user.merchantType && MERCHANT_TYPE.includes(api.d.user.merchantType)) {
            if (merchantTypeStatus == MERCHANT_STATUS_PSAA || merchantTypeStatus == MERCHANT_STATUS_AUDIT || merchantTypeStatus == MERCHANT_STATUS_PASTDUE || merchantTypeStatus == MERCHANT_STATUS_FAIL) {
                return true
            }
        }
    }
    return false;
}
exports.isMerchantCheckIn = isMerchantCheckIn

// 是否已经购买了365只能名片
const isSale365 = () => {
    return api.d.user && api.d.user.assetMark && (api.d.user.assetMark === 'data_analysis')
}

exports.isSale365 = isSale365

// 365小店且没有购买了365智能名片: 隐藏名片列表中领取名片的入口
function is365StoreSale365() {
    return (api.d.user && api.d.user.merchantType === CheckinConstant.personal365store) && !isSale365()
}
exports.is365StoreSale365 = is365StoreSale365

// 企业是否有审核通知
exports.hasGroupApplyPermission = () => {
    if (!api.d.user) {
        return false;
    }
    let merchantType = api.d.user.merchantType;
    if (merchantType == 'branchStore') {
        return true;
    } else {
        return merchantHavePermission(merchantType, CheckinConstant.merchant);
    }
}

// 判断当前企业是否有该级别权限 merchantType:当前企业类型， permissionType：期望企业类型
function merchantHavePermission(merchantType, permissionType) {
    if (MerchantPermission[merchantType]) {
        let permissionTypeList = MerchantPermission[merchantType]
        return permissionTypeList.includes(permissionType)
    }

    return false;
}
exports.merchantHavePermission = merchantHavePermission;

// 企业是否有雷达权限
exports.hasRaderPermission = (merchantType) => {
    if (merchantType == 'branchStore') {
        return true;
    } else {
        return merchantHavePermission(merchantType, CheckinConstant.ultimate);
    }
}

// 企业是否能代理货源
exports.hasProductSourceAgentPermission = (merchantType) => {
    if (merchantType == 'branchStore') {
        return true;
    } else {
        return merchantHavePermission(merchantType, CheckinConstant.merchant);
    }
}

// IM权限
exports.hasIMPermission = (merchantType) => {
    if (merchantType == 'branchStore') {
        return true;
    } else {
        return merchantHavePermission(merchantType, CheckinConstant.merchant);
    }
}

// 直播权限
exports.hasLivePermission = (merchantType) => {
    if (merchantType == 'branchStore') {
        return true;
    } else {
        return merchantHavePermission(merchantType, CheckinConstant.merchant);
    }
}
// 判断是否能够去往数据分析界面
const AUTO_NAV_STATICE = ['365', 'ultimate', 'mainStore', 'branchStore']
exports.hasiNavStaticeAuth = (currentMerchantLevel) => {
    return AUTO_NAV_STATICE.includes(currentMerchantLevel)
}

// 判断是否能够进入智控地图界面
const AUTO_NAV_STOREMAP = ['mainStore', 'branchStore']
exports.hasNavMainStoreMap = (currentMerchantLevel) => {
    return AUTO_NAV_STOREMAP.includes(currentMerchantLevel)
}

//是否能升级
exports.merchantCanUpgrade = () => {
    if (api.d.user && api.d.user.myMerchant) {
        return api.d.user.myMerchant.upgradeAble;
    }
    return false;
}

// 是否能够购买365
exports.hasPersisionBuy365 = () => {
    const user = api.d.user
    if (!user) return false
    // if (!isMerchantCheckIn()) return false
    console.warn('user.myBuy365:', user.myBuy365)
    if (!user.myBuy365) return false
    return true
}

// 是否有预充值
exports.hasPersisionMemberRecharge = (merchantType) => {
    if (merchantType == '365store') {
        return false;
    } else {
        return true;
    }
}

/** 
 * 企业状态是否正常
 */
const TYPE_ARRAY = [-1, 0, 1, 2, 3]
exports.isMerchantStatusAble = (data) => {
    if (data === 1) {
        return true
    } else {
        return false
    }
}

// 是否有视频广场
exports.hasPersisionShortVideo = (merchantType) => {
    if (merchantType == '365') {
        return false;
    } else {
        return true;
    }
}
