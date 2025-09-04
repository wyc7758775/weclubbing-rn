/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, Clipboard} from "react-native";

import styles from '../core/styles';
import TextView from "../component/TextView";
import api from "../core/api";
import press from "../core/press";
import Display from "../core/Display";
import util from "../core/util";
import Toast from "react-native-root-toast";

class PromoterCouponsItem extends Component<{}> {

    constructor(props) {
        super(props);
    }


    static defaultProps = {
        data: null,
        onPress: null,
    }

    props: {
        data: any,
        onPress: PropTypes.func,
    };

    copy = (str) => {
        Toast.show('已复制', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        Clipboard.setString(str);
    }


    render() {
        if (!this.props.data) {
            return <View/>
        }
        let item = this.props.data;
        let name = item.name;
        let codeNum = item.code;
        let status = item.status;
        let type = item.channel;
        let targetValue = item.targetValue;
        let usedTime = item.usedTime ? "使用时间:" + util.format(item.usedTime) : '';
        let merchantName = item.merchantName ? "使用企业:" + item.merchantName : '';
        let statusName = item.statusName;
        return (
            <TouchableOpacity
                activeOpacity={0.9}
                onLongPress={() => {
                if (codeNum) {
                    this.copy(codeNum)
                }
            }} style={{
                width: Display.w1(343),
                height: Display.w1(128),
                marginLeft: Display.w1(16),
                marginRight: Display.w1(16),
                marginTop: Display.w1(12),
            }}>
                {
                    status && status == 2 ?
                        <Image
                            source={require('./images/coupon_item_invalid_bg.png')}
                            style=
                                {[styles.absolute,
                                    {
                                        width: Display.w1(343),
                                        height: Display.w1(128)
                                    }]}
                        ></Image> :
                        <Image
                            source={require('./images/coupon_item_bg.png')}
                            style=
                                {[styles.absolute,
                                    {
                                        width: Display.w1(343),
                                        height: Display.w1(128)
                                    }]}
                        ></Image>
                }

                {
                    status && status == 2 ?
                        <Image
                            source={require('./images/icon_Invalid_seal.png')}
                            style=
                                {[
                                    styles.absolute,
                                    {
                                        width: Display.w1(88),
                                        height: Display.w1(88),
                                        right:Display.w1(45),
                                        top:0,
                                    }]}
                        ></Image>:null
                }

                <View style={{
                    height: Display.w1(88),
                    paddingTop: Display.w1(10),
                    paddingBottom: Display.w1(10),
                    paddingRight: Display.w1(12),
                    paddingLeft: Display.w1(12),
                }}>
                    <View style={[styles.line, styles.middle]}>
                        <TextView
                            numberOfLines = {1}
                            style={{
                            fontSize: 17,
                            color: status && status == 2 ? "#ffffff" : "#323232",
                            fontWeight: '500',
                            width: Display.w1(280),
                        }}>{name}</TextView>
                        <View style={{flex: 1}}></View>
                        {
                            status && status == 2 ?
                                <TextView style={{fontSize: 11, color: "#ffffff"}}>{statusName}</TextView> :
                                <TextView style={{fontSize: 11, color: "#2E6DFF"}}>{statusName}</TextView>
                        }
                    </View>

                    <View style={[styles.line, styles.middle, {marginTop: Display.w1(8)}]}>
                        <TextView style={{
                            fontSize: 14,
                            color: status && status == 2 ? '#ffffff' : "#27292B"
                        }}>{codeNum}</TextView>
                        <TouchableOpacity style={[styles.centerView, {
                            width: Display.w1(36),
                            height: Display.w1(18),
                            borderRadius: Display.w1(18),
                            borderWidth: 1,
                            borderColor: status && status == 2 ? "#ffffff" : "#2E6DFF",
                            marginLeft: Display.w1(12)
                        }]}
                                          onPress={press.onPress(this.copy, codeNum)}
                        >
                            <TextView style={{
                                fontSize: 10,
                                color: status && status == 2 ? "#ffffff" : "#2E6DFF"
                            }}>复制</TextView>
                        </TouchableOpacity>
                    </View>

                    {
                        status && status == 2 ?
                            <View style={[styles.middle, styles.line, {marginTop: Display.w1(8)}]}>
                                <TextView numberOfLines = {1} style={{fontSize: 14, color: "#ffffff"}}>{merchantName}</TextView>
                            </View> : null

                    }
                </View>

                <View style={[styles.line, styles.middle, {
                    paddingRight: Display.w1(12),
                    paddingLeft: Display.w1(12),
                    height: Display.w1(40),
                }]}>
                    <View style={{flex: 1}}>
                        <TextView
                            numberOfLines = {2}
                            style={{
                            width:Display.w1(200),
                            fontSize: 12,
                            color: status && status == 2 ? "#ABB1B8" : "#858C96"
                        }}>{type}</TextView>
                    </View>
                    {
                        status && status == 2 ?
                            <TextView style={{fontSize: 12, color: "#ABB1B8"}}>{usedTime}</TextView> :
                            <View>
                                {
                                    targetValue ?
                                        <TextView style={{
                                            fontSize: 12,
                                            color: "#858C96"
                                        }}>{targetValue}</TextView> : null
                                }
                            </View>
                    }


                </View>

            </TouchableOpacity>
        )
    }
}

export default PromoterCouponsItem;