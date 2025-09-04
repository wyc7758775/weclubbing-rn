import React from 'react'
import { View, TouchableOpacity, StyleSheet, Image, ImageBackground, Platform } from 'react-native'
import TextView from '../../../../component/TextView'
import styles from '../../../../core/styles'
import Display from '../../../../core/Display'
import util from '../../../../core/util'
import MerchantTypePermission from "../../../../core/util/MerchantTypePermission"
import api from '../../../../core/api'
import { MERCHANT_ROLE, MERCHANT_ROLE_MAP, MERCHNER_TYPE } from '../../assets/contants'
import MerchantTypeConstant from "../../../../core/util/MerchantTypeConstant"


/*
* 弹框应该是脱离这个界面的
*/

const DropDown = ({ data, isShowFilter, currentMerchantsType }) => {
    const { handleDrop, currentMerchantName, handleExchange, currentMerchant, navRouter } = data
    const { role, merchantType, official, status } = currentMerchant
    if (!Object.keys(currentMerchant).length) return null
    if (!MERCHANT_ROLE_MAP.includes(role)) return null

    const { merchant_bg, merchantType_name } = MERCHNER_TYPE[merchantType]
    const { role_bg, role_name } = MERCHANT_ROLE[role]

    function isMine() {
        return role === 'merchant_owner'
    }

    function MerchantTypeIcon() {
        if (isShowFilter) return null
        const TempBg = isMine() ? merchant_bg : (role_bg || '')
        const TempName = isMine() ? merchantType_name : (role_name || '')

        if (status === MerchantTypeConstant.MERCHANT_STATUS_AUDIT) return null

        const fontStyles = merchant_bg ? {} : { color: global_mainColor.mainColor }

        return (
            <ImageBackground
                resizeMode={'stretch'}
                style={[curStyle.TagBgBox, styles.line, styles.centerView]}
                source={TempBg}>
                <TextView style={[curStyle.tagFont, styles.centerView, fontStyles, { paddingLeft: Display.w1(12) }]}>{TempName}</TextView>
            </ImageBackground>
        )
    }

    function IconQR() {
        if (!isMine() || isShowFilter) return null
        if (status === MerchantTypeConstant.MERCHANT_STATUS_AUDIT || (api.d.user && api.d.user.merchantType === '365')) return null

        return (
            <TouchableOpacity style={[styles.absolute, { right: 0, top: 0 }]} onPress={() => navRouter({
                key: 'EnterpriseQrCodeByMerchant'
            })}>
                <Image resizeMode={'contain'} style={curStyle.iconImgBox} source={require('../../images/merchant_QR.png')} />
            </TouchableOpacity>
        )
    }

    function DropTitle() {
        const otherStyles = isShowFilter || true ? { maxWidth: Display.w1(320) } : { maxWidth: Display.w1(160) }
        const dropTitleStyles = !isShowFilter && false ? { paddingLeft: Display.w1(16) } : {}
        const warpStyles = !isShowFilter ? { paddingBottom: Display.w1(16) } : {}

        return (
            <TouchableOpacity
                activeOpacity={0.9}
                onPress={handleDrop}
                style={[styles.line, styles.middle, styles.between, styles.bottom, styles.relative, curStyle.DropTitleBox, warpStyles]}
            >
                <View style={[styles.line, styles.middle, { flexWrap: 'wrap' }]}>
                    <TextView numberOfLines={2} style={[curStyle.titleFont, otherStyles, dropTitleStyles]}>
                        {util.filter365Name(currentMerchantName)}
                    </TextView>
                    <Image
                        resizeMode={'contain'}
                        style={{ width: Display.w1(8), height: Display.w1(8), marginRight: Display.w1(7) }} source={require('../../images/triangle_pulldown.png')}
                    />
                    {MerchantTypeIcon()}
                </View>
                {IconQR()}
            </TouchableOpacity>
        )
    }

    function SubNameView() {
        const { tagName, checkInET, checkInST } = currentMerchant

        const { year, month, day, timeTypeText } = getCheckInSt(checkInET, checkInST)

        if (role !== 'merchant_owner' || isShowFilter) return null

        if (status === MerchantTypeConstant.MERCHANT_STATUS_AUDIT) return null

        return (
            <View style={[styles.line, styles.middle, curStyle.subBox, { paddingBottom: official ? Display.w1(16) : 0 }]}>
                <TextView style={[curStyle.subNameFont]}>{tagName || '商家类别'} </TextView>
                <View style={curStyle.lineBox}></View>
                <TextView style={[curStyle.subNameFont]}>{timeTypeText}:{`${year}年${month}月${day}日`}</TextView>
            </View>
        )
    }
    function getCheckInSt(checkInET, CheckInSt) {
        let year, month, day

        let noEmptyTime = checkInET || CheckInSt
        if (noEmptyTime) {
            let dateObj = new Date(noEmptyTime)
            year = dateObj.getFullYear()
            month = dateObj.getMonth() + 1
            day = dateObj.getDate()
        }

        const timeTypeText = checkInET ? '到期时间' : '入驻时间'

        return {
            year, month, day, timeTypeText
        }
    }

    function FilterView() {
        if (!isShowFilter) return null
        const activeBoxStyles = {
            backgroundColor: '#F8F8F8'
        }
        const activeFontStyles = {
            color: '#27292B'
        }

        return (
            <View style={[styles.line, styles.middle, curStyle.filterBox]}>
                <TouchableOpacity style={[curStyle.filterItemTouch, styles.centerView,
                currentMerchantsType === '高级管理' ? {} : activeBoxStyles
                ]} onPress={() => handleExchange('高级管理')}>
                    <TextView style={[curStyle.filterFont,
                    currentMerchantsType === '高级管理' ? {} : activeFontStyles
                    ]}>店铺数据</TextView>
                </TouchableOpacity>
                <TouchableOpacity style={[curStyle.filterItemTouch, styles.centerView,
                currentMerchantsType === '普通管理' ? {} : activeBoxStyles
                ]} onPress={() => handleExchange('普通管理')}>
                    <TextView style={[curStyle.filterFont,
                    currentMerchantsType === '普通管理' ? {} : activeFontStyles
                    ]}>合伙人数据</TextView>
                </TouchableOpacity>
            </View>
        )
    }

    function UpgradeMerchant() {
        if (role !== 'merchant_owner' || isShowFilter || official) return null

        if (!MerchantTypePermission.merchantCanUpgrade()) return null

        if (Platform.OS === "ios" && api.d.event_hidden == 1) return null

        return (
            <TouchableOpacity
                style={[styles.centerView, curStyle.upgradeBox]}
                onPress={
                    () => navRouter({
                        key: 'MerchantUpgrade'
                    })}
            >
                <Image
                    style={{ width: Display.w1(24), height: Display.w1(24), resizeMode: 'stretch' }}
                    source={require('../../images/icon_locking.png')}
                />
                <TextView style={curStyle.upgradeFont}>
                    升级您的店铺，解锁更多新功能哦~
                </TextView>
            </TouchableOpacity>
        )
    }

    function ContentView() {

        return (
            <React.Fragment>
                {DropTitle()}
                {SubNameView()}
                {FilterView()}
                {UpgradeMerchant()}
            </React.Fragment>
        )
    }

    return ContentView()
}


