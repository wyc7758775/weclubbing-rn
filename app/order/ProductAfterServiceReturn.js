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
import AutoExpandingInput from "../component/AutoExpandingInput";

import PopupWindow from "../component/PopupWindow";
import DropDownMenu from "../component/DropDownMenu";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class ProductAfterServiceReturn extends NavView {

    constructor(props) {
        super(props)
        const navProps = this.props.navigation.state.params
        const data = navProps && navProps.data
        const orderData = navProps.orderData
        console.log('要处理的单号：', data)
        this.typeCode = null
        if (navProps && navProps.typeCode) {
            this.typeCode = navProps.typeCode
        }

        this.goBackKey = null
        if (navProps && navProps.go_back_key) {
            this.goBackKey = navProps.go_back_key
        }

        this.state = {
            data: data,
            orderData: orderData,
            status: 'content',
            title: '',
            description: '',
            url: [],
            showLine: false,
        }

        this.titleArr = ['尺寸规格与商品描述不符', '商品残破/超过保质期/缺少部件', '发货时间过长/未发货', '其它']
        if (data) {
            if (util.getTypeCodeType(data.typeCode) == 'VirtualProduct') {
                this.titleArr = ['双方协商一致退款', '后悔不想要了', '截止时间过长/未发货', '其它原因']
            } else if (util.getTypeCodeType(data.typeCode) == 'EntityProduct') {
                this.titleArr = ['尺寸规格与商品描述不符', '商品残破/超过保质期/缺少部件', '发货时间过长/未发货', '其它']
            }
        }
    }

    componentDidMount() {
    }

    componentWillUnmount() {
        if (this.goBackKey && this.bSubmitSuccess) {
            this.props.navigation.goBack(this.goBackKey);
        }
    }

    btnSubmit = () => {
        if (this.state.title.length == 0) {
            Toast.show('请选择理由', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return;
        }
        const { data, orderData } = this.state
        if (data&& this.typeCode) {
            let params = {
                orderCode: data.code,
                typeCode: this.typeCode,
                title: this.state.title,
                description: this.state.description,
                url: JSON.stringify(this.state.url),
            }
            console.log('发起售后参数：', params)
            api.customer_order_complain(params, this.customer_order_complain_success, this.customer_order_complain_error);

            this.setState({ status: 'loading' });
        }
    }

    customer_order_complain_success = (status, resultCode, message, data) => {
        DeviceEventEmitter.emit('taskMerchantManage', {isRefresh: true, orderCode: this.state.data.code});
        Toast.show('提交成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        this.setState({ status: 'content' });
        this.exitView();
        this.bSubmitSuccess = true;
    }

    customer_order_complain_error = (status, resultCode, message, data) => {
        Toast.show(`提交失败,${message}`, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        this.setState({ status: 'content' });
    }

    openMerchant = () => {
        var onshelfStore = this.state.data && this.state.data.onshelfStore ? this.state.data.onshelfStore : null;
        if (onshelfStore && api.d.user) {
            this.openView('GuideRealEstate', { userId: api.d.user.id, code: onshelfStore.code });
            //util.touchRouterWechat(onshelfStore.code,'home',  { userId: api.d.user.id, code: onshelfStore.code });

        }
    }

    showLine = () => {
        this.setState({ showLine: true });
    }

    showLineOff = (line) => {
        if (this.titleArr[line]) {
            this.setState({ title: this.titleArr[line], showLine: false });
        } else {
            this.setState({ showLine: false });
        }
    }

    renderContentView = () => {
        const { data, orderData, typeCode } = this.state
        if (!data || !orderData) {
            return (
                <View></View>
            )
        }
        const secondaryOrderData = data
        const onshelfStore = orderData.onshelfStore ? orderData.onshelfStore : null
        let createDay = orderData.createdTime && util.timeChangeDate(orderData.createdTime)
      
        // 实付金额
        let payPrice = secondaryOrderData.payPrice && util.fen2yuan(secondaryOrderData.payPrice)
        // 退款金额
        let finalPrice = payPrice
        // 违约金
        let damagePrice = 0
        if (secondaryOrderData.damagePrice && secondaryOrderData.typeCode == 'deposit') {
            damagePrice = util.fen2yuan(secondaryOrderData.damagePrice)
            finalPrice = secondaryOrderData.payPrice - secondaryOrderData.damagePrice
            if (finalPrice < 0) {
                finalPrice = 0;
            }
            finalPrice = util.fen2yuan(finalPrice)
        }
        let skuName =  secondaryOrderData.skuName || "默认"
        let title = data.eventTitle || ''
        // 商品图
        let eventImage = null
        if (data && data.productFileUrls && data.productFileUrls.length > 0) {
            let file = JSON.parse(data.productFileUrls)
            eventImage = api.toSource(file.illustration[0])
        }
        if (orderData.variables) {
            for (var i = 0; i < orderData.variables.length; i++) {
                if (orderData.variables[i].keyName == 'event_title') {
                    title = orderData.variables[i].value;
                }
                if (orderData.variables[i].keyName == 'event_filejson') {
                    var fileJson = orderData.variables[i].value
                    var file = util.jsonParse(fileJson);
                    if (file && file.illustration) {
                        eventImage = api.toSource(file.illustration[0]);
                    }
                }
            }
        }
        let titleStr = "";
        let afterSaleTypeStr = ""
        if (this.typeCode == 'return_order') {
            titleStr = "申请退货退款"
            afterSaleTypeStr = "退货退款"
        } else if (this.typeCode == 'refund_order') {
            titleStr = "申请仅退款"
            afterSaleTypeStr = "仅退款"
        }


        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={titleStr} />
                <ScrollView style={{ backgroundColor: '#f6f6f6' }}>
                    <View style={{ marginVertical: Display.w1(12), marginHorizontal: Display.w1(16), paddingHorizontal: Display.w1(12), paddingVertical: Display.w1(16), borderRadius: 12, backgroundColor: '#fff' }}>
                        {
                            onshelfStore ?
                                <TouchableOpacity style={[styles.line, styles.middle]}
                                    onPress={press.onPress(this.openMerchant)}>
                                    {
                                        onshelfStore.bgUrls && onshelfStore.bgUrls[0] ?
                                            <Image style={{ width: Display.w1(16), height: Display.w1(16), borderRadius: 4 }} source={api.toSource(onshelfStore.bgUrls[0])} />
                                            : null
                                    }
                                    <TextView style={{ fontSize: 12, color: '#37424D', marginLeft: Display.w1(4), maxWidth: Display.w1(220) }} numberOfLines={1}>{onshelfStore.name}</TextView>
                                    <View style={styles.flex} />
                                    <ArrowRight stroke={'#D8D8D8'} />
                                </TouchableOpacity>
                                :
                                null
                        }
                        {
                            orderData ?
                                <TouchableOpacity style={[styles.line, styles.middle, { marginTop: Display.w1(16) }]}
                                    onPress={() => {
                                        if (orderData.eventCode) {
                                            if (orderData.refUserCode) {
                                                this.openView("MerchantProduct", { eventCode: orderData.eventCode, clerk_code: orderData.refUserCode });
                                            } else {
                                                this.openView("MerchantProduct", { eventCode: orderData.eventCode });
                                            }
                                        }
                                    }}
                                >
                                    {
                                        eventImage ?
                                            <Image style={{ width: Display.w1(90), height: Display.w1(90), borderRadius: 4 }} source={eventImage} />
                                            : <View style={{ width: Display.w1(90), height: Display.w1(90), borderRadius: 4, backgroundColor: '#f6f6f6' }} />
                                    }
                                    <View style={{ marginLeft: Display.w1(12) }}>
                                        <TextView style={{ fontSize: 12, color: '#37424D', width: Display.w1(210) }} ellipsizeMode={"tail"} numberOfLines={2}>{title}</TextView>
                                        <TextView style={{ fontSize: 12, color: '#a0a0a0', width: Display.w1(230), marginTop: Display.w1(4) }} ellipsizeMode={"tail"} numberOfLines={1}>{skuName}</TextView>
                                        <View style={styles.flex} />
                                        <TextView style={{ fontSize: 12, color: '#808080', width: Display.w1(230) }} ellipsizeMode={"tail"} numberOfLines={2}>创建日期：{createDay}</TextView>
                                    </View>
                                </TouchableOpacity>
                                :
                                null
                        }
                    </View>
                    <View style={{ borderTopLeftRadius: 12, borderTopRightRadius: 12, backgroundColor: '#fff', paddingTop: Display.w1(12) }}>
                        <TouchableOpacity style={[styles.line, styles.middle, { height: Display.w1(40), paddingHorizontal: Display.w1(16) }]}
                            onPress={press.onPress(this.showLine)}
                        >
                            <TextView style={{ fontSize: 14, color: '#37424D' }}>选择理由</TextView>
                            <View style={styles.flex} />
                            {
                                this.state.title.length > 0 ?
                                    <TextView style={{ fontSize: 14, color: '#37424D', textAlign: 'right', marginRight: Display.w1(12), width: Display.w1(240) }} ellipsizeMode={"tail"} numberOfLines={1}>{this.state.title}</TextView>
                                    :
                                    <TextView style={{ fontSize: 12, color: '#D8D8D8', marginRight: Display.w1(12) }}>请选择</TextView>
                            }
                            <ArrowRight stroke={'#D8D8D8'} width={Display.w1(8)} height={Display.w1(12)} />
                        </TouchableOpacity>
                        <View style={[styles.line, styles.middle, { height: Display.w1(40), paddingHorizontal: Display.w1(16) }]}>
                            <TextView style={{ fontSize: 14, color: '#37424D' }}>实付金额</TextView>
                            <View style={styles.flex} />
                            <TextView style={{ fontSize: 14, color: '#37424D' }}>¥{payPrice}</TextView>
                        </View>
                        {
                            orderData && orderData.typeCode == 'deposit' ?
                                <View style={[styles.line, styles.middle, { height: Display.w1(40), paddingHorizontal: Display.w1(16) }]}>
                                    <TextView style={{ fontSize: 14, color: '#37424D' }}>扣除违约金</TextView>
                                    <View style={styles.flex} />
                                    <TextView style={{ fontSize: 14, color: '#37424D' }}>¥{damagePrice}</TextView>
                                </View>
                                : null
                        }
                        <View style={[styles.line, styles.middle, { height: Display.w1(40), paddingHorizontal: Display.w1(16) }]}>
                            <TextView style={{ fontSize: 14, color: '#37424D' }}>退款金额</TextView>
                            <View style={styles.flex} />
                            <TextView style={{ fontSize: 14, color: '#37424D' }}>¥{finalPrice}</TextView>
                        </View>
                        <TextView style={{ fontSize: 14, color: '#37424D', marginLeft: Display.w1(16), marginTop: Display.w1(10) }}>{afterSaleTypeStr}说明</TextView>
                        <View style={{ marginLeft: Display.w1(16), marginTop: Display.w1(12), borderWidth: 1, borderColor: "#eee", width: Display.w1(343), padding: Display.w1(8) }}>
                            <AutoExpandingInput
                                onChangeText={(content) => { this.setState({ description: content }) }}
                                fontSize={14}
                                height={Display.w1(64)}
                                maxLength={200}
                                placeholder={'请填写说明（选填）'}
                                multiline={true}
                                value={this.state.description} />
                            <View style={[styles.line, styles.middle, styles.right]}>
                                <TextView style={[{ fontSize: 12, color: '#CCCCCC' }]}>{this.state.description.length}</TextView>
                                <TextView style={[{ fontSize: 12, color: '#CCCCCC' }]}>/200</TextView>
                            </View>
                        </View>
                        <View style={[styles.editLine, { marginTop: Display.w1(31), marginLeft: Display.w1(16) }]}>
                            <TextView style={{ fontSize: 14, color: '#37424D' }}>上传凭证</TextView>
                            <TextView style={{ fontSize: 14, color: '#D8D8D8', marginLeft: Display.w1(8) }}>(选填)</TextView>
                        </View>
                        <View style={{ paddingLeft: Display.w1(16), marginTop: Display.w1(12) }}>
                            <MediaEditorGroup
                                data={this.state.url} size={6}
                                onSave={(arr) => { this.setState({ url: arr }) }} upload={api.uploadFile} uploads={api.uploadFiles}
                                uploadPath="merchant/order" />
                            <View style={{ height: Display.w1(48) }} />
                        </View>
                    </View>
                    <View style={{ height: Display.w1(90), backgroundColor: '#fff' }} />
                </ScrollView>
                <TouchableOpacity style={[styles.absolute, styles.centerView, { bottom: Display.w1(24), width: Display.w1(343), height: Display.w1(44), marginLeft: Display.w1(16), backgroundColor: global_mainColor.mainColor, borderRadius: 22 }]}
                    onPress={press.onPress(this.btnSubmit)}
                >
                    <TextView style={{ fontSize: 16, color: '#fff' }}>提交</TextView>
                </TouchableOpacity>
                {
                    this.state.showLine ?
                        <TouchableOpacity style={[styles.absolute, { height: constant.WINDOW.height, width: constant.WINDOW.width, backgroundColor: "#40404070" }]} mOpacity={1} onPress={() => { this.setState({ showLine: false }) }}>
                            <View style={[styles.absolute, { width: constant.WINDOW.width, bottom: 0 }]}>
                                <DropDownMenu callback={this.showLineOff} mText={this.titleArr} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </TouchableOpacity> : null
                }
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

export default ProductAfterServiceReturn;
