import React, { Component } from 'react';
import NavView from "../../core/NavView";
import {DeviceEventEmitter, Dimensions, Image, TouchableOpacity, View} from "react-native";

import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import util from "../../core/util";
import api from "../../core/api";
import OrderLogic from "../tool/OrderLogic";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
//订单详情-物流控件
class OrderPdView extends NavView {

    constructor(props) {
        super(props);

    }

    static defaultProps = {
        title: null,
        data: null,
        onPress: null,
        orderRoleType: '',       //用户订单'customer' 还是商家订单'merchant'

    };

    props: {
        title: any,
        data: any,
        onPress: any,
        orderRoleType: any,
        afterHandle: any
    };

    componentDidMount() {
        this.canTouch = true;
    }

    componentWillUnmount() {
    }

    showMap = (parmas) => {
        if (parmas && parmas.addr && parmas.lng && parmas.lat) {
            this.openView('LocationFullScreen', { location: { lng: parmas.lng, lat: parmas.lat, addr: parmas.addr, name: this.props.title ? this.props.title : "到店导航" } });
        }
    }

    sendMessege = () => {
        if (this.canTouch) {
            if (this.props.orderRoleType == 'customer') {
                //联系卖家
                if (this.props.data && this.props.data.onshelfStore) {
                    this.canTouch = false;
                    util.sendMessege(this.props.data.onshelfStore.userId, () => {
                        this.canTouch = true;
                    });
                }
            } else if (this.props.orderRoleType == 'merchant') {
                //联系买家
                if (this.props.data && this.props.data.user) {
                    this.canSendMessege = false;
                    util.sendMessege(this.props.data.user.id, () => {
                        this.canTouch = true;
                    }, this.props.data.user.nickname);
                }
            }
        }
    }

    priceInfoView = () => {
        if (this.props.data == null || this.props.data == undefined) {
            return null
        }
        const currentData = this.props.data
        const orTotalPrice = this.getTotalPrice()
        const carriagePrice = currentData.carriage
        const carriage = carriagePrice ? `¥${util.fen2yuan(carriagePrice)}` : '免邮'
        let goodFinalPrice = 0
        if (currentData.totalPrice !== null && currentData.totalPrice !== undefined) {
            goodFinalPrice = currentData.totalPrice
        }else {
            goodFinalPrice = orTotalPrice
        }
        const totalFinalPrice = util.fen2yuan( Number(goodFinalPrice))

        let finalPayPrice = goodFinalPrice;
        if (currentData.payPrice !== null && currentData.payPrice !== undefined) {
            finalPayPrice = currentData.payPrice;
        }
        return (
            <View style={{ marginTop: Display.w1(12) }}>
                <View style={[styles.line, styles.middle]}>
                    <TextView style={[styles.fontNomal12]}>商品总价</TextView>
                    <View style={{ flex: 1 }} />
                    <TextView style={[styles.fontNomal12]}>¥{orTotalPrice}</TextView>
                </View>

                <View style={[styles.line, styles.middle, { marginTop: Display.w1(12) }]}>
                    <TextView style={[styles.fontNomal12]}>商品运费</TextView>
                    <View style={{ flex: 1 }}></View>
                    <TextView style={[styles.fontNomal12]}>{carriage}</TextView>
                </View>
                {this.getDiscountsCoupons()}
                {this.getVipCoupons()}
                <View style={{ flex: 1, height: 0.5, backgroundColor: "#eeeeee", marginTop: Display.w1(12) }}></View>
                {this.getBalance()}
                <View style={[styles.line, styles.middle, { marginTop: Display.w1(16) }]}>
                    <TextView style={[styles.fontDeep14]}>实付金额</TextView>
                    <View style={{ flex: 1 }}></View>
                    <TextView style={[styles.fontDeep14]}>¥{util.fen2yuan(finalPayPrice)}</TextView>
                </View>
                <View style={[styles.line, styles.middle, { marginTop: Display.w1(16) }]}>
                    <TextView style={[styles.fontDeep14]}>订单总价</TextView>
                    <View style={{ flex: 1 }}></View>
                    <TextView style={[styles.fontDeep14]}>¥{totalFinalPrice}</TextView>
                </View>
            </View>
        );
    }

