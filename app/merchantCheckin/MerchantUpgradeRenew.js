'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, TouchableOpacity, Dimensions, DeviceEventEmitter, StyleSheet, Text, Image} from 'react-native';
import PropTypes from 'prop-types';

import Toast from "react-native-root-toast";
import styles from "../core/styles";
import NavView from '../core/NavView';
import util from '../core/util';
import press from "../core/press";
import api from "../core/api"
import UserView from "../core/UserView";
import Display from "../core/Display";
import MerchantTypePermission from "../core/util/MerchantTypePermission";

import TextView from "../component/TextView";
import MultiView from "../component/multiview/index";
import ScrollView from "../component/scrollview/index";
import ArrowRight from "../component/ArrowRight";
import CheckBoxButton from "../component/CheckBoxButton";
import ModelAlert from "../component/ModelAlert";

import ThirdPartyPayItem from "../thirdpartypay/ThirdPartyPayItem";

import checkinApi from "./services/checkinApi";
import CheckinConstant from "./CheckinConstant";
import IndustryConstant from "../industry/IndustryConstant";
import MerchantServicesListView from "./moduleView/MerchantServicesListView";
import FloatTitleView from "./moduleView/FloatTitleView";
import CheckinRuleDetailView from "./moduleView/CheckinRuleDetailView";
import PayWaySelect from "./moduleView/PayWaySelect";
import MerchantCheckinInfoView from "./moduleView/MerchantCheckinInfoView";
import OptionalServicesView from "./moduleView/OptionalServicesView";
import SwitchConstant from "../switch/constant";
import QuickNavigation from "../switch/QuickNavigation";
import constant from "../core/constant";
import {connect} from "react-redux";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//企业升级续费
class MerchantUpgradeRenew extends NavView {

    constructor(props) {
        super(props);


        this.ticketCode = '';
        var params = this.props.navigation.state.params;
        if (params && params.ticketCode != null && params.ticketCode != undefined){
            this.ticketCode = params.ticketCode;
        }

        //是否默认选择升级的最贵的企业类型
        this.isDefUpgrade = false;
        var params = this.props.navigation.state.params;
        if (params && params.isDefUpgrade != null && params.isDefUpgrade != undefined){
            this.isDefUpgrade = params.isDefUpgrade;
        }

        let { MerchantInfoReducer } = this.props;
        this.state = {
            merchantData:MerchantInfoReducer,
            status:'content',
            loadFeeInfoStatus:'content',
            refresh:false,
            merchantTypeFunctionListMap: {},             //功能列表
            renewFeeData:null,          //续费资费信息
            renewFeeList:[],            //续费列表，用于显示展示可升级/续费的企业类型
            promoterCode:'',
            bHavePromoter:false,
            merchantTypeServicesMap:{},        //key:merchantType, vlaue:增值服务列表,展示在界面的增值服务列表
            havePayServicesList:[],             //已购买增值服务列表
            payStepInfo:api.d.user && api.d.user.stepInfo ? api.d.user.stepInfo : null,                   //分步支付数据，用于检查是否存在未完成的分布支付
            merchantTypeShowOptionalMap:{},     //各类型是否展示了7选3弹窗
        };

        this.promoterId = null;
    }

    componentDidMount() {
        this.info();
    }

    componentWillUnmount() {
    }

