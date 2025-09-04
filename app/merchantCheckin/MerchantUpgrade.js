'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, Text, TouchableOpacity, Dimensions, DeviceEventEmitter, Image, StyleSheet} from 'react-native';
import Toast from "react-native-root-toast";
import styles from "../core/styles";
import NavView from '../core/NavView';
import util from '../core/util';
import press from "../core/press";
import api from "../core/api"
import UserView from "../core/UserView";
import Display from "../core/Display";
import constant from "../core/constant";

import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview/index";
import ScrollView from "../component/scrollview/index";
import CheckBoxButton from "../component/CheckBoxButton";
import ArrowRight from "../component/ArrowRight";
import ModelAlert from "../component/ModelAlert";
import ImageCache from "../component/ImageCache";
import StatusBarAndroid from "../component/StatusBarAndroid";
import StatusBarIos from "../component/StatusBar";

import ThirdPartyPayItem from "../thirdpartypay/ThirdPartyPayItem";
//import AnalyticsUtil from "../AnalyticsUtil";
import ArrowLeft from "../component/ArrowLeft";

import checkinApi from "./services/checkinApi";
import CheckinConstant from "./CheckinConstant";
import IndustryConstant from "../industry/IndustryConstant";
import CheckinServicesHtmlPage from "./CheckinServicesHtmlPage";

import MerchantServicesListView from "./moduleView/MerchantServicesListView";
import MerchantServicesDetailView from "./moduleView/MerchantServicesDetailView";
import CheckinRuleDetailView from "./moduleView/CheckinRuleDetailView";
import PayWaySelect from "./moduleView/PayWaySelect";
import MerchantCheckinInfoView from "./moduleView/MerchantCheckinInfoView";
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//企业升级
class MerchantUpgrade extends NavView {

    constructor(props) {
        super(props);

        var params = this.props.navigation.state.params;

        var checkinType = CheckinConstant.ultimate;
        if (params && params.checkinType != null && params.checkinType != undefined){
            checkinType = params.checkinType;
        }

        var merchantData = null;
        if (params && params.merchantData) {
            merchantData = this.props.navigation.state.params.merchantData;
        }

        this.ticketCode = '';
        //获取传递过来的code
        if (params && params.ticketCode != null && params.ticketCode != undefined){
            this.ticketCode = params.ticketCode;
        }
        let servicesList = [];
        if (params && params.increaseServiceCode !== null && params.increaseServiceCode !== undefined && params.increaseServiceName){
            servicesList.push({code:params.increaseServiceCode, ticketCode:this.ticketCode, name:params.increaseServiceName});
        }

        this.state = {
            merchantData: merchantData,
            upgradeType: checkinType,
            status: 'content',
            refresh: false,
            functionList: [],             //功能列表
            upgradeFeeList: [],          //升级资费列表,决定能升级的类型，只有费用是不准确的（没传邀请码和优惠券）
            feeInfoData: null,           //费用信息，决定具体的资费
            promoterCode: '',
            bHavePromoter: false,
            servicesList: servicesList,        //增值服务列表,用户可随意购买增值服务
            havePayServicesList: [],             //已购买增值服务列表
            payStepInfo:api.d.user && api.d.user.stepInfo ? api.d.user.stepInfo : null,                   //分步支付数据，用于检查是否存在未完成的分布支付
        };

        this.promoterId = null;
    }

    componentDidMount() {
        this.info();
    }

    componentWillUnmount() {
    }

    info = () => {
        if (api.d.user) {
            //先拿增值服务列表，再拿费用列表
            this.initServiceList();
            this.loadFunctionList();
            this.loadUpgradeFeeList();
            this.getHavePayServices();
            checkinApi.merchantPayStepInfo(null,
                (status, resultCode, message, data) => {
                    if (data) {
                        this.setState({payStepInfo: data});
                    }else {
                        this.setState({payStepInfo: null});
                    }
                }
            );
        }
    }