    getBalance = () => {
        let arr = []
        let couponsItemName = '预充值抵扣'
        let couponsItemPrice = 0
        const currentData = this.props.data
        currentData.items.map(item => {
            if (item.balanceAmount) {
                couponsItemPrice += item.balanceAmount
            }
        })
        if (couponsItemPrice) {
            arr.push(
                <View key={"k" + 0} style={[styles.line, styles.middle, { marginTop: Display.w1(12) }]}>
                    {/*<TextView style={[styles.fontNomal12]}>{couponsItem.name}</TextView>*/}
                    <TextView style={{fontSize:util.displayFontSizeLock(12),color:"#37424D"}}>{couponsItemName}</TextView>
                    <View style={{ flex: 1 }}></View>
                    <TextView style={{fontSize:util.displayFontSizeLock(12),color:"#37424D"}}>-¥{util.fen2yuan(couponsItemPrice)}</TextView>
                </View>
            )
        }
        return arr
    }

    getVipCoupons = () => {
        let arr = []
        let couponsItemName = '使用券'
        let couponsItemPrice = 0
        const currentData = this.props.data
        currentData.items.map(item => {
            if (item.coupons) {
                let coupons = item.coupons;
                for (let i = 0; i < coupons.length; i++) {
                    if (coupons[i].typeCode == 'vip_pay') {
                        couponsItemPrice += coupons[i].value
                    }
                }
            }
        })
        if (couponsItemPrice) {
            arr.push(
                <View key={"k" + 0} style={[styles.line, styles.middle, {marginTop: Display.w1(12)}]}>
                    <TextView style={[styles.fontNomal12]}>{couponsItemName}</TextView>
                    <View style={{flex: 1}}></View>
                    <TextView style={[styles.fontNomal12]}>-¥{util.fen2yuan(couponsItemPrice)}</TextView>
                </View>
            )
        }
        return arr
    }

