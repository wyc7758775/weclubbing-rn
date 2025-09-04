/**
 * @activeName: 新增
 * @description:
 * @Author: wuyucun
 * @Date: 1/18/21
 */
import React from 'react'
import {
    View,
    Image,
} from 'react-native'
import styles from "../../../../../core/styles"
import Display from "../../../../../core/Display"
import TextView from "../../../../../component/TextView"
import {templateIconBgColor} from "../../../../../card/detail/util";

const CellByStrip = (props) => {
    const {countParent, flagUrl, partnerNumberColor, live, isShow, styleId, styleType} = props
    if (!isShow) return null
    const curStyleId = styleType !== 'business'? 'card_blue': styleId
    const iconColor = templateIconBgColor(curStyleId)
    return (
        <View
            style={[
                styles.between, styles.line, styles.middle,
                {
                    backgroundColor: '#ffffff',
                    marginBottom: live == 1 ? 0 : Display.w1(15),
                    width: Display.w1(345),
                    height: Display.w1(48),
                    marginLeft: Display.w1(15), marginRight: Display.w1(15),
                    paddingHorizontal: Display.w1(12),
                    borderTopRightRadius: 12, borderTopLeftRadius: 12
                }, live == 1 ? {} : {borderBottomRightRadius: 12, borderBottomLeftRadius: 12}]}>
            <View style={[styles.middle, styles.line]}>
                <View style={[styles.centerView, {
                    width: Display.w1(26),
                    height: Display.w1(26),
                    marginRight: Display.w1(15),
                    borderRadius: Display.w1(12),
                    backgroundColor: iconColor.bgColor,
                }]}>
                <Image style={{
                    resizeMode: "contain",
                    width: Display.w1(20),
                    height: Display.w1(20),
                    tintColor: iconColor.iconColor,
                }} source={flagUrl}></Image>
                </View>
                <TextView style={{color: '#323232', fontSize: 13}}>
                    旗下精英
                </TextView>
            </View>
            <View style={[styles.middle, styles.relative, {
                minWidth: Display.w1(50),
                height: Display.w1(22)
            }]}>
                <View style={[styles.line, styles.middle, styles.absolute, {zIndex: 10, top: 0,}]}>
                    <TextView style={{
                        color: '#323232',
                        fontSize: 18
                    }}>{countParent}</TextView>
                    <TextView style={{color: '#323232', fontSize: 10}}>人</TextView>
                </View>
                <View style={[{
                    backgroundColor: partnerNumberColor,
                    width: Display.w1(30),
                    height: Display.w1(8),
                    bottom: 0,
                    zIndex: 9
                }, styles.absolute]}></View>
            </View>
        </View>
    )
}

export default CellByStrip
