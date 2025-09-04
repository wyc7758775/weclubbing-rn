import React,{ Component } from 'react'
import {
    View, Platform, StyleSheet
} from 'react-native'
import Display from "../../core/Display";
import styles from "../../core/styles";
import TextView from "../TextView";

const MIAN_COLOR = '#FA4646'
const RedBadge = (props) => {
    const { type, count , propsStyles = {}, fontSize = 12, size='normal', isBorder = false, children} = props

    if (!count || count === undefined) {
        return null
    }

    if (type === 'number') {
        let defaultPostionStyle = !propsStyles && {
            top: Display.w1(4),
            right: Display.w1(6),
        }

        const comStyles = {
            position: 'absolute',
            backgroundColor: MIAN_COLOR,
            borderRadius: 20,
            zIndex: 99999
        }
        
        const comHeight = Display.w1(16)
        let addWidht = Display.w1(0)
        if (isBorder) {
            addWidht = Platform.OS === 'android'? Display.w1(2): Display.w1(2)
        }

       let sizeStyle = count < 10 ? {
            width: Display.w1(16),
            height: comHeight
        }: count < 100 ? {
            width: Display.w1(22),
            height: comHeight
        }: {
            width: Display.w1(26) + addWidht,
            height: comHeight
        }

        let borderStyles = !isBorder?  {}: {
            backgroundColor: '#fff',
            borderColor: MIAN_COLOR,
            borderWidth: 1,
            borderStyle: 'solid',
        }

        const fontBorderStyle = !isBorder? {} : {
            color: MIAN_COLOR,
            fontWeight: '500'
        }   

        return  (
            <View style={[styles.centerView, defaultPostionStyle, comStyles, sizeStyle, propsStyles, borderStyles]}>
                <TextView style={[{fontSize: fontSize, color: '#ffffff', textAlign: 'center',}, fontBorderStyle]}>{count < 100 ? count : '99+'}</TextView>
            </View>
        )
    }

    else if (type === 'circle') {
        let sizeStyle = {
            width: Display.w1(8),
            height: Display.w1(8),
        }
        return (
            <View style={[sizeStyle, {
                top: Display.w1(4),
                right: Display.w1(13),
                position: 'absolute',
                borderRadius: Display.w1(5),
                backgroundColor: count > 0 ? MIAN_COLOR : '#00000000',
            }, propsStyles]}>
            </View>
        )
    }

    else if (type === 'custom') {
        let sizeStyle = {
            minWidth: Display.w1(16),
            height: Display.w1(16),
            borderRadius: Display.w1(8),
        }

        return (
            <View style={[sizeStyle, styles.centerView, {
                // top: Display.w1(4),
                // right: Display.w1(13),
                position: 'absolute',
                backgroundColor: MIAN_COLOR,
            }, propsStyles]}>
                {children}
            </View>
        )
    }

    else if (type === 'numberByBorder') {

        const comStyles = {
            position: 'absolute',
            backgroundColor: MIAN_COLOR,
            borderRadius: 20,
            zIndex: 99999
        }

        const comHeight = Display.w1(16)
        let comWidth = Display.w1(16)
        if ( count < 10 ) {
            comWidth = Display.w1(16)
        } else if ( count < 100 ) {
            comWidth = Display.w1(22)
        } else {
            comWidth = Display.w1(26)
        }

        return  (
            <View style={[styles.centerView, comStyles, propsStyles, {
                height: comHeight, width: comWidth
            }]}>
                <View style={[styles.centerView, {backgroundColor: 'white', height: comHeight - 2, width: comWidth - 2,  borderRadius: 20,}]}>
                    <TextView style={[{fontSize: fontSize, color: MIAN_COLOR, textAlign: 'center'}]}>{count < 100 ? count : '99+'}</TextView>
                </View>
            </View>
        )
    }
}
export default RedBadge
