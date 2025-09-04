'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    DeviceEventEmitter,
    TouchableOpacity,
    View,
    Image,
    Platform
} from 'react-native';

import api from "../core/api";
import styles from "../core/styles";
import NavView from '../core/NavView';
import UserView from "../core/UserView";
import TitleBar from "../component/TitleBar";
import Client from "../client/Client";
import Display from "../core/Display";
import TextView from "../component/TextView";
import ArrowRight from "../component/ArrowRight";
import certUtil from "./util";
import AuthcIdentityCard from "./AuthcIdentityCard";
const majorVersion = parseInt(Platform.Version);
const isIos = Platform.OS === 'ios';
const isIOS13 = majorVersion >= 13 && isIos;
class Authc extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            appledata:null,
            idCard:null,
            license:null,
        }
        this.cert = null;
    }

    componentDidMount() {
        api.authcCertFind(null,  "phone", this.findSuccess, this.findError);
        if (Platform.OS === 'ios') {
            api.authcCertFind(null, "apple", this.appleSuccess, this.findError);
        }
        this.IdCardCertFind();

        this.exitChangel = DeviceEventEmitter.addListener('phoneNoneChange',this.exitChange);
        this.idCardCert = DeviceEventEmitter.addListener('IdCardCertSuccess',this.IdCardCertFind);
    }

    componentWillUnmount() {
        this.exitChangel.remove();
        this.idCardCert.remove();
    }

    exitChange=(e)=>{
        this.exitView();
    }

    IdCardCertFind = () => {
        //身份认证
        api.authcCertFind(null, "idCard", this.findIdCardSuccess, this.findError);
        //营业执照认证
        api.authcCertFind(null, "license", this.findLicenseSuccess, this.findError);
    }

    findSuccess = (status, resultCode, message, data) => {
        //this.setState({status: "content", cert:data});
        var c = null
        if(data instanceof Array){
            if(data.length > 0){
                c = data[0];
            }
        } else {
            c = data;
        }
        this.cert = c;
    };
    findIdCardSuccess = (status, resultCode, message, data) => {
        if(data){
            this.setState({idCard:data});
        }
    };

    findLicenseSuccess = (status, resultCode, message, data) => {
        if(data){
            this.setState({license:data});
        }
    };

    appleSuccess = (status, resultCode, message, data) => {
        if (data){
            this.setState({appledata:data});
        }
    };

    findError = (status, resultCode, message, data) => {
    };


    getPhoneStatus = () =>{
        let status = 0;
        let cert = this.cert;

        //已认证
        if(cert != null){
            if(cert.status == 2 && api.d.user && cert.url && cert.url == api.d.user.phone && cert.url > 0){
                status = 1;
            }
        } else {
            if(api.d.user.phone && api.d.user.phone.length > 0){
                status = 1;
            }
        }
        return status;
    }

    jumpToAuthcPhone = () =>{
        var Status = this.getPhoneStatus();

        if (Status === 0){
            this.openViewAuto('MineAuthcPhone');
        }else{
            this.openViewAuto('MineAuthcPhoneComplete', {phoneNum:api.d.user.phone});
        }
    }

    jumpToAuthcWechat = () =>{
        this.openView('MineAuthcWechat');
    }

    jumpToAuthcApple = () =>{
        this.openView('MineAuthcApple',{callback:((data)=>{
                if (Platform.OS === 'ios') {
                    api.authcCertFind(null, "apple", this.appleSuccess, this.findError);
                }
            })});
    }

    jumpToAuthentication = () => {
        this.openView('AuthcIdentityCard');
    }

    jumpToPromoterIdentity = () => {
        this.openView('AuthcPromoterIdentity');
    }

    getCertView = (type) => {
        let data = null;
        if (type == 'license') {
            data = this.state.license;
        }else if (type == 'idCard') {
            data = this.state.idCard;
        }
        let text = '未认证';
        let bgColor = '#F6F6F6';
        let textColor = '#808080';
        if (data) {
            let status = data.status;
            if(status === 2){
                text = '已认证'
                bgColor = '#E0EFFF';
                textColor = global_mainColor.mainColor;
            }else if(status === 1){
                text = '审核中'
                bgColor = '#FFF5F4';
                textColor = '#FF3B30';
            }else if(status === 0) {
                text = '审核不通过'
                bgColor = '#FFF5F4';
                textColor = '#FF3B30';
            }
        }

        return (
            <View style={{marginRight:Display.w1(12), paddingHorizontal:Display.w1(4), backgroundColor:bgColor, borderRadius:7}}>
                <TextView style={{fontSize:10, color:textColor}}>{text}</TextView>
            </View>
        )
    }

    renderView = () => {
        var phoneStatus = this.getPhoneStatus();
        var descriptionRightPhone = "未认证";
        if (phoneStatus !== 0){
            descriptionRightPhone = "已认证"
        }

        var descriptionRightWechat = "";
        let unionid = api.d.user && api.d.user.unionid ? api.d.user.unionid : null;
        if(unionid){
            descriptionRightWechat = "已认证";
        } else {
            descriptionRightWechat = "未认证";
        }
        let idCardText = certUtil.idCardStatusText(this.state.idCard);
        //
        let licenseText = certUtil.idCardStatusText(this.state.license);
        let appleCert = "未认证";
        let appleBool = false;
        if (this.state.appledata){
            if (this.state.appledata.status == 2) {
                appleCert = "已认证";
                appleBool = true;
            }
        }
        let promoter = api.d.user && api.d.user.promoter && api.d.user.promoter == 1 // 是否是推广员

        return (
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <TitleBar leftView={this.getBackView()} titleView="认证中心"/>

                <TouchableOpacity style={[styles.line,styles.middle,{backgroundColor:"#ffffff",marginTop:Display.w1(12),paddingLeft:Display.w1(15),paddingRight:Display.w1(15),height:Display.w1(48)}]} onPress={this.jumpToAuthcPhone}>
                    <View style={[styles.line,styles.middle,{flex:1}]}>
                        <Image style={{width:Display.w1(20),height:Display.w1(20)}} source={require("../img/setting/icon_phone_20px.png")}></Image>
                        <TextView style={[styles.fontDeep14,{marginLeft:Display.w1(10)}]}>手机认证</TextView>
                    </View>
                    <View style={{marginRight:Display.w1(12), paddingHorizontal:Display.w1(4), backgroundColor:phoneStatus !== 0 ? "#E0EFFF":"#F6F6F6", borderRadius:7}}>
                        <TextView style={{fontSize:10, color:phoneStatus !== 0 ?global_mainColor.mainColor:"#808080"}}>{descriptionRightPhone}</TextView>
                    </View>
                    {/*<TextView style={{marginRight:Display.w1(10),fontSize:14,color:phoneStatus !== 0?"#cdcdcd":"#5fa4e9"}}>{descriptionRightPhone}</TextView>*/}
                    <ArrowRight stroke={phoneStatus !== 0?"#cdcdcd":"#5fa4e9"} width={Display.w1(7)} height={Display.w1(12)}></ArrowRight>
                </TouchableOpacity>

                <View style={{marginLeft:Display.w1(16),height:0.8,backgroundColor:'#f4f4f4'}}/>
                <TouchableOpacity style={[styles.line,styles.middle,{backgroundColor:"#ffffff",paddingLeft:Display.w1(15),paddingRight:Display.w1(15),height:Display.w1(48)}]} onPress={this.jumpToAuthentication}>
                    <View style={[styles.line,styles.middle,{flex:1}]}>
                        <Image style={{width:Display.w1(20), tintColor:'#5fa4e9', resizeMode:'contain'}} source={require("../img/merchant/checkinIdcard.png")}/>
                        <TextView style={[styles.fontDeep14,{marginLeft:Display.w1(10)}]}>实名认证</TextView>
                    </View>
                    {this.getCertView('idCard')}
                    <ArrowRight stroke={unionid ?"#cdcdcd":"#5fa4e9"} width={Display.w1(7)} height={Display.w1(12)}></ArrowRight>
                </TouchableOpacity>
                {
                    promoter ?
                        <View>
                            <View style={{marginLeft:Display.w1(16),height:0.8,backgroundColor:'#f4f4f4'}}/>
                            <TouchableOpacity style={[styles.line, styles.middle, {height:Display.w1(48), paddingLeft:Display.w1(15), paddingRight:Display.w1(15), backgroundColor:"#fff"}]}
                                              onPress={this.jumpToPromoterIdentity}
                            >
                                <Image style={{width:Display.w1(20), tintColor:'#5fa4e9', resizeMode:'contain'}} source={require('../img/promoter/icon_qualifications.png')}/>
                                <TextView style={[styles.fontDeep14,{marginLeft:Display.w1(10)}]}>资质认证</TextView>
                                <View style={styles.flex}/>
                                {this.getCertView('license')}
                                <ArrowRight width={Display.w1(7)} height={Display.w1(12)} stroke={'#cdcdcd'}/>
                            </TouchableOpacity>
                        </View>
                        :null
                }
                <View style={{marginLeft:Display.w1(16),height:0.8,backgroundColor:'#f4f4f4'}}/>
                <TouchableOpacity style={[styles.line,styles.middle,{backgroundColor:"#ffffff",paddingLeft:Display.w1(15),paddingRight:Display.w1(15),height:Display.w1(48)}]} onPress={this.jumpToAuthcWechat}>
                    <View style={[styles.line,styles.middle,{flex:1}]}>
                        <Image style={{width:Display.w1(20),height:Display.w1(20)}} source={require("../img/setting/icon_wechat_20px.png")}></Image>
                        <TextView style={[styles.fontDeep14,{marginLeft:Display.w1(10)}]}>微信认证</TextView>
                    </View>
                    <View style={{marginRight:Display.w1(12), paddingHorizontal:Display.w1(4), backgroundColor:unionid ?"#E0EFFF":"#F6F6F6", borderRadius:7}}>
                        <TextView style={{fontSize:10, color: unionid ? global_mainColor.mainColor:"#808080"}}>{descriptionRightWechat}</TextView>
                    </View>
                    {/*<TextView style={{marginRight:Display.w1(10),fontSize:14,color:unionid ?"#cdcdcd":"#5fa4e9"}}>{descriptionRightWechat}</TextView>*/}
                    <ArrowRight stroke={unionid ?"#cdcdcd":"#5fa4e9"} width={Display.w1(7)} height={Display.w1(12)}></ArrowRight>
                </TouchableOpacity>

                <View style={{marginLeft:Display.w1(16),height:0.8,backgroundColor:'#f4f4f4'}}/>

                {
                    isIOS13 ?
                        <TouchableOpacity style={[styles.line,styles.middle,{backgroundColor:"#ffffff",paddingLeft:Display.w1(15),paddingRight:Display.w1(15),height:Display.w1(48)}]} onPress={this.jumpToAuthcApple}>
                            <View style={[styles.line,styles.middle,{flex:1}]}>
                                <Image style={{width:Display.w1(20),height:Display.w1(20)}} source={require("../img/huanxinIM/icon_apple_20.png")}></Image>
                                <TextView style={[styles.fontDeep14,{marginLeft:Display.w1(10)}]}>apple认证</TextView>
                            </View>
                            <View style={{marginRight:Display.w1(12), paddingHorizontal:Display.w1(4), backgroundColor:appleBool ?"#E0EFFF":"#F6F6F6", borderRadius:7}}>
                                <TextView style={{fontSize:10, color:appleBool ? global_mainColor.mainColor:"#808080"}}>{appleCert}</TextView>
                            </View>
                            {/*<TextView style={{marginRight:Display.w1(10),fontSize:14,color:appleBool ?"#cdcdcd":"#5fa4e9"}}>{appleCert}</TextView>*/}
                            <ArrowRight stroke={unionid ?"#cdcdcd":"#5fa4e9"} width={Display.w1(7)} height={Display.w1(12)}></ArrowRight>
                        </TouchableOpacity>:null
                }
            </View>
        );
    };

    render() {
        return (
            <UserView  view={this.renderView} />
        );
    }
}
export default Authc;
