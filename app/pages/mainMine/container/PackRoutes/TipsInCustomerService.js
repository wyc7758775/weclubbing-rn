import React from 'react'
import { ImageBackground, StyleSheet, View, TouchableOpacity, Image,
     } from 'react-native'
import PopupWindow from '../../../../component/PopupWindow'
import Display from '../../../../core/Display'
import TextView from '../../../../component/TextView'
import styles from '../../../../core/styles'
import press from '../../../../core/press'


const TipsInCustomerService = (props) => {
    const { isShow, reason, handle, navOpenSoldoutDetail } = props

    if (!isShow) return null

    function TitleView() {
        return (
            <View style={[styles.centerView, { height: Display.w1(88) }]}>
                <TextView style={{ fontSize: 18, color: '#fff' }}>企业被下架</TextView>
            </View>
        )
    }
    function ReasonTextView() {
        return (
            <View style={[styles.centerView, styles.flex, {
                paddingLeft: Display.w1(10),
                paddingRight: Display.w1(10)
            }]}>
                <TextView style={{ fontSize: 14, color: '#323232' }}>{"为了不影响使用，请尽快进行整改"}</TextView>
                <TextView style={{
                    fontSize: 14,
                    color: '#f60b15',
                    marginTop: Display.w1(10)
                }}>下架原因：{reason}</TextView>
            </View>
        )
    }
    function ButtomView() {
        return (
            <View style={[styles.line, styles.middle]}>
                <TouchableOpacity style={[styles.centerView, { height: Display.w1(44), flex: 1 }]}
                    onPress={press.onPress(navOpenSoldoutDetail)}>
                    <TextView style={{ color: global_mainColor.mainColor, fontSize: 16 }}>查看详情</TextView>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.centerView, { height: Display.w1(44), flex: 1 }]}
                    onPress={press.onPress(handle)}>
                    <TextView style={{ color: '#a0a0a0', fontSize: 16 }}>取消</TextView>
                </TouchableOpacity>
            </View>
        )
    }

    return (
        <PopupWindow visible={isShow} mOpacity={1} onClose={handle} backgroundColor="#40404030">
            <ImageBackground
                style={curStyle.ImgWidthstyles}
                source={require('../../../..//img/merchant/tipsBg.png')}>
                {TitleView()}
                {ReasonTextView()}
                {ButtomView()}
            </ImageBackground>
        </PopupWindow>
    )
}

export default TipsInCustomerService

const curStyle = StyleSheet.create({
    ImgWidthstyles: {
        width: Display.w1(280), height: Display.w1(260)
    }
})