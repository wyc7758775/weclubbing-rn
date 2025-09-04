import React from "react";
import {Image, ImageBackground, Text, TouchableOpacity, View, ScrollView, Dimensions, DeviceEventEmitter} from "react-native";

import Toast from "react-native-root-toast";
import AliyunOSS from "react-native-aliyun-oss-cp";
import RNMediaPicker from "react-native-media-picker";

import styles from "../core/styles";
import Display from "../core/Display";
import press from "../core/press";
import constant from "../core/constant";
import util from "../core/util";
import api from "../core/api";
import NavView from "../core/NavView";

import certApi from "./api/index";

import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import ArrowLeft from "../component/ArrowLeft";
import MultiView from "../component/multiview";
import ModelAlert from "../component/ModelAlert";
import TextInput from "../component/textinput";
import DatePicker from "../component/DatePicker";
import ArrowRight from "../component/ArrowRight";

import LicenseUploadView from "./module/LicenseUploadView";
import IdentityUploadView from "./module/IdentityUploadView";
import AuthorizationUploadView from "./module/AuthorizationUploadView";

const screenW = Dimensions.get('window').width;

/**
 * 推广人身份认证
 */
export class AuthcPromoterIdentity extends NavView{

    constructor(props) {
        super(props);
        this.state = {
            status:'content',
            validST: null, //有效期
            validET: null, //有效期
            authorizationTime: null,    //授权日期
            idCard_front:'',            // 身份证正面
            idCard_back:'',            // 身份证反面
            idCardNumber: '',            // 身份证号码
            idCardName: '',            // 身份证名字
            license:'',                 //营业执照
            licenseNum:'',                 //营业执照统一信用码
            authorization:'',           //授权书
            licenseData:null,
            bankCardName:'',            //持卡人姓名
            bankCardIdCardNum:'',       //身份证号码
            bankCardNum:'',             //银行卡卡号
            bankCardPhone:'',           //银行预留手机号
            creditCodeRelatedCount:0,       //统一信用码关联账号数量
            creditCodeRelatedMaxCount:0,       //统一信用码关联账号最大数量
        }
    }

    componentDidMount() {
        //身份认证
        this.setState({status:'loading'});
        certApi.getCertList({}, this.getCertListSuccess, this.getCertListError);
    }

    getCertListSuccess = (status, resultCode, message, data) => {
        if(data){
            let licenseData = null;
            for (let i = 0; i < data.length; i++) {
                if (data[i].type == 'license') {
                    licenseData = data[i];
                }
            }

            if (licenseData) {
                let idCardName = licenseData.corpName ? licenseData.corpName : '';
                let validST = licenseData.corpValidST ? new Date(licenseData.corpValidST) : null;
                let validET = licenseData.corpValidET ? new Date(licenseData.corpValidET) : null;
                let authorizationTime = licenseData.authorizationDate ? new Date(licenseData.authorizationDate) : null;
                let idCardNumber = licenseData.corpIdCard ? licenseData.corpIdCard : '';
                if (licenseData.corpIdCardPic) {
                    let urls = util.jsonParse(licenseData.corpIdCardPic);
                    if (urls && urls[0] && urls[1]) {
                        this.setState({idCard_front:urls[0], idCard_back:urls[1]});
                    }
                }

                let licenseNum = licenseData.url ? licenseData.url : '';
                let bankCardName = '';
                let bankCardIdCardNum = '';
                let bankCardNum = '';
                let bankCardPhone = '';
                if (licenseData.bankCardData) {
                    bankCardName = licenseData.bankCardData.name ? licenseData.bankCardData.name : '';
                    bankCardIdCardNum = licenseData.bankCardData.idCard ? licenseData.bankCardData.idCard : '';
                    bankCardNum = licenseData.bankCardData.bankCard ? licenseData.bankCardData.bankCard : '';
                    bankCardPhone = licenseData.bankCardData.phone ? licenseData.bankCardData.phone : '';
                }

                if (licenseData.urls) {
                    let urls = util.jsonParse(licenseData.urls);
                    if (urls && urls[0]) {
                        this.setState({license:urls[0]});
                    }
                    if (urls && urls[1]) {
                        this.setState({authorization:urls[1]});
                    }
                }
                this.setState({
                    idCardName: idCardName,
                    validST: validST,
                    validET: validET,
                    authorizationTime: authorizationTime,
                    idCardNumber: idCardNumber,
                    licenseData: licenseData,
                    licenseNum: licenseNum,
                    bankCardName: bankCardName,
                    bankCardIdCardNum: bankCardIdCardNum,
                    bankCardNum: bankCardNum,
                    bankCardPhone: bankCardPhone,
                }, this.getCreditCodeCount);
            }
        }
        this.setState({status:'content'});
    };

