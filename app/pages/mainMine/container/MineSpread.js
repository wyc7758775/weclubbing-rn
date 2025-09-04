import React from 'react'

import Cell from '../design/Cell'
import{MINE_SPREAD, MINW_SPREAD_NO} from '../assets/contants'
import { TouchableOpacity, Image, StyleSheet } from 'react-native'

import Display from '../../../core/Display'
import styles from '../../../core/styles'
import api from '../../../core/api'

const MineSpread = ({ data }) => {
    const { navRouter, merchantData, otherReaPoint, settlementSum } = data

    let pending = parseFloat(settlementSum && settlementSum.merchant_pending != null && settlementSum.merchant_pending != undefined ? settlementSum.merchant_pending : api.d.merchant_pending)
    let incomeWait = parseFloat(settlementSum && settlementSum.merchant_incomeWait != null && settlementSum.merchant_incomeWait != undefined ? settlementSum.merchant_incomeWait : api.d.merchant_incomeWait)
    let withdraw = parseFloat(settlementSum && settlementSum.merchant_withdraw != null && settlementSum.merchant_withdraw != undefined ? settlementSum.merchant_withdraw : api.d.merchant_withdraw)

    if (!isEnterSpread()) {
        return JoinSpreadView()
    }

    function packRed(targetIconArray) {
        targetIconArray.forEach(element => {
            if (element.name ==='推广收益') {
                element.redNum = otherReaPoint['红点-推广收益']
            } 
        })

        return targetIconArray
    }

    function getIconArray() {
        let tempArray = packRed(MINE_SPREAD)

        if (!merchantData.myPromoter) {
            tempArray = packRed(MINW_SPREAD_NO)
        }

        return tempArray
    }

    function isEnterSpread()  {
        // console.log('推广元新妖怪：', merchantData.myPromoter, '和', pending, '和', incomeWait)
        return merchantData.myPromoter || pending || incomeWait || withdraw
    }

    function ContentView() {
        const IconArray = getIconArray()
                                                                
        return (
            <Cell
                titleName={'我的推广'}
                iconArray={IconArray}
                itemSliceNum={4}
                iconNavRouter={navRouter}
            />
        )
    }

    function JoinSpreadView () {
        return (
            <TouchableOpacity 
                style={[styles.flex, styles.centerView, {marginTop: Display.w1(12)}]}
                onPress={() => navRouter({
                    key: 'MinePromoterApply'
                })}
            >
                <Image style={curStyle.imgBox} source={require('../images/BANNER.png')}/>
            </TouchableOpacity>
        )
    }
    return ContentView()
}


export default MineSpread

const curStyle = StyleSheet.create({
    imgBox: {
        width: Display.w1(351),
        height: Display.w1(96),
        borderRadius: Display.w1(12)
    }
})
