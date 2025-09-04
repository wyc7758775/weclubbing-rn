/**
 * @activeName: 新增
 * @description:
 * @Author: wuyucun
 * @Date: 1/15/21
 */
import React from 'react'
import {
    View,
    TouchableOpacity,
    Image,
    StyleSheet, Dimensions
} from 'react-native'

import styles from "../../../core/styles"
import Display from "../../../core/Display"
import press from "../../../core/press"
import TextView from "../../../component/TextView"

const screenW = Dimensions.get('window').width





export const ShareInClerkItem = (props) => {
    const { height } = props

    const HANDLE_IMG = [
        {
            name: '微信',
            key: 'Friend',
            img: <Image
                style={curStyles.imgBox}
                source={require('../../../img/card/share_chat.png')} />
        }, {
            name: '朋友圈',
            key: 'PYQ',
            img: <Image
                style={curStyles.imgBox}
                source={require('../../../img/card/share_pengyouquan.png')} />
        }, {
            name: '链接',
            key: 'Url',
            img: <Image
                style={curStyles.imgBox}
                source={require('../../../img/merchant/share_link.png')} />
        },
    ]
    function MaskView ({ handleShow }) {
        return (
            <View style={[styles.absolute, { top: Display.w1(10), right: Display.w1(10) }]}>
                <TouchableOpacity onPress={press.onPress(handleShow)} style={[styles.centerView, curStyles.maskBox]}>
                    <View style={[styles.line, styles.centerView]}>
                        <Image source={require("../../../img/huanxinIM/home-close.png")}
                            style={curStyles.maskImgBox} />
                    </View>
                </TouchableOpacity>
            </View>
        )
    }
    
    function HandleButtonView (props) {
        const { data, index, handleShare } = props
        return (
            <TouchableOpacity
                key={index}
                activeOpacity={0.2}
                onPress={press.onPress(handleShare, data.key)}
                style={[styles.center, styles.middle, styles.flex]}>
                <View style={[styles.centerView]}>
                    {data.img}
                    <TextView style={curStyles.nameFont}>
                        {data.name}
                    </TextView>
                </View>
            </TouchableOpacity>
        )
    }

    return (
        <View style={[styles.line, styles.middle, styles.absolute, curStyles.box,]}>
            {
                HANDLE_IMG.map((item, index) => {
                    return HandleButtonView({handleShare: props.handleShare, data: item, key: index})
                })
            }
            { MaskView({handleShow: props.handleShow}) }
        </View>
    )
}


const curStyles = StyleSheet.create({
    box: {
        backgroundColor: "rgba(1, 1, 1, 0.6)",
        borderRadius: Display.w1(12),
        borderColor: "#eeeeee",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        paddingLeft: Display.w1(15),
        paddingRight: Display.w1(15),
    },
    nameFont: {
        fontSize: 12, color: '#ffffff', marginTop: 5
    },
    imgBox: {
        resizeMode: 'contain', width: Display.w1(26), height: Display.w1(26)
    },
    maskBox: {
        width: Display.w1(30),
        height: Display.w1(30),
        borderRadius: Display.w1(15),
        backgroundColor: 'rgba(26,26,26,0.44)'
    },
    maskImgBox: {
        width: Display.w1(16), height: Display.w1(16)
    }
})
