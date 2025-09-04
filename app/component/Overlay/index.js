import React from 'react'
import {StyleSheet, TouchableOpacity, View} from 'react-native'
import styles from "../../core/styles";

const Overlay = (props) => {
    if (props.isShow) {
        return (
            <TouchableOpacity activeOpacity={1} style={[styles.centerView, curStyles.box]}>
                {
                    props.children
                }
            </TouchableOpacity>
        )
    } else {
        return <View></View>
    }
}
export default  Overlay
const curStyles = StyleSheet.create({
    box: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(1, 1, 1, 0.8)',
        zIndex: 999
    }
})