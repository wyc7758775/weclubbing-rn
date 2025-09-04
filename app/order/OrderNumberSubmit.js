"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import { DeviceEventEmitter, Image, TouchableOpacity, View, ScrollView} from 'react-native';
import styles from "../core/styles";
import NavView from '../core/NavView';
import TitleBar from "../component/TitleBar";
import press from "../core/press"
import constant from "../core/constant";
import ButtonSubmit from "../component/ButtonSubmit";
import Display from "../core/Display";
import api from "../core/api";
import Toast from "react-native-root-toast";
import MultiView from "../component/multiview/index";
import TextInput from '../component/textinput/index';
import TextView from "../component/TextView";
import ImageCache from "../component/ImageCache";

import util from "../core/util";
import ArrowRight from "../component/ArrowRight";
import { customer_order_finish, getUserOrderDetail } from '../pages/OrderManage/apis'
import { submitTrackingNumber } from '../pages/OrderMerchantManage/apis'

/**
 * 提交核销 OR 提交物流单号
 */
class OrderNumberSubmit extends NavView {

    constructor(props) {
        super(props);
        this.Qrcode = "";
        this.orderCode = "";
        if (this.props.navigation.state.params && this.props.navigation.state.params.orderCode) {
            this.orderCode = this.props.navigation.state.params.orderCode;
        }

        this.type = 0;
        if (this.props.navigation.state.params && this.props.navigation.state.params.type) {
            this.type = this.props.navigation.state.params.type;
        }
        this.title = "单号";
        if (this.type == 0) {
            this.title = "单号";
        } else if (this.type == 1) {
            this.title = "核销券码";
        }

        this.state = {
            status: "content",
            num: null,
            check: false,
            successData: null,
            data: null,
        }

        var params = this.props.navigation.state.params
        if (params && params.editorData != null && params.editorData != undefined) {
            var number = params.editorData.data
            this.state.num = number.replace(/\"/g, "")
        }

        this.goBackKey = null;
        if (params && params.go_back_key) {
            this.goBackKey = params.go_back_key
        }
    }

    componentDidMount() {
        if (this.type == 1 && this.state.num) {
            this.setState({ status: "loading" })
            // api.customer_order_info(this.state.num, this.loadOrderSuccess, this.loadOrderError);
            getUserOrderDetail({orderCodes: this.state.num}, this.loadOrderSuccess, this.loadOrderError)
        }
    }

    componentWillUnmount() {
    }

    getData = () => {
        if (this.type != 0) {
            var re = /^[0-9]+.?[0-9]*$/
            if (!re.test(this.state.num)) {
                Toast.show('请输入数字单号，且不包含其他非数字字符', { duration: Toast.durations.LONG, position: Toast.positions.BOTTOM })
                return
            }
        }
        this.setState({ status: "loading" })
        getUserOrderDetail({orderCodes: this.state.num}, this.loadOrderSuccess, this.loadOrderError)
    }


    loadOrderSuccess = (status, resultCode, message, data) => {
        if (data) {
            var title = '';
            var description = '';
            if (data.variables) {
                for (var i = 0; i < data.variables.length; i++) {
                    if (data.variables[i].keyName == 'event_title') {
                        title = data.variables[i].value;
                    } else if (data.variables[i].keyName == 'event_description') {
                        description = data.variables[i].value;
                    }
                }
            }
            this.setState({ data: data, title: title, description: description, status: "content" });
        } else {
            this.setState({ status: "content" });
        }
    }

    loadOrderError = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
        Toast.show('订单查询出错，请确认订单号是否正确', { duration: Toast.durations.LONG, position: Toast.positions.BOTTOM });

    }
    getOrderCodes = () => {
        try { 
            const data = this.state.data
            let tempData = []
            data.items.length && data.items.map((item, index) => {
                tempData.push(item.code)
            })
            return tempData.join(',')
        } catch(e) {}
    }
    // 0 修改物流单号 1 确认核销
    submit = () => {
        if (this.type != 0) {
            var re = /^[0-9]+.?[0-9]*$/;
            if (!re.test(this.state.num)) {
                Toast.show('请输入数字单号，且不包含其他非数字字符', { duration: Toast.durations.LONG, position: Toast.positions.BOTTOM });
                return
            }
        }

        if (this.type == 0 && this.state.num) {
            this.setState({ status: "loading" })
            const params = {
                orderCodes: this.getOrderCodes(),
                trackingNumber: this.state.num
            }
            submitTrackingNumber(params, this.trackingSuccess, this.trackingError);
        } else if (this.type == 1 && this.state.num) {
            this.setState({ status: "loading" })
            customer_order_finish({ orderCodes: this.getOrderCodes() }, this.orderSuccess, this.orderError)
        } else {
            Toast.show('参数不对', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        }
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

    orderSuccess = (status, resultCode, message, data) => {
        this.setState({ status: "content", check: true });
        DeviceEventEmitter.emit("taskMerchantManage");
        Toast.show('单号验证成功并使用', { duration: Toast.durations.LONG, position: Toast.positions.BOTTOM });
        if (data) {
            this.setState({ successData: data });
        }
    }

    orderError = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
        Toast.show('单号验证失败' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    gobackTo = () => {
        this.props.navigation.goBack(this.goBackKey);
    }
    renderView = () => {
        return (
            <View style={styles.container}>
                <TitleBar dividerHeight={0} leftView={this.getBackView()} titleView={this.title} />
                {
                    this.state.check ?
                        <View>
                            <View style={[styles.middle, { marginTop: Display.w1(30) }]}>
                                <Image style={{ width: Display.w1(70), height: Display.w1(70) }} source={require("../img/merchant/audit.png")} />
                                <View style={{ height: Display.w1(16) }}></View>
                                <TextView style={[styles.fontDeep18]}>提交验证成功</TextView>
                                <TouchableOpacity style={[styles.centerView, { marginTop: Display.w1(30), width: Display.w1(345), height: Display.w1(44), borderRadius: 3, backgroundColor: global_mainColor.mainColor }]}
                                    onPress={this.gobackTo}
                                >
                                    <TextView style={[styles.fontWhite18]}>返回</TextView>
                                </TouchableOpacity>
                            </View>
                        </View> :
                        <ScrollView>
                            {
                                this.type == 0 ?
                                    <View>
                                        <View style={[styles.line, styles.middle, styles.center, { marginTop: 20, marginLeft: 16, marginRight: 16, width: constant.WINDOW.width - 32 }]}>
                                            <View style={[styles.line, styles.flex, styles.center, styles.middle, styles.padding10, { margin: 0, borderWidth: 1, borderColor: "#eeeeee", borderRadius: 4, height: 46 }]}>
                                                <TextInput
                                                    onChangeText={(content) => { this.setState({ num: content }) }}
                                                    placeholder={"请输入" + this.title}
                                                    underlineColor="transparent"
                                                    value={this.state.num}
                                                    keyboardType="numeric"
                                                    style={[styles.edit, styles.padding0, styles.paddingLeft10, styles.paddingRight10]} />
                                            </View>
                                        </View>
                                        <View style={[{ alignSelf: 'center', marginTop: 30, marginBottom: 30, width: constant.WINDOW.width * 0.9 }]}>
                                            <ButtonSubmit onPress={this.submit} label="提交物流单号" />
                                        </View>
                                    </View>
                                    :
                                    <View style={{backgroundColor: '#ffffff'}}>
                                        {
                                            this.state.data ?
                                                <View style={{ marginRight: Display.w1(15), marginLeft: Display.w1(15) }}>
                                                    <TextView style={[styles.fontTitle16, {marginBottom: Display.w1(16)}]}>本次核销商品是：</TextView>
                                                    {this.getMerchantInfoTopView()}
                                                    {this.getOrderInfoMidView()}
                                                    <View style={[{ marginVertical: 30 }]}>
                                                        {
                                                            this.state.data && this.state.data.status != 3 ?
                                                                <TouchableOpacity onPress={press.onPress(this.submit)} style={[styles.centerView, { marginHorizontal: Display.w1(15), height: Display.w1(45), backgroundColor: global_mainColor.mainColor, borderRadius: 8 }]}>
                                                                    <TextView style={{ fontSize: 16, color: '#fff' }}>{'提交核销'}</TextView>
                                                                </TouchableOpacity>
                                                                :
                                                                <View style={[styles.centerView, { marginHorizontal: Display.w1(15), height: Display.w1(45), backgroundColor: '#666666', borderRadius: 8 }]}>
                                                                    <TextView style={{ fontSize: 16, color: '#fff' }}>{'已完成核销'}</TextView>
                                                                </View>
                                                        }
                                                    </View>
                                                </View> :
                                                <View>
                                                    <View style={[styles.line, styles.middle, styles.center, { marginTop: 20, marginLeft: 16, marginRight: 16, width: constant.WINDOW.width - 32 }]}>
                                                        <View style={[styles.line, styles.flex, styles.center, styles.middle, styles.padding10, { margin: 0, borderWidth: 1, borderColor: "#eeeeee", borderRadius: 4, height: 46 }]}>
                                                            <TextInput
                                                                onChangeText={(content) => { this.setState({ num: content }) }}
                                                                placeholder={"请输入" + this.title}
                                                                underlineColor="transparent"
                                                                value={this.state.num}
                                                                keyboardType="numeric"
                                                                style={[styles.edit, styles.padding0, styles.paddingLeft10, styles.paddingRight10]} />
                                                        </View>
                                                    </View>
                                                    <View style={[{ alignSelf: 'center', marginTop: 30, marginBottom: 30, width: constant.WINDOW.width * 0.9 }]}>
                                                        <ButtonSubmit onPress={this.getData} label="提交确认" />
                                                    </View>
                                                </View>
                                        }

                                    </View>
                            }
                        </ScrollView>
                }



            </View>
        );

    }
    getMerchantInfoTopView = () => {
        const viewData = this.getViewRenderData();
        const headImg = viewData.headImg;
        const onshelfStoreName = viewData.onshelfStoreName;
        const isNew = viewData.isNew;
        const isCheckBoxIcon = { paddingVertical: Display.w1(16) }
        return (
            <View style={[styles.line, styles.middle]}>
                <TouchableOpacity style={[styles.line, styles.middle, isCheckBoxIcon]} onPress={press.onPress(this.openMerchant)}>
                    {
                        headImg ?
                            <Image style={{ borderRadius: 4, width: Display.w1(16), height: Display.w1(16) }} source={headImg} /> :
                            <Image style={{ borderRadius: 4, width: Display.w1(16), height: Display.w1(16) }} source={require("../img/merchant/mHomeIcon.png")} />
                    }
                    <View style={[styles.line, styles.middle]}>
                        <TextView style={{ fontSize: 12, color: '#37424D', maxWidth: Display.w1(120), marginLeft: Display.w1(4) }} ellipsizeMode={"tail"} numberOfLines={1}>{onshelfStoreName}</TextView>
                        <View style={{ marginLeft: Display.w1(6) }}>
                            <ArrowRight stroke={"#37424D"} />
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        )
    }
    getOrderInfoMidView = () => {
        const fontStyles = {
            fontSize: 12,
            color: '#a0a0a0',
            paddingLeft: Display.w1(8)
        }
        const goodInfo = this.state.data.items
        const { totalPrice, carriage, count } = this.getTotalPrice(this.state.data)
        const filterCarriage = carriage !== '0.00' ? `¥${carriage}` : `免邮`
        return (
            <View style={{ paddingHorizontal: Display.w1(12) }}>
                {
                    goodInfo.map((item, index) => {
                        return this.getOrderInfoItemView(item, index)
                    })
                }
                <View style={[styles.line, styles.middle, styles.right]}>
                    <TextView style={[fontStyles]}>
                        共{count}件
                    </TextView>
                    <TextView style={[fontStyles]}>
                        运费：{filterCarriage}
                    </TextView>
                    <TextView style={[fontStyles]}>
                        需付：
                    </TextView>
                    <TextView style={[{ fontSize: 16, color: '#37424D', marginLeft: Display.w1(4) }]}>
                        ¥{totalPrice}
                    </TextView>
                </View>
            </View>
        )
    }
    getOrderInfoItemView = (item, index) => {
        let viewData = this.getViewRenderData(item);
        const { eventImage, title, price, skuName, num, carriage, totalPrice } = viewData

        let eventTypeName = util.getEventTypeName(item.typeCode, this.state.data.addressType)

        return (
            <View style={[styles.line, { paddingBottom: Display.w1(10) }]} key={index}>
                <View style={{ marginRight: Display.w1(12) }}>
                    {
                        eventImage ?
                            <ImageCache width={Display.w1(90)} height={Display.w1(90)} borderRadius={2} source={eventImage} />
                            : <View style={{ width: Display.w1(90), height: Display.w1(90), borderRadius: 2, backgroundColor: "#eeeeee" }}></View>
                    }
                </View>
                <View style={[styles.flex]}>
                    <View style={[styles.line]}>
                        <View style={{ flex: 1 }}>
                            <TextView ellipsizeMode={"tail"} numberOfLines={2} style={{ fontSize: 12, color: "#323232", maxWidth: Display.w1(160) }}>{title}</TextView>
                        </View>
                        <TextView style={[styles.fontDeep12, { alignItems: "flex-end" }]}>¥{price}</TextView>
                    </View>
                    <View style={[styles.line, { marginTop: Display.w1(4), marginBottom: Display.w1(8) }]}>
                        <View style={{ width: Display.w1(143) }}>
                            <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontLight12]}>{skuName}</TextView>
                        </View>
                        <View style={{ flex: 1 }}></View>
                        <TextView style={[styles.fontLight14]}>x{num}</TextView>
                    </View>
                    <View style={[styles.line, styles.middle]}>
                        {
                            eventTypeName && eventTypeName.length > 0 ?
                                <View style={[styles.centerView, { paddingVertical: 0, paddingHorizontal: Display.w1(4), backgroundColor: "#fff8f2", borderRadius: 20 }]}>
                                    {
                                        <TextView style={{ fontSize: 10, opacity: 1, color: "#ff6f00" }}>{eventTypeName}</TextView>
                                    }
                                </View>
                                : null
                        }
                        <View style={styles.flex} />
                    </View>
                    {/* {
                        carriage ?
                            <View style={[styles.line, styles.paddingTop4]}>
                                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontLight12]}>运费：¥{carriage}</TextView>
                            </View> : null
                    } */}
                    {
                        this.state.data.items.length > 1 ? <View style={[styles.line, styles.middle, styles.right,{ marginTop: Display.w1(8) }]}>
                            <TextView numberOfLines={1} style={[styles.nomalDFontColor, { fontSize: 12 }]}>订单金额 ¥{totalPrice}</TextView>
                        </View> : null
                    }

                </View>
            </View>
        );
    }

    getTotalPrice = (data) => {
        const totalData = {
            totalPrice: util.fen2yuan(data.totalPrice), carriage: util.fen2yuan(data.carriage), count: data.count
        }
        return totalData
    }
    getGoodInfo = (item) => {
        const file = util.jsonParse(item.eventFileUrls)
        const eventImage = file && file.illustration && api.toSource(file.illustration[0])
        const data = {
            skuName: item.skuName || '默认',
            title: item.eventTitle || item.productName || '数据异常',
            eventImage: eventImage,
            num: item.num || 0,
            totalPrice: (item.totalPrice && util.fen2yuan(item.totalPrice)) || 0,
            price: (item.price && util.fen2yuan(item.price)) || 0, // 单价
        }
        return data
    }
    getViewRenderData = (item) => {
        // console.log('order info:', item || this.state.data)
        let task = this.state.data || null
        if (!task) return

        const ViewData = {}
        const goodInfoData = (item && this.getGoodInfo(item)) || {}

        //是否未读
        let isNew = false;
        if (task) {
            if (task.isCustomerReaded == 0) {
                isNew = true;
            } else if (task.isCustomerReaded == 1) {
                isNew = false;
            }
        }
        ViewData.isNew = isNew;

        // 代理商（自卖）店名
        let onshelfStoreName = "";
        if (task && task.onshelfStore && task.onshelfStore.name) {
            onshelfStoreName = task.onshelfStore.name;
        }
        ViewData.onshelfStoreName = onshelfStoreName

        // 运费
        let carriage = 0;
        if (this.state.data && this.state.data.carriage) {
            carriage = util.fen2yuan(this.state.data.carriage);
        }
        ViewData.carriage = carriage;

        //订单状态
        let status = 0;
        if (this.state.data && this.state.data.status) {
            status = this.state.data.status;
        }
        ViewData.status = status;

        //是否发货
        var express = false;
        if (this.state.data && this.state.data.trackingNumberExist) {
            express = true;
        }
        ViewData.express = express;

        //代理商（自卖）头像
        let headImg = null;
        if (task && task.onshelfStore && task.onshelfStore.bgUrls && task.onshelfStore.bgUrls[0]) {
            headImg = api.toSource(task.onshelfStore.bgUrls[0]);
        }
        ViewData.headImg = headImg;

        return { ...ViewData, ...goodInfoData }
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderView} />
        );
    }
}
export default OrderNumberSubmit;