    info = async () => {
        if (api.d.user) {
            this.setState({status:'loading'});
            //获取邀请码
            if (this.state.merchantData.promoterId && this.state.merchantData.promoterId != '0') {
                let pPersonalInfo = await api.personalInfoAsync({userId: this.state.merchantData.promoterId})
                if (pPersonalInfo) {
                    const {status, resultCode, message, data, success} = pPersonalInfo;
                    if (success) {
                        if (data) {
                            var bHavePromoter = false;
                            if (data.promoterCode) {
                                bHavePromoter = true;
                                this.setState({promoterCode:data.promoterCode, bHavePromoter:bHavePromoter})
                            }else{
                                this.setState({bHavePromoter:bHavePromoter})
                            }
                        }
                    }else {
                        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    }
                }
            }

            //已购增值服务
            let pPersonalInfo = await checkinApi.merchantHavePayServiceListAsync({merchantCode:api.d.user.merchantCode})
            if (pPersonalInfo) {
                const {status, resultCode, message, data, success} = pPersonalInfo;
                if (success) {
                    if (data && data.length) {
                        this.setState({havePayServicesList:data});
                    }
                }
            }

            //续费费用列表
            let pRenewFeeList = await checkinApi.merchantRenewFeeListAsync({})
            let renewFeeData = null;
            if (pRenewFeeList) {
                const {status, resultCode, message, data, success} = pRenewFeeList;
                if (success) {
                    if (data) {
                        let upgradeFeeData = null;
                        let defSelectMap = {};
                        if (data.length == 0) {
                            this.setState({status:'content'});
                            Toast.show('该企业不支持续费/升级', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                            this.exitView();
                            return;
                        }
                        //默认升级
                        // if (this.isDefUpgrade && data.length) {
                        //     renewFeeData = data[data.length - 1];
                        // }else if (this.state.merchantData && this.state.merchantData.merchantType) {
                            //默认续费
                            for (let i = 0; i < data.length; i++) {
                                let list = [];
                                if (data[i].merchantType == this.state.merchantData.merchantType) {
                                    renewFeeData = data[i];
                                }
                                //默认选中的增值服务
                                if (data[i].defaultSelect) {
                                    let item = data[i].defaultSelect;
                                    item.isSelect = true;
                                    list.push(item);
                                }
                                defSelectMap[data[i].merchantType] = list;
                            }
                        // }
                        if (!renewFeeData && data[0]) {
                            renewFeeData = data[0];
                        }
                        this.setState({renewFeeList: data, merchantTypeServicesMap: defSelectMap}, ()=>{
                            if (renewFeeData) {
                                this.setRenewFeeData(renewFeeData.merchantType);
                            }
                        });
                    }
                }else {
                    Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            }

            // if (renewFeeData) {
            //     let pPayServiceList = await checkinApi.merchantPayServiceListAsync({type: 'merchant', merchantType:renewFeeData.merchantType})
            //     if (pPayServiceList) {
            //         const {status, resultCode, message, data, success} = pPayServiceList;
            //         if (success) {
            //             if (data && data.length) {
            //                 let list = [];
            //                 let map = this.state.merchantTypeServicesMap;
            //                 for (let i = 0; i < data.length; i++) {
            //                     //默认展示已购服务
            //                     for(let j = 0; j < this.state.havePayServicesList.length; j++){
            //                         let item = this.state.havePayServicesList[j];
            //                         if(item.serviceCode && data[i].code && item.serviceCode == data[i].code){
            //                             // 365不默认勾选公域流量
            //                             // if (renewFeeData.merchantType == CheckinConstant.personal365 && data[i].code == 'merchant.public.flow') {
            //                             //     data[i].isSelect = false;
            //                             // }else {
            //                             //     data[i].isSelect = true;
            //                             // }
            //                             list.push(data[i]);
            //                             break;
            //                         }
            //                     }
            //                 }
            //                 map[renewFeeData.merchantType] = list;
            //                 this.setState({merchantTypeServicesMap: map}, ()=>{
            //                     this.setRenewFeeData(renewFeeData.merchantType);
            //                 });
            //                 this.setRenewFeeData(renewFeeData.merchantType);
            //             }
            //         }else {
            //             Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            //         }
            //     }
            // }

            checkinApi.merchantPayStepInfo(null,
                (status, resultCode, message, data) => {
                    if (data) {
                        this.setState({payStepInfo: data});
                    }else {
                        this.setState({payStepInfo: null});
                    }
                }
            );
            this.setState({status:'content'});
        }
    }

    getShowServiceList = (merchantType) => {
        let list = [];
        if (this.state.merchantTypeServicesMap && this.state.merchantTypeServicesMap[merchantType]) {
            list = this.state.merchantTypeServicesMap[merchantType];
        }
        return list;
    }

    loadRenewFeeInfo = (type) => {
        let merchantType = type;
        if (!type && this.state.renewFeeData) {
            merchantType = this.state.renewFeeData.merchantType;
        }
        if (!merchantType) {
            return;
        }

        //续费资费列表
        let params = {
            promoterCode:this.state.promoterCode,
            ticketCode:this.ticketCode,
            merchantType:merchantType,
        };
        if (this.state.merchantTypeServicesMap && this.state.merchantTypeServicesMap[merchantType]) {
            let servicesParams = [];
            let showServiceList = this.getShowServiceList(merchantType);
            for (let i = 0; i < showServiceList.length; i++) {
                if (showServiceList[i].isSelect) {
                    let data = {code:showServiceList[i].code};
                    if (showServiceList[i].ticketCode) {
                        data.ticketCode = showServiceList[i].ticketCode;
                    }
                    servicesParams.push(data);
                }
            }
            if (servicesParams.length) {
                params.services = util.jsonStringify(servicesParams);
            }
        }
        checkinApi.merchantRenewFeeInfo(params, this.RenewFeeInfoSuccess, this.RenewFeeInfoError);
    }

    RenewFeeInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({renewFeeData:data});
            if (data.services && data.merchantType) {
                //没有保存有增值服务列表
                if (!this.state.merchantTypeServicesMap[data.merchantType]) {
                    //默认展示已购服务
                    let list = [];
                    for (let i = 0; i < data.services.length; i++) {
                        let itemService = data.services[i];
                        for(let j = 0; j < this.state.havePayServicesList.length; j++){
                            let item = this.state.havePayServicesList[j];
                            if(item.serviceCode && itemService.code && item.serviceCode == itemService.code){
                                itemService.isSelect = true;
                                list.push(itemService);
                                break;
                            }
                        }
                    }
                    this.state.merchantTypeServicesMap[data.merchantType] = list;
                }
                if (!this.state.merchantTypeShowOptionalMap[data.merchantType]) {
                    this.state.merchantTypeShowOptionalMap[data.merchantType] = true;
                    //有7选3的服务
                    if (this.optionalServiceRef) {
                        this.optionalServiceRef.reset(data);
                    }
                }
            }
        }
        this.setState({status:'content', loadFeeInfoStatus:'content', merchantTypeServicesMap:this.state.merchantTypeServicesMap});
    }