    getDiscountsCoupons = () => {
        let arr = []
        let couponsItemName = '分享优惠'
        let couponsItemPrice = 0
        const currentData = this.props.data
        currentData.items.map(item => {
            couponsItemPrice += item.discountsAmount
        })
        arr.push(
            <View key={"k" + 0} style={[styles.line, styles.middle, { marginTop: Display.w1(12) }]}>
                <TextView style={[styles.fontNomal12]}>{couponsItemName}</TextView>
                <View style={{ flex: 1 }}></View>
                <TextView style={[styles.fontNomal12]}>-¥{util.fen2yuan(couponsItemPrice)}</TextView>
            </View>
        )
        return arr
    }
    getTotalPrice = () => {
        const currentData = this.props.data
        let tempPrice = 0
        currentData.items.map(item => {
            tempPrice += (item.price * item.num)
        })
        return util.fen2yuan(tempPrice)
    }
    merchantTopInfoView = () => {
        let source = require("../../img/merchant/mHomeIcon.png");
        if (this.props.orderRoleType == 'merchant') {
            if (this.props.data && this.props.data.user && this.props.data.user.headimg) {
                source = api.toSource(this.props.data.user.headimg);
            }
        } else if (this.props.orderRoleType == 'customer') {
            // todo：订单详情接口onshelfStore中的图片没有解析出来
            if (this.props.data.onshelfStore && this.props.data.onshelfStore.bgUrls && this.props.data.onshelfStore.headimg) {
                source = api.toSource(this.props.data.onshelfStore.headimg);
            }
        }
        let name = "";
        if (this.props.orderRoleType == 'merchant') {
            if (this.props.data && this.props.data.user && this.props.data.user.nickname) {
                name = this.props.data.user.nickname;
            }
        } else if (this.props.orderRoleType == 'customer') {
            if (this.props.data && this.props.data.onshelfStore && this.props.data.onshelfStore.name) {
                name = this.props.data.onshelfStore.name;
            }
        }
        return (
            <View style={[styles.line, styles.middle]}>
                <Image style={{ width: Display.w1(20), height: Display.w1(20), borderRadius: 2 }} source={source} />
                <TextView style={{ marginLeft: 8, fontSize: 14, color: '#323232', width: Display.w1(260) }} ellipsizeMode={"tail"} numberOfLines={1}>{name}</TextView>
            </View>
        )
    }
    productInfoView = (item, index) => {
        if (!this.props.data) return
        const data = this.getGoodInfo(item)
        const eventTypeName = util.getEventTypeName(this.props.data.items[0].productTypeCode, this.props.data.addressType)
        const eventChangeName = util.getEventTypeCodeName(item.eventTypeCode)
        let eventTypeCodeName = "";
        if (this.props.data.variables) {
            for (var i = 0; i < this.props.data.variables.length; i++) {
                if (this.props.data.variables[i].keyName == 'event_typecode') {
                    eventTypeCodeName = util.getEventTypeCodeName(this.props.data.variables[i].value);
                }
            }
        }
        let {customerSkus} = util.filterMero(this.props.data.customerOrderMemo)

        return (
            <TouchableOpacity key={'index'+index} onPress={() => this.navGoodDetail(item)} style={[styles.line, { marginBottom: Display.w1(15) }]}>
                {
                    data.eventImage ?
                        <Image style={{ width: Display.w1(90), height: Display.w1(90), borderRadius: 4 }} source={data.eventImage} />
                        : <View style={{ width: Display.w1(90), height: Display.w1(90), borderRadius: 4, backgroundColor: '#f4f4f4' }} />
                }
                <View style={[styles.flex, { marginLeft: Display.w1(12) }]}>
                    <View style={[styles.line]}>
                        <View style={{ width: Display.w1(150) }}>
                            <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{ fontSize: 12, color: "#323232" }}>{data.title}</TextView>
                        </View>
                        <View style={{ flex: 1 }}></View>
                        <TextView style={{ fontSize: 12, color: "#323232" }}>¥{data.price}</TextView>
                    </View>
                    <View style={[styles.line, { marginTop: Display.w1(8),  }]}>
                        <View style={[styles.line, styles.middle, {flexWrap: 'wrap', maxWidth: Display.w1(160)}]}>
                            <TextView style={{ fontSize: 12, color: "#a0a0a0", }}>{data.skuName}</TextView>
                            {
                                customerSkus.map((item, index) => {
                                    return <TextView key={index}  style={{ fontSize: 12, color: "#a0a0a0" }}>,{item[1]}</TextView>
                                })
                            }
                        </View>

                        <View style={{ flex: 1 }}></View>
                        <TextView style={{ fontSize: 10, color: "#808080" }}>x{data.num}</TextView>
                    </View>
                    <View style={{ flex: 1 }}></View>
                    <View style={[styles.editLine]}>
                        {
                            eventTypeName && eventTypeName.length > 0 ?
                                <View style={[styles.centerView, { marginRight: Display.w1(8), paddingVertical: 0, paddingHorizontal: Display.w1(4), backgroundColor: "#fff8f2", borderRadius: 20 }]}>
                                    {
                                        <TextView style={{ fontSize: 10, opacity: 1, color: "#ff6f00" }}>{eventTypeName}</TextView>
                                    }
                                </View>
                                : null
                        }
                        {
                            eventTypeCodeName && eventTypeCodeName.length > 0 ?
                                <View style={[styles.centerView, {
                                    paddingVertical: 0,
                                    paddingHorizontal: Display.w1(4),
                                    backgroundColor: "#fff8f2",
                                    borderRadius: 20
                                }]}>
                                    {
                                        <TextView style={{ fontSize: 10, opacity: 0.9, color: "#ff6f00" }}>{eventTypeCodeName}</TextView>
                                    }
                                </View>
                                :
                                null
                        }
                        {
                            eventChangeName ? <View style={[styles.centerView, { paddingVertical: 0, paddingHorizontal: Display.w1(4), backgroundColor: global_mainColor.mainColorOpacityBg, borderRadius: 20, marginLeft: Display.w1(4) }]}>
                                <TextView style={{ fontSize: 10, opacity: 1, color: global_mainColor.mainColor }}>{eventChangeName}</TextView>
                            </View> : null
                        }
                        <View style={styles.flex} />
                        {
                            this.afterButtonHandleView(item)
                        }
                    </View>
                </View>
            </TouchableOpacity>
        )
    }
    afterButtonHandleView = (item) => {
        const { afterHandle, orderRoleType } = this.props
        const itemOrder = item
        const orderData = this.props.data
        const status = orderData.status
        const afterSale = itemOrder.afterSale
        const returnAble = itemOrder.returnAble
        const isMineApplyAfterSale = OrderLogic.IsMineAfterSaleApply(orderData, null, 'customer')
        const bIsAfterSaleState = afterSale && (afterSale.status == 1 || afterSale.status == 2 || afterSale.status == 4 || afterSale.status == 5)
        let text = ''
        if (status === 2) {
            if (returnAble == 1 && !bIsAfterSaleState) {
                if (isMineApplyAfterSale) {
                    text = '发起售后'
                }
            }
        } else if (status === 5) {
            if (!afterSale) return

            if (afterSale.status == 1 || afterSale.status == 2 || afterSale.status == 3 || afterSale.status == 4) {
                if (isMineApplyAfterSale) {
                    text = '取消申请'
                }
            } 
            // if ((afterSale.status == 2 || afterSale.status == 4) && afterSale.typeCode == 'return_order') {
            //     text = this.isChangeAfterNumber(item, status)
            // }
        }

        if (text && orderRoleType === 'customer') {
            return (
                <TouchableOpacity onPress={() => afterHandle(itemOrder, text)} activeOpacity={0.9} style={[styles.centerView, { padding: Display.w1(4), minWidth: Display.w1(80), height: Display.w1(28), borderWidth: 1, borderColor: global_mainColor.mainColor, borderRadius: Display.w1(28) }]}>
                    <TextView style={{ fontSize: 12, color: global_mainColor.mainColor }}>{text}</TextView>
                </TouchableOpacity>
            )
        }
    }

    isChangeAfterNumber = (item, status) => {
        let bMineUploadLogistics = OrderLogic.IsMineUploadLogisticsAfterSale(this.props.data, null, 'customer')
        console.log(bMineUploadLogistics)
        // 售后按钮
        let afterSale = item.afterSale;
        if (status == 5 && afterSale && (afterSale.status == 2 || afterSale.status == 4) && afterSale.typeCode == 'return_order' && bMineUploadLogistics) {
            // 检测物流信息
            let express = false
            if (afterSale && afterSale.replys) {
                afterSale.replys.map(replayItem => {
                    if (replayItem.typeCode == "upload_return_info" && replayItem.content) {
                        express = true
                    }
                })
            }
            return express ? '修改物流单号' : '上传寄回凭证'
        }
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
    navGoodDetail = (data) => {
        let externData = data.typeCode === 'estate' ? {
            typeCode: data.typeCode
        } : {typeCode: data.typeCode}
        console.log(JSON.stringify(data))
        let options = Object.assign({ eventCode: data.eventCode }, externData)
        if (this.props.data.refUserCode) {
            options.clerk_node = this.props.data.refUserCode
        }
        let name = util.judgeIsEstate(data.typeCode)

        this.openView(name, options)
    }

    render() {
        if (this.props.data == null || this.props.data == undefined) {
            return <View />;
        }

        var code = "";
        if (this.props.data && this.props.data.onshelfStore && this.props.data.onshelfStore.code) {
            code = this.props.data.onshelfStore.code;
        }

        var productCode = "";
        if (this.props.data && this.props.data.productCode) {
            productCode = this.props.data.productCode;
        }

        var title = "";
        if (this.props.title) {
            title = this.props.title;
        }
        var price = 0;
        if (this.props.data && this.props.data.price) {
            price = util.fen2yuan(this.props.data.price);
        }
        var skuName = "默认";
        if (this.props.data && this.props.data.skuName) {
            skuName = this.props.data.skuName;
        }
        var num = 1;
        if (this.props.data && this.props.data.num) {
            num = this.props.data.num;
        }

        return (
            <TouchableOpacity onPress={() => {
                if (this.props.data.eventCode) {
                    const { typeCode, eventCode, refUserCode } = this.props.data
                    let externData = this.props.data.product.typeCode === 'estate' ? {
                        typeCode: typeCode
                    } : {typeCode: typeCode}
                    let options = Object.assign({ eventCode: eventCode }, externData)
                    if (refUserCode) {
                        options.clerk_node = refUserCode
                    }
                    let name = util.judgeIsEstate(this.props.data.product.typeCode)
                    this.openView(name, options)
                }
            }} activeOpacity={0.9} style={[{
                width: Display.w1(343), backgroundColor: "#ffffff", borderRadius: 12,
                paddingVertical: Display.w1(16), paddingHorizontal: Display.w1(12)
            }]}>
                {
                    this.props.orderRoleType == 'merchant' ?
                        <TouchableOpacity onPress={() => {
                            // todo: 暂时不给跳转到商家主页了,不知道返回的企业参数在哪里
                            console.warn(this.props.data.items[0])
                            return
                            this.openView("GuideRealEstate", { code: code })
                            //util.touchRouterWechat(code,'home',  { code: code });

                        }}>
                            {this.merchantTopInfoView()}
                        </TouchableOpacity>
                        : null
                }
                { this.props.orderRoleType == 'customer' ? this.merchantTopInfoView() : null}
                <View style={{ marginTop: Display.w1(16) }} >
                    {
                        this.props.data.items.map((item, index) => {
                            return this.productInfoView(item, index)
                        })
                    }
                    <View style={{ flex: 1, height: 0.5, backgroundColor: "#eeeeee", marginTop: Display.w1(16) }}></View>
                    {
                        this.priceInfoView()
                    }
                </View>

            </TouchableOpacity>
        )
    }

}

export default OrderPdView;
