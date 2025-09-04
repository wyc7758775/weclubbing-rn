/**
 *
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { View, Image, TouchableOpacity, DeviceEventEmitter, Linking } from "react-native";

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
class MerchantOrderItem extends Component<{}> {
    constructor(props) {
        super(props);
        this.state = {
            image: null,
            name: null,
            user: null,
            isNew: true,
        };
        //判断是否权限代理
        this.merchantCode = '';
        if (this.props.permissionCode) {
            this.merchantCode = this.props.permissionCode;
        } else if (api.d.user && api.d.user.merchantCode) {
            this.merchantCode = api.d.user.merchantCode;
        }
    }
    componentDidMount() {
        this.canTouch = true;
    }
    hideFunc = () => {
        if (this.props.hideFunc && this.props.data) {
            this.props.hideFunc(this.props.data);
        }
    }
    takeKefu = () => {
        if (this.props.kefu) {
            this.props.kefu();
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
        submitCheckJuan: null,
        submitSignOrder: null,
        submitExpress: null,
        submitExpressVirtual: null,
        permissionCode: null,
        showUnRead: true,
        AnalyticsTypeIMStr: '',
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
        submitCheckJuan: PropTypes.func,
        submitSignOrder: PropTypes.func,
        submitExpress: PropTypes.func,
        submitExpressVirtual: PropTypes.func,
        permissionCode: PropTypes.string,
        showUnRead: PropTypes.bool,
        AnalyticsTypeIMStr: PropTypes.string,
    };

    onPressDetails = () => {
        if (this.props.onPress && this.props.data) {
            this.props.onPress(this.props.data);
        }
        let currentData = {...this.props.data, ...{pageKey: this.props.pageKey}}
        OrderUtil.openOrderDetail(currentData, 'merchant', this.props.permissionCode);
    }

    btnCallPhone = () => {
        try {
            if (this.props.data && this.props.data.items && this.props.data.items.length>0 && this.props.data.items[0].typeCode == "logistics" && this.props.data.phone) {
                Linking.canOpenURL("tel:" + this.props.data.phone).then(supported => {
                    if (supported) {
                        return Linking.openURL("tel:" + this.props.data.phone);
                    }
                }).catch((err) => {
                });
            }
        } catch (e) { }

    }

    resetMessege = () => {
        this.canTouch = true;
    }

    showMap = (parmas) => {
        if (parmas && parmas.addr && parmas.lng && parmas.lat) {
            DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'LocationFullScreen', options: { location: { lng: parmas.lng, lat: parmas.lat, addr: parmas.addr, name: this.props.title ? this.props.title : "到店导航" } } });
        }
    }

    onPressMerchant = (code) => {
        if (code && api.d.user) {
           DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "GuideRealEstate", options: { userId: api.d.user.id, code: code } });
            //util.touchRouterWechat(code,'home',  { userId: api.d.user.id, code: code });

        }
    }

    sendMessege = () => {
        if (this.canTouch) {
            if (this.props.AnalyticsTypeIMStr && this.props.AnalyticsTypeIMStr.length > 0) {
                //操作埋点
                //AnalyticsUtil.eventCount(this.props.AnalyticsTypeIMStr);
            }

            if (this.props.data && this.props.data.user) {
                this.canTouch = false;
                util.sendMessege(this.props.data.user.id, this.resetMessege);
            }
        }
    }

    // 联系买家
    sendMessegeUser = () => {
        if (this.canTouch) {
            if (this.props.data && this.props.data.user) {
                this.canTouch = false;
                util.sendMessege(this.props.data.user.id, this.resetMessege, this.props.data.user.nickname);
            }

            if (this.props.AnalyticsTypeIMStr && this.props.AnalyticsTypeIMStr.length > 0) {
                //操作埋点
                //AnalyticsUtil.eventCount(this.props.AnalyticsTypeIMStr);
            }
        }
    }

    // 联系渠道
    sendMessegeStore = () => {
        if (this.canTouch) {
            if (this.props.data && this.props.data.store) {
                this.canTouch = false;
                util.sendMessege(this.props.data.store.userId, this.resetMessege);
            }

            if (this.props.AnalyticsTypeIMStr && this.props.AnalyticsTypeIMStr.length > 0) {
                //操作埋点
                //AnalyticsUtil.eventCount(this.props.AnalyticsTypeIMStr);
            }
        }
    }

    //联系代理
    sendMessegeOnself = () => {
        if (this.canTouch) {
            if (this.props.data && this.props.data.onshelfStore) {
                this.canTouch = false;
                util.sendMessege(this.props.data.onshelfStore.userId, this.resetMessege);
            }
        }
    }

    AfterSaleUploadLogisticsInfo = () => {
        DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'UploadLogisticsInfo', options: { data: this.props.data } });
    }

    // 是否是渠道商
    getIsChannel = () => {
        if (this.props.data && this.props.data.storeCode && api.d.user && this.merchantCode) {
            if (this.merchantCode == this.props.data.storeCode) {
                return true;
            } else {
                return false;
            }
        }
        return false;
    }

    // 是否是代理商
    getIsOnshelfStore = () => {
        if (this.props.data && this.props.data.onshelfStoreCode && api.d.user && this.merchantCode) {
            if (this.merchantCode == this.props.data.onshelfStoreCode) {
                return true;
            } else {
                return false;
            }
        }
        return false;
    }

    getViewRenderData = (item) => {
        var task = this.props.data;
        const goodInfoData = (item && this.getGoodInfo(item)) || {}
        var ViewData = {};

        //是否未读
        let isNew = false;

        var isChannel = this.getIsChannel();
        var isOnshelfStore = this.getIsOnshelfStore();
        if (task) {
            var isReaded = 0;
            if (isChannel) {
                isReaded = task.isStoreReaded;
            } else if (isOnshelfStore) {
                isReaded = task.isOnshelfReaded;
            }
            if (isReaded == 0) {
                isNew = true;
            } else if (isReaded == 1) {
                isNew = false;
            }
        }
        ViewData.isNew = isNew;

        //代理商（自卖）店名
        let onshelfStoreName = "";
        if (task && task.onshelfStore && task.onshelfStore.name) {
            onshelfStoreName = task.onshelfStore.name;
        }
        ViewData.onshelfStoreName = onshelfStoreName;

        //sku名
        var skuName = "默认";
        if (this.props.data && this.props.data.skuName) {
            skuName = this.props.data.skuName;
        }
        ViewData.skuName = skuName;

        //商品标题
        var title = "";
        if (this.props.data && this.props.data.productName) {
            title = this.props.data.productName;
        }

        //商品图
        var eventImage = null;
        //活动标题描述
        if (this.props.data && this.props.data.eventFileUrls) {
            var fileJson = this.props.data.eventFileUrls;
            var file = util.jsonParse(fileJson);
            if (file && file.illustration) {
                eventImage = api.toSource(file.illustration[0]);
            }
        }
        if (this.props.data && this.props.data.eventTitle) {
            title = this.props.data.eventTitle;
        }
        ViewData.title = title;
        ViewData.eventImage = eventImage;

        //购买商品数量
        var num = 1;
        if (this.props.data && this.props.data.num) {
            num = this.props.data.num;
        }
        ViewData.num = num;

        //订单金额
        var totalPrice = 0;
        if (this.props.data && this.props.data.totalPrice) {
            totalPrice = util.fen2yuan(this.props.data.totalPrice);
        }
        ViewData.totalPrice = totalPrice;

        //单价
        var price = 0;
        if (this.props.data && this.props.data.price) {
            price = util.fen2yuan(this.props.data.price);
        }
        ViewData.price = price;

        //运费
        var carriage = 0;
        if (this.props.data && this.props.data.carriage) {
            carriage = util.fen2yuan(this.props.data.carriage);
        }
        ViewData.carriage = carriage;

        //订单状态
        var status = 0;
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
        var headImg = null;
        if (task && task.onshelfStore && task.onshelfStore.bgUrls && task.onshelfStore.bgUrls[0]) {
            headImg = api.toSource(task.onshelfStore.bgUrls[0]);
        }
        ViewData.headImg = headImg;

        let {customerSkus} = util.filterMero(task.customerOrderMemo)
        ViewData.customerSkus =  customerSkus

        return { ...ViewData, ...goodInfoData };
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
            price: (item.price && util.fen2yuan(item.price)) || 0,
        }
        return data
    }

    getBottomButtom = (onPressFun, text, type) => {
        if (type == 'gray') {
            return (
                <TouchableOpacity onPress={press.onPress(onPressFun, this.props.data)} activeOpacity={0.9} style={[styles.centerView, { paddingHorizontal: Display.w1(4), minWidth: Display.w1(80), height: Display.w1(28), borderWidth: 1, borderColor: '#808080', borderRadius: Display.w1(28) }]}>
                    <TextView style={{ fontSize: 12, color: '#808080' }}>{text}</TextView>
                </TouchableOpacity>
            );
        }
        if (type == 'blue') {
            return (
                <TouchableOpacity onPress={press.onPress(onPressFun, this.props.data)} activeOpacity={0.9} style={[styles.centerView, { paddingHorizontal: Display.w1(4), minWidth: Display.w1(80), height: Display.w1(28), backgroundColor: global_mainColor.mainColor, borderRadius: Display.w1(28) }]}>
                    <TextView style={{ fontSize: 12, color: '#fff' }}>{text}</TextView>
                </TouchableOpacity>
            );
        }
        if (type == 'blue_border') {
            return (
                <TouchableOpacity onPress={press.onPress(onPressFun, this.props.data)} activeOpacity={0.9} style={[styles.centerView, { padding: Display.w1(4), minWidth: Display.w1(80), height: Display.w1(28), borderWidth: 1, borderColor: global_mainColor.mainColor, borderRadius: Display.w1(28) }]}>
                    <TextView style={{ fontSize: 12, color: global_mainColor.mainColor }}>{text}</TextView>
                </TouchableOpacity>
            );
        }
    }

    //status=2,已付款 button view
    getPayStatusButtonArr = (buttonArr) => {
        if (!this.props.data || !this.props.data.items || !this.props.data.items.length) return
        const express = this.getViewRenderData().express
        const goodItemData = this.props.data.items[0]
        const orderData = this.props.data
        const goodType = util.getTypeCodeType(goodItemData.typeCode)

        var isChannel = this.getIsChannel()
        var isOnshelfStore = this.getIsOnshelfStore()

        if (goodType == 'EntityProduct') {
            //判断是否显示发货
            var bShowExpress = false
            if (goodItemData.typeCode == "logistics" && isChannel) {
                bShowExpress = true
                // 自卖到店不显示发货
                if (orderData.addressType == 'merchant' && isOnshelfStore) {
                    bShowExpress = false
                }
            }
            // 判断是否显示扫描核销 默认渠道商设置到店商品，用户到渠道商扫码核销
            let bShowCheckJuan = goodItemData.typeCode == "service" && orderData.addressType == 'merchant' && isChannel
            // 渠道商设置物流，代理商设置到店， 用户到代理商扫码核销
            if (goodItemData.typeCode == "logistics" && orderData.addressType == 'merchant' && isOnshelfStore) {
                bShowCheckJuan = true
            }
            // 到店的扫码核销操作
            if (bShowCheckJuan) {
                if (isChannel && isOnshelfStore) {
                    // 自卖
                    buttonArr.push(
                        <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                            {this.getBottomButtom(this.props.submitCheckJuan, '扫码核销', 'blue_border')}
                        </View>
                    )
                } else if (goodItemData.typeCode == "service" && orderData.addressType == 'merchant' && isChannel) {
                    // 渠道商设置到店商品， 用户到渠道商扫码核销
                    buttonArr.push(
                        <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                            {this.getBottomButtom(this.props.submitCheckJuan, '扫码核销', 'blue_border')}
                        </View>
                    )
                } else if (goodItemData.typeCode == "logistics" && orderData.addressType == 'merchant' && isOnshelfStore) {
                    // 渠道商设置物流，代理商设置到店， 用户到代理商扫码核销
                    if (express) {
                        if (this.props.data.isSigned == 0) {
                            buttonArr.push(
                                <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                                    {this.getBottomButtom(this.props.submitSignOrder, '签收', 'blue_border')}
                                </View>
                            )
                        } else {
                            buttonArr.push(
                                <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                                    {this.getBottomButtom(this.props.submitCheckJuan, '扫码核销', 'blue_border')}
                                </View>
                            )
                        }
                    }
                }
            }
            // // 物流操作 暂时加入express 的判断进去
            // if (goodItemData.typeCode == "logistics" && orderData.addressType == 'user' && orderData.toShop) {
            //     buttonArr.push(this.buttonView(buttonArr, this.props.submitExpress, '确认收货'))
            // }
            if (bShowExpress && !express) {
                if (!(this.props.data.isSigned == 1 && !(isChannel && isOnshelfStore))) {
                    buttonArr.push(
                        <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                            {this.getBottomButtom(this.props.submitExpress, express ? "修改物流单" : '发货', 'blue')}
                        </View>
                    )
                }
            }
        } else if (goodType == 'VirtualProduct') {
            if (goodItemData.typeCode == 'virtual') {
                if (isChannel) {
                    buttonArr.push(
                        <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                            {this.getBottomButtom(this.props.submitExpressVirtual, '输入串码', 'blue_border')}
                        </View>
                    )
                }
            }
        }
    }

    // 顶部view，显示用户信息和订单状态信息
    getUserInfoTopView = () => {
        if (!this.props.data || !this.props.data.items || !this.props.data.items[0]) {
            return (<View></View>)
        }
        var afterSale = this.props.data && this.props.data.items[0].afterSale
        var orderStatusStrData = OrderLogic.getOrderStatusStr({ data: this.props.data, merchantCode: this.merchantCode, orderRoleType: 'merchant' });
        var statusStr = orderStatusStrData.orderStatusStr;
        var viewData = this.getViewRenderData();
        var headImg = null;
        if (this.props.data && this.props.data.user && this.props.data.user.headimg) {
            headImg = api.toSource(this.props.data.user.headimg);
        }
        var userName = "";
        if (this.props.data && this.props.data.user && this.props.data.user.nickname) {
            userName = this.props.data.user.nickname;
        }
        let isNew = viewData.isNew;
        return (
            <View style={[styles.line, styles.middle]}>
                {
                    headImg ?
                        <Image style={{ borderRadius: 4, width: Display.w1(16), height: Display.w1(16) }} source={headImg} />
                        :
                        <View style={{ borderRadius: 4, width: Display.w1(16), height: Display.w1(16), backgroundColor: '#f4f4f4' }} />
                }
                <View style={[styles.line, styles.middle]}>
                    <TextView style={{ fontSize: 12, color: '#37424D', maxWidth: Display.w1(120), marginLeft: Display.w1(4) }} ellipsizeMode={"tail"} numberOfLines={1}>{util.filter365Name(userName)}</TextView>
                </View>
                <View style={{ flex: 1 }} />
                <View style={[{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    borderWidth: isNew && this.props.showUnRead ? 1 : 0,
                    borderColor: isNew && this.props.showUnRead ? '#FF0000' : '#00000000',
                    backgroundColor: isNew && this.props.showUnRead ? '#FF0000' : '#00000000',
                }]} />
                <TextView style={{ fontSize: 12, color: global_mainColor.mainColor }}>{statusStr}</TextView>
            </View>
        );
    }
    getOrderInfoItemView = (item, index) => {
        if (!this.props.data || !this.props.data.items[0]) {
            return (<View></View>)
        }
        var viewData = this.getViewRenderData(item);
        var image = viewData.eventImage;
        var title = viewData.title;
        var price = viewData.price;
        var skuName = viewData.skuName;
        var num = viewData.num;
        var carriage = viewData.carriage;
        var totalPrice = viewData.totalPrice;

        var eventTypeName = util.getEventTypeName(this.props.data.items[0].typeCode, this.props.data.addressType)

        return (
            <View style={[styles.line, { paddingBottom: Display.w1(10) }]} key={index}>
                <View style={{ marginRight: Display.w1(12) }}>
                    {
                        image ?
                            <ImageCache width={Display.w1(90)} height={Display.w1(90)} borderRadius={2} source={image} />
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
                            <View style={[styles.line, styles.middle]}>
                                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontLight12]}>{skuName}</TextView>
                                {
                                    viewData.customerSkus.map((item, index) => {
                                        return <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontLight12, {marginRight: Display.w1(4)}]}>,{item[1]}</TextView>
                                    })
                                }
                            </View>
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
                    {
                        carriage ?
                            <View style={[styles.line, styles.paddingTop4]}>
                                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontLight12]}>运费：¥{carriage}</TextView>
                            </View> : null
                    }
                    {/* <View style={[styles.line, styles.middle, { marginTop: Display.w1(4) }]}>
                        <TextView numberOfLines={1} style={[styles.nomalDFontColor, { fontSize: 12 }]}>共{num}件商品，订单金额¥{totalPrice}</TextView>
                    </View> */}
                </View>
            </View>
        );
    }
    getOrderInfoMidView = () => {
        if(!this.props.data || !this.props.data.items){
            return <View></View>
        }
        const fontStyles = {
            fontSize: 12,
            color: '#a0a0a0',
            paddingLeft: Display.w1(8)
        }
        const goodInfo = this.props.data.items
        const { totalPrice, carriage, count, payPrice } = this.getTotalPrice(this.props.data)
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
                        运费：¥{carriage}
                    </TextView>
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
            totalPrice: util.fen2yuan(data.totalPrice), carriage: util.fen2yuan(data.carriage), count: data.count, payPrice:util.fen2yuan(data.payPrice)
        }
        return totalData
    }

    getInfoMinView = () => {
        //1、渠道商设置到店商品，2、渠道商设置物流，代理商设置到店, 3、生鲜, 用户到渠道商扫码核销 显示核销地址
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
                    <TouchableOpacity style={{ marginTop: Display.w1(16), marginBottom: Display.w1(8) }} activeOpacity={0.9} onPress={press.onPress(this.showMap, { addr: addr, lng: lng, lat: lat })}>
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
                <View style={{ marginTop: Display.w1(12), marginBottom: Display.w1(8) }}>
                    <View style={[styles.line, styles.middle]}>
                        <Image source={require("../img/order/endTimeIcon.png")} style={{ width: Display.w1(48), height: Display.w1(14) }}></Image>
                        <TextView style={{ fontSize: 11, color: '#37424D', marginLeft: Display.w1(8) }}>商品将在{endTimeStr}结束</TextView>
                    </View>
                </View>
            );
        }
        return null;
    }

    getAgentInfoMinView = () => {
        //是否是渠道商
        var isChannel = this.getIsChannel();
        //是否是代理商
        var isOnshelfStore = this.getIsOnshelfStore();

        //无代理关系
        if (!OrderLogic.IsHaveAgentStore(this.props.data)) {
            return null;
        }

        if (!isChannel && isOnshelfStore && this.props.data && this.props.data.store) {
            var merchantCode = this.props.data.store.code
            return (
                <TouchableOpacity onPress={press.onPress(this.onPressMerchant, merchantCode)} style={[styles.line, styles.middle, { paddingTop: Display.w1(16) }]}>
                    <View style={[styles.centerView, { paddingVertical: 1, paddingHorizontal: Display.w1(5), backgroundColor: "#fff8f2", borderRadius: 20 }]}>
                        <TextView style={{ fontSize: 10, color: '#FF6F00' }}>代销</TextView>
                    </View>
                    <TextView style={{ fontSize: 12, color: '#37424D', marginLeft: Display.w1(8), maxWidth: Display.w1(200) }} ellipsizeMode={"tail"} numberOfLines={1}>{this.props.data.store.name}</TextView>
                    <View style={styles.flex} />
                    <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#D8D8D8'} />
                </TouchableOpacity>
            )
        }

        if (isChannel && !isOnshelfStore && this.props.data && this.props.data.onshelfStore) {
            var merchantCode = this.props.data.onshelfStore.code
            return (
                <TouchableOpacity
                    onPress={press.onPress(this.onPressMerchant, merchantCode)}
                    style={[styles.line, styles.middle, { paddingTop: Display.w1(16) }]}
                >
                    <View style={[styles.centerView, { paddingVertical: 1, paddingHorizontal: Display.w1(5), backgroundColor: global_mainColor.mainColorOpacityBg, borderRadius: 20 }]}>
                        <TextView style={{ fontSize: 10, color: global_mainColor.mainColor }}>代理</TextView>
                    </View>
                    <TextView style={{ fontSize: 12, color: '#37424D', marginLeft: Display.w1(8), maxWidth: Display.w1(200) }} ellipsizeMode={"tail"} numberOfLines={1}>{this.props.data.onshelfStore.name}</TextView>
                    <View style={styles.flex} />
                    <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#D8D8D8'} />
                </TouchableOpacity>
            )
        }

        return null;
    }

    getButtomBottomView = () => {
        let status = this.props.data.status
        let isChannel = this.getIsChannel() // 是否是渠道商
        let isOnshelfStore = this.getIsOnshelfStore() // 是否是代理商
        let isMessegeOnshelf = isChannel && !isOnshelfStore // 发给代理商，（是渠道商，且不是自卖）如果是用户就发给买的
        let isMessegeUser = isOnshelfStore  // 发给用户
        let isMessegeChannel = !isChannel && isOnshelfStore // 发给渠道商
        let buttonArr = []

        // 待支付
        if (status == 1) {
            buttonArr.push(
                <View key={buttonArr.length}>
                    <OrderItemEndPayTimeView data={this.props.data} />
                </View>
            )
            buttonArr.push(<View key={buttonArr.length} style={styles.flex} />)
        }

        // 操作按钮
        if (status == 2) {
            this.getPayStatusButtonArr(buttonArr);
        }

        // 联系买家，代理按钮显示
        if (status == 1 || status == 2 || status == 3 || status == 4 || status == 5) {
            if (isMessegeChannel) {
                buttonArr.push(
                    <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                        {this.getBottomButtom(this.sendMessegeStore, '联系厂家', 'gray')}
                    </View>
                );
            }
            buttonArr.push(
                <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                    {this.getBottomButtom(this.sendMessegeUser, '联系买家', 'gray')}
                </View>
            );
            // }
            if (isMessegeOnshelf) {
                buttonArr.push(
                    <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                        {this.getBottomButtom(this.sendMessegeOnself, '联系代理', 'gray')}
                    </View>
                );
            }
        }

        let bMineUploadLogistics = OrderLogic.IsMineUploadLogisticsAfterSale(this.state.data, this.merchantCode, 'merchant');
        // 售后操作
        if (status == 5) {
            var afterSale = this.props.data.afterSale;
            if (afterSale && (afterSale.status == 2 || afterSale.status == 4) && afterSale.typeCode == 'return_order') {
                //是否是商家退货
                if (bMineUploadLogistics) {
                    buttonArr.push(
                        <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                            {this.getBottomButtom(this.AfterSaleUploadLogisticsInfo, '上传寄回凭证', 'blue')}
                        </View>
                    );
                }
            }
        }
        //删除按钮显示 已完成，已取消（售后完成）
        if (status == 3 || status == 4) {
            buttonArr.push(
                <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                    {this.getBottomButtom(this.hideFunc, '删除', 'gray')}
                </View>
            );
        }

        return (
            <View style={[styles.line, styles.middle, styles.right]}>
                {buttonArr}
            </View>

        );
    }

    render() {
        return (
            <TouchableOpacity onPress={press.onPress(this.onPressDetails)} activeOpacity={0.9} style={[{
                marginTop: Display.w1(12), paddingHorizontal: Display.w1(12), paddingVertical: Display.w1(16),
                borderRadius: 8, backgroundColor: "#ffffff",
            }]}>
                {
                    this.getUserInfoTopView()
                }
                <View style={{ height: Display.w1(16) }} />
                {
                    this.getOrderInfoMidView()
                }
                <View style={{ width: Display.w1(319), height: 1, marginTop: Display.w1(16), backgroundColor: "#eeeeee" }}></View>
                {
                    this.getInfoMinView()
                }
                {
                    this.getAgentInfoMinView()
                }
                <View style={{ height: Display.w1(16) }} />
                {
                    this.getButtomBottomView()
                }
            </TouchableOpacity>
        );
    }
}

export default MerchantOrderItem;
