import React, { Component } from 'react'
import {
    View, Image, StyleSheet, TouchableOpacity
} from 'react-native'
import NavView from "../../core/NavView"
import {BorderRadius, comStyle, MarginTop, subFontColor} from "../styles/comStyle"
import Display from "../../core/Display"
import TextView from "../../component/TextView";
import ArrowRight from "../../component/ArrowRight";


export default class ButtonGoodList extends NavView {
    constructor(props) {
        super(props)
    }
    render() {
        const { navRouter } = this.props
        return (
            <TouchableOpacity style={[comStyle.card, comStyle.flexRow, comStyle.spaceBetween, styles.container]} onPress={() => navRouter()}>
                <View style={[comStyle.flexRow, comStyle.spaceBetween]}>
                    <View style={styles.imgCard}>
                        <Image style={styles.imgBox} source={require('../images/good.png')}></Image>
                    </View>
                    <View>
                        <TextView style={styles.nameFont}>商品列表</TextView>
                        <TextView style={styles.subFont}>快来看看有没有你喜欢的</TextView>
                    </View>
                </View>
                <View>
                    <ArrowRight></ArrowRight>
                </View>
            </TouchableOpacity>
        )
    }
}
const styles = StyleSheet.create({
    container: {
        padding: MarginTop,
        backgroundColor: 'white',
        marginTop: Display.w1(16)
    },
    imgCard: {
        borderRadius: BorderRadius,
        backgroundColor: '#EDF6FF',
        overflow: 'hidden',
        marginRight: Display.w1(10)
    },
    imgBox: {
        width: Display.w1(28),
        height: Display.w1(38),
        padding: Display.w1(10)
    },
    nameFont: {
        fontSize: 14,
        color: global_mainColor.mainColor,
        marginBottom: Display.w1(2)
    },
    subFont: {
        fontSize: 12,
        color: subFontColor
    }
})
