import React from 'react'
import {
    View,
    Image,
    TouchableOpacity,
    Platform, 
    StyleSheet
} from 'react-native'

import Toast from "react-native-root-toast"
//import AnalyticsUtil from "../../../AnalyticsUtil"

import RedBadge from '../../../component/RedBadge'
import CheckinConstant from "../../../merchantCheckin/CheckinConstant"

import Display from "../../../core/Display"
import styles from "../../../core/styles"
import api from "../../../core/api"
import press from "../../../core/press"
import util from "../../../core/util"
import { MERCHANT_STATUS_NOT, MERCHANT_STATUS_LOGOUT } from "../../../core/util/MerchantTypeConstant"

const canEnterMerchantMgr = (isMerchantCheckIn) => {
    // 1、入驻状态能进后台
    // 2、缴费未完成状态也能进后台，后面决定还是不能进
    if (api.d.user) {
        if (isMerchantCheckIn) {
            return true
        }
    }
}

// 暂时全部默认是入驻的入口
const navMinNerchang = ({ navRouter, isMerchantCheckIn }) => {
    if (api.d.user) {
        // 操作埋点
        if (canEnterMerchantMgr(isMerchantCheckIn)) {
            // 跳转企业后台管理页
            navRouter({ key: 'MineMerchantManage' })
        } else {
            // 判断是否跳转线下支付
            // let user = api.d.user
            // if (user.stepInfo && user.stepInfo.status !== 1) {
            //     if (user.stepInfo.stepType == CheckinConstant.stepOfflineOnce || user.stepInfo.stepType == CheckinConstant.stepDeposit) {
            //         Toast.show('您有未支付的线下支付订单', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            //         navRouter({ key: 'CorporateAccountInformation' })
            //     } else if (user.stepInfo.stepType == CheckinConstant.stepOnlineMore || user.stepInfo.stepType == CheckinConstant.stepOnlineOnce) {
            //         Toast.show('您有未完成的线上支付订单', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            //         navRouter({ key: 'PaymentStepInfo', options: { payCompleteFunc: () => { navRouter({ key: 'CheckinPictureExample' }) } } })
            //     }
            //     return
            // }
            // 跳转入驻页面
            util.merchantCheckInPage()
        }
    }
}


const ImageMerchantManager = () => {
    const user = api.d.user
    if (!user) return null

    const { merchantType, merchantTypeStatus } = user
    let merchantLogo = <Image style={curStyle.merchantLevelImage} source={require('../images/entryMerchant.png')}></Image>

    // if( !user || !user.merchantType || merchantTypeStatus !== MERCHANT_STATUS_NOT || merchantTypeStatus !== MERCHANT_STATUS_LOGOUT) { // 权宜之计，正常企业不出现这个问题
    //     return null
    // }
    if (!user || (user && !user.merchantType)) {
        // ios商城审核需要隐藏入驻入口
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            merchantLogo = null
        }
        return merchantLogo
    }
    if (merchantTypeStatus === MERCHANT_STATUS_NOT || merchantTypeStatus === MERCHANT_STATUS_LOGOUT) {
        merchantLogo = <Image style={curStyle.merchantLevelImage} source={require(`../images/entryMerchant.png`)}></Image>
    }
    else if (user.merchantTagCode && util.IsOfficeMerchant(user.merchantTagCode)) {
        return null
        // merchantLogo = <Image style={curStyle.merchantLevelImage} source={require('../images/office_merchant_mgr.png')}></Image>
    }
    else {
        const OTHER_MERCHANT_TYPE = {
            'merchant': <Image style={curStyle.merchantLevelImage} source={require(`../images/merchant.png`)}></Image>,
            'channel': <Image style={curStyle.merchantLevelImage} source={require(`../images/channel.png`)}></Image>,
            'channelPro': <Image style={curStyle.merchantLevelImage} source={require(`../images/channel.png`)}></Image>,
            'ultimate': <Image style={curStyle.merchantLevelImage} source={require(`../images/ultimate.png`)}></Image>,
            'mainStore': <Image style={curStyle.merchantLevelImage} source={require(`../images/branchStore.png`)}></Image>,
            'branchStore': <Image style={curStyle.merchantLevelImage} source={require(`../images/branchStore.png`)}></Image>,
            'official': <Image style={curStyle.merchantLevelImage} source={require(`../images/merchant.png`)}></Image>,
            '365': <Image style={curStyle.merchantLevelImage} source={require(`../images/merchant.png`)}></Image>,
            '365store': <Image style={curStyle.merchantLevelImage} source={require(`../images/merchant.png`)}></Image>,
        }
        if (OTHER_MERCHANT_TYPE[merchantType]) {
            return null // 企业状态正常的话，暂时是不显示这个入口
            // merchantLogo = OTHER_MERCHANT_TYPE[merchantType]
        }
    }
    return merchantLogo
}

const EnterBusiness = ({ data }) => {
    const {bShowMerchantManagerUnRead, navRouter, isMerchantCheckIn} = data
    
    return (
        <TouchableOpacity 
            style={[styles.line, styles.middle, styles.center, curStyle.wrap]} 
            onPress={press.onLogin(navMinNerchang, { navRouter: navRouter, isMerchantCheckIn: isMerchantCheckIn })}>
            <View style={[styles.line, styles.middle]}>
                <ImageMerchantManager />
                {
                    bShowMerchantManagerUnRead ?
                        <RedBadge type={'circle'} count={1} propsStyles={{
                            top: Display.w1(16),
                            right: Display.w1(20),
                        }} /> : null
                }
            </View>
        </TouchableOpacity>
    )
}

export default EnterBusiness

const curStyle = StyleSheet.create({
    wrap: {
        marginTop: Display.w1(16)
    },
    rightBox: {
        height: Display.w1(44),
    },
    box: {
        paddingHorizontal: Display.w1(16),
        paddingTop: Display.w1(44)
    },
    // 用户基本信息
    infoBox: {
        marginLeft: Display.w1(12)
    },
    nickNameFont: {
        color: '#000000',
        fontWeight: '600'
    },
    telFont: {
        fontSize: util.displayFontSizeLock(12), color: '#FFFFFF',
        marginTop: Display.w1(4)
    },
    // 三个按钮
    buttonBox: {
        justifyContent: 'space-around',
        marginTop: Display.w1(20),
        marginBottom: Display.w1(16)
    },
    buttonFontBox: {
        justifyContent: 'center'
    },
    buttonNumFont: {
        fontSize: util.displayFontSizeLock(16),
        color: '#37424D',
        textAlign: 'center'
    },
    buttonNameFont: {
        fontSize: util.displayFontSizeLock(12),
        color: '#808080',
        marginTop: Display.w1(4),
        textAlign: 'center'
    },
    // enter
    posterBox: {
        width: 8,
        height: 8,
        top: Display.w1(8),
        right: Display.w1(8),
        position: 'absolute',
        borderRadius: 4,
    },
    enterStateImgBox: {
        marginLeft: Display.w1(15), resizeMode: 'contain', height: Display.w1(24)
    },
    // merchant Level
    merchantLevelImage: { resizeMode: 'contain', width: Display.w1(343), height: Display.w1(60) }
})
