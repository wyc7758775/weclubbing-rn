'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {
    View, TouchableOpacity, Dimensions, DeviceEventEmitter, Text, Image, ImageBackground,
    Platform, AlertIOS
} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import NavView from '../core/NavView';
import util from '../core/util';
import press from "../core/press";
import api from "../core/api"
import UserView from "../core/UserView";
import Display from "../core/Display";

import TextView from "../component/TextView";
import MultiView from "../component/multiview/index";
import ScrollView from "../component/scrollview/index";
import ArrowRight from "../component/ArrowRight";
import PopupTips from "../component/PopupTips";
import TextInput from "../component/textinput";

import ThirdPartyPayItem from "../thirdpartypay/ThirdPartyPayItem";

import checkinApi from "./services/checkinApi";
import CheckBoxButton from "../component/CheckBoxButton";
import IndustryConstant from "../industry/IndustryConstant";
import FloatTitleView from "./moduleView/FloatTitleView";
import MerchantServicesDetailView from "./moduleView/MerchantServicesDetailView";
import MerchantCheckinInfoView from "./moduleView/MerchantCheckinInfoView";
import SwitchConstant from "../switch/constant";
import QuickNavigation from "../switch/QuickNavigation";
import CheckinConstant from "./CheckinConstant";

import imUtil from "../message/util/imUtil";
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive";

const screenW = Dimensions.get('window').width;

