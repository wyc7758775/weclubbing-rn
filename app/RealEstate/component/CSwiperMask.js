import React, { Component } from 'react'
import { StyleSheet, Image } from 'react-native'
import { screenW } from "../styles/comStyle"
import Display from "../../core/Display"

export default class CSwiperMask extends Component {
    render() {
        return (
            <Image
                style={[styles.absolute, {width: screenW, height: Display.w1(80), top: screenW - Display.w1(80), zIndex: 0}]}
                source={require('../../img/merchant/merchantLinearGradient.png')}/>
        )
    }
}

const styles = StyleSheet.create({
    absolute: {
        position: 'absolute'
    }
})
