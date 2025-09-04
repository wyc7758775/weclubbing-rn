import React, { Component } from 'react'
import {
    View, Text, StyleSheet, Image, ImageBackground, TouchableOpacity
} from 'react-native'
import TextView from "../../component/TextView";
import {comStyle, mainColor, mainWidth, BorderRadius, MarginTop} from "../styles/comStyle"
import Display from "../../core/Display"



export default class ButtonSupplyOfGood extends Component {
    constructor(props) {
        super(props)
    }
    render() {
        const { navRouter } = this.props
        return (
            <ImageBackground style={styles.card} source={require('../images/huoyuan.png')} >
                <TouchableOpacity style={[comStyle.container, comStyle.flexRow, comStyle.spaceBetween]} onPress={() => navRouter()}>
                    <View style={[styles.flexColumnCenter]}>
                        <TextView style={[styles.nameFont]}>进入货源列表</TextView>
                        <View style={styles.nameFontBottomBox}>
                            <TextView style={[styles.nameFontBottom]}>我要代理</TextView>
                        </View>
                    </View>
                    <View></View>
                    {/*<Image source={require('../images/huoyuan.png')}/>*/}
                </TouchableOpacity>
            </ImageBackground>
        )
    }
}
const styles = StyleSheet.create({
    card: {
        width: mainWidth,
        borderRadius: BorderRadius,
        overflow: 'hidden',
        marginTop: MarginTop,
        padding: Display.w1(10),
        backgroundColor: 'rgba(240, 240, 240, 1)'
    },
    flexColumnCenter: {
        flexDirection: 'column',
        alignItems: 'center'
    },
    nameFont: {
        fontSize: 16,
        color: mainColor,
        marginBottom: Display.w1(8),
        // padding: Display.w1(16),
        borderRadius: BorderRadius,
        fontWeight: 'bold'
    },
    nameFontBottomBox: {
        paddingHorizontal: Display.w1(5),
        borderRadius: Display.w1(10),
        height: Display.w1(20),
        backgroundColor: mainColor,
        width: Display.w1(80)
    },
    nameFontBottom: {
        lineHeight: Display.w1(20),
        color: 'white',
        textAlign: 'center',
        fontSize: 12
    }
})