//单独购买增值服务
class MerchantAddServices extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            merchantData:null,
            status:'content',
            refresh:false,
            servicesFeeData:null,      //资费信息
            checkinFeeData:null,        //入驻资费信息
            renewFeeData:null,        //续费资费信息
            promoterCode:'',
            bHavePromoter:false,
            havePayServicesList:[],             //已购买增值服务列表
            havePayServicesMap:{},             //已购买增值服务列表
            bShowAllServicesDes:false,      //展示所有服务描述
            servicesSelectMap:{},            //可购买增值服务Map
            servicesList:[],                  //可购买增值服务
            bShowDelMerchantInput: false, //企业注销验证码输入框
            verificationCode:'',
            loadFeeInfoStatus:'content',
        };

        this.promoterId = null;

        var params = this.props.navigation.state.params;
        this.defSelectServicesCode = [];   //默认选择的增值服务code列表[merchant.public.flow, merchant.live.record]
        this.defSelectServicesCodeMap = {};
        if (params && params.defSelectServicesCode){
            this.defSelectServicesCode = params.defSelectServicesCode;
            for (let i = 0; i < params.defSelectServicesCode.length; i++) {
                this.defSelectServicesCodeMap[params.defSelectServicesCode[i]] = true;
            }
        }

        // 增值服务，确定回调
        this.addServiceListFunc = null;
        if (params && params.addServiceListFunc){
            this.addServiceListFunc = params.addServiceListFunc;
        }

        //入驻:checkin，升级/续费:renew ,单独购买增值服务:addService
        this.type = 'addService';
        if (params && params.type){
            this.type = params.type;
        }

        //入驻，升级, 续费时要传的企业类型
        this.merchantType = '';
        if (params && params.merchantType){
            this.merchantType = params.merchantType;
        }
    }

    componentDidMount() {
        this.info();
    }

    componentWillUnmount() {
    }

    info = async () => {
        if (api.d.user) {
            this.setState({status:'loading'});

            let promoterId = null;
            //1、获取企业信息
            if (api.d.user.merchantCode && this.type !== 'checkin') {
                let pMerchantInfo = await checkinApi.getMerchantInfoAsync({merchantCode: api.d.user.merchantCode})
                if (pMerchantInfo) {
                    const {status, resultCode, message, data, success} = pMerchantInfo;
                    if (success) {
                        if (data) {
                            this.setState({merchantData:data});
                            //获取邀请码
                            if (data.promoterId && data.promoterId != '0') {
                                promoterId = data.promoterId;
                            }
                        }
                    }else {
                        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    }
                }
            }

            //2、获取推广员code
            if (promoterId && this.type !== 'checkin') {
                let pPersonalInfo = await checkinApi.personInfoAsync({userId: promoterId})
                if (pPersonalInfo) {
                    const {status, resultCode, message, data, success} = pPersonalInfo;
                    if (success) {
                        if(data){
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

            //3、获取可购买增值服务列表
            let services = [];
            var paramsMerchantStatus = {type: 'merchant'};
            if (this.merchantType) {
                paramsMerchantStatus.merchantType = this.merchantType;
            }
            let pMerchantStatus = await checkinApi.merchantPayServiceListAsync(paramsMerchantStatus)
            if (pMerchantStatus) {
                const {status, resultCode, message, data, success} = pMerchantStatus;
                if (success) {
                    services = data;
                    //默认勾选增值服务列表
                    let servicesSelectMap = this.getServicesDefSelect(services);
                    this.setState({servicesList: data, servicesSelectMap:servicesSelectMap});
                }else {
                    Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            }
            //4、获取资费详情
            this.loadFeeDataInfo();

            if (this.type !== 'checkin') {
                //初始化服务费用
                this.getHavePayServices();
            }

            this.setState({status:'content'});
        }
    }

    getHavePayServices = () => {
        if (api.d.user && api.d.user.merchantCode) {
            checkinApi.merchantHavePayServiceList({merchantCode:api.d.user.merchantCode},
                (status, resultCode, message, data)=>{
                    if (data && data.length) {
                        let map = {};
                        for (let i = 0; i < data.length; i++) {
                            map[data[i].serviceCode] = data[i];
                        }
                        this.setState({havePayServicesList:data, havePayServicesMap:map});
                    }
                });
        }
    }

    //获得默认勾选的服务
    getServicesDefSelect = (services) => {
        let servicesSelectMap = {};
        let selectAllNodes = [];
        for (let i = 0; i < services.length; i++) {
            let serviceCode = services[i].code;
            let ticketCode = services[i].ticketCode;
            if (this.defSelectServicesCode.length) {
                servicesSelectMap[serviceCode] = {ticketCode:ticketCode, isSelect:false, name:services[i].name, parent:services[i].parent};
                if (this.defSelectServicesCodeMap[serviceCode]) {
                    servicesSelectMap[serviceCode].isSelect = true;
                    //保存子项列表，勾选全部子项
                    if (services[i].nodes && services[i].nodes.length) {
                        selectAllNodes.push(services[i].nodes);
                    }
                }
            }else {
                // 365不默认勾选公域流量
                // if (renewFeeData.merchantType == CheckinConstant.personal365 && data[i].code == 'merchant.public.flow') {
                //     data[i].isSelect = false;
                // }else {
                //     data[i].isSelect = true;
                // }
                servicesSelectMap[serviceCode] = {ticketCode:ticketCode, isSelect:false, name:services[i].name, parent:services[i].parent};
            }
        }
        for (let i = 0; i < selectAllNodes.length; i++) {
            let nodes = selectAllNodes[i];
            for (let j = 0; j < nodes.length; j++) {
                let code = nodes[j].code;
                if (servicesSelectMap[code]) {
                    servicesSelectMap[code].isSelect = true;
                }
            }

        }
        return servicesSelectMap;
    }

    loadFeeDataInfo = () => {
        //增值服务资费列表
        let params = {
            promoterCode:this.state.promoterCode,
        };
        let servicesParams = [];
        let servicesList = this.getServicesList();
        for (let i = 0; i < servicesList.length; i++) {
            let code = servicesList[i].code;
            let data = {code:code};
            if (this.state.servicesSelectMap[code] && this.state.servicesSelectMap[code].ticketCode) {
                data.ticketCode = this.state.servicesSelectMap[code].ticketCode;
            }else {
                data.ticketCode = '';
            }
            servicesParams.push(data);
        }
        if (servicesParams.length) {
            params.services = util.jsonStringify(servicesParams);
        }
        if (this.type == 'checkin') {
            //入驻费用列表
            params.merchantType = this.merchantType;
            checkinApi.merchantPayCheckInInfo(params, this.ticketCheckInListSuccess, this.ticketCheckInListError);
        }else if (this.type == 'renew') {
            //入驻费用列表
            params.merchantType = this.merchantType;
            checkinApi.merchantRenewFeeInfo(params, this.RenewFeeInfoSuccess, this.RenewFeeInfoError);
        }else{
            checkinApi.merchantServicesFeeInfo(params, this.ServicesFeeInfoSuccess, this.ServicesFeeInfoError);
        }
    }

    //入驻费用
    ticketCheckInListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({checkinFeeData:data});
        }
        this.setState({loadFeeInfoStatus:'content', status:'content'});
    }

    ticketCheckInListError = (status, resultCode, message, data) => {
        if (status == '500') {
            this.setState({loadFeeInfoStatus: 'error', status: 'content'});
        }
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    RenewFeeInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({renewFeeData:data});
        }
        this.setState({loadFeeInfoStatus:'content', status:'content'});
    }

    RenewFeeInfoError = (status, resultCode, message, data) => {
        if (status == '500') {
            this.setState({loadFeeInfoStatus: 'error', status: 'content'});
        }
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    //增值服务费用
    ServicesFeeInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({servicesFeeData: data});
        }
        this.setState({loadFeeInfoStatus:'content', status:'content'});
    }

    ServicesFeeInfoError = (status, resultCode, message, data) => {
        if (status == '500') {
            this.setState({loadFeeInfoStatus: 'error', status: 'content'});
        }
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    bizUserMerchantPaySuccess = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        DeviceEventEmitter.emit('pastDuePay');
        Toast.show('提交成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.exitView();
        // this.info();
    }
    bizUserMerchantPayError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    setPromotionManualCode = (ticketCode) => {
        this.setState({promoterCode:ticketCode},this.loadFeeDataInfo);
    }

    setTicketCode = (ticketCode, servicesList) => {
        for (let i = 0; i < servicesList.length; i++) {
            let code = servicesList[i].code;
            if (this.state.servicesSelectMap[code]) {
                this.state.servicesSelectMap[code].ticketCode = servicesList[i].ticketCode;
            }
        }
        this.setState({servicesSelectMap:this.state.servicesSelectMap}, this.loadFeeDataInfo);
    }

    selectService = (selectCode) => {
        let selectData = this.state.servicesSelectMap[selectCode];
        //多选
        if (selectData) {
            let parent = selectData.parent;
            selectData.isSelect = !selectData.isSelect;
            if (selectData.isSelect) {
                //打勾的是子项，判断是否勾完同级子项，勾完则父项打勾
                if (parent) {
                    let isAll = true;
                    for (let code in this.state.servicesSelectMap) {
                        if (this.state.servicesSelectMap[code].parent == parent) {
                            if (!this.state.servicesSelectMap[code].isSelect) {
                                isAll = false;
                                break;
                            }
                        }
                    }
                    if (isAll && this.state.servicesSelectMap[parent]) {
                        this.state.servicesSelectMap[parent].isSelect = true;
                    }
                }else {
                    //打勾的是父项，子项全部打勾
                    for (let code in this.state.servicesSelectMap) {
                        if (this.state.servicesSelectMap[code].parent == selectCode) {
                            this.state.servicesSelectMap[code].isSelect = true;
                        }
                    }
                }
            }else {
                // 取消勾选子项
                if (parent) {
                    if (this.state.servicesSelectMap[parent].isSelect) {
                        this.state.servicesSelectMap[parent].isSelect = false;
                    }
                }
            }
        }
        this.setState({servicesSelectMap: this.state.servicesSelectMap}, this.loadFeeDataInfo);
    }

    openServicesDetail = (code) => {
        if (this.serviceDetailRef) {
            this.serviceDetailRef.show(code);
        }
    }

    openTicketInputPage = () => {
        let servicesList = this.getServicesList();
        for (let i = 0; i < servicesList.length; i++) {
            let code = servicesList[i].code;
            if (this.state.servicesSelectMap[code] && this.state.servicesSelectMap[code].ticketCode) {
                servicesList[i].ticketCode = this.state.servicesSelectMap[code].ticketCode;
            }else {
                servicesList[i].ticketCode = '';
            }
        }
        this.openView('MerchantEnterTicket', {onPress:this.setTicketCode, servicesList:servicesList, ticketCodeOp:'services'});
    }

    getSelectServicesList = (services, selectMap) => {
        let list = [];
        if (services) {
            let servicesList = services;
            for (let i = 0; i < servicesList.length; i++) {
                let servicesItem = servicesList[i];
                let code = servicesList[i].code;
                //第一级的增值服务
                if (selectMap[code] && servicesItem.level == 0) {
                    if (servicesItem.nodes && servicesItem.nodes.length && !selectMap[code].isSelect) {
                        //大项不勾选，有子项的话，子项全选则选大项
                        let isAll = true;
                        let subList = [];
                        for (let subIndex = 0; subIndex < servicesItem.nodes.length; subIndex++) {
                            let subCode = servicesItem.nodes[subIndex].code;
                            if (!selectMap[subCode].isSelect) {
                                isAll = false;
                            }else {
                                subList.push(servicesItem.nodes[subIndex]);
                            }
                        }
                        if (isAll) {
                            list.push(servicesItem);
                        }else {
                            list = list.concat(subList);
                        }
                    }else if (selectMap[code].isSelect) {
                        //无子项
                        list.push(servicesItem);
                    }
                }
            }
        }
        return list;
    }

    getFeeData = () => {
        let feeData = null;
        if (this.type == 'checkin') {
            feeData = this.state.checkinFeeData;
        }else if (this.type == 'renew') {
            feeData = this.state.renewFeeData;
        }else {
            feeData = this.state.servicesFeeData;
        }
        return feeData;
    }

    getServicesList = () => {
        let list = [];
        if (this.state.servicesList.length) {
            list = this.getSelectServicesList(this.state.servicesList, this.state.servicesSelectMap);
        }
        return list;
    }

    cancelBtnCom = () => {
        if (this.noticeTip) {
            this.noticeTip.subRedContent("注意：付费入驻企业注销后入驻时间将被取消，入驻费不予退回，且不可恢复！");
            this.noticeTip.show("注销企业", "注销企业不可逆，请谨慎操作，注销后企业数据、企业相关内容将被清除！", "取消", "确定", this.btnCheckoutCaptchaRequest, () => {
                this.noticeTip.close();
            })
        }
    }

    btnCheckoutCaptchaRequest = () => {
        this.setState({status:'loading'})
        api.bizMerchantCheckoutCaptcha(this.loadCaptchaSuccess, this.loadCaptchaError);
    };

    loadCaptchaSuccess = (status, resultCode, message, data) => {
        this.setState({status:'content'})
        if (Platform.OS === 'ios') {

            AlertIOS.prompt('请输入验证码', '验证码已通过短信形式发送至您的手机，请耐心等待',
                [
                    {
                        text: '取消',
                        onPress: () => console.log('Cancel Pressed'), style: 'cancel'
                    },
                    {
                        text: '确定',
                        onPress: text => this.AlertDetermine(text)
                    },
                ])

        } else {
            this.setState({ bShowDelMerchantInput: true });
        }
    };

    loadCaptchaError = (status, resultCode, message, data) => {
        this.setState({status:'content'})
        Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    };

    AlertDetermine = (text) => {
        api.bizMerchantCheckout(text, this.CheckoutloadSuccess, this.CheckoutloadError);
    };

    CheckoutloadSuccess = (status, resultCode, message, data) => {
        imUtil.dissolutionChatting();
        // 刷新名片列表
        DeviceEventEmitter.emit('MainCardRefresh', null);
        Toast.show('取消入驻成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        api.profile();
        MessagePushServiceReceive.messageReq();
        this.exitView();
    };

    CheckoutloadError = (status, resultCode, message, data) => {
        Toast.show('取消入驻失败 ' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    };

    btnSubmit = () => {
        if (this.addServiceListFunc) {
            let list = this.getServicesList();
            //返回已选中的增值服务
            this.addServiceListFunc(list);
            this.exitView();
        }else {
            let list = this.getServicesList();
            if (list.length == 0) {
                Toast.show('请选择要购买的增值服务', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }

            //是否勾选阅读协议
            var bRead = false;
            if (this.checkBoxRef) {
                bRead = this.checkBoxRef.getCurSelectStatus();
            }
            if (!bRead) {
                let protocolString = '';
                if (this.state.servicesFeeData && this.state.servicesFeeData.protocol) {
                    protocolString = '、《购买合同协议》';
                }
                Toast.show('同意《掌创人生工具包服务协议》' + protocolString + '后方可购买', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
            this.dataIssue();
        }
    }

    dataIssue = () => {
        var params = {};
        if (!this.state.servicesFeeData) {
            return;
        }

        var promoterCode = this.state.promoterCode && this.state.promoterCode.length > 0 ? this.state.promoterCode : null;
        params.promoterCode = promoterCode;
        if (this.state.servicesList.length) {
            let servicesParams = [];
            let servicesList = this.getServicesList();
            for (let i = 0; i < servicesList.length; i++) {
                let code = servicesList[i].code;
                let data = {code:code};
                if (this.state.servicesSelectMap[code].ticketCode) {
                    data.ticketCode = this.state.servicesSelectMap[code].ticketCode;
                }
                servicesParams.push(data);
            }
            if (servicesParams.length) {
                params.services = util.jsonStringify(servicesParams);
            }
        }

        //第三方支付
        if(this.thirdPay){
            this.thirdPay.setPrice(this.state.servicesFeeData.fee);
            this.thirdPay.paySubmit('service',params);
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

    getTitleBackgroundView = () => {
        let ImageBg = <Image style={[styles.absolute, {width:'100%', height:'100%'}]} source={require('./img/add_services_bg.png')}/>

        return (
            <View style={{width:'100%', height:Display.w1(240)}}>
                {ImageBg}
            </View>
        );
    }

    getServicesListItemView = (data, key) => {
        let select = false;
        let servicesItem = data;
        let code = data.code
        if (this.state.servicesSelectMap[code] && this.state.servicesSelectMap[code].isSelect) {
            select = true;
        }
        let priceStr = '' ;
        if (this.state.promoterCode && this.state.promoterCode.length) {
            priceStr += servicesItem.feep ? util.fen2yuan(servicesItem.feep, true):'';
        }else {
            priceStr += servicesItem.fee ? util.fen2yuan(servicesItem.fee, true):'';
        }
        priceStr += servicesItem.timeText ? servicesItem.timeText :"";

        let isHad = false;
        if (this.state.havePayServicesMap[code]) {
            isHad = true;
        }

        return (
            <TouchableOpacity key={'' + key} activeOpacity={1} onPress={()=>{ this.selectService(code); }}
                              style={[styles.editLine, {
                                  marginTop: key === 0 ? Display.w1(8) : Display.w1(12),
                                  marginLeft: Display.w1(16),
                                  width: Display.w1(313),
                                  height: Display.w1(38),
                                  paddingHorizontal: Display.w1(16)
                              }]}
            >
                <Image style={[styles.absolute, {width:Display.w1(313), height:Display.w1(38), resizeMode:'contain'}]} source={require('./img/valueAddBg.png')}/>
                {
                    select ?
                        <Image style={{width:Display.w1(16), height:Display.w1(16)}} source={require('./img/icon_checkbox.png')}/>
                        :
                        <Image style={{width:Display.w1(16), height:Display.w1(16)}} source={require('./img/icon_checkbox_e.png')}/>
                }
                <TextView style={{fontSize:14, color:'#321503', marginLeft:Display.w1(8)}}>{servicesItem.name} {priceStr}</TextView>
                <View style={styles.flex}/>
                <TextView style={{fontSize:11, color:'#321503'}} onPress={()=>{ this.openServicesDetail(code); }}>{'详情>'}</TextView>
                {
                    isHad ?
                        <Image style={[styles.absolute, {right:Display.w1(80), top:0, height:'100%', resizeMode:'contain'}]} source={require('./img/icon_had.png')}/>
                        :null
                }
            </TouchableOpacity>
        );
    }

    getServicesListView = () => {
        let list = [];
        let servicesList = this.state.servicesList;
        for (let i = 0; i < servicesList.length; i++) {
            list.push(this.getServicesListItemView(servicesList[i], i));
        }

        return (
            <View style={{width:Display.w1(343), marginTop:-Display.w1(68), marginLeft:Display.w1(16), backgroundColor:'#fff', borderRadius:8, paddingVertical:Display.w1(12)}}>
                <View style={[styles.editLine, {marginLeft:Display.w1(12)}]}>
                    <TextView style={{fontSize:14, color:'#37424D', fontWeight:'500'}}>{'增值服务'}</TextView>
                </View>
                {list}
                <TextView style={{fontSize:11, color:'#a0a0a0', marginTop:Display.w1(8), marginLeft:Display.w1(12)}}>{'*可同时选择多个增值服务包'}</TextView>
            </View>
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

    getFeeInfoView = () => {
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

        let payTextView = <TextView style={{fontSize:14,color:"#37424D", marginLeft:Display.w1(8)}}>{'支付方式'}</TextView>
        let payIconView = <Image source={require('../img/mine/wallet/payType.png')} style={{width:Display.w1(20),height:Display.w1(20)}}></Image>

        let serviceFeeViewList = [];
        let feeData = this.getFeeData();
        if (feeData && feeData.list) {
            for (let i = 0; i < feeData.list.length; i++) {
                serviceFeeViewList.push(
                    <View style={[styles.editLine, {marginTop:i == 0 ? Display.w1(16) : Display.w1(12)}]} key={''+i}>
                        <TextView style={{fontSize:12, color:'#37424D'}}>{feeData.list[i].name}</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:11, color:'#808080'}}>{'¥' + util.fen2yuan(feeData.list[i].fee, true) + feeData.list[i].text}</TextView>
                    </View>
                );
            }
        }
        var checkInValue = '';
        var checkInStr = '--';
        if (feeData) {
            checkInValue = util.fen2yuan(feeData.fee, true);
            checkInStr = feeData.text;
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
                {
                    !this.addServiceListFunc ?
                        <View>
                            <TextView style={{fontSize:14, color:'#37424D', fontWeight:'500', marginTop:Display.w1(12), marginBottom:Display.w1(4)}}>缴费信息</TextView>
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
                                    <TextView style={{fontSize:14, color:"#37424D", marginLeft:Display.w1(8)}}>使用充值券</TextView>
                                    <View style={styles.flex}/>
                                    <ArrowRight stroke={'#c7c7c7'}/>
                                </View>
                            </TouchableOpacity>
                            {/*支付方式*/}
                            {
                                feeData ?
                                    <ThirdPartyPayItem ref={(ref)=>{this.thirdPay = ref;}} routeName={"MerchantAddServices"} showIcon={true}
                                                       successCallback={this.bizUserMerchantPaySuccess}
                                                       errorCallback={this.bizUserMerchantPayError} selectTypeFunc={()=>{this.setState({status:this.state.status});}}
                                                       setLoadStatus = {(status)=>{this.setState({status:status})}}
                                                       width={'100%'} height={Display.w1(40)} iconView={payIconView} textView={payTextView}
                                    />
                                    :null
                            }
                            <View style={{height:1, marginTop:Display.w1(11), backgroundColor:'#eee'}}/>
                        </View>
                        :null
                }
                <View style={[styles.editLine, {marginTop:Display.w1(12)}]}>
                    <TextView style={{fontSize:14, color:"#37424D", fontWeight:'500'}}>缴费金额</TextView>
                </View>
                {
                    this.state.loadFeeInfoStatus == 'error' ?
                        <TouchableOpacity style={[styles.centerView, {width:'100%', height:Display.w1(100)}]} onPress={press.onPress(this.loadFeeDataInfo)}>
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

    renderContentView = () => {
        let btnText = '';
        if (!this.addServiceListFunc) {
            if (this.state.havePayServicesList && this.state.havePayServicesList.length) {
                btnText = '立即续费增值服务';
            }else {
                btnText = '立即开通增值服务';
            }
        }else {
            btnText = '确定';
        }

        return (
            <View style={[styles.container]}>
                <ScrollView style={[{backgroundColor:'#f4f4f4'}]}
                            showsVerticalScrollIndicator={false}
                            onScroll={this._onScroll}
                >
                    {this.getTitleBackgroundView()}
                    {this.getServicesListView()}
                    {this.getCheckinInfoView()}
                    {this.getFeeInfoView()}
                    <View style={{height:Display.w1(24)}}/>
                    {
                        !this.addServiceListFunc ?
                            <View style={[styles.line, styles.centerView, {marginBottom:Display.w1(12)}]}>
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
                                {
                                    this.state.servicesFeeData && this.state.servicesFeeData.protocol ?
                                        <React.Fragment>
                                            <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>、</TextView>
                                            <TouchableOpacity onPress={press.onPress( ()=> {this.openView('HtmlContent',{content:{url:this.state.servicesFeeData.protocol}})} )}>
                                                <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>《购买合同协议》</TextView>
                                            </TouchableOpacity>
                                        </React.Fragment>
                                        :null
                                }
                            </View>
                            :null
                    }
                    <TouchableOpacity style={{marginLeft:Display.w1(16)}} onPress={press.onPress(this.btnSubmit)}>
                        <ImageBackground style={[styles.centerView, {width:Display.w1(343), height:Display.w1(44)}]} source={require('./img/btn_services_pay_bg.png')}>
                            <TextView style={{fontSize:16, color:'#321503', fontWeight:'500'}}>{btnText}</TextView>
                        </ImageBackground>
                    </TouchableOpacity>
                    {
                        !this.addServiceListFunc ?
                            <View style={[styles.centerView, { width: '100%' }]}>
                                <TouchableOpacity style={{ marginTop: Display.w1(42), marginBottom: Display.w1(8) }} onPress={press.onPress(this.cancelBtnCom)}>
                                    <TextView style={{
                                        fontSize: 10,
                                        color: '#D8D8D8',
                                        textDecorationLine: 'underline'
                                    }}>注销企业</TextView>
                                </TouchableOpacity>
                            </View>
                            :null
                    }
                    <View style={{height:Display.w1(24)}}/>
                </ScrollView>
                <MerchantServicesDetailView ref={(ref)=>{ this.serviceDetailRef = ref; }}/>
                <PopupTips ref={(ref) => {
                    this.noticeTip = ref
                }}></PopupTips>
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
                    routerType={SwitchConstant.ADD_SERVICES}
                    navigation={this.props.navigation}/>
                {
                    this.state.bShowDelMerchantInput ?
                        <View style={[styles.centerView, {
                            position: 'absolute',
                            backgroundColor: '#8F8F8F60',
                            width: '100%',
                            height: '100%'
                        }]}>
                            <View style={[styles.middle, {
                                backgroundColor: '#fff',
                                borderRadius: 6,
                                width: Display.w1(320)
                            }]}>
                                <TextView style={{
                                    fontSize: 14,
                                    color: '#323232',
                                    marginTop: Display.w1(10),
                                    fontWeight: '400'
                                }}>请输入验证码</TextView>
                                <TextView style={{
                                    fontSize: 12,
                                    color: '#323232',
                                    marginTop: Display.w1(10)
                                }}>验证码已通过短信形式发送至您的手机，请耐心等待</TextView>
                                <View style={[styles.centerView, { borderWidth: 1, marginTop: Display.w1(10) }]}>
                                    <TextInput onChangeText={(content) => {
                                        this.setState({ verificationCode: content })
                                    }}
                                               placeholder="请填写验证码" underlineColor='#32323200'
                                               keyboardType="numeric"
                                               placeholderTextColor={"#a0a0a0"}
                                               textAlignVertical='top'
                                               autoFocus={false}
                                               multiline={true}
                                               style={[{
                                                   width: Display.w1(250),
                                                   height: Display.w1(40),
                                                   fontSize: 14,
                                                   color: '#323232'
                                               }]}
                                               value={this.state.verificationCode} />
                                </View>
                                <View style={[styles.line, {
                                    height: Display.w1(40),
                                    marginTop: Display.w1(15),
                                    marginBottom: Display.w1(10),
                                    width: '100%'
                                }]}>
                                    <View style={[styles.flex, styles.centerView]}>
                                        <TouchableOpacity style={[styles.centerView, {
                                            backgroundColor: '#a0a0a0',
                                            width: Display.w(350),
                                            height: 30,
                                            borderRadius: 3
                                        }]} onPress={press.onPress(this.AlertDetermine, this.state.verificationCode)}>
                                            <TextView style={{ color: '#ffffff' }}>确定</TextView>
                                        </TouchableOpacity>
                                    </View>
                                    <View style={[styles.flex, styles.centerView]}>
                                        <TouchableOpacity style={[styles.centerView, {
                                            backgroundColor: '#a0a0a0',
                                            width: Display.w(350),
                                            height: 30,
                                            borderRadius: 3
                                        }]} onPress={press.onPress(() => {
                                            this.setState({ bShowDelMerchantInput: false, verificationCode: '' });
                                        })}>
                                            <TextView style={{ color: '#ffffff' }}>取消</TextView>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>
                        </View> : null
                }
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

export default MerchantAddServices;