    RenewFeeInfoError = (status, resultCode, message, data) => {
        if (status == '500') {
            this.setState({status:'content', loadFeeInfoStatus:'error'});
        }
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    selectMerchantType = async (index) => {
        if (this.state.renewFeeData && this.state.renewFeeList[index] && this.state.renewFeeData.merchantType !== this.state.renewFeeList[index].merchantType) {
            //更新可购买增值服务列表
            let newMerchantType = this.state.renewFeeList[index].merchantType;
            this.setRenewFeeData(newMerchantType);
        }
    }

    setRenewFeeData = (merchantType) => {
        if (merchantType) {
            this.loadRenewFeeInfo(merchantType);
            if (merchantType) {
                if (!this.state.merchantTypeFunctionListMap[merchantType]) {
                    this.loadFunctionList(merchantType);
                }
            }
        }
    }

    loadFunctionList = (merchantType) => {
        let params = {
            index: 1,
            limit: 200,
            merchantType: merchantType,
        };
        api.biz_resident_function_page_filter(params,
            (status, resultCode, message, data) => {
                if (data && data.list) {
                    let map = this.state.merchantTypeFunctionListMap;
                    map[merchantType] = data.list;
                    this.setState({merchantTypeFunctionListMap: map});
                }
            }
        );
    }

    bizUserMerchantPaySuccess = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        DeviceEventEmitter.emit('pastDuePay');
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        if (this.payWayRef && this.payWayRef.getCurSelectPayWay() == CheckinConstant.stepOnlineMore) {
            this.changeViewAuto('PaymentStepInfo');
        } else if (this.payWayRef && (this.payWayRef.getCurSelectPayWay() == CheckinConstant.stepOfflineOnce || this.payWayRef.getCurSelectPayWay() == CheckinConstant.stepDeposit)) {
            this.changeViewAuto('CorporateAccountInformation');
        } else {
            this.exitView();
        }
    }
    bizUserMerchantPayError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    setPromotionManualCode = (ticketCode) => {
        this.setState({promoterCode:ticketCode}, this.loadRenewFeeInfo);
    }

    setTicketCode = (ticketCode, serviceList) => {
        ticketCode = ticketCode ? ticketCode: "";
        if (this.ticketCode != ticketCode) {
            this.ticketCode = ticketCode;
        }
        // else {
        //     return;
        // }
        let merchantType = "";
        if (this.state.renewFeeData && this.state.renewFeeData.merchantType) {
            merchantType = this.state.renewFeeData.merchantType;
        }
        if (this.state.merchantTypeServicesMap && this.state.merchantTypeServicesMap[merchantType]) {
            this.state.merchantTypeServicesMap[merchantType] = serviceList;
        }
        this.setState({merchantTypeServicesMap:this.state.merchantTypeServicesMap}, this.loadRenewFeeInfo);
    }

    //获取已勾选的增值服务列表
    getSelectServiceList = () => {
        let merchantType = this.state.renewFeeData && this.state.renewFeeData.merchantType;
        let list = [];
        if (merchantType) {
            let showServiceList = this.getShowServiceList(merchantType)
            for (let i = 0; i < showServiceList.length; i++) {
                if (showServiceList[i].isSelect) {
                    list.push(showServiceList[i]);
                }
            }
        }
        return list;
    }

    moreServiceFunc = () => {
        let list = this.getSelectServiceList();
        let listCode = [];
        for (let i = 0; i < list.length; i++) {
            if (list[i].isSelect) {
                listCode.push(list[i].code);
            }
        }
        if (this.state.renewFeeData && this.state.renewFeeData.merchantType) {
            this.openView('MerchantAddServices', {defSelectServicesCode:listCode, type:'renew', addServiceListFunc:this.selectServiceListFunc, merchantType:this.state.renewFeeData.merchantType})
        }
    }

    //增值服务7选3弹框选择回调
    selectOptionalListFunc = (list) => {
        var lodash = require('lodash');

        if (this.state.renewFeeData && this.state.renewFeeData.services && this.state.renewFeeData.merchantType) {
            let merchantType = this.state.renewFeeData.merchantType;
            let showServiceList = this.getShowServiceList(merchantType)
            let map = {};
            for (let i = 0; i < showServiceList.length; i++) {
                let code = showServiceList[i].code;
                map[code] = showServiceList[i];
            }
            let optionalMap = {};
            for (let i = 0; i < list.length; i++) {
                let code = list[i].code;
                optionalMap[code] = list[i];
            }
            let newShowList = [];
            for (let i = 0; i < this.state.renewFeeData.services.length; i++) {
                let code = this.state.renewFeeData.services[i].code;
                if (optionalMap[code]) {
                    let item = lodash.cloneDeep(this.state.renewFeeData.services[i]);
                    item.isSelect = true;
                    newShowList.push(item);
                }else if (map[code]) {
                    newShowList.push(map[code]);
                }
            }

            this.state.merchantTypeServicesMap[merchantType] = newShowList;
            this.setState({merchantTypeServicesMap:this.state.merchantTypeServicesMap}, this.loadRenewFeeInfo);
        }
    }

    selectServiceListFunc = (list) => {
        if (list && list.length) {
            let showServiceList = [];
            for (let i = 0; i < list.length; i++) {
                showServiceList.push(list[i]);
                showServiceList[i].isSelect = true;
            }
            if (this.state.renewFeeData && this.state.renewFeeData.merchantType) {
                let merchantType = this.state.renewFeeData.merchantType;
                this.state.merchantTypeServicesMap[merchantType] = showServiceList;
                this.setState({merchantTypeServicesMap:this.state.merchantTypeServicesMap}, this.loadRenewFeeInfo);
            }

        }else {
            if (this.state.renewFeeData && this.state.renewFeeData.merchantType) {
                let merchantType = this.state.renewFeeData.merchantType;
                let showServiceList = this.getShowServiceList(merchantType);
                for (let i = 0; i < showServiceList.length; i++) {
                    showServiceList[i].isSelect = false;
                }
                this.setState({merchantTypeServicesMap:this.state.merchantTypeServicesMap}, this.loadRenewFeeInfo);
            }
        }
    }

