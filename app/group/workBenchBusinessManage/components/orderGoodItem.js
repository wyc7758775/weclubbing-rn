import React, { Component } from "react";
import { Text, View, StyleSheet, TouchableOpacity, Alert, FlatList, Image } from "react-native";
import Display from "../../../core/Display";
import api from "../../../core/api"
import util from "../../../core/util"

const OrderItem = (props) => {
    const { totalPrice, brokerage, num, productUrl, url, productName, beginTime } = props.data
    let uri = url ? JSON.parse(url).illustration[0] : ''
    return (
        <View style={[styles.orderGoodItem, styles.orderGoodItemMargin]}>
            <View style={[styles.orderName, styles.orderGoodItem, { alignItems: 'center' }]}>
                <View style={styles.orderOrderItem}>
                    <Image 
                        resizeMode='cover'
                        style={styles.orderGoodImg}
                        source={api.toSource(uri)}></Image>
                </View>

                <View style={{ marginLeft: Display.w1(4) }}>
                    <Text style={[styles.oraderGoodName, {}]}>{productName}</Text>
                    <Text style={[styles.orderGoodTime]}>{util.timeChangeDateNoTicket(beginTime)}</Text>
                </View>
            </View>
            <View style={[styles.orderPrice]}>
                <Text style={[styles.orderNameFont, styles.orderContentFont]}>
                    ¥{util.fen2yuan(totalPrice)}
                </Text>
            </View>
            <View style={[styles.orderNumber]}>
                <Text style={[styles.orderNameFont, styles.orderContentFont]}>
                    {num}
                </Text>
            </View>
            <View style={[styles.orderPercent]}>
                <Text style={[styles.orderNameFont, styles.orderContentFont]}>
                    ¥{util.fen2yuan(brokerage)}
                </Text>
            </View>
        </View>
    )
}
export default OrderItem

const styles = StyleSheet.create({
    orderName: {
        width: Display.w1(180),
    },

    orderNumber: {
        width: Display.w1(54)
    },
    orderNameFont: {
        fontSize: util.displayFontSizeLock(12),
        lineHeight: Display.w1(32),
        color: '#a9aeb2',
        textAlign: 'center'
    },
    orderContentFont: {
        color: "#37424d"
    },
    orderPrice: {
        width: Display.w1(54)
    },
    orderOrderItem: {
        width: Display.w1(48),
        height: Display.w1(48),
        borderRadius: Display.w1(4),
        backgroundColor: 'rgba(100, 100, 100, 0.2)'
    },
    orderGoodItem: {
        flexDirection: 'row',
        alignContent: 'center',

    },
    orderGoodItemMargin: {
        paddingBottom: Display.w1(14),
        paddingTop: Display.w1(14),
        borderBottomWidth: Display.w1(1),
        borderStyle: 'solid',
        borderColor: '#f6f6f6',
        paddingLeft: Display.w1(10),
        paddingRight: Display.w1(10)
    },
    orderGoodImg: {
        width: Display.w1(48),
        height: Display.w1(48),
        borderRadius: Display.w1(4)
    },
    oraderGoodName: {
        width: Display.w1(100),
        fontSize: util.displayFontSizeLock(12),
        lineHeight: Display.w1(16),
        color: "#37424d",
        marginBottom: Display.w1(10)
    },
    orderGoodTime: {
        fontSize: util.displayFontSizeLock(10),
        lineHeight: Display.w1(13),
        color: "#a0a0a0"
    }
})
