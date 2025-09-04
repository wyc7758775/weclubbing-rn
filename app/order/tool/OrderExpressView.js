import React, { Component } from 'react';
import NavView from "../../core/NavView";
import { Dimensions, Image, TouchableOpacity, View } from "react-native";

import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import util from "../../core/util";
import ArrowRight from "../../component/ArrowRight";
import Toast from "react-native-root-toast";
import constant from "../../core/constant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
//订单详情-物流控件
class OrderExpressView extends NavView {

    constructor(props) {
        super(props);

        this.state = {
        }
    }

    static defaultProps = {
        data: null,
        expressDetail: null,
    };

    props: {
        data: any,
        expressDetail: any,
    }

    openExpress = (expressCode) => {
        if (expressCode) {
            this.openView("ExpressDetail", { expressCode: expressCode });
        } else {
            Toast.show('卖家未发货，暂无物流信息', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }
    }

    render() {
        if (this.props.data == null || this.props.data == undefined) {
            return <View />;
        }
        const orderData = this.props.data
        const itemOrderData = this.props.data.items[0]

        if (util.getTypeCodeType(itemOrderData.productTypeCode) !== 'EntityProduct') {
            return <View />;
        }

        var bShowExpress = false;
        if (itemOrderData.productTypeCode == "logistics" && orderData.addressType == "user") {
            bShowExpress = true;
        } else if (itemOrderData.productTypeCode == "logistics" && orderData.addressType == "merchant" && orderData.onshelfStoreCode !== orderData.storeCode) {
            // 代理
            bShowExpress = true;
        }

        if (!bShowExpress) {
            return <View />;
        }

        let detail = "加载中..."
        // 状态
        let status = orderData.trackingNumberExist ? '已发货' : "待发货.."
        //最新编辑时间
        let time = orderData.modifiedTime && util.timeChangeDate(orderData.modifiedTime) || ''


        let expressCode = null
        let variables = (this.props.data && this.props.data.variables) || []
        for (let i = 0; i < variables.length; i++) {
            var item = variables[i]
            if (item.keyName == "tracking_number") {
                expressCode = item.value
                break
            }
        }
        // console.log('售后的列表数据：', this.props.expressDetail)
        const expressDetail = this.props.expressDetail
        if (expressDetail) {
            if (expressDetail.num) {
                expressCode = expressDetail.num
            }
            if (expressDetail.list && expressDetail.list.length) {
                detail = expressDetail.list[0].description
                time = expressDetail.list[0].time
            }
            if (expressDetail.status) {
                status = expressDetail.status
            }
        }
        detail = detail === '加载中...'? '暂无物流信息': detail

        return (
            <View>
                {
                    this.props.data && this.props.data.status > 1 && bShowExpress ?
                        <TouchableOpacity style={[styles.editLine, { width: Display.w1(343), backgroundColor: "#ffffff", borderRadius: 12, paddingHorizontal: Display.w1(16), paddingVertical: Display.w1(16) }]}
                            onPress={press.onPress(this.openExpress, expressCode)}
                        >
                            <Image source={require("../../img/merchant/express.png")} style={{ width: Display.w1(19), height: Display.w1(19), tintColor: global_mainColor.mainColor }}></Image>
                            <View style={{ width: Display.w1(16) }}></View>
                            <View style={[styles.center, { width: Display.w1(260) }]}>
                                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontDeep14]}>{detail}</TextView>
                            </View>
                            <View style={{ flex: 1 }}></View>
                            <ArrowRight />
                        </TouchableOpacity>
                        : null
                }

            </View>

        )
    }

}

export default OrderExpressView;