    initServiceList = () => {
        checkinApi.merchantPayServiceList({type: 'merchant'},
            (status, resultCode, message, data) => {
                if (data && data.length) {
                    //默认全选服务
                    for (let i = 0; i < data.length; i++) {
                        //判断是否有跟传进来的服务是一样的
                        for(let j = 0;j<this.state.servicesList.length;j++){
                            let item = this.state.servicesList[j];
                            if(item.code && data[i].code && item.code== data[i].code){
                                data[i] = item;
                            }
                        }
                        data[i].isSelect = true;
                    }

                    this.setState({servicesList: data}, () => {
                        api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
                    });
                }
            }
        );
    }

    loadUpgradeFeeList = () => {
        //升级资费列表
        checkinApi.merchantUpgradeFeeList({}, this.UpgradeFeeListSuccess, this.UpgradeFeeListError);
    }

    UpgradeFeeListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({upgradeFeeList: data});
        }
        this.setState({status: 'content'});
    }

    UpgradeFeeListError = (status, resultCode, message, data) => {
        this.setState({status: 'content'});
        Toast.show('获取费用列表失败 ' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    loadFunctionList = () => {
        let params = {
            index: 1,
            limit: 200,
            merchantType: this.state.upgradeType,
        };
        api.biz_resident_function_page_filter(params, this.functionListSuccess, this.functionListError);
    }

    functionListSuccess = (status, resultCode, message, data) => {
        if (data && data.list) {
            this.setState({functionList: data.list});
        }
    }

    functionListError = (status, resultCode, message, data) => {
    }
    
    openTicketInputPage = () => {
        let servicesList = [];
        if (this.state.servicesList) {
            for (let i = 0; i < this.state.servicesList.length; i++) {
                if (this.state.servicesList[i].isSelect) {
                    servicesList.push(this.state.servicesList[i]);
                }
            }
        }
        this.openView('MerchantEnterTicket', {onPress: this.setTicketCode, ticketCode: this.ticketCode, servicesList: servicesList, ticketCodeOp: 'upgrade'})
    }

    getHavePayServices = () => {
        if (api.d.user) {
            checkinApi.merchantHavePayServiceList({merchantCode:api.d.user.merchantCode},
                (status, resultCode, message, data)=>{
                    if (data && data.length) {
                        this.setState({havePayServicesList:data});
                    }
                });
        }
    }

    getCheckinList = () => {
        var params = {};
        params.ticketCode = this.ticketCode;
        params.promoterCode = this.state.promoterCode;
        if (this.state.upgradeType == CheckinConstant.ultimate) {
            params.merchantType = CheckinConstant.ultimate;
        }else if (this.state.upgradeType == 'channel') {
            params.merchantType = 'channel';
        }
        if (this.state.servicesList) {
            let servicesParams = [];
            for (let i = 0; i < this.state.servicesList.length; i++) {
                if (this.state.servicesList[i].isSelect) {
                    let data = {code:this.state.servicesList[i].code};
                    if (this.state.servicesList[i].ticketCode) {
                        data.ticketCode = this.state.servicesList[i].ticketCode;
                    }
                    servicesParams.push(data);
                }
            }
            if (servicesParams.length) {
                params.services = util.jsonStringify(servicesParams);
            }
        }
        checkinApi.merchantUpgradeFeeInfo(params, this.CheckInListSuccess, this.CheckInListError);
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({merchantData:data});
            //获取邀请码
            if (data.promoterId && data.promoterId != '0') {
                api.personalInfo(data.promoterId, this.infoSuccess, this.infoError);
            }else {
                this.getCheckinList();
            }
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
        this.getCheckinList();
    }

    CheckInListSuccess = (status, resultCode, message, data) => {
        if (data) {
            Toast.show('费用已刷新', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            this.setState({feeInfoData:data});
            if (data.services) {
                let selectServiceMap = {};
                //获取已勾选服务
                if (this.state.servicesList && this.state.servicesList.length) {
                    for (let i = 0; i < this.state.servicesList.length; i++) {
                        if (this.state.servicesList[i].isSelect) {
                            selectServiceMap[this.state.servicesList[i].code] = true;
                        }
                    }
                    for (let j = 0; j < data.services.length; j++) {
                        let item = data.services[j];
                        if (item.code && selectServiceMap[item.code]) {
                            item.isSelect = true;
                        }
                    }
                    this.setState({servicesList: data.services});
                }
            }
        }
        this.setState({status:'content'});
    }

    CheckInListError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    infoSuccess = (status, resultCode, message, data) => {
        if(data){
            var bHavePromoter = false;
            if (data.promoterCode) {
                bHavePromoter = true;
                this.setState({promoterCode:data.promoterCode, bHavePromoter:bHavePromoter},this.getCheckinList)
            }else{
                this.setState({bHavePromoter:bHavePromoter},this.getCheckinList)
            }
        }else {
            this.getCheckinList();
        }
    };

    infoError = (status, resultCode, message, data) => {
        this.getCheckinList();
        Toast.show('获取推广人信息失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    btnSubmitPromoterCheck =()=>{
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

        if (this.state.servicesList && this.state.servicesList.length) {
            //是否勾选阅读协议
            var bRead = false;
            if (this.checkBoxRef) {
                bRead = this.checkBoxRef.getCurSelectStatus();
            }
            if (!bRead) {
                Toast.show('同意《掌创人生工具包服务协议》后方可升级', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
        }

        //个人入驻不能升级
        if (this.state.merchantData && this.state.merchantData.nature == 0) {
            if (this.alertRef) {
                this.alertRef.show({
                    title: '温馨提示',
                    description: '个人企业不允许直接升级，请在企业信息中修改入驻类型',
                    sureText: '前去修改',
                    onPressSure: () => {
                        this.changeView('MerchantInfoAuditEdit');
                    }
                });
            }
            return;
        }

        if (!this.state.promoterCode && this.state.promoterCode.length == 0 ) {
            if (this.alertRef) {
                this.alertRef.show({
                    title: '温馨提示',
                    description: '您还未填写邀请码，您确定升级',
                    sureText: '确定',
                    onPressSure:this.dataIssueCheckProtocol
                });
            }
            return;
        }
        this.dataIssueCheckProtocol();
    }

    dataIssueCheckProtocol = () => {
        //有资费协议先展示资费协议
        if (this.state.feeInfoData && this.state.feeInfoData.protocol) {
            this.openView('MerchantEnterProtocol', {protocol:this.state.feeInfoData.protocol, checkinFunc:this.dataIssue, sureText:'确定并升级'});
            return;
        }else {
            this.dataIssue();
        }
    }

    dataIssue = () =>{
        var params = {};
        if (!this.state.feeInfoData) {
            Toast.show("未获取到费用信息", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.upgradeType !== this.state.feeInfoData.merchantType) {
            Toast.show("当前选升级类型与费用信息不匹配", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        var promoterCode = this.state.promoterCode && this.state.promoterCode.length > 0 ? this.state.promoterCode : null;
        var ticketCode = this.ticketCode && this.ticketCode.length > 0 ? this.ticketCode : null;
        params.type = this.state.feeInfoData.type;
        params.merchantType = this.state.feeInfoData.merchantType;
        params.ticketCode = ticketCode;
        params.promoterCode = promoterCode;
        if (this.state.servicesList && this.state.servicesList.length) {
            let servicesParams = [];
            for (let i = 0; i < this.state.servicesList.length; i++) {
                if (this.state.servicesList[i].isSelect) {
                    let data = {code:this.state.servicesList[i].code};
                    if (this.state.servicesList[i].ticketCode) {
                        data.ticketCode = this.state.servicesList[i].ticketCode;
                    }
                    servicesParams.push(data);
                }
            }
            if (servicesParams.length) {
                params.services = util.jsonStringify(servicesParams);
            }
        }
        //第三方支付
        let thirdPayRef = null;
        if (this.state.upgradeType == CheckinConstant.channel) {
            thirdPayRef = this.channelThirdPay;
        }else if (this.state.upgradeType == CheckinConstant.ultimate) {
            thirdPayRef = this.ultimateThirdPay;
        }
        if(thirdPayRef){
            if (this.payWayRef && this.payWayRef.getCurSelectPayWay()) {
                if (this.payWayRef.getCurSelectPayWay() == CheckinConstant.stepOnlineMore || this.payWayRef.getCurSelectPayWay() == CheckinConstant.stepDeposit) {
                    thirdPayRef.setPrice(this.state.feeInfoData.stepFee);
                }else {
                    thirdPayRef.setPrice(this.state.feeInfoData.fee);
                }
                params.stepType = this.payWayRef.getCurSelectPayWay();
            }

            //操作埋点
            //AnalyticsUtil.eventCount('svip_business_upgrade');
            thirdPayRef.paySubmit('upgrade',params);
        }else{
            Toast.show('支付通道暂不能使用！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    bizUserMerchantPaySuccess = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        DeviceEventEmitter.emit('merchantUpgrade');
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
        this.setState({promoterCode:ticketCode},this.getCheckinList);
    }

    setTicketCode = (ticketCode, servicesList) => {
        ticketCode = ticketCode ? ticketCode: "";
        if (this.ticketCode != ticketCode) {
            this.ticketCode = ticketCode;
        }
        // else {
        //     return;
        // }
        this.setState({servicesList:servicesList}, this.getCheckinList);
    }

    selectService = (index) => {
        if (this.state.servicesList && this.state.servicesList[index]) {
            if (this.state.servicesList[index].isSelect) {
                this.state.servicesList[index].isSelect = false;
            }else {
                this.state.servicesList[index].isSelect = true;
            }
            this.setState({servicesList:this.state.servicesList}, this.getCheckinList);
        }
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

    changeUpgradeType = (type) => {
        if (this.state.upgradeType !== type) {
            this.setState({upgradeType: type},
                () => {
                    this.loadFunctionList();
                    this.ticketCode = '';
                    this.getCheckinList();
                });
        }
    }

    openUpgradeFeeTime = () => {
        this.openView('HtmlContent',{content:{title:'商家升级缴费和服务时长细则', url:IndustryConstant.upgradeCosttime}});
    }

    openServiceList = () => {
        let url = IndustryConstant.checkinServices;
        if (constant.ISDEBUG) {
            url = IndustryConstant.checkinServicesTest;
        }
        if (this.state.upgradeType == CheckinConstant.ultimate) {
            url = url + '?merchantType=' + CheckinConstant.ultimate;
        }else if (this.state.upgradeType == 'channel') {
            url =  url + '?merchantType=' + 'channel';
        }
        this.openView('CheckinServicesHtmlPage',{content:{title:'全部专享功能', url:url}});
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
        if (!this.state.feeInfoData) {
            return null;
        }

        {/*支付方式选择*/}
        let payWayView = <PayWaySelect
            ref={(ref)=>{
                if (ref) {
                    this.payWayRef = ref;
                }
            }}
            viewType={'upgrade'}
            onPressPayWay={()=>{this.setState({status:''});}}
            stepOnlineMore={this.state.feeInfoData.stepOnlineMore}
            stepDeposit={this.state.feeInfoData.stepDeposit}
            stepOnlineOnce={this.state.feeInfoData.stepOnlineOnce}
            stepOfflineOnce={this.state.feeInfoData.stepOfflineOnce}
        />

        let payTextView = <TextView style={{fontSize:14,color:"#37424D", marginLeft:Display.w1(8)}}>{'支付方式'}</TextView>
        let payIconView = <Image source={require('../img/mine/wallet/payType.png')} style={{width:Display.w1(20),height:Display.w1(20)}}></Image>

        let hideThirdPard = false;
        //隐藏支付方式
        if (this.payWayRef && this.payWayRef.getCurSelectPayWay() == 'stepOfflineOnce') {
            hideThirdPard = true;
        }

        let thirdPardChannel = <View style={[this.state.upgradeType == CheckinConstant.channel && !hideThirdPard ? null : viewStyles.hideStyles]}>
            <ThirdPartyPayItem ref={(ref)=>{this.channelThirdPay = ref;}} routeName={"MerchantUpgrade"}
                               successCallback={this.bizUserMerchantPaySuccess}
                               errorCallback={this.bizUserMerchantPayError} selectTypeFunc={()=>{this.setState({status:this.state.status});}}
                               setLoadStatus = {(status)=>{this.setState({status:status})}}
                               width={'100%'} height={Display.w1(40)} iconView={payIconView} textView={payTextView}
            />
        </View>

        let thirdPardUltimate = <View style={[this.state.upgradeType == CheckinConstant.ultimate && !hideThirdPard ? null : viewStyles.hideStyles]}>
            <ThirdPartyPayItem ref={(ref)=>{this.ultimateThirdPay = ref;}} routeName={"MerchantUpgrade"}
                               successCallback={this.bizUserMerchantPaySuccess}
                               errorCallback={this.bizUserMerchantPayError} selectTypeFunc={()=>{this.setState({status:this.state.status});}}
                               setLoadStatus = {(status)=>{this.setState({status:status})}}
                               width={'100%'} height={Display.w1(40)} iconView={payIconView} textView={payTextView}
            />
        </View>

        let hidePayWayView = false;
        //隐藏支付方式
        if (this.state.feeInfoData.stepOnlineOnce == 1 && this.state.feeInfoData.stepOfflineOnce == 0 && this.state.feeInfoData.stepOnlineMore == 0 && this.state.feeInfoData.stepDeposit == 0) {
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
                {thirdPardChannel}
                {thirdPardUltimate}
            </View>
        )
    }

    getUpgradeFeeView = (upgradeFeeData) => {
        let promoterView =
            <View style={{height:Display.w1(40), marginTop:Display.w1(4)}}>
                <View style={[styles.line, styles.middle, styles.flex]}>
                    <Image source={require("../img/distributors/channelReferees.png")} style={{width:Display.w1(20),height:Display.w1(20)}}></Image>
                    <TextView style={{fontSize:14, color:"#37424D", marginLeft:Display.w1(8)}}>邀请码</TextView>
                    <View style={styles.flex}/>
                    {
                        this.state.promoterCode.length > 0 ? <TextView style={{fontSize:14, color:'#A0A0A0'}}>{this.state.promoterCode}</TextView>
                            :null
                    }
                    {
                        !this.state.bHavePromoter ? <ArrowRight stroke={'#c7c7c7'}/>:null
                    }
                </View>
            </View>

        let payTextView = <TextView style={{fontSize:14,color:"#37424D", marginLeft:Display.w1(8)}}>{'支付方式'}</TextView>
        let payIconView = <Image source={require('../img/mine/wallet/payType.png')} style={{width:Display.w1(20),height:Display.w1(20)}}></Image>

        let channelOnline = null;
        let channelOffline = null;
        let ultimateOnline = null;
        let ultimateOffline = null;
        for (let i = 0; i < this.state.upgradeFeeList.length; i++) {
            if (this.state.upgradeFeeList[i].merchantType == 'channel') {
                channelOnline = this.state.upgradeFeeList[i].online;
                channelOffline = this.state.upgradeFeeList[i].offline;
            }else if (this.state.upgradeFeeList[i].merchantType == 'ultimate') {
                ultimateOnline = this.state.upgradeFeeList[i].online;
                ultimateOffline = this.state.upgradeFeeList[i].offline;
            }
        }
        let serviceFeeViewList = [];
        if (upgradeFeeData && upgradeFeeData.list) {
            for (let i = 0; i < upgradeFeeData.list.length; i++) {
                serviceFeeViewList.push(
                    <View style={[styles.editLine, {marginTop:i == 0 ? Display.w1(16) : Display.w1(12)}]} key={''+i}>
                        <TextView style={{fontSize:12, color:'#37424D'}}>{upgradeFeeData.list[i].name}</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:11, color:'#808080'}}>{'¥' + util.fen2yuan(upgradeFeeData.list[i].fee, true) + upgradeFeeData.list[i].text}</TextView>
                    </View>
                );
            }
        }
        var checkInValue = '';
        var checkInStr = '--';
        if (upgradeFeeData) {
            checkInValue = util.fen2yuan(upgradeFeeData.fee, true);
            checkInStr = upgradeFeeData.text;
        }

        return (
            <View style={{width:Display.w1(343), marginTop:Display.w1(12), marginLeft:Display.w1(16), backgroundColor:'#fff', borderRadius:12, paddingHorizontal:Display.w1(12)}}>
                <TextView style={{fontSize:14, color:'#37424D', fontWeight:'500', marginTop:Display.w1(12)}}>企业信息</TextView>
                {/*邀请码*/}
                {
                    !this.state.bHavePromoter ?
                        <TouchableOpacity onPress={ press.onPress(()=>{this.openView('MerchantPastTicket', {onPress:this.setPromotionManualCode, promoterCode:this.state.promoterCode, nameTxt:'promotion'})}) }>
                            {promoterView}
                        </TouchableOpacity>
                        :
                        promoterView
                }
                {/*优惠券*/}
                <TouchableOpacity onPress={press.onPress(this.openTicketInputPage)}>
                    <View style={[styles.line, styles.middle, styles.flex, {height:Display.w1(40)}]}>
                        <Image source={require("../img/icon/pastDuePay.png")} style={{width:Display.w1(20),height:Display.w1(20)}}></Image>
                        <TextView style={{fontSize:14, color:"#37424D", marginLeft:Display.w1(8)}}>使用充值劵</TextView>
                        <View style={styles.flex}/>
                        {
                            this.ticketCode && this.ticketCode.length > 0 ?
                                <TextView style={{fontSize:14, color:'#A0A0A0'}}>{this.ticketCode}</TextView>
                                :null
                        }
                        <ArrowRight stroke={'#c7c7c7'}/>
                    </View>
                </TouchableOpacity>
                {this.getPayWayView()}
                <View style={{height:1, backgroundColor:'#EEEEEE', marginTop:Display.w1(11)}}/>
                <TextView style={{fontSize:14, color:'#37424D', fontWeight:'500', marginTop:Display.w1(12)}}>升级缴费</TextView>
                {serviceFeeViewList}
                <View style={[styles.editLine, {marginTop:Display.w1(16), height:Display.w1(40), marginBottom:Display.w1(12)}]}>
                    <Image style={{width:Display.w1(19), height:Display.w1(19)}} source={require('./img/icon_price.png')}/>
                    <TextView style={{fontSize:14, color:'#37424D', marginLeft:Display.w1(8)}}>总计</TextView>
                    <View style={styles.flex}/>
                    <TextView style={{fontSize:24, color:'#321503',marginTop:Display.w1(-8)}}><Text style={{fontSize:12, color:'#321503'}}>¥</Text>{checkInValue}</TextView>
                    <TextView style={{fontSize:14, color:'#a0a0a0', marginLeft:5}}>{checkInStr}</TextView>
                </View>
            </View>
        );
    }

    getTitleTabView = (data, index) => {
        let name = '';
        if (data.merchantType == 'ultimate') {
            name = util.UltimateStringName
        }else if (data.merchantType == 'channel') {
            name = '品牌厂家'
        }

        return (
            <TouchableOpacity key={'key'+index} style={[styles.middle, {marginLeft:index == 1 ? Display.w1(44) : 0}]} onPress={press.onPress(this.changeUpgradeType, data.merchantType)}>
                {
                    this.state.upgradeType == data.merchantType ?
                        <TextView style={{fontSize:16, color:'#fff', fontWeight:'500'}}>{name}</TextView>
                        :<TextView style={{fontSize:16, color:'#eee'}}>{name}</TextView>
                }
                <View style={{
                    width: Display.w1(20),
                    height: Display.w1(4),
                    borderRadius: 4,
                    backgroundColor: this.state.upgradeType == data.merchantType ? '#fff' : 'transparent',
                    marginTop: Display.w1(4)
                }}/>
            </TouchableOpacity>
        );
    }

    getTitleSelectView = () => {
        let ImageBg = <Image style={[styles.absolute, {width:'100%', height:'100%'}]} source={require('../img/merchant/upgrade_channel.png')}/>
        if (this.state.upgradeType == 'ultimate') {
            ImageBg = <Image style={[styles.absolute, {width:'100%', height:'100%'}]} source={require('../img/merchant/upgrade_ultimate.png')}/>
        }

        let tabArr = [];
        for (let i = 0; i < this.state.upgradeFeeList.length; i++) {
            if (i >= 2) {
                break;
            }
            tabArr.push(this.getTitleTabView(this.state.upgradeFeeList[i], i));
        }

        let singleTabName = '';
        if (this.state.upgradeFeeList.length == 1) {
            singleTabName = this.state.upgradeFeeList[0].merchantType == 'channel' ? '品牌厂家' : util.UltimateStringName
            if (this.state.upgradeFeeList[0].merchantType == 'channel') {
                singleTabName = '品牌厂家'
            }else if (this.state.upgradeFeeList[0].merchantType == 'ultimate') {
                singleTabName = util.UltimateStringName
                let merchantStatus = util.getMerchantStatus(this.state.merchantData);
                if (merchantStatus && merchantStatus.checkInType == 'channel' && (merchantStatus.status == MerchantTypeConstant.MERCHANT_STATUS_PSAA || merchantStatus.status == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE)) {
                    singleTabName = '厂家升级旗舰店'
                }
            }
        }
        return (
            <View style={{width:'100%', height:Display.w1(240)}}>
                {ImageBg}
                <StatusBarAndroid/>
                <StatusBarIos/>
                <View style={[styles.line,styles.centerView, {height:Display.w1(44),width:'100%'}]}>
                    <TouchableOpacity style={[styles.absolute, styles.centerView, {left:0, height:'100%', paddingHorizontal:Display.w1(16)}]} onPress={this.exitView}>
                        {/*<ArrowLeft width={Display.w1(11)} height={Display.w1(19)} stroke={'#fff'} strokeWidth={1}/>*/}
                        <Image style={{width: Display.w1(10), height: Display.w1(16), resizeMode: "contain"}} source={require("../pages/myFavorite/images/icon_back.png")}/>
                        {/*<View style={{height: Display.w1(4), backgroundColor:'transparent', marginTop: Display.w1(4)}}/>*/}
                    </TouchableOpacity>
                    {
                        this.state.upgradeFeeList.length >= 2 ?
                            <View style={[styles.editLine]}>
                                {tabArr}
                            </View>
                            :
                            <TextView style={{fontSize:18, color:'#FFFFFF'}}>{singleTabName}</TextView>
                    }
                </View>
            </View>
        );
    }

    getServiceListItem = (data) => {
        if (!data) {
            return null;
        }

        return (
            <View key={'id'+data.id} style={[styles.editLine, {height:Display.w1(48), paddingHorizontal:Display.w1(8)}]}>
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

    getServiceListView = () => {
        let arr = [];
        for (let i = 0; i < this.state.functionList.length; i++) {
            //其它功能
            if (i >= 3 && this.state.functionList.length > 4) {
                let countCate = 0;
                for (let j = i; j < this.state.functionList.length; j++) {
                    countCate += this.state.functionList[i].countCate;
                }
                arr.push(this.getServiceListItem({source:require('./img/more.png'), title:'其他功能', countCate:countCate, isNew:0}));
                break;
            }else {
                arr.push(this.getServiceListItem({icon:this.state.functionList[i].icon, title:this.state.functionList[i].title, countCate:this.state.functionList[i].countCate, isNew:this.state.functionList[i].isNew}));
            }
        }

        return (
            <View style={{width:Display.w1(343), marginTop:-Display.w1(68), marginLeft:Display.w1(16), backgroundColor:'#fff', borderRadius:12, paddingHorizontal:Display.w1(12)}}>
                <TouchableOpacity style={[styles.editLine, {marginTop:Display.w1(12)}]} onPress={press.onPress(this.openServiceList)}>
                    <TextView style={{fontSize:14, color:'#37424D', fontWeight:'500'}}>获得服务功能</TextView>
                    {
                        this.state.upgradeType == CheckinConstant.ultimate ?
                            <Image style={{width:Display.w1(48), height:Display.w1(14), marginLeft:Display.w1(8)}} source={require('../img/merchant/ultimate_badge.png')}/>
                            :null
                    }
                    <View style={styles.flex}/>
                    <TextView style={{fontSize:12, color:'#808080'}}>全部专享功能</TextView>
                    <ArrowRight width={Display.w1(10)} height={Display.w1(10)} stroke={'#EEEEEE'}/>
                </TouchableOpacity>
                <View style={{height:Display.w1(8)}}/>
                {arr}
            </View>
        );
    }

    renderContentView = () => {
        let upgradeFeeData = null;
        if (this.state.feeInfoData) {
            upgradeFeeData = this.state.feeInfoData;
        }
        // else {
        //     for (let i = 0; i < this.state.upgradeFeeList.length; i++) {
        //         if (this.state.upgradeFeeList[i].merchantType == this.state.upgradeType) {
        //             upgradeFeeData = this.state.upgradeFeeList[i];
        //         }
        //     }
        // }

        return (
            <View style={[styles.container]}>
                <ScrollView style={[{backgroundColor:global_mainColor.backgroundColor}]}>
                    {this.getTitleSelectView()}
                    {this.getServiceListView()}
                    {this.getCheckinInfoView()}
                    <MerchantServicesListView servicesList={this.state.servicesList}
                                              promoterCode={this.state.promoterCode}
                                              onPressSelect={this.selectService}
                                              onPressServicesDetail={this.openServicesDetail}
                    />
                    {this.getUpgradeFeeView(upgradeFeeData)}
                    <View style={[styles.line, styles.centerView, {marginTop:Display.w1(12)}]}>
                        <TouchableOpacity onPress={press.onPress(this.openRuleDetail)}>
                            <TextView style={{fontSize:11, color:'#37424D'}}>入驻规则细则</TextView>
                        </TouchableOpacity>
                        <Image style={{resizeMode:"contain",width:Display.w1(6), marginLeft:Display.w1(4), tintColor:'#37424D'}} source={require("../img/icon/icon_right.png")}></Image>
                    </View>
                    {
                        this.state.upgradeType == CheckinConstant.channel ?
                            <TouchableOpacity style={{marginLeft:Display.w1(16), marginTop:Display.w1(12)}} onPress={press.onPress(this.btnSubmitPromoterCheck)}>
                                <Image style={{width:Display.w1(343), height:Display.w1(44)}} source={require('./img/btn_upgrade_channel.png')}/>
                            </TouchableOpacity>:null
                    }
                    {
                        this.state.upgradeType == CheckinConstant.ultimate ?
                            <TouchableOpacity style={{marginLeft:Display.w1(16), marginTop:Display.w1(12)}} onPress={press.onPress(this.btnSubmitPromoterCheck)}>
                                <Image style={{width:Display.w1(343), height:Display.w1(44)}} source={require('./img/btn_upgrade_ultimate.png')}/>
                            </TouchableOpacity>:null
                    }
                    {
                        this.state.servicesList && this.state.servicesList.length ?
                            <View style={[styles.line, styles.centerView, {marginTop:Display.w1(4)}]}>
                                <CheckBoxButton ref={(ref)=>{
                                    if (ref) {
                                        this.checkBoxRef = ref;
                                    }
                                }} padding={Display.w1(8)}
                                    bIsSelectDefault={false}
                                />
                                <TextView style={{fontSize:12, color:'#A0A0A0'}}>同意</TextView>
                                <TouchableOpacity onPress={press.onPress( ()=> {this.openView('HtmlContent',{content:{url:IndustryConstant.link_services}})} )}>
                                    <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>《掌创人生工具包服务协议》</TextView>
                                </TouchableOpacity>
                            </View>
                            :
                            null
                    }
                    <View style={{height:Display.w1(24)}}/>
                </ScrollView>
                <MerchantServicesDetailView ref={(ref)=>{ this.serviceDetailRef = ref; }}/>
                <CheckinRuleDetailView ref={(ref)=>{ this.checkinRuleDetailRef = ref; }}/>
                <ModelAlert ref={(ref)=>{ this.alertRef = ref; }} title={'提示'}/>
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

export default MerchantUpgrade;

const viewStyles = StyleSheet.create({
    hideStyles: {
        position:'absolute',
        top:-screenH*2,
    },
});