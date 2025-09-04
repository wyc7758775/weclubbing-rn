import React from 'react'
import {
    StyleSheet, Dimensions
} from 'react-native'
import Display from "../../core/Display"

export const mainColor = global_mainColor.mainColor
export const subFontColor = '#A0A0A0'
export const namefontColor = '#000000     '
export const defaultFontColor = '#37424D'
export const mainWidth = Display.w1(343)
export const BorderRadius = Display.w1(10)
export const MarginTop = Display.w1(16)
export let sizeFontSize = (data) => {
    return data
}
export const screenW = Dimensions.get('window').width
export const screenH = Dimensions.get('window').height


export const comStyle = StyleSheet.create({
    card: {
        width: mainWidth,
        borderRadius: BorderRadius
    },
    container: {
        flex: 1
    },
    row: {
        flexDirection: 'row'
    },
    flexRow: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    flexRowCenter: {
        flexDirection: 'row',
        // alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap'
    },
    flexColumnCenter: {
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
    },
    spaceBetween: {
        justifyContent: 'space-between'
    },
    spaceAround: {
        justifyContent: 'space-around'
    },
    absolute: {
        position: 'absolute'
    }
})

export const indexStyle = StyleSheet.create({
    headingBox: {
        width: '100%',
        marginTop: -Display.w1(35),
        paddingBottom: Display.w1(40),
        zIndex: 9
    },
})
