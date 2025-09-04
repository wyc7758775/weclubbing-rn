"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import { DeviceEventEmitter, Image, TouchableOpacity, View, } from 'react-native';
import api from "../core/api";
import Toast from "react-native-root-toast";
import TitleBar from "../component/TitleBar";
import styles from "../core/styles";
import TextView from "../component/TextView";
import * as Display from "../core/Display";
import MultiView from "../component/multiview";
import constant from "../core/constant";
import NavView from "../core/NavView";
import ScanLogistics from "./ScanLogistics";
import TextInput from '../component/textinput';
import ModelAlert from '../component/ModelAlert';
import { submitTrackingNumber } from '../pages/OrderMerchantManage/apis'

class SubmitLogisticsNumber extends NavView {

    constructor(props) {
        super(props);
        this.orderCode = "";
        const navParams = this.props.navigation.state.params
        if (this.props.navigation.state.params && this.props.navigation.state.params.orderCode) {
            this.orderCode = this.props.navigation.state.params.orderCode;
        }
        console.log('啥玩意儿啊:', navParams)
        this.state = {
            status: "content",
            logisticsNumError: false,
            logisticsNum: null,
            check: false,
            successData: null,
            data: null,
            orderData: navParams.orderData
        }
        var params = this.props.navigation.state.params;
        this.goBackKey = null;
        if (params && params.go_back_key) {
            this.goBackKey = params.go_back_key;
        }
    }

    componentDidMount() {
    }

    componentWillUnmount() {
        // 移除监听
    }

    /**
     * 提交物流单号
     * 先检查物流单号是否存在
     * 再提交物流单号
     */
    btnSubmit = () => {
        if (this.state.logisticsNum != null && this.state.logisticsNum != undefined) {
            this.setState({ status: "loading" });
            const params = {
                orderCodes: this.getOrderCodes(),
                trackingNumber: this.state.logisticsNum
            }
            api.tracking_search(this.state.logisticsNum,
                (status, resultCode, message, data) => {
                    if (data && data.apiSuccess) {
                        this.submitLogisticsNum();
                    } else {
                        this.setState({ status: "content" });
                        if (this.alertRef) {
                            this.alertRef.show({ description: '暂未查询到物流信息，是否继续提交', onPressSure: this.submitLogisticsNum, sureText: '确定' });
                        }
                    }
                },
                (status, resultCode, message, data) => {
                    Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    this.setState({ status: "content" });
                }
            );

        } else {
            Toast.show('请填写物流单号', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }
    }
    getOrderCodes = () => {
        const { orderData } = this.state
        try {
            if (!orderData) {
                return ''
            }
            let tempOrderCodes = []
            orderData && orderData.items.map(item => {
                tempOrderCodes.push(item.code)
            })
            return tempOrderCodes.join(',')
        } catch (e) {}
    }

    submitLogisticsNum = () => {
        this.setState({ status: "loading" });
        // api.customer_order_tracking_number(this.orderCode,this.state.logisticsNum,this.trackingSuccess,this.trackingError);
        const orderCodes = this.getOrderCodes()
        const params = {
            orderCodes: orderCodes,
            trackingNumber: this.state.logisticsNum
        }
        submitTrackingNumber(params, this.trackingSuccess, this.trackingError);
    }

    trackingSuccess = (status, resultCode, message, data) => {
        this.setState({ status: "content", check: true });
        DeviceEventEmitter.emit("taskMerchantManage");
        Toast.show('提交物流单号成功', { duration: Toast.durations.LONG, position: Toast.positions.BOTTOM });
    }
    trackingError = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
        Toast.show('提交物流单号失败' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    /**
     * 退出
     */
    gobackTo = () => {
        this.props.navigation.goBack(this.goBackKey);
    }


    /**
     * 扫一扫回调
     */
    scan = () => {
        this.openView("ScanLogistics", { callback: this.scanSuccess })
    }

    scanSuccess = (data) => {
        this.state.logisticsNum = data;
        this.setState({ logisticsNum: data });
    }

    renderView = () => {
        var orderNum = this.state.logisticsNum;
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={"发货"} />
                {
                    this.state.check ?
                        <View>
                            <View style={[styles.middle, { marginTop: Display.w1(30) }]}>
                                <Image style={{ width: Display.w1(70), height: Display.w1(70) }} source={require("../img/merchant/audit.png")} />
                                <View style={{ height: Display.w1(16) }}></View>
                                <TextView style={[styles.fontDeep18]}>提交物流单号成功</TextView>
                                <TouchableOpacity style={[styles.centerView, { marginTop: Display.w1(30), width: Display.w1(345), height: Display.w1(44), borderRadius: 3, backgroundColor: global_mainColor.mainColor }]}
                                    onPress={this.gobackTo}
                                >
                                    <TextView style={[styles.fontWhite18]}>返回</TextView>
                                </TouchableOpacity>
                            </View>
                        </View>
                        :
                        <View style={{ flex: 1 }}>
                            <View style={{ marginLeft: Display.w1(15), marginTop: Display.w1(15) }}>
                                <TextView style={[styles.fontTitle18]}>物流单号</TextView>
                            </View>
                            <View style={[styles.line, styles.middle, styles.center, { margin: Display.w1(15), height: Display.w1(45), width: constant.WINDOW.width - Display.w1(30), borderRadius: 3 }]}>
                                <View style={[styles.line, styles.flex, styles.center, styles.middle, styles.padding10, { borderRadius: 3, borderWidth: 1, borderColor: "#eeeeee", height: Display.w1(45) }]}>
                                    <TextInput
                                        onChangeText={
                                            (content) => {
                                                var reg = /[\u4e00-\u9fa5]/g;
                                                var v = content.replace(reg, "");
                                                this.setState({ logisticsNum: v });
                                            }}
                                        placeholder={"填写发货的物流单号"}
                                        underlineColor="transparent"
                                        value={orderNum}
                                        style={[styles.edit, styles.padding0, styles.paddingLeft10, styles.paddingRight10]} />
                                    <TouchableOpacity onPress={this.scan} style={[styles.absolute, { right: 6, top: Display.w1(13) }]}>
                                        <Image style={{ tintColor: "#323232", width: Display.w1(20), height: Display.w1(20) }} source={require("../img/scan.png")}></Image>
                                    </TouchableOpacity>
                                </View>
                            </View>
                            <TouchableOpacity onPress={this.btnSubmit} style={[styles.absolute, styles.center, styles.middle, { bottom: 0, height: Display.w1(48), width: constant.WINDOW.width, backgroundColor: global_mainColor.mainColor }]}>
                                <TextView style={[styles.fontWhiteTitle16]}>完成</TextView>
                            </TouchableOpacity>
                        </View>
                }
                {/*提示框*/}
                <ModelAlert ref={(ref) => { this.alertRef = ref; }} title={'提示'} />
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderView} />
        );
    }
}
export default SubmitLogisticsNumber;
