'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, Image, ImageBackground, TouchableOpacity, DeviceEventEmitter, Platform} from 'react-native';

import Toast from "react-native-root-toast";
import * as WeChat from 'react-native-wechat-lib';

import press from "../core/press";
import styles from "../core/styles";
import api from "../core/api";
import util from "../core/util";
import NavView from '../core/NavView';
import Display from '../core/Display';

import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import ActionCounter from "../component/ActionCounter";
import constant from "../core/constant";
import TextView from "../component/TextView";
import ScrollView from "../component/scrollview";
import TextInput from "../component/textinput";
import ButtonSubmit from "../component/ButtonSubmit";
import Client from  "../client/Client";
//import AnalyticsUtil from "../AnalyticsUtil";
import IndustryConstant from "../industry/IndustryConstant";

/**
 * 手机验证
 */
class LoginAuthcPhone extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            phone:'',
            captcha:'',
            username:'',
            password:'',
            passwordr:'',
            sex:'male',
            name:'',
            nickname:'',
            headimg:constant.PROJECT + '/static/core/images/user.png',
            intro:'',
            inviteCode:api.d.inviteCode ,
            register:false,
            status:"content",
            step:0,//0:填写验证码 1:填密码
        };

        this.keyNum = 0;
        this.data = null;
        this.appleId = null;
        var params = this.props.navigation.state.params;
        if (params){
            this.data = params.data;
        }
        if (params && params.appleId){
            this.appleId = params.appleId;
        }
    }

    intro = () => {
        api.personalIntro(this.state.intro, this.introSuccess, this.introError);
    };

    introSuccess = (status, resultCode, message, data) => {
        this.code();
    };

    introError = (status, resultCode, message, data) => {
        this.code();
    };

    code = () => {
        api.personalSetInviteCode(this.state.inviteCode, this.codeSuccess, this.codeError);
    };

    codeSuccess = (status, resultCode, message, data) => {
        api.profile(this.exitView,this.exitView);
    };

    codeError = (status, resultCode, message, data) => {
        api.profile(this.exitView, this.exitView);
    };

    authc = () => {
        var phone = this.state.phone.trim();
        phone = util.phoneString(phone);
        if(phone == '' ){
            Toast.show("请输入手机号！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if(phone.length != 11){
            Toast.show("输入的手机号码错误！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        var captcha = this.state.captcha.trim();
        if(captcha == ''){
            Toast.show("请输入验证码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        this.setState({status:"loading"});
        if (this.appleId) {
            api.applePhoneCaptcha(phone, this.keyNum, captcha, this.appleId, this.validatePhoneCaptchaSuccess, this.validatePhoneCaptchaError);
        }else {
            api.validatePhoneWechatCaptcha(phone, this.keyNum, captcha, this.validatePhoneCaptchaSuccess, this.validatePhoneCaptchaError);
        }

        //操作埋点
        //AnalyticsUtil.eventCount('login_bind_phone');
    };

    validatePhoneCaptchaSuccess = (status, resultCode, message, data) => {
        var phone = this.state.phone.trim();
        if (this.data){
            this.data.phone = phone;
            if (this.appleId) {
                let params = {};
                params.appleId = this.data.userId;
                params.authorizationCode = this.data.code;
                params.identityToken = this.data.token;
                params.phone = phone;
                api.userLoginBySteplognin(params, this.userLoginByStepSuccess,this.userLoginByStepError);
            }else {
                api.wechatLoginByStepHandler(this.data, this.wechatLoginByStepHandlerSuccess, this.wechatLoginByStepHandlerError);
            }

        } else {
            this.setState({status:"content"});
        }
    };

    validatePhoneCaptchaError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };



    wechatLoginByStepHandlerSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content"});

        DeviceEventEmitter.emit('LoginLoginAuthcPhone',null);
        this.exitView();
    }

    wechatLoginByStepHandlerError = (status, resultCode, message, data) => {
        Toast.show("微信登录失败！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:"content"});
    }

    getCaptchaSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    getCaptchaError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    userLoginByStepSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        if (data){
            DeviceEventEmitter.emit('LoginLoginAuthcPhone',null);
            this.exitView();
        }
    }

    userLoginByStepError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
    }

    random(n) {
        if (n > 21) return null;
        return parseInt((Math.random() + 1) * Math.pow(10,n-1))
    }

    getCaptcha = () => {
        var phone = util.phoneString(this.state.phone);
        if(phone == ''){
            Toast.show("请输入手机号！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if(phone.length != 11){
            Toast.show("输入的手机号码错误！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        this.setState({status:"loading"});
        this.counter.reset(60);
        this.keyNum = this.random(4);
        if(this.appleId){
            api.getApplePhoneCaptcha(phone, this.keyNum, this.appleId, this.getCaptchaSuccess, this.getCaptchaError);
        }else {
            api.getPhoneWechatCaptcha(phone, this.keyNum, this.getCaptchaSuccess, this.getCaptchaError);
        }

        //操作埋点
        //AnalyticsUtil.eventCount('login_bind_vcode');
    };

    editSave = (key, data) => {
        var s ={};
        s[key] = data;
        this.setState(s);
    };

    wechatLoginParams = () =>{
        this.setState({status:"loading"});
        api.wechatLoginParams(this.wechatLoginParamsSuccess, this.wechatLoginError);
    }

    wechatLoginParamsSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        this.wechatLogin(data);
    };

    wechatLogin = (data) =>{
        WeChat.registerApp(data.appId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        var scope = data.scope;
        var state = data.state;
        WeChat.isWXAppInstalled()
            .then((installed)=>{
                if(installed){
                    WeChat.sendAuthRequest(scope, state)
                        .then((res)=>{
                            api.wechatLogin(res.code, this.wechatLoginSuccess,this.wechatLoginError);
                        })
                        .catch( (err) => {
                            this.wechatLoginError(500, 'wechat.error', 'wechat.error', null);
                        });
                } else {
                    if(!Client.checkWechatInstalled) {
                        Toast.show("请先安装微信!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    }
                }
            })
            .catch( (uninstalled) => {
                if(!Client.checkWechatInstalled) {
                    Toast.show("请先安装微信!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            });
    }

    //退出界面
    exitLogin = () => {
        if(this.props.isInnerView === true) {
        } else {
            let user = api.d.user;
            if(user.phone && user.phone.length > 0){
                this.exitView();
            }else{
                this.changeViewAuto("MineAuthcPhone");
            }
        }
    };

    wechatLoginSuccess = (status, resultCode, message, data) => {
        api.save("loginTime",util.timestamp());
        let user = api.d.user;
        DeviceEventEmitter.emit('onLoginSuccess',null);

        if(user.phone && user.phone.length > 0){
            api.d.certPhoneStatus = 1;
        }
        this.exitLogin();
    };

    wechatLoginError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show("登录失败!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    renderContentView = () => {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={"绑定手机"}/>
                <ScrollView style={[styles.margin16,{marginTop:constant.WINDOW.height/10}]}>
                    <View style={[styles.middle]}>
                        <View>
                            <ImageBackground source={require("../img/mine/login/register_editBg.png")} style ={[styles.center,{marginTop:10, width:constant.WINDOW.width*0.8,height:constant.WINDOW.width*0.8*136/1019}]}>
                                <View style={[styles.line, styles.middle]}>
                                    <TextView style={[{marginLeft:10,alignSelf:'center',fontSize:20,color:global_mainColor.mainColor}]}>+86</TextView>
                                    <Image source={require("../img/mine/login/register_edit1.png")} style ={[{marginLeft:10, width:11,height:7}]}/>
                                    <Image source={require("../img/mine/login/register_edit2.png")} style ={[{marginLeft:10, width:2,height:25}]}/>
                                    <TextInput onChangeText={(content) => { this.setState({phone: content}); }}
                                               placeholder="  请输入手机号"
                                               underlineColor='transparent'
                                               placeholderTextColor={"#bfbfbf"}
                                               keyboardType="numeric"
                                               style={{
                                                   flex: 1,
                                                   height: 40,
                                                   fontSize: 16,
                                                   color:'#999999'
                                               }}
                                               value={this.state.phone}/>
                                </View>
                            </ImageBackground>
                            <ImageBackground source={require("../img/mine/login/register_editBg.png")} style ={[styles.center,{marginTop:10, width:constant.WINDOW.width*0.8,height:constant.WINDOW.width*0.8*136/1019}]}>
                                <View style={[styles.line, styles.middle]}>
                                    <TextInput onChangeText={(content) => { this.setState({captcha: content}) }}
                                               placeholder="  请输入验证码"
                                               underlineColor='transparent'
                                               placeholderTextColor={"#bfbfbf"}
                                               keyboardType="numeric"
                                               maxLength={8}
                                               style={{
                                                   flex: 1,
                                                   height: 40,
                                                   fontSize: 16,
                                                   color:'#999999'
                                               }}
                                               value={this.state.captcha}/>
                                    <ActionCounter ref={(counter)=>{this.counter=counter}} counterKey="register" >
                                        <TouchableOpacity style={{marginRight:10,}} onPress={press.onPress(this.getCaptcha)}>
                                            <TextView style={[{alignSelf:'center',fontSize:16,color:global_mainColor.mainColor}]}>获取验证码</TextView>
                                        </TouchableOpacity>
                                    </ActionCounter>
                                </View>
                            </ImageBackground>
                        </View>
                        <View style={[styles.marginTop20]}/>
                        <TouchableOpacity onPress={press.onPress(this.authc)} activeOpacity={0.7} style={[styles.flex, styles.center, styles.middle, {width:constant.WINDOW.width*0.8, backgroundColor: global_mainColor.mainColor, borderRadius:22}]}>
                            <TextView style={[styles.fontSize16, styles.padding10, {color:"#FFFFFF"}]}>{'绑定手机'}</TextView>
                        </TouchableOpacity>
                        {
                            Platform.OS === "android" ?
                                <TextView style={{color:'#f60b15', fontSize:16, marginTop:10}}>使用{IndustryConstant.APP_NAME_STRING}相关服务需要绑定手机</TextView> : null
                        }
                    </View>
                </ScrollView>
            </View>
        );
    };

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }

}

export default LoginAuthcPhone;
