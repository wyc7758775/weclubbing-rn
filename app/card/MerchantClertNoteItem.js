import React from 'react'
import {View, Image, TouchableOpacity, StyleSheet, Clipboard} from "react-native"
import styles from "../core/styles"
import Display from "../core/Display"
import TextView from "../component/TextView"
import util from '../core/util'
import Toast from "react-native-root-toast";

const MerchantClertNoteItem = ({ data, del, shareSignContext, handleChange, ingTempId }) => {
    const content = data.content || ``

    function checkView() {
        if (ingTempId === data.id) return null

        if (data.id === 0) {
            return (
                <View style={[styles.between, styles.bottom]}>
                    <View style={[curStyles.defaultBox, styles.centerView,]}>
                        <TextView style={[curStyles.tipFont, { color: 'grey' }]}>默认模版</TextView>
                    </View>
                    {
                        data.isChange ? <Image style={{
                            width: Display.w1(18),
                            height: Display.w1(18),
                        }} source={require("../img/card/Checkbox.png")} /> :
                            <TouchableOpacity
                                onPress={() => handleChange(data)}
                                style={[curStyles.touchCell]}>
                            </TouchableOpacity>
                    }
                </View>
            )
        }

        if (data.isChange) {
            return <Image style={{
                width: Display.w1(18),
                height: Display.w1(18),
            }} source={require("../img/card/Checkbox.png")} />
        } else {
            return (
                <TouchableOpacity
                    onPress={() => handleChange(data)}
                    style={[curStyles.touchCell]}>
                </TouchableOpacity>
            )
        }
    }

    function _onLongPress  ()  {
        Clipboard.setString(content);
        Toast.show('已复制', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    return (
        <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => handleChange(data)}
            onLongPress={_onLongPress}
            style={[curStyles.box, { backgroundColor: data.isChange ? 'rgba(46,109,255,0.08)' : '#f8f8f8' }]}>

            <View style={[styles.line, styles.between, { minHeight: Display.w1(38), flexWrap: 'wrap' }]}>
                <TextView style={[curStyles.contentBox, {
                    width: data.id === 0 && (ingTempId !== data.id) ? Display.w1(220) : Display.w1(280),
                    color: data.isChange ? global_mainColor.mainColor : '#27292B'
                }]}>
                    {content}
                </TextView>
                {checkView()}
            </View>
            <View style={[curStyles.deleBox, styles.line, styles.between]}>

                <View style={[curStyles.tipBox, styles.centerView, ingTempId === data.id ? { opacity: 1 } : { opacity: 0 }]}>
                    <TextView style={[curStyles.tipFont]}>当前使用中</TextView>
                </View>
                {
                    data.id === 0 ? null :
                        <TouchableOpacity onPress={() => del(data)} style={[curStyles.btnBox]}>
                            <TextView style={[curStyles.deleFont]}>删除</TextView>
                        </TouchableOpacity>
                }
            </View>
        </TouchableOpacity>
    )
}

export default MerchantClertNoteItem;

const curStyles = StyleSheet.create({
    box: {
        width: Display.w1(327),
        borderRadius: Display.w1(12),
        paddingHorizontal: Display.w1(10),
        paddingVertical: Display.w1(10),
    },
    contentBox: {
        width: Display.w1(280),
        fontSize: util.displayFontSize(14),
        lineHeight: util.displayFontSize(24),
    },
    touchCell: {
        width: Display.w1(18),
        height: Display.w1(18),
        borderRadius: Display.w1(9),
        backgroundColor: '#fff',
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: '#858c96'
    },
    deleBox: {
        flex: 1,
    },
    deleFont: {
        fontSize: util.displayFontSize(14),
        color: '#858C96'
    },
    btnBox: {
        paddingVertical: Display.w1(8),
        paddingLeft: Display.w1(8)
    },
    tipBox: {
        borderRadius: Display.w1(12),
        paddingHorizontal: Display.w1(4),
        // paddingVertical: Display.w1(4),
        height: util.displayFontSize(20),
        borderWidth: 1,
        borderColor: global_mainColor.mainColor
    },
    defaultBox: {
        borderRadius: Display.w1(12),
        paddingHorizontal: Display.w1(4),
        height: util.displayFontSize(20),
        borderWidth: 1,
        borderColor: 'grey'
    },
    tipFont: {
        color: global_mainColor.mainColor,
        fontSize: util.displayFontSize(11),
    }
})