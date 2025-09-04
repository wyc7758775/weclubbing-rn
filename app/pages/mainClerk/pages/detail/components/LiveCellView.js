/**
 * @activeName:
 * @description:
 * @Author: wuyucun
 * @Date: 1/18/21
 */
import React from 'react'
import {
    View,
    StyleSheet,
    Image, TouchableOpacity
} from 'react-native'
import styles from "../../../../../core/styles"
import Display from "../../../../../core/Display"
import TextView from "../../../../../component/TextView"
import press from "../../../../../core/press"
import ImageRatate from "../../../../../card/ImageRatate"
import FunctionConstant from "../../../assets/businessCardFunctionContants";
const LiveCellView = (props) => {
    const { isShow, liveIcon, merchantHead, handleFun } = props
    if (!isShow) {
        return (<View></View>)
    }
    return (
        <TouchableOpacity
            onPress={press.onLogin(handleFun, FunctionConstant.live)}
            style={
                [styles.between, styles.line, styles.middle,
                    {
                        borderTopWidth: StyleSheet.hairlineWidth,
                        borderTopColor: '#EEEEEE',
                        borderStyle: 'solid',
                        paddingHorizontal: Display.w1(10),
                        marginBottom: Display.w1(15),
                        marginLeft: Display.w1(15),
                        marginRight: Display.w1(15),
                        backgroundColor: "#ffffff",
                        width: Display.w1(345),
                        height: Display.w1(48),
                        borderBottomRightRadius: 12,
                        borderBottomLeftRadius: 12
                    }]}>
            <View style={[styles.middle, styles.line]}>
                <ImageRatate width={Display.w1(26)} height={Display.w1(26)}
                             source={merchantHead}></ImageRatate>
                <TextView style={[styles.fontWhite14, {
                    marginRight: Display.w1(10),
                    marginLeft: Display.w1(10),
                    color: '#323232'
                }]}>正在直播中...</TextView>
            </View>
            <Image
                style={{resizeMode: "contain", width: Display.w1(14), height: Display.w1(14)}}
                source={liveIcon}></Image>
        </TouchableOpacity>
    )
}
export default LiveCellView
