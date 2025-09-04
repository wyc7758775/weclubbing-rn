import React, { Component } from 'react'
import {
    View, StyleSheet, TouchableOpacity
} from 'react-native'
import Display from "../../../core/Display";
import styles from "../../../core/styles";
import TextView from "../../../component/TextView";
import ArrowRight from "../../../component/ArrowRight";
import util from "../../../core/util";
import api from "../../../core/api";
import RedBadge from '../../../component/RedBadge'
import { connect } from "react-redux"
import constant from '../../../core/constant'

const Income = ({ data, SwitchModeReducer }) => {
    const { navRouter, waitingBillCount, merchantData } = data

    if (!merchantData || !merchantData.myIncome) return null

    const isBusiness = SwitchModeReducer === constant.BUSINESS
    // const routerKey = isBusiness? 'MinePromoter': 'MineWallet' 
    const routerKey = 'MineWallet'

    function InfoIocNameVew(name, num, unit, index) {
        return (
            <View style={[styles.centerView]} key={index}>
                <View style={[styles.line, { marginBottom: Display.w1(4) }]}>
                    <TextView style={[curStyle.priceFont]}> {num} </TextView>
                    <TextView style={[curStyle.RmbFont]}>{unit}</TextView>
                </View>
                <TextView style={curStyle.nameFont}>{name}</TextView>
            </View>
        )
    }

    function IncomeInfoView() {
        let isBusiness = false // 默认都显示用户个人的数据
        const waitin = isBusiness ? api.d.merchant_waiting : api.d.order_waiting
        const pending = isBusiness ? api.d.merchant_pending :  api.d.order_pending + ((api.d.OutstandingOrdersIncome && api.d.OutstandingOrdersIncome) || 0)
        const bankCards = isBusiness ? api.d.merchantBankCard : api.d.bankCards
        const TEMP_ARRA = [
            {
                name: '可提现金额',
                num: util.fen2yuan(waitin),
                unit: '元'
            }, {
                name: isBusiness ? '未审核金额' : '未审核/未到账',
                num: util.fen2yuan(pending),
                unit: '元'
            }, {
                name: '银行卡',
                num: bankCards
            }
        ]

        const tempView = []
        TEMP_ARRA.map((item, index) => {
            tempView.push(InfoIocNameVew(item.name, item.num, item.unit, index))
        })

        return (
            <View style={[styles.line, curStyle.incomeBox]}>
                {tempView}
            </View>
        )
    }

    function TitleView() {
        return (
            <View style={[curStyle.titleBox]}>
                <View style={[styles.line, styles.relative, { paddingRight: Display.w1(8), paddingTop: Display.w1(4) }]}>
                    <TextView style={[curStyle.titleFont]}>
                        我的收益
                    </TextView>
                    {
                        waitingBillCount > 0 ?
                            <RedBadge type={'circle'} count={1}
                                propsStyles={{
                                    top: 0,
                                    right: 0
                                }}
                            />
                            : null
                    }
                </View>
                <TouchableOpacity style={[styles.line, styles.middle]} onPress={() => navRouter({ key: routerKey })}>
                    <TextView style={curStyle.arrowFont}>
                        进入收益
                </TextView>
                    <View style={styles.centerView}>
                        <ArrowRight width={4} height={7} />
                    </View>
                </TouchableOpacity>

            </View>
        )
    }

    function ContentView() {

        return (
            <View style={[curStyle.box, styles.centerView]}>
                <TouchableOpacity style={[curStyle.contentBox]} onPress={() => navRouter({ key: routerKey })} activeOpacity={0.8}>
                    {TitleView()}
                    {IncomeInfoView()}
                </TouchableOpacity>
            </View>
        )
    }

    return ContentView()
}

const mapStateToProps = (state) => {
    const { SwitchModeReducer } = state
    return {
        SwitchModeReducer
    }
}
export default connect(mapStateToProps)(Income)

const curStyle = StyleSheet.create({
    box: {
        // backgroundColor: 'rgb(248, 248, 248)',
        paddingTop: Display.w1(12)
    },
    titleBox: {
        justifyContent: 'space-between',
        marginBottom: Display.w1(16),
        flexDirection: 'row',
        paddingHorizontal: Display.w1(16),
    },
    contentBox: {
        backgroundColor: 'white',
        borderRadius: Display.w1(12),
        // paddingHorizontal: Display.w1(16),
        paddingTop: Display.w1(12),
        paddingBottom: Display.w1(16),
        width: Display.w1(343)
    },
    titleFont: {
        fontSize: util.displayFontSizeLock(15),
        color: '#27292B',
        fontWeight: '600'
    },
    authBox: {
        width: Display.w1(48),
        height: Display.w1(14),
        backgroundColor: '#F4FAFF',
        borderRadius: Display.w1(7)
    },
    authFont: {
        fontSize: util.displayFontSizeLock(10),
        lineHeight: Display.w1(14),
        textAlign: 'center',
        color: '#2E6DFF'
    },
    incomeBox: {
        justifyContent: 'space-around'
    },
    priceFont: {
        fontSize: util.displayFontSizeLock(20),
        fontWeight: '600',
        color: '#37424D',
        height: Display.w1(28),
        // lineHeight: Display.w1(28)
        lineHeight:  util.displayFontSizeLock(22)
    },
    RmbFont: {
        fontSize: util.displayFontSizeLock(11),
        lineHeight:  util.displayFontSizeLock(22),
        color: '#37424D',
        marginLeft: Display.w1(4),
        height: Display.w1(28),
        // lineHeight: Display.w1(28),
    },
    nameFont: {
        fontSize: util.displayFontSizeLock(12),
        color: '#808080',
        textAlign: 'center'
    },
    arrowFont: {
        fontSize: util.displayFontSizeLock(13),
        color: '#858C96',
        marginRight: Display.w1(4)
    },
})
