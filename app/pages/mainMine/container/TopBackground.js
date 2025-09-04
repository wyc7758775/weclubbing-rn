import React from 'react'
import {View, StyleSheet} from 'react-native'
import Display from '../../../core/Display'
import styles from '../../../core/styles'

const TopBackground = () => {

    return (
        <View styles={[styles.absolute, curStyle.wrap]}>
        </View>
    )
}

export default TopBackground

const curStyle = StyleSheet.create({
    wrap: {
        // width: 200,
        // height: Display.w1(160),
        // width: 100, height: 200, backgroundColor: '#2E6DFF',
        position: 'absolute', width: 343, height: 200, backgroundColor: 'red'
    }
})