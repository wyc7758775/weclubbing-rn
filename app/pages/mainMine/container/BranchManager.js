import React from 'react'

import Cell from '../design/Cell'
import { MINE_SPREAD } from '../assets/contants'
import styles from '../../../core/styles'
import { View, StyleSheet, ImageComponent } from 'react-native'
import TextView from '../../../component/TextView'
import Display from '../../../core/Display'
import util from '../../../core/util'

const BranchManager = ({ data }) => {
    const { mainStoreData, merchantsType, merchantData, navRouter } = data
    const { brancheCount, amount, newCustomerNum, newBrancheCount, brancheAmount, newBrancheCustomerNum } = mainStoreData

    if (!merchantData.myBranchStore) return null

    function getData() {
        const currentNum = parseInt(brancheAmount/1000000)
        const unit = currentNum > 0 ? '万元': '元'
        const showNum = currentNum > 0 ? currentNum: brancheAmount/100

        return [
            {
                name: '总营业额',
                num: showNum || 0,
                suName: unit,
            }, {
                name: '旗下店铺',
                num: brancheCount || 0,
                suName: '间',
            }, {
                name: '本月新增客户',
                num: newBrancheCustomerNum || 0,
                suName: '人',
            }, {
                name: '本月新增店铺',
                num: newBrancheCount || 0,
                suName: '间',
            }
        ]
    }

    function ItemView(item, index) {
        return (
            <View key={index + item.name} style={[curStyle.itemBox, {marginBottom: index > 1? 0: Display.w1(24),}]}>
                <View style={[styles.line, styles.bottom]}>
                    <TextView style={[curStyle.numFont]} >{item.num}</TextView>
                    <TextView style={[curStyle.suNameFont]}>{item.suName}</TextView>
                </View>
                <TextView style={[curStyle.nameFont]}>{item.name}</TextView>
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
        if (merchantsType !== 'mainStore') return null
        return (
            <Cell
                titleName={'分店管理'}
                disable={false}
                handle={() => navRouter({ key: 'SubbranchManeger', options: {} })}
            >
                {MainView()}
            </Cell>
        )
    }

    return ContentView()
}


export default BranchManager

const curStyle = StyleSheet.create({
    itemBox: {
        // width: Display.w1(155.5), 
        width: Display.w1(130)
    },
    mainBox: {
        flexWrap: 'wrap',
        paddingHorizontal: Display.w1(16)
    },
    nameFont: {
        fontSize: util.displayFontSizeLock(13),
        color: '#858C96'
    },
    numFont: {
        fontSize: util.displayFontSizeLock(20),
        color: '#27292B',
        paddingRight: Display.w1(4),
        fontWeight: '800', 
        lineHeight:  util.displayFontSizeLock(22),
    },
    suNameFont: {
        fontSize: util.displayFontSizeLock(11),
        color: '#27292B',
        marginTop: Display.w1(2),
        lineHeight:  util.displayFontSizeLock(22),
    }
})