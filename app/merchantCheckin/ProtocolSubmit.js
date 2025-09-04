'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {
    View,
    Image,
    TouchableOpacity,
    Dimensions,
    ImageBackground,
    BackHandler,
    ScrollView,
    DeviceEventEmitter,
    NativeModules,
    Platform
} from 'react-native';

import AliyunOSS from "react-native-aliyun-oss-cp";
import Toast from "react-native-root-toast";
import PropTypes from 'prop-types';

import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";
import api from "../core/api"
import util from "../core/util"
import Display from "../core/Display";
import UserView from "../core/UserView";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import TextInput from "../component/textinput";
import MediaView from "../component/MediaView";
import ModelAlert from "../component/ModelAlert";
import ImageUploadView from "../component/ImageUploadView";
import checkinApi from "./services/checkinApi";

import CheckinConstant from "./CheckinConstant";
import MediaEditor from "../component/MediaEditor";
import ProtocolSignConfirm from "./ProtocolSignConfirm";
import ProtocolSubmitAudit from "./ProtocolSubmitAudit";

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

const PERSONAL = 1;
const COMPANY = 2;

const CRED_ORG_USCC = 'CRED_ORG_USCC';
const CRED_ORG_REGCODE = 'CRED_ORG_REGCODE';
const MessageModules = NativeModules.CalendarManager;
//提交协议页面
class ProtocolSubmit extends NavView {

    constructor(props) {
        super(props);

        var params = this.props.navigation.state.params;

        //协议数据
        this.protocolData = null;
        if (params && params.data !== null && params.data !== undefined){
            this.protocolData = params.data;
        }
        this.signIde = PERSONAL;
        if (params && params.signIde !== null && params.signIde !== undefined){
            this.signIde = params.signIde;
        }
        let localData = api.d.esignSubmitData;
        let defData = {
            name:localData && localData.name ? localData.name : '',
            idcard:localData && localData.idcard ? localData.idcard : '',
            phone:localData && localData.phone ? localData.phone : '',
            inviteCode:localData && localData.inviteCode ? localData.inviteCode : '',
            idcard_front:localData && localData.idcard_front ? localData.idcard_front : '',
            idcard_back:localData && localData.idcard_back ? localData.idcard_back : '',
            idcardAddr:localData && localData.idcardAddr ? localData.idcardAddr : '',
            idType:localData && localData.idType ? localData.idType : CRED_ORG_USCC,
            storeIdNumber:localData && localData.storeIdNumber ? localData.storeIdNumber : '',
            storeAddr:localData && localData.storeAddr ? localData.storeAddr : '',
            storeName:localData && localData.storeName ? localData.storeName : '',
            license:localData && localData.license ? localData.license : '',
            bankName:localData && localData.bankName ? localData.bankName : '',
            bankCardNumber:localData && localData.bankCardNumber ? localData.bankCardNumber : '',
            bankOpenName:localData && localData.bankOpenName ? localData.bankOpenName : '',
            email:localData && localData.email ? localData.email : '',
        };
        if (this.protocolData) {
            //区县代理数据回显先从列表里拿
            if (this.protocolData.bankName) {
                defData.bankName = this.protocolData.bankName;
            }
            if (this.protocolData.bankCardNumber) {
                defData.bankCardNumber = this.protocolData.bankCardNumber;
            }
            if (this.protocolData.bankOpenName) {
                defData.bankOpenName = this.protocolData.bankOpenName;
            }
            if (this.protocolData.email) {
                defData.email = this.protocolData.email;
            }
        }

        this.state = {
            status:'content',
            signInfo:null,
            name:defData.name,            //身份证姓名
            idcard:defData.idcard,
            phone:defData.phone,
            inviteCode:defData.inviteCode,
            idcard_front:defData.idcard_front,
            idcard_back:defData.idcard_back,
            idcardAddr:defData.idcardAddr,
            idType:defData.idType,
            storeIdNumber:defData.storeIdNumber,
            storeAddr:defData.storeAddr,               //企业地址
            storeName:defData.storeName,               //企业名称
            license:defData.license,               //营业执照
            bShowLicenseExample:false,   //营业执照范例
            bankName:defData.bankName,   //开户行，区县代理正式协议传
            bankCardNumber:defData.bankCardNumber,   //银行卡号，区县代理正式协议传
            bankOpenName:defData.bankOpenName,   //开户人，区县代理正式协议传
            email:defData.email,   //电子邮箱，区县代理正式协议传
        }

        this.bCheck_idCard_front = false;
        this.bCheck_idCard_back = false;
    }

    componentDidMount() {
        if (this.protocolData) {
            this.signInfo();
        }
    }

    componentWillUnmount() {
        if (!this.state.signInfo) {
            this.saveInfoLocal();
        }
    }

    saveInfoLocal = () => {
        let data = {
            name:this.state.name,
            idcard:this.state.idcard,
            phone:this.state.phone,
            inviteCode:this.protocolData && this.protocolData.inviteCode ? this.protocolData.inviteCode : this.state.inviteCode,
            idcard_front:this.state.idcard_front,
            idcard_back:this.state.idcard_back,
            idcardAddr:this.state.idcardAddr,
            idType:this.state.idType,
            storeIdNumber:this.state.storeIdNumber,
            storeAddr:this.state.storeAddr,
            storeName:this.state.storeName,
            license:this.state.license,
            bankName:this.state.bankName,
            bankCardNumber:this.state.bankCardNumber,
            bankOpenName:this.state.bankOpenName,
            email:this.state.email,
        };
        api.save('esignSubmitData', data);
    }

