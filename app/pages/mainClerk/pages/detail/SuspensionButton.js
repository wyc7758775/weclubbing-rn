import React, { Children } from 'react'
import { View, TouchableOpacity, StyleSheet, Image } from 'react-native'
import styles from '../../../../core/styles'
import AnimatedTopView from "../../../../component/AnimatedTopView"
import TextView from '../../../../component/TextView'
import constant from '../../../../core/constant'
import Display from '../../../../core/Display'
import util from "../../../../core/util";

let screenH = constant.WINDOW.height

const SuspensionButton = (props) => {
    const { clerkValid, openQrCode, navIMCollection, navEditClerk,  deleteClerk, callback} = props
    screenH = props.screenH

    return (
        <TouchableOpacity
            style={[styles.absolute, styles.line, curStyles.box]} activeOpacity={1}
            onPress={() => { this.animateView && this.animateView.destory() }}>
            <View style={styles.flex} />

            <View style={[{ width: Display.w1(164) }]}>
                <AnimatedTopView
                    callback={callback} ref={(animateView) => {
                        this.animateView = animateView
                    }} timeCount={100}>
                    <View style={curStyles.animationBox}>
                        <TouchView handle={openQrCode} name={'我的二维码'}>
                            <Image style={curStyles.iconBox} source={require('../../../../img/card/icon_QR.png')} />
                        </TouchView>                      
                        <LineView />
                        <TouchView handle={navIMCollection} name={'通讯录'}>
                            <Image style={curStyles.iconBox} source={require('../../../../img/card/icon_my_collect.png')} />
                        </TouchView>
                        <LineView />
                       {/* {
                            clerkValid ?
                            <TouchView handle={navEditClerk} name={'编辑名片'}>
                                <Image style={curStyles.iconBox} source={require('../../../../img/card/icon_edit.png')} />
                            </TouchView> : null
                        } */}
                        <LineView />
                        <TouchView handle={deleteClerk} name={'删除名片'}>
                            <Image style={curStyles.iconBox} source={require('../../../../img/card/icon_delete.png')} />
                        </TouchView>
                    </View>
                </AnimatedTopView>
            </View>
        </TouchableOpacity>
    )
}

const TouchView = ({ name, handle, children }) => {
    return (
        <TouchableOpacity onPress={handle}
            style={[styles.middle, styles.line, { height: Display.w1(48) }]}>
            {children}
            <TextView style={curStyles.iconText}>{name}</TextView>
        </TouchableOpacity>
    )
}

const LineView = () => {
    return (
        <View style={{ backgroundColor: "#eeeeee", height: 0.5 }} />
    )
}

export default SuspensionButton
const curStyles = StyleSheet.create({
    box: {
        height: screenH,
        width: constant.WINDOW.width,
        top: Display.w1(70),
        paddingRight: Display.w1(15),
        paddingTop: Display.w1(10),
        backgroundColor: "#40404070",
        zIndex: 99,
    },
    iconBox: {
        width: Display.w1(18),
        height: Display.w1(18),
        marginLeft: Display.w1(24)
    },
    iconText: {
        paddingRight: 4,
        paddingLeft: Display.w1(20),
        fontSize: util.displayFontSizeLock(14),
        color: "#37424D"
    },
    animationBox: {
        width: Display.w1(164),
        backgroundColor: "#ffffff",
        borderRadius: Display.w1(12)
    }
})