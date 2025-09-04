'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, Image, Text, TouchableOpacity, Dimensions, PixelRatio, Platform, BackHandler,DeviceEventEmitter} from 'react-native';

import PropTypes from 'prop-types';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";
import api from "../core/api"
import constant from "../core/constant";
import Display from "../core/Display";
import util from "../core/util";
import UserView from "../core/UserView";
import ScrollView from "../component/scrollview";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import ArrowRight from "../component/ArrowRight";
import MultiView from "../component/multiview";
import ButtonText from "../component/ButtonText";
import ArrowLeft from "../component/ArrowLeft";
import ModelAlert from "../component/ModelAlert";
import CheckBoxButton from "../component/CheckBoxButton";
import AnimatedBottomView from "../component/AnimatedBottomView";

import IndustryConstant from "../industry/IndustryConstant";
import CheckinConstant from "./CheckinConstant";
import checkinApi from "./services/checkinApi";
import PaymentStepInfo from "./PaymentStepInfo";

import CheckinBasicInfoView from "./moduleView/CheckinBasicInfoView";
import CheckinCardInfoView from "./moduleView/CheckinCardInfoView";
import MerchantInchargeInfoView from "./moduleView/MerchantInchargeInfoView";
import CheckinProcessImageBgView from "./moduleView/CheckinProcessImageBgView";
import CheckinPayModeView from "./moduleView/CheckinPayModeView";
import MerchantAddressView from "./moduleView/MerchantAddressView";
import OptionalServicesView from "./moduleView/OptionalServicesView";
import CheckinRuleDetailView from "./moduleView/CheckinRuleDetailView";

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

//普通企业入驻，品牌厂家入驻，个人入驻，公共事务入驻4页合一
class MerchantEnter extends NavView {

