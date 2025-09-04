import React from 'react'
import { View, TouchableOpacity, StyleSheet, ScrollView, StatusBar, Platform } from 'react-native'
import TextView from '../../../../component/TextView'
import styles from '../../../../core/styles'
import Display from '../../../../core/Display'
import DropDown from '../../container/DropDown/DropDown'
import util from '../../../../core/util'
import ImageCache from "../../../../component/ImageCache"
import AnimationCollapse from '../../../../component/animation/collapse'
import {MERCHANT_ROLE_TEXT} from "../../assets/contants";

/*
* 弹框应该是脱离这个界面的
*/

const DropWindow = ({ data, DropWinowHeight }) => {
    const {
        isShowDrop,
        handleDropItem,
        state,
        handleDropShow,
        handleExchange,
        currentMerchantsType = '高级管理',
    } = data

    function getData() {
        const { currentMerchants } = state

        return currentMerchants[currentMerchantsType]
    }

    function mainItemView(item, index) {
        const currentRoleText=  MERCHANT_ROLE_TEXT[item.role]
        return (
            <TouchableOpacity key={index + item.code} onPress={() => handleDropItem(item)} style={[styles.line, styles.middle, curStyle.mainItemBox]} activeOpacity={0.9}>
                <ImageCache
                    source={item.headimg}
                    thumbnailRatio={0.7}
                    width={Display.w1(36)}
                    height={Display.w1(36)}
                    borderRadius={8} />
                <View>
                    <TextView numberOfLines={2} style={curStyle.mainItemFont} >
                        { util.filter365Name(item.name)}
                    </TextView>
                    <TextView numberOfLines={2} style={[curStyle.mainItemFont, {color: global_mainColor.mainColor}]} >
                        {currentRoleText}
                    </TextView>
                    {
                        item.permission > 0 ?
                            <TextView numberOfLines={2} style={curStyle.mainItemsubFont} >
                                拥有该企业{item.permission}项权限
                        </TextView> : null
                    }
                </View>

            </TouchableOpacity>
        )
    }

    function mainView() {
        const data = getData()
        return (
            <View style={[curStyle.mainBox]}>
                <ScrollView>
                    {
                        data.map((item, index) => {
                            return (
                                mainItemView(item, index)
                            )
                        })
                    }
                </ScrollView>
            </View>
        )
    }

    function ContentView() {
        if (!isShowDrop) return null
        const StatusBarHeight = Platform.OS === 'android'? StatusBar.currentHeight: util.iphoneStatusBarHeight()

        return (
            <View style={[curStyle.wrap]}>
                <TouchableOpacity activeOpacity={0.9} onPress={handleDropShow} style={[curStyle.wrap]}>
                </TouchableOpacity>
                <View style={[{ backgroundColor: '#fff', paddingTop: StatusBarHeight + Display.w1(49), paddingHorizontal: Display.w1(20) }]}>
                    <DropDown data={data} isShowFilter={true} handleExchange={handleExchange} currentMerchantsType={currentMerchantsType} />
                </View>
                <AnimationCollapse wrapHeight={Display.w1(420)} isStart={true}>
                    {mainView()}
                </AnimationCollapse>
            </View>
        )
    }

    return ContentView()
}


export default DropWindow

const curStyle = StyleSheet.create({
    wrap: {
        position: 'absolute',
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(1, 1, 1, 0.4)',
    },

    mainBox: {
        width: '100%',
        maxHeight: Display.w1(420),
        borderBottomRightRadius: Display.w1(12),
        borderBottomLeftRadius: Display.w1(12),
        overflow: 'hidden'
    },
    mainItemBox: {
        paddingVertical: Display.w1(16), paddingHorizontal: Display.w1(16),
        borderBottomColor: 'rgba(1, 1, 1, 0.1)',
        borderBottomWidth: StyleSheet.hairlineWidth,
        backgroundColor: 'white'
    },
    mainItemFont: {
        fontSize: util.displayFontSizeLock(13),
        color: '#27292B',
        maxWidth: Display.w1(280),
        marginLeft: Display.w1(8)
    },
    mainItemsubFont: {
        fontSize: util.displayFontSizeLock(11),
        marginTop: Display.w1(5),
        marginLeft: Display.w1(8),
        color: '#a2a2a2'
    }
})