    getCertListError = (status, resultCode, message, data) => {
        this.getCreditCodeCount();
        this.setState({status:'content'});
    };

    setCertificateUrls = (data) => {
        if (data) {
            if (data.idcard_front !== null && data.idcard_front !== undefined) {
                this.setState({idCard_front:data.idcard_front}, ()=>{
                    if (this.state.idCard_front) {
                        this.setState({status:'loading'});
                        api.scanIdCard(this.state.idCard_front, 'back',
                            (status, resultCode, message, data) => {
                                this.scanIdCardSuccess(status, resultCode, message, data, 'back');
                            },
                            (status, resultCode, message, data) => {
                                this.scanIdCardError(status, resultCode, message, data, 'back');
                            }
                        );
                    }else {
                        this.setState({validST:null, validET:null});
                    }
                });
            }
            if (data.idcard_back !== null && data.idcard_back !== undefined) {
                this.setState({idCard_back:data.idcard_back}, ()=>{
                    if (this.state.idCard_back) {
                        this.setState({status:'loading'});
                        api.scanIdCard(this.state.idCard_back, 'face',
                            (status, resultCode, message, data) => {
                                this.scanIdCardSuccess(status, resultCode, message, data, 'face');
                            },
                            (status, resultCode, message, data) => {
                                this.scanIdCardError(status, resultCode, message, data, 'face');
                            }
                        );
                    }else {
                        this.setState({idCardNumber:'', idCardName:''});
                    }
                });
            }
        }
    }

    authorizationTimeSet = (time) => {
        this.setState({authorizationTime: time});
    }

    // 设置证件有效期
    validPeriodSt = (time) => {
        this.setState({validST: time});
    }

    // 设置证件有效期
    validPeriodEt = (time) => {
        this.setState({validET: time});
    }

    //统一信用码关联账号数量
    getCreditCodeCount = () => {
        certApi.countCreditCode({creditCode:this.state.licenseNum},
            (status, resultCode, message, data)=>{
                if (data) {
                    this.setState({creditCodeRelatedCount:data.count, creditCodeRelatedMaxCount:data.max});
                }
            }
        );
    }

    scanIdCardSuccess = (status, resultCode, message, data, type) => {
        this.setState({status:'content'});
        if (data) {
            if (type == 'face') {
                this.setState({idCardName:data.name, idCardNumber:data.num});
            }else if (type == 'back') {
                if (data.start_date && data.start_date.length == 8 && !isNaN(Number(data.start_date))) {
                    let start_y = data.start_date.substring(0, 4);
                    let start_m = data.start_date.substring(4, 6);
                    let start_d = data.start_date.substring(6, 8);
                    let timeFormat = start_y + '/' + start_m + '/' + start_d;
                    this.setState({validST:new Date(timeFormat)});
                }
                if (data.end_date && data.end_date.length == 8 && !isNaN(Number(data.end_date))) {
                    let end_y = data.end_date.substring(0, 4);
                    let end_m = data.end_date.substring(4, 6);
                    let end_d = data.end_date.substring(6, 8);
                    let timeFormat = end_y + '/' + end_m + '/' + end_d;
                    this.setState({validET:new Date(timeFormat)});
                }
            }
        }
    };