    constructor(props) {
        super(props);

        var phoneList = [];
        if (api.d.user) {
            var user = api.d.user;
            phoneList.push(user.phone);
        }

        let servicesList = [];
        //增值服务code
        var params = this.props.navigation.state.params;
        //优惠券码
        this.ticketCode = '';
        //获取传过来的优惠券
        if (params && params.ticketCode != null && params.ticketCode != undefined){
            this.ticketCode = params.ticketCode;
        }

        if (params && params.increaseServiceCode !== null && params.increaseServiceCode !== undefined && params.increaseServiceName){
            servicesList.push({code:params.increaseServiceCode, ticketCode:this.ticketCode, name:params.increaseServiceName});
        }else if (params && params.servicesList !== null && params.servicesList !== undefined){
            servicesList = params.servicesList;
        }

        this.state = {
            list:[],
            bgImg:null,
            phoneList:phoneList,
            inputPhone:'',
            status:'content',
            tagCode:'',
            tagName:'',
            serviceMode:0,
            feeInfoData:null,    //总计费用信息
            servicesList:servicesList,      //增值服务列表
            effective:false,
            officeFiles:[],
            inchargePhone:'',
            incharge:'',
            loadFeeInfoStatus:'content',
        }
        this.checkinType = '';

        var params = this.props.navigation.state.params;
        if (params && params.checkinType != null && params.checkinType != undefined){
            this.checkinType = params.checkinType;
        }

        //checkinType == merchant时使用，是否传营业执照
        this.nature = 1;
        var params = this.props.navigation.state.params;
        if (params && params.nature != null && params.nature != undefined){
            this.nature = params.nature;
        }

        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }
    }

    componentDidMount() {
        this.setState({status:'loading'});
        this.loadCheckFeeInfo();
    }

    componentWillUnmount() {
    }

    // 取入驻费用
    loadCheckFeeInfo = ()=>{
        let merchantType = this.checkinType ? this.checkinType : CheckinConstant.merchant;
        var params = {
            merchantType:merchantType,
            promoterCode:this.getModeViewData().code,
            ticketCode:this.ticketCode,
        };

        if (this.state.servicesList && this.state.servicesList.length) {
            let servicesParams = [];
            for (let i = 0; i < this.state.servicesList.length; i++) {
                let data = {code:this.state.servicesList[i].code};
                if (this.state.servicesList[i].ticketCode) {
                    data.ticketCode = this.state.servicesList[i].ticketCode;
                }
                servicesParams.push(data);
            }
            params.services = util.jsonStringify(servicesParams);
        }
        checkinApi.merchantPayCheckInInfo(params,
            (status, resultCode, message, data) => {
                this.ticketCheckInListSuccess(status, resultCode, message, data);
            },
            this.ticketCheckInListError);
    }

    ticketCheckInListSuccess = (status, resultCode, message, data) => {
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
            this.setState({feeInfoData:data});
        }
        this.setState({loadFeeInfoStatus:'content', status:'content'});
    }

    ticketCheckInListError = (status, resultCode, message, data) => {
        if (status == '500') {
            this.setState({loadFeeInfoStatus:'error', status:'content', effective:false});
        }
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    openTicketCode = () =>{
        this.openView('MerchantEnterTicket', {onPress:this.setTicketCode, ticketCode:this.ticketCode, servicesList:this.state.servicesList});
    }

    openRuleDetail = () => {
        if (this.checkinRuleDetailRef) {
            this.checkinRuleDetailRef.show();
        }
    }

    serviceDetailFunc = () => {
        let listCode = [];
        for (let i = 0; i < this.state.servicesList.length; i++) {
            listCode.push(this.state.servicesList[i].code);
        }
        this.openView('MerchantAddServices', {defSelectServicesCode:listCode, type:'checkin', merchantType:this.checkinType, addServiceListFunc:this.selectServiceListFunc})
    }

    optionalServicesFunc = (list) => {
        if (this.state.feeInfoData && this.state.feeInfoData.services && list && list.length) {
            var lodash = require('lodash');
            let map = {};
            for (let i = 0; i < this.state.servicesList.length; i++) {
                let code = this.state.servicesList[i].code;
                map[code] = this.state.servicesList[i];
            }
            let optionalMap = {};
            for (let i = 0; i < list.length; i++) {
                let code = list[i].code;
                optionalMap[code] = list[i];
            }
            let newServices = [];
            for (let i = 0; i < this.state.feeInfoData.services.length; i++) {
                let code = this.state.feeInfoData.services[i].code;
                if (map[code]) {
                    newServices.push(map[code]);
                }else if (optionalMap[code]) {
                    let item = lodash.cloneDeep(this.state.feeInfoData.services[i]);
                    newServices.push(item);
                }
            }
            this.setState({servicesList:newServices}, this.loadCheckFeeInfo);
        }else {
            this.setState({servicesList:[]}, this.loadCheckFeeInfo);
        }
    }

    selectServiceListFunc = (list) => {
        if (list && list.length) {
            let newServices = [];
            for (let i = 0; i < list.length; i++) {
                let ticketCode = '';
                for (let j = 0; j < this.state.servicesList.length; j++) {
                    if (this.state.servicesList[j].code == list[i].code) {
                        ticketCode = this.state.servicesList[j].ticketCode;
                        break;
                    }
                }
                let data = list[i];
                if (ticketCode) {
                    data.ticketCode = ticketCode;
                }
                newServices.push(data);
            }
            this.setState({servicesList:newServices}, this.loadCheckFeeInfo);
        }else {
            this.setState({servicesList:[]}, this.loadCheckFeeInfo);
        }
    }

    getModeViewData = () => {
        var name = '';
        var shortName = '';
        var tagCode = '';
        var tagName = '';
        var inputPhone = '';
        var clerkName = '';
        var clerkHeadimg = '';
        var clerkWx = '';
        var clerkPosition = '';
        if (this.checkinType == CheckinConstant.personal365) {
            if (this.cardInfoRef) {
                var infoData = this.cardInfoRef.getData();
                name = infoData.name;
                shortName = infoData.shortName;
                tagCode = infoData.tagCode;
                tagName = infoData.tagName;
                inputPhone = infoData.clerkPhone;
                clerkName = infoData.clerkName;
                clerkHeadimg = infoData.clerkHeadimg;
                clerkWx = infoData.clerkWx;
                clerkPosition = infoData.clerkPosition;
            }
        }else {
            if (this.basicInfoRef) {
                var infoData = this.basicInfoRef.getData();
                name = infoData.name;
                shortName = infoData.shortName;
                tagCode = infoData.tagCode;
                tagName = infoData.tagName;
                inputPhone = infoData.inputPhone;
            }
        }


        var code = '';
        if (this.payModeRef) {
            var data = this.payModeRef.getData();
            code = data.code;
        }
        var incharge = '';
        var inchargePhone = '';
        if (this.inchargeInfoRef) {
            var infoData = this.inchargeInfoRef.getData();
            incharge = infoData.incharge;
            inchargePhone = infoData.inchargePhone;
        }
        var location = {lat:api.d.lat, lng:api.d.lng, addr:''};
        if (this.addressRef) {
            location = this.addressRef.getData();
        }

        return {
            name: name,
            shortName: shortName,
            tagCode: tagCode,
            tagName: tagName,
            inputPhone: inputPhone,
            code: code,
            location: location,
            incharge: incharge,
            inchargePhone: inchargePhone,
            clerkName: clerkName,
            clerkHeadimg: clerkHeadimg,
            clerkWx: clerkWx,
            clerkPosition: clerkPosition
        };
    }

    checkDataCompletePersonal365 = () => {
        var clerkHeadimg = this.getModeViewData().clerkHeadimg;
        var clerkName = this.getModeViewData().clerkName;
        var clerkPosition = this.getModeViewData().clerkPosition;
        var name = this.getModeViewData().name;
        var tagCode = this.getModeViewData().tagCode;
        var inputPhone = this.getModeViewData().inputPhone;
        var location = this.getModeViewData().location;

        if (clerkHeadimg.length == 0) {
            Toast.show('请上传头像', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        if (clerkName.length == 0) {
            Toast.show('请填写姓名', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        if (inputPhone.length == 0) {
            Toast.show('请填写电话', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }
        if (!util.isPhone(inputPhone, false)) {
            Toast.show('电话格式错误', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        if (name.length == 0) {
            Toast.show('请填写公司名称', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        if(name.length > util.maxMerchantNameLength){
            Toast.show('公司名称长度超过限制', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        if (clerkPosition.length == 0) {
            Toast.show('请填写职位', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        if (tagCode.length == 0) {
            Toast.show('请选择经营行业', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        if (!location) {
            Toast.show('请定位地址', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }
        if (!location.lat || !location.lng) {
            Toast.show('请定位地址', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }
        if (!location.addr) {
            Toast.show('请填写详细地址', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        return true;
    }

    checkDataComplete = () => {
        var name = this.getModeViewData().name;
        var tagCode = this.getModeViewData().tagCode;
        var inputPhone = this.getModeViewData().inputPhone;
        var location = this.getModeViewData().location;
        if (name.length == 0) {
            Toast.show('请填写名称', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        if(name.length > util.maxMerchantNameLength){
            Toast.show('企业名称长度超过限制', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        if (tagCode.length == 0) {
            Toast.show('请选择经营行业', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        if (inputPhone.length == 0) {
            Toast.show('请填写联系电话', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }
        if (!util.isPhone(inputPhone, true)) {
            Toast.show('联系电话格式错误', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        var incharge = this.getModeViewData().incharge;
        var inchargePhone = this.getModeViewData().inchargePhone;
        //负责人姓名
        if (incharge.length == 0) {
            Toast.show('请填写负责人姓名', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }
        if (!util.isName(incharge)) {
            Toast.show('负责人姓名格式错误', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }
        //负责人电话
        if (inchargePhone.length == 0) {
            Toast.show('请填写负责人电话', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }
        if (!util.isPhone(inchargePhone)) {
            Toast.show('负责人电话格式错误', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        if (!location) {
            Toast.show('请定位地址', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }
        if (!location.lat || !location.lng) {
            Toast.show('请定位地址', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }
        if (!location.addr) {
            Toast.show('请填写详细地址', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        return true;
    }

    //检查是否有未勾选的赠送增值服务
    checkSelectServices = () => {
        if (this.state.feeInfoData && this.state.feeInfoData.services) {
            let optionalServicesMap = {};
            for (let i = 0; i < this.state.feeInfoData.services.length; i++) {
                let item = this.state.feeInfoData.services[i];
                //有赠送的服务
                if (item.optional && item.optional.size && item.optional.list) {
                    optionalServicesMap[item.code] = item.optional;
                }
            }
            let selectServicesMap = {};
            for (let j = 0; j < this.state.servicesList.length; j++) {
                selectServicesMap[this.state.servicesList[j].code] = this.state.servicesList[j];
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
        if (!this.state.feeInfoData) {
            Toast.show('未获取到入驻费用', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.checkinType == CheckinConstant.personal365) {
            if (!this.checkDataCompletePersonal365()) {
                return;
            }
        }else {
            if (!this.checkDataComplete()) {
                return;
            }
        }

        //是否勾选阅读协议
        var bRead = false;
        if (this.checkBoxRef) {
            bRead = this.checkBoxRef.getCurSelectStatus();
        }
        if (!bRead) {
            let protocolString = '';
            if (this.state.feeInfoData && this.state.feeInfoData.protocol) {
                protocolString = '、《购买合同协议》';
            }
            let protocolServicesListString = '';
            if (this.state.servicesList && this.state.servicesList.length) {
                protocolServicesListString = '《掌创人生工具包服务协议》、';
            }
            Toast.show('同意' + protocolServicesListString + '《企业入驻协议》' + protocolString + '后方可入驻', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        //邀请码
        var code = this.getModeViewData().code;
        if (code.length == 0) {
            util.AlertDialog("提示","您还未填写邀请码，您确定入驻？", this.dataIssue);
            return;
        }

        //未勾选赠送服务
        if (!this.checkSelectServices()) {
            if (this.alertRef) {
                this.alertRef.show({
                    description: '您还未勾选完赠送的增值服务，是否进行入驻？',
                    onPressSure: this.dataIssue,
                    onPressCancel: this.showServices,
                    sureText: '入驻',
                    cancelText:'选择服务',
                });
            }
            return;
        }

        if (api.d.user && api.d.user.stepInfo && api.d.user.stepInfo.stepType == CheckinConstant.stepOnlineOnce) {
            Toast.show('您有未完成的线上支付订单', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            this.openView('PaymentStepInfo', {
                payCompleteFunc: () => {
                    this.openView('CheckinPictureExample')
                }
            })
            return;
        }

        this.dataIssue();
    }

    dataIssue = () => {
        if (!this.state.feeInfoData) {
            return;
        }

        var phone = this.getModeViewData().inputPhone;
        var incharge = this.getModeViewData().incharge;
        var inchargePhone = this.getModeViewData().inchargePhone;
        var location = this.getModeViewData().location;
        var tagList = [this.getModeViewData().tagCode];
        var params = {};
        params.promoterCode = this.getModeViewData().code;
        params.phone = phone;
        params.checkInType = this.state.feeInfoData.type;       //入驻类型(month/quarter/year)
        params.tagList = JSON.stringify(tagList);
        params.name = this.getModeViewData().name;
        params.shortName = this.getModeViewData().shortName;
        params.ticketCode = this.ticketCode;
        params.incharge = incharge;
        params.inchargePhone = inchargePhone;
        params.lat = location.lat;
        params.lng = location.lng;
        params.addr = location.addr;
        params.merchantType = this.checkinType;     //企业类型(merchant/channel/ultimate)资费列表取

        if (this.checkinType == CheckinConstant.merchant) {
            params.nature = this.nature;
        }
        if (this.checkinType == CheckinConstant.personal365) {
            var clerkName = this.getModeViewData().clerkName;
            var clerkHeadimg = this.getModeViewData().clerkHeadimg;
            var clerkWx = this.getModeViewData().clerkWx;
            var clerkPosition = this.getModeViewData().clerkPosition;
            params.clerkName = clerkName;
            params.clerkHeadimg = clerkHeadimg;
            params.clerkPhone = phone;
            params.clerkWx = clerkWx;
            params.clerkPosition = clerkPosition;
        }
        if (this.state.servicesList && this.state.servicesList.length) {
            let servicesParams = [];
            for (let i = 0; i < this.state.servicesList.length; i++) {
                let data = {code:this.state.servicesList[i].code};
                if (this.state.servicesList[i].ticketCode) {
                    data.ticketCode = this.state.servicesList[i].ticketCode;
                }
                servicesParams.push(data);
            }
            params.services = util.jsonStringify(servicesParams);
        }
        if(this.payModeRef){
            if (this.payModeRef.getCurSelectPayWay()) {
                params.stepType = this.payModeRef.getCurSelectPayWay();
                if (this.payModeRef.getCurSelectPayWay() == CheckinConstant.stepOnlineMore || this.payModeRef.getCurSelectPayWay() == CheckinConstant.stepDeposit) {
                    this.payModeRef.setPrice(this.state.feeInfoData.stepFee);
                }else {
                    this.payModeRef.setPrice(this.state.feeInfoData.fee);
                }
                this.payModeRef.paySubmit(params);
            }
        }else{
            Toast.show('支付通道暂不能使用！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    bizMerchantAddSuccess = (status, resultCode, message, data) => {
        api.profile();
        this.setState({status:'content'});

        if (this.payModeRef.getCurSelectPayWay() == 'stepOnlineMore') {
            this.changeViewAuto('PaymentStepInfo', {
                payCompleteFunc:
                    () => {
                        if (this.checkinType !== CheckinConstant.personal365) {
                            this.openViewAuto('CheckinPictureExample', {go_back_key: this.goBackKey});
                        }
                        if (this.checkinType === CheckinConstant.personal365store) {
                            //弹窗提示
                            DeviceEventEmitter.emit('365StoreEnter');
                        }
                    }
            });
        }else {
            if (this.checkinType !== CheckinConstant.personal365) {
                if (this.checkinType !== CheckinConstant.official) {
                    this.openViewAuto('CheckinPictureExample', {go_back_key: this.goBackKey});
                    if (this.checkinType === CheckinConstant.personal365store) {
                        //弹窗提示
                        DeviceEventEmitter.emit('365StoreEnter');
                    }
                } else {
                    this.openViewAuto('MerchantEnterCertificate', {go_back_key: this.goBackKey});
                }
            }else {
                if (this.goBackKey) {
                    this.props.navigation.goBack(this.goBackKey);
                }else {
                    this.exitView();
                }
            }
        }
        //if (this.goBackKey) {
        //    this.props.navigation.goBack(this.goBackKey);
        //}
        // api.save("MerchantEnterData",{});
    };

    bizMerchantAddError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
    };

    setTicketCode = (ticketCode, servicesList) => {
        ticketCode = ticketCode ? ticketCode: "";
        if (this.ticketCode != ticketCode) {
            this.ticketCode = ticketCode;
        }
        // else {
        //     return;
        // }

        this.setState({servicesList:servicesList}, this.loadCheckFeeInfo);
    }

    getMyBackView = () => {
        return this.createPressView(<ArrowLeft/>, this.exitView);
    };

    showServices = () => {
        if (this.serviceSelectRef) {
            this.serviceSelectRef.show(this.state.servicesList);
        }
    }

    renderContentView = () => {
        var checkInValue = '';
        var checkInStr = '--';
        if (this.state.feeInfoData) {
            checkInValue = util.fen2yuan(this.state.feeInfoData.fee, true);
            checkInStr = this.state.feeInfoData.text;
        }

        var rightView = <ButtonText labelStyle={{color:'#808080', fontSize:14}} label={'审核标准'} onPress={()=>{
            this.openView('HtmlContent',{content:{title:'审核标准',url:IndustryConstant.link_auditStandard}})
        }}/>;

        var titleStr = '企业入驻';
        let feeColor = global_mainColor.mainColor;
        if (this.checkinType == CheckinConstant.merchant) {
            titleStr = '企业入驻';
        }else if (this.checkinType == CheckinConstant.channel || this.checkinType == CheckinConstant.channelPro) {
            titleStr = '品牌入驻';
            feeColor = '#321503';
        }else if (this.checkinType == CheckinConstant.personal365) {
            titleStr = '企业入驻';
        }else if (this.checkinType == CheckinConstant.official) {
            titleStr = '公共事务入驻';
        }else if (this.checkinType == CheckinConstant.ultimate) {
            titleStr = util.UltimateStringName + '入驻';
            feeColor = '#321503';
        }

        // 入驻按钮
        let imgCheckin = "https://oss.vicpalm.com/static/weclubbing/checkin/img/" + this.checkinType + "/btn.png"

        let serviceFeeViewList = [];
        if (this.state.feeInfoData && this.state.feeInfoData.list) {
            for (let i = 0; i < this.state.feeInfoData.list.length; i++) {
                serviceFeeViewList.push(
                    <View style={[styles.editLine, {marginTop:i == 0 ? Display.w1(16) : Display.w1(12)}]} key={''+i}>
                        <TextView style={{fontSize:12, color:'#37424D'}}>{this.state.feeInfoData.list[i].name}</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:11, color:'#808080'}}>{'¥' + util.fen2yuan(this.state.feeInfoData.list[i].fee, true) + this.state.feeInfoData.list[i].text}</TextView>
                    </View>
                );
            }
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getMyBackView()} titleView={titleStr} rightView={rightView}/>
                <ScrollView style={{backgroundColor:'#f6f6f6'}} keyboardShouldPersistTaps={'handled'}>
                    <View style={{marginLeft:Display.w1(8), marginTop:Display.w1(12)}}>
                        <CheckinProcessImageBgView checkinType={this.checkinType}/>
                    </View>
                    <View style={{marginLeft:Display.w1(8), marginTop:Display.w1(12)}}>
                        {
                            this.checkinType == CheckinConstant.personal365 ?
                                <CheckinCardInfoView checkinType={this.checkinType}
                                                     ref={(ref)=>{
                                                         if (ref) {
                                                             this.cardInfoRef = ref;
                                                         }
                                                     }}
                                />
                                :
                                <CheckinBasicInfoView checkinType={this.checkinType}
                                                      ref={(ref)=>{
                                                          if (ref) {
                                                              this.basicInfoRef = ref;
                                                          }
                                                      }}
                                />
                        }
                    </View>
                    {/*负责人信息*/}
                    {
                        this.checkinType !== CheckinConstant.personal365 ?
                            <View style={{marginLeft: Display.w1(8), marginTop: Display.w1(12)}}>
                                <MerchantInchargeInfoView ref={(ref) => {
                                    if (ref) {
                                        this.inchargeInfoRef = ref;
                                    }
                                }} onSetStateFunc={this.modeViewSetStateFunc}/>
                            </View>
                            : null
                    }
                    {/*地图定位*/}
                    <View style={{marginLeft:Display.w1(8), marginTop:Display.w1(12), width:Display.w1(359),borderRadius:12,backgroundColor:"#ffffff"}}>
                        <MerchantAddressView locationSelectFunc={this.loadCheckFeeInfo}
                            ref={(ref) => {
                                if (ref) {
                                    this.addressRef = ref;
                                }
                            }}
                        />
                    </View>
                    {
                        this.state.feeInfoData ?
                            <View style={{marginLeft:Display.w1(8), marginTop:Display.w1(12)}}>
                                <CheckinPayModeView ref={(ref)=>{
                                    if (ref) {
                                        this.payModeRef = ref;
                                    }
                                }} paySuccessFunc={this.bizMerchantAddSuccess} payErrorFunc={this.bizMerchantAddError} payLoadingFunc={(status)=>{this.setState({status:status})}} checkinType={this.checkinType}
                                                    codeInputCompleteFunc={this.loadCheckFeeInfo}
                                                    stepOnlineOnce={this.state.feeInfoData.stepOnlineOnce}
                                                    stepOfflineOnce={this.state.feeInfoData.stepOfflineOnce}
                                                    stepOnlineMore={this.state.feeInfoData.stepOnlineMore}
                                                    stepDeposit={this.state.feeInfoData.stepDeposit}
                                />
                            </View>
                            :null
                    }
                    {
                        this.checkinType != CheckinConstant.official ?
                            <View style={{marginLeft:Display.w1(8), marginTop:Display.w1(12), width:Display.w1(359), borderRadius:12, backgroundColor:"#ffffff",
                                paddingHorizontal:Display.w1(12)
                            }}>
                                <View style={[styles.editLine, {marginTop:Display.w1(12)}]}>
                                    <TextView style={{fontSize:14, color:"#37424D", fontWeight:'500'}}>入驻金额</TextView>
                                    <View style={styles.flex}/>
                                    <TouchableOpacity style={[styles.editLine]}
                                                      onPress={press.onPress(this.openTicketCode)}
                                    >
                                        <TextView style={{fontSize:12, color:'#808080', marginRight:Display.w1(5)}}>使用券码</TextView>
                                        <ArrowRight stroke={'#808080'}/>
                                    </TouchableOpacity>
                                </View>
                                {
                                    this.state.loadFeeInfoStatus == 'error' ?
                                        <TouchableOpacity style={[styles.centerView, {width:'100%', height:Display.w1(100)}]} onPress={press.onPress(this.loadCheckFeeInfo)}>
                                            <TextView style={{fontSize:14, color:'#a0a0a0'}}>费用信息加载失败，点击重新加载</TextView>
                                        </TouchableOpacity>
                                        :
                                        serviceFeeViewList
                                }
                                {/*重选增值服务*/}
                                {
                                    this.state.feeInfoData ?
                                        <View style={[styles.centerView, {width:'100%', marginTop:Display.w1(21)}]}>
                                            <TouchableOpacity style={[styles.line, styles.centerView, {
                                                borderWidth:1,
                                                borderRadius:Display.w1(16),
                                                borderColor:'#a0a0a0',
                                                height: Display.w1(31),
                                                width: Display.w1(138),
                                            }]} onPress={press.onPress(this.showServices)}>
                                                <Image style={{width:Display.w1(12), height:Display.w1(12), resizeMode:'contain', marginRight:Display.w1(4)}} source={require('./img/icon_revise.png')}/>
                                                <TextView style={{fontSize:13, color:'#a0a0a0'}}>修改增值服务项</TextView>
                                            </TouchableOpacity>
                                        </View>
                                        :null
                                }
                                <View style={[styles.editLine, {marginTop:Display.w1(16), height:Display.w1(40), marginBottom:Display.w1(12)}]}>
                                    <Image style={{width:Display.w1(19), height:Display.w1(19)}} source={require('./img/icon_price.png')}/>
                                    <TextView style={{fontSize:14, color:'#37424D', marginLeft:Display.w1(8)}}>总计</TextView>
                                    <View style={styles.flex}/>
                                    <TextView style={{fontSize:24, color:feeColor,marginTop:Display.w1(-8)}}><Text style={{fontSize:12, color:feeColor}}>¥</Text>{checkInValue}</TextView>
                                    <TextView style={{fontSize:14, color:'#a0a0a0', marginLeft:5, maxWidth:Display.w1(150)}}>{checkInStr}</TextView>
                                    {
                                        this.state.effective && this.ticketCode && this.ticketCode.length > 0 ? <TextView style={{fontSize:14, color:'#29f64a'}}>(有效充值券)</TextView> : null
                                    }
                                </View>
                            </View>
                            :null
                    }
                    <View style={[styles.line, styles.centerView, {marginTop:Display.w1(12)}]}>
                        <TouchableOpacity onPress={press.onPress(this.openRuleDetail)}>
                            <TextView style={{fontSize:11, color:'#37424D'}}>入驻规则细则</TextView>
                        </TouchableOpacity>
                        <Image style={{resizeMode:"contain",width:Display.w1(6), marginLeft:Display.w1(4), tintColor:'#37424D'}} source={require("../img/icon/icon_right.png")}></Image>
                    </View>
                    <TouchableOpacity style={{marginLeft:Display.w1(16), marginTop:Display.w1(12)}} onPress={press.onPress(this.btnSubmit)}>
                        <Image style={{width:Display.w1(343), height:Display.w1(44), resizeMode:'contain'}} source={api.toSource(imgCheckin)}/>
                    </TouchableOpacity>
                    {/*协议列表、换行*/}
                    <View style={[styles.line, styles.centerView, {marginTop:Display.w1(4), flexWrap: "wrap"}]}>
                        <CheckBoxButton ref={(ref)=>{
                            if (ref) {
                                this.checkBoxRef = ref;
                            }
                        }} padding={Display.w1(8)}
                        bIsSelectDefault={false}
                        />
                        <TextView style={{fontSize:12, color:'#A0A0A0'}}>同意</TextView>
                        {
                            this.state.servicesList && this.state.servicesList.length ?
                                <TouchableOpacity onPress={press.onPress( ()=> {this.openView('HtmlContent',{content:{url:IndustryConstant.link_services}})} )}>
                                    <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>《掌创人生工具包服务协议》、</TextView>
                                </TouchableOpacity>
                                :
                                null
                        }
                        <TouchableOpacity onPress={press.onPress( ()=> {this.openView('HtmlContent',{content:{title:'企业入驻协议',url:IndustryConstant.link_merchantEnter}})} )}>
                            <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>《企业入驻协议》</TextView>
                        </TouchableOpacity>
                        {
                            this.state.feeInfoData && this.state.feeInfoData.protocol ?
                                <React.Fragment>
                                    <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>、</TextView>
                                    <TouchableOpacity onPress={press.onPress( ()=> {this.openView('HtmlContent',{content:{url:this.state.feeInfoData.protocol}})} )}>
                                        <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>《购买合同协议》</TextView>
                                    </TouchableOpacity>
                                </React.Fragment>
                                :null
                        }
                        </View>
                    <View style={{height:Display.w1(24)}}/>
                </ScrollView>
                {
                    this.state.feeInfoData ?
                        <OptionalServicesView feeInfoData={this.state.feeInfoData}
                                              selectFunc={this.optionalServicesFunc}
                        />
                        :null
                }
                <ModelAlert ref={(ref) => {
                    this.alertRef = ref;
                }} title={'提示'} />
                <CheckinRuleDetailView ref={(ref)=>{ this.checkinRuleDetailRef = ref; }}/>
                {
                    this.state.feeInfoData ?
                        <MerchantServicesSelectView ref={(ref)=>{ this.serviceSelectRef = ref; }}
                                                    checkinFeeInfoData={this.state.feeInfoData}
                                                    selectFunc={this.selectServiceListFunc}
                                                    serviceDetailFunc={this.serviceDetailFunc}
                                                    checkinType={this.checkinType}
                        />
                        :null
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

export default MerchantEnter;

class MerchantServicesSelectView extends NavView{

    constructor(props) {
        super(props);

        this.state = {
            showIncreaseService:false,
            servicesSelectMap:{},
        }
    }

    static defaultProps = {
        checkinFeeInfoData:null,
        selectFunc:null,
        serviceDetailFunc:null,
        checkinType:CheckinConstant.merchant,   //入驻类型
    };

    props : {
        checkinFeeInfoData:any,
        selectFunc:PropTypes.func,
        serviceDetailFunc:PropTypes.func,
        checkinType:PropTypes.string,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    detail = () => {
        this.props.serviceDetailFunc && this.props.serviceDetailFunc();
        this.show();
    }

    show = (servicesList) => {
        let servicesSelectMap = {};
        let data = this.props.checkinFeeInfoData;
        if (data && data.services && servicesList) {
            //需要勾选全部子项的子项列表
            let selectAllNodes = [];
            for (let i = 0; i < data.services.length; i++) {
                let isSelect = false;
                let code = data.services[i].code;
                for (let j = 0; j < servicesList.length; j++) {
                    if (code == servicesList[j].code) {
                        isSelect = true;
                        //保存子项列表，勾选全部子项
                        if (data.services[i].nodes && data.services[i].nodes.length) {
                            selectAllNodes.push(data.services[i].nodes);
                        }
                        break;
                    }
                }
                servicesSelectMap[code] = {isSelect:isSelect, name:data.services[i].name, parent:data.services[i].parent};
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
        }
        this.setState({servicesSelectMap:servicesSelectMap, showIncreaseService:!this.state.showIncreaseService});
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
        this.setState({servicesSelectMap: this.state.servicesSelectMap});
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

    btnSure = () => {
        if (this.props.checkinFeeInfoData && this.props.checkinFeeInfoData.services) {
            let list = this.getSelectServicesList(this.props.checkinFeeInfoData.services, this.state.servicesSelectMap);
            this.props.selectFunc && this.props.selectFunc(list);
        }
        this.show();
    }

    getServiceItem = (data, key) => {
        if (data) {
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

            return (
                <TouchableOpacity key={'' + key} activeOpacity={1} onPress={()=>{ this.selectService(servicesItem.code); }}
                                  style={[styles.editLine, {
                                      paddingLeft: Display.w1(41),
                                      paddingRight: Display.w1(16),
                                      width: '100%',
                                      height: Display.w1(40),
                                  }]}
                >
                    {
                        select ?
                            <Image style={{width:Display.w1(16), height:Display.w1(16)}} source={require('./img/icon_checkbox.png')}/>
                            :
                            <Image style={{width:Display.w1(16), height:Display.w1(16)}} source={require('./img/icon_checkbox_e.png')}/>
                    }
                    <TextView style={{fontSize:14, color:'#321503', marginLeft:Display.w1(8)}}>{servicesItem.name} {priceStr}</TextView>
                </TouchableOpacity>
            );
        }
        return null;
    }

    render() {
        if (!this.props.checkinFeeInfoData || !this.props.checkinFeeInfoData.services) {
            return null;
        }
        let data = this.props.checkinFeeInfoData;
        if (this.state.showIncreaseService) {
            let servicesView = [];
            for (let i = 0; i < data.services.length; i++) {
                let item = data.services[i];
                if (item.nodes && item.nodes.length) {
                    servicesView.push(<View style={{width:Display.w1(343), height:1, marginLeft:Display.w1(16)}} key={''+servicesView.length}/>);
                    let name = item.name;
                    //是否有可选的赠送增值服务
                    if (item.optional && item.optional.list) {
                        name += '（' + item.optional.list.length +'选' + item.optional.size + '）'
                    }
                    servicesView.push(<TextView style={{marginLeft:Display.w1(16), marginTop:Display.w1(20), fontSize:14, color:'#37424D',fontWeight:'500'}} key={''+servicesView.length}>
                            {name}
                        </TextView>);
                    servicesView.push(this.getServiceItem(item, servicesView.length));
                }else {
                    servicesView.push(this.getServiceItem(item, servicesView.length));
                }
            }

            var imageString = 'https://oss.vicpalm.com/static/weclubbing/checkin/img/' + this.props.checkinType + '/confirm.png';
            return (
                <View style = {[styles.absolute, {height:'100%', width:constant.WINDOW.width, bottom:0, backgroundColor:"#40404070"}]}>
                    <TouchableOpacity style={styles.flex} activeOpacity={1} onPress={this.show}/>
                    <View style={[styles.absolute, {bottom: 0}]}>
                        <AnimatedBottomView timeCount={200} bottomHeight={Display.w1(600)}>
                            <View style={{height:Display.w1(600), width:constant.WINDOW.width, borderTopLeftRadius:12, borderTopRightRadius:12, backgroundColor:"#fff"}}>
                                <View style={[styles.editLine, {height:Display.w1(40)}]}>
                                    <TextView style={{marginLeft:Display.w1(16), fontSize:14, color:'#37424D',fontWeight:'500'}}>增值服务项</TextView>
                                    <View style={styles.flex}/>
                                    <TouchableOpacity style={[styles.centerView, styles.line, {height:'100%', paddingHorizontal:Display.w1(16)}]} onPress={this.detail}>
                                        <TextView style={{marginRight:Display.w1(4), fontSize:14, color:'#808080'}}>查看详情</TextView>
                                        <ArrowRight stroke={'#808080'}/>
                                    </TouchableOpacity>
                                </View>
                                <ScrollView>
                                    {servicesView}
                                    <View style={{height:Display.w1(20)}}/>
                                </ScrollView>
                                <View style={[styles.centerView, {width:'100%', height:Display.w1(100)}]}>
                                    <TouchableOpacity onPress={press.onPress(this.btnSure)}>
                                        <Image style={{resizeMode:"contain", width:Display.w1(343), height:Display.w1(44)}} source={api.toSource(imageString)}/>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </AnimatedBottomView>
                    </View>
                </View>
            );
        }
        return null;
    }
}