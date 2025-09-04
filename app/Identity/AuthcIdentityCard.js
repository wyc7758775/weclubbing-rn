import React from "react";
import {Image, ImageBackground, Text, TouchableOpacity, View, ScrollView, DeviceEventEmitter} from "react-native";

import Toast from "react-native-root-toast";
import AliyunOSS from "react-native-aliyun-oss-cp";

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
import TextInput from "../component/textinput";
import ArrowLeft from "../component/ArrowLeft";
import MultiView from "../component/multiview";
import ModelAlert from "../component/ModelAlert";
import IdentityUploadView from "./module/IdentityUploadView";

let dismissKeyboard = require('dismissKeyboard');


/**
 * 身份认证
 */
export class AuthcIdentityCard extends NavView{

    constructor(props) {
        super(props);
        this.state = {
            status:'content',
            validST: null, //有效期
            validET: null, //有效期
            idCard_front:'',            // 身份证正面
            idCard_back:'',            // 身份证反面
            idCardNumber: '',            // 身份证号码
            idCardName: '',            // 身份证名字
            license:'',                 //营业执照
            authorization:'',           //授权书
            idCardData:null,
            licenseData:null,
        }
    }

    componentDidMount() {
        //身份认证
        this.setState({status:'loading'});
        certApi.getCertList({}, this.getCertListSuccess, this.getCertListError);
    }

    getCertListSuccess = (status, resultCode, message, data) => {
        if(data){
            let idCardData = null;
            let licenseData = null;
            for (let i = 0; i < data.length; i++) {
                if (data[i].type == 'idCard') {
                    idCardData = data[i];
                }else if (data[i].type == 'license') {
                    licenseData = data[i];
                }
            }

            if (idCardData) {
                let idCardName = idCardData.name ? idCardData.name : '';
                let validST = idCardData.validST ? new Date(idCardData.validST) : null;
                let validET = idCardData.validET ? new Date(idCardData.validET) : null;
                let idCardNumber = idCardData.url ? idCardData.url : '';
                if (idCardData.urls) {
                    let urls = util.jsonParse(idCardData.urls);
                    if (urls && urls[0] && urls[1]) {
                        this.setState({idCard_front:urls[0], idCard_back:urls[1]});
                    }
                }
                this.setState({idCardName:idCardName, validST:validST, validET:validET, idCardNumber:idCardNumber, idCardData:idCardData});
            }

            if (licenseData) {
                if (licenseData.urls && licenseData.urls.length) {
                    let urls = util.jsonParse(licenseData.urls);
                    if (urls && urls[0]) {
                        this.setState({license:urls[0]});
                    }
                    // if (urls && urls[1]) {
                    //     this.setState({authorization:urls[1]});
                    // }
                }else if (licenseData.url && licenseData.url) {
                    this.setState({license:licenseData.url});
                }
                this.setState({licenseData:licenseData});
            }
            this.setState({status:'content'});
        }
    };