    scanIdCardError = (status, resultCode, message, data, type) => {
        this.setState({status:'content'});
        if (type == 'face') {
            this.setState({idCardNumber:'', idCardName:''});
        }else if (type == 'back') {
            this.setState({validST:null, validET:null});
        }
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    };

    diffArr = (arr1, arr2) => {
        var bAlbumBgDiff = false;
        if (arr1 && arr2) {
            if (arr1.length != arr2.length) {
                bAlbumBgDiff = true;
            }else {
                for (var i = 0; i < arr2.length; i++) {
                    if (arr1[i] != arr2[i]) {
                        bAlbumBgDiff = true;
                        break;
                    }
                }
            }
        }else if ((arr1 && arr1.length > 0) || (arr2 && arr2.length)) {
            bAlbumBgDiff = true;
        }
        return bAlbumBgDiff;
    }

    //判断每一项的数据是否修改
    checkItemDataIsEdit = () => {
        if (this.state.licenseData) {
            //营业执照和授权委托书
            let licenseData = '';
            let authorizationData = '';
            if (this.state.licenseData.urls) {
                let urls = util.jsonParse(this.state.licenseData.urls);
                if (urls && urls[0]) {
                    licenseData = urls[0];
                }
                if (urls && urls[1]) {
                    authorizationData = urls[1];
                }
            }
            if (this.state.license !== licenseData) {
                return true;
            }
            if (this.state.authorization !== authorizationData) {
                return true;
            }

            //统一信用代码
            let licenseNumData = this.state.licenseData.url ? this.state.licenseData.url : '';
            if (this.state.licenseNum !== licenseNumData) {
                return true;
            }

            //身份证正反面，姓名，号码
            let idCardNameData = this.state.licenseData.corpName ? this.state.licenseData.corpName : '';
            let idCardNumberData = this.state.licenseData.corpIdCard ? this.state.licenseData.corpIdCard : '';
            let idCard_frontData = '';
            let idCard_backData = '';
            if (this.state.licenseData.corpIdCardPic) {
                let urls = util.jsonParse(this.state.licenseData.corpIdCardPic);
                if (urls && urls[0] && urls[1]) {
                    idCard_frontData = urls[0];
                    idCard_backData = urls[1];
                }
            }
            if (this.state.idCard_front !== idCard_frontData) {
                return true;
            }
            if (this.state.idCard_back !== idCard_backData) {
                return true;
            }
            if (this.state.idCardName !== idCardNameData) {
                return true;
            }
            if (this.state.idCardNumber !== idCardNumberData) {
                return true;
            }

            //银行卡，姓名，身份证号码，卡号，手机号
            let bankCardNameData = '';
            let bankCardIdCardNumData = '';
            let bankCardNumData = '';
            let bankCardPhoneData = '';
            if (this.state.licenseData.bankCardData) {
                bankCardNameData = this.state.licenseData.bankCardData.name ? this.state.licenseData.bankCardData.name : '';
                bankCardIdCardNumData = this.state.licenseData.bankCardData.idCard ? this.state.licenseData.bankCardData.idCard : '';
                bankCardNumData = this.state.licenseData.bankCardData.bankCard ? this.state.licenseData.bankCardData.bankCard : '';
                bankCardPhoneData = this.state.licenseData.bankCardData.phone ? this.state.licenseData.bankCardData.phone : '';
            }
            if (this.state.bankCardName !== bankCardNameData) {
                return true;
            }
            if (this.state.bankCardNum !== bankCardNumData) {
                return true;
            }
            if (this.state.bankCardIdCardNum !== bankCardIdCardNumData) {
                return true;
            }
            if (this.state.bankCardPhone !== bankCardPhoneData) {
                return true;
            }

            //授权日期
            let authorizationTimeFormat = null;
            if (this.state.authorizationTime) {
                authorizationTimeFormat = util.format(this.state.authorizationTime, 'YYYY-MM-DD');
            }
            let authorizationDataFormat = null;
            if (this.state.licenseData.authorizationDate) {
                authorizationDataFormat = util.format(this.state.licenseData.authorizationDate, 'YYYY-MM-DD');
            }
            if (authorizationTimeFormat !== authorizationDataFormat) {
                return true;
            }
        }else {
            return true;
        }
        return false;
    }

