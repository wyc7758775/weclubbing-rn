'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, TouchableOpacity, Dimensions, DeviceEventEmitter, StyleSheet, Text, Image} from 'react-native';
import Toast from "react-native-root-toast";
import styles from "../core/styles";
import NavView from '../core/NavView';
import util from '../core/util';
import press from "../core/press";
import api from "../core/api"
import UserView from "../core/UserView";
import Display from "../core/Display";

import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview/index";
import ScrollView from "../component/scrollview/index";
import ArrowRight from "../component/ArrowRight";
import ImageCache from "../component/ImageCache";
import CheckBoxButton from "../component/CheckBoxButton";
import ModelAlert from "../component/ModelAlert";

import ThirdPartyPayItem from "../thirdpartypay/ThirdPartyPayItem";

import checkinApi from "./services/checkinApi";
import CheckinConstant from "./CheckinConstant";
import IndustryConstant from "../industry/IndustryConstant";
import MerchantServicesListView from "./moduleView/MerchantServicesListView";
import MerchantServicesDetailView from "./moduleView/MerchantServicesDetailView";
import CheckinRuleDetailView from "./moduleView/CheckinRuleDetailView";
import PayWaySelect from "./moduleView/PayWaySelect";
import MerchantCheckinInfoView from "./moduleView/MerchantCheckinInfoView";
import QuickButton from "../switch/QuickButton";
import SwitchConstant from "../switch/constant";
import QuickNavigation from "../switch/QuickNavigation";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//企业续费
class MerchantRenew extends NavView {

