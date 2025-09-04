import React, { Component } from 'react';
import NavView from "../../core/NavView";
import { Clipboard, Dimensions, Image, ImageBackground, TouchableOpacity, Linking, View } from "react-native";

import util from "../../core/util";
import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";

import OrderLogic from "./OrderLogic";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
// 订单详情-订单地址信息
class OrderStatusView extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status: 'content',
        };
    }

    static defaultProps = {
        data: null,
        orderRoleType: '',       //用户订单'customer' 还是商家订单'merchant'
        merchantCode: '',
    };

    props: {
        data: any,
        orderRoleType: any,
        merchantCode: any,
    };

    componentDidMount() {
        const curItemGood = this.props.data.items[0]
        if (this.props.data) {
            if ((curItemGood.typeCode == 'deposit'  || curItemGood.typeCode === 'service' )&& this.props.data.status == 2) {
                this.timer = setInterval(() => { this.setState({ status: 'content' }) }, 1000)
            } else if (this.props.data.status == 1) {
                this.timer = setInterval(() => { this.setState({ status: 'content' }) }, 1000)
            }
        }
    }

    componentWillUnmount() {
        this.timer && clearInterval(this.timer);
        this.timer = null
    }

    render() {
        if (this.props.data == null || this.props.data == undefined) {
            return <View />;
        }
        const orderStatusStrData = OrderLogic.getOrderStatusStr({ data: this.props.data, merchantCode: this.props.merchantCode, orderRoleType: this.props.orderRoleType });
        const orderStatusStr = orderStatusStrData.orderStatusStr || '该定金商品不可退款!'
        const orderSubStatusStr = orderStatusStrData.orderSubStatusStr

        return (
            <ImageBackground style={[styles.center, { width: '100%', height: Display.w1(110) }]} source={require('../../img/order/statusBg.png')}>
                <View style={{ marginLeft: Display.w1(28) }}>
                    <TextView style={{ fontSize: 16, color: '#fff', fontWeight: '500', marginBottom: Display.w1(8) }}>{orderStatusStr}</TextView>
                    {
                        orderSubStatusStr ?
                            <TextView style={{ fontSize: 12, color: '#fff' }}>{orderSubStatusStr}</TextView> : null
                    }
                </View>
                <View style={{ height: Display.w1(16) }} />
            </ImageBackground>
        )
    }
}

export default OrderStatusView;
