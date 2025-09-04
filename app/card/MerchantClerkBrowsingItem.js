/**
 *
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { View, Image, TouchableOpacity, Platform, StyleSheet } from "react-native";

import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import TextView from "../component/TextView";
import Display from "../core/Display";
import ImageCache from "../component/ImageCache";


const MerchantClerkBrowsingItem = ({ data = null, onPress = null, width = Display.w1(340), height = Display.w1(100), type = '浏览' }) => {

    function onPressDetails() {
        onPress(data)
    }
    function browItem() {
        const { headimg, name, phone, focus, merchantCode, position = '事业合伙人', merchantName = '商家名称', lookEachOther } = data


        return (
            <TouchableOpacity style={[styles.line, styles.middle, {
                width: width, paddingLeft: Display.w1(10), paddingRight: Display.w1(10), borderRadius: 6,
                backgroundColor: '#fff',
                paddingVertical: Display.w1(16)
            }]} onPress={press.onPress(onPressDetails)} activeOpacity={1}>
                <ImageCache thumbnailRatio={1} width={Display.w1(66)} height={Display.w1(66)} borderRadius={4} source={api.toSource(headimg)} />

                <View style={{ height: Display.w1(60), marginLeft: Display.w1(10), flex: 1 }}>
                    <View style={[styles.line, styles.middle, { flexWrap: 'wrap' }]}>
                        <TextView style={{ maxWidth: Display.w1(220), fontSize: 16, color: '#323232' }} ellipsizeMode={"tail"} numberOfLines={1}>{name}</TextView>
                        <View style={{ backgroundColor: 'rgba(46,109,255, 0.2)', marginLeft: Display.w1(8), paddingHorizontal: Display.w1(4), borderRadius: Display.w1(4) }}>
                            <TextView style={{ maxWidth: Display.w1(220), fontSize: 12, color: 'rgba(46,109,255,1)' }} ellipsizeMode={"tail"} numberOfLines={1}>{position}</TextView>
                        </View>
                    </View>
                    {
                        lookEachOther ?
                            <React.Fragment>
                                <View style={styles.flex} />

                                <TextView style={{ fontSize: 12, color: '#323232' }}>{phone}</TextView>

                            </React.Fragment>
                            : null
                    }
                    <View style={styles.flex} />
                    <TextView style={{ width: Display.w1(230), fontSize: 12, color: '#a0a0a0' }} ellipsizeMode={"tail"} numberOfLines={1}>{merchantName}</TextView>
                </View>
                {
                    merchantCode == "temporary" ?
                        <Image source={require("../img/merchant/temporary.png")} style={[styles.absolute, { top: 1, left: 0, width: Display.w1(30), height: Display.w1(30) }]}></Image> : null

                }
                {
                    focus ?
                        <View style={[styles.absolute, {
                            right: Display.w1(8), top: 0, backgroundColor: global_mainColor.mainColor, height: Display.w1(18), paddingLeft: Display.w1(10), paddingRight: Display.w1(10),
                            borderBottomLeftRadius: Display.w1(8), borderBottomRightRadius: Display.w1(8)
                        }]}>
                            <TextView style={{ fontSize: 11, color: '#FFFFFF', lineHeight: Display.w1(18), textAlign: 'center' }}>
                                已收藏
                            </TextView>
                        </View> : null
                }
            </TouchableOpacity>
        )
    }

    function clerkItem() {
        const { customer, customerHeadimg } = data
        return (
            <TouchableOpacity style={[styles.line, styles.middle, {
                width: width, paddingLeft: Display.w1(10), paddingRight: Display.w1(10), borderRadius: 6,
                backgroundColor: '#fff',
                paddingVertical: Display.w1(16)
            }]} activeOpacity={1}>
                <ImageCache thumbnailRatio={1} width={Display.w1(46)} height={Display.w1(46)} borderRadius={4} source={api.toSource(customerHeadimg)} />
                <TextView style={{ maxWidth: Display.w1(150), fontSize: 16, color: '#323232', marginLeft: Display.w1(8) }} ellipsizeMode={"tail"} numberOfLines={1}>{customer}</TextView>
            </TouchableOpacity>
        )
    }

    function content() {
        if (!data) return null
        if (type === '浏览') {
            return browItem()
        } else {
            return clerkItem()
        }
    }

    return content()
}


export default MerchantClerkBrowsingItem;
