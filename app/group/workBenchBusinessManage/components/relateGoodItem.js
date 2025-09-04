import React, { Component } from "react";
import { Text, View, StyleSheet, TouchableOpacity, Alert, FlatList, Image } from "react-native";
import Display from "../../../core/Display";
import PropTypes from 'prop-types'
import api from "../../../core/api"
import Divider from "../../../component/Divider";
import util from "../../../core/util"




const RelateGoodItem = (props) => {
    const { orderAmount, num, title, url } = props.data
    // const uri = api.toSource(JSON.parse(url).illustration[0])

    const uri = url ? JSON.parse(url).illustration[0] : ''
    const isBackground = props.isBackground
    return (
        <View>
            <View style={[isBackground ? styles.isBackground : styles.RelateGoodBox]}>
                <View style={styles.relateGoodImgBox}>
                    <Image resizeMode='cover'
                        style={styles.goodImg}
                        source={api.toSource(uri)}></Image>
                </View>
                <View style={styles.relateGoodTitleBox}>
                    <Text ellipsizeMode={'tail'} numberOfLines={2} style={styles.relateGoodTitle}>
                        {title}
                    </Text>
                </View>
                <Divider />
                <View style={styles.relateGoodSell}>
                    <View>
                        <Text style={styles.relateGoodTagVal}>
                            {num}
                        </Text>
                        <View style={styles.tagFontBox}>
                            <Text suppressHighlighting={true} style={styles.relateGoodTagName}>
                                总数量
                            </Text>
                        </View>
                        
                    </View>
                    <View>
                        <Text style={styles.relateGoodTagVal}>
                            {util.fen2yuan(orderAmount)}
                        </Text>
                        <View style={styles.tagFontBox}>
                            <Text style={styles.relateGoodTagName}>
                                总收益
                            </Text>
                        </View>
                        
                    </View>
                </View>
            </View>
        </View>
    )
}
export default RelateGoodItem
const styles = StyleSheet.create({
    RelateGoodBox: {
        width: Display.w1(96),
        borderRadius: Display.w1(6),
        marginBottom: Display.w1(15),

    },
    isBackground: {
        width: Display.w1(108),
        padding: Display.w1(6),
        backgroundColor: 'white',
        marginBottom: Display.w1(15),
    },
    relateGoodTitleBox: {
        height: Display.w1(30)
    },
    relateGoodImgBox: {
        width: Display.w1(96),
        height: Display.w1(96),
        borderRadius: Display.w1(6),
        backgroundColor: 'rgba(100, 100, 100, 0.2)'
    },

    goodImg: {
        width: Display.w1(96),
        height: Display.w1(96),
        borderRadius: Display.w1(6),
    },
    relateGoodTitle: {
        color: "#37424d",
        fontSize: util.displayFontSizeLock(12),
        marginTop: Display.w1(5),
        marginBottom: Display.w1(10)
    },
    relateGoodSell: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignContent: 'center',
        marginTop: Display.w1(4)
    },
    tagFontBox: {
        width: Display.w1(41),
        height: Display.w1(14),
        borderRadius: Display.w1(7),
        backgroundColor: "#eeeeee",
        marginTop: Display.w1(3)
    },
    relateGoodTagName: {
        width: Display.w1(41),
        height: Display.w1(14),        
        color: '#788087',
        fontSize: util.displayFontSizeLock(12),
        textAlign: 'center',
        lineHeight: Display.w1(14)
    },
    relateGoodTagVal: {
        color: '#788087',
        fontSize: util.displayFontSizeLock(12),
        textAlign: 'center',
        marginBottom: Display.w1(1)
    },
})
