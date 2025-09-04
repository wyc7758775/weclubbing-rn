
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { View, Image, TouchableOpacity, DeviceEventEmitter } from "react-native";

import press from "../core/press";

import styles from "../core/styles";
import api from "../core/api";
import util from "../core/util";
import OrderUtil from "./OrderUtil";

import ImageCache from "../component/ImageCache";
import TextView from "../component/TextView";
import Display from "../core/Display";
import ArrowRight from "../component/ArrowRight";
//import AnalyticsUtil from "../AnalyticsUtil";

import OrderLogic from "./tool/OrderLogic";
import OrderItemEndPayTimeView from "./tool/OrderItemEndPayTimeView";
import { stat } from 'react-native-fs';

class CustomerOrderItem extends Component<{}> {
    constructor(props) {
        super(props);
        this.state = {
            image: null,
            name: null,
            user: null,
            isNew: true,
        }
    }

    info = () => {

    };
    componentDidMount() {
        this.canTouch = true;
    }

    static defaultProps = {
        arrow: true,
        imageWidth: 26,
        imageHeight: 26,
        data: null,
        checkNew: false,
        hideFunc: null,
        isEnd: false,
        takeAgain: null,
        canCel: null,
        check: null,
        command: null,
        kefu: null,
        buyFunc: null,
        submitExpress: null,
        showCode: null,
        showUnRead: true,
        AnalyticsTypeIMStr: '',
        waitPayCheck: null
    };

    props: {
        image: any,
        imageWidth: PropTypes.number,
        imageHeight: PropTypes.number,
        title: PropTypes.string,
        data: any,
        onPress: PropTypes.func,
        arrow: PropTypes.bool,
        checkNew: PropTypes.bool,
        hideFunc: PropTypes.func,
        isEnd: PropTypes.bool,
        takeAgain: PropTypes.func,
        canCel: PropTypes.func,
        check: PropTypes.func,
        command: PropTypes.func,
        kefu: PropTypes.func,
        buyFunc: PropTypes.func,
        submitExpress: PropTypes.func,
        showCode: PropTypes.func,
        showUnRead: PropTypes.bool,
        kefu: PropTypes.func,
        AnalyticsTypeIMStr: PropTypes.string,
        waitPayCheck: PropTypes.func
    };

    hideFunc = () => {
        if (this.props.hideFunc && this.props.data) {
            this.props.hideFunc(this.props.data);
        }
    }

    check = (accept) => {
        if (this.props.check) {
            this.props.check(this.props.data, accept);
        }
    }

    cancel = () => {
        if (this.props.canCel) {
            this.props.canCel(this.props.data);
        }
    }

    openMerchant = () => {
        if (this.props.data && this.props.data.onshelfStore && api.d.user) {
            if (this.props.data.onshelfStore.onshelfMerchantType === '365') return;
            //DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'GuideRealEstate', options: { code: this.props.data.onshelfStore.code, userId: api.d.user.id } });
            util.touchRouterWechat(this.props.data.onshelfStore.code, 'home', { code: this.props.data.onshelfStore.code, userId: api.d.user.id });

        }
    }

    onPressDetails = () => {
        if (this.props.onPress && this.props.data) {
            this.props.onPress(this.props.data);
        }
        let currentData = { ...this.props.data, ...{ pageKey: this.props.pageKey } }
        OrderUtil.openOrderDetail(currentData, 'customer');
    }

    resetMessege = () => {
        this.canTouch = true;
    }

    sendMessege = () => {
        if (this.canTouch) {
            if (this.props.data && this.props.data.onshelfStore) {
                this.canTouch = false;
                util.sendMessege(this.props.data.onshelfStore.userId, this.resetMessege);
                if (this.props.AnalyticsTypeIMStr && this.props.AnalyticsTypeIMStr.length > 0) {
                    //操作埋点
                    //AnalyticsUtil.eventCount(this.props.AnalyticsTypeIMStr);
                }
            }
        }
    }