    selectService = (index) => {
        let merchantType = this.state.renewFeeData && this.state.renewFeeData.merchantType;
        if (merchantType) {
            let showServiceList = this.getShowServiceList(merchantType)
            if (showServiceList.length && showServiceList[index]) {
                showServiceList[index].isSelect = !showServiceList[index].isSelect;
                this.setState({merchantTypeServicesMap:this.state.merchantTypeServicesMap}, this.loadRenewFeeInfo);
            }
        }
    }

    openServiceList = () => {
        let url = IndustryConstant.checkinServices;
        if (constant.ISDEBUG) {
            url = IndustryConstant.checkinServicesTest;
        }
        let merchantType = this.state.renewFeeData && this.state.renewFeeData.merchantType;
        if (merchantType) {
            url =  url + '?merchantType=' + merchantType;
        }
        this.openView('CheckinServicesHtmlPage',{content:{title:'全部专享功能', url:url}});
    }

    openServicesDetail = (code) => {
        if (this.serviceDetailRef) {
            this.serviceDetailRef.show(code);
        }
    }

    openRuleDetail = () => {
        if (this.checkinRuleDetailRef) {
            this.checkinRuleDetailRef.show();
        }
    }

    openTicketInputPage = () => {
        let list = this.getSelectServiceList();
        let payType = 'renew';
        if (this.state.renewFeeData && this.state.merchantData && this.state.renewFeeData.merchantType !== this.state.merchantData.merchantType) {
            payType = 'upgrade';
        }
        this.openView('MerchantEnterTicket', {onPress:this.setTicketCode, ticketCode:this.ticketCode, servicesList:list, ticketCodeOp:payType});
    }

    //检查是否有未勾选的赠送增值服务
    checkSelectServices = () => {
        if (this.state.renewFeeData && this.state.renewFeeData.services && this.state.renewFeeData.merchantType) {
            let merchantType = this.state.renewFeeData.merchantType;
            let optionalServicesMap = {};
            for (let i = 0; i < this.state.renewFeeData.services.length; i++) {
                let item = this.state.renewFeeData.services[i];
                //有赠送的服务
                if (item.optional && item.optional.size && item.optional.list) {
                    optionalServicesMap[item.code] = item.optional;
                }
            }
            let selectServicesMap = {};
            let showServiceList = this.getShowServiceList(merchantType);
            for (let i = 0; i < showServiceList.length; i++) {
                if (showServiceList[i].isSelect) {
                    selectServicesMap[showServiceList[i].code] = showServiceList[i];
                }
            }

            let notSelect = false;
            //未勾选大项或未勾选够小项
            for (let code in optionalServicesMap) {
                if (selectServicesMap[code]) {
                    continue;
                }else {
                    let list = optionalServicesMap[code].list;
                    let size = optionalServicesMap[code].size;
                    let selectSize = 0;
                    for (let i = 0; i < list.length; i++) {
                        if (selectServicesMap[list[i].code]) {
                            selectSize++;
                        }
                        if (selectSize == size) {
                            break;
                        }
                    }
                    notSelect = selectSize < size;
                    if (notSelect) {
                        break;
                    }
                }
            }

            if (notSelect) {
                return false;
            }
        }
        return true;
    }

