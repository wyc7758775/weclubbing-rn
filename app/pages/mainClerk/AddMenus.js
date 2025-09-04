import React from 'react'
import { StatusBar, StyleSheet, View, Platform, TouchableOpacity, Image } from 'react-native'
import TextView from '../../component/TextView'

import Display from '../../core/Display'
import styles from '../../core/styles'
import util from '../../core/util'
import api from'../../core/api'
import CheckinConstant from '../../merchantCheckin/CheckinConstant'
import MerchantTypePermission from '../../core/util/MerchantTypePermission'

let offerTop = Display.w1(50)
if (Platform.OS === 'android') {
    offerTop += StatusBar.currentHeight
} else {
    offerTop += util.iphoneStatusBarHeight()
}

// 是否展示关联企业入口
const hasPersionRelateMerchant = () => {
    return (api.d.user && api.d.user.merchantType !== CheckinConstant.official)
}

const AddMenus = (props) => {
    const { isShow, navRouter, handleClose } = props
    if (!isShow) return null
    const IconArray = [
        {
            name: '购买智能名片',
            iconSrc: require('./images/listIndex/shenqingmingpian.png'),
            ishow: MerchantTypePermission.hasPersisionBuy365()
        },
        {
            name: '成为合伙人',
            iconSrc: require('./images/listIndex/shenqingmingpian.png'),
            ishow: true
        },
        {
            name: '关联企业',
            iconSrc: require('./images/listIndex/shenqingmingpian.png'),
            ishow: hasPersionRelateMerchant()
        },
        {
            name: '扫一扫',
            iconSrc: require('./images/listIndex/saoyisao.png'),
            ishow: true
        },
    ]

    function iconItem(item, index) {
        if (!item.ishow) return null
        return (
            <TouchableOpacity onPress={() => navRouter(item.name)} style={[styles.line, styles.centerView, curStyles.iconItemBox, {
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderColor: '#f0f0f0',
            }]} key={item.name + index}>
                {/* <Image
                    resizeMode={'stretch'}
                    source={item.iconSrc}
                    style={{ width: Display.w1(20), height: Display.w1(20) }}
                /> */}
                <TextView style={{ fontSize: 15, color: '#464646', paddingLeft: Display.w1(8) }}>
                    {item.name}
                </TextView>
            </TouchableOpacity>
        )
    }

    function contentView() {
        return (
            <View style={[styles.absolute, curStyles.menusBox]}>
                {
                    IconArray.map((item, index) => {
                        return iconItem(item, index)
                    })
                }
            </View>
        )
    }

    return (
        <TouchableOpacity onPress={handleClose} activeOpacity={1} style={[styles.absolute, curStyles.wrap]}>
            {contentView()}
        </TouchableOpacity>
    )
}

export default AddMenus

const curStyles = StyleSheet.create({
    wrap: {
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    menusBox: {
        width: Display.w1(136),
        // height: Display.w1(96 + 48 + 48),
        borderRadius: Display.w1(12),
        backgroundColor: '#fff',
        shadowColor: "rgba(0, 0, 0, 0.16)",
        shadowOffset: {
            width: 1,
            height: 2
        },
        shadowRadius: 2,
        shadowOpacity: 1,
        elevation: 5,
        top: offerTop,
        right: Display.w1(16),
        paddingHorizontal: Display.w1(12)
    },
    iconItemBox: {
        height: Display.w1(48)
    }
})