    getCertListError = (status, resultCode, message, data) => {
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
            if (data.license !== null && data.license !== undefined) {
                this.setState({license:data.license});
            }
            if (data.authorization !== null && data.authorization !== undefined) {
                this.setState({authorization:data.authorization});
            }
        }
    }

    showIdCardMemo = () => {
        if (this.state.idCardData && this.state.idCardData.status == 0) {
            if (this.alertRef) {
                let memo = this.state.idCardData.memo ? this.state.idCardData.memo : '';
                this.alertRef.show({title:'审核不通过', description:memo, bShowCancel:false});
            }
        }
    }

    // 设置证件有效期
    validPeriodSt = (time) => {
        this.setState({validST: time});
    }

    // 设置证件有效期
    validPeriodEt = (time) => {
        this.setState({validET: time});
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

    certSuccess = (status, resultCode, message, data) =>{
        this.setState({status:'content'});
        DeviceEventEmitter.emit('IdCardCertSuccess');
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        if (data && data.count) {
            if (this.alertRef) {
                this.alertRef.show({description:'已解绑与该身份证不一致的银行卡', onPressSure:this.exitView, bShowCancel:false});
            }
        }else {
            this.changeViewAuto('FillTheInformationComplete');
        }
    }

    certError = (status, resultCode, message, data) =>{
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    }

    //判断每一项的数据是否修改
    checkItemDataIsEdit = () => {
        if (this.state.idCardData) {
            let idCard_frontData = '';
            let idCard_backData = '';
            let idCardNameData = this.state.idCardData.name ? this.state.idCardData.name : '';
            let idCardNumberData = this.state.idCardData.url ? this.state.idCardData.url : '';
            if (this.state.idCardData.urls) {
                let urls = util.jsonParse(this.state.idCardData.urls);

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
        }else {
            return true;
        }
        return false;
    }

    // 校验身份证和姓名
    checkData = () => {
        if (!this.state.idCard_front) {
            Toast.show("请上传身份证国徽面", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        if (!this.state.idCard_back) {
            Toast.show("请上传身份证人像面", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        if (!this.state.idCardName) {
            Toast.show("未检测到姓名，请重新上传身份证人像面", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        if (!this.state.idCardNumber) {
            Toast.show("未检测到证件号码，请重新上传身份证人像面", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        // 验证身份证号码
        let idCardReg = /^[1-9]\d{7}((0\d)|(1[0-2]))(([0|1|2]\d)|3[0-1])\d{3}$|^[1-9]\d{5}[1-9]\d{3}((0\d)|(1[0-2]))(([0|1|2]\d)|3[0-1])\d{3}([0-9]|X)$/;
        if(!(idCardReg.test(this.state.idCardNumber))) {
            Toast.show("身份证号码格式不合法，请重新上传身份证人像面", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }

        // if (!this.state.validST) {
        //     Toast.show("未检测到证件有效期起始，请重新上传身份证国徽面", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        //     return;
        // }
        // if (!this.state.validET) {
        //     Toast.show("未检测到证件有效期结束，请重新上传身份证国徽面", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        //     return;
        // }

        if (this.checkItemDataIsEdit() == false) {
            Toast.show("你当前没有任何修改", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        let itemsStr = 'idCard';
        let idCardData = {
            name:this.state.idCardName,
            url:this.state.idCardNumber,
            urls:util.jsonStringify([this.state.idCard_front, this.state.idCard_back]),
            validST:this.state.validST ? util.format(this.state.validST, 'YYYY-MM-DD') : null,
            validET:this.state.validET ? util.format(this.state.validET, 'YYYY-MM-DD') : null,
        };
        let params = {};
        params.idCard = util.jsonStringify(idCardData);
        params.items = itemsStr;
        this.setState({status:'loading'});
        certApi.certSave(params,this.certSuccess,this.certError);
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
        let statusStr = '';        //0被拒绝  1审核中  2通过
        if (this.state.idCardData && this.state.idCardData.status === 0) {
            statusStr = '点击查看拒绝理由';
        }else if (this.state.idCardData && this.state.idCardData.status === 1) {
            statusStr = '审核中';
        }
        return (
            <View style={styles.container}>
                <TitleBar leftView={leftView}
                          titleView={
                              <View style={[styles.middle,styles.center,{paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}]}>
                                  <TextView style={[styles.fontWhite18,{color: '#000'}]}>身份认证</TextView>
                              </View>
                          }
                />
                <ScrollView>
                    <TouchableOpacity
                        onPress={()=>{dismissKeyboard()}}
                        activeOpacity={1}
                    >
                        <View style={[styles.line, styles.middle]}>
                            <TextView style={{fontSize:14, color:'#37424D', fontWeight:'500', marginLeft:Display.w1(16), marginRight:Display.w1(4)}}>拍摄/上传二代身份证</TextView>
                            {
                                statusStr ?
                                    <Image style={{width:Display.w1(14), height:Display.w1(14), tintColor:'#FF3B30', marginRight:Display.w1(4)}} source={require('../img/icon/icon_circle_question.png')}/>
                                    :null
                            }
                            <TextView style={{fontSize:12, color:'#FF3B30'}} onPress={this.showIdCardMemo}>{statusStr}</TextView>
                        </View>
                        <View style={{height:Display.w1(20)}}/>
                        <IdentityUploadView idcard_front={this.state.idCard_front}
                                            idcard_back={this.state.idCard_back}
                                            onSetStateFunc={this.setCertificateUrls}
                                            idCardData={this.state.idCardData}
                        />
                        <View style={{height:Display.w1(16)}}/>
                        <View style={{height: Display.w1(8), backgroundColor: '#f6f6f6'}}/>
                        <View style={{paddingHorizontal:Display.w1(16)}}>
                            <View style={[styles.line, styles.middle, {height:Display.w1(48)}]}>
                                <TextView style={{fontSize: 14, color:'#37424D', fontWeight:'500'}}>证件识别结果</TextView>
                                <View style={{flex:1}}/>
                                <TextView style={[{fontSize: 11, color:'#A0A0A0'}]}>如识别不准确，请手动修改</TextView>
                            </View>
                        </View>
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
                                <TextInput placeholder="您的真实姓名" placeholderTextColor={"#a0a0a0"}
                                           value={this.state.idCardName}
                                           onChangeText={ (text) => { this.setState({idCardName: text}); } }
                                           maxLength={20}
                                           style={[{textAlign:'right', width:Display.w1(240),marginLeft:Display.w1(50), fontSize: 14, color:'#37424D'}]}
                                />
                            </View>
                        </View>
                        {/*下标线*/}
                        <View style={{borderBottomWidth: 1,borderBottomColor: '#eee',marginLeft:Display.w1(16)}}/>
                        <View>
                            {/*证件类型*/}
                            <View style={[styles.line, styles.middle, {paddingHorizontal:Display.w1(16), height:Display.w1(48)}]}>
                                <View style={[styles.line,styles.middle,{flex:1}]}>
                                    <TextView style={[styles.fontDeep14]}>证件类型</TextView>
                                </View>
                                <TextView style={[styles.fontDeep14, {color: '#37424D'}]}>身份证</TextView>
                            </View>

                            {/*下标线*/}
                            <View style={{borderBottomWidth: 1,borderBottomColor: '#eee',marginLeft:Display.w1(16)}}/>

                            {/*证件号码*/}
                            <View style={[styles.line, styles.middle, {paddingHorizontal:Display.w1(16), height:Display.w1(48)}]}>
                                <View style={[styles.line,styles.middle,{flex:1}]}>
                                    <TextView style={[styles.fontDeep14]}>证件号码</TextView>
                                </View>
                                {/*<TextView style={[{fontSize: 14, color:'#37424D'}]}>{this.state.idCardNumber}</TextView>*/}
                                <TextInput placeholder="请输入证件号码" placeholderTextColor={"#a0a0a0"}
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
                        <View style={{height: Display.w1(8), backgroundColor: '#f6f6f6'}}/>
                        {/*按钮*/}
                        <View style={{ alignItems: 'center', marginTop: Display.w1(20), marginBottom: Display.w1(20)}}>
                            <TouchableOpacity style={{
                                width: Display.w1(343),
                                height: Display.w1(44),
                                backgroundColor: global_mainColor.mainColor,
                                borderRadius: Display.w1(22),
                                justifyContent: 'center',
                                alignItems: 'center'
                                }}
                                onPress={()=> this.checkData()}
                            >
                                <TextView style={{color: '#fff', fontSize: 16}}>
                                    {
                                        this.state.idCardData ?
                                            '重新提交审核'
                                            :
                                            '提交审核'
                                    }
                                </TextView>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                    <View style={[styles.centerView, styles.line, {width:'100%', marginTop:Display.w1(25)}]}>
                        {/*<Image/>*/}
                        <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>信息仅用于身份验证，我们保障您的信息安全</TextView>
                    </View>
                    <View style={{height: Display.w1(26)}}/>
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

/**
 * 导出信息填写
 */
export default AuthcIdentityCard;