    signInfo = () => {
        let fileId = this.protocolData && this.protocolData.fileId;
        if (!fileId) {
            return;
        }

        if (this.signIde == PERSONAL) {
            this.setState({status:'loading'});
            checkinApi.getSignInfoPerson({fileId:fileId}, this.signInfoSuccess, this.signInfoError);
        }else if (this.signIde == COMPANY) {
            this.setState({status:'loading'});
            checkinApi.getSignInfoStore({fileId:fileId}, this.signInfoSuccess, this.signInfoError);
        }
    }

    signInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({signInfo:data});
            if (this.signIde == PERSONAL) {
                this.setState({
                    name:data.name ? data.name : this.state.name,
                    idcard:data.idNumber ? data.idNumber : this.state.idcard,
                    phone:data.mobile ? data.mobile : this.state.phone,
                    idcard_front:data.ideFront ? data.ideFront : this.state.idcard_front,
                    idcard_back:data.ideBack ? data.ideBack : this.state.idcard_back,
                    idcardAddr:data.ideAddr ? data.ideAddr : this.state.idcardAddr,
                    bankName:data.bankName ? data.bankName : this.state.bankName,
                    bankCardNumber:data.bankCardNumber ? data.bankCardNumber : this.state.bankCardNumber,
                    bankOpenName:data.bankOpenName ? data.bankOpenName : this.state.bankOpenName,
                    email:data.email ? data.email : this.state.email,
                });
            }else if (this.signIde == COMPANY) {
                this.setState({
                    storeName:data.name ? data.name : this.state.name,
                    idType:data.idType ? data.idType : this.state.idType,
                    storeIdNumber:data.idNumber ? data.idNumber : this.state.storeIdNumber,
                    name:data.orgLegalName ? data.orgLegalName : this.state.name,
                    idcard:data.orgLegalIdNumber ? data.orgLegalIdNumber : this.state.idcard,
                    phone:data.phone ? data.phone : this.state.phone,
                    storeAddr:data.addr ? data.addr : this.state.storeAddr,
                    license:data.license ? data.license : this.state.license,
                    idcard_front:data.ideFront ? data.ideFront : this.state.idcard_front,
                    idcard_back:data.ideBack ? data.ideBack : this.state.idcard_back,
                    bankName:data.bankName ? data.bankName : this.state.bankName,
                    bankCardNumber:data.bankCardNumber ? data.bankCardNumber : this.state.bankCardNumber,
                    bankOpenName:data.bankOpenName ? data.bankOpenName : this.state.bankOpenName,
                    email:data.email ? data.email : this.state.email,
                });
            }
        }
        this.setState({status:'content'});
    }

    signInfoError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
    }

    isEmail = function (str_data) {
        return  /^([a-zA-Z0-9_-]{1,16})@([a-zA-Z0-9]{1,9})(\.[a-zA-Z0-9]{1,9}){0,3}(\.(?:com|net|org|edu|gov|mil|cn|us)){1,4}$/.test(str_data);
    }

    checkDataCompletion = () => {
        //企业信息检测
        if (this.signIde == COMPANY) {
            if (this.state.storeName.length == 0) {
                Toast.show('请填写企业名称', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return false;
            }

            if (this.state.storeAddr.length == 0) {
                Toast.show('请填写企业地址', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return false;
            }

            if (this.state.storeIdNumber.length == 0) {
                let string = this.state.idType == CRED_ORG_USCC ? '请填写统一社会信用代码' : '请填写工商注册号';
                Toast.show(string, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return false;
            }
        }

        //身份证模块检测
        // if (!this.bCheck_idCard_front || !this.bCheck_idCard_back) {
        //     Toast.show("身份证未检测成功", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        //     return;
        // }
        if (this.state.name.length == 0) {
            let string = this.signIde == PERSONAL ? '请填写姓名' : '请填写法人姓名';
            Toast.show(string, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        if (this.state.idcard.length == 0) {
            let string = this.signIde == PERSONAL ? '请填写身份证号' : '请填写法人证件号';
            Toast.show(string, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }
        // 验证身份证号码
        // let idCardReg = /^[1-9]\d{7}((0\d)|(1[0-2]))(([0|1|2]\d)|3[0-1])\d{3}$|^[1-9]\d{5}[1-9]\d{3}((0\d)|(1[0-2]))(([0|1|2]\d)|3[0-1])\d{3}([0-9]|X)$/;
        // if(!(idCardReg.test(this.state.idcard))) {
        //     Toast.show("身份证号码格式不合法，请重新填写", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        //     return;
        // }
        if (this.signIde == PERSONAL && this.state.idcardAddr.length == 0) {
            Toast.show('请填写身份证住址', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }
        if (this.state.phone.length == 0) {
            Toast.show('请填写手机号', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }
        if (!util.isPhone(this.state.phone, false)) {
            Toast.show('手机号格式错误', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        //区县正式协议校验银行卡信息
        if (this.protocolData && this.protocolData.type == 'region') {
            if (this.state.bankOpenName.length == 0) {
                Toast.show('请填写开户名', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return false;
            }
            if (this.state.bankName.length == 0) {
                Toast.show('请填写开户行', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return false;
            }
            if (this.state.bankCardNumber.length == 0) {
                Toast.show('请填写银行卡号', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return false;
            }
            if (this.state.email.length == 0) {
                Toast.show('请填写电子邮箱', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return false;
            }
        }

        if (!this.state.idcard_back) {
            Toast.show("请上传反面照(人像面)", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return false;
        }
        if (!this.state.idcard_front) {
            Toast.show("请上传正面照(国徽面)", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return false;
        }
        if (!this.state.license && this.signIde == COMPANY) {
            Toast.show("请上传营业执照", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return false;
        }
        return true;
    }

    btnSubmit = () => {
        if (!this.checkDataCompletion() || !api.d.user) {
            return;
        }
        if (this.signIde == PERSONAL) {
            let params = {};
            params.name = this.state.name;
            params.idNumber = this.state.idcard;
            params.mobile = this.state.phone;
            params.userId = api.d.user.id;
            params.inviteCode = this.protocolData.inviteCode ? this.protocolData.inviteCode : this.state.inviteCode;
            params.ideFront = this.state.idcard_front;
            params.ideBack = this.state.idcard_back;
            params.ideAddr = this.state.idcardAddr;
            params.templateId = this.protocolData.templateId;
            if (this.protocolData.type == 'region') {
                params.bankName = this.state.bankName;
                params.bankCardNumber = this.state.bankCardNumber;
                params.bankOpenName = this.state.bankOpenName;
                params.email = this.state.email;
            }
            if (this.protocolData.type == 'intention' || this.protocolData.type == 'region') {
                params.countyCode = this.protocolData.countyCode;
            }
            this.setState({status:'loading'});
            checkinApi.personCreatedOrChangeFlow(params, this.submitSuccess, this.submitError);
        }else if (this.signIde == COMPANY) {
            let params = {};
            params.name = this.state.storeName;
            params.idType = this.state.idType;
            params.idNumber = this.state.storeIdNumber;
            params.orgLegalName = this.state.name;
            params.orgLegalIdNumber = this.state.idcard;
            params.templateId = this.protocolData.templateId;
            params.phone = this.state.phone;
            params.addr = this.state.storeAddr;
            params.userId = api.d.user.id;
            params.inviteCode = this.protocolData.inviteCode ? this.protocolData.inviteCode : this.state.inviteCode;
            params.license = this.state.license;
            params.ideFront = this.state.idcard_front;
            params.ideBack = this.state.idcard_back;
            if (this.protocolData.type == 'region') {
                params.bankName = this.state.bankName;
                params.bankCardNumber = this.state.bankCardNumber;
                params.bankOpenName = this.state.bankOpenName;
                params.email = this.state.email;
            }
            if (this.protocolData.type == 'intention' || this.protocolData.type == 'region') {
                params.countyCode = this.protocolData.countyCode;
            }
            this.setState({status:'loading'});
            checkinApi.storeCreatedOrChangeFlow(params, this.submitSuccess, this.submitError);
        }
    }

    submitSuccess = (status, resultCode, message, data) => {
        api.save('esignSubmitData', null);
        this.setState({status:'content'});
        DeviceEventEmitter.emit('protocolSignReload');
        this.changeView('ProtocolSubmitAudit')
    }

    submitError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    }

    uploadIdCardSuccess = (url, bIsFront) => {
        if (bIsFront) {
            this.setState({idcard_front:url});
            // api.scanIdCard(url, 'back',
            //     (status, resultCode, message, data) => {
            //         this.bCheck_idCard_front = true;
            //         this.scanIdCardSuccess(status, resultCode, message, data, 'back');
            //     },
            //     (status, resultCode, message, data) => {
            //         this.scanIdCardError(status, resultCode, message, data, 'back');
            //     }
            // );
        }else {
            //调用接口检测身份证
            this.setState({idcard_back:url, status:'loading'});
            api.scanIdCard(url, 'face',
                (status, resultCode, message, data) => {
                    this.bCheck_idCard_back = true;
                    this.scanIdCardSuccess(status, resultCode, message, data, 'face');
                },
                (status, resultCode, message, data) => {
                    this.scanIdCardError(status, resultCode, message, data, 'face');
                }
            );
        }
    }

    scanIdCardSuccess = (status, resultCode, message, data, type) => {
        this.setState({status:'content'});
        if (data) {
            if (type == 'face') {
                this.setState({name:data.name, idcard:data.num, idcardAddr:data.address});
            }else if (type == 'back') {
            }
        }
    };

    scanIdCardError = (status, resultCode, message, data, type) => {
        this.setState({status:'content'});
        if (type == 'face') {
            this.setState({name:'', idcard:''});
        }else if (type == 'back') {
        }
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    };

    showLicenseExample = () => {
        this.setState({bShowLicenseExample:!this.state.bShowLicenseExample});
    }

    renderLicenseUploadView = () => {
        return (
            <View style={[styles.centerView, {width:Display.w1(221), height:Display.w1(135), borderRadius:12, backgroundColor:'#F8F8F8'}]}>
                <Image style={{width:Display.w1(144), height:Display.w1(102)}} source={require('./img/license.png')}/>
            </View>
        );
    }

    renderIdCardView = () => {
        return (
            <View style={{width: Display.w1(351), marginTop:Display.w1(12), marginLeft:Display.w1(12), borderRadius: 12, backgroundColor: "#ffffff"}}>
                {/*身份证反面*/}
                <TextView style={{fontSize:12, marginLeft:Display.w1(12), marginTop:Display.w1(16), color:global_mainColor.textBlack}}>身份证反面照(人像面)</TextView>
                <View style={[styles.middle, {marginTop:Display.w1(12)}]}>
                    {
                        this.state.idcard_back && this.state.idcard_back.length > 0 ?
                            <MediaView width={Display.w1(221)} height={Display.w1(135)}
                                       source={{uri: this.state.idcard_back}} data={0} index={0}
                                       list={[this.state.idcard_back]} key={0}
                                       showDelete={true} borderRadius={12}
                                       onSave={
                                           (index, url) => {
                                               this.setState({idcard_back: ''});
                                           }
                                       } onSaves={
                                (index, list)=>{
                                    this.setState({idcard_back:''});
                                }
                            }/>
                            :
                            <IdCardMediaEditor bIsFront={false} uploadFuncSuccess={(url)=>{this.uploadIdCardSuccess(url, false)}} uploadFunc={()=>{ this.bCheck_idCard_back = false; }}/>
                    }
                </View>
                {/*身份证正面*/}
                <TextView style={{fontSize:12, marginLeft:Display.w1(12), marginTop:Display.w1(24), color:global_mainColor.textBlack}}>身份证正面照(国徽面)</TextView>
                <View style={[styles.middle, {marginTop:Display.w1(12)}]}>
                    {
                        this.state.idcard_front && this.state.idcard_front.length > 0 ?
                            <MediaView width={Display.w1(221)} height={Display.w1(135)} source={{uri:this.state.idcard_front}} data={0} index={0} list={[this.state.idcard_front]} key={0}
                                       showDelete={true} borderRadius={12}
                                       onSave={
                                           (index, url)=>{
                                               this.setState({idcard_front:''});
                                           }
                                       } onSaves={
                                            (index, list)=>{
                                                this.setState({idcard_front:''});
                                            }
                                       }/>
                            :
                            <IdCardMediaEditor bIsFront={true} uploadFuncSuccess={(url)=>{this.uploadIdCardSuccess(url, true)}} uploadFunc={()=>{ this.bCheck_idCard_front = false; }}/>
                    }
                </View>
                {
                    this.signIde == COMPANY ?
                        <React.Fragment>
                            {/*营业执照*/}
                            <TextView style={{fontSize:12, marginLeft:Display.w1(12), marginTop:Display.w1(24), color:global_mainColor.textBlack}}>营业执照</TextView>
                            <View style={[styles.editLine, {marginTop:Display.w1(12), height:Display.w1(135)}]}>
                                <View style={{flex:1}}/>
                                {
                                    this.state.license && this.state.license.length > 0 ?
                                        <MediaView width={Display.w1(221)} height={Display.w1(135)} source={{uri:this.state.license}} data={0} index={0} list={[this.state.license]} key={0}
                                                   showDelete={true} borderRadius={12}
                                                   onSave={
                                                       (index, url)=>{
                                                           this.setState({license:''});
                                                       }
                                                   } onSaves={
                                            (index, list)=>{
                                                this.setState({license:''});
                                            }
                                        }/>
                                        :
                                        <ImageUploadView key={"" + 0} customUploadView={this.renderLicenseUploadView()}
                                                         isCompress = {true}
                                                         borderColor={"#a0a0a0"}
                                                         textIntro={''}
                                                         width={Display.w1(221)} height={Display.w1(135)} mediaType={'image'} showAdd={true} showDelete={true}
                                                         source={{uri:this.state.license}} data={0} borderRadius={4}
                                                         count={1}
                                                         onSave={
                                                             (index, url)=>{
                                                                 var path = url ? url : '';
                                                                 this.setState({license:path});
                                                             }
                                                         }  upload={api.uploadFile} uploads={api.uploadFiles}
                                                         uploadPath={'merchant/enter'}/>
                                }
                                <TouchableOpacity style={[styles.center, {flex:1, height:'100%'}]} activeOpacity={1} onPress={this.showLicenseExample}>
                                    <TextView style={{color:global_mainColor.mainColor, fontSize:14, marginLeft:Display.w1(14)}}>示例</TextView>
                                </TouchableOpacity>
                            </View>
                        </React.Fragment>
                        :null
                }
                <View style={{height:Display.w1(16)}}/>
            </View>
        )
    }

    renderPersonInfoInputView = () => {
        return (
            <View style={{width: Display.w1(351), marginLeft:Display.w1(12), borderRadius: 12, backgroundColor: "#ffffff"}}>
                <View style={[styles.line, styles.middle, {paddingHorizontal:Display.w1(12), height:Display.w1(51)}]}>
                    <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#FF3B30'}}>{'*'}</TextView>
                    <TextView style={{width:Display.w1(80), fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack}}>{'姓名'}</TextView>
                    <TextInput onChangeText={(content) => { this.setState({name: content}) }}
                               placeholder={"请输入姓名"} placeholderTextColor={"#ABB1B8"}
                               underlineColor='#ffffff'
                               style={{width:Display.w1(245), height: 40, fontSize: util.displayFontSizeLock(14), color:global_mainColor.textBlack}}
                               value={this.state.name}
                               secureTextEntry={false}/>
                </View>
                <View style={{marginLeft:Display.w1(12), width:Display.w1(327), backgroundColor:'#F1F2F5', height:0.5}}/>
                <View style={[styles.line, styles.middle, {paddingHorizontal:Display.w1(12), height:Display.w1(51)}]}>
                    <TextView style={{width:Display.w1(80), fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack}}>{'邀请码'}</TextView>
                    <TextView style={{fontSize:util.displayFontSizeLock(14), color:'transparent'}}>{'*'}</TextView>
                    {
                        this.protocolData.inviteCode ?
                            <TextView style={{width:Display.w1(245), fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack}}>{this.protocolData.inviteCode}</TextView>
                            :
                            <TextInput onChangeText={(content) => { this.setState({inviteCode: content}) }}
                                       placeholder={"请输入邀请码"} placeholderTextColor={"#ABB1B8"}
                                       underlineColor='#ffffff'
                                       keyboardType="numeric"
                                       style={{width:Display.w1(245), height: 40, fontSize: util.displayFontSizeLock(14), color:global_mainColor.textBlack}}
                                       value={this.state.inviteCode}
                                       secureTextEntry={false}/>
                    }
                </View>
                <View style={{marginLeft:Display.w1(12), width:Display.w1(327), backgroundColor:'#F1F2F5', height:0.5}}/>
                <View style={[styles.line, styles.middle, {paddingHorizontal:Display.w1(12), height:Display.w1(51)}]}>
                    <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#FF3B30'}}>{'*'}</TextView>
                    <TextView style={{width:Display.w1(80), fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack}}>{'身份证号'}</TextView>
                    <TextInput onChangeText={(content) => { this.setState({idcard: content}) }}
                               placeholder={"请输入身份证号"} placeholderTextColor={"#ABB1B8"}
                               underlineColor='#ffffff'
                               style={{width:Display.w1(245), height: 40, fontSize: util.displayFontSizeLock(14), color:global_mainColor.textBlack}}
                               value={this.state.idcard}
                               secureTextEntry={false}/>
                </View>
                <View style={{marginLeft:Display.w1(12), width:Display.w1(327), backgroundColor:'#F1F2F5', height:0.5}}/>
                <View style={[styles.line, styles.middle, {paddingHorizontal:Display.w1(12), height:Display.w1(51)}]}>
                    <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#FF3B30'}}>{'*'}</TextView>
                    <TextView style={{width:Display.w1(80), fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack}}>{'身份证地址'}</TextView>
                    <TextInput onChangeText={(content) => { this.setState({idcardAddr: content}) }}
                               placeholder={"身份证地址"} placeholderTextColor={"#ABB1B8"}
                               underlineColor='#ffffff'
                               style={{width:Display.w1(245), height: 40, fontSize: util.displayFontSizeLock(14), color:global_mainColor.textBlack}}
                               value={this.state.idcardAddr}
                               secureTextEntry={false}/>
                </View>
                <View style={{marginLeft:Display.w1(12), width:Display.w1(327), backgroundColor:'#F1F2F5', height:0.5}}/>
                <View style={[styles.line, styles.middle, {paddingHorizontal:Display.w1(12), height:Display.w1(51)}]}>
                    <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#FF3B30'}}>{'*'}</TextView>
                    <TextView style={{width:Display.w1(80), fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack}}>{'手机号'}</TextView>
                    <TextInput onChangeText={(content) => { this.setState({phone: content}) }}
                               placeholder={"请输入手机号"} placeholderTextColor={"#ABB1B8"}
                               underlineColor='#ffffff'
                               keyboardType="numeric"
                               style={{width:Display.w1(245), height: 40, fontSize: util.displayFontSizeLock(14), color:global_mainColor.textBlack}}
                               value={this.state.phone}
                               secureTextEntry={false}/>
                </View>
            </View>
        );
    }

    renderStoreInfoInputView = () => {
        return (
            <View style={{width: Display.w1(351), marginLeft:Display.w1(12), borderRadius: 12, backgroundColor: "#ffffff"}}>
                <View style={[styles.line, styles.middle, {paddingHorizontal:Display.w1(12), height:Display.w1(51)}]}>
                    <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#FF3B30'}}>{'*'}</TextView>
                    <TextView style={{width:Display.w1(80), fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack}}>{'企业名称'}</TextView>
                    <TextInput onChangeText={(content) => { this.setState({storeName: content}) }}
                               placeholder={"请输入企业名称"} placeholderTextColor={"#ABB1B8"}
                               underlineColor='#ffffff'
                               style={{width:Display.w1(245), height: 40, fontSize: util.displayFontSizeLock(14), color:global_mainColor.textBlack}}
                               value={this.state.storeName}
                               secureTextEntry={false}/>
                </View>
                <View style={{marginLeft:Display.w1(12), width:Display.w1(327), backgroundColor:'#F1F2F5', height:0.5}}/>
                <View style={[styles.line, styles.middle, {paddingHorizontal:Display.w1(12), height:Display.w1(51)}]}>
                    <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#FF3B30'}}>{'*'}</TextView>
                    <TextView style={{width:Display.w1(80), fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack}}>{'企业地址'}</TextView>
                    <TextInput onChangeText={(content) => { this.setState({storeAddr: content}) }}
                               placeholder={"请输入企业地址"} placeholderTextColor={"#ABB1B8"}
                               underlineColor='#ffffff'
                               style={{width:Display.w1(245), height: 40, fontSize: util.displayFontSizeLock(14), color:global_mainColor.textBlack}}
                               value={this.state.storeAddr}
                               secureTextEntry={false}/>
                </View>
                <View style={{marginLeft:Display.w1(12), width:Display.w1(327), backgroundColor:'#F1F2F5', height:0.5}}/>
                <React.Fragment>
                    <View style={[styles.editLine, styles.middle, {paddingHorizontal:Display.w1(12), marginTop:Display.w1(16)}]}>
                        <TextView style={{width:Display.w1(80), fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack}}>{'证件类型'}</TextView>
                        <TextView style={{fontSize:util.displayFontSizeLock(14), color:'transparent'}}>{'*'}</TextView>
                        <TouchableOpacity style={[styles.editLine]}
                            onPress={() => {
                                if (this.state.idType !== CRED_ORG_USCC) {
                                    this.setState({idType: CRED_ORG_USCC, storeIdNumber: ''});
                                }
                            }}
                        >
                            {
                                this.state.idType == CRED_ORG_USCC ?
                                    <Image style={{width:Display.w1(16), height:Display.w1(16)}} source={require('./img/icon_radio.png')}/>
                                    :<Image style={{width:Display.w1(16), height:Display.w1(16)}} source={require('./img/icon_checkbox_e.png')}/>
                            }
                            <TextView style={{marginLeft:Display.w1(8), fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack}}>{'统一社会信用代码'}</TextView>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.editLine, {marginLeft:Display.w1(17)}]}
                                          onPress={() => {
                                              if (this.state.idType !== CRED_ORG_REGCODE) {
                                                  this.setState({idType: CRED_ORG_REGCODE, storeIdNumber: ''});
                                              }
                                          }}
                        >
                            {
                                this.state.idType == CRED_ORG_REGCODE ?
                                    <Image style={{width:Display.w1(16), height:Display.w1(16)}} source={require('./img/icon_radio.png')}/>
                                    :<Image style={{width:Display.w1(16), height:Display.w1(16)}} source={require('./img/icon_checkbox_e.png')}/>
                            }
                            <TextView style={{marginLeft:Display.w1(8), fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack}}>{'工商注册号'}</TextView>
                        </TouchableOpacity>
                    </View>
                    <View style={[styles.editLine, {marginLeft:Display.w1(92)}]}>
                        <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#FF3B30'}}>{'*'}</TextView>
                        <TextInput onChangeText={(content) => { this.setState({storeIdNumber: content}) }}
                                   placeholder={"请输入"} placeholderTextColor={"#ABB1B8"}
                                   underlineColor='#ffffff'
                                   style={{width:Display.w1(250), height: 40, fontSize: util.displayFontSizeLock(14), color:global_mainColor.textBlack}}
                                   value={this.state.storeIdNumber}
                                   secureTextEntry={false}/>
                    </View>
                </React.Fragment>
                <View style={{marginLeft:Display.w1(12), width:Display.w1(327), backgroundColor:'#F1F2F5', height:0.5}}/>
                <View style={[styles.line, styles.middle, {paddingHorizontal:Display.w1(12), height:Display.w1(51)}]}>
                    <TextView style={{width:Display.w1(80), fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack}}>{'邀请码'}</TextView>
                    <TextView style={{fontSize:util.displayFontSizeLock(14), color:'transparent'}}>{'*'}</TextView>
                    {
                        this.protocolData.inviteCode ?
                            <TextView style={{width:Display.w1(245), fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack}}>{this.protocolData.inviteCode}</TextView>
                            :
                            <TextInput onChangeText={(content) => { this.setState({inviteCode: content}) }}
                                       placeholder={"请输入邀请码"} placeholderTextColor={"#ABB1B8"}
                                       underlineColor='#ffffff'
                                       keyboardType="numeric"
                                       style={{width:Display.w1(245), height: 40, fontSize: util.displayFontSizeLock(14), color:global_mainColor.textBlack}}
                                       value={this.state.inviteCode}
                                       secureTextEntry={false}/>
                    }
                </View>
                <View style={{marginLeft:Display.w1(12), width:Display.w1(327), backgroundColor:'#F1F2F5', height:0.5}}/>
                <View style={[styles.line, styles.middle, {paddingHorizontal:Display.w1(12), height:Display.w1(51)}]}>
                    <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#FF3B30'}}>{'*'}</TextView>
                    <TextView style={{width:Display.w1(80), fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack}}>{'法人姓名'}</TextView>
                    <TextInput onChangeText={(content) => { this.setState({name: content}) }}
                               placeholder={"请输入法人姓名"} placeholderTextColor={"#ABB1B8"}
                               underlineColor='#ffffff'
                               style={{width:Display.w1(245), height: 40, fontSize: util.displayFontSizeLock(14), color:global_mainColor.textBlack}}
                               value={this.state.name}
                               secureTextEntry={false}/>
                </View>
                <View style={{marginLeft:Display.w1(12), width:Display.w1(327), backgroundColor:'#F1F2F5', height:0.5}}/>
                <View style={[styles.line, styles.middle, {paddingHorizontal:Display.w1(12), height:Display.w1(51)}]}>
                    <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#FF3B30'}}>{'*'}</TextView>
                    <TextView style={{width:Display.w1(80), fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack}}>{'法人证件号'}</TextView>
                    <TextInput onChangeText={(content) => { this.setState({idcard: content}) }}
                               placeholder={"请输入法人证件号"} placeholderTextColor={"#ABB1B8"}
                               underlineColor='#ffffff'
                               style={{width:Display.w1(245), height: 40, fontSize: util.displayFontSizeLock(14), color:global_mainColor.textBlack}}
                               value={this.state.idcard}
                               secureTextEntry={false}/>
                </View>
                <View style={{marginLeft:Display.w1(12), width:Display.w1(327), backgroundColor:'#F1F2F5', height:0.5}}/>
                <View style={[styles.line, styles.middle, {paddingHorizontal:Display.w1(12), height:Display.w1(51)}]}>
                    <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#FF3B30'}}>{'*'}</TextView>
                    <TextView style={{width:Display.w1(80), fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack}}>{'手机号'}</TextView>
                    <TextInput onChangeText={(content) => { this.setState({phone: content}) }}
                               placeholder={"请输入手机号"} placeholderTextColor={"#ABB1B8"}
                               underlineColor='#ffffff'
                               keyboardType="numeric"
                               style={{width:Display.w1(245), height: 40, fontSize: util.displayFontSizeLock(14), color:global_mainColor.textBlack}}
                               value={this.state.phone}
                               secureTextEntry={false}/>
                </View>
                <View style={{marginLeft:Display.w1(12), width:Display.w1(327), backgroundColor:'#F1F2F5', height:0.5}}/>
            </View>
        );
    }

    renderRegionBankView = () => {
        return (
            <View style={{width: Display.w1(351), marginLeft:Display.w1(12), marginTop:Display.w1(12), borderRadius: 12, backgroundColor: "#ffffff"}}>
                <View style={[styles.line, styles.middle, {paddingHorizontal:Display.w1(12), height:Display.w1(51)}]}>
                    <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#FF3B30'}}>{'*'}</TextView>
                    <TextView style={{width:Display.w1(80), fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack}}>{'开户名'}</TextView>
                    <TextInput onChangeText={(content) => { this.setState({bankOpenName: content}) }}
                               placeholder={"请输入开户名"} placeholderTextColor={"#ABB1B8"}
                               underlineColor='#ffffff'
                               style={{width:Display.w1(245), height: 40, fontSize: util.displayFontSizeLock(14), color:global_mainColor.textBlack}}
                               value={this.state.bankOpenName}
                               secureTextEntry={false}/>
                </View>
                <View style={{marginLeft:Display.w1(12), width:Display.w1(327), backgroundColor:'#F1F2F5', height:0.5}}/>
                <View style={[styles.line, styles.middle, {paddingHorizontal:Display.w1(12), height:Display.w1(51)}]}>
                    <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#FF3B30'}}>{'*'}</TextView>
                    <TextView style={{width:Display.w1(80), fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack}}>{'开户行'}</TextView>
                    <TextInput onChangeText={(content) => { this.setState({bankName: content}) }}
                               placeholder={"请输入开户行"} placeholderTextColor={"#ABB1B8"}
                               underlineColor='#ffffff'
                               style={{width:Display.w1(245), height: 40, fontSize: util.displayFontSizeLock(14), color:global_mainColor.textBlack}}
                               value={this.state.bankName}
                               secureTextEntry={false}/>
                </View>
                <View style={{marginLeft:Display.w1(12), width:Display.w1(327), backgroundColor:'#F1F2F5', height:0.5}}/>
                <View style={[styles.line, styles.middle, {paddingHorizontal:Display.w1(12), height:Display.w1(51)}]}>
                    <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#FF3B30'}}>{'*'}</TextView>
                    <TextView style={{width:Display.w1(80), fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack}}>{'银行卡号'}</TextView>
                    <TextInput onChangeText={(content) => { this.setState({bankCardNumber: content}) }}
                               placeholder={"请输入银行卡号"} placeholderTextColor={"#ABB1B8"}
                               underlineColor='#ffffff'
                               style={{width:Display.w1(245), height: 40, fontSize: util.displayFontSizeLock(14), color:global_mainColor.textBlack}}
                               value={this.state.bankCardNumber}
                               secureTextEntry={false}/>
                </View>
                <View style={{marginLeft:Display.w1(12), width:Display.w1(327), backgroundColor:'#F1F2F5', height:0.5}}/>
                <View style={[styles.line, styles.middle, {paddingHorizontal:Display.w1(12), height:Display.w1(51)}]}>
                    <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#FF3B30'}}>{'*'}</TextView>
                    <TextView style={{width:Display.w1(80), fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack}}>{'电子邮箱'}</TextView>
                    <TextInput onChangeText={(content) => { this.setState({email: content}) }}
                               placeholder={"请输入电子邮箱"} placeholderTextColor={"#ABB1B8"}
                               underlineColor='#ffffff'
                               style={{width:Display.w1(245), height: 40, fontSize: util.displayFontSizeLock(14), color:global_mainColor.textBlack}}
                               value={this.state.email}
                               secureTextEntry={false}/>
                </View>
            </View>
        );
    }

    renderContentView = () => {
        if (!this.protocolData) {
            return null;
        }

        let fileName = '《' + this.protocolData.fileName + '》';
        let submitBackgroundColor = global_mainColor.mainColor;

        return (
            <View style={{flex:1, backgroundColor:global_mainColor.backgroundColor}}>
                <TitleBar leftView={this.getBackView()} titleView={'身份认证'}/>
                <ScrollView>
                    <View style={[styles.centerView, {width:'100%', paddingVertical:Display.w1(16), paddingHorizontal:Display.w1(12)}]}>
                        <TextView style={{fontSize:util.displayFontSizeLock(16), color:global_mainColor.textBlack}}>您正在提交和{fileName}相关协议的资料</TextView>
                        {
                            this.protocolData.signStatus == 2 && this.protocolData.auditMemo && this.protocolData.signIde == this.signIde ?
                                <TextView style={{fontSize:util.displayFontSizeLock(14), color:"#ff6767", marginTop:Display.w1(12)}}>审核不通过：{this.protocolData.auditMemo}</TextView>
                                :null
                        }
                    </View>
                    {
                        this.signIde == PERSONAL ?
                            this.renderPersonInfoInputView()
                            :this.renderStoreInfoInputView()
                    }
                    {/*区县正式银行卡*/}
                    {
                        this.protocolData.type == 'region' ?
                            this.renderRegionBankView()
                            :null
                    }
                    {
                        this.renderIdCardView()
                    }
                    <TouchableOpacity style={[styles.centerView, {
                        width: Display.w1(343),
                        height: Display.w1(44),
                        marginLeft: Display.w1(16),
                        marginTop: Display.w1(16),
                        backgroundColor: submitBackgroundColor,
                        borderRadius: Display.w1(22)
                    }]} onPress={press.onPress(this.btnSubmit)}>
                        <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#fff'}}>{'下一步'}</TextView>
                    </TouchableOpacity>
                    <View style={{height:Display.w1(12)}}/>
                </ScrollView>
                {/*提示框*/}
                <ModelAlert ref={(ref) => { this.alertRef = ref; }} title={'提示'} />
                {
                    this.state.bShowLicenseExample ?
                        <TouchableOpacity style={[styles.absolute, styles.centerView, {width: '100%', height: '100%', backgroundColor:'rgba(0,0,0,0.5)'}]} activeOpacity={1} onPress={this.showLicenseExample}>
                            <View style={[styles.centerView, {width:Display.w1(307), borderRadius:Display.w1(12), backgroundColor:'#fff', overflow:'hidden'}]}>
                                <TextView style={{color:global_mainColor.textBlack, fontSize:16, marginTop:Display.w1(23), fontWeight:'600'}}>企业上传附件示例</TextView>
                                <Image style={{width:Display.w1(283), height:Display.w1(284), marginTop:Display.w1(8), resizeMode:'contain'}} source={require('./img/license_example.png')}/>
                                <View style={[styles.centerView, {width:'100%', height:Display.w1(45)}]}>
                                    <TextView style={{fontSize:16, color:global_mainColor.mainColor}}>我知道了</TextView>
                                </View>
                            </View>
                        </TouchableOpacity>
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

export default ProtocolSubmit;

class IdCardMediaEditor extends MediaEditor<{}> {

    constructor(props) {
        super(props);

        this.state = {status:"content", uploadPercent:'0%'};
    }

    static defaultProps = {
        bIsFront:false,
        uploadFuncSuccess:null,
        uploadFunc:null,
    }

    props : {
        bIsFront: PropTypes.bool,
        uploadFunc: PropTypes.func,
        uploadFuncSuccess: PropTypes.func,
    };

    uploadCardImg = (path, front) => {
        if (path) {
            let wi = 1920;
            let hi = 1080;
            this.setState({status:'loading'});
            AliyunOSS.addEventListener('uploadProgress', this.uploadProgress);

            this.props.uploadFunc && this.props.uploadFunc();
            api.uploadImages([path], 'merchant/bank', wi, hi,
                (status, resultCode, message, data) =>{
                    var arr = [];
                    if (data) {
                        for(var i = 0; i < data.length ; i ++) {
                            arr.push(this.getUrl(data[i]));
                        }
                        if (arr[0]) {
                            this.props.uploadFuncSuccess && this.props.uploadFuncSuccess(arr[0]);
                            this.setState({status:'content'});
                        }
                    }
                    AliyunOSS.removeEventListener('uploadProgress', this.uploadProgress);
                },
                (status, resultCode, message, data) =>{
                    AliyunOSS.removeEventListener('uploadProgress', this.uploadProgress);
                    this.setState({status:'content'});
                    Toast.show(message+resultCode, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                });
        }
    }

    getUrl = (data) => {
        if (data.oss) {
            return data.oss;
        } else {
            return data.url;
        }
    };

    uploadProgress = (data) => {
        var percent = Math.floor(data.currentSize / data.totalSize * 100).toFixed(0);
        this.setState({uploadPercent:percent+'%'})
    }

    idCardCamera = () => {
        CheckinConstant.openIdCardCamera(this.props.bIsFront, (path)=>{ this.uploadCardImg(path, this.props.bIsFront); });
    }

    render() {
        //身份证正面
        var uploadView = <View style={[styles.centerView, {width:Display.w1(221), height:Display.w1(135), borderRadius:12, backgroundColor:'#F8F8F8'}]}>
            {
                this.props.bIsFront ?
                    <Image style={{width:Display.w1(144), height:Display.w1(102)}} source={require('./img/idcard_front.png')}/>
                    :
                    <Image style={{width:Display.w1(144), height:Display.w1(102)}} source={require('./img/idcard_back.png')}/>
            }
            {
                this.state.status == 'loading' ?
                    <TextView style={{fontSize:14, color:"#a0a0a0", marginTop:Display.w1(4)}}>{this.state.uploadPercent}</TextView>
                    :null
            }
        </View>

        return (
            <TouchableOpacity  activeOpacity={0.9} onPress={press.onPress(this.idCardCamera)}>
                {uploadView}
            </TouchableOpacity>
        );
    }
}