export default DropDown

const curStyle = StyleSheet.create({
    DropTitleBox: {
        minHeight: Display.w1(34),
        // paddingHorizontal: Display.w1(20),
        width: Display.w1(343),
        paddingTop: Display.w1(16),
        paddingLeft: Display.w1(16)
    },
    titleFont: {
        fontSize: util.displayFontSizeLock(14),
        color: '#27292B',
        fontWeight: '900',
        paddingRight: Display.w1(3),
        // maxWidth: Display.w1(160)
    },
    filterBox: {
        paddingHorizontal: Display.w1(12),
        paddingVertical: Display.w1(16)
    },
    filterItemTouch: {
        paddingHorizontal: Display.w1(8),
        height: Display.w1(28),
        borderRadius: Display.w1(14),
        backgroundColor: 'rgba(46,109,255, 0.1)',
        marginRight: Display.w1(16)
    },
    filterFont: {
        fontSize: util.displayFontSizeLock(15),
        color: '#2E6DFF'
    },
    iconImgBox: {
        width: Display.w1(33),
        height: Display.w1(30),
        // marginRight: Display.w1(16)
    },
    subBox: {
        paddingHorizontal: Display.w1(16),
        // marginTop: Display.w1(8)
    },
    subNameFont: {
        fontSize: util.displayFontSizeLock(12),
        color: '#ABB1B8'
    },
    TagBgBox: {
        minWidth: Display.w1(67),
        height: Display.w1(21),
    },
    tagFont: {
        color: 'white',
        fontSize: util.displayFontSizeLock(10)
    },
    lineBox: {
        width: 1,
        height: Display.w1(11),
        backgroundColor: '#F1F2F5',
        marginLeft: Display.w1(8),
        marginRight: Display.w1(8)
    },
    upgradeBox: {
        marginTop: Display.w1(26),
        paddingBottom: Display.w1(16)
    },
    upgradeFont: {
        color: '#27292B',
        fontSize: util.displayFontSizeLock(14),
        marginTop: Display.w1(10)
    }
})