    // 校验身份证和姓名
    checkData = () => {
        if (!this.state.license) {
            Toast.show("请上传营业执照", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        if (!this.state.licenseNum) {
            Toast.show("请输入统一信用代码", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        if (!this.state.idCardName) {
            Toast.show("请输入法人身份证姓名", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        if (!this.state.idCardNumber) {
            Toast.show("请输入法人身份证号码", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        // 验证身份证号码
        let idCardReg = /^[1-9]\d{7}((0\d)|(1[0-2]))(([0|1|2]\d)|3[0-1])\d{3}$|^[1-9]\d{5}[1-9]\d{3}((0\d)|(1[0-2]))(([0|1|2]\d)|3[0-1])\d{3}([0-9]|X)$/;
        if(!(idCardReg.test(this.state.idCardNumber))) {
            Toast.show("法人身份证号码格式不合法", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }

        if (!this.state.idCard_front) {
            Toast.show("请上传身份证国徽面", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        if (!this.state.idCard_back) {
            Toast.show("请上传身份证人像面", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }

        var bankCard = this.state.bankCardNum.replace(/[^0-9]*/g,'');
        if (!this.state.bankCardName) {
            Toast.show("请输入持卡人姓名", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        if (bankCard.length == 0) {
            Toast.show('请输入银行卡卡号', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
            return;
        }
        if (!this.state.bankCardIdCardNum) {
            Toast.show('请输入身份证号', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
            return;
        }
        if(!(idCardReg.test(this.state.bankCardIdCardNum))) {
            Toast.show("身份证号码格式不合法", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        if (!this.state.bankCardPhone) {
            Toast.show('请输入手机号码', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
            return;
        }

        if(!util.isRealPhone(this.state.bankCardPhone)){
            Toast.show("请输入正确手机号码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }


        if (!this.state.authorization) {
            Toast.show("请上传授权委托书", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }

        if (!this.state.authorizationTime) {
            Toast.show("请选择授权日期", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.checkItemDataIsEdit() == false) {
            Toast.show("你当前没有任何修改", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        let licenseUrls = [];
        if (this.state.license) {
            licenseUrls.push(this.state.license)
            if (this.state.authorization) {
                licenseUrls.push(this.state.authorization)
            }
        }
        let licenseAndBankData = {
            corpName:this.state.idCardName,
            corpIdCard:this.state.idCardNumber,
            corpIdCardPic:util.jsonStringify([this.state.idCard_front, this.state.idCard_back]),
            corpValidST:this.state.validST ? util.format(this.state.validST, 'YYYY-MM-DD') : null,
            corpValidET:this.state.validET ? util.format(this.state.validET, 'YYYY-MM-DD') : null,
            authorizationDate:this.state.authorizationTime ? util.format(this.state.authorizationTime, 'YYYY-MM-DD') : null,
            url:this.state.licenseNum,
            urls:licenseUrls,
            name:this.state.bankCardName,
            idCard:this.state.bankCardIdCardNum,
            bankCard:this.state.bankCardNum,
            phone:this.state.bankCardPhone,
        };
        let params = {};
        params.licenseAndBank = util.jsonStringify(licenseAndBankData);
        params.items = 'licenseAndBank';
        this.setState({status:'loading'});
        // console.warn(params)
        certApi.certSave(params,this.certSuccess,this.certError);
    }

    certSuccess = (status, resultCode, message, data) =>{
        this.setState({status:'content'});
        DeviceEventEmitter.emit('IdCardCertSuccess');
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        this.changeViewAuto('FillTheInformationComplete');
    }

    certError = (status, resultCode, message, data) =>{
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    }

    setLicenseUrls = (url) => {
        this.setState({license:url});
    }

    setAuthorizationUrls = (url) => {
        this.setState({authorization:url});
    }

    showIdCardMemo = () => {
        if (this.state.licenseData && this.state.licenseData.status == 0) {
            if (this.alertRef) {
                let memo = this.state.licenseData.memo ? this.state.licenseData.memo : '';
                this.alertRef.show({title:'审核不通过', description:memo, bShowCancel:false});
            }
        }
    }

    btnScanCard = (type) => {
        if(this.state.status == "loading")return;
        let wi = 1920;
        let hi = 885;

        let w = screenW;
        let h = Math.floor(w * hi / wi);
        RNMediaPicker.showImagePicker({
            count: 1,
            isCamera: true,
            isCrop: false,
            CropW: wi,
            CropH: hi,
            isGif: false,
            showCropCircle: false,
            circleCropRadius: 0,
            showCropFrame: true,
            showCropGrid: false,
            quality: 90
        }, (err, files) => {
            if(!err && files.length > 0) {
                var list = [];
                for(var i = 0; i<files.length; i++){
                    list.push(files[i].uri);
                }
                this.setState({status:'loading', scanType:type});
                api.uploadImages(list, 'merchant/bank', wi, hi, this.editMediaSuccess, this.editMediaError);
            }
        });
    }

    getUrl = (data) => {
        if (data.oss) {
            return data.oss;
        } else {
            return data.url;
        }
    };

    editMediaSuccess = (status, resultCode, message, data) => {
        var arr = [];
        if (data) {
            for(var i = 0; i < data.length ; i ++) {
                arr.push(this.getUrl(data[i]));
            }
            if (arr.length > 0) {
                api.scanBankCard(arr[0], this.scanBankCardSuccess, this.scanBankCardError);
            }
        }
    };

    editMediaError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show('编辑错误！' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    scanBankCardSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({bankCardNum:data.card_num});
        }
        this.setState({status:'content'});
    };

    scanBankCardError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        if (resultCode == 'api_error') {
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else {
            Toast.show('编辑错误！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    };

    renderLicenseView = () => {
        let statusStr = '';        //0被拒绝  1审核中  2通过
        if (this.state.licenseData) {
            if (this.state.licenseData.status == 0) {
                statusStr = '点击查看拒绝理由';
            }else if (this.state.licenseData.status == 1) {
                statusStr = '审核中';
            }
        }

        return (
            <View>
                <View style={[styles.line, styles.middle, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                    <TextView style={{fontSize: 16, color:'#37424D', fontWeight:'500'}}>营业执照</TextView>
                    <View style={{flex:1}}/>
                    {
                        this.state.creditCodeRelatedMaxCount ?
                            <TextView style={[{fontSize: 12, color:global_mainColor.mainColor}]}>一张营业执照只能绑定{this.state.creditCodeRelatedMaxCount}个掌创人生账户</TextView>
                            :null
                    }
                </View>
                <View style={[styles.line, styles.middle, {height:Display.w1(48), width:'100%', paddingHorizontal:Display.w1(16)}]}>
                    <TextView style={{fontSize: 14, color:'#37424D'}}>统一信用代码</TextView>
                    {
                        statusStr ?
                            <TouchableOpacity style={styles.editLine} onPress={this.showLicenseMemo}>
                                <Image style={{width:Display.w1(16), height:Display.w1(16), tintColor:'#FF3B30', marginLeft:Display.w1(4)}} source={require('../img/icon/icon_circle_question.png')}/>
                                <TextView style={{fontSize:12, color:'#FF3B30', marginLeft:Display.w1(4)}} onPress={this.showIdCardMemo}>{statusStr}</TextView>
                            </TouchableOpacity>
                            :null
                    }
                    <TextInput placeholder="请输入统一信用代码" placeholderTextColor={"#D8D8D8"}
                               value={this.state.licenseNum}
                               onChangeText={(text) => {
                                   this.setState({licenseNum: text});
                               }}
                               onBlur={this.getCreditCodeCount}
                               maxLength={20}
                               style={[{
                                   flex:1,
                                   textAlign: 'right',
                                   width: Display.w1(160),
                                   fontSize: 14,
                                   color: '#37424D'
                               }]}
                    />
                </View>
                <LicenseUploadView onSetStateFunc={this.setLicenseUrls} license={this.state.license}/>
                <View style={[styles.centerView, {height:Display.w1(40)}]}>
                    <TextView style={{fontSize: 11, color:this.state.creditCodeRelatedCount >= this.state.creditCodeRelatedMaxCount ? '#FF3B30' : '#37424D'}}>当前已绑定账号：{this.state.creditCodeRelatedCount}</TextView>
                </View>
            </View>
        )
    }

    renderIdCardView = () => {
        return (
            <View>
                <View style={[styles.editLine, {height:Display.w1(48), paddingLeft:Display.w1(16)}]}>
                    <TextView style={{fontSize: 16, color:'#37424D', fontWeight:'500'}}>法人/经营者信息</TextView>
                </View>
                <IdentityUploadView idcard_front={this.state.idCard_front}
                                    idcard_back={this.state.idCard_back}
                                    onSetStateFunc={this.setCertificateUrls}
                />
                {/*姓名*/}
                <View style={{paddingHorizontal:Display.w1(16)}}>
                    <View
                        style={[
                            styles.line,
                            styles.middle,
                            {
                                height:Display.w1(48)
                            }]}
                    >
                        <TextView style={[styles.fontDeep14]}>姓名</TextView>
                        <View style={{flex:1}}/>
                        {/*<TextView style={[{fontSize: 14, color:'#37424D'}]}>{this.state.idCardName}</TextView>*/}
                        <TextInput placeholder="您的真实姓名" placeholderTextColor={"#D8D8D8"}
                                   value={this.state.idCardName}
                                   onChangeText={ (text) => { this.setState({idCardName: text}); } }
                                   maxLength={20}
                                   style={[{textAlign:'right', width:Display.w1(160),marginLeft:Display.w1(50), fontSize: 14, color:'#37424D'}]}
                        />
                    </View>
                </View>
                {/*下标线*/}
                <View style={{borderBottomWidth: 1,borderBottomColor: '#eee',marginLeft:Display.w1(16)}}/>
                {/*证件号码*/}
                <View style={[styles.line, styles.middle, {paddingHorizontal:Display.w1(16), height:Display.w1(48)}]}>
                    <View style={[styles.line,styles.middle,{flex:1}]}>
                        <TextView style={[styles.fontDeep14]}>证件号码</TextView>
                    </View>
                    {/*<TextView style={[{fontSize: 14, color:'#37424D'}]}>{this.state.idCardNumber}</TextView>*/}
                    <TextInput placeholder="请输入证件号码" placeholderTextColor={"#D8D8D8"}
                               onChangeText={ (text) => { this.setState({idCardNumber:text}); } }
                               value={this.state.idCardNumber}
                               maxLength={20}
                               style={[{textAlign:'right', width:Display.w1(200),marginLeft:Display.w1(50), fontSize: 14, color:'#37424D'}]}
                    />
                </View>
                <View style={{borderBottomWidth: 1,borderBottomColor: '#eee',marginLeft:Display.w1(16)}}/>
                <View style={[styles.line, styles.middle, {paddingLeft:Display.w1(16), paddingRight:Display.w1(16), height:Display.w1(48)}]}>
                    <TextView style={[styles.fontDeep14]}>证件有效期</TextView>
                    <View style={{flex:1}}/>
                    {
                        this.state.validST ?
                            <TextView style={[{fontSize: 14, color:'#37424D'}]}>{util.format(this.state.validST, 'YYYY-MM-DD')}至</TextView>
                            :null
                    }
                    {
                        this.state.validET ?
                            <TextView style={[{fontSize: 14, color:'#37424D'}]}>{util.format(this.state.validET, 'YYYY-MM-DD')}</TextView>
                            :
                            <View>
                                {
                                    this.state.validST ?
                                        <TextView style={[{fontSize: 14, color:'#37424D'}]}>长期</TextView>
                                        :null
                                }
                            </View>
                    }
                </View>
            </View>
        );
    }

    renderBankCardView = () => {
        return (
            <View>
                <View style={[styles.line, styles.middle, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                    <TextView style={{fontSize: 16, color:'#37424D', fontWeight:'500'}}>绑定法人/委托代理人银行卡</TextView>
                </View>
                <View style={[styles.line, styles.middle, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                    <View style={[styles.line,styles.middle,{flex:1}]}>
                        <TextView style={[styles.fontDeep14]}>持卡人姓名</TextView>
                    </View>
                    {/*<TextView style={[{fontSize: 14, color:'#37424D'}]}>{this.state.bankCardName}</TextView>*/}
                    <TextInput placeholder="请输入法人或委托代理人的姓名" placeholderTextColor={"#D8D8D8"}
                               onChangeText={ (text) => { this.setState({bankCardName:text}); } }
                               value={this.state.bankCardName}
                               maxLength={20}
                               style={[{textAlign:'right', width:Display.w1(160),marginLeft:Display.w1(50), fontSize: 14, color:'#37424D'}]}
                    />
                </View>
                {/*下标线*/}
                <View style={{borderBottomWidth: 1,borderBottomColor: '#eee',marginLeft:Display.w1(16)}}/>
                <View style={[styles.line, styles.middle, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                    <View style={[styles.line,styles.middle,{flex:1}]}>
                        <TextView style={[styles.fontDeep14]}>身份证号码</TextView>
                    </View>
                    {/*<TextView style={[{fontSize: 14, color:'#37424D'}]}>{this.state.bankCardIdCardNum}</TextView>*/}
                    <TextInput placeholder="持卡人姓名对应身份证号" placeholderTextColor={"#D8D8D8"}
                               onChangeText={ (text) => { this.setState({bankCardIdCardNum:text}); } }
                               value={this.state.bankCardIdCardNum}
                               maxLength={20}
                               style={[{textAlign:'right', width:Display.w1(170),marginLeft:Display.w1(50), fontSize: 14, color:'#37424D'}]}
                    />
                </View>
                {/*下标线*/}
                <View style={{borderBottomWidth: 1,borderBottomColor: '#eee',marginLeft:Display.w1(16)}}/>
                <View style={[styles.line, styles.middle, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                    <View style={[styles.line,styles.middle,{flex:1}]}>
                        <TextView style={[styles.fontDeep14]}>银行卡卡号</TextView>
                    </View>
                    {/*<TextView style={[{fontSize: 14, color:'#37424D'}]}>{this.state.bankCardNum}</TextView>*/}
                    <TextInput placeholder="持卡人银行卡卡号" placeholderTextColor={"#D8D8D8"}
                               onChangeText={ (text) => { this.setState({bankCardNum:text}); } }
                               value={this.state.bankCardNum}
                               maxLength={20}
                               style={[{textAlign:'right', width:Display.w1(170),marginLeft:Display.w1(50), fontSize: 14, color:'#37424D'}]}
                    />
                    <TouchableOpacity onPress={press.onPress(this.btnScanCard)}>
                        <Image source={require('../img/scan.png')} style={[{marginLeft:Display.w1(5), width:Display.w1(17), height:Display.w1(17), tintColor:'#323232'}]}/>
                    </TouchableOpacity>
                </View>
                {/*下标线*/}
                <View style={{borderBottomWidth: 1,borderBottomColor: '#eee',marginLeft:Display.w1(16)}}/>
                <View style={[styles.line, styles.middle, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                    <View style={[styles.line,styles.middle,{flex:1}]}>
                        <TextView style={[styles.fontDeep14]}>银行预留手机号</TextView>
                    </View>
                    {/*<TextView style={[{fontSize: 14, color:'#37424D'}]}>{this.state.bankCardPhone}</TextView>*/}
                    <TextInput placeholder="预留手机号" placeholderTextColor={"#D8D8D8"}
                               onChangeText={ (text) => { this.setState({bankCardPhone:text}); } }
                               keyboardType="numeric"
                               value={this.state.bankCardPhone}
                               maxLength={20}
                               style={[{textAlign:'right', width:Display.w1(100),marginLeft:Display.w1(50), fontSize: 14, color:'#37424D'}]}
                    />
                </View>
            </View>
        );
    }

    renderAuthorizationView = () => {
        return (
            <View>
                <View style={[styles.line, styles.middle, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                    <TextView style={{fontSize: 14, color:'#37424D', fontWeight:'500'}}>授权委托书</TextView>
                </View>
                <AuthorizationUploadView authorization={this.state.authorization} onSetStateFunc={this.setAuthorizationUrls}/>
                <View style={{height:Display.w1(12)}}/>
                <View style={[styles.editLine, {paddingHorizontal:Display.w1(16), height:Display.w1(48)}]}>
                    <TextView style={{fontSize:14, color:"#37424D"}}>授权日期</TextView>
                    <View style={{flex:1}}/>
                    <DatePicker time={this.state.authorizationTime} color='#37424D' fontSize={14} onSelect={this.authorizationTimeSet}/>
                    <View style={{width:Display.w1(12)}}/>
                    <ArrowRight stroke={"#808080"} width={Display.w1(7)} height={Display.w1(12)}></ArrowRight>
                </View>
            </View>
        )
    }

    renderContentView = () => {
        // 标题栏左边按钮,返回到上一页
        let leftView=
            <TouchableOpacity style={{padding: Display.w1(15), width: Display.w1(80)}}
                                       onPress={press.onPress(() => {
                                           DeviceEventEmitter.emit('NavView', {func:'pop'});
                                       })}>
                <ArrowLeft width={Display.w1(10)} height={Display.w1(15)} stroke={'#000'}/>
            </TouchableOpacity>

        return (
            <View style={{backgroundColor: '#fff', height: '100%'}}>
                <TitleBar leftView={leftView}
                          titleView={
                              <View style={[styles.middle,styles.center,{paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}]}>
                                  <TextView numberOfLines={1} style={[styles.fontWhite18,{color: '#000'}]}>资质认证</TextView>
                              </View>
                          }
                />
                <ScrollView>
                    <View style={{height: Display.w1(8), backgroundColor: '#f6f6f6'}}/>
                    {this.renderLicenseView()}
                    <View style={{height: Display.w1(8), backgroundColor: '#f6f6f6'}}/>
                    {this.renderIdCardView()}
                    <View style={{height: Display.w1(8), backgroundColor: '#f6f6f6'}}/>
                    {this.renderBankCardView()}
                    <View style={{height: Display.w1(8), backgroundColor: '#f6f6f6'}}/>
                    {this.renderAuthorizationView()}
                    <View style={[styles.middle, {width:'100%', height:Display.w1(95), backgroundColor:'#F6F6F6'}]}>
                        <TouchableOpacity style={{width: Display.w1(343), height: Display.w1(44), marginTop:Display.w1(20), backgroundColor: global_mainColor.mainColor, borderRadius: Display.w1(22), justifyContent: 'center', alignItems: 'center'}}
                                          onPress={()=> this.checkData()}
                        >
                            <TextView style={{color: '#fff', fontSize: Display.w1(16)}}>
                                {
                                    this.state.licenseData ?
                                        '重新提交审核'
                                        :
                                        '提交审核'
                                }
                            </TextView>
                        </TouchableOpacity>
                    </View>
                    <ModelAlert ref={(ref) => {
                        this.alertRef = ref;
                    }} title={'提示'}/>
                </ScrollView>
            </View>
        );
    }

    render () {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
}

export default AuthcPromoterIdentity;
