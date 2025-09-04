'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, Image, Dimensions, TouchableOpacity, DeviceEventEmitter, Platform} from 'react-native';

import Toast from "react-native-root-toast";
import * as WeChat from 'react-native-wechat-lib';

import press from "../core/press";
import styles from "../core/styles";
import api from "../core/api";
import util from "../core/util";
import NavView from '../core/NavView';

import MultiView from "../component/multiview";
import ActionCounter from "../component/ActionCounter";
import constant from "../core/constant";
import TextView from "../component/TextView";
import HelpContent from "../HelpContent";

import ScrollView from "../component/scrollview";
import TextInput from "../component/textinput";
import Client from  "../client/Client";
//import AnalyticsUtil from "../AnalyticsUtil";
import IndustryConstant from "../industry/IndustryConstant";
import Display from "../core/Display";
import Divider from "../component/Divider";
import StatusBarAndroid from "../component/StatusBarAndroid";
import StatusBar from "../component/StatusBar";
import AnimatedShake from "../component/AnimatedShake";
class Register extends NavView {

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
            showPw:true,
            showPwC:true,
            status:"content",
            step:0,//0:填写验证码 1:填密码
            agreement:false,
        };

        this.keyNum = 0;
    }

    introfuc = () => {
        api.personalIntro(this.state.intro, this.introSuccess, this.introError);
    };

    introSuccess = (status, resultCode, message, data) => {
        this.code();
    };

    introError = (status, resultCode, message, data) => {
        this.code();
    };

    code = () => {
        if (this.state.inviteCode){
            api.personalSetInviteCode(this.state.inviteCode, this.codeSuccess, this.codeError);
        }else{
            api.profile();
        }
    };

    codeSuccess = (status, resultCode, message, data) => {
        api.profile();
    };

    codeError = (status, resultCode, message, data) => {
        api.profile();
    };

    registerSuccess = (status, resultCode, message, data) => {
        this.introfuc();
    };

    registerError = (status, resultCode, message, data) => {
        this.setState({register:false, status:"content"});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    register = () => {
        if(!this.state.agreement){
            if(this.shakeRef){
                this.shakeRef.startAnimation();
            }
            Toast.show('请先勾选同意“用户协议”后再进行注册', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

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
        var username = this.state.username.trim();
        var password = this.state.password.trim();
        if(password == ''){
            Toast.show("请输入登录密码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (password.length < 6 || password.length > 18){
            Toast.show("请输入6-18位的密码", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (password.indexOf(" ") != -1) {
            Toast.show("密码不能包含空格", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        var passwordr = this.state.passwordr.trim();
        if(password != passwordr){
            Toast.show("密码不一致！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        this.setState({register:true, status:"loading"});
        api.register(phone, captcha, false, 'tel:' + phone + ":" + util.timestamp(), password, phone, phone, this.state.sex, this.state.headimg, this.registerSuccess, this.registerError);
    };

    getCaptchaSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show("获取验证码成功！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    getCaptchaError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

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
        api.getPhoneCaptcha(phone, this.keyNum, this.getCaptchaSuccess, this.getCaptchaError);
        //AnalyticsUtil.eventCount('login_reg_vcode');
    };

    validatePhoneCaptcha = () => {
        if(!this.state.agreement){
            if(this.shakeRef){
                this.shakeRef.startAnimation();
            }
            Toast.show('请先勾选同意“用户协议”后再进行注册', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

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
        api.validatePhoneCaptcha(phone, this.keyNum, captcha, this.validatePhoneCaptchaSuccess, this.validatePhoneCaptchaError);
    }

    validatePhoneCaptchaSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content", step:1});
    }

    validatePhoneCaptchaError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:"content"});
    }

    editSave = (key, data) => {
        var s ={};
        s[key] = data;
        this.setState(s);
    };
    openHelpContent=()=>{
        var list = HelpContent.list;
        //this.openView('HtmlContent',{content:list[0]});
        this.openView('HtmlContent',{content:{title:'使用手册',url:IndustryConstant.link_useAgree}});
        //AnalyticsUtil.eventCount('login_reg_u_agreement');
    }

    wechatLoginParams = () =>{
        if(!this.state.agreement){
            if(this.shakeRef){
                this.shakeRef.startAnimation();
            }
            Toast.show('请先勾选同意“用户协议”后再进行注册', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        this.setState({status:"loading"});
        api.wechatLoginParams(this.wechatLoginParamsSuccess, this.wechatLoginError);
        //AnalyticsUtil.eventCount('login_reg_wechat');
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
                            api.wechatLogin(res.code, this.wechatLoginStep1Success,this.wechatLoginStep1Error);
                        })
                        .catch( (err) => {
                            this.wechatLoginError(500, 'wechat.error', 'wechat.error', null);
                        });
                } else {
                    if(!Client.checkWechatInstalled) {

                        if (Platform.OS === 'ios') {

                            WeChat.sendAuthRequest(scope, state)
                                .then((res)=>{
                                    api.wechatLogin(res.code, this.wechatLoginStep1Success,this.wechatLoginStep1Error);
                                })
                                .catch( (err) => {
                                    this.wechatLoginError(500, 'wechat.error', 'wechat.error', null);
                                });

                        }else{

                            Toast.show("请先安装微信!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                        }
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
        let user = api.d.user;
        if(user.phone && user.phone.length > 0){
            this.exitView();
        }else{
            this.changeViewAuto("MineAuthcPhone");
        }
        //this.exitView();
    };

    wechatLoginStep1Success = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        if (data){
            this.wechatLoginSuccess(status, resultCode, message, data);
        }
    }

    wechatLoginStep1Error = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        if (data){
            if (resultCode == "user_unregistered" || resultCode == "user_unbound_phone"){
                this.changeViewAuto('LoginAuthcPhone',{data:data});
                return;
            }
        }
        this.loginPress = true;
        Toast.show("登录失败! "+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    wechatLoginSuccess = (status, resultCode, message, data) => {
        api.save("loginTime",util.timestamp());
        let user = api.d.user;
        if(api.d.inviteCode && user && (user.inviteCode == null || user.inviteCode.trim() == '')){
            api.personalSetInviteCode(api.d.inviteCode, this.setInviteCodeSuccess, this.setInviteCodeError);
        } else {
            if(api.d.inviteCode && api.d.inviteCode.length > 0){
                Toast.show('你已经填写过邀请码！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        }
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

    setInviteCodeSuccess = (status, resultCode, message, data) => {
        api.profile();
        Toast.show('设置邀请码成功！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    setInviteCodeError = (status, resultCode, message, data) => {
        Toast.show('设置邀请码错误！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };


    renderContentView = () => {
        let wxEnable = api.wxEnable();
        var bOnPress = false;
        if (this.state.step == 0) {
            bOnPress = (this.state.phone.length == 11 && this.state.captcha.length == 6);
        }else if (this.state.step == 1){
            var passwordr = this.state.passwordr.trim();
            var password = this.state.password.trim();
            bOnPress = (password.length >= 6 && password.length <= 18 && password == passwordr);
        }
        let title = <TouchableOpacity style={[styles.marginLeft16,styles.marginTop16,{height:Display.w1(50),width:Display.w1(100)}]} onPress={press.onPress(this.exitView)}  activeOpacity={1}>
            <Image style={{width:Display.w1(10),height:Display.w1(16)}} source={require("../img/merchant/back.png")}></Image>
        </TouchableOpacity>
        return (
            <View style={styles.container}>
                <StatusBarAndroid isWhite={false}/>
                <StatusBar/>
                {title}
                <View style={{width:'100%',marginLeft:Display.w1(16),marginRight:Display.w1(16),marginTop:Display.w1(60)}}>
                    <TextView style={[styles.fontTitle18]}>{this.state.step == 0 ? "用户注册" : "密码设置"}</TextView>
                </View>
                <ScrollView style={[styles.margin16,{marginTop:Display.w1(30)}]}>
                    <View style={[styles.middle]}>

                        {
                            this.state.step == 0 ?
                                <View>
                                    <View style ={[styles.center,{marginTop:10,marginLeft:Display.w1(16),marginRight:Display.w1(16),width:Display.w1(343),height:Display.w1(48)}]}>
                                        <View style={[styles.line, styles.middle]}>
                                            <TextView style={[{marginLeft:10,alignSelf:'center',fontSize:14,color:'#37424d'}]}>+86</TextView>
                                            <Image source={require("../img/mine/login/register_edit1.png")} style ={[{marginLeft:10, width:11,height:7}]}/>
                                            <TextInput onChangeText={(content) => { this.setState({phone: util.phoneString(content)}); }}
                                                       placeholder="  请输入手机号"
                                                       autoFocus={true}
                                                       underlineColor='transparent'
                                                       placeholderTextColor={"#bfbfbf"}
                                                       keyboardType="numeric"
                                                       style={{
                                                           flex: 1,
                                                           height: 40,
                                                           paddingLeft:10,
                                                           fontSize: 14,
                                                           color:'#999999',
                                                       }}
                                                       value={this.state.phone}/>
                                            <TouchableOpacity style={{padding:6}} onPress={()=>{
                                                this.setState({phone:''});
                                            }}>
                                                <Image style={{width:Display.w1(18),height:Display.w1(18)}} source={require("../img/setting/icon_clear.png")}></Image>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                    <Divider height={0.6}  backgroundColor={"#eeeeee"}/>
                                    <View style ={[styles.center,{marginTop:10,marginLeft:Display.w1(16),marginRight:Display.w1(16),width:Display.w1(343),height:Display.w1(48)}]}>
                                        <View style={[styles.line, styles.middle]}>
                                            <TextInput onChangeText={(content) => { this.setState({captcha: util.phoneString(content)}) }}
                                                       placeholder="  请输入验证码"
                                                       underlineColor='transparent'
                                                       placeholderTextColor={"#bfbfbf"}
                                                       keyboardType="numeric"
                                                       maxLength={8}
                                                       style={{
                                                           flex: 1,
                                                           paddingLeft:10,
                                                           height: 40,
                                                           fontSize: 14,
                                                           color:'#999999',
                                                       }}
                                                       value={this.state.captcha}/>
                                            <ActionCounter ref={(counter)=>{this.counter=counter}} counterKey="register" >
                                                <TouchableOpacity style={[styles.centerView,{paddingLeft:Display.w1(8),paddingRight:Display.w1(8),marginRight:10,borderRadius:Display.w1(14),height:Display.w1(28),borderWidth: 1,borderColor: global_mainColor.mainColor}]} onPress={press.onPress(this.getCaptcha)}>
                                                    <TextView style={[{alignSelf:'center',fontSize:14,color:global_mainColor.mainColor}]}>获取验证码</TextView>
                                                </TouchableOpacity>
                                            </ActionCounter>
                                        </View>
                                    </View>
                                    <Divider height={0.6}  backgroundColor={"#eeeeee"}/>
                                </View>
                                :
                                null
                        }
                        {
                            this.state.step == 1 ?
                                <View>
                                    <View style ={[styles.center,{marginTop:10 ,marginLeft:Display.w1(16),marginRight:Display.w1(16),width:Display.w1(343),height:Display.w1(48)}]}>
                                        <View style={[styles.line, styles.middle]}>
                                            <TextInput onChangeText={(content) => { this.setState({password: content}) }}
                                                       placeholder="  请输入6-18位的登录密码"
                                                       autoFocus={true}
                                                       underlineColor='transparent'
                                                       placeholderTextColor={"#bfbfbf"}
                                                       maxLength={18}
                                                       style={{
                                                           flex: 1,
                                                           height: 40,
                                                           fontSize: 14,
                                                           color:'#999999',
                                                       }}
                                                       secureTextEntry={this.state.showPw}
                                                       value={this.state.password}/>
                                            <TouchableOpacity style={{padding:6}} onPress={()=>{
                                                this.setState({showPw:!this.state.showPw});
                                            }}>
                                                <Image style={{width:Display.w1(18),height:Display.w1(18)}} source={!this.state.showPw ? require("../img/setting/icon_eye.png") : require("../img/setting/icon_eye_closed.png")}></Image>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                    <Divider height={0.6}  backgroundColor={"#eeeeee"}/>
                                    <View style ={[styles.center,{marginTop:10,marginLeft:Display.w1(16),marginRight:Display.w1(16),width:Display.w1(343),height:Display.w1(48)}]}>
                                        <View style={[styles.line, styles.middle]}>
                                            <TextInput onChangeText={(content) => { this.setState({passwordr: content}) }}
                                                       placeholder="  请输入确认密码"
                                                       underlineColor='transparent'
                                                       maxLength={18}
                                                       placeholderTextColor={"#bfbfbf"}
                                                       style={{
                                                           flex: 1,
                                                           height: 40,
                                                           fontSize: 14,
                                                           color:'#999999',
                                                       }}
                                                       secureTextEntry={this.state.showPwC}
                                                       value={this.state.passwordr}/>
                                            <TouchableOpacity style={{padding:6}} onPress={()=>{
                                                this.setState({showPwC:!this.state.showPwC});
                                            }}>
                                                <Image style={{width:Display.w1(18),height:Display.w1(18)}} source={!this.state.showPwC ? require("../img/setting/icon_eye.png") : require("../img/setting/icon_eye_closed.png")}></Image>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                    <Divider height={0.6}  backgroundColor={"#eeeeee"}/>
                                </View>
                                :
                                null
                        }
                        <View style={[styles.marginTop20]}>
                        </View>
                        {
                            this.state.step == 1 ?
                                <TouchableOpacity style={[styles.centerView,{width:Display.w1(361),height:Display.w1(60)}]} onPress={bOnPress ? press.onPress(this.register):null}  activeOpacity={0.6}>
                                    <View style={[styles.absolute]}>
                                        <Image source={require("../img/wxLogin.png")} style ={[{tintColor:bOnPress ? global_mainColor.mainColor : '#bfbfbf',width:Display.w1(361),height:Display.w1(62)}]}/>
                                    </View>
                                    <View style={[styles.line,styles.middle,{marginBottom:Display.w1(6)}]}>
                                        <TextView style={[styles.fontWhite14,{marginLeft:4}]} >免费注册</TextView>
                                    </View>
                                </TouchableOpacity>:
                                <TouchableOpacity style={[styles.centerView,{width:Display.w1(361),height:Display.w1(60)}]} onPress={bOnPress ? press.onPress(this.validatePhoneCaptcha):null}  activeOpacity={0.6}>
                                    <View style={[styles.absolute]}>
                                        <Image source={require("../img/wxLogin.png")} style ={[{tintColor:bOnPress ? global_mainColor.mainColor : '#bfbfbf',width:Display.w1(361),height:Display.w1(62)}]}/>
                                    </View>
                                    <View style={[styles.line,styles.middle,{marginBottom:Display.w1(6)}]}>
                                        <TextView style={[styles.fontWhite14,{marginLeft:4}]} >下一步</TextView>
                                    </View>
                                </TouchableOpacity>
                        }

                        <TouchableOpacity onPress={press.onPress(this.openHelpContent)} style = {{marginTop:20}} activeOpacity={1}>
                            <AnimatedShake ref={(ref)=>{
                                this.shakeRef = ref;
                            }}>
                                <View style={[styles.line,styles.center,styles.middle]}>
                                    <TouchableOpacity
                                        onPress={()=>{
                                            this.setState({
                                                agreement:!this.state.agreement
                                            })
                                        }}
                                        style={{
                                            paddingTop:Display.w1(6),
                                            paddingBottom:Display.w1(6),
                                            paddingRight:Display.w1(10),
                                            paddingLeft:Display.w1(10),
                                        }}
                                    >
                                        <Image
                                            style={{resizeMode:'contain',width:Display.w1(18),height:Display.w1(18)}}
                                            source={this.state.agreement ? require('../img/icon/select.png'): require('../img/icon/un_selector.png')}
                                        >
                                        </Image>
                                    </TouchableOpacity>
                                    <TextView style={[styles.fontNomal14]} >已阅读并同意</TextView>
                                    <TextView style={[styles.fontBlue14]} >"用户协议"</TextView>
                                </View>
                            </AnimatedShake>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
                {
                    Platform.OS === 'android' ?
                        <View style={[styles.absolute,{flexDirection:'column-reverse',width:constant.WINDOW.width,height:Dimensions.get('window').height}]}>
                            <View style={[styles.centerView,{width:constant.WINDOW.width,marginBottom:6}]}>
                                {
                                    wxEnable ?
                                        <View style={styles.centerView}>
                                            <TextView style={{fontSize:14,color:'#323232'}} >其他登录方式</TextView>
                                            <TouchableOpacity onPress={press.onPress(this.wechatLoginParams)} style = {{marginTop:20}} activeOpacity={1}>
                                                <Image source={require("../img/setting/icon_wechat_black_20px.png")} style ={{width:Display.w1(32),height:Display.w1(32)}}/>
                                            </TouchableOpacity>
                                            <TextView style={[styles.fontNomal10,{marginTop:20 }]}>©2020 VPALM TECHNOLOGY Co.,Ltd.</TextView>
                                        </View>
                                        :
                                        null
                                }
                                <TextView style={{color:'#a0a0a0', fontSize:10, marginTop:10,marginLeft:Display.w1(16),marginRight:Display.w1(16)}}>提示：若您已在微信登录{IndustryConstant.APP_NAME_STRING}小程序，手机号码注册会产生新的账号</TextView>
                            </View>
                        </View>
                        :
                        <View style={[styles.absolute,{width:constant.WINDOW.width,bottom:20}]}>
                            {
                                wxEnable ?
                                    <View style={styles.centerView}>
                                        <TextView style={{fontSize:14,color:'#323232'}} >其他登录方式</TextView>
                                        <TouchableOpacity onPress={press.onPress(this.wechatLoginParams)} style = {{marginTop:20}} activeOpacity={1}>
                                            <Image source={require("../img/setting/icon_wechat_black_20px.png")} style ={{width:Display.w1(32),height:Display.w1(32)}}/>
                                        </TouchableOpacity>
                                        <TextView style={[styles.fontNomal10,{marginTop:20 }]}>©2020 VPALM TECHNOLOGY Co.,Ltd.</TextView>
                                    </View>
                                    :
                                    null
                            }
                            <View style={[styles.centerView,{width:constant.WINDOW.width}]}>
                                <TextView style={{color:'#a0a0a0', fontSize:10, marginTop:10,marginLeft:Display.w1(16),marginRight:Display.w1(16)}}>提示：若您已在微信登录{IndustryConstant.APP_NAME_STRING}小程序，手机号码注册会产生新的账号</TextView>
                            </View>
                        </View>
                }
            </View>
        );
    };

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }

}

export default Register;