    showMap = (parmas) => {
        if (parmas && parmas.addr && parmas.lng && parmas.lat) {
            DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'LocationFullScreen', options: { location: { lng: parmas.lng, lat: parmas.lat, addr: parmas.addr, name: this.props.title ? this.props.title : "到店导航" } } });
        }
    }

    AfterSaleUploadLogisticsInfo = () => {
        DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'UploadLogisticsInfo', options: { data: this.props.data } });
    }

    // 商品详情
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
        // console.log('order info:', item || this.props.data)
        let task = this.props.data || null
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
        if (this.props.data && this.props.data.carriage) {
            carriage = util.fen2yuan(this.props.data.carriage);
        }
        ViewData.carriage = carriage;

        //订单状态
        let status = 0;
        if (this.props.data && this.props.data.status) {
            status = this.props.data.status;
        }
        ViewData.status = status;

        //是否发货
        var express = false;
        if (this.props.data && this.props.data.trackingNumberExist) {
            express = true;
        }
        ViewData.express = express;

        //代理商（自卖）头像
        let headImg = null;
        if (task && task.onshelfStore && task.onshelfStore.headimg) {
            headImg = api.toSource(task.onshelfStore.headimg);
        }
        ViewData.headImg = headImg;

        let { customerSkus } = util.filterMero(task.customerOrderMemo)
        ViewData.customerSkus = customerSkus

        return { ...ViewData, ...goodInfoData }
    }

    // 顶部view，显示商家信息和订单状态信息
    /**
     * 这里单独弄的paddingTop和marginTop都是为了在现有基础上增加批量选择按钮的可点击范围，有点妥协。
     */
    getMerchantInfoTopView = () => {
        var afterSale = this.props.data && this.props.data.afterSale ? this.props.data.afterSale : null;
        var orderStatusStrData = OrderLogic.getOrderStatusStr({ data: this.props.data, merchantCode: null, orderRoleType: 'customer' });
        var statusStr = orderStatusStrData.orderStatusStr;

        var viewData = this.getViewRenderData();
        var headImg = viewData.headImg;
        var onshelfStoreName = viewData.onshelfStoreName;
        var isNew = viewData.isNew;
        const isCheckBoxIcon = (this.props.data.status === 1 && this.props.pageKey !== 'AllTab') ? { paddingVertical: Display.w1(16) } : { paddingHorizontal: Display.w1(12), paddingVertical: Display.w1(16) }
        return (
            <View style={[styles.line, styles.middle]}>
                {this.waitPayCheckboxView()}
                <TouchableOpacity style={[styles.line, styles.middle, isCheckBoxIcon]} onPress={press.onPress(this.openMerchant)}>
                    {
                        headImg ?
                            <Image style={{ borderRadius: 4, width: Display.w1(16), height: Display.w1(16) }} source={headImg} /> :
                            <Image style={{ borderRadius: 4, width: Display.w1(16), height: Display.w1(16) }} source={require("../img/merchant/mHomeIcon.png")} />
                    }
                    <View style={[styles.line, styles.middle]}>
                        <TextView style={{ fontSize: 12, color: '#37424D', maxWidth: Display.w1(120), marginLeft: Display.w1(4) }} ellipsizeMode={"tail"} numberOfLines={1}>{util.filter365Name(onshelfStoreName)}</TextView>
                        <View style={{ marginLeft: Display.w1(6) }}>
                            <ArrowRight stroke={"#37424D"} />
                        </View>
                    </View>
                    {/* <View style={{flex: 1}}></View> */}
                    <View style={[{
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        borderWidth: isNew && this.props.showUnRead ? 1 : 0,
                        borderColor: isNew && this.props.showUnRead ? '#FF0000' : '#00000000',
                        backgroundColor: isNew && this.props.showUnRead ? '#FF0000' : '#00000000',
                    }]} />
                    <TextView style={{ fontSize: 12, color: global_mainColor.mainColor, }}>{statusStr}</TextView>
                </TouchableOpacity>
            </View>
        )
    }
    // 待支付多选框
    waitPayCheckboxView = () => {
        const currentData = this.props.data
        const curStyles = {
            width: Display.w1(16),
            height: Display.w1(16),
            marginRight: Display.w1(8)
        }
        const isCheckBoxIcon = (!currentData.isCheckBox && require("../img/icon/un_selector.png")) || require("../img/icon/checkbox_select.png")
        if (currentData.status === 1 && this.props.pageKey !== 'AllTab') {
            return (
                <TouchableOpacity
                    onPress={() => {
                        if (this.props.waitPayCheck && (!currentData.checkType || currentData.checkType === 'handleChange')) {
                            this.props.waitPayCheck(this.props.data)
                        }
                    }} style={{ paddingVertical: Display.w1(16), paddingLeft: Display.w1(12) }}>
                    <Image style={curStyles} source={isCheckBoxIcon} />
                </TouchableOpacity>
            )
        } else {
            return (<View style={{ paddingVertical: Display.w1(16) }}></View>)
        }

    }

    getOrderInfoMidView = () => {
        const fontStyles = {
            fontSize: 12,
            color: '#a0a0a0',
            paddingLeft: Display.w1(8)
        }
        const goodInfo = this.props.data.items
        const { totalPrice, carriage, count, payPrice } = this.getTotalPrice(this.props.data)
        const filterCarriage = carriage !== '0.00' ? `¥${carriage}` : `免邮`
        const eventTypeName = util.getEventTypeName(goodInfo[0].typeCode, this.props.data.addressType) // 玩法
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
                    {
                        eventTypeName === '物流商品' ?
                            <TextView style={[fontStyles]}>
                                运费：{filterCarriage}
                            </TextView> : null
                    }

                    <TextView style={[fontStyles]}>
                        总价：
                    </TextView>
                    <TextView style={[{ fontSize: 16, color: '#37424D', marginLeft: Display.w1(4) }]}>
                        ¥{totalPrice}
                    </TextView>
                    {/*<TextView style={[fontStyles]}>*/}
                    {/*需付：*/}
                    {/*</TextView>*/}
                    {/*<TextView style={[{ fontSize: 16, color: '#37424D', marginLeft: Display.w1(4) }]}>*/}
                    {/*¥{payPrice}*/}
                    {/*</TextView>*/}
                </View>
            </View>
        )
    }

    getTotalPrice = (data) => {
        const totalData = {
            totalPrice: util.fen2yuan(data.totalPrice), carriage: util.fen2yuan(data.carriage), count: data.count, payPrice: util.fen2yuan(data.payPrice)
        }
        return totalData
    }
    getOrderInfoItemView = (item, index) => {
        let viewData = this.getViewRenderData(item);
        const { eventImage, title, price, skuName, num, carriage, totalPrice, customerSkus } = viewData

        const eventTypeName = util.getEventTypeName(item.typeCode, this.props.data.addressType) // 玩法
        const eventChangeName = util.getEventTypeCodeName(item.eventTypeCode)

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
                    <View style={[styles.line, styles.between, { marginTop: Display.w1(4), marginBottom: Display.w1(8) }]}>
                        <View style={[styles.line, styles.middle, {width: Display.w1(120)}]}>
                            <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontLight12,]}>{skuName}</TextView>
                            {
                                customerSkus.map((item, index) => {
                                    return <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontLight12, { marginRight: Display.w1(4) }]}>,{item[1]}</TextView>
                                })
                            }
                        </View>
                        {/* <View style={{ flex: 1 }}></View> */}
                        <TextView style={[styles.fontLight14]}>x{num}</TextView>
                    </View>
                    <View style={[styles.line, styles.middle]}>
                        {
                            eventTypeName ?
                                <View style={[styles.centerView, { paddingVertical: 0, paddingHorizontal: Display.w1(4), backgroundColor: "#fff8f2", borderRadius: 20 }]}>
                                    <TextView style={{ fontSize: 10, opacity: 1, color: "#ff6f00" }}>{eventTypeName}</TextView>
                                </View>
                                : null
                        }
                        {
                            eventChangeName ? <View style={[styles.centerView, { paddingVertical: 0, paddingHorizontal: Display.w1(4), backgroundColor: global_mainColor.mainColorOpacityBg, borderRadius: 20, marginLeft: Display.w1(4) }]}>
                                <TextView style={{ fontSize: 10, opacity: 1, color: global_mainColor.mainColor }}>{eventChangeName}</TextView>
                            </View> : null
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
                        this.props.data.items.length > 1 ? <View style={[styles.line, styles.middle, styles.right, { marginTop: Display.w1(8) }]}>
                            <TextView numberOfLines={1} style={[styles.nomalDFontColor, { fontSize: 12 }]}>订单金额 ¥{totalPrice}</TextView>
                        </View> : null
                    }
                </View>
            </View>
        );
    }

    getBottomButtom = (onPressFun, text, type) => {
        if (type == 'gray') {
            return (
                <TouchableOpacity onPress={press.onPress(onPressFun, this.props.data)} activeOpacity={0.6} style={[styles.centerView, { padding: Display.w1(4), minWidth: Display.w1(80), height: Display.w1(28), borderWidth: 1, borderColor: '#808080', borderRadius: Display.w1(28) }]}>
                    <TextView style={{ fontSize: 12, color: '#808080' }}>{text}</TextView>
                </TouchableOpacity>
            )
        }
        if (type == 'blue') {
            return (
                <TouchableOpacity onPress={press.onPress(onPressFun, this.props.data)} activeOpacity={0.6} style={[styles.centerView, { padding: Display.w1(4), minWidth: Display.w1(80), height: Display.w1(28), backgroundColor: global_mainColor.mainColor, borderRadius: Display.w1(28) }]}>
                    <TextView style={{ fontSize: 12, color: '#fff' }}>{text}</TextView>
                </TouchableOpacity>
            );
        }
        if (type == 'blue_border') {
            return (
                <TouchableOpacity onPress={press.onPress(onPressFun, this.props.data)} activeOpacity={0.6} style={[styles.centerView, { padding: Display.w1(4), minWidth: Display.w1(80), height: Display.w1(28), borderWidth: 1, borderColor: global_mainColor.mainColor, borderRadius: Display.w1(28) }]}>
                    <TextView style={{ fontSize: 12, color: global_mainColor.mainColor }}>{text}</TextView>
                </TouchableOpacity>
            );
        }
    }
    buttonView = (buttonArr, props, name) => {
        return (
            <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                {this.getBottomButtom(props, name, 'blue_border')}
            </View>
        )
    }
    buttonArrByPayStatus = (buttonArr) => {
        if (!this.props.data || !this.props.data.items.length) return
        const express = this.getViewRenderData().express
        const goodItemData = this.props.data.items[0]
        const orderData = this.props.data
        const goodType = util.getTypeCodeType(goodItemData.typeCode)
        if (goodType === 'EntityProduct') {
            /**
             * 渠道商设置到店商品， 用户到渠道商扫码核销 和 渠道商设置物流，代理商设置到店， 用户到代理商扫码核销
             */
            let bShowCheckJuan = goodItemData.typeCode === 'service' || (goodItemData.typeCode === 'logistics' && orderData.addressType === 'merchant')
            // 到店的扫码核销操作
            if (bShowCheckJuan) {
                // 到渠道商（包含自卖）
                if (goodItemData.typeCode === "service" || (goodItemData.typeCode === "logistics" && orderData.onshelfStoreCode === orderData.storeCode)) {
                    buttonArr.push(this.buttonView(buttonArr, this.props.showCode, '出示券码'))
                } else if (orderData.isSigned !== 0) {
                    buttonArr.push(this.buttonView(buttonArr, this.props.showCode, '出示券码'))  // 到代理商
                }
            }
            // 寄到用户物流
            if (goodItemData.typeCode == "logistics" && orderData.addressType == 'user' && express) {
                buttonArr.push(this.buttonView(buttonArr, this.props.submitExpress, '确认收货'))
            }
        } else if (goodType === 'VirtualProduct' && goodItemData.typeCode == "deposit") {
            // 违约金
            if (this.props.data.returnAble == 1 && this.props.data.damagePrice) {
                var damagePrice = 0;
                damagePrice = util.fen2yuan(this.props.data.damagePrice);
                buttonArr.push(<TextView style={{ fontSize: 11, color: '#37424D' }} key={buttonArr.length}>退款将被扣除违约金¥{damagePrice}</TextView>)
                buttonArr.push(<View style={{ flex: 1 }} key={buttonArr.length} />)
            } else if (this.props.data.returnAble == 0) {
                buttonArr.push(<TextView style={{ fontSize: 11, color: '#37424D' }} key={buttonArr.length}>该定金商品不可退款</TextView>)
                buttonArr.push(<View style={{ flex: 1 }} key={buttonArr.length} />)
            }
        }
    }
    // status=2,已付款 操作 button view
    getPayStatusButtonArr = (buttonArr) => {
        this.buttonArrByPayStatus(buttonArr)
    }

    getButtomBottomView = () => {
        var status = this.props.data.status;
        var afterSale = this.props.data && this.props.data.afterSale ? this.props.data.afterSale : null;

        var buttonArr = [];
        //待支付
        if (status == 1) {
            buttonArr.push(
                <View key={buttonArr.length}>
                    <OrderItemEndPayTimeView data={this.props.data} />
                </View>
            );
            buttonArr.push(<View key={buttonArr.length} style={styles.flex} />);
            buttonArr.push(
                <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                    {this.getBottomButtom(this.props.buyFunc, '立即支付', 'blue')}
                </View>
            );
            buttonArr.push(
                <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                    {this.getBottomButtom(this.props.canCel, '取消订单', 'gray')}
                </View>
            );
        }
        if (status == 2) {
            this.getPayStatusButtonArr(buttonArr);
        }

        //联系卖家按钮按钮显示
        if (status == 2 || status == 3 || status == 4 || status == 5) {
            buttonArr.push(
                <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                    {this.getBottomButtom(this.sendMessege, '联系卖家', 'gray')}
                </View>
            );
        }

        //删除按钮显示 已完成，已取消（售后完成）
        if (status == 3 || status == 4) {
            buttonArr.push(
                <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                    {this.getBottomButtom(this.hideFunc, '删除', 'gray')}
                </View>
            );
        }

        // 上传物流凭证按钮-售后同意后显示
        if (status == 5 && afterSale && (afterSale.status == 2 || afterSale.status == 4) && afterSale.typeCode == 'return_order') {
            // 是否是用户退货
            if (this.props.data.typeCode == "logistics" && this.props.data.addressType == "user") {
                // 是否上传物流单号
                var express = false;
                //无replys
                // if (afterSale.replys) {
                //     for (var i = 0; i < afterSale.replys.length; i++) {
                //         var item = afterSale.replys[i];
                //         //判断是否已经开始物流流程
                //         if(item.typeCode == "upload_return_info" && item.content){
                //             express = true;
                //             break;
                //         }
                //     }
                // }

                buttonArr.push(
                    <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                        {this.getBottomButtom(this.AfterSaleUploadLogisticsInfo, '上传寄回凭证', 'blue_border')}
                    </View>
                );
            }
        }

        return (
            <View style={[styles.line, styles.middle, styles.right, { paddingHorizontal: Display.w1(12) }]}>
                {buttonArr}
            </View>
        );
    }

    getInfoMinView = () => {
        // 1、渠道商设置到店商品，2、渠道商设置物流，代理商设置到店, 3、生鲜, 用户到渠道商扫码核销 显示核销地址
        if (this.props.data.addressType == 'merchant') {
            var addr = "";
            var lng = 0;
            var lat = 0;
            if (this.props.data && this.props.data.address) {
                addr = this.props.data.address;
                lng = this.props.data.lng;
                lat = this.props.data.lat;
            }
            if (addr && addr.length > 0) {
                return (
                    <TouchableOpacity style={{ marginTop: Display.w1(16), marginBottom: Display.w1(8), paddingHorizontal: Display.w1(12) }} activeOpacity={0.9} onPress={press.onPress(this.showMap, { addr: addr, lng: lng, lat: lat })}>
                        <View style={[styles.line, styles.middle]}>
                            <Image source={require("../img/merchant/mHomeIcon.png")} style={{ tintColor: global_mainColor.mainColor, width: Display.w1(15), height: Display.w1(15) }}></Image>
                            <TextView style={{ fontSize: 14, color: '#37424D', marginLeft: Display.w1(9) }}>{'核销地址'}</TextView>
                        </View>
                        <View style={[styles.line, styles.middle, { marginLeft: Display.w1(24), marginTop: Display.w1(8) }]}>
                            <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{ color: '#37424D', fontSize: 12, width: Display.w1(260) }}>{addr}</TextView>
                            <View style={styles.flex} />
                            <ArrowRight width={Display.w1(7)} height={Display.w1(13)} stroke={'#D8D8D8'} />
                        </View>
                    </TouchableOpacity>
                );
            }
        }
        //结束时间
        if (this.props.data.productTypeCode == "deposit") {
            var endTimeStr = util.format(this.props.data.dueTime, 'YYYY年MM月DD日 HH:mm:ss');
            return (
                <View style={{ marginTop: Display.w1(12), marginBottom: Display.w1(8), paddingHorizontal: Display.w1(12) }}>
                    <View style={[styles.line, styles.middle]}>
                        <Image source={require("../img/order/endTimeIcon.png")} style={{ width: Display.w1(48), height: Display.w1(14) }}></Image>
                        <TextView style={{ fontSize: 11, color: '#37424D', marginLeft: Display.w1(8) }}>商品将在{endTimeStr}结束</TextView>
                    </View>
                </View>
            );
        }

        return null;
    }

    render() {
        let task = this.props.data;
        if (!task) {
            return null;
        }

        return (
            <TouchableOpacity
                onPress={press.onPress(this.onPressDetails)}
                activeOpacity={0.9}
                style={[{
                    marginTop: Display.w1(12),
                    // paddingHorizontal: Display.w1(12),
                    paddingBottom: Display.w1(16),
                    borderRadius: 8,
                    backgroundColor: "#ffffff",
                    position: 'relative'
                }]}>
                {this.getMerchantInfoTopView()}
                {this.getOrderInfoMidView()}
                <View style={{ width: Display.w1(319), height: 1, marginTop: Display.w1(16), backgroundColor: "#eeeeee" }}></View>
                {this.getInfoMinView()}
                <View style={{ height: Display.w1(16) }} />
                {this.getButtomBottomView()}
            </TouchableOpacity>
        )
    }
}

export default CustomerOrderItem;
