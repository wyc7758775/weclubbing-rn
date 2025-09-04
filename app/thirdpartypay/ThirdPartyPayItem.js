/**
 *
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { View, TouchableOpacity, Image, DeviceEventEmitter } from "react-native";

import api from '../core/api';
import TextView from '../component/TextView';
import styles from "../core/styles";
import Display from "../core/Display";
import AnimatedBottomView from "../component/AnimatedBottomView";
import ArrowRight from "../component/ArrowRight";
import ThirdPartyPopus from "./ThridPartyPopus";
import PopupWindow from "../component/PopupWindow";
import constant from "../core/constant";
import BankCardSourceConfig from "../wallet/BankCardSourceConfig";
import Toast from "react-native-root-toast";
import * as WeChat from "react-native-wechat-lib";
import ThirdPayPopup from "./ThirdPayPopup";
import util from "../core/util";
import IndustryConstant from "../industry/IndustryConstant";
import Orientation
    from "react-native-orientation";
import UnionPayModules from "./UnionPayModules";
import checkinApi from "../merchantCheckin/services/checkinApi";
import memberApi from "../member/services/memberApi";
import { goodsBatchPay } from './apis'
import WrapComponent from "../component/wrap-component/WrapComponent";
import imApi
    from "../message/service";
/**
 * 三方支付组件，ly
 */
class ThirdPartyPayItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            thirdPay: [],
            cardPay: [],
            selectType: '',
            selectPay: '',
            showPay: false,
            showBankPay: false,
            totalPrice: '',
        }

        this.orderNum = null;
        this.orderType = null;
        this.orderPayEnd = false;

    }

    static defaultProps = {
        data: null,
        showIcon: true,
        showText: true,
        iconWidth: Display.w1(22),
        iconHeight: Display.w1(22),
        text: '支付方式',
        successCallback: null,
        errorCallback: null,
        submitCallback: null,
        setLoadStatus: null,
        bankCardCallback: null,
        routeName: ' ',
        describeTitle: '',
        payTotal: null,
        width: Display.w1(345),
        height: Display.w1(40),
        stepOfflineOnce: 0,
        stepOnlineOnce: 1,
        iconView: null,
        textView: null,
        textTypeView: null,
        redEnvelopeload: null,
    };

    props: {
        data: any,
        showIcon: PropTypes.bool,
        showText: PropTypes.bool,
        iconWidth: PropTypes.number,
        iconHeight: PropTypes.number,
        text: PropTypes.string,
        successCallback: PropTypes.func,
        errorCallback: PropTypes.func,
        setLoadStatus: PropTypes.func,
        routeName: PropTypes.func,
        submitCallback: PropTypes.func,
        describeTitle: PropTypes.string,
        payTotal: PropTypes.string,
        bankCardCallback: PropTypes.func,
        width: PropTypes.number,
        height: PropTypes.number,
        stepOfflineOnce: PropTypes.number,
        stepOnlineOnce: PropTypes.number,
        iconView: any,
        textView: any,
        iconTypeView: any,
        textTypeView: any,
        redEnvelopeload: PropTypes.func,
    };

    componentDidMount() {
        this.listener = DeviceEventEmitter.addListener("rechargeReload", this.load)
        this.load();
    }

    componentWillUnmount() {
        if (this.interval) {
            clearInterval(this.interval);
        }
        this.listener && this.listener.remove();
    }
    //第三方支付成功
    payCodeTypeSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({ thirdPay: data });
            this.getDefautType('third', data);
            if (data['BANK'] && api.d.user) {
                //获取可用银行卡
                api.bankerCard_list(this.bankerCardListSuccess, this.bankerCardListError);
            }
        }
    }
    payCodeTypeError = (status, resultCode, message, data) => {
    }

    //获取银行卡成功
    bankerCardListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({ cardPay: data });
            if (data.length > 0) {
                this.getDefautType('card', data);
            }
        }
    }

    bankerCardListError = (status, resultCode, message, data) => {
    }

    load = (e) => {
        //获取可用第三方
        api.settlement_pre_codes(this.payCodeTypeSuccess, this.payCodeTypeError);
    }

    //选择支付方式
    selectPay = (type, data) => {
        if (type && data) {
            this.state.selectType = type;
            this.state.selectPay = data;
            this.setState({ selectType: type, selectPay: data });
            if (this.animateView) {
                this.animateView.destory();
            }
        }
    }

    //默认选择一个支付方式
    getDefautType = (type, data) => {
        var selectPay = '';
        if (type == 'third') {
            if (data) {
                if (data.WEIXIN_APP2) {
                    selectPay = 'WEIXIN_APP2';
                } else if (data.WEIXIN_APP3) {
                    selectPay = 'WEIXIN_APP3';
                } else if (data.WEIXIN_APP) {
                    selectPay = 'WEIXIN_APP';
                } else if (data.ALIPAY_H5) {
                    selectPay = 'ALIPAY_H5';
                } else if (data.ALIPAY_NATIVE) {
                    selectPay = 'ALIPAY_NATIVE';
                }
            }
            this.selectPay(type, selectPay);
        } else if (type == 'card') {
            //没有第三方支付才选银行卡
            if (!this.state.selectPay && data.length > 0) {
                this.selectPay(type, data[0]);
            }
        } else if (data.UNIONPAY_APP) {
            if (!this.state.selectPay && data.length > 0) {
                this.selectPay(type, null);
            }
        }
    }

    setPrice = (price) => {
        console.log('真正的要花的钱：', price)
        this.setState({ totalPrice: price });
    }
    //提交支付,传类型和参数
    paySubmit = (type, params) => {
        if (this.state.selectType && this.state.selectPay) {
            if (type && params) {
                var params = params;
                if (type == 'shopping') {
                    this.shopping = "shopping";
                }
                if (this.state.selectType == 'third') {
                    if (this.state.selectPay == "WEIXIN_APP2") {
                        if (this.props.setLoadStatus) {
                            this.props.setLoadStatus('loading');
                        }
                        params.frpCode = "WEIXIN_APP2";
                        if (type == 'product') {
                            api.customer_oder_unipay_third_pay_params(params, this.submitWechat2Success, this.submitPayError);
                        } else if (type === 'batchProduct') {
                            console.log('批量支付参数：', params)
                            goodsBatchPay(params, this.submitWechat2Success, this.submitPayError)
                        } else if (type == 'shopping') {
                            //测试服用,只开一个通道,
                            if (constant.PAY_OFF == "test") {
                                params.frpCode = "ORIGINAL";
                            }
                            api.cart_submit_carts_pay(params, this.submitWechat2Success, this.submitPayError);
                        } else if (type == 'checkIn') {
                            checkinApi.merchantCheckIn_unipay(params, this.submitWechat2Success, this.submitPayError);
                        } else if (type == 'checkInClerk365') {
                            checkinApi.personClerkMerchantUnipay(params, this.submitWechat2Success, this.submitPayError);
                        } else if (type == 'renew') {
                            checkinApi.merchantRenew_unipay(params, this.submitWechat2Success, this.submitPayError);
                        } else if (type == 'upgrade') {
                            checkinApi.merchantUpgrade_unipay(params, this.submitWechat2Success, this.submitPayError);
                        } else if (type == 'service') {
                            checkinApi.merchantServices_unipay(params, this.submitWechat2Success, this.submitPayError);
                        } else if (type == 'merchantStep') {
                            checkinApi.merchantStep_unipay(params, this.submitWechat2Success, this.submitPayError);
                        } else if (type == 'userPay') {
                            checkinApi.userPayFee(params, this.submitWechat2Success, this.submitPayError);
                        } else if (type == 'merchantTypeBuy') {
                            checkinApi.merchantTypeBuyUnipay(params, this.submitWechat2Success, this.submitPayError);
                        } else if (type == 'gift') {
                            api.live_gift(params, this.submitWechat2Success, this.submitPayError);
                        } else if (type == "agentLevel") {
                            api.agent_level_pay_unipay(params, this.submitWechat2Success, this.submitPayError);
                        }else if (type == "memberRecharge") {
                            memberApi.memberBalanceRecharge(params, this.submitWechat2Success, this.submitPayError);
                        }else if (type == "redEnvelope") {
                            imApi.group_pay(params, this.submitWechat2Success, this.submitPayError);
                        }
                    } else if (this.state.selectPay == "WEIXIN_APP3") {
                        if (this.props.setLoadStatus) {
                            this.props.setLoadStatus('loading');
                        }
                        if (this.props.redEnvelopeload) {
                            this.props.redEnvelopeload('loading');
                        }
                        params.frpCode = "WEIXIN_APP3";
                        if (type == 'product') {
                            api.customer_oder_unipay_third_pay_params(params, this.submitWechat3Success, this.submitPayError);
                        } else if (type === 'batchProduct') {
                            console.log('批量支付参数：', params)
                            goodsBatchPay(params, this.submitWechat3Success, this.submitPayError)
                        } else if (type == 'shopping') {
                            api.cart_submit_carts_pay(params, this.submitWechat3Success, this.submitPayError);
                        } else if (type == 'checkIn') {
                            checkinApi.merchantCheckIn_unipay(params, this.submitWechat3Success, this.submitPayError);
                        } else if (type == 'checkInClerk365') {
                            checkinApi.personClerkMerchantUnipay(params, this.submitWechat3Success, this.submitPayError);
                        } else if (type == 'renew') {
                            checkinApi.merchantRenew_unipay(params, this.submitWechat3Success, this.submitPayError);
                        } else if (type == 'upgrade') {
                            checkinApi.merchantUpgrade_unipay(params, this.submitWechat3Success, this.submitPayError);
                        } else if (type == 'service') {
                            checkinApi.merchantServices_unipay(params, this.submitWechat3Success, this.submitPayError);
                        } else if (type == 'merchantStep') {
                            checkinApi.merchantStep_unipay(params, this.submitWechat3Success, this.submitPayError);
                        } else if (type == 'userPay') {
                            checkinApi.userPayFee(params, this.submitWechat3Success, this.submitPayError);
                        } else if (type == 'merchantTypeBuy') {
                            checkinApi.merchantTypeBuyUnipay(params, this.submitWechat3Success, this.submitPayError);
                        } else if (type == 'gift') {
                            api.live_gift(params, this.submitWechat3Success, this.submitPayError);
                        } else if (type == "agentLevel") {
                            api.agent_level_pay_unipay(params, this.submitWechat3Success, this.submitPayError);
                        }else if (type == "memberRecharge") {
                            memberApi.memberBalanceRecharge(params, this.submitWechat3Success, this.submitPayError);
                        }else if (type == "redEnvelope") {
                            imApi.group_pay(params, this.submitWechat3Success, this.submitPayError);
                        }
                    } else if (this.state.selectPay == "WEIXIN_APP") {
                        if (this.props.setLoadStatus) {
                            this.props.setLoadStatus('loading');
                        }
                        params.frpCode = "WEIXIN_APP";
                        if (type == 'product') {
                            api.customer_oder_unipay_third_pay_params(params, this.submitWechatSuccess, this.submitPayError);
                        } else if (type === 'batchProduct') {
                            console.log('批量支付参数：', params)
                            goodsBatchPay(params, this.submitWechatSuccess, this.submitPayError)
                        } else if (type == 'shopping') {
                            api.cart_submit_carts_pay(params, this.submitWechatSuccess, this.submitPayError);
                        } else if (type == 'checkIn') {
                            checkinApi.merchantCheckIn_unipay(params, this.submitWechatSuccess, this.submitPayError);
                        } else if (type == 'checkInClerk365') {
                            checkinApi.personClerkMerchantUnipay(params, this.submitWechatSuccess, this.submitPayError);
                        } else if (type == 'renew') {
                            checkinApi.merchantRenew_unipay(params, this.submitWechatSuccess, this.submitPayError);
                        } else if (type == 'upgrade') {
                            checkinApi.merchantUpgrade_unipay(params, this.submitWechatSuccess, this.submitPayError);
                        } else if (type == 'service') {
                            checkinApi.merchantServices_unipay(params, this.submitWechatSuccess, this.submitPayError);
                        } else if (type == 'merchantStep') {
                            checkinApi.merchantStep_unipay(params, this.submitWechatSuccess, this.submitPayError);
                        } else if (type == 'userPay') {
                            checkinApi.userPayFee(params, this.submitWechatSuccess, this.submitPayError);
                        } else if (type == 'merchantTypeBuy') {
                            checkinApi.merchantTypeBuyUnipay(params, this.submitWechatSuccess, this.submitPayError);
                        } else if (type == 'gift') {
                            api.live_gift(params, this.submitWechatSuccess, this.submitPayError);
                        } else if (type == "agentLevel") {
                            api.agent_level_pay_unipay(params, this.submitWechatSuccess, this.submitPayError);
                        }else if (type == "memberRecharge") {
                            memberApi.memberBalanceRecharge(params, this.submitWechatSuccess, this.submitPayError);
                        }else if (type == "redEnvelope") {
                            imApi.group_pay(params, this.submitWechatSuccess, this.submitPayError);
                        }
                    }
                    else if (this.state.selectPay == "ALIPAY_H5") {
                        if (this.props.setLoadStatus) {
                            this.props.setLoadStatus('loading');
                        }
                        params.frpCode = "ALIPAY_H5";
                        if (type == 'product') {
                            api.customer_oder_unipay_third_pay_params(params, this.submitAlipaySuccess, this.submitPayError);
                        } else if (type === 'batchProduct') {
                            console.log('批量支付参数：', params)
                            goodsBatchPay(params, this.submitAlipaySuccess, this.submitPayError)
                        } else if (type == 'shopping') {
                            api.cart_submit_carts_pay(params, this.submitAlipaySuccess, this.submitPayError);
                        } else if (type == 'checkIn') {
                            checkinApi.merchantCheckIn_unipay(params, this.submitAlipaySuccess, this.submitPayError);
                        } else if (type == 'checkInClerk365') {
                            checkinApi.personClerkMerchantUnipay(params, this.submitAlipaySuccess, this.submitPayError);
                        } else if (type == 'renew') {
                            checkinApi.merchantRenew_unipay(params, this.submitAlipaySuccess, this.submitPayError);
                        } else if (type == 'upgrade') {
                            checkinApi.merchantUpgrade_unipay(params, this.submitAlipaySuccess, this.submitPayError);
                        } else if (type == 'service') {
                            checkinApi.merchantServices_unipay(params, this.submitAlipaySuccess, this.submitPayError);
                        } else if (type == 'merchantStep') {
                            checkinApi.merchantStep_unipay(params, this.submitAlipaySuccess, this.submitPayError);
                        } else if (type == 'userPay') {
                            checkinApi.userPayFee(params, this.submitAlipaySuccess, this.submitPayError);
                        } else if (type == 'merchantTypeBuy') {
                            checkinApi.merchantTypeBuyUnipay(params, this.submitAlipaySuccess, this.submitPayError);
                        } else if (type == 'gift') {
                            api.live_gift(params, this.submitAlipaySuccess, this.submitPayError);
                        } else if (type == "agentLevel") {
                            api.agent_level_pay_unipay(params, this.submitAlipaySuccess, this.submitPayError);
                        }else if (type == "memberRecharge") {
                            memberApi.memberBalanceRecharge(params, this.submitAlipaySuccess, this.submitPayError);
                        }else if (type == "redEnvelope") {
                            imApi.group_pay(params, this.submitAlipaySuccess, this.submitPayError);
                        }
                    } else if (this.state.selectPay == "ALIPAY_NATIVE") {
                        if (this.props.setLoadStatus) {
                            this.props.setLoadStatus('loading');
                        }
                        params.frpCode = "ALIPAY_NATIVE";
                        if (type == 'product') {
                            api.customer_oder_unipay_third_pay_params(params, this.submitAlipay2Success, this.submitPayError);
                        } else if (type === 'batchProduct') {
                            console.log('批量支付参数：', params)
                            goodsBatchPay(params, this.submitAlipay2Success, this.submitPayError)
                        } else if (type == 'shopping') {
                            api.cart_submit_carts_pay(params, this.submitAlipay2Success, this.submitPayError);
                        } else if (type == 'checkIn') {
                            checkinApi.merchantCheckIn_unipay(params, this.submitAlipay2Success, this.submitPayError);
                        } else if (type == 'checkInClerk365') {
                            checkinApi.personClerkMerchantUnipay(params, this.submitAlipay2Success, this.submitPayError);
                        } else if (type == 'renew') {
                            checkinApi.merchantRenew_unipay(params, this.submitAlipay2Success, this.submitPayError);
                        } else if (type == 'upgrade') {
                            checkinApi.merchantUpgrade_unipay(params, this.submitAlipay2Success, this.submitPayError);
                        } else if (type == 'service') {
                            checkinApi.merchantServices_unipay(params, this.submitAlipay2Success, this.submitPayError);
                        } else if (type == 'merchantStep') {
                            checkinApi.merchantStep_unipay(params, this.submitAlipay2Success, this.submitPayError);
                        } else if (type == 'userPay') {
                            checkinApi.userPayFee(params, this.submitAlipay2Success, this.submitPayError);
                        } else if (type == 'merchantTypeBuy') {
                            checkinApi.merchantTypeBuyUnipay(params, this.submitAlipay2Success, this.submitPayError);
                        } else if (type == 'gift') {
                            api.live_gift(params, this.submitAlipay2Success, this.submitPayError);
                        } else if (type == "agentLevel") {
                            api.agent_level_pay_unipay(params, this.submitAlipay2Success, this.submitPayError);
                        }else if (type == "memberRecharge") {
                            memberApi.memberBalanceRecharge(params, this.submitAlipay2Success, this.submitPayError);
                        }else if (type == "redEnvelope") {
                            imApi.group_pay(params, this.submitAlipay2Success, this.submitPayError);
                        }
                    } else {
                        Toast.show("未检测到任何支付通道，请稍后再试!", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    }
                } else if (this.state.selectType == 'card') {
                    params.frpCode = "BANK";
                    if (this.props.setLoadStatus) {
                        this.props.setLoadStatus('loading');
                    }

                    if (type == 'product') {
                        api.customer_oder_unipay_third_pay_params(params, this.submitCardSuccess, this.submitPayError);
                    } else if (type === 'batchProduct') {
                        console.log('批量支付参数：', params)
                        goodsBatchPay(params, this.submitCardSuccess, this.submitPayError)
                    } else if (type == 'shopping') {
                        api.cart_submit_carts_pay(params, this.submitCardSuccess, this.submitPayError);
                    } else if (type == 'checkIn') {
                        checkinApi.merchantCheckIn_unipay(params, this.submitCardSuccess, this.submitPayError);
                    } else if (type == 'checkInClerk365') {
                        checkinApi.personClerkMerchantUnipay(params, this.submitCardSuccess, this.submitPayError);
                    } else if (type == 'renew') {
                        checkinApi.merchantRenew_unipay(params, this.submitCardSuccess, this.submitPayError);
                    } else if (type == 'upgrade') {
                        checkinApi.merchantUpgrade_unipay(params, this.submitCardSuccess, this.submitPayError);
                    } else if (type == 'service') {
                        checkinApi.merchantServices_unipay(params, this.submitCardSuccess, this.submitPayError);
                    } else if (type == 'merchantStep') {
                        checkinApi.merchantStep_unipay(params, this.submitCardSuccess, this.submitPayError);
                    } else if (type == 'userPay') {
                        checkinApi.userPayFee(params, this.submitCardSuccess, this.submitPayError);
                    } else if (type == 'merchantTypeBuy') {
                        checkinApi.merchantTypeBuyUnipay(params, this.submitCardSuccess, this.submitPayError);
                    } else if (type == 'gift') {
                        api.live_gift(params, this.submitCardSuccess, this.submitPayError);
                    } else if (type == "agentLevel") {
                        api.agent_level_pay_unipay(params, this.submitCardSuccess, this.submitPayError);
                    }else if (type == "memberRecharge") {
                        memberApi.memberBalanceRecharge(params, this.submitCardSuccess, this.submitPayError);
                    }else if (type == "redEnvelope") {
                        imApi.group_pay(params, this.submitCardSuccess, this.submitPayError);
                    }
                } else if (this.state.selectType == 'unionPay') {
                    params.frpCode = "UNIONPAY_APP";
                    if (this.props.setLoadStatus) {
                        this.props.setLoadStatus('loading');
                    }
                    if (type == 'product') {
                        api.customer_oder_unipay_third_pay_params(params, this.submitUnionPaySuccess, this.submitPayError);
                    } else if (type === 'batchProduct') {
                        console.log('批量支付参数：', params)
                        goodsBatchPay(params, this.submitUnionPaySuccess, this.submitPayError)
                    } else if (type == 'shopping') {
                        api.cart_submit_carts_pay(params, this.submitUnionPaySuccess, this.submitPayError);
                    } else if (type == 'checkIn') {
                        checkinApi.merchantCheckIn_unipay(params, this.submitUnionPaySuccess, this.submitPayError);
                    } else if (type == 'checkInClerk365') {
                        checkinApi.personClerkMerchantUnipay(params, this.submitUnionPaySuccess, this.submitPayError);
                    } else if (type == 'renew') {
                        checkinApi.merchantRenew_unipay(params, this.submitUnionPaySuccess, this.submitPayError);
                    } else if (type == 'upgrade') {
                        checkinApi.merchantUpgrade_unipay(params, this.submitUnionPaySuccess, this.submitPayError);
                    } else if (type == 'service') {
                        checkinApi.merchantServices_unipay(params, this.submitUnionPaySuccess, this.submitPayError);
                    } else if (type == 'merchantStep') {
                        checkinApi.merchantStep_unipay(params, this.submitUnionPaySuccess, this.submitPayError);
                    } else if (type == 'userPay') {
                        checkinApi.userPayFee(params, this.submitWechat2Success, this.submitPayError);
                    } else if (type == 'merchantTypeBuy') {
                        checkinApi.merchantTypeBuyUnipay(params, this.submitWechat2Success, this.submitPayError);
                    } else if (type == 'gift') {
                        api.live_gift(params, this.submitUnionPaySuccess, this.submitPayError);
                    } else if (type == "agentLevel") {
                        api.agent_level_pay_unipay(params, this.submitUnionPaySuccess, this.submitPayError);
                    }else if (type == "memberRecharge") {
                        memberApi.memberBalanceRecharge(params, this.submitUnionPaySuccess, this.submitPayError);
                    }else if (type == "redEnvelope") {
                        imApi.group_pay(params, this.submitUnionPaySuccess, this.submitPayError);
                    }
                }
            }
        } else {
            this.setState({ showPay: true });
        }
    }


    checkOrderSuccess = (status, resultCode, message, data) => {

        console.log(JSON.stringify(data))
        if (data && !this.orderPayEnd) {
            if (this.shopping && this.shopping == "shopping") {
                DeviceEventEmitter.emit("shoppingCartSubmit");
            }
            //多订单类型；
            if (this.orderType && this.orderType == 'pay_package') {
                if (data.status == 2) {
                    Toast.show('支付成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    this.orderPayEnd = true;
                    if (this.interval) {
                        clearInterval(this.interval);
                    }
                    if (this.props.successCallback) {
                        this.props.successCallback(status, resultCode, message, data);
                    }
                    if (this.props.setLoadStatus) {
                        this.props.setLoadStatus('content');
                    }
                } else if (data.status == 3) {
                    Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    this.orderPayEnd = true;
                    if (this.interval) {
                        clearInterval(this.interval);
                    }
                    if (this.props.errorCallback) {
                        this.props.errorCallback(status, resultCode, message, data);
                    }
                    if (this.props.setLoadStatus) {
                        this.props.setLoadStatus('content');
                    }
                }
            }

            //单订单类型；
            if (this.orderType && this.orderType == 'user_settlement') {
                if (data.status == 4) {
                    Toast.show('支付成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    this.orderPayEnd = true;
                    if (this.interval) {
                        clearInterval(this.interval);
                    }
                    if (this.props.successCallback) {
                        this.props.successCallback(status, resultCode, message, data);
                    }
                    if (this.props.redEnvelopeload) {
                        this.props.redEnvelopeload('content');
                    }
                    if (this.props.setLoadStatus) {
                        this.props.setLoadStatus('content');
                    }

                } else if (data.status == 5) {
                    Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    this.orderPayEnd = true;
                    if (this.interval) {
                        clearInterval(this.interval);
                    }
                    if (this.props.errorCallback) {
                        this.props.errorCallback(status, resultCode, message, data);
                    }
                    if (this.props.setLoadStatus) {
                        this.props.setLoadStatus('content');
                    }
                }
            }
        }
    }
    checkOrderError = (status, resultCode, message, data) => {
        if (this.props.redEnvelopeload) {
            this.props.redEnvelopeload('content');
        }
    }
    checkOrder = () => {
        if (this.orderNum) {
            //判断是否是自己的当前页
            var scenes = api.d.scenes;
            if (scenes && scenes.length > 0) {
                if (scenes[scenes.length - 1].route.routeName == this.props.routeName) {
                    if (this.orderType && this.orderType == 'pay_package') {
                        api.biz_user_pay_package_info(this.orderNum, this.checkOrderSuccess, this.checkOrderError);
                    } else if (this.orderType && this.orderType == 'user_settlement') {
                        api.biz_user_settlement_info(this.orderNum, this.checkOrderSuccess, this.checkOrderError);
                    }
                }
            }
        }
    }

    submitUnionPaySuccess = (status, resultCode, message, data) => {
        if (this.props.setLoadStatus) {
            this.props.setLoadStatus('content');
        }
        if (this.props.submitCallback) {
            this.props.submitCallback();
        }
        if (this.shopping && this.shopping == "shopping") {
            DeviceEventEmitter.emit("shoppingCartSubmit");
        }
        if (data) {
            this.orderNum = data.orderNo;
            this.orderType = data.orderType;
            //轮询
            if (this.interval) {
                clearInterval(this.interval);
            }
            this.interval = setInterval(this.checkOrder, 300);
            //如果需要支付
            if (data.needPay) {
                if (data.params && data.params.rc_Result) {
                    //01 测试，00正式
                    UnionPayModules.startPay(data.params.rc_Result, '00');
                }
            }
        }
    }

    submitCardSuccess = (status, resultCode, message, data) => {
        if (this.props.setLoadStatus) {
            this.props.setLoadStatus('content');
        }
        if (this.props.submitCallback) {
            this.props.submitCallback();
        }
        if (this.shopping && this.shopping == "shopping") {
            DeviceEventEmitter.emit("shoppingCartSubmit");
        }
        if (data) {
            this.orderNum = data.orderNo;
            this.orderType = data.orderType;
            if (data.needPay) {
                //请求获取支付验证码
                var params = {};
                params.orderType = this.orderType;
                params.orderCode = this.orderNum;
                var bankData = this.state.selectPay;
                params.payerName = bankData.name;
                params.payerCardNo = bankData.idCard;
                params.payerBankCardNo = bankData.bankCard;
                params.payerMobile = bankData.phone;
                this.params = params;
                api.join_pay_unipay_bank_sms(params, this.getPayMsmSuceess, this.getPayMsmError)
            } else {
                if (this.props.successCallback) {
                    this.props.successCallback(status, resultCode, message, data)
                }
            }
        }

    }

    getPayMsmSuceess = (status, resultCode, message, data) => {
        //弹出输入短信界面，输入短信后再轮询验证ra_Status == 100才是正确的
        if (data && data.params && data.params.ra_Status && data.params.ra_Status == 100) {
            if (this.passwordPopup) {
                this.passwordPopup.setParams(this.params);
                this.passwordPopup.show();
            } else {
                Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            }
        }
    }
    getPayMsmError = (status, resultCode, message, data) => {
        Toast.show("获取支付验证码失败!", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    //输入验证码后轮询订单是否完成
    submitBankSuccess = () => {
        if (this.interval) {
            clearInterval(this.interval);
        }
        this.interval = setInterval(this.checkOrder, 300);
    }
    submitWechat3Success = (status, resultCode, message, data) => {
        api.profile()
        if (this.props.setLoadStatus) {
            this.props.setLoadStatus('content');
        }
        if (this.props.submitCallback) {
            this.props.submitCallback();
        }
        if (this.shopping && this.shopping == "shopping") {
            DeviceEventEmitter.emit("shoppingCartSubmit");
        }
        if (data) {
            this.orderNum = data.orderNo;
            this.orderType = data.orderType;
            //轮询
            if (this.interval) {
                clearInterval(this.interval);
            }
            this.interval = setInterval(this.checkOrder, 300);
            //如果需要支付
            if (data.needPay) {
                if (data.params && data.params.original_id && data.params.rc_Result) {
                    try {
                        var userName = data.params.original_id;
                        var path = "pages/payIndex/payIndex?rc_result=" + data.params.rc_Result;
                        let paramsWechat = { userName: userName, path: path };
                        //sendMiniProgramRequest
                        WeChat.registerApp(IndustryConstant.wxAppId, 'https://www.vicpalm.com/.well-known/apple-app-site-association');
                        WeChat.isWXAppInstalled()
                            .then((installed) => {
                                if (installed) {
                                    WeChat.launchMiniProgram(paramsWechat)
                                        .then((res) => {
                                            if (res && (res.errCode == 0 || res.errCode == "0")) {
                                            } else {
                                                this.wechatError(500, 'wechat.error', 'wechat.error', null);
                                            }
                                        })
                                        .catch((err) => {
                                            this.wechatError(500, 'wechat.error', 'wechat.error', null);
                                        });
                                } else {
                                    if (!Client.checkWechatInstalled) {
                                        Toast.show("请先安装微信!", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                                    }
                                }
                            })
                            .catch((uninstalled) => {
                                if (!Client.checkWechatInstalled) {
                                    Toast.show("请先安装微信!", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                                }
                            });
                    } catch (e) {
                        this.wechatError(500, 'wechat.error', 'wechat.error', null);
                    }
                }
            } else {
                if (this.props.successCallback) {
                    this.props.successCallback(status, resultCode, message, data);
                }
            }
        }else if(resultCode && resultCode == "cart.submitCartsPay_test.success" && constant.PAY_OFF == 'test'){
            //测试服免支付成功
            if (this.props.successCallback) {
                this.props.successCallback(status, resultCode, message, data);
            }
            if (this.props.redEnvelopeload) {
                this.props.redEnvelopeload('content');
            }
        }

    }

    submitWechat2Success = (status, resultCode, message, data) => {
        console.log('获取支付必要参数：', data)
        api.profile()
        if (this.props.setLoadStatus) {
            this.props.setLoadStatus('content');
        }
        if (this.props.submitCallback) {
            this.props.submitCallback();
        }
        if (this.shopping && this.shopping == "shopping") {
            DeviceEventEmitter.emit("shoppingCartSubmit");
        }
        if (data) {
            this.orderNum = data.orderNo;
            this.orderType = data.orderType;
            //轮询
            if (this.interval) {
                clearInterval(this.interval);
            }
            this.interval = setInterval(this.checkOrder, 300);
            //如果需要支付
            if (data.needPay) {
                if (data.params) {
                    try {
                        var userName = data.params.original_id ? data.params.original_id : "gh_7352b476a5c8";
                        var path = "pages/index/index" + "?appId=" + data.params.app_id + "&prepayId=" + data.params.prepay_id;
                        let paramsWechat = { userName: userName, path: path };
                        WeChat.registerApp(IndustryConstant.wxAppId, 'https://www.vicpalm.com/.well-known/apple-app-site-association');
                        WeChat.isWXAppInstalled()
                            .then((installed) => {
                                if (installed) {
                                    WeChat.launchMiniProgram(paramsWechat)
                                        .then((res) => {
                                            if (res && (res.errCode == 0 || res.errCode == "0")) {
                                            } else {
                                                this.wechatError(500, 'wechat.error', 'wechat.error', null);
                                            }
                                        })
                                        .catch((err) => {
                                            this.wechatError(500, 'wechat.error', 'wechat.error', null);
                                        });
                                } else {
                                    if (!Client.checkWechatInstalled) {
                                        Toast.show("请先安装微信!", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                                    }
                                }
                            })
                            .catch((uninstalled) => {
                                if (!Client.checkWechatInstalled) {
                                    Toast.show("请先安装微信!", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                                }
                            });
                    } catch (e) {
                        this.wechatError(500, 'wechat.error', 'wechat.error', null);
                    }
                }
            } else {
                if (this.props.successCallback) {
                    this.props.successCallback(status, resultCode, message, data)
                }
            }

        }

    }
    //调用微信支付
    submitWechatSuccess = (status, resultCode, message, data) => {
        if (this.props.setLoadStatus) {
            this.props.setLoadStatus('content');
        }
        if (this.props.submitCallback) {
            this.props.submitCallback();
        }
        if (this.shopping && this.shopping == "shopping") {
            DeviceEventEmitter.emit("shoppingCartSubmit");
        }
        if (data) {
            this.orderNum = data.orderNo;
            this.orderType = data.orderType;
            //如果需要支付
            if (data.needPay) {
                if (data.params) {
                    try {
                        var pd = {};
                        pd.prepayId = data.params.prepayid;
                        pd.partnerId = data.params.partnerid;
                        pd.package = data.params.package;
                        pd.nonceStr = data.params.noncestr;
                        pd.timeStamp = data.params.timestamp;
                        pd.sign = data.params.sign;
                        WeChat.registerApp(data.params.appid, 'https://www.vicpalm.com/.well-known/apple-app-site-association');
                        WeChat.isWXAppInstalled()
                            .then((installed) => {
                                if (installed) {
                                    WeChat.pay(pd)
                                        .then((res) => {
                                            if (res && (res.errCode == 0 || res.errCode == "0")) {
                                                //轮询
                                                if (this.interval) {
                                                    clearInterval(this.interval);
                                                }
                                                this.interval = setInterval(this.checkOrder, 300);
                                            } else {
                                                this.wechatError(500, 'wechat.error', 'wechat.error', null);
                                            }
                                        })
                                        .catch((err) => {
                                            this.wechatError(500, 'wechat.error', 'wechat.error', null);
                                        });
                                } else {
                                    if (!Client.checkWechatInstalled) {
                                        Toast.show("请先安装微信!", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                                    }
                                }
                            })
                            .catch((uninstalled) => {
                                if (!Client.checkWechatInstalled) {
                                    Toast.show("请先安装微信!", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                                }
                            });
                    } catch (e) {
                        this.wechatError(500, 'wechat.error', 'wechat.error', null);
                    }
                }
            } else {
                if (this.props.successCallback) {
                    this.props.successCallback(status, resultCode, message, data)
                }
            }
        }

    }

    //调用支付宝支付
    submitAlipaySuccess = (status, resultCode, message, data) => {
        if (this.props.setLoadStatus) {
            this.props.setLoadStatus('content');
        }
        if (this.props.submitCallback) {
            this.props.submitCallback();
        }
        if (this.shopping && this.shopping == "shopping") {
            DeviceEventEmitter.emit("shoppingCartSubmit");
        }
        if (data) {
            this.orderNum = data.orderNo;
            this.orderType = data.orderType;
            if (data.needPay) {
                if (this.state.data && data.params && data.params.url) {
                    if (this.videoRef) {
                        this.videoRef.pause();
                    }
                    this.openView("HtmlContent", { content: { title: this.state.data.product.name, html: data.params.url, orderNum: this.orderNum } });
                    //轮询
                    if (this.interval) {
                        clearInterval(this.interval);
                    }
                    this.interval = setInterval(this.checkOrder, 300);
                }
            } else {
                if (this.props.successCallback) {
                    this.props.successCallback(status, resultCode, message, data)
                }
            }
        }
    }

    //调用支付宝支付
    submitAlipay2Success = (status, resultCode, message, data) => {
        if (this.props.setLoadStatus) {
            this.props.setLoadStatus('content');
        }
        if (this.props.submitCallback) {
            this.props.submitCallback();
        }
        if (this.shopping && this.shopping == "shopping") {
            DeviceEventEmitter.emit("shoppingCartSubmit");
        }
        if (data) {
            this.orderNum = data.orderNo;
            this.orderType = data.orderType;
            if (data.needPay) {
                if (this.state.data && data.params && data.params.url) {
                    if (this.videoRef) {
                        this.videoRef.pause();
                    }
                    this.openView("HtmlContent", { content: { title: this.state.data.product.name, url: data.params.url, orderNum: this.orderNum } });
                    //轮询
                    if (this.interval) {
                        clearInterval(this.interval);
                    }
                    this.interval = setInterval(this.checkOrder, 300);
                }
            } else {
                if (this.props.successCallback) {
                    this.props.successCallback(status, resultCode, message, data)
                }
            }
        }
    }

    submitPayError = (status, resultCode, message, data) => {
        if (this.props.setLoadStatus) {
            this.props.setLoadStatus('content');
        }
        Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    render() {
        var imgSource = null;
        var name = '';
        if (this.state.selectType && this.state.selectPay) {
            if (this.state.selectType == "third") {
                if (this.state.selectPay == 'WEIXIN_APP') {
                    name = "微信支付";
                    imgSource = require("../img/mine/wallet/WeChat.png");
                } else if (this.state.selectPay == 'WEIXIN_APP2') {
                    name = "微信支付";
                    imgSource = require("../img/mine/wallet/WeChat.png");
                } else if (this.state.selectPay == 'WEIXIN_APP3') {
                    name = "微信支付";
                    imgSource = require("../img/mine/wallet/WeChat.png");
                } else if (this.state.selectPay == 'ALIPAY_NATIVE') {
                    name = "支付宝支付";
                    imgSource = require("../img/mine/wallet/Alipay.png");
                } else if (this.state.selectPay == 'ALIPAY_H5') {
                    name = "支付宝支付";
                    imgSource = require("../img/mine/wallet/Alipay.png");
                }
            } else if (this.state.selectType == "card") {
                var cardItem = this.state.selectPay;
                name = cardItem.bankCard;
                if (name && name.length > 4) {
                    name = "(" + name.substring(name.length - 4) + ")";
                }
                imgSource = require('../img/mine/wallet/bankCard/icon/default.png');
                if (cardItem.bank) {
                    name = cardItem.bank + name;
                    imgSource = BankCardSourceConfig.getBankIcon(cardItem.bank);
                }
            } else if (this.state.selectType == "unionPay") {
                name = '银联支付';
                imgSource = require('../img/unionpay.png');
            } else if (this.state.selectType == "offline") {
                name = '对公转账';
            }
        }
        return (
            <View style={{ height: this.props.height }}>
                <TouchableOpacity onPress={() => {
                    if (this.props.bankCardCallback) {
                        this.props.bankCardCallback();
                    }
                    this.setState({ showPay: true });
                }} style={[styles.line, styles.middle, { width: this.props.width, height: this.props.height, flex: 1 }]}>
                    {
                        this.props.showIcon && !this.props.iconView ?
                            <Image source={require('../img/mine/wallet/payType.png')} style={{ marginRight: Display.w1(15), width: this.props.iconWidth, height: this.props.iconHeight }}></Image> : null
                    }
                    {
                        this.props.showIcon && this.props.iconView ?
                            this.props.iconView : null
                    }
                    {
                        this.props.showText && !this.props.textView ?
                            <TextView style={{ fontSize: 14, color: "#323232" }}>{this.props.text}</TextView>
                            : null
                    }
                    {
                        this.props.showIcon && this.props.textView ?
                            this.props.textView : null
                    }
                    <View style={{ flex: 1 }}></View>
                    {
                        imgSource ?
                            <Image source={imgSource} style={{ width: Display.w1(16), height: Display.w1(16) }}></Image>
                            : null
                    }
                    <TextView style={[styles.fontNomal14, { marginLeft: Display.w1(10), color: '#37424D' }]}>{name}</TextView>
                    <Image
                        style={{
                            width:Display.w1(12),
                            height:Display.w1(12),
                            tintColor:'#808080'}}
                        source={require("../product/img/icon_forward.png")}
                    ></Image>
                </TouchableOpacity>
                {
                    this.state.showPay ?
                        <PopupWindow onClose={() => {
                            if (this.animateView) {
                                this.animateView.destory();
                            }
                        }} visible={this.state.showPay} mOpacity={1}
                            backgroundColor="#40404030">
                            <View style={[styles.absolute, { width: constant.WINDOW.width, bottom: 0 }]}>
                                <AnimatedBottomView callback={() => { this.setState({ showPay: false }) }} ref={(animateView) => { this.animateView = animateView; }} timeCount={200}>
                                    <ThirdPartyPopus onClose={() => {
                                        if (this.animateView) {
                                            this.animateView.destory();
                                        }
                                    }}
                                        addCard={
                                            () => {
                                                this.setState({ showPay: false });
                                                if (api.d.user) {
                                                    DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "WalletBankCardNew", options: {} });
                                                } else {
                                                    DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "Login", options: {} });
                                                }
                                            }
                                        } selectCallback={this.selectPay} selectType={this.state.selectType} selectPay={this.state.selectPay} thirdPay={this.state.thirdPay} cardPay={this.state.cardPay}></ThirdPartyPopus>
                                </AnimatedBottomView>
                            </View>
                        </PopupWindow> : null
                }
                <ThirdPayPopup
                    ref={(ref) => {
                        this.passwordPopup = ref;
                    }}
                    selectPay={this.state.selectPay}
                    params={this.params}
                    totalPrice={this.state.totalPrice}
                    submitBankSuccess={this.submitBankSuccess}
                    onPressSetState={(state) => { this.props.setLoadStatus(state) }}
                />
            </View>

        );
    }
}
export default WrapComponent(ThirdPartyPayItem);
