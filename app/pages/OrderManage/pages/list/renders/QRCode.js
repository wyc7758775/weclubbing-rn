
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View,TouchableOpacity,} from "react-native";
import TextView from "../../../../../component/TextView";
import PopupWindow from "../../../../../component/PopupWindow"
import styles from "../../../../../core/styles"
import QRCode from 'react-native-qrcode-svg'
import constant from "../../../../../core/constant"
export const QRCodeView = ({showQrCode, orders, onClose, dataOrders}) => {
        let filterOrders = `batch,${dataOrders},${orders}`
        return (
            <PopupWindow mOpacity={1} visible={showQrCode} onClose={onClose}>
                <TouchableOpacity activeOpacity={1} style={[styles.center, styles.middle, styles.padding16, { backgroundColor: "#ffffff", borderRadius: 8 }]}>
                    <View style={[{ backgroundColor: "#ffffff" }]}>
                        <View style={[styles.padding8, styles.center, styles.middle]}>
                            <TextView style={[{ color: "#323232", fontSize: 18 }]}>消费二维码</TextView>
                        </View>
                        <View 
                            style={[styles.paddingTop8, styles.paddingBottom8, styles.paddingRight16, styles.paddingLeft16]}>
                            <QRCode
                                value={dataOrders || "00"}
                                size={constant.WINDOW.width * 0.5}
                                color="#000000"
                                ecl='H'
                                backgroundColor="#ffffff"
                            />
                        </View>
                    </View>
                </TouchableOpacity>
            </PopupWindow>
        )
}
