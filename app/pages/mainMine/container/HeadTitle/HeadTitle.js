import React from 'react'
import {connect } from 'react-redux'

import styles from '../../../../core/styles'
import { View, StyleSheet, TouchableOpacity } from 'react-native'
import TextView from '../../../../component/TextView'
import Display from '../../../../core/Display'
import ImageCache from "../../../../component/ImageCache"
import StatusBarAndroid from "../../../../component/StatusBarAndroid"
import StatusBarIOS from "../../../../component/StatusBar"
import util from "../../../../core/util"

const HeaderTitle = ({ data, headerOpatice, bgColor = '#2E6DFF', MerchantInfoReducer }) => {
    const { headimg, merchantsType, merchantData, navRouter, currentMerchantName } = data

    if (!MerchantInfoReducer) return null

    const curHeadimg = util.getMerchantInfoHeadimg(MerchantInfoReducer)

    function HeadImg() {

        return (
            <TouchableOpacity style={{opacity: 0}} onPress={() => navRouter({ key: 'MineProfile' })}>
                <ImageCache source={curHeadimg}
                    thumbnailRatio={0.7}
                    width={Display.w1(36)}
                    height={Display.w1(36)}
                    borderRadius={8} />
            </TouchableOpacity>

        )
    }

    function TitleName() {
        const textStyle = {
            fontSize: 18,
            fontWeight: 'bold',
            color: '#37424D',
            maxWidth: Display.w1(200),
        }
        return (
            <TextView style={textStyle} numberOfLines={1}>
                { util.filter365Name(currentMerchantName)}
            </TextView>
        )
    }

    function SetView() {
        return (
            <TouchableOpacity onPress={() => navRouter({ key: 'Setting' })}>
                <TextView style={[styles.fontTitle14]}>
                    设置
                </TextView>
            </TouchableOpacity>
        )
    }

    // 头像 - 姓名 - 设置
    function ContentView () {
        return (
            <View style={[styles.absolute, curStyle.wrap, { backgroundColor: bgColor, opacity: headerOpatice }]}>
                <StatusBarAndroid isWhite={false} />
                <StatusBarIOS />
                <View style={[styles.line, styles.between, styles.middle, curStyle.boxSize]}>
                    {HeadImg()}
                    {TitleName()}
                    {SetView()}
                </View>
            </View>

        )
    }

    return ContentView()
}


const mapStateToProps = (state) => {
    const { MerchantInfoReducer} = state
    return {
        MerchantInfoReducer
    }
}
export default connect(mapStateToProps)(HeaderTitle)

const curStyle = StyleSheet.create({
    wrap: {
        minHeight: Display.w1(44),
        width: '100%',
        top: 0,
        left: 0,
        paddingHorizontal: Display.w1(16), 
        opacity: 0,
        shadowColor: '#999',  //设置阴影色
        shadowOffset: { width: 0, height: 0 },  //设置阴影偏移,该值会设置整个阴影的偏移，width可以看做x,height可以看做y,x向右为正，y向下为正
        shadowOpacity: 1,
        shadowRadius: 1.5,  //设置阴影模糊半径,该值设置整个阴影的半径，默认的效果就是View的四周都有阴影
        elevation: 1.5,
    },
    boxSize: {
        width: '100%',
        height: Display.w1(44)
    },
    headImg: {
        borderRadius: Display.w1(8),
        width: Display.w1(36),
        height: Display.w1(36)
    }
})