    constructor(props) {
        super(props);


        this.ticketCode = '';
        var params = this.props.navigation.state.params;
        if (params && params.ticketCode != null && params.ticketCode != undefined){
            this.ticketCode = params.ticketCode;
        }

        let servicesList = [];
        if (params && params.increaseServiceCode !== null && params.increaseServiceCode !== undefined && params.increaseServiceName){
            servicesList.push({code:params.increaseServiceCode, ticketCode:this.ticketCode, name:params.increaseServiceName});
        }

        this.state = {
            merchantData:null,
            status:'content',
            refresh:false,
            renewFeeData:null,      //续费资费信息
            promoterCode:'',
            bHavePromoter:false,
            servicesList:servicesList,        //增值服务列表,用户可随意购买增值服务
            havePayServicesList:[],             //已购买增值服务列表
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
            this.setState({status:'loading'});
            api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
            //先拿增值服务列表，再拿费用列表
            this.initServiceList();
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
                    this.setState({servicesList: data}, this.loadRenewFeeInfo);
                }
            }
        );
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

    loadRenewFeeInfo = () => {
        //续费资费列表
        let params = {
            promoterCode:this.state.promoterCode,
            ticketCode:this.ticketCode,
        };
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
        checkinApi.merchantRenewFeeInfo(params, this.RenewFeeInfoSuccess, this.RenewFeeInfoError);
    }

    RenewFeeInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            if (data.services) {
                //资费信息里无该增值服务的话不能购买
                let servicesList = [];
                for (let i = 0; i < this.state.servicesList.length; i++) {
                    for (let j = 0; j < data.services.length; j++) {
                        if (data.services[j].code == this.state.servicesList[i].code) {
                            let services = this.state.servicesList[i];
                            servicesList.push(services);
                            break;
                        }
                    }
                }
                this.setState({servicesList:servicesList});
            }
            this.setState({renewFeeData:data});
        }
        this.setState({status:'content'});
    }

    RenewFeeInfoError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        // console.warn('resultCode:'+resultCode)
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({merchantData:data});
            //获取邀请码
            if (data.promoterId && data.promoterId != '0') {
                api.personalInfo(data.promoterId, this.infoSuccess, this.infoError);
            }
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    infoSuccess = (status, resultCode, message, data) => {
        if(data){
            var bHavePromoter = false;
            if (data.promoterCode) {
                bHavePromoter = true;
                this.setState({promoterCode:data.promoterCode, bHavePromoter:bHavePromoter},this.loadRenewFeeInfo)
            }else{
                this.setState({bHavePromoter:bHavePromoter},this.loadRenewFeeInfo)
            }
        }
    };

    infoError = (status, resultCode, message, data) => {
        Toast.show('获取推广人信息失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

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
        this.setState({promoterCode:ticketCode},this.loadRenewFeeInfo);
    }

    setTicketCode = (ticketCode, servicesList) => {
        ticketCode = ticketCode ? ticketCode: "";
        if (this.ticketCode != ticketCode) {
            this.ticketCode = ticketCode;
        }
        // else {
        //     return;
        // }

        this.setState({servicesList:servicesList}, this.loadRenewFeeInfo);
    }

    selectService = (index) => {
        if (this.state.servicesList && this.state.servicesList[index]) {
            if (this.state.servicesList[index].isSelect) {
                this.state.servicesList[index].isSelect = false;
            }else {
                this.state.servicesList[index].isSelect = true;
            }
            this.setState({servicesList:this.state.servicesList}, this.loadRenewFeeInfo);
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

    openTicketInputPage = () => {
        let servicesList = [];
        if (this.state.servicesList) {
            for (let i = 0; i < this.state.servicesList.length; i++) {
                if (this.state.servicesList[i].isSelect) {
                    servicesList.push(this.state.servicesList[i]);
                }
            }
        }
        this.openView('MerchantEnterTicket', {onPress:this.setTicketCode, ticketCode:this.ticketCode, servicesList:servicesList, ticketCodeOp:'renew'});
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

        this.dataIssueCheckProtocol();
    }

    dataIssueCheckProtocol = () => {
        if (this.state.servicesList && this.state.servicesList.length) {
            //是否勾选阅读协议
            var bRead = false;
            if (this.checkBoxRef) {
                bRead = this.checkBoxRef.getCurSelectStatus();
            }
            if (!bRead) {
                Toast.show('同意《掌创人生工具包服务协议》后方可续费', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
        }

        //有资费协议先展示资费协议
        if (this.state.renewFeeData && this.state.renewFeeData.protocol) {
            this.openView('MerchantEnterProtocol', {protocol:this.state.renewFeeData.protocol, checkinFunc:this.dataIssue, sureText:'确定并续费'});
            return;
        }else {
            this.dataIssue();
        }
    }

    dataIssue = () => {
        var params = {};
        if (!this.state.renewFeeData) {
            return;
        }

        var promoterCode = this.state.promoterCode && this.state.promoterCode.length > 0 ? this.state.promoterCode : null;
        var ticketCode = this.ticketCode && this.ticketCode.length > 0 ? this.ticketCode : null;
        params.type = this.state.renewFeeData.type;
        params.ticketCode = ticketCode;
        params.promoterCode = promoterCode;
        params.merchantType = this.state.renewFeeData.merchantType;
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
        if(this.thirdPay){
            if (this.payWayRef && this.payWayRef.getCurSelectPayWay()) {
                if (this.payWayRef.getCurSelectPayWay() == CheckinConstant.stepOnlineMore || this.payWayRef.getCurSelectPayWay() == CheckinConstant.stepDeposit) {
                    this.thirdPay.setPrice(this.state.renewFeeData.stepFee);
                } else {
                    this.thirdPay.setPrice(this.state.renewFeeData.fee);
                }
                params.stepType = this.payWayRef.getCurSelectPayWay();
            }
            this.thirdPay.paySubmit('renew',params);
        }else{
            Toast.show('支付通道暂不能使用！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    getMerchantInfoView = () => {
        if (!this.state.merchantData) {
            return null;
        }

        let headimg = util.getMerchantInfoHeadimg(this.state.merchantData);

        var distance = util.distance(this.state.merchantData.lng, this.state.merchantData.lat, api.d.lng, api.d.lat);
        var country = this.state.merchantData.hotRankLocal ? this.state.merchantData.hotRankLocal:"";
        var tagRank = this.state.merchantData.tagRankLocal ? this.state.merchantData.tagRankLocal:"";

        return (
            <View style={[styles.editLine, {width:Display.w1(343), marginTop:Display.w1(12), marginLeft:Display.w1(16), backgroundColor:'#fff', borderRadius:8, paddingHorizontal:Display.w1(10), paddingVertical:Display.w1(16)}]}>
                {
                    headimg ?
                        <ImageCache width={Display.w1(72)} height={Display.w1(72)} borderRadius={4} source={api.toSource(headimg)}/>
                        :<View style={{width:Display.w1(72), height:Display.w1(72), borderRadius:4, backgroundColor:'#f6f6f6'}}/>
                }
                <View style={{marginLeft:Display.w1(8)}}>
                    <View style={[styles.editLine]}>
                        <TextView style={{fontSize:14, color:'#323232', fontWeight:'500', maxWidth:Display.w1(180)}} numberOfLines={1}>{this.state.merchantData.name}</TextView>
                        {
                            this.state.renewFeeData && this.state.renewFeeData.merchantType == CheckinConstant.channel ?
                                <Image style={{width:Display.w1(24), height:Display.w1(12)}} source={require('./img/channel_icon.png')}/>:null
                        }
                        {
                            this.state.renewFeeData && this.state.renewFeeData.merchantType == CheckinConstant.ultimate ?
                                <Image style={{width:Display.w1(24), height:Display.w1(12)}} source={require('./img/ultimate_icon.png')}/>:null
                        }
                    </View>
                    <View style={styles.flex}/>
                    <View style={[styles.editLine]}>
                        <Image style={{width:Display.w1(12), height:Display.w1(12), tintColor:'#A0A0A0'}} source={require('../img/fire.png')}/>
                        <TextView style={{fontSize:11, color:'#A0A0A0', marginLeft:Display.w1(4)}}>{this.state.merchantData.hot ? util.numChangeAuto(this.state.merchantData.hot) : 0}</TextView>
                        <Image style={{width:Display.w1(12), height:Display.w1(12), tintColor:'#A0A0A0', marginLeft:Display.w1(10)}} source={require('../img/icon/location.png')}/>
                        <TextView style={{fontSize:11, color:'#A0A0A0', marginLeft:Display.w1(4)}}>{distance}</TextView>
                    </View>
                    <View style={[styles.editLine]}>
                        <TextView style={{color: "#A0A0A0", fontSize:11}}>本地排名{country}</TextView>
                        <View style={{width:1, height:Display.w1(12), backgroundColor:'#EEEEEE', marginLeft:Display.w1(4), marginRight:Display.w1(4)}}/>
                        <TextView style={{color: "#A0A0A0", fontSize:11}}>行业排名{tagRank}</TextView>
                    </View>
                </View>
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

        let thirdPard = <ThirdPartyPayItem ref={(ref)=>{this.thirdPay = ref;}} routeName={"MerchantRenew"} showIcon={true}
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
            if (this.state.renewFeeData.merchantType == 'merchant') {
                merchantTypeName = '企业';
            }else if (this.state.renewFeeData.merchantType == 'channel') {
                merchantTypeName = '品牌厂家';
            }else if (this.state.renewFeeData.merchantType == 'ultimate') {
                merchantTypeName = util.UltimateStringName;
            }else {
                merchantTypeName = CheckinConstant.getCheckinTypeStr().merchantName;
            }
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
        if (this.state.renewFeeData) {
            checkInValue = util.fen2yuan(this.state.renewFeeData.fee, true);
            checkInStr = this.state.renewFeeData.text;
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
                <TextView style={{fontSize:14, color:'#37424D', fontWeight:'500', marginTop:Display.w1(12), marginBottom:Display.w1(4)}}>续费信息</TextView>
                <View style={[styles.editLine, {height:Display.w1(40)}]}>
                    <TextView style={{fontSize:14, color:'#37424D'}}>续费{merchantTypeName}</TextView>
                    <View style={styles.flex}/>
                    {
                        this.state.renewFeeData ?
                            <TextView style={{fontSize:14, color:'#37424D'}}>¥{util.fen2yuan(this.state.renewFeeData.fee, true) + this.state.renewFeeData.text}</TextView>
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
                    <TextView style={{fontSize:14, color:"#37424D", fontWeight:'500'}}>续费金额</TextView>
                </View>
                {serviceFeeViewList}
                <View style={[styles.editLine, {marginTop:Display.w1(16), height:Display.w1(40), marginBottom:Display.w1(12)}]}>
                    <Image style={{width:Display.w1(19), height:Display.w1(19)}} source={require('./img/icon_price.png')}/>
                    <TextView style={{fontSize:14, color:'#37424D', marginLeft:Display.w1(8)}}>总计</TextView>
                    <View style={styles.flex}/>
                    <TextView style={{fontSize:24, color:global_mainColor.mainColor,marginTop:Display.w1(-8)}}><Text style={{fontSize:12, color:global_mainColor.mainColor}}>¥</Text>{checkInValue}</TextView>
                    <TextView style={{fontSize:14, color:'#a0a0a0', marginLeft:5}}>{checkInStr}</TextView>
                </View>
            </View>
        );
    }

    renderContentView = () => {
        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={'企业续费'} rightView={
                    <QuickButton callBack={()=>{
                        if(this.quickNRef){
                            this.quickNRef.showQuick();
                        }
                    }}/>
                }/>
                <ScrollView style={[{backgroundColor:global_mainColor.backgroundColor}]}>
                    {this.getMerchantInfoView()}
                    {this.getCheckinInfoView()}
                    <MerchantServicesListView servicesList={this.state.servicesList}
                                              promoterCode={this.state.promoterCode}
                                              onPressSelect={this.selectService}
                                              onPressServicesDetail={this.openServicesDetail}
                    />
                    {this.getRenewInfoView()}
                    <View style={[styles.line, styles.centerView, {marginTop:Display.w1(12)}]}>
                        <TouchableOpacity onPress={press.onPress(this.openRuleDetail)}>
                            <TextView style={{fontSize:11, color:'#37424D'}}>入驻规则细则</TextView>
                        </TouchableOpacity>
                        <Image style={{resizeMode:"contain",width:Display.w1(6), marginLeft:Display.w1(4), tintColor:'#37424D'}} source={require("../img/icon/icon_right.png")}></Image>
                    </View>
                    <TouchableOpacity style={[styles.centerView, {backgroundColor:global_mainColor.mainColor, marginTop:Display.w1(12), marginLeft:Display.w1(16), width:Display.w1(343), height:Display.w1(44), borderRadius:22}]}
                                      onPress={press.onPress(this.btnSubmit)}
                    >
                        <TextView style={{fontSize:16, color:'#fff'}}>确定续费</TextView>
                    </TouchableOpacity>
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
                                <TouchableOpacity onPress={press.onPress( ()=> {this.openView('HtmlContent',{content:{url:IndustryConstant.link_services, title:'掌创人生工具包服务协议'}})} )}>
                                    <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>《掌创人生工具包服务协议》</TextView>
                                </TouchableOpacity>
                            </View>
                            :
                            null
                    }
                    <View style={{height:Display.w1(24)}}/>
                </ScrollView>
                <ModelAlert ref={(ref)=>{ this.alertRef = ref; }} title={'提示'}/>
                <MerchantServicesDetailView ref={(ref)=>{ this.serviceDetailRef = ref; }}/>
                <CheckinRuleDetailView ref={(ref)=>{ this.checkinRuleDetailRef = ref; }}/>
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

export default MerchantRenew;

const viewStyles = StyleSheet.create({
    hideStyles: {
        position:'absolute',
        top:-screenH*2,
    },
});