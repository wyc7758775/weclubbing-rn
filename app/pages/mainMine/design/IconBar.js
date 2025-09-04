import React from 'react'
import { StyleSheet, TouchableOpacity, Image } from 'react-native'
import TextView from '../../../component/TextView'
import RedBadge from '../../../component/RedBadge'
import styles from '../../../core/styles'
import util from '../../../core/util'
import Display from '../../../core/Display'

// name: '待支付',
// redNum: orderUserUnPayCount,
// option: {
//     tabName: 'CustomerOrderManagerUnPayTab'
// },
// key: 'CustomerOrderManager',
// icon: require("../images/icon_daifukuan.png")

const IconBar = ({item, index, navRouter, iconWidth}) => {

    function IconBoxView() {
        return (
            <Image 
                resizeMode={'stretch'}
                style={curStyle.iconImgBox}
                source={item.icon} 
            />
        )
    }

    function TextNameView() {
        const curFontStyles = item.forbid && {color: '#858C96'} || (item.isGrey && {color: '#858C96'} || {} ) 

        return  (
            <TextView style={[curStyle.buttonNameFont, curFontStyles]}>
                {item.name}
            </TextView>
        )
    }

    function  RedBadgeView() {
        if (!item.redNum || item.redNum === 0) return
        const { redType = 'numberByBorder' } = item
        const offerTop = redType === 'numberByBorder'? Display.w1(0): Display.w1(8)
        const offerLeft = redType === 'numberByBorder'? Display.w1(iconWidth/2 + 4): Display.w1(iconWidth/2 + 8) 
        return (
            <RedBadge type={redType} count={item.redNum} propsStyles={{
                top: offerTop,
                left: offerLeft
            }}>
                {
                    item.redView
                }
            </RedBadge>
        )
    }

    return (
        <TouchableOpacity 
            key={item.key + index}
            onPress={() => navRouter({ key: item.key, options: item.option || item.options, data: item })}
            style={[styles.centerView, curStyle.buttonItemBox]}>
            {IconBoxView()}
            {TextNameView()}
            {RedBadgeView()}
        </TouchableOpacity>
    )
}

export default IconBar

const curStyle  = StyleSheet.create({
    buttonItemBox: {
        position: 'relative',
        flex: 1,
        height: Display.w1(61),
    },
    buttonNameFont: {
        fontSize: util.displayFontSizeLock(12),
        color: '#37424D',
        marginTop: Display.w1(10),
    },
    iconImgBox: {
        width: Display.w1(24),
        height: Display.w1(24),
        marginTop: Display.w1(7),
    }
})
