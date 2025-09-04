import React from 'react'
import NavView from "../../../../core/NavView"
import {StyleSheet, Image, TouchableOpacity, View, Linking} from "react-native"

import styles from "../../../../core/styles"
import Display from "../../../../core/Display"
import TextView from "../../../../component/TextView"
import util from '../../../../core/util'
import PropTypes from "prop-types"

export default class OrderLinkMam extends NavView {

    constructor(props) {
        super(props)
    }

    static defaultProps = {
        merchantName: '商家名称',
        phone: '***********',

    }

    props : {
        merchantName: PropTypes.string,
        phone: PropTypes.string,
    }

    callPhone = (phone) => {
        if (phone) {
            Linking.canOpenURL("tel:" + phone).then(supported => {
                if (supported) {
                    return Linking.openURL("tel:" + phone)
                }
            }).catch((err) => {
            });
        }
    }


    render() {
        const { merchantName, phone } = this.props

        return (
            <View style={[styles.line, styles.between, curStyles.contain, styles.middle]}>
                <View style={[{flexDirection: 'column'}]}>
                    <TextView  style={[curStyles.nameFont]}>{merchantName}</TextView>
                    <TextView style={curStyles.phoneBindFont}>{phone}</TextView>
                </View>

                <TouchableOpacity onPress={() => this.callPhone(phone)}>
                    <Image source={require('../../../../img/aftersale/telservice.png')} style={curStyles.bindPhoneImg}/>
                </TouchableOpacity>
            </View>
        )
    }
}

const curStyles = StyleSheet.create({
    contain: {
        paddingHorizontal:Display.w1(16),
        backgroundColor: 'white',
        paddingVertical: Display.w1(7),
        width: Display.w1(343),
        borderRadius: Display.w1(12)
    },
    nameFont: {
        fontSize: util.displayFontSizeLock(14), color:'#37424D', fontWeight:'500'
    },
    phoneBindFont: {
        fontSize: util.displayFontSizeLock(12), color:'#2E6DFF', marginTop:2
    },
    bindPhoneImg: {
        tintColor:"#2E6DFF",
        width:Display.w1(24),
        height:Display.w1(24)
    }
})
