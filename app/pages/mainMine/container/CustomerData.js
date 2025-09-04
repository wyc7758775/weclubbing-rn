import React from 'react'

import Cell from '../design/Cell'
import { MINE_SPREAD } from '../assets/contants'
import styles from '../../../core/styles'
import { View, StyleSheet } from 'react-native'
import TextView from '../../../component/TextView'
import Display from '../../../core/Display'
import util from '../../../core/util'

const CustomerData = ({ data }) => {
    const { navRouter, radarData, userAuth, currentMerchantCode, currentMerchant } = data
    const { customerNum_today, todayIncome, views, customerCount_7 } = radarData

    if (!userAuth.merchantData) return null

    function getData() {
        return [
            {
                name: '近七日新增客户(人)',
                num: customerCount_7 || 0,
                suName: '环比',
                percen: '10%',
                isAdd: true
            }, {
                name: '新增客户总数',
                num: customerNum_today || 0,
                suName: '日新增',
                percen: '10%',
                isAdd: true
            }, {
                name: '新增收益',
                num: todayIncome/100 || 0,
                suName: '日新增',
                percen: '10%',
                isAdd: true
            }, {
                name: '累计访问量',
                num: views || 0,
                suName: '日新增',
                percen: '10%',
                isAdd: true
            }
        ]
    }

    function ItemView(item, index) {

        const colorFont = [1, 3].includes(index) ? '#2E6DFF' : '#FF6300'
        return (
            <View key={index + item.name} style={[curStyle.itemBox, { marginBottom: index > 1 ? 0 : Display.w1(24)}]}>
                <TextView style={[curStyle.nameFont]} >{item.name}</TextView>
                <TextView style={[curStyle.numFont, { color: colorFont }]}>{item.num}</TextView>
                {/* <TextView style={[curStyle.suNameFont]}>{item.suName}10%</TextView> */}
            </View>
        )
    }

    function MainView() {

        const data = getData()

        return (
            <View style={[styles.line, styles.between, curStyle.mainBox]}>
                {
                    data.map((item, index) => {
                        return (
                            ItemView(item, index)
                        )
                    })
                }
            </View>
        )
    }

    function ContentView() {
        return (
            <Cell
                titleName={'客户数据'}
                subName={'查看所有数据'}
                handle={
                    () => navRouter({
                        key: 'CustomerData', options: {
                            merchantCode: currentMerchantCode,
                            currentMerchant
                        }
                    })}
            >
                {MainView()}
            </Cell>
        )
    }

    return ContentView()
}


export default CustomerData

const curStyle = StyleSheet.create({
    itemBox: {
        width: Display.w1(130)
    },
    mainBox: {
        flexWrap: 'wrap',
        paddingHorizontal: Display.w1(16)
    },
    nameFont: {
        fontSize: util.displayFontSizeLock(13),
        color: '#27292B'
    },
    numFont: {
        fontSize: util.displayFontSizeLock(30),
        color: '#FF6300',
        paddingVertical: Display.w1(2)
    },
    suNameFont: {
        fontSize: util.displayFontSizeLock(13),
        color: '#858C96'
    }
})