    btnSubmit = () => {
        if (this.state.payStepInfo) {
            if (this.state.payStepInfo.status !== 1) {
                if (this.alertRef) {
                    this.alertRef.show({
                        title: '提示',
                        description: '存在进行中的续费/升级线上缴纳，请先完成缴费再进行续费',
                        onPressSure:()=>{CheckinConstant.stepTypeJumpPage(this.state.payStepInfo)},
                        sureText: '前往查看',
                        sureTextColor: '#37424D',
                        cancelTextColor: '#37424D',
                    });
                }
                return;
            }
        }

        //未勾选赠送服务
        if (!this.checkSelectServices()) {
            if (this.alertRef) {
                this.alertRef.show({
                    description: '您还未勾选完赠送的增值服务，是否进行入驻？',
                    onPressSure: this.dataIssue,
                    onPressCancel: ()=>{
                        if (this.optionalServiceRef) {
                            this.optionalServiceRef.reset(this.state.renewFeeData);
                        }
                    },
                    sureText: '入驻',
                    cancelText:'选择服务',
                });
            }
            return;
        }
        //是否勾选阅读协议
        var bRead = false;
        if (this.checkBoxRef) {
            bRead = this.checkBoxRef.getCurSelectStatus();
        }
        if (!bRead) {
            let protocolString = '';
            if (this.state.renewFeeData && this.state.renewFeeData.protocol) {
                protocolString = '、《购买合同协议》';
            }
            Toast.show('同意《掌创人生工具包服务协议》' + protocolString + '后方可购买', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        this.dataIssue();
    }

    dataIssue = () => {
        var params = {};
        if (!this.state.renewFeeData || !this.state.merchantData) {
            return;
        }
        let payType = 'renew';
        var promoterCode = this.state.promoterCode && this.state.promoterCode.length > 0 ? this.state.promoterCode : null;
        var ticketCode = this.ticketCode && this.ticketCode.length > 0 ? this.ticketCode : null;
        params.type = this.state.renewFeeData.type;
        params.ticketCode = ticketCode;
        params.promoterCode = promoterCode;
        params.merchantType = this.state.renewFeeData.merchantType;
        let servicesList = this.getSelectServiceList();
        let servicesParams = [];
        for (let i = 0; i < servicesList.length; i++) {
            let code = servicesList[i].code;
            let data = {code:code};
            if (servicesList[i].ticketCode) {
                data.ticketCode = servicesList[i].ticketCode;
            }
            servicesParams.push(data);
        }
        if (servicesParams.length) {
            params.services = util.jsonStringify(servicesParams);
        }
        //第三方支付
        if(this.thirdPay){
            if (this.payWayRef && this.payWayRef.getCurSelectPayWay()) {
                if (this.payWayRef.getCurSelectPayWay() == CheckinConstant.stepOnlineMore || this.payWayRef.getCurSelectPayWay() == CheckinConstant.stepDeposit) {
                    this.thirdPay.setPrice(this.state.renewFeeData.stepFee);
                } else {
                    this.thirdPay.setPrice(this.state.renewFeeData.fee);
                }
                params.stepType = this.payWayRef.getCurSelectPayWay();
            }
            this.thirdPay.paySubmit(payType,params);
        }else{
            Toast.show('支付通道暂不能使用！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    //状态栏随着滑动变色
    _onScroll = (event) => {
        //加载更多
        let y = event.nativeEvent.contentOffset.y;
        var color = "#ffffff";
        var trans = "00";
        var num = 0;
        var titleTextColor = 'white'
        if (y < screenW * 2 / 3) {
            if (y < Display.w1(105)) {
                titleTextColor = "white";
            }else {
                titleTextColor = "black";
            }
            num = parseInt(y / (screenW * 2 / 3) * 256);
            if (num > 0) {
                trans = "" + (parseInt(num / 16)).toString(16) + "" + (num % 16).toString(16);
            }
        } else {
            trans = "ff";
            titleTextColor = "black";
        }
        color = color + trans;

        if (this.floatTitleRef) {
            this.floatTitleRef.setState({titleBgColor: color, titleTextColor:titleTextColor});
        }
    }

    getSubmitBtnView = () => {
        let imgString = "";
        if (this.state.renewFeeData && this.state.merchantData) {
            // 续费
            if (this.state.renewFeeData.merchantType == this.state.merchantData.merchantType) {
                imgString = "https://oss.vicpalm.com/static/weclubbing/checkin/img/" + this.state.renewFeeData.merchantType + "/renew.png";
            }else {
                //升级
                imgString = "https://oss.vicpalm.com/static/weclubbing/checkin/img/" + this.state.renewFeeData.merchantType + "/ruzhu.png";
            }
        }
        return (
            <TouchableOpacity style={[styles.centerView, {marginTop:Display.w1(12), marginLeft:Display.w1(16), width:Display.w1(343), height:Display.w1(44)}]}
                              onPress={press.onPress(this.btnSubmit)}
            >
                {
                    imgString ? <Image style={{width:'100%', height:'100%'}} source={api.toSource(imgString)}/> : null
                }
            </TouchableOpacity>
        );
    }

    getCheckinInfoView = () => {
        if (!this.state.merchantData) {
            return null;
        }

        return (
            <MerchantCheckinInfoView merchantData={this.state.merchantData} havePayServicesList={this.state.havePayServicesList}/>
        )
    }

    getPayWayView = () => {
        if (!this.state.renewFeeData) {
            return null;
        }

        {/*支付方式选择*/}
        let payWayView = <PayWaySelect
            ref={(ref)=>{
                if (ref) {
                    this.payWayRef = ref;
                }
            }}
            viewType={'renew'}
            onPressPayWay={()=>{this.setState({status:''});}}
            stepOnlineMore={this.state.renewFeeData.stepOnlineMore}
            stepDeposit={this.state.renewFeeData.stepDeposit}
            stepOnlineOnce={this.state.renewFeeData.stepOnlineOnce}
            stepOfflineOnce={this.state.renewFeeData.stepOfflineOnce}
        />

        let payTextView = <TextView style={{fontSize:14,color:"#37424D", marginLeft:Display.w1(8)}}>{'支付方式'}</TextView>
        let payIconView = <Image source={require('../img/mine/wallet/payType.png')} style={{width:Display.w1(20),height:Display.w1(20)}}></Image>

        let hideThirdPard = false;
        //隐藏支付方式
        if (this.payWayRef && this.payWayRef.getCurSelectPayWay() == 'stepOfflineOnce') {
            hideThirdPard = true;
        }

        let thirdPard = <ThirdPartyPayItem ref={(ref)=>{this.thirdPay = ref;}} routeName={"MerchantUpgradeRenew"} showIcon={true}
                                           successCallback={this.bizUserMerchantPaySuccess}
                                           errorCallback={this.bizUserMerchantPayError} selectTypeFunc={()=>{this.setState({status:this.state.status});}}
                                           setLoadStatus = {(status)=>{this.setState({status:status})}}
                                           width={'100%'} height={Display.w1(40)} iconView={payIconView} textView={payTextView}
        />

        let hidePayWayView = false;
        //隐藏支付方式
        if (this.state.renewFeeData.stepOnlineOnce == 1 && this.state.renewFeeData.stepOfflineOnce == 0 && this.state.renewFeeData.stepOnlineMore == 0 && this.state.renewFeeData.stepDeposit == 0) {
            hidePayWayView = true;
        }

        return (
            <View>
                {
                    hidePayWayView ?
                        <View style={viewStyles.hideStyles}>
                            {payWayView}
                        </View>
                        :
                        payWayView
                }
                {
                    hideThirdPard ?
                        <View style={viewStyles.hideStyles}>
                            {thirdPard}
                        </View>
                        :
                        <View>
                            {thirdPard}
                        </View>
                }
            </View>
        )
    }

    getRenewInfoView = () => {
        let promoterView =
            <View style={{height:Display.w1(40)}}>
                <View style={[styles.line, styles.middle, styles.flex]}>
                    <Image source={require("../img/distributors/channelReferees.png")} style={{width:Display.w1(20),height:Display.w1(20)}}></Image>
                    <TextView style={{fontSize:14, color:"#37424D", marginLeft:Display.w1(8)}}>邀请码</TextView>
                    <View style={styles.flex}/>
                    {
                        this.state.promoterCode.length > 0 ? <TextView style={{fontSize:14, color:'#A0A0A0',marginRight:10}}>{this.state.promoterCode}</TextView>
                            :null
                    }
                    {
                        !this.state.bHavePromoter ? <ArrowRight stroke={'#c7c7c7'}/>:null
                    }
                </View>
            </View>

        let merchantTypeName = '';
        if (this.state.renewFeeData) {
            merchantTypeName = MerchantTypePermission.getMerchantTypeName(this.state.renewFeeData.merchantType);
        }

        let serviceFeeViewList = [];
        if (this.state.renewFeeData && this.state.renewFeeData.list) {
            for (let i = 0; i < this.state.renewFeeData.list.length; i++) {
                serviceFeeViewList.push(
                    <View style={[styles.editLine, {marginTop:i == 0 ? Display.w1(16) : Display.w1(12)}]} key={''+i}>
                        <TextView style={{fontSize:12, color:'#37424D'}}>{this.state.renewFeeData.list[i].name}</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:11, color:'#808080'}}>{'¥' + util.fen2yuan(this.state.renewFeeData.list[i].fee, true) + this.state.renewFeeData.list[i].text}</TextView>
                    </View>
                );
            }
        }
        var checkInValue = '';
        var checkInStr = '--';
        var originalPrice = 0;
        var originalPriceText = '';
        if (this.state.renewFeeData) {
            checkInValue = util.fen2yuan(this.state.renewFeeData.fee, true);
            checkInStr = this.state.renewFeeData.text;

            if (this.state.renewFeeData.list && this.state.renewFeeData.list.length) {
                originalPrice = this.state.renewFeeData.list[0].feeRaw;
                originalPriceText = this.state.renewFeeData.list[0].text;
            }
        }

        return (
            <View style={{
                width: Display.w1(343),
                marginTop: Display.w1(12),
                marginLeft: Display.w1(16),
                backgroundColor: '#fff',
                borderRadius: 8,
                paddingHorizontal: Display.w1(12),
            }}>
                <TextView style={{fontSize:14, color:'#37424D', fontWeight:'500', marginTop:Display.w1(12), marginBottom:Display.w1(4)}}>企业信息</TextView>
                <View style={[styles.editLine, {height:Display.w1(40)}]}>
                    <TextView style={{fontSize:14, color:'#37424D'}}>{merchantTypeName}</TextView>
                    <View style={styles.flex}/>
                    {
                        this.state.renewFeeData ?
                            <TextView style={{fontSize:14, color:'#37424D'}}>¥{util.fen2yuan(originalPrice, true) + originalPriceText}</TextView>
                            :null
                    }
                </View>
                <View style={{height:1, backgroundColor:'#eee'}}/>
                {/*邀请码*/}
                {
                    !this.state.bHavePromoter ?
                        <TouchableOpacity onPress={ press.onPress(()=>{this.openView('MerchantPastTicket', {onPress:this.setPromotionManualCode, promoterCode:this.state.promoterCode, nameTxt:'promotion'})}) }>
                            {promoterView}
                        </TouchableOpacity>
                        :
                        promoterView
                }
                <TouchableOpacity style={{height:Display.w1(40)}} onPress={press.onPress(this.openTicketInputPage)}>
                    <View style={[styles.line, styles.middle, styles.flex]}>
                        <Image source={require("../img/icon/pastDuePay.png")} style={{width:Display.w1(20),height:Display.w1(20)}}></Image>
                        <TextView style={{fontSize:14, color:"#37424D", marginLeft:Display.w1(8)}}>使用充值券续费</TextView>
                        <View style={styles.flex}/>
                        {
                            this.ticketCode && this.ticketCode.length > 0 ?
                                <TextView style={{fontSize:14, color:'#A0A0A0', marginLeft:Display.w1(10)}}>{this.ticketCode}</TextView>
                                :null
                        }
                        <ArrowRight stroke={'#c7c7c7'}/>
                    </View>
                </TouchableOpacity>
                {this.getPayWayView()}
                <View style={{height:1, marginTop:Display.w1(11), backgroundColor:'#eee'}}/>
                <View style={[styles.editLine, {marginTop:Display.w1(12)}]}>
                    <TextView style={{fontSize:14, color:"#37424D", fontWeight:'500'}}>缴费信息</TextView>
                </View>
                {
                    this.state.loadFeeInfoStatus == 'error' ?
                        <TouchableOpacity style={[styles.centerView, {width:'100%', height:Display.w1(100)}]} onPress={press.onPress(this.loadRenewFeeInfo)}>
                            <TextView style={{fontSize:14, color:'#a0a0a0'}}>费用信息加载失败，点击重新加载</TextView>
                        </TouchableOpacity>
                        :
                        <React.Fragment>
                            {serviceFeeViewList}
                            <View style={[styles.editLine, {marginTop:Display.w1(16), height:Display.w1(40), marginBottom:Display.w1(12)}]}>
                                <Image style={{width:Display.w1(19), height:Display.w1(19)}} source={require('./img/icon_price.png')}/>
                                <TextView style={{fontSize:14, color:'#37424D', marginLeft:Display.w1(8)}}>总计</TextView>
                                <View style={styles.flex}/>
                                <TextView style={{fontSize:24, color:global_mainColor.mainColor,marginTop:Display.w1(-8)}}><Text style={{fontSize:12, color:global_mainColor.mainColor}}>¥</Text>{checkInValue}</TextView>
                                <TextView style={{fontSize:14, color:'#a0a0a0', marginLeft:5, maxWidth:Display.w1(150)}}>{checkInStr}</TextView>
                            </View>
                        </React.Fragment>
                }
            </View>
        );
    }

    getMerchantTypeBgView = () => {
        let imgString = this.state.renewFeeData ? "https://oss.vicpalm.com/static/weclubbing/checkin/img/" + this.state.renewFeeData.merchantType + "/upgrade_header.png" : "";

        return (
            <View style={{width:'100%', height:Display.w1(240)}}>
                {
                    imgString ?
                        <Image style={[styles.absolute, {width:'100%', height:'100%'}]} source={api.toSource(imgString)}/>
                        :null
                }
            </View>
        );
    }

    getServiceListItem = (data) => {
        if (!data) {
            return null;
        }

        return (
            <View key={'id'+data.id} style={[styles.editLine, {height:Display.w1(48)}]}>
                {
                    data.icon ?
                        <Image style={{width:Display.w1(16), height:Display.w1(16)}} source={api.toSource(data.icon)}/>:null
                }
                {
                    data.source ?
                        <Image style={{width:Display.w1(16), height:Display.w1(16)}} source={data.source}/>:null
                }
                <TextView style={{fontSize:14, color:'#37424D', marginLeft:Display.w1(8)}}>{data.title}</TextView>
                {
                    data.isNew == 1?
                        <View style={{marginLeft:Display.w1(8), paddingHorizontal:Display.w1(4), paddingVertical:Display.w1(2), backgroundColor:'#FF2D55', borderRadius:8}}>
                            <TextView style={{fontSize:10, color:'#FFFFFF'}}>New</TextView>
                        </View>
                        :null
                }
                <View style={styles.flex}/>
                <TextView style={{fontSize:10, color:'#D4B583', marginLeft:Display.w1(8)}}>{data.countCate}项新功能</TextView>
            </View>
        );
    }

    getMerchantTypeSelectView = () => {
        let typeListView = [];
        for (let i = 0; i < this.state.renewFeeList.length; i++) {
            let data = this.state.renewFeeList[i];
            let select = this.state.renewFeeData && this.state.renewFeeData.merchantType == data.merchantType
            typeListView.push(
                <TouchableOpacity style={[styles.centerView, {height:'100%', marginLeft:Display.w1(24)}]} key={''+i} onPress={press.onPress(this.selectMerchantType, i)}>
                    <TextView style={{fontSize:select ? 16 : 14, color:'#37424D', fontWeight:select ? '500' : '400'}}>{data.title}</TextView>
                    <View style={{width:Display.w1(16), height:2, marginTop:Display.w1(6), backgroundColor:select ? '#37424D' : 'transparent'}}/>
                </TouchableOpacity>
            )
        }

        let arrView = [];
        let functionList = [];
        if (this.state.renewFeeData && this.state.renewFeeData.merchantType && this.state.merchantTypeFunctionListMap[this.state.renewFeeData.merchantType]) {
            functionList = this.state.merchantTypeFunctionListMap[this.state.renewFeeData.merchantType];
        }
        for (let i = 0; i < functionList.length; i++) {
            //其它功能
            if (i >= 3 && functionList.length > 4) {
                let countCate = 0;
                for (let j = i; j < functionList.length; j++) {
                    countCate += functionList[i].countCate;
                }
                arrView.push(this.getServiceListItem({source:require('./img/more.png'), title:'其他功能', countCate:countCate, isNew:0}));
                break;
            }else {
                arrView.push(this.getServiceListItem({icon:functionList[i].icon, title:functionList[i].title, countCate:functionList[i].countCate, isNew:functionList[i].isNew}));
            }
        }

        let merchantTypeSelectView = null;
        if (this.state.renewFeeList.length) {
            if (this.state.renewFeeList.length > 1) {
                merchantTypeSelectView = <ScrollView style={{height:Display.w1(44), }}
                                                     showsHorizontalScrollIndicator={false}
                                                     horizontal={true}
                                                     onScroll={this._onScroll}
                >
                    {typeListView}
                </ScrollView>
            }else {
                merchantTypeSelectView = <View style={[styles.centerView, {height:Display.w1(44), width:'100%'}]}>
                    <TextView style={{fontSize:16, color:'#37424D', fontWeight:'500'}}>{this.state.renewFeeList[0].title}</TextView>
                </View>
            }
        }

        return (
            <View style={{
                width: Display.w1(343),
                marginTop: -Display.w1(66),
                marginLeft: Display.w1(16),
                backgroundColor: '#fff',
                borderRadius: 8,
                paddingHorizontal: Display.w1(12),
            }}>
                {merchantTypeSelectView}
                <TouchableOpacity style={[styles.editLine, {marginTop:Display.w1(12)}]} onPress={press.onPress(this.openServiceList)}>
                    <TextView style={{fontSize:14, color:'#37424D', fontWeight:'500'}}>获得服务功能</TextView>
                    <View style={styles.flex}/>
                    <TextView style={{fontSize:12, color:'#808080'}}>全部专享功能</TextView>
                    <ArrowRight width={Display.w1(10)} height={Display.w1(10)} stroke={'#EEEEEE'}/>
                </TouchableOpacity>
                <View style={{height:Display.w1(8)}}/>
                {arrView}
            </View>
        );
    }

    renderContentView = () => {
        return (
            <View style={[styles.container]}>
                <ScrollView style={[{backgroundColor:global_mainColor.backgroundColor}]}
                            showsVerticalScrollIndicator={false}
                            onScroll={this._onScroll}
                >
                    {this.getMerchantTypeBgView()}
                    {this.getMerchantTypeSelectView()}
                    {this.getCheckinInfoView()}
                    {
                        this.state.renewFeeData && this.state.renewFeeData.merchantType ?
                            <MerchantServicesListView servicesList={this.getShowServiceList(this.state.renewFeeData.merchantType)}
                                                      promoterCode={this.state.promoterCode}
                                                      onPressMoreService={this.moreServiceFunc}
                                                      onPressSelect={this.selectService}
                                                      onPressServicesDetail={this.openServicesDetail}
                            />
                            :null
                    }
                    {this.getRenewInfoView()}
                    <View style={[styles.line, styles.centerView, {marginTop:Display.w1(12)}]}>
                        <TouchableOpacity onPress={press.onPress(this.openRuleDetail)}>
                            <TextView style={{fontSize:11, color:'#37424D'}}>入驻规则细则</TextView>
                        </TouchableOpacity>
                        <Image style={{resizeMode:"contain",width:Display.w1(6), marginLeft:Display.w1(4), tintColor:'#37424D'}} source={require("../img/icon/icon_right.png")}></Image>
                    </View>
                    {this.getSubmitBtnView()}
                    <View style={[styles.line, styles.centerView, {marginTop:Display.w1(4), flexWrap: "wrap"}]}>
                        <CheckBoxButton ref={(ref)=>{
                            if (ref) {
                                this.checkBoxRef = ref;
                            }
                        }} padding={Display.w1(8)}
                                        bIsSelectDefault={false}
                        />
                        <TextView style={{fontSize:12, color:'#A0A0A0'}}>同意</TextView>
                        <TouchableOpacity onPress={press.onPress( ()=> {this.openView('HtmlContent',{content:{url:IndustryConstant.link_services, title:'掌创人生工具包服务协议'}})} )}>
                            <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>《掌创人生工具包服务协议》</TextView>
                        </TouchableOpacity>
                        {
                            this.state.renewFeeData && this.state.renewFeeData.protocol ?
                                <React.Fragment>
                                    <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>、</TextView>
                                    <TouchableOpacity onPress={press.onPress( ()=> {this.openView('HtmlContent',{content:{url:this.state.renewFeeData.protocol}})} )}>
                                        <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>《购买合同协议》</TextView>
                                    </TouchableOpacity>
                                </React.Fragment>
                                :null
                        }
                    </View>
                    <View style={{height:Display.w1(24)}}/>
                </ScrollView>
                {
                    this.state.renewFeeData ?
                        <OptionalServicesView feeInfoData={this.state.renewFeeData}
                                              selectFunc={this.selectOptionalListFunc}
                                              ref={(ref)=>{ this.optionalServiceRef = ref; }}
                        />
                        :null
                }
                <ModelAlert ref={(ref)=>{ this.alertRef = ref; }} title={'提示'}/>
                {/*<MerchantServicesDetailView ref={(ref)=>{ this.serviceDetailRef = ref; }}/>*/}
                <CheckinRuleDetailView ref={(ref)=>{ this.checkinRuleDetailRef = ref; }}/>
                {/*浮动标题栏*/}
                <FloatTitleView ref={ref => this.floatTitleRef = ref} quickBtnOnPress={()=>{
                    if(this.quickNRef){
                        this.quickNRef.showQuick();
                    }
                }}/>
                <QuickNavigation
                    ref={(ref)=>{
                        this.quickNRef = ref;
                    }}
                    routerType={SwitchConstant.RENEW}
                    navigation={this.props.navigation}/>
            </View>
        );
    }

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
const mapStateToProps = (state) => {
    const { MerchantInfoReducer } = state
    return {
        MerchantInfoReducer:MerchantInfoReducer,
    }

}
export default connect(mapStateToProps)(MerchantUpgradeRenew);

const viewStyles = StyleSheet.create({
    hideStyles: {
        position:'absolute',
        top:-screenH*2,
    },
});