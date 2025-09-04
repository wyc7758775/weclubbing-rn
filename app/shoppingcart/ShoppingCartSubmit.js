"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    TouchableOpacity, Image, ScrollView, DeviceEventEmitter
} from 'react-native';
import styles from "../core/styles";
import NavView from '../core/NavView';
import press from '../core/press';
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import TextView from "../component/TextView";
import Display from "../core/Display";
import constant from "../core/constant";
import api from "../core/api";
import Toast from "react-native-root-toast";
import util from '../core/util';
import Divider from "../component/Divider";
import PayPasswordPopup from "../component/PayPasswordPopup";
import PayPasswordErrorPopup from "../component/PayPasswordErrorPopup";

import ArrowRight from "../component/ArrowRight";
import ImageCache from "../component/ImageCache";
import ProductsListPopup from "./ProductsListPopup";
import LogisticsSelectAddress from "./LogisticsSelectAddress";
import AnimatedBottomView from "../component/AnimatedBottomView";
import ShoppingCartSubmitAddress from "./ShoppingCartSubmitAddress";
import ShoppingCartPaySuccess from "./ShoppingCartPaySuccess";
import ThirdPartyPayItem from "../thirdpartypay/ThirdPartyPayItem";
import PopupTips from "../component/PopupTips";
import TextInput from "../component/textinput";
//import AnalyticsUtil from "../AnalyticsUtil";
import {NavigationActions} from "react-navigation";
import BalanceDeductionDeatil from "../member/BalanceDeductionDeatil";
import memberApi from "../member/services/memberApi";
import {couponCount} from "../product/redux/action/DetailDataAction";

/**
 * 购物车提交页面
 */
class ShoppingCartSubmit extends NavView {

    constructor(props) {
        super(props);

        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data) {
            this.data = this.props.navigation.state.params.data;
        }

        //获取数据
        this.logistics = false;
        this.bCustomerInfo = false;
        this.numOfCount = 0;
        this.totalPrice = 0;
        this.totalDiscount = 0;
        this.couponPriceTotal = 0;
        this.balanceTotal = 0;
        this.merchantData = [];
        this.productCodes = [];
        if (this.data) {
            if (this.data.logistics) {
                this.logistics = this.data.logistics;
            }
            if (this.data.bCustomerInfo) {
                this.bCustomerInfo = this.data.bCustomerInfo;
            }
            if (this.data.num) {
                this.numOfCount = this.data.num;
            }
            if (this.data.totalPrice) {
                this.totalPrice = this.data.totalPrice;
            }
            if (this.data.totalDiscount) {
                this.totalDiscount = this.data.totalDiscount;
            }
            if (this.data.merchantData) {
                this.merchantData = this.data.merchantData;
            }
            if (this.data.productCodes) {
                this.productCodes = this.data.productCodes;
            }
        }
        this.state = {
            isRefreshing: false,
            data: [],
            merchantData: this.merchantData,
            showPayCodes: false,
            address: null,
            selected: 'WEIXIN_APP2',
            linkman: '',
            phone: '',
            payCodes: {
                "ALIPAY_H5": false,
                "ALIPAY_NATIVE": false,
                "WEIXIN_APP2": false,
                "WEIXIN_APP": true
            },
            payMent: false,
            bSelectDeduction: true,              //是否使用预充值抵扣
            storeCouponSelectMap:{},                //商家优惠券选择数据
            storeCouponSelectList:{},                //商家优惠券选择数据
        }
        this.orderPayEnd = false;
        this.orderType = null;

