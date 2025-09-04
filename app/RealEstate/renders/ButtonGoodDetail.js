import React, { Component } from 'react'
import {
    TouchableOpacity, StyleSheet
} from 'react-native'
import TextView from "../../component/TextView"
import {mainColor, mainWidth} from "../styles/comStyle"
import Display from "../../core/Display"


export default class ButtonGoodDetail extends Component{
    constructor(props) {
        super(props)
    }

    render () {
        const { navRouter } = this.props
        return (
            <TouchableOpacity style={styles.buttonBox} onPress={() => navRouter()}>
                <TextView style={styles.buttonFont}>
                    查看项目
                </TextView>
            </TouchableOpacity>
        )
    }
}

const styles = StyleSheet.create({
    buttonBox: {
        width: mainWidth,
        height: Display.w1(44),
        borderRadius: Display.w1(22),
        backgroundColor: mainColor,
        marginTop: Display.w1(24 ),
        marginBottom: Display.w1(10)
    },
    buttonFont: {
        fontSize: 16,
        color: 'white',
        textAlign: 'center',
        lineHeight: Display.w1(44)
    }
})
