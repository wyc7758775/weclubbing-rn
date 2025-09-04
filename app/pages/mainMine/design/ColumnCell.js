import React from 'react'
import { View, StyleSheet, TouchableOpacity } from 'react-native'
import styles from '../../../core/styles'

import Display from '../../../core/Display'
import RedBadge from '../../../component/RedBadge'
import ArrowRight from "../../../component/ArrowRight";
import TextView from '../../../component/TextView'
import util from '../../../core/util'
import press from "../../../core/press"

import Cell from './Cell'
import IconBar from './IconBar'

/**
 * 有这个UI组件的是因为需求一直在变，一开始设置的UI组件已经不适用了。又懒得改写之前的，要兼容已经使用的，有点浪费心智
 */
/**
 * 2021.10.10 我后悔了，我应该当初就不应该偷懒的，直接做一个九宫格的组件就好了 
 */
const ColumnCell = (props) => {
    const {
        titleName, 
        subName, 
        handle,
        iconArray,
        iconNavRouter,
        column = 4,
        isShowLineView = true,
        isShowBottomLine = 1 // 是否在每一行下面加横线，false | 1 | 2 | 3 | all 
    } = props
    function  getItemStyles() {
        const currentItemWidth = Display.w1(343) / column
        return StyleSheet.flatten([
            styles.line,
            {width: currentItemWidth}
        ])
    }
    const ItemStyles = getItemStyles()
    function Item(item, index) {
        const props = {
            item, index, navRouter: iconNavRouter, iconWidth: Display.w1(343) / column
        }

        return (
            <View style={ItemStyles} key={item.name + index}>
                <IconBar  {...props}/>
            </View>
        )
    }

    function getLineItemBoxStyles(index) {
        const isShowLine = isShowLineView && index === 0? {
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderColor: '#efefef',
            paddingBottom: Display.w1(15)
        }: {}
        return StyleSheet.flatten([
            styles.line,
            styles.middle,
            isShowLine
        ])
    }
    function LineItemBox(lineItem,  lineIndex){
        return (
            <View key={lineIndex} style={getLineItemBoxStyles(lineIndex)}>
                {
                    lineItem.map((item, index) => {
                        return Item(item, index)
                    })
                }
            </View>
        )
    }

   
    function MainView() {
        return (
            <React.Fragment>
                {
                    iconArray.map((item, index) => {
                        return LineItemBox(item ,index)
                    })
                }
            </React.Fragment>
        )
    }

    function ContentView() {
        return (
            <Cell
                titleName={titleName}
                subName={subName}
                handle={handle}
            >
                {MainView()}
            </Cell>
        )
    }

    return ContentView()
}

export default ColumnCell