        this.couponCalculationMap = {};           //请求优惠券折扣接口参数
        this.noLogisticsIdMap = {};           //无法配送的购物车
        this.noTotalPrice = 0;
    }

    componentDidMount() {
        this.listener = DeviceEventEmitter.addListener("memberPayRechargeSuccess", this.RechargeSuccess)

        //获取可用支付类型
        api.settlement_pre_codes(this.payCodeTypeSuccess, this.payCodeTypeError);

        if (this.state.merchantData) {
            for (var index = 0; index < this.state.merchantData.length; index++) {
                var merchantData = this.state.merchantData[index];
                if (merchantData['logistics'] && merchantData['logistics'].length > 0) {
                    let storeCode = null;
                    let couponItemCarts = [];
                    for (var i = 0; i < merchantData['logistics'].length; i++) {
                        var item = merchantData['logistics'][i];
                        let couponIds = [];
                        let cartId = item.id;
                        let d = {};
                        d.id = item.id;
                        d.num = item.num;
                        d.onshelfCode = item.onshelfCode;
                        d.skuProperties = item.skuProperties;
                        if (item.coupons && item.coupons.length > 0) {
                            var arr = [];
                            for (var c = 0; c < item.coupons.length; c++) {
                                arr.push(item.coupons[c].id);
                            }
                            d.couponIds = arr;
                            couponIds = arr;
                        } else {
                            d.couponIds = [];
                        }
                        if (item.event && item.event.merchant && item.event.merchant.code && storeCode == null) {
                            storeCode = item.event.merchant.code;
                        }
                        couponItemCarts.push({cartId: cartId, couponIds: couponIds})
                    }
                    if (this.couponCalculationMap[storeCode]) {
                        // let carts = this.couponCalculationMap[storeCode].carts;
                        if (this.couponCalculationMap[storeCode].carts) {
                            this.couponCalculationMap[storeCode].carts = this.couponCalculationMap[storeCode].carts.concat(couponItemCarts)
                        }
                    }else {
                        this.couponCalculationMap[storeCode] = {carts:couponItemCarts, couponCodes:[]};
                    }
                }

                if (merchantData['service'] && merchantData['service'].length > 0) {
                    let storeCode = null;
                    let couponItemCarts = [];
                    for (var i = 0; i < merchantData['service'].length; i++) {
                        var item = merchantData['service'][i];
                        if (item) {
                            let couponIds = [];
                            let cartId = item.id;
                            let d = {};
                            d.id = item.id;
                            d.num = item.num;
                            d.onshelfCode = item.onshelfCode;
                            d.skuProperties = item.skuProperties;
                            if (item.coupons && item.coupons.length > 0) {
                                var arr = [];
                                for (var c = 0; c < item.coupons.length; c++) {
                                    arr.push(item.coupons[c].id);
                                }
                                d.couponIds = arr;
                                couponIds = arr;
                            } else {
                                d.couponIds = [];
                            }
                            if (item.event && item.event.merchant && item.event.merchant.code && storeCode == null) {
                                storeCode = item.event.merchant.code;
                            }
                            couponItemCarts.push({cartId: cartId, couponIds: couponIds})
                        }
                    }
                    if (this.couponCalculationMap[storeCode]) {
                        if (this.couponCalculationMap[storeCode].carts) {
                            this.couponCalculationMap[storeCode].carts = this.couponCalculationMap[storeCode].carts.concat(couponItemCarts)
                        }
                    }else {
                        this.couponCalculationMap[storeCode] = {carts:couponItemCarts, couponCodes:[]};
                    }
                }

                if (merchantData['virtual'] && merchantData['virtual'].length > 0) {
                    let storeCode = null;
                    let couponItemCarts = [];
                    for (var i = 0; i < merchantData['virtual'].length; i++) {
                        var item = merchantData['virtual'][i];
                        if (item) {
                            let couponIds = [];
                            let cartId = item.id;
                            let d = {};
                            d.id = item.id;
                            d.num = item.num;
                            d.onshelfCode = item.onshelfCode;
                            d.skuProperties = item.skuProperties;
                            if (item.coupons && item.coupons.length > 0) {
                                var arr = [];
                                for (var c = 0; c < item.coupons.length; c++) {
                                    arr.push(item.coupons[c].id);
                                }
                                d.couponIds = arr;
                                couponIds = arr;
                            } else {
                                d.couponIds = [];
                            }
                            if (item.event && item.event.merchant && item.event.merchant.code && storeCode == null) {
                                storeCode = item.event.merchant.code;
                            }
                            couponItemCarts.push({cartId: cartId, couponIds: couponIds})
                        }
                    }
                    if (this.couponCalculationMap[storeCode]) {
                        if (this.couponCalculationMap[storeCode].carts) {
                            this.couponCalculationMap[storeCode].carts = this.couponCalculationMap[storeCode].carts.concat(couponItemCarts)
                        }
                    }else {
                        this.couponCalculationMap[storeCode] = {carts:couponItemCarts, couponCodes:[]};
                    }
                }

                if (merchantData['deposit'] && merchantData['deposit'].length > 0) {
                    let storeCode = null;
                    let couponItemCarts = [];
                    for (var i = 0; i < merchantData['deposit'].length; i++) {
                        var item = merchantData['deposit'][i];
                        if (item) {
                            let couponIds = [];
                            let cartId = item.id;
                            let d = {};
                            d.id = item.id;
                            d.num = item.num;
                            d.onshelfCode = item.onshelfCode;
                            d.skuProperties = item.skuProperties;
                            if (item.coupons && item.coupons.length > 0) {
                                var arr = [];
                                for (var c = 0; c < item.coupons.length; c++) {
                                    arr.push(item.coupons[c].id);
                                }
                                d.couponIds = arr;
                                couponIds = arr;
                            } else {
                                d.couponIds = [];
                            }
                            if (item.event && item.event.merchant && item.event.merchant.code && storeCode == null) {
                                storeCode = item.event.merchant.code;
                            }
                            couponItemCarts.push({cartId: cartId, couponIds: couponIds})
                        }
                    }
                    if (this.couponCalculationMap[storeCode]) {
                        if (this.couponCalculationMap[storeCode].carts) {
                            this.couponCalculationMap[storeCode].carts = this.couponCalculationMap[storeCode].carts.concat(couponItemCarts)
                        }
                    }else {
                        this.couponCalculationMap[storeCode] = {carts:couponItemCarts, couponCodes:[]};
                    }
                }
            }
        }

        this.getCouponCalculation(0);
    }

    componentWillUnmount() {
        this.listener && this.listener.remove();

        if (this.interval) {
            clearInterval(this.interval);
        }
    }

    static defaultProps = {
        type: null,
    };

    props: {
        type: any,
    };

    getCouponCalculation = (operate) => {
        if (api.d.user) {
            let couponCalculationData = [];
            for (var key in this.couponCalculationMap) {
                let carts = this.couponCalculationMap[key].carts;
                let newCarts = [];
                //移除无法配送的购物车
                for (let i = 0; i < carts.length; i++) {
                    let cartId = carts[i].cartId;
                    if (!this.noLogisticsIdMap[cartId]) {
                        newCarts.push(carts[i]);
                    }
                }
                if (newCarts.length) {
                    let item = {};
                    item.storeCode = key;
                    item.carts = newCarts;
                    item.couponCodes = this.couponCalculationMap[key].couponCodes;
                    couponCalculationData.push(item)
                }
            }
            //获取会员卡优惠劵金额
            let couponParams = {};
            couponParams.userCode = api.d.user.code;
            couponParams.operate = operate;
            couponParams.param = util.jsonStringify(couponCalculationData);
            if (this.address) {
                let address = this.address.backAddress();
                if (address && address.provinceCode) {
                    couponParams.provinceCode = address.provinceCode;
                }
            }
            couponParams.param = util.jsonStringify(couponCalculationData);
            memberApi.shoppingCartCouponCalculation(couponParams, this.getCouponCalculationSuccess, this.getCouponCalculationError);
        }
    }

    //充值成功回调
    RechargeSuccess = () => {
        if (api.d.user) {
            let couponCalculationData = [];
            for (var key in this.couponCalculationMap) {
                let carts = this.couponCalculationMap[key].carts;
                let newCarts = [];
                //移除无法配送的购物车
                for (let i = 0; i < carts.length; i++) {
                    let cartId = carts[i].cartId;
                    if (!this.noLogisticsIdMap[cartId]) {
                        newCarts.push(carts[i]);
                    }
                }
                if (newCarts.length) {
                    let item = {};
                    item.storeCode = key;
                    item.carts = newCarts;
                    item.couponCodes = [];
                    if (this.state.storeCouponSelectMap && this.state.storeCouponSelectMap[key] && this.state.storeCouponSelectMap[key].currentUseVipCouponCodes) {
                        item.couponCodes = this.state.storeCouponSelectMap[key].currentUseVipCouponCodes;
                    }
                    couponCalculationData.push(item)
                }
            }
            //获取会员卡优惠劵金额
            let couponParams = {};
            couponParams.userCode = api.d.user.code;
            couponParams.operate = 1;
            couponParams.param = util.jsonStringify(couponCalculationData);
            if (this.address) {
                let address = this.address.backAddress();
                if (address && address.provinceCode) {
                    couponParams.provinceCode = address.provinceCode;
                }
            }
            memberApi.shoppingCartCouponCalculation(couponParams,
                (status, resultCode, message, data) => {
                    this.getCouponCalculationSuccess(status, resultCode, message, data);
                    if (this.balanceTotal > 0) {
                        this.setState({bSelectDeduction:true});
                    }
                },
                this.getCouponCalculationError);
        }
    }

    getCouponCalculationSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.couponPriceTotal = 0;
            let map = {};
            //预充值余额可抵扣金额
            this.balanceTotal = 0;
            for (let i = 0; i < data.length; i++) {
                map[data[i].storeCode] = data[i];
                this.couponPriceTotal += data[i].couponPrice;
                if (data[i].preChangeInfo && data[i].preChangeInfo.allowDeductionBalance) {
                    this.balanceTotal += data[i].preChangeInfo.allowDeductionBalance;
                }
            }
            this.setState({storeCouponSelectMap:map, storeCouponSelectList:data});
            if (this.balanceTotal == 0) {
                this.setState({bSelectDeduction:false});
            }
        }
    }

    getCouponCalculationError = (status, resultCode, message, data) => {
        //不支持会员系统的提示不toast
        if (resultCode !== 'not.support.vip') {
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    getHaveVipStore = () => {
        let haveVip = false
        if (this.state.storeCouponSelectList) {
            for (let i = 0; i < this.state.storeCouponSelectList.length; i++) {
                if (this.state.storeCouponSelectList[i].isVipStore && this.state.storeCouponSelectList[i].userIsCurrentStoreVip) {
                    haveVip = true;
                }
            }
        }
        return haveVip;
    }

    getBalanceTotal = () => {
        // var total = this.getTotalPriceNoBalance();
        let balance = 0;
        if (this.state.storeCouponSelectList) {
            for (let i = 0; i < this.state.storeCouponSelectList.length; i++) {
                if (this.state.storeCouponSelectList[i].preChangeInfo) {
                    balance += this.state.storeCouponSelectList[i].preChangeInfo.allowDeductionBalance;
                }
            }

            // if (balance > total) {
            //     balance = total;
            // }
        }
        return balance;
    }

    getTotalPrice = () => {
        var total = this.getTotalPriceNoBalance();
        //预充值抵扣
        let balance = this.getBalanceTotal();
        if (this.state.bSelectDeduction) {
            total -= balance;
        }

        if (this.state.merchantData && this.state.merchantData.totalLogistics != undefined && this.state.merchantData.totalLogistics != null) {
            total += this.state.merchantData.totalLogistics;
        }
        return total;
    }

    getTotalPriceNoBalance = () => {
        var total = this.totalPrice;

        //优惠券
        total -= this.couponPriceTotal;
        return total;
    }

    //订单tab
    gotoOrder = () => {
        this.openView('CustomerOrderManager', {
            tabName: 'orderManagerPayTab',
            go_back_key: this.props.navigation.state.key
        });
    }

    //1、遍历所有物流商品 logistics
    //2、遍历物流模板列表 data
    //3、（第一种算法，当前使用的算法）以logistictempCode为key值，（第二种算法）以eventCode为key值，存入物流模板数据和购买数量
    //4、遍历numPrice和weightPrice，计算运费
    checkLogisticsInfoSuccess = (status, resultCode, message, data) => {
        //把物流信息加上去
        if (data && data.length > 0) {
            this.noTotalPrice = 0;
            this.noLogisticsIdMap = {};
            let md = data;
            var d = this.state.merchantData;
            if (d) {
                var totalLogistics = 0;
                for (var i = 0; i < d.length; i++) {
                    var item = d[i];
                    if (item['logistics'] && item['logistics'].length > 0) {
                        var logistics = item['logistics'];
                        logistics.logisticsPrice = 0;
                        var logisticsPrice = 0;
                        //合并订单后，同一个货源，同一个物流模板统一计算价格
                        let numPrice = {};
                        let weightPrice = {};
                        //1、遍历所有物流商品 logistics
                        for (var j = 0; j < logistics.length > 0; j++) {

                            if (logistics[j] && logistics[j].event && logistics[j].event.product) {
                                var code = logistics[j].event.product.code;
                                var eventCode = logistics[j].eventCode;
                                //获取sku
                                var sku = null;
                                if (logistics[j].event.product.skus) {
                                    var skus = logistics[j].event.product.skus;
                                    for (var kk = 0; kk < skus.length; kk++) {
                                        if (skus[kk].properties && logistics[j].skuProperties && skus[kk].properties == logistics[j].skuProperties) {
                                            sku = skus[kk];
                                            break;
                                        }
                                    }
                                }

                                //2、遍历物流模板列表 data
                                for (var k = 0; k < md.length; k++) {
                                    var litem = md[k];
                                    if (litem.productCode == code) {

                                        var lresult = util.logisticsCartCharging(litem, logistics[j].num, sku);
                                        d[i]['logistics'][j].lgisticsResult = lresult;
                                        if (!lresult.logistic) {
                                            this.noLogisticsIdMap[logistics[j].id] = logistics[j];
                                            this.noTotalPrice = this.noTotalPrice + this.getPrice(d[i]['logistics'][j]);
                                        }
                                        // if (lresult.logistic && lresult.price != 0) {
                                        //     logisticsPrice = logisticsPrice + lresult.price;
                                        //     totalLogistics = totalLogistics + lresult.price;
                                        // }

                                        if (litem.areaType && litem.areaType == 2 && litem.logisticsTemple && litem.logisticsTemple.chargeType) {
                                            if (litem.logisticsTemple.chargeType == 2) {
                                                //以logistictempCode为key值
                                                if (!numPrice[litem.logistictempCode]) {
                                                    numPrice[litem.logistictempCode] = litem
                                                    numPrice[litem.logistictempCode].num = logistics[j].num;
                                                } else {
                                                    numPrice[litem.logistictempCode].num = numPrice[litem.logistictempCode].num + logistics[j].num;
                                                }
                                                //以eventCode为key值
                                                // if (!numPrice[eventCode]) {
                                                //     numPrice[eventCode] = litem
                                                //     numPrice[eventCode].num = logistics[j].num;
                                                // } else {
                                                //     numPrice[eventCode].num = numPrice[eventCode].num + logistics[j].num;
                                                // }
                                            } else {
                                                //以logistictempCode为key值
                                                if (!weightPrice[litem.logistictempCode]) {
                                                    weightPrice[litem.logistictempCode] = litem
                                                    weightPrice[litem.logistictempCode].num = 1;
                                                    weightPrice[litem.logistictempCode].weight = logistics[j].num * sku.weight;
                                                } else {
                                                    weightPrice[litem.logistictempCode].weight = weightPrice[litem.logistictempCode].weight + logistics[j].num * sku.weight;
                                                }
                                                //以eventCode为key值
                                                // if (!weightPrice[eventCode]) {
                                                //     weightPrice[eventCode] = litem
                                                //     weightPrice[eventCode].num = logistics[j].num;
                                                //     weightPrice[eventCode].weight = logistics[j].num * sku.weight;
                                                // } else {
                                                //     weightPrice[eventCode].num = weightPrice[eventCode].num + logistics[j].num;
                                                //     weightPrice[eventCode].weight = weightPrice[eventCode].weight + logistics[j].num * sku.weight;
                                                // }
                                            }
                                        }
                                        break;//停止本次循环
                                    }
                                }
                            }
                        }
                        for (var p in numPrice) {
                            let logisticsItem = numPrice[p];
                            let mprice = util.logisticsCartCharging(logisticsItem, logisticsItem.num, logisticsItem);
                            if (mprice) {
                                if (!d[i]['logistics'].logisticsPrice) {
                                    d[i]['logistics'].logisticsPrice = mprice.price;
                                } else {
                                    d[i]['logistics'].logisticsPrice = d[i]['logistics'].logisticsPrice + mprice.price;
                                }

                            }
                        }

                        for (var w in weightPrice) {
                            let weightItem = weightPrice[w];
                            let mprice = util.logisticsCartCharging(weightItem, weightItem.num, weightItem);
                            if (mprice) {
                                if (!d[i]['logistics'].logisticsPrice) {
                                    d[i]['logistics'].logisticsPrice = mprice.price;
                                } else {
                                    d[i]['logistics'].logisticsPrice = d[i]['logistics'].logisticsPrice + mprice.price;
                                }
                            }
                        }
                        if (d[i]['logistics'].logisticsPrice) {
                            totalLogistics = totalLogistics + d[i]['logistics'].logisticsPrice;
                        }
                        // d[i]['logistics'].logisticsPrice = logisticsPrice;
                    }
                }
                d.totalLogistics = totalLogistics;
            }
            this.setState({merchantData: d});
            this.getCouponCalculation(0);
        }
        this.setState({status: 'content'});
    }
    checkLogisticsInfoError = (status, resultCode, message, data) => {
        this.setState({status: 'content'});
    }

    addressCallBack = (data) => {
        var d = this.state.merchantData;
        var productCodes = [];
        if (d) {
            for (var i = 0; i < d.length; i++) {
                var item = d[i];
                if (item['logistics'] && item['logistics'].length > 0) {
                    var logistics = item['logistics'];
                    for (var j = 0; j < logistics.length > 0; j++) {
                        if (logistics[j] && logistics[j].event && logistics[j].event.product) {
                            productCodes.push(logistics[j].event.product.code);
                        }
                    }
                }
            }
        }
        if (data && data.provinceCode && productCodes.length > 0) {
            this.setState({status: 'loading'});
            api.logisics_temple_infos(JSON.stringify(productCodes), data.provinceCode, this.checkLogisticsInfoSuccess, this.checkLogisticsInfoError);
        }

    }

    checkOrderSuccess = (status, resultCode, message, data) => {
        DeviceEventEmitter.emit('shoppingCartSubmit');
        this.openViewAuto('ShoppingCartPaySuccess', {go_back_key: this.props.navigation.state.key});
    }
    checkOrderError = (status, resultCode, message, data) => {
    }

    openDeductionDetail = () => {
        this.openView('BalanceDeductionDeatil', {data: this.state.storeCouponSelectList});
    }

    btnSelectDeduction = () => {
        if (this.balanceTotal <= 0 && !this.state.bSelectDeduction) {
            Toast.show('无法选择预充值抵扣', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return;
        }
        this.setState({bSelectDeduction: !this.state.bSelectDeduction});
    }

    submitMemo = () => {
        if (this.state.payMent) {
            //返回订单首页
            this.gotoOrder();
        } else {
            //检查是否需要支付密码
            let needPsw = false;
            if (this.state.bSelectDeduction) {
                if (this.balanceTotal > 0) {
                    needPsw = true;
                }
            }
            if (needPsw) {
                if (this.passwordPopup) {
                    this.passwordPopup.InputPassWordOnly(this.balanceTotal);
                }
            }else {
                this.submit();
            }
            return
            if (this.productCodes) {
                this.setState({status: 'loading'})
                api.product_submit_memo(this.productCodes, (status, resultCode, message, data) => {
                    this.setState({status: 'content'})
                    if (data) {
                        util.AlertDialog("提示", "" + data, this.submit);
                    } else {
                        this.submit();
                    }
                }, (status, resultCode, message, data) => {
                    this.setState({status: 'content'})
                    this.submit();
                })
            } else {
                this.submit();
            }
        }
    }

    //提交结算，把需要提交的
    submit = (pin) => {
        var submitData = [];
        var noLgistics = 0;
        var bLogisticsInput = false;
        //操作埋点
        //AnalyticsUtil.eventCount('goods_buy');
        if (this.state.merchantData) {
            for (var index = 0; index < this.state.merchantData.length; index++) {
                var merchantData = this.state.merchantData[index];
                if (merchantData['logistics'] && merchantData['logistics'].length > 0) {
                    bLogisticsInput = true;
                    var address = null;
                    if (this.address) {
                        address = this.address.backAddress();
                    }
                    if (!address) {
                        Toast.show('请添加物流地址！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                        return;
                    }
                    var province = address.provinceName ? address.provinceName : "";
                    var city = address.cityName ? address.cityName : "";
                    var area = address.areaName ? address.areaName : "";
                    var ad = address.address ? address.address : "";
                    var maddr = province + city + area + ad;
                    var phone = address.phone;
                    var linkman = address.linkman;
                    for (var i = 0; i < merchantData['logistics'].length; i++) {
                        var item = merchantData['logistics'][i];
                        let storeCode = null;
                        if (item && item.event && item.event.merchant && item.event.merchant.code) {
                            storeCode = item.event.merchant.code;
                        }
                        if (item && item.lgisticsResult && item.lgisticsResult.logistic) {
                            let d = {};
                            d.id = item.id;
                            d.num = item.num;
                            d.address = maddr;
                            d.phone = phone;
                            d.linkman = linkman;
                            d.storeCode = storeCode;
                            d.provinceName = address.provinceName ? address.provinceName : "";
                            d.provinceCode = address.provinceCode ? address.provinceCode : "";
                            d.cityName = address.cityName ? address.cityName : "";
                            d.cityCode = address.cityCode ? address.cityCode : "";
                            d.areaName = address.areaName ? address.areaName : "";
                            d.areaCode = address.areaCode ? address.areaCode : "";
                            if (item.coupons && item.coupons.length > 0) {
                                var arr = [];
                                for (var c = 0; c < item.coupons.length; c++) {
                                    arr.push(item.coupons[c].id);
                                }
                                d.couponIds = arr;
                            } else {
                                d.couponIds = [];
                            }
                            submitData.push(d);
                        } else {
                            noLgistics++;
                        }
                    }
                }

                if (merchantData['service'] && merchantData['service'].length > 0) {
                    for (var i = 0; i < merchantData['service'].length; i++) {
                        var item = merchantData['service'][i];
                        let storeCode = null;
                        if (item && item.event && item.event.merchant && item.event.merchant.code) {
                            storeCode = item.event.merchant.code;
                        }
                        if (item) {
                            let d = {};
                            d.id = item.id;
                            d.num = item.num;
                            d.storeCode = storeCode;
                            if (item.event) {
                                d.lng = item.event.lng ? item.event.lng : '';
                                d.lat = item.event.lat ? item.event.lat : '';
                                d.address = item.event.address ? item.event.address : '';
                                d.provinceName = item.event.provinceName ? item.event.provinceName : "";
                                d.provinceCode = item.event.provinceCode ? item.event.provinceCode : "";
                                d.cityName = item.event.cityName ? item.event.cityName : "";
                                d.cityCode = item.event.cityCode ? item.event.cityCode : "";
                                d.areaName = item.event.areaName ? item.event.areaName : "";
                                d.areaCode = item.event.areaCode ? item.event.areaCode : "";
                            }


                            if (!d.lng) {
                                if (item.event && item.event.merchant && item.event.merchant.lng) {
                                    d.lng = item.event.merchant.lng;
                                }
                            }
                            if (!d.lat) {
                                if (item.event && item.event.merchant && item.event.merchant.lat) {
                                    d.lat = item.event.merchant.lat;
                                }
                            }
                            if (!d.address) {
                                if (item.event && item.event.merchant && item.event.merchant.addr) {
                                    d.address = item.event.merchant.addr;
                                }
                            }

                            d.phone = item.event && item.event.phone ? item.event.phone : '';
                            d.linkman = item.event && item.event.linkman ? item.event.linkman : '';
                            if (item.coupons && item.coupons.length > 0) {
                                var arr = [];
                                for (var c = 0; c < item.coupons.length; c++) {
                                    arr.push(item.coupons[c].id);
                                }
                                d.couponIds = arr;
                            } else {
                                d.couponIds = [];
                            }
                            submitData.push(d);
                        }
                    }
                }

                if (merchantData['virtual'] && merchantData['virtual'].length > 0) {
                    for (var i = 0; i < merchantData['virtual'].length; i++) {
                        var item = merchantData['virtual'][i];
                        let storeCode = null;
                        if (item && item.event && item.event.merchant && item.event.merchant.code) {
                            storeCode = item.event.merchant.code;
                        }
                        //联系方式
                        var linkman = null;
                        var phone = null;
                        var address = null;
                        if (this.address) {
                            address = this.address.backAddress();
                        }
                        if (!address) {
                            Toast.show('请添加联系人信息', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                            return;
                        } else {
                            phone = address.phone;
                            linkman = address.linkman;
                        }

                        if (item) {
                            let d = {};
                            d.id = item.id;
                            d.num = item.num;
                            d.phone = phone;
                            d.linkman = linkman;
                            d.storeCode = storeCode;
                            if (item.coupons && item.coupons.length > 0) {
                                var arr = [];
                                for (var c = 0; c < item.coupons.length; c++) {
                                    arr.push(item.coupons[c].id);
                                }
                                d.couponIds = arr;
                            } else {
                                d.couponIds = [];
                            }
                            submitData.push(d);
                        }
                    }
                }

                if (merchantData['deposit'] && merchantData['deposit'].length > 0) {
                    //联系方式
                    var linkman = null;
                    var phone = null;
                    var address = null;
                    if (this.address) {
                        address = this.address.backAddress();
                    }
                    if (!address) {
                        Toast.show('请添加联系人信息', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                        return;
                    } else {
                        phone = address.phone;
                        linkman = address.linkman;
                    }

                    for (var i = 0; i < merchantData['deposit'].length; i++) {
                        var item = merchantData['deposit'][i];
                        let storeCode = null;
                        if (item && item.event && item.event.merchant && item.event.merchant.code) {
                            storeCode = item.event.merchant.code;
                        }
                        if (item) {
                            let d = {};
                            d.id = item.id;
                            d.num = item.num;
                            d.phone = phone;
                            d.linkman = linkman;
                            d.storeCode = storeCode;
                            if (item.coupons && item.coupons.length > 0) {
                                var arr = [];
                                for (var c = 0; c < item.coupons.length; c++) {
                                    arr.push(item.coupons[c].id);
                                }
                                d.couponIds = arr;
                            } else {
                                d.couponIds = [];
                            }
                            submitData.push(d);
                        }
                    }
                }
            }

        }

        var logisticsNum = merchantData['logistics'] && merchantData['logistics'].length ? merchantData['logistics'].length : 0;
        if (noLgistics == 0) {
            if (submitData.length > 0) {
                this.orderPayEnd = false;
                var params = {};
                params.carts = JSON.stringify(submitData);
                //预充值抵扣
                params.deductBalance = 0;
                if (this.state.bSelectDeduction) {
                    let balance = this.balanceTotal;
                    if (balance > 0) {
                        params.deductBalance = 1;
                        params.password = pin ? api.encryPt(pin) : null;
                    }
                }
                let total = this.getTotalPrice();

                //优惠券选择参数
                let vipCouponCodes = [];
                if (this.state.storeCouponSelectMap) {
                    for (let storeCode in this.state.storeCouponSelectMap) {
                        let item = {storeCode:storeCode};
                        if (this.state.storeCouponSelectMap[storeCode].currentUseVipCouponCodes) {
                            item.vipCouponCodes = this.state.storeCouponSelectMap[storeCode].currentUseVipCouponCodes;
                        }
                        vipCouponCodes.push(item);
                    }
                }
                params.vipCouponCodesPram = JSON.stringify(vipCouponCodes);
                if (this.thirdPay) {
                    this.thirdPay.setPrice(total);
                    this.thirdPay.paySubmit('shopping', params);
                } else {
                    Toast.show('支付通道暂不能使用！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            } else {
                Toast.show('订单数据有错，请退出当前页后重试！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        } else if (noLgistics < logisticsNum) {
            if (this.tipNotice) {
                this.tipNotice.show("支付提醒",
                    "有" + noLgistics + "个商品无法配送，因为所选收货地址不在商家设定配送区域内。" +
                    "您可以另外选择收货地址或忽略不配送商品继续结算。",
                    "重选收货地址",
                    "忽略并支付",
                    () => {
                        this.tipNotice.close();
                        if (submitData.length > 0) {
                            this.orderPayEnd = false;
                            var params = {};
                            params.carts = JSON.stringify(submitData);
                            //预充值抵扣
                            params.deductBalance = 0;
                            if (this.state.bSelectDeduction) {
                                let balance = this.balanceTotal;
                                if (balance > 0) {
                                    params.deductBalance = 1;
                                    params.password = pin ? api.encryPt(pin) : null;
                                }
                            }
                            let total = this.getTotalPrice();
                            //优惠券选择参数
                            let vipCouponCodes = [];
                            if (this.state.storeCouponSelectMap) {
                                for (let storeCode in this.state.storeCouponSelectMap) {
                                    let item = {storeCode:storeCode};
                                    if (this.state.storeCouponSelectMap[storeCode].currentUseVipCouponCodes) {
                                        item.vipCouponCodes = this.state.storeCouponSelectMap[storeCode].currentUseVipCouponCodes;
                                    }
                                    vipCouponCodes.push(item);
                                }
                            }
                            params.vipCouponCodesPram = JSON.stringify(vipCouponCodes);
                            if (this.thirdPay) {
                                this.thirdPay.setPrice(total - this.noTotalPrice);
                                this.thirdPay.paySubmit('shopping', params);
                            } else {
                                Toast.show('支付通道暂不能使用！', {
                                    duration: Toast.durations.SHORT,
                                    position: Toast.positions.BOTTOM
                                });
                            }
                        } else {
                            Toast.show('订单数据有错，请退出当前页后重试！', {
                                duration: Toast.durations.SHORT,
                                position: Toast.positions.BOTTOM
                            });
                        }
                    },
                    () => {
                        this.tipNotice.close();
                        if (this.address) {
                            this.address.selectAdrr();
                        }
                    });
            }

        } else {
            if (this.tipNotice) {
                this.tipNotice.show("支付提醒",
                    "有" + noLgistics + "个商品无法配送，因为所选收货地址不在商家设定配送区域内。" +
                    "您可以另外选择收货地址后继续结算。",
                    "关闭",
                    '重选收货地址',
                    () => {
                        this.tipNotice.close();
                        if (this.address) {
                            this.address.selectAdrr();
                        }
                    },
                    () => {
                        this.tipNotice.close();
                    }
                );
            }
        }
    }


    getPrice = (data) => {
        var seSku = null;
        var price = 0;
        //读取选中sku
        if (data.event && data.event.onshelf && data.event.onshelf.onshelfSkus) {
            var skus = data.event.onshelf.onshelfSkus;
            for (var i = 0; i < skus.length; i++) {
                if (skus[i].properties && data.skuProperties && skus[i].properties == data.skuProperties) {
                    seSku = skus[i];
                    break;
                }
            }
        }
        price = seSku && seSku.price ? seSku.price * data.num : 0;
        var zekou = 0;
        if (data.coupons && data.coupons.length > 0) {
            for (var i = 0; i < data.coupons.length; i++) {
                var item = data.coupons[i]
                var num = 1;
                if (item.operation && item.operation == "add") {
                    num = 1;
                } else if (item.operation && item.operation == "add_and_multiply") {
                    num = data.num;
                }
                zekou = zekou + item.value * num;
            }
        }
        price = price - zekou;
        return price;
    }

    showPswErrPopup = () => {
        if (this.passwordErrorPopup) {
            this.passwordErrorPopup.showPopup();
        }
    }

    submitError = (status, resultCode, message, data) => {
        this.setState({status: 'content'});
        Toast.show('提交订单失败，' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    submitOrderSuccess = () => {
        this.setState({payMent: true});
    }

    payItem = () => {
        return (
            <View style={[styles.line, styles.middle, {
                borderRadius: 12,
                backgroundColor: "#ffffff",
                height: Display.w1(48),
                marginTop: Display.w1(16),
                marginLeft: Display.w1(16),
                marginRight: Display.w1(12),
                paddingLeft: Display.w1(12),
                paddingRight: Display.w1(16)
            }]}>
                <ThirdPartyPayItem ref={(ref) => {
                    this.thirdPay = ref;
                }} routeName={"ShoppingCartSubmit"} showIcon={false}
                                   width={Display.w1(319)}
                                   successCallback={this.checkOrderSuccess}
                                   errorCallback={this.checkOrderError}
                                   submitCallback={this.submitOrderSuccess}
                                   setLoadStatus={(status) => {
                                       this.setState({status: status})
                                   }}
                />
            </View>

        )
    }
    payCodeTypeSuccess = (status, resultCode, message, data) => {
        if (data) {
            var slected = this.getType(data);
            this.setState({payCodes: data, selected: slected});
            api.save("payCodes", data);
        }

    }
    payCodeTypeError = (status, resultCode, message, data) => {
        this.setState({status: "content"});
    }
    //获取支付类型
    getType = (pcode) => {
        var selected = null;
        if (pcode) {
            if (pcode.WEIXIN_APP2) {
                selected = "WEIXIN_APP2";
            } else if (pcode.WEIXIN_APP) {
                selected = "WEIXIN_APP";
            } else if (pcode.ALIPAY_H5) {
                selected = "ALIPAY_H5";
            } else if (pcode.ALIPAY_NATIVE) {
                selected = "ALIPAY_NATIVE";
            }
        }
        return selected;
    }

    normalMerchantView = () => {
        return (
            <View style={[styles.line, styles.middle, {height: Display.w1(30)}]}>
                <Image source={require('../img/merchant/mHomeIcon.png')}
                       style={{width: Display.w1(16), height: Display.w1(16)}}></Image>
                <TextView numberOfLines={1} style={[styles.fontDeepMid16, {
                    width: Display.w1(325),
                    marginLeft: Display.w1(4),
                    fontSize: 12
                }]}>商家名称</TextView>
            </View>
        )
    }

    merchantItem = (data) => {
        if (!data) {
            return this.normalMerchantView()
        }

        let d = null
        if (data['logistics'] && data['logistics'].length > 0) {
            d = data['logistics'][0];
        } else if (data['service'] && data['service'].length > 0) {
            d = data['service'][0];
        } else if (data['virtual'] && data['virtual'].length > 0) {
            d = data['virtual'][0];
        } else if (data['deposit'] && data['deposit'].length > 0) {
            d = data['deposit'][0];
        } else if (data['fresh'] && data['fresh'].length > 0) {
            d = data['fresh'][0];
        } else {
            return this.normalMerchantView()
        }
        var name = '商家名称';
        var merchantCode = '';
        var merchantBg = '';
        if (d && d.event && d.event.merchant && d.event.merchant.name) {
            name = d.event.merchant.name;
            merchantCode = d.event.merchant.code;
            merchantBg = d.event.merchant.bgUrls && d.event.merchant.bgUrls.length > 0 ? api.toSource(d.event.merchant.bgUrls[0]) : '';
        }

        return (
            <TouchableOpacity onPress={() => {
                this.openView('GuideRealEstate', {code: merchantCode});
            }} style={[styles.line, styles.middle, {height: Display.w1(30)}]}>
                <ImageCache source={merchantBg} borderRadius={3} width={Display.w1(16)}
                            height={Display.w1(16)}></ImageCache>
                <View style={[styles.line, styles.middle, {width: Display.w1(280)}]}>
                    <TextView numberOfLines={1} style={[styles.fontDeepMid12, {
                        maxWidth: Display.w1(260),
                        marginRight: Display.w1(4),
                        marginLeft: Display.w1(8)
                    }]}>{name}</TextView>
                    <ArrowRight width={Display.w1(6)} height={Display.w1(11)} stroke={'#37424D'}/>
                </View>
            </TouchableOpacity>
        )
    }

    couponCallback = (coupons, storeCode) => {
        if (coupons) {
            if (api.d.user) {
                let couponCalculationData = [];
                for (var key in this.couponCalculationMap) {
                    let carts = this.couponCalculationMap[key].carts;
                    let newCarts = [];
                    //移除无法配送的购物车
                    for (let i = 0; i < carts.length; i++) {
                        let cartId = carts[i].cartId;
                        if (!this.noLogisticsIdMap[cartId]) {
                            newCarts.push(carts[i]);
                        }
                    }

                    if (newCarts.length) {
                        let item = {};
                        item.storeCode = key;
                        item.carts = newCarts;
                        let couponCodes = [];
                        if (storeCode == key && coupons) {
                            couponCodes = coupons;
                        }else if (this.state.storeCouponSelectMap && this.state.storeCouponSelectMap[key] && this.state.storeCouponSelectMap[key].currentUseVipCouponCodes) {
                            couponCodes = this.state.storeCouponSelectMap[key].currentUseVipCouponCodes;
                        }
                        item.couponCodes = couponCodes;
                        couponCalculationData.push(item)
                    }
                }

                //获取会员卡优惠劵金额
                let couponParams = {};
                couponParams.userCode = api.d.user.code;
                couponParams.operate = 1;
                couponParams.param = util.jsonStringify(couponCalculationData);
                if (this.address) {
                    let address = this.address.backAddress();
                    if (address && address.provinceCode) {
                        couponParams.provinceCode = address.provinceCode;
                    }
                }
                memberApi.shoppingCartCouponCalculation(couponParams, this.getCouponCalculationSuccess, this.getCouponCalculationError);
            }
        }
    }

    openSelectCoupon = (storeCode) => {
        if (storeCode && this.state.storeCouponSelectMap && this.state.storeCouponSelectMap[storeCode]) {
            let provinceCode = null;
            if (this.address) {
                let address = this.address.backAddress();
                if (address && address.provinceCode) {
                    provinceCode = address.provinceCode;
                }
            }
            DeviceEventEmitter.emit('NavView', {
                func: 'navigate',
                name: 'ShoppingCartCouponSelect',
                options: {
                    storeCode:storeCode,
                    couponCalculationMap:this.couponCalculationMap,
                    noLogisticsIdMap:this.noLogisticsIdMap,
                    storeCouponSelectMap:this.state.storeCouponSelectMap,
                    couponSelectOnPress: this.couponCallback,
                    provinceCode: provinceCode,
                }
            });
        }
    }

    getEventData = (data) => {
        var params = {};
        var seSku = null;
        //读取选中sku
        if (data.event && data.event.onshelf && data.event.onshelf.onshelfSkus) {
            var skus = data.event.onshelf.onshelfSkus;
            for (var i = 0; i < skus.length; i++) {
                if (skus[i].properties && data.skuProperties && skus[i].properties == data.skuProperties) {
                    seSku = skus[i];
                    break;
                }
            }
        }
        var num = data.num;
        var skuproperty = seSku && seSku.name ? seSku.name : '';
        var price = seSku && seSku.price ? util.fen2yuan(seSku.price) : '0';
        var imageUrl = seSku && seSku.url ? api.toSource(seSku.url) : '';

        var title = ""
        if (data.event && data.event.title) {
            title = data.event.title;
        }

        //取默认图
        try {
            if (data.event && data.event && data.event.fileJson && !imageUrl) {
                var fileUrls = JSON.parse(data.event.fileJson).illustration;
                if (fileUrls[0] && util.isImage(fileUrls[0])) {
                    imageUrl = api.toSource(fileUrls[0]);
                }
            }
        } catch (e) {

        }

        params = {title: title, num: num, skuproperty: skuproperty, price: price, imageUrl: imageUrl};

        if (data.lgisticsResult) {
            params.lgisticsResult = data.lgisticsResult;
        }
        return params;

    }

    productList = (data) => {
        if (!data) {
            return null;
        }
        var num = 0;
        var skuproperty = '';
        var price = 0;
        var imageUrl = '';
        var title = ''
        var imageUrlsView = [];
        var nums = 0;
        var lgisticsResult = null;
        if (data.length == 1) {
            num = data[0].num;
            skuproperty = data[0].skuproperty;
            price = data[0].price;
            imageUrl = data[0].imageUrl;
            title = data[0].title;
            lgisticsResult = data[0].lgisticsResult;
        } else {
            for (var i = 0; i < data.length; i++) {
                let index = i;
                if (i < 4) {
                    imageUrlsView.push(
                        <View key={'imag' + index} style={{marginRight: Display.w1(15)}}>
                            <ImageCache source={data[index].imageUrl} borderRadius={3} width={Display.w1(60)}
                                        height={Display.w1(60)}></ImageCache>
                            {
                                data[index].lgisticsResult && !data[index].lgisticsResult.logistic ?
                                    <View style={[styles.absolute, styles.centerView, {
                                        backgroundColor: "#ffffffa0",
                                        borderRadius: 3,
                                        width: Display.w1(60),
                                        height: Display.w1(60)
                                    }]}>
                                        <TextView style={[styles.fontWhiteMin12]}>无法配送</TextView>
                                    </View> : null
                            }
                        </View>);
                }
                nums += data[i].num;
            }
        }

        return (
            <View>
                {
                    data.length == 1 ?
                        <View style={[styles.line, styles.middle]}>
                            <View>
                                <ImageCache source={imageUrl} borderRadius={3} width={Display.w1(60)}
                                            height={Display.w1(60)}></ImageCache>
                                {
                                    lgisticsResult && !lgisticsResult.logistic ?
                                        <View style={[styles.absolute, styles.centerView, {
                                            backgroundColor: "#ffffffa0",
                                            borderRadius: 3,
                                            width: Display.w1(60),
                                            height: Display.w1(60)
                                        }]}>
                                            <TextView style={[styles.fontWhiteMin12]}>无法配送</TextView>
                                        </View> : null
                                }
                            </View>
                            <View style={{marginLeft: Display.w1(10), height: Display.w1(60)}}>
                                <TextView numberOfLines={1}
                                          style={[styles.fontDeepMid14, {width: Display.w1(260)}]}>{title}</TextView>
                                <View style={{flex: 1}}></View>
                                <TextView numberOfLines={1} style={[styles.fontNomal10,{maxWidth: Display.w1(250)}]}>{skuproperty}</TextView>
                                <View style={{flex: 1}}></View>
                                <View style={[styles.line, styles.middle]}>
                                    <View style={[styles.line, {maxWidth: Display.w1(220)}]}>
                                        <View style={[styles.line]}>
                                            <View>
                                                <View style={{flex: 1}}></View>
                                                <TextView style={[styles.fontOrange12, {
                                                    marginRight: 2,
                                                    marginBottom: 3
                                                }]}>¥</TextView>
                                            </View>
                                            <TextView style={[styles.fontOrangeTitle16]}>{price}</TextView>
                                        </View>
                                    </View>
                                    <TextView
                                        style={[styles.absolute, styles.fontNomal10, {right: Display.w1(6)}]}>x{num}</TextView>
                                </View>
                            </View>
                        </View> :
                        <View style={[styles.line]}>
                            {imageUrlsView}
                            <View style={[styles.absolute, styles.line, styles.middle, {right: 0, bottom: 0}]}>
                                <TextView style={[styles.fontDeep10, {fontSize: 10}]}>共{nums}件</TextView>
                                <Image source={require('../img/huanxinIM/IMGroupChatSet.png')} style={{
                                    width: Display.w1(16),
                                    height: Display.w1(16),
                                    tintColor: global_mainColor.mainColor
                                }}></Image>
                            </View>
                        </View>
                }
            </View>
        )
    }

    goodsInfoView = (data) => {
        const boxStyles = {
            // marginTop: Display.w1(12),
            // marginBottom: Display.w1(12)
        }
        const goodTypeStyles = {
            marginBottom: Display.w1(12),
            marginTop: Display.w1(12)
        }
        let virtualView = null
        if (data['virtual'] && data['virtual'].length > 0) {
            var virtualData = [];
            for (var i = 0; i < data['virtual'].length; i++) {
                var item = data['virtual'][i];
                virtualData.push(this.getEventData(item));
            }
            virtualView =
                <TouchableOpacity onPress={() => {
                    if (this.productPopup) {
                        this.productPopup.show();
                        this.productPopup.initData(virtualData);
                    }
                }
                } style={boxStyles}>
                    <TextView style={[styles.fontBlueMin12, goodTypeStyles]}>虚拟商品</TextView>
                    <View>
                        {this.productList(virtualData)}
                    </View>
                </TouchableOpacity>
        }
        var depositView = null;
        if (data['deposit'] && data['deposit'].length > 0) {
            var depositData = [];
            for (var i = 0; i < data['deposit'].length; i++) {
                var item = data['deposit'][i];
                depositData.push(this.getEventData(item));
            }
            depositView =
                <TouchableOpacity onPress={() => {
                    if (this.productPopup) {
                        this.productPopup.show();
                        this.productPopup.initData(depositData);
                    }
                }
                } style={boxStyles}>
                    <TextView style={[styles.fontBlueMin12, goodTypeStyles]}>定金商品</TextView>
                    <View>
                        {this.productList(depositData)}
                    </View>
                </TouchableOpacity>
        }
        var logisticsView = null;
        if (data['logistics'] && data['logistics'].length > 0) {
            var logisticsData = [];
            var logisticsNo = [];

            for (var i = 0; i < data['logistics'].length; i++) {
                var item = data['logistics'][i];
                logisticsData.push(this.getEventData(item));
                if (data['logistics'][i].lgisticsResult && !data['logistics'][i].lgisticsResult.logistic) {
                    logisticsNo.push(this.getEventData(item));
                }
            }
            logisticsView =
                <TouchableOpacity onPress={() => {
                    if (this.productPopup) {
                        this.productPopup.show();
                        this.productPopup.initData(logisticsData);
                    }
                }
                } style={boxStyles}>
                    <TextView style={[styles.fontBlueMin12, goodTypeStyles]}>物流商品</TextView>
                    <View>
                        {this.productList(logisticsData)}
                    </View>
                    {
                        logisticsNo.length > 0 && logisticsData.length > 1 ?
                            <View style={{marginTop: 6}}>
                                <TextView style={[styles.fontRedMin12]}>有{logisticsNo.length}个商品无法配送至收货地址所在区域</TextView>
                                <View>
                                    {this.productList(logisticsNo)}
                                </View>
                            </View> : null
                    }
                </TouchableOpacity>
        }
        var serviceView = null
        var addrNum = 0
        var addr = data['serviceArr']
        for (var a in addr) {
            addrNum++
        }
        if (data['service'] && data['service'].length > 0) {
            var serviceData = [];
            for (var i = 0; i < data['service'].length; i++) {
                var item = data['service'][i];
                serviceData.push(this.getEventData(item));
            }
            serviceView =
                <TouchableOpacity onPress={() => {
                    if (this.productPopup) {
                        this.productPopup.show();
                        this.productPopup.initData(serviceData);
                    }
                }
                } style={boxStyles}>
                    <TextView style={[styles.fontBlueMin12, goodTypeStyles]}>到店商品</TextView>
                    <View>
                        {this.productList(serviceData)}
                    </View>
                    <TouchableOpacity onPress={() => {
                        this.openView("ShoppingCartSubmitAddress", {data: data['service']});
                    }} style={[styles.line, styles.middle, {height: Display.w1(40)}]}>
                        <TextView style={[styles.fontDeepMid14]}>到店商品地址</TextView>
                        <View style={{flex: 1}}></View>
                        {
                            addrNum > 1 ?
                                <TextView
                                    style={[styles.fontDeep14, {marginRight: Display.w1(8)}]}>{addrNum}个不同到店地址</TextView> :
                                <TextView style={[styles.fontDeep12, {
                                    marginRight: Display.w1(8),
                                    color: '#808080'
                                }]}>查看</TextView>
                        }
                        <ArrowRight strokeWidth={2} stroke={"#c7c7c7"}/>
                    </TouchableOpacity>
                </TouchableOpacity>
        }
        return {
            virtualView: virtualView, depositView: depositView, logisticsView: logisticsView, serviceView: serviceView
        }
    }

    getMerchantItem = (data) => {
        if (!data) {
            return null;
        }
        let merchantView = this.merchantItem(data)

        //优惠券相关
        let couponPrice = 0;
        let storeCouponData = null;
        let storeCode = null;
        let orderData = null
        if (data['logistics'] && data['logistics'].length > 0) {
            orderData = data['logistics'][0];
        } else if (data['service'] && data['service'].length > 0) {
            orderData = data['service'][0];
        } else if (data['virtual'] && data['virtual'].length > 0) {
            orderData = data['virtual'][0];
        } else if (data['deposit'] && data['deposit'].length > 0) {
            orderData = data['deposit'][0];
        } else if (data['fresh'] && data['fresh'].length > 0) {
            orderData = data['fresh'][0];
        }
        if (orderData.event && orderData.event.merchant && orderData.event.merchant.code) {
            storeCode = orderData.event.merchant.code;
        }
        if (storeCode && this.state.storeCouponSelectMap && this.state.storeCouponSelectMap[storeCode]) {
            storeCouponData = this.state.storeCouponSelectMap[storeCode];
            couponPrice = storeCouponData.couponPrice;
        }

        let original = data['original'] ? data['original'] : 0
        let discount = data['discount'] ? data['discount'] : 0
        let final = data['final'] ? data['final'] : 0
        let logisticsPrice = 0
        if (data['logistics'] && data['logistics'].logisticsPrice != undefined && data['logistics'].logisticsPrice != null) {
            logisticsPrice = data['logistics'].logisticsPrice;
            final += logisticsPrice;
        }

        final -= couponPrice;

        let damagePriceTotal = 0
        if (data['deposit']) {
            for (var i = 0; i < data['deposit'].length; i++) {
                var depositData = data['deposit'][i];
                if (depositData && depositData.event && depositData.event.product && depositData.event.product.skus) {
                    var skus = depositData.event.product.skus;
                    var skuDamagePrice = 0;
                    for (var j = 0; j < skus.length; j++) {
                        if(skus[j].properties && depositData.skuProperties && skus[j].properties == depositData.skuProperties){
                            if (skus[j] && skus[j].damagePrice) {
                                skuDamagePrice += skus[j].damagePrice;
                                break;
                            }
                        }
                    }
                    damagePriceTotal += skuDamagePrice * depositData.num;
                }
            }
        }
        const {virtualView, depositView, logisticsView, serviceView} = this.goodsInfoView(data)

        return (
            <View style={{marginTop: Display.w1(12)}}>
                <View style={{
                    backgroundColor: "#ffffff",
                    borderRadius: 12,
                    marginLeft: Display.w1(15),
                    marginRight: Display.w1(15),
                    paddingTop: Display.w1(12),
                    paddingRight: Display.w1(12),
                    paddingLeft: Display.w1(12),
                    marginBottom: Display.w1(15)
                }}>
                    {merchantView}
                    {virtualView}
                    {depositView}
                    {
                        damagePriceTotal ?
                            <View style={[styles.line, styles.middle, {height: Display.w1(34)}]}>
                                <View style={{flex: 1}}>
                                    <TextView style={[styles.fontNomal12]}>此商品包含违约金，如需退款，将被扣除违约金：</TextView>
                                </View>
                                <TextView
                                    style={[styles.fontNomal12]}>¥{util.fen2yuan(damagePriceTotal, true)}</TextView>
                            </View>
                            : null
                    }
                    {logisticsView}
                    {serviceView}

                    <View style={[styles.line, styles.middle, {height: Display.w1(34)}]}>
                        <View style={{flex: 1}}>
                            <TextView style={[styles.fontNomal12]}>商品原价</TextView>
                        </View>
                        <TextView style={[styles.fontNomal12]}>¥{util.fen2yuan(original)}</TextView>
                    </View>
                    <View style={[styles.line, styles.middle, {height: Display.w1(34)}]}>
                        <View style={{flex: 1}}>
                            <TextView style={[styles.fontNomal12]}>分享优惠</TextView>
                        </View>
                        {
                            data['discount'] ?
                                <TextView style={[styles.fontNomal12]}>¥-{util.fen2yuan(discount)}</TextView>
                                : <TextView style={[styles.fontNomal12]}>暂无任何优惠</TextView>
                        }
                    </View>
                    <View style={[styles.line, styles.middle, {height: Display.w1(34)}]}>
                        <View style={{flex: 1}}>
                            <TextView style={[styles.fontNomal12]}>物流运费</TextView>
                        </View>
                        <TextView style={[styles.fontNomal12]}>¥{util.fen2yuan(logisticsPrice)}</TextView>
                    </View>
                    {
                        storeCouponData && storeCouponData.isVipStore && storeCouponData.userIsCurrentStoreVip ?
                            <TouchableOpacity style={[styles.line, styles.middle, {height: Display.w1(34)}]}
                                              onPress={press.onPress(this.openSelectCoupon, storeCode)}>
                                <Image
                                    style={{width: Display.w1(18), height: Display.w1(18)}}
                                    source={require("../product/img/marketing.png")}
                                ></Image>
                                <TextView style={{
                                    marginLeft: Display.w1(4),
                                    fontSize: util.displayFontSizeLock(12),
                                    color: '#37424D'
                                }}>使用券</TextView>
                                <View style={{flex: 1}}></View>
                                <View>
                                    {
                                        storeCouponData.couponList && storeCouponData.couponList.length ?
                                            <View>
                                                {
                                                    storeCouponData.couponPrice ?
                                                        <TextView style={{
                                                            fontSize: util.displayFontSizeLock(12),
                                                            color: '#FF3B30'
                                                        }}>-¥{util.fen2yuan(storeCouponData.couponPrice)}</TextView> :
                                                        <Image style={{
                                                            width: Display.w1(88),
                                                            height: Display.w1(18),
                                                            resizeMode: 'contain'
                                                        }} source={require("../product/img/allow_coupon.png")}/>
                                                }
                                            </View>
                                            :
                                            <TextView style={styles.fontNomal12}>{'暂无优惠券可用'}</TextView>
                                    }
                                </View>
                                <ArrowRight strokeWidth={2} stroke={"#c7c7c7"}/>
                            </TouchableOpacity>
                            : null
                    }
                    <View style={[styles.line, styles.middle, {height: Display.w1(48)}]}>
                        <View style={{flex: 1}}>
                            <TextView style={[styles.fontDeep14]}>商家商品小计</TextView>
                        </View>
                        <TextView style={{fontSize: 14, color: "#FF6F00"}}>¥{util.fen2yuan(final)}</TextView>
                    </View>
                </View>
            </View>
        )
    }

    renderContentView = () => {
        var payView = this.payItem();

        var addressView = null;
        var customerInfoView = null;
        if (this.logistics) {
            addressView =
                <View style={{marginTop: Display.w1(12)}}>
                    <LogisticsSelectAddress addressCallBack={this.addressCallBack} ref={(ref) => {
                        this.address = ref;
                    }}/>
                </View>
        } else if (this.bCustomerInfo) {
            //填写联系人信息
            customerInfoView = <View style={{marginTop: Display.w1(16)}}>
                <LogisticsSelectAddress tips={'请添加联系人'} addressCallBack={this.addressCallBack} ref={(ref) => {
                    this.address = ref;
                }}/>
            </View>
        }
        var merchantViews = [];
        if (this.state.merchantData) {
            for (var i = 0; i < this.state.merchantData.length; i++) {
                let index = i;
                merchantViews.push(
                    <View key={'merchant' + index}>
                        {this.getMerchantItem(this.state.merchantData[i])}
                    </View>
                );
            }
        }

        var totalPrice = this.totalPrice ? util.fen2yuan(this.totalPrice) : 0;
        if (this.totalPrice && this.totalDiscount) {
            totalPrice = this.totalPrice ? util.fen2yuan(this.totalPrice + this.totalDiscount) : 0;
        }
        var totalDiscount = this.totalDiscount ? util.fen2yuan(this.totalDiscount) : 0;
        var totalLogistics = 0;
        if (this.state.merchantData && this.state.merchantData.totalLogistics != undefined && this.state.merchantData.totalLogistics != null) {
            totalLogistics = util.fen2yuan(this.state.merchantData.totalLogistics);
        }

        let marginBottom = Display.w1(48) + 0.5;
        if (this.getHaveVipStore()) {
            marginBottom += Display.w1(40)
        }
        return (
            <ScrollView style={{backgroundColor: "#f4f4f4", marginBottom: marginBottom}}>
                {addressView}
                {customerInfoView}
                {payView}
                <View>
                    {merchantViews}
                </View>
                <View style={{
                    backgroundColor: "#ffffff",
                    borderRadius: 12,
                    marginLeft: Display.w1(15),
                    marginRight: Display.w1(15),
                    padding: Display.w1(12),
                    marginBottom: Display.w1(15)
                }}>
                    <View style={[styles.line, styles.middle, {height: Display.w1(34)}]}>
                        <View style={{flex: 1}}>
                            <TextView style={{fontSize: 14, color: "#323232"}}>总商品原价</TextView>
                        </View>
                        <TextView style={{fontSize: 14, color: "#FF6F00"}}>¥{totalPrice}</TextView>
                    </View>
                    <View style={[styles.line, styles.middle, {height: Display.w1(34)}]}>
                        <View style={{flex: 1}}>
                            <TextView style={{fontSize: 14, color: "#323232"}}>总分享优惠</TextView>
                        </View>
                        <TextView style={{fontSize: 14, color: "#a0a0a0"}}>¥-{totalDiscount}</TextView>
                    </View>
                    <View style={[styles.line, styles.middle, {height: Display.w1(34)}]}>
                        <View style={{flex: 1}}>
                            <TextView style={{fontSize: 14, color: "#323232"}}>总物流运费</TextView>
                        </View>
                        <TextView style={{fontSize: 14, color: "#a0a0a0",}}>¥{totalLogistics}</TextView>
                    </View>
                </View>

            </ScrollView>
        );
    }

    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        if (this.state.topHeight == 0) {
            this.setState({topHeight: y + height});
        }
    }

    renderDeductionView = () => {
        let selectView = null;
        let deductionView = null;
        if (this.getHaveVipStore()) {
            if (this.balanceTotal == 0) {
                selectView =
                    <View
                        style={[styles.center, {height: '100%', paddingLeft: Display.w1(16), paddingRight: Display.w1(8)}]}>
                        <View style={[styles.center, {
                            height: Display.w1(16),
                            width: Display.w1(16),
                            backgroundColor: '#F6F6F6',
                            borderWidth: 1,
                            borderColor: '#EEEEEE',
                            borderRadius: Display.w1(8),
                        }]}/>
                    </View>
                deductionView =
                    <TouchableOpacity onPress={this.openDeductionDetail}
                                      style={[styles.line, styles.middle, {height: '100%'}]}>
                        <TextView style={{fontSize: util.displayFontSizeLock(12), color: "#D8D8D8"}}>无可用预充值抵扣</TextView>
                    </TouchableOpacity>
            }else {
                selectView = <TouchableOpacity onPress={this.btnSelectDeduction} style={[styles.center, {
                    height: '100%',
                    paddingLeft: Display.w1(16),
                    paddingRight: Display.w1(8)
                }]}>
                    {
                        this.state.bSelectDeduction ?
                            <Image style={{height: Display.w1(16), width: Display.w1(16)}}
                                   source={require('../member/img/icon_checkbox.png')}/>
                            :
                            <Image style={{width: Display.w1(16), height: Display.w1(16)}}
                                   source={require('../member/img/icon_checkbox_e.png')}/>
                    }
                </TouchableOpacity>

                if (this.state.bSelectDeduction) {
                    let balance = this.balanceTotal;
                    deductionView = <TouchableOpacity onPress={this.openDeductionDetail}
                                                      style={[styles.line, styles.middle, {height: '100%'}]}>
                        <Image style={{height: Display.w1(16), width: Display.w1(16)}}
                               source={require('../member/img/icon_prepaid.png')}/>
                        <TextView style={{
                            fontSize: util.displayFontSizeLock(12),
                            color: global_mainColor.mainColor,
                            marginLeft: Display.w1(8),
                            marginRight: Display.w1(4)
                        }}>抵用{util.fen2yuan(balance, true)}元</TextView>
                        <Image style={{height: Display.w1(11), width: Display.w1(11)}}
                               source={require('../member/img/icon_forward.png')}/>
                    </TouchableOpacity>
                } else {
                    deductionView = <TouchableOpacity onPress={this.openDeductionDetail}
                                                      style={[styles.line, styles.middle, {height: '100%'}]}>
                        <Image style={{height: Display.w1(16), width: Display.w1(16)}}
                               source={require('../member/img/icon_prepaid.png')}/>
                        <TextView style={{
                            fontSize: util.displayFontSizeLock(12),
                            color: global_mainColor.mainColor,
                            marginLeft: Display.w1(8)
                        }}>{'可用预充值抵扣'}</TextView>
                    </TouchableOpacity>
                }
            }
        } else {
            return null;
        }

        return (
            <View style={[styles.line, styles.middle, {
                width: constant.WINDOW.width,
                height: Display.w1(40),
                paddingRight: Display.w1(16)
            }]}>
                {selectView}
                <TextView style={{fontSize: util.displayFontSizeLock(12), color: "#37424D"}}>使用会员卡预充值抵扣</TextView>
                <View style={{flex: 1}}/>
                {deductionView}
            </View>
        );
    }

    render() {
        let total = this.getTotalPrice() - this.noTotalPrice;

        let iphoneXBottom = util.iphoneBottomHeight();
        return (
            <View style={[styles.container, {backgroundColor: "#f4f4f4", marginBottom: iphoneXBottom}]}>
                <TitleBar leftView={this.getBackView()} dividerHeight={0} titleView="订单支付"/>
                <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
                <View style={[styles.absolute, {backgroundColor: '#ffffff', bottom: 0}]}>
                    {
                        this.renderDeductionView()
                    }
                    <View style={{height: 0.5, backgroundColor: '#EEEEEE'}}/>
                    <View style={[styles.line, styles.middle, {
                        width: constant.WINDOW.width,
                        height: Display.w1(48),
                        paddingHorizontal: Display.w1(16)
                    }]}>
                        <TextView style={{fontSize: util.displayFontSizeLock(14), color: "#323232"}}>需支付</TextView>
                        <TextView style={[styles.fontBlueMin16, {marginLeft: Display.w1(4)}]}>¥{util.fen2yuan(total)}</TextView>
                        {/*<TextView style={[styles.fontDeep12]}>共{this.numOfCount}件</TextView>*/}
                        <View style={{flex: 1}}/>
                        <TouchableOpacity onPress={this.submitMemo} style={[styles.middle, styles.center, {
                            backgroundColor: global_mainColor.mainColor,
                            marginRight: Display.w1(16),
                            borderRadius: Display.w1(18),
                            height: Display.w1(36),
                            width: Display.w1(96)
                        }]}>
                            <TextView style={[styles.fontWhite16]}>{this.state.payMent ? "继续支付" : "立即支付"}</TextView>
                        </TouchableOpacity>
                    </View>
                </View>
                {/*sku选择*/}
                <View style={[styles.absolute, {width: constant.WINDOW.width, bottom: 0}]}>
                    <ProductsListPopup
                        ref={(ref) => {
                            this.productPopup = ref;
                        }}
                    />
                </View>
                <PopupTips ref={(ref) => {
                    this.tipNotice = ref
                }}></PopupTips>
                <View style={[styles.absolute, {width: constant.WINDOW.width}]}>
                    <PayPasswordPopup
                        ref={(ref) => {
                            this.passwordPopup = ref;
                        }}
                        onPressSetState={(state) => {
                            this.setState({status: state})
                        }}
                        onPressCheckPinSuccess={this.submit}
                        onPressPswErr={this.showPswErrPopup}
                        payType={'使用预充值余额支付'}
                        scenesRouteName={'ProductDetail'}
                    />
                </View>
                <View style={[styles.absolute, {width: constant.WINDOW.width}]}>
                    <PayPasswordErrorPopup
                        ref={(ref) => {
                            this.passwordErrorPopup = ref;
                        }}
                        onPressAngain={() => {
                            this.showPswErrPopup();
                            this.passwordPopup.touchOnPress();
                        }}
                        onPressReset={() => {
                            this.showPswErrPopup();
                            this.openView("MineResetPayPassword");
                        }}
                    />
                </View>
            </View>
        );
    }
}

export default ShoppingCartSubmit;