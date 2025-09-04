import React, { Component } from 'react';
import NavView from "../../core/NavView";
import { Dimensions, Image, TouchableOpacity, View, ListView } from "react-native";

import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import util from "../../core/util";
import api from "../../core/api";
import constant from "../../core/constant";

import MediaView from "../../component/MediaView";

import OrderLogic from "./OrderLogic";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

// 订单详情-售后信息
class OrderAfterSaleInfoView extends NavView {

    constructor(props) {
        super(props);
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });

    }

    static defaultProps = {
        data: null,
        orderRoleType: '',       //用户订单'customer' 还是商家订单'merchant'
        merchantCode: null,
    };

    props: {
        data: any,
        orderRoleType: any,
        merchantCode: any,
    };

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    getTypeInfoView = () => {
        let typeImage = <Image style={{ width: Display.w1(20), height: Display.w1(20), tintColor: global_mainColor.mainColor }} source={require('../../img/order/backMoney.png')} />
        let afterSaleType = OrderLogic.getAfterSaleType(this.props.data.items[0], this.props.data)
        let afterSaleTypeStr = ""
        if (afterSaleType == 'return_order') {
            afterSaleTypeStr = "退货退款"
            typeImage = <Image style={{ width: Display.w1(20), height: Display.w1(20), tintColor: global_mainColor.mainColor }} source={require('../../img/order/backMoney.png')} />
        } else if (afterSaleType == 'refund_order') {
            afterSaleTypeStr = "申请退款"
            typeImage = <Image style={{ width: Display.w1(20), height: Display.w1(20), tintColor: global_mainColor.mainColor }} source={require('../../img/order/back.png')} />
        }

        let orderStatusStrData = OrderLogic.getOrderStatusStr({ data: this.props.data, merchantCode: this.props.merchantCode, orderRoleType: this.props.orderRoleType, status: 2 })
        let orderStatusStr = orderStatusStrData.orderStatusStr

        return (
            <View style={styles.editLine}>
                {typeImage}
                <TextView style={{ fontSize: 16, color: '#37424D', marginLeft: Display.w1(8) }}>{afterSaleTypeStr}</TextView>
                <View style={styles.flex} />
                <TextView style={{ fontSize: 14, color: global_mainColor.mainColor }}>{orderStatusStr}</TextView>
            </View>
        );
    }

    render() {
        if (!this.props.data == null || this.props.data == undefined) {
            return <View />;
        }
        const goodItemOrder = this.props.data.items[0]
        const orderData = this.props.data

        if (!goodItemOrder.afterSale == null || goodItemOrder.afterSale == undefined) {
            return <View />
        }

        var reason = goodItemOrder.afterSale.title ? goodItemOrder.afterSale.title : ""
        var description = goodItemOrder.afterSale.description ? goodItemOrder.afterSale.description : "无"
        var urls = [];

        if (goodItemOrder.afterSale.url) {
            try {
                urls = JSON.parse(goodItemOrder.afterSale.url)
            } catch (e) {
            }
        }

        let dataList = this.ds.cloneWithRows(urls)
        var price = orderData.totalPrice
        var afterSaleCreatTime = goodItemOrder.afterSale.createdTime

        var afterSaleType = OrderLogic.getAfterSaleType(goodItemOrder, orderData);
        var afterSaleTypeStr = ""
        if (afterSaleType == 'return_order') {
            afterSaleTypeStr = "退货"
        } else if (afterSaleType == 'refund_order') {
            afterSaleTypeStr = "退款"
        }

        // 实付金额
        const totalPrice = util.fen2yuan(goodItemOrder.totalPrice) || 0
        // 退款金额
        let finalPrice = totalPrice
        // 违约金
        let damagePrice = 0
        if (goodItemOrder.damagePrice && goodItemOrder.typeCode == 'deposit') {
            damagePrice = util.fen2yuan(goodItemOrder.damagePrice)
            finalPrice = util.fen2yuan(goodItemOrder.totalPrice - goodItemOrder.damagePrice)
        }

        return (
            <View style={[{
                width: Display.w1(343), backgroundColor: "#ffffff", borderRadius: 12,
                paddingTop: Display.w1(16), paddingBottom: Display.w1(12), paddingHorizontal: Display.w1(16)
            }]}>
                {
                    this.getTypeInfoView()
                }
                <View style={{ width: Display.w1(311), height: 1, marginTop: Display.w1(16), backgroundColor: "#EEEEEE" }} />
                <View style={[styles.line, styles.middle, { height: Display.w1(40) }]}>
                    <TextView style={{ fontSize: 14, color: "#37424D" }}>退款金额</TextView>
                    <View style={styles.flex} />
                    <TextView style={{ fontSize: 14, color: '#37424D' }}>¥{finalPrice}</TextView>
                </View>
                {
                    this.props.data && goodItemOrder.damagePrice && goodItemOrder.typeCode == 'deposit' ?
                        <View style={[styles.line, styles.middle, { height: Display.w1(40) }]}>
                            <TextView style={{ fontSize: 14, color: "#37424D" }}>扣除违约金</TextView>
                            <View style={styles.flex} />
                            <TextView style={{ fontSize: 14, color: '#FF3B30' }}>-¥{damagePrice}</TextView>
                        </View>
                        : null
                }
                <View style={[styles.line, styles.middle, { height: Display.w1(40) }]}>
                    <TextView style={{ fontSize: 14, color: "#37424D" }}>申请时间</TextView>
                    <View style={styles.flex} />
                    <TextView style={{ fontSize: 14, color: '#808080' }}>{util.format(afterSaleCreatTime, "YYYY年MM月DD日 HH:mm:ss")}</TextView>
                </View>
                <View style={[styles.editLine, { paddingVertical: Display.w1(10) }]}>
                    <TextView style={{ fontSize: 14, color: "#37424D" }}>{afterSaleTypeStr}理由</TextView>
                    <View style={styles.flex} />
                    <TextView style={{ fontSize: 14, color: "#808080", maxWidth: Display.w1(200) }} numberOfLines={1}>{reason}</TextView>
                </View>
                <View style={[styles.center, { paddingVertical: Display.w1(10) }]}>
                    <TextView style={{ fontSize: 14, color: "#37424D" }}>退款说明</TextView>
                    <TextView style={{ fontSize: 14, color: "#808080", marginTop: Display.w1(4) }}>{description}</TextView>
                </View>
                {
                    urls && urls.length > 0 ?
                        <View style={{ marginTop: Display.w1(10) }}>
                            <TextView style={[{ fontSize: 14, color: "#37424D" }, { marginBottom: Display.w1(11) }]}>退款凭证</TextView>
                            <ListView dataSource={dataList}
                                renderRow={(data) => {
                                    return (
                                        <View style={{ marginRight: Display.w1(8) }}>
                                            <MediaView width={Display.w1(60)} height={Display.w1(60)} borderWidth={4} source={api.toSource(data)} list={urls}
                                                index={data.index} data={data.index} />
                                        </View>

                                    );
                                }}
                                removeClippedSubviews={false}
                                contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', width: constant.WINDOW.width - Display.w1(30) }}
                                scrollEnabled={false} />
                        </View> : null
                }
            </View>
        )
    }

}

export default OrderAfterSaleInfoView;
