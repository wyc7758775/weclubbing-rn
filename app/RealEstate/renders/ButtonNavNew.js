import React, { Component } from 'react'
import {
    TouchableOpacity, StyleSheet, View, Image
} from 'react-native'
import TextView from "../../component/TextView"
import {comStyle, mainColor, mainWidth} from "../styles/comStyle"
import Display from "../../core/Display"
import ArrowRight from "../../component/ArrowRight";


export default class ButtonNavNew extends Component{
    constructor(props) {
        super(props)
    }

    render () {
        const { navRouter } = this.props
        return (
            <TouchableOpacity style={[comStyle.flexRow, comStyle.spaceBetween, styles.buttonBox]} onPress={() => navRouter()}>
                <View style={[comStyle.flexRow]}>
                    <View style={[styles.iconCard, comStyle.flexColumnCenter]}>
                        <Image style={styles.iconBox} source={require('../images/new.png')}/>
                    </View>
                    <View style={styles.fontCard}>
                        <TextView style={styles.topFont}>最新动态</TextView>
                        <TextView style={styles.subFont}>快来了解一下最新动态</TextView>
                    </View>
                </View>
                <ArrowRight/>
            </TouchableOpacity>
        )
    }
}

const styles = StyleSheet.create({
    buttonBox: {
        paddingHorizontal: Display.w1(16),
        paddingVertical: Display.w1(6),
        borderRadius: Display.w1(8),
        backgroundColor: 'white',
        marginTop: Display.w1(12),
        marginBottom: Display.w1(12)
    },
    iconCard: {
        width: Display.w1(48),
        height: Display.w1(48),
        backgroundColor: '#EDF6FF',
        borderRadius: Display.w1(4)
    },
    iconBox: {
        width: Display.w1(36),
        height: Display.w1(31)
    },
    fontCard: {
        marginLeft: Display.w1(8),
    },
    topFont: {
        fontSize: 14,
        color: global_mainColor.mainColor,
        marginBottom: Display.w1(2)
    },
    subFont: {
        fontSize: 12,
        color: '#A0A0A0'
    }
})
