'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import { DeviceEventEmitter, Dimensions, ScrollView, TouchableOpacity, TouchableWithoutFeedback, View, Image, ImageBackground, Platform, RefreshControl } from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import api from "../core/api";
import NavView from '../core/NavView';
import util from "../core/util";
import UserView from "../core/UserView";
import press from "../core/press";
import Display from "../core/Display";

import MultiView from "../component/multiview/index";
import TitleBar from "../component/TitleBar";
import ArrowRight from "../component/ArrowRight";
import TextView from "../component/TextView";
import TextInput from "../component/textinput/index";
import MediaEditorGroup from "../component/MediaEditorGroup";
import constant from "../core/constant";

import PopupWindow from "../component/PopupWindow";
import DropDownMenu from "../component/DropDownMenu";
import ScanLogistics from "./ScanLogistics";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

// 售后-上传物流单号
class UploadLogisticsInfo extends NavView {

    constructor(props) {
        super(props);
        const navProps = this.props.navigation.state.params
        const secondaryData = navProps && navProps.data
        // const orderData = navProps.orderData
        const orderData = navProps.data

        this.state = {
            status: 'content',
            content: '',
            url: [],
            secondaryData: secondaryData,
            orderData: orderData
        };
    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    logisticsNumCallBack = (text) => {
        this.setState({ content: text });
    }

    btnSubmit = () => {
        const { secondaryData, orderData, content, url } = this.state
        if (content.length == 0) {
            Toast.show('请填写物流单号', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            return
        }
        if (secondaryData && secondaryData.items[0]  && secondaryData.items[0].afterSale) {
            let customContent = {
                content: content
            }
            const params = {
                afterSaleCode: secondaryData.items[0].afterSale.code,
                typeCode: 'upload_return_info',
                content: JSON.stringify(customContent),
                userCode: api.d.user.code,
                url: JSON.stringify(url),
            }
            this.setState({ status: 'loading' })
            console.log(params)
            api.after_sale_reply(params, this.customer_order_complain_success, this.customer_order_complain_error)

            
        }
    }

    customer_order_complain_success = (status, resultCode, message, data) => {
        Toast.show('提交成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        DeviceEventEmitter.emit('taskMerchantManage');
        this.setState({ status: 'content' });
        this.exitView();
    }

    customer_order_complain_error = (status, resultCode, message, data) => {
        Toast.show('提交失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        this.setState({ status: 'content' });
    }

    renderContentView = () => {
        const { secondaryData, orderData } = this.state
        if (!secondaryData || !orderData) {
            console.log(secondaryData)
            console.log(orderData)
            return (<View></View>)
        }
        let afterSale = orderData.afterSale || null
        let final = util.fen2yuan(secondaryData.totalPrice)

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="上传寄回凭证" />
                <ScrollView>
                    <View style={{ marginLeft: Display.w1(16), marginTop: Display.w1(24) }}>
                        <TextView style={{ fontSize: 14, color: "#323232" }}>退货物流单号</TextView>
                    </View>
                    <View style={[styles.line, styles.middle, {
                        marginLeft: Display.w1(16), marginTop: Display.w1(10), paddingHorizontal: Display.w1(12),
                        height: Display.w1(48), width: Display.w1(343), borderWidth: 1, borderColor: '#eee', borderRadius: 8
                    }]}>
                        <TextInput
                            onChangeText={(content) => { this.setState({ content: content }) }}
                            placeholder={"请填写寄回物流单号"}
                            placeholderTextColor={"#D8D8D8"}
                            keyboardType="numeric"
                            underlineColor="transparent"
                            value={this.state.content}
                            style={{ fontSize: 14, flex: 1, color: '#323232' }} />
                        <TouchableOpacity style={{ marginLeft: Display.w1(10) }} onPress={press.onPress(() => { this.openView('ScanLogistics', { callback: this.logisticsNumCallBack }) })}>
                            <Image style={{ tintColor: "#323232", width: Display.w1(20), height: Display.w1(20) }} source={require("../img/scan.png")}></Image>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
                <View style={{ width: screenW, height: 1, backgroundColor: '#eee' }} />
                <TouchableOpacity style={[styles.center, styles.bottom, { width: screenW, height: Display.w1(48), paddingRight: Display.w1(15) }]}
                    onPress={press.onPress(this.btnSubmit)}
                >
                    <View style={[styles.centerView, { width: Display.w1(80), height: Display.w1(28), borderWidth: 1, borderRadius: 2, borderColor: global_mainColor.mainColor }]}>
                        <TextView style={{ fontSize: 12, color: global_mainColor.mainColor }}>完成上传</TextView>
                    </View>
                </TouchableOpacity>
            </View>
        );
    };

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView view={this.renderView} />
        );
    }

}

export default UploadLogisticsInfo;
