'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import { DeviceEventEmitter, Dimensions, ScrollView, TouchableOpacity, View, Image } from 'react-native';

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
import ProductAfterServiceReturn from "./ProductAfterServiceReturn";

import OrderLogic from "./tool/OrderLogic";


const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

// 选择售后类型界面
class ProductAfterService extends NavView {
    constructor(props) {
        super(props)
        const navProps = this.props.navigation.state.params
        const orderData = navProps.orderData
        const data = navProps && navProps.data
        this.goBackKey = this.props.navigation.state && this.props.navigation.state.key
       
        this.state = {
            data: data,
            orderData: orderData,
            status: 'content'
        }
    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    load = () => {
        this.setState({ status: 'loading' })
    };

    loadSuccess = (status, resultCode, message, data) => {
        this.setState({ status: 'content' })
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({ status: 'content' })
    };

    renderContentView = () => {
        const { data, orderData } = this.state
        let onshelfStore = orderData && orderData.onshelfStore ? orderData.onshelfStore : null
        let createday = null
        if (orderData && orderData.createdTime) {
            createday = util.timeChangeDate(orderData.createdTime)
        }
        let image = require("../img/sharePageBg.jpg")
        if (data && data.productFileUrls && data.productFileUrls.length > 0) {
            let file = JSON.parse(data.productFileUrls)
            image = api.toSource(file.illustration[0])
        }
        let title = data.eventTitle || ''
        if (orderData && orderData.variables) {
            for (var i = 0; i < orderData.variables.length; i++) {
                if (orderData.variables[i].keyName == 'event_title') {
                    title = orderData.variables[i].value;
                } 
            }
        }
        // 售后类型
        let afterSaleType = OrderLogic.getAfterSaleType(data, orderData)
        let skuName = data.skuName || "默认"

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="售后服务" />
                <View style={{ backgroundColor: '#f6f6f6', flex: 1 }}>
                    <View style={[{
                        width: Display.w1(343), backgroundColor: "#ffffff", borderRadius: 12, marginTop: Display.w1(12), marginLeft: Display.w1(16),
                        paddingTop: Display.w1(16), paddingBottom: Display.w1(12), paddingHorizontal: Display.w1(12)
                    }]}>
                        {
                            onshelfStore ?
                                <View style={[styles.line, styles.middle]} onPress={() => {
                                    this.openView("GuideRealEstate", { code: onshelfStore.code })
                                    //util.touchRouterWechat(onshelfStore.code,'home',  { code: onshelfStore.code });

                                }}>
                                    {
                                        onshelfStore.bgUrls && onshelfStore.bgUrls[0] ?
                                            <Image style={{ width: Display.w1(22), height: Display.w1(22), borderRadius: Display.w1(11) }} source={api.toSource(onshelfStore.bgUrls[0])} />
                                            : null
                                    }
                                    <TextView style={{ fontSize: 12, color: '#37424D', marginLeft: Display.w1(4), width: Display.w1(200) }} numberOfLines={1}>{onshelfStore.name}</TextView>
                                    {/*<ArrowRight stroke={'#323232'}/>*/}
                                </View>
                                :
                                null
                        }
                        {
                            this.state.data ?
                                <View style={[styles.line, styles.middle, { marginTop: Display.w1(16) }]}>
                                    <Image style={{ width: Display.w1(90), height: Display.w1(90), borderRadius: 8 }} source={image} />
                                    <View style={{ marginLeft: Display.w1(12) }}>
                                        <TextView numberOfLines={2} ellipsizeMode={"tail"} style={{ fontSize: 12, color: '#37424D', width: Display.w1(200) }}>{title}</TextView>
                                        <View style={styles.flex} />
                                        <TextView style={{ fontSize: 12, color: '#a0a0a0', width: Display.w1(200) }} ellipsizeMode={"tail"} numberOfLines={1}>{skuName}</TextView>
                                        <TextView style={{ fontSize: 12, color: '#808080', maxWidth: Display.w1(220) }} ellipsizeMode={"tail"} numberOfLines={2}>创建日期：{createday}</TextView>
                                    </View>
                                </View>
                                :
                                null
                        }
                        <View style={{ height: 0.5, width: Display.w1(319), backgroundColor: '#EEEEEE', marginTop: Display.w1(16) }} />
                        <TextView style={{ fontSize: 14, color: '#37424D', marginTop: Display.w1(16) }}>售后类型</TextView>
                        <View style={{ height: Display.w1(16) }} />
                        {
                            afterSaleType == 'refund_order' || afterSaleType == 'return_order' ?
                                <TouchableOpacity style={[styles.line, styles.middle, { height: Display.w1(48), paddingLeft: Display.w1(4), paddingRight: Display.w1(4) }]}
                                    onPress={press.onPress(() => { this.openView('ProductAfterServiceReturn', { data: this.state.data, orderData: orderData, typeCode: 'refund_order', go_back_key: this.goBackKey }); })}
                                >
                                    <Image style={{ width: Display.w1(20), height: Display.w1(20), tintColor: global_mainColor.mainColor }} source={require('../img/order/backMoney.png')} />
                                    <TextView style={{ fontSize: 16, marginLeft: Display.w1(8), color: '#37424D' }}>申请仅退款</TextView>
                                    <View style={styles.flex} />
                                    <TextView style={{ fontSize: 14, marginRight: Display.w1(11), color: '#a0a0a0' }}>仅退款，不寄回商品</TextView>
                                    <ArrowRight stroke={'#D8D8D8'} />
                                </TouchableOpacity>
                                : null
                        }
                        {
                            afterSaleType == 'refund_order' || afterSaleType == 'return_order' ?
                                <View style={{ width: screenW, height: 0.5, backgroundColor: '#eee' }} />
                                : null
                        }
                        {
                            afterSaleType == 'return_order' ?
                                <TouchableOpacity style={[styles.line, styles.middle, { height: Display.w1(48), paddingLeft: Display.w1(4), paddingRight: Display.w1(4) }]}
                                    onPress={press.onPress(() => { this.openView('ProductAfterServiceReturn', { data: this.state.data, orderData: orderData, typeCode: 'return_order', go_back_key: this.goBackKey }); })}
                                >
                                    <Image style={{ width: Display.w1(20), height: Display.w1(20), tintColor: global_mainColor.mainColor }} source={require('../img/order/back.png')} />
                                    <TextView style={{ fontSize: 16, marginLeft: Display.w1(8), color: '#37424D' }}>退货退款</TextView>
                                    <View style={styles.flex} />
                                    <TextView style={{ fontSize: 14, marginRight: Display.w1(11), color: '#a0a0a0' }}>寄回商品退款</TextView>
                                    <ArrowRight stroke={'#D8D8D8'} />
                                </TouchableOpacity>
                                : null
                        }
                    </View>
                </View>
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

export default ProductAfterService;
