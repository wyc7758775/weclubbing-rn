/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, DeviceEventEmitter, Dimensions} from "react-native";

import press from '../core/press';
import styles from '../core/styles';
import TextView from "../component/TextView";
import * as Display from "../core/Display";
import ArrowRight from "../component/ArrowRight";
import ScrollView from "../component/scrollview";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
/**
 * 发票列表tiem
 * author lhf
 * date 2019-12-11 16:23:50
 */
class InvoiceListItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            bShowMore:false,
        };
    }

    static defaultProps = {
        onPress:null,
        data:null,
    };

    props : {
        onPress:PropTypes.func,
        data:any,
    };

    render() {
        //取
        var data = this.props.data;

        return (
            <View style={[styles.line,styles.flex,{height:Display.w1(175)}]}>
                <TouchableOpacity>
                    <View style={[styles.centerView,{width:screenW,height:Display.w1(175)}]}>
                        <Image style={[styles.absolute,{ height: Display.w1(175), width: Display.w1(315)}]}
                               source={require('../img/aftersale/invoicebg.png')}/>
                        <View style={[styles.centerView,styles.container,{height:Display.w1(95),marginTop: Display.w1(65), marginBottom: Display.w1(15)}]}>
                            <TextView style={[styles.fontTitle14,styles.flex,styles.nomalFontColor,styles.centerView]}>{data}</TextView>
                            <TextView style={[styles.fontTitle14,styles.flex,styles.nomalFontColor,styles.centerView]}>¥2000</TextView>
                            <TextView style={[styles.fontTitle14,styles.flex,styles.nomalFontColor,styles.centerView]}>申请中/已开出票</TextView>
                            <TextView style={[styles.fontNomal12,styles.flex,styles.nomalFontColor,styles.centerView]}>等待处理中：9天22小时10分36秒</TextView>
                        </View>
                    </View>
                </TouchableOpacity>
            </View>

        );
    }
}
export default InvoiceListItem;
