import React from 'react'
import {
    View, StyleSheet, Image, TouchableOpacity
} from 'react-native'
import Display from "../../../core/Display";
import styles from "../../../core/styles";
import TextView from "../../../component/TextView";
import constant from '../../../core/constant'
import Cell from '../design/Cell'
import OrderUtil from "../../../order/OrderUtil"


import { connect } from "react-redux"
const Order = ({ data, switchModeReducer }) => {
    const { navRouter, merchantData, currentLogisticeInfo } = data
    // 过于沙雕，BC端展示的订单都一致
    const isBusiness = false // switchModeReducer !== constant.SHOPPING
    const routerKey = isBusiness ? 'MerchantOrderManager' : 'CustomerOrderManager'

    function getButtonData() {
        const { orderNum } = data
        const { orderUserUnPayCount, orderUserUnUsedCount, orderUserUnExpressCount, orderUserUnTakeCount, orderUserAfterSaleCount } = orderNum

        const buttonArray = [
            {
                name: '待支付',
                redNum: orderUserUnPayCount,
                options: {
                    tabName: 'orderUserUnPayCount'
                },
                key: routerKey,
                icon: require("../images/icon_daifukuan.png")
            },
            {
                name: '待核销',
                redNum: orderUserUnUsedCount,
                options: {
                    tabName: 'orderManagerUnUsedTab'
                },
                key: routerKey,
                icon: require("../images/icon_daihexiao.png")
            }, {
                name: '待发货',
                redNum: orderUserUnExpressCount,
                options: {
                    tabName: 'orderManagerPayTab'
                },
                key: routerKey,
                icon: require("../images/icon_daifahuo.png")
            }, {
                name: '待收货',
                redNum: orderUserUnTakeCount,
                options: {
                    tabName: 'orderManagerUnTakeTab'
                },
                key: routerKey,
                icon: require("../images/icon_daishouhuo.png")
            }, {
                name: '售后',
                redNum: orderUserAfterSaleCount,
                options: {
                    tabName: 'orderManagerIssueTab'
                },
                key: isBusiness ? 'MerchantOrderManager' : 'CustomerOrderManagerIssueTab',
                icon: require("../images/icon_after_sales.png")
            },
        ]
        return buttonArray
    }

    const buttonArray = getButtonData()
    const title = '我的订单'
    const subTitle = isBusiness ? null : '全部订单'

    function logisticeView() {
        return null
        if (isBusiness) return  null
        const { description, time, fileUrl, trackStatus, orderCode, msg } = currentLogisticeInfo
        if (msg && msg === '没有搜到物流信息！') return null

        let imgUrl = null
        try {
            const fileJson = JSON.parse(fileUrl)
            imgUrl = fileJson.illustration[0]
        } catch (e) {
            imgUrl = null
        }

        const currentData = { code: orderCode, pageKey: 'orderManagerUnTakeTab' }
        const orderKey = !isBusiness ? 'customer' : 'merchant'

        return (
            <TouchableOpacity
                onPress={() => {
                    if (isBusiness) return
                    OrderUtil.openOrderDetail(currentData, orderKey)
                }}
                style={[curStyle.logisticeWrap]} activeOpacity={0.9}
            >
                <View style={[styles.line, styles.between]}>
                    <TextView style={[curStyle.logisticeMainFont]}>物流状态</TextView>
                    <TextView style={[curStyle.logisticeMainFont]}>{time}</TextView>
                </View>
                <View style={[styles.line, styles.middle, curStyle.logisticeContentBox]}>
                    <Image source={{ uri: imgUrl }} style={[curStyle.logisticeImgBox]}></Image>
                    <View>
                        <TextView style={[styles.fontDeepMid14, { marginBottom: Display.w1(2) }]}>{trackStatus}</TextView>
                        <TextView numberOfLines={3} ellipsizeMode={"tail"} style={[curStyle.logisticeMainFont, { width: Display.w1(240) }]}>{description}</TextView>
                    </View>
                </View>
            </TouchableOpacity>
        )
    }
    return (
        <Cell
            titleName={title}
            subName={subTitle}
            handle={() => navRouter({ key: routerKey })}
            iconArray={buttonArray}
            iconNavRouter={navRouter}
            itemSliceNum={5}
            bottomView={logisticeView()}
        />
    )
}

const mapStateToProps = (state) => {
    const { SwitchModeReducer } = state
    return {
        switchModeReducer: SwitchModeReducer,
    }

}

export default connect(mapStateToProps)(Order)

const curStyle = StyleSheet.create({
    logisticeWrap: {
        paddingHorizontal: Display.w1(12),
        paddingVertical: Display.w1(8),
        borderRadius: Display.w1(12),
        backgroundColor: '#F8F8F8',
        marginTop: Display.w1(16)
    },
    logisticeContentBox: {
        marginTop: Display.w1(9)
    },
    logisticeMainFont: {
        color: '#858C96',
    },
    logisticeImgBox: {
        width: Display.w1(32),
        height: Display.w1(32),
        borderRadius: Display.w1(4),
        marginRight: Display.w1(14)
    }
})