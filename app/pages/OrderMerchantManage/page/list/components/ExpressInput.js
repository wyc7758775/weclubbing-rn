
import React, { Component } from 'react'
import PropTypes from 'prop-types'
import { View, TouchableOpacity, } from "react-native"
import TextView from "../../../../../component/TextView"
import PopupWindow from "../../../../../component/PopupWindow"
import styles from "../../../../../core/styles"
import QRCode from 'react-native-qrcode-svg'
import constant from "../../../../../core/constant"
import press from "../../../../../core/press"
import TextInput from '../../../../../component/textinput/index'
import Display from "../../../../../core/Display"


export const ExpressInput = ({ bShowExpressVirInput, getContent, onClose, submitExpressVirtual, value }) => {
    return (
        <PopupWindow mOpacity={1} visible={bShowExpressVirInput} onClose={onClose}>
            <TouchableOpacity activeOpacity={1} style={[styles.center, styles.middle, styles.padding16, { backgroundColor: "#ffffff", borderRadius: 8, width: Display.w1(343) }]}>
                <View style={[{ backgroundColor: "#ffffff" }]}>
                    <TextInput
                        onChangeText={(content) => getContent(content) }
                        keyboardType="numeric"
                        autoFocus={true}
                        placeholder={"请输入串码"}
                        underlineColor="transparent"
                        value={value}
                        style={{ width: Display.w1(320), height: Display.w1(44), backgroundColor: "#ffffff", borderRadius: 3 }} />
                    <TouchableOpacity onPress={press.onPress(submitExpressVirtual)} style={[styles.center, styles.middle, { width: Display.w1(320), height: Display.w1(44), marginTop: Display.w1(20), borderRadius: 3, backgroundColor: global_mainColor.mainColor }]}>
                        {
                            <TextView style={{ fontSize: 16, color: '#fff' }}>{'确定'}</TextView>
                        }
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        </PopupWindow>
    )
}
