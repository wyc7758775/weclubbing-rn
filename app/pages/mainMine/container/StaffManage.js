import React from 'react'

import Cell from '../design/Cell'
import styles from '../../../core/styles'
import { View, StyleSheet, ImagePropTypes } from 'react-native'
import TextView from '../../../component/TextView'
import Display from '../../../core/Display'
import util from '../../../core/util'
import CheckinConstant from "../../../merchantCheckin/CheckinConstant";

const StaffManage = ({ data }) => {
    const { managementSas, userAuth, navRouter, currentMerchantCode, currentMerchant } = data

    if (!userAuth.merchantUser) return null

    function getData() {
        const { agent, role_0_count, role_1_count, sum_customerCount } = managementSas
        const { role, merchantType } = currentMerchant

        // role
        let tempArray = [
            {
                num: role_1_count || 0,
                name: '事业合伙人',
                isShow: role === 'merchant_owner' || role === 'clerk_owner'
            }, {
                num: role_0_count || 0,
                name: '共享合伙人',
                isShow: role === 'merchant_owner' || role === 'clerk_manager'|| role === 'clerk_owner' 
            }, {
                num: agent || 0,
                name: '代理商',
                isShow: (role === 'clerk_owner' || role === 'merchant_owner') && merchantType !== 'merchant' && merchantType !== 'branchStore' && merchantType !== CheckinConstant.official
            },
            {
                num: sum_customerCount || 0,
                name: '客户',
                isShow: true
            },
        ]

        return tempArray
    }

    function itemView(item, index) {
        if (!item.isShow) return null

        return (
            <View key={index + item.name} style={[styles.centerView]}>
                <View style={[styles.line, styles.centerView, styles.bottom]}>
                    <TextView style={[curStyle.numFont]}>{item.num}</TextView>
                    <TextView style={[curStyle.suNameFont]}>人</TextView>
                </View>
                <TextView style={[curStyle.nameFont]}>
                    {item.name}
                </TextView>
            </View>
        )
    }

    function MianView() {
        const data = getData()

        return (
            <View style={[styles.line, styles.around]}>
                {
                    data.map((item, index) => {
                        return (
                            itemView(item, index)
                        )
                    })
                }
            </View>
        )
    }

    function ContentView() {

        return (
            <Cell
                titleName={'人员管理'}
                disable={false}
                handle={() => navRouter({
                    key: 'MemberManeger', options: {
                        merchantCode: currentMerchantCode,
                        userId: currentMerchant.userId,
                        role: currentMerchant.role,
                        currentMerchant: currentMerchant
                    }
                })}
            >
                {MianView()}
            </Cell>
        )
    }

    return ContentView()
}


export default StaffManage

const curStyle = StyleSheet.create({

    nameFont: {
        fontSize: util.displayFontSizeLock(13),
        color: '#858C96'
    },
    numFont: {
        fontSize: util.displayFontSizeLock(20),
        color: '#27292B',
        lineHeight:  util.displayFontSizeLock(22),
    },
    suNameFont: {
        fontSize: util.displayFontSizeLock(11),
        color: '#27292B',
        paddingTop: Display.w1(5),
        lineHeight:  util.displayFontSizeLock(22),
        paddingLeft: Display.w1(4)
    }
})