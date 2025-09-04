import React, { Component } from 'react';
import NavView from "../../core/NavView";
import { Clipboard, Dimensions, Image, ImageBackground, TouchableOpacity, Linking, View } from "react-native";

import Toast from "react-native-root-toast";

import util from "../../core/util";
import styles from "../../core/styles";
import Display from "../../core/Display";
import press from "../../core/press";
import TextView from "../../component/TextView";

import OrderLogic from "./OrderLogic";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//订单详情-虚拟订单券码
class OrderVirtualJuanView extends NavView {

    constructor(props) {
        super(props);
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

    }

    componentWillUnmount() {
    }

    //复制串码
    copyExpressCode = () => {
        var expressCode = null;
        var variables = this.props.data ? this.props.data.variables : [];
        for (var i = 0; i < variables.length; i++) {
            var item = variables[i];
            if (item.keyName == "tracking_number") {
                expressCode = item.value;
                break;
            }
        }
        if (expressCode) {
            Clipboard.setString(expressCode);
            Toast.show('已复制', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }
    }

    render() {
        if (!this.props.data) {
            return <View />
        }

        var expressCode = null;
        var variables = this.props.data.variables ? this.props.data.variables : [];
        for (var i = 0; i < variables.length; i++) {
            var item = variables[i];
            if (item.keyName == "tracking_number") {
                expressCode = item.value;
                break;
            }
        }

        var noExpressCodeStr = "";
        if (this.props.orderRoleType == 'customer') {
            if (this.props.data.status == 1) {
                noExpressCodeStr = "待付款无法查看！";
            } else if (this.props.data.status > 1) {
                noExpressCodeStr = "卖家暂未提供串码！";
            }
        } else if (this.props.orderRoleType == 'merchant') {
            var isOnshelfStore = OrderLogic.getIsOnshelfStore(this.props.data, this.props.merchantCode);
            var IsAgent = OrderLogic.IsHaveAgentStore(this.props.data);
            noExpressCodeStr = "您暂未提供串码！";
            if (IsAgent && isOnshelfStore) {
                noExpressCodeStr = "厂家暂未提供串码！";
            }
        }

        return (
            <View style={[styles.line, styles.middle, { width: Display.w1(343), borderRadius: 12, backgroundColor: "#ffffff", paddingVertical: Display.w1(7), paddingHorizontal: Display.w1(16) }]}
            >
                <View>
                    <TextView style={{ fontSize: 14, color: '#323232' }}>串码</TextView>
                    {
                        expressCode ?
                            <TextView style={{ fontSize: 12, color: '#5ABDFF', width: Display.w1(250) }} ellipsizeMode={"tail"} numberOfLines={3}>{expressCode}</TextView>
                            :
                            <TextView style={{ fontSize: 12, color: '#37424D' }}>{noExpressCodeStr}</TextView>
                    }
                </View>
                <View style={styles.flex} />
                {
                    expressCode ?
                        <TouchableOpacity onPress={this.copyExpressCode} style={[styles.centerView, {
                            paddingVertical: Display.w1(4), paddingHorizontal: Display.w1(8)
                            , borderRadius: 20,
                            borderWidth: 1,
                            borderColor: global_mainColor.mainColor
                        }]}>
                            <TextView style={{ fontSize: 12, color: global_mainColor.mainColor }}>复制</TextView>
                        </TouchableOpacity>
                        : null
                }
            </View>
        )
    }
}

export default OrderVirtualJuanView;
