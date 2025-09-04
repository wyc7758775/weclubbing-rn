'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    Platform,
    NativeModules,
    Dimensions
} from 'react-native';

import Toast from 'react-native-root-toast';
import PropTypes from 'prop-types';

import styles from "../core/styles";
import api from "../core/api";
import NavView from '../core/NavView';
import util from '../core/util';
import press from '../core/press';

import MultiView from "../component/multiview";
import TextView from "../component/TextView";

import * as WeChat from 'react-native-wechat-lib';
import constant from "../core/constant";
import HelpContent from "../HelpContent";
import StatusBar from "../component/StatusBar";
import StatusBarAndroid from "../component/StatusBarAndroid";

import Client from "../client/Client";
//import AnalyticsUtil from '../AnalyticsUtil'
import Display from "../core/Display";
import * as OpenNativeModule from "../OpenNativeModule";
import IndustryConstant from "../industry/IndustryConstant";
import {LoginAppleView} from '../liveplay/modindex';
import DeviceInfo from "react-native-device-info";
import LoginApi from "./api/index";
import imApi from "../message/util/imApi";
import AnimatedShake from "../component/AnimatedShake";
import imUtil
    from "../message/util/imUtil";

var MessageModules = NativeModules.CalendarManager;
const NetNativeModule = NativeModules.NetNativeModule;

const screenH = Dimensions.get('window').height;

const majorVersion = parseInt(Platform.Version);
const isIos = Platform.OS === 'ios';
const isIOS13 = majorVersion >= 13 && isIos;

class Login extends NavView {

    constructor(props) {
        super(props);
        this.state = { username:'', password:'', agreement:false ,status:"content", showWeChat:false};
        this.loginPress = true;
        this.merchantData = {};
        this.groupData = {};
        this.appIdAigndata = null;

        this.notSwitchClient = false;
        if (props && props.navigation && props.navigation.state && props.navigation.state.params) {
            if (props.navigation.state.params.notSwitchClient) {
                this.notSwitchClient = props.navigation.state.params.notSwitchClient;
            }
        }
    }

    componentDidMount() {
        this.notice = null;
        // 检测是否安装微信，用于苹果过审
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((installed)=>{
                if (installed) {
                    this.setState({showWeChat:true})
                }
            })
            .catch( (uninstalled) => {
            });
        //收到监听
        api.d.showLogin = true;
        this.listener = DeviceEventEmitter.addListener('user',this.userEvent);
        this.listenerLogin = DeviceEventEmitter.addListener('LoginLoginAuthcPhone',this.userLoginEvent);
    }

    componentWillUnmount(){
        // 移除监听
        this.listener.remove();
        this.listenerLogin.remove();
        this.timer && clearTimeout(this.timer);
        api.d.showLogin = false;
    }

    userEvent = (e) => {
        let user = api.d.user;
        if(user != null){
            if(!api.d.showChoose){
                //this.exitView();
                DeviceEventEmitter.emit('ChooseClient',{notSwitchClient : this.notSwitchClient});
            }

        } else {
            this.setState({user:user});
        }

    };

    userLoginEvent = (e) => {
        this.wechatLoginSuccess();
    };

    //退出界面
    exitLogin = () => {
        // 判断是苹果登陆免手机认证
        if (this.appIdAigndata){
            this.exitView();
        } else {
            if(this.props.isInnerView === true) {
            } else {
                let user = api.d.user;
                if(user.phone && user.phone.length > 0){
                    this.exitView();
                }else{
                    this.changeViewAuto("MineAuthcPhone");
                }
            }
        }
    };

    static defaultProps = {
        isInnerView:false,
    };

    props : {
        isInnerView:PropTypes.bool,
    };

    loginSuccess = (status, resultCode, message, data) => {
        try{
            api.save("loginTime",util.timestamp());
            this.loginPress = true;
            let user = api.d.user;
            if (Platform.OS === 'android') {
                if(api.d.user && api.d.user.id){
                    let device = DeviceInfo.getUniqueID();
                    NetNativeModule.init(api.d.user.id+'',device);
                    if(constant.SERVER_NAME == 'test'){
                        NetNativeModule.connect(constant.testNetIp,constant.testNetPort);
                    }else{
                        NetNativeModule.connect(constant.netIp,constant.netPort);
                    }
                }
            }
            DeviceEventEmitter.emit('onLoginSuccess',null);
            if (user && user.id){
                imApi.imLogin();
            }
            if(user && user.phone && user.phone.length > 0){
                api.d.certPhoneStatus = 1;
            }
            //AnalyticsUtil.onEvent('login');
            this.exitLogin();
        }catch (e) {

        }
    };

    wechatLoginSuccess = (status, resultCode, message, data) => {
        api.save("loginTime",util.timestamp());
        this.loginPress = true;
        let user = api.d.user;
        DeviceEventEmitter.emit('onLoginSuccess',null);
        if(user.phone && user.phone.length > 0){
            api.d.certPhoneStatus = 1;
        }
    };

    loginError = (status, resultCode, message, data) => {
        this.loginPress = true;
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    login = () => {
        if(this.loginPress){
            this.setState({status:"loading"});
            this.loginPress = false;
            api.login(util.phoneString(this.state.username), this.state.password, this.loginSuccess, this.loginError);
            //api.login(this.state.username, this.state.password, this.loginSuccess, this.loginError);
        }

    };

    forget = () => {
        if(this.props.isNavView === true){
            this.changeView('MineResetPassword',{phone:util.phoneString(this.state.username)});
        } else {
            this.openView('MineResetPassword',{phone:util.phoneString(this.state.username)});
        }
    };

    register = () => {
        this.changeView('Register');
    };

    wechatLoginParams = () =>{
        if(this.state.agreement){
            if(this.loginPress){
                //AnalyticsUtil.eventCount('login_wechat');
                this.loginPress = false;
                this.wechatLogin();
            }
        }else{
            if(this.shakeRef){
                this.shakeRef.startAnimation();
            }
            Toast.show('请先勾选同意“用户协议”后再进行登录', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    wechatLogin = () =>{
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        var scope = "snsapi_userinfo";
        var state = util.random(12);
        WeChat.isWXAppInstalled()
            .then((installed)=>{
                if(installed){
                    WeChat.sendAuthRequest(scope, state)
                        .then((res)=>{
                            this.setState({status:"loading"});
                            //先拿到openId
                            let params = {};
                            params.code = res.code;
                            LoginApi.getOpenId(params,this.openIdSuccess,this.openIdError)

                            //api.wechatLogin(res.code, this.wechatLoginStep1Success,this.wechatLoginStep1Error);
                        })
                        .catch( (err) => {
                            this.wechatLoginError(500, 'wechat.error', 'wechat.error', null);
                        });
                } else {

                    if(!Client.checkWechatInstalled) {
                        if (Platform.OS === 'ios') {
                            WeChat.sendAuthRequest(scope, state)
                                .then((res)=>{
                                    this.setState({status:"loading"});
                                    api.wechatLogin(res.code, this.wechatLoginStep1Success,this.wechatLoginStep1Error);
                                })
                                .catch( (err) => {
                                    this.wechatLoginError(500, 'wechat.error', 'wechat.error', null);
                                });

                        }else{
                            Toast.show("请先安装微信!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                        }
                    }
                    this.setState({status:"content"});
                }
            })
            .catch( (uninstalled) => {
                if(!Client.checkWechatInstalled) {
                    if (Platform.OS === 'ios') {

                        WeChat.sendAuthRequest(scope, state)
                            .then((res)=>{
                                this.setState({status:"loading"});
                                api.wechatLogin(res.code, this.wechatLoginStep1Success,this.wechatLoginStep1Error);
                            })
                            .catch( (err) => {
                                this.wechatLoginError(500, 'wechat.error', 'wechat.error', null);
                            });

                    }else{
                        Toast.show("请先安装微信!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    }
                }
                this.setState({status:"content"});
            });
        this.loginPress = true;
    }


    openIdSuccess = (status, resultCode, message, data) =>{
        if(data && data.unionid && data.openid){
            this.idData = data;
            LoginApi.wxLogin(data.openid,data.unionid,this.wechatLoginStep1Success,this.wechatLoginStep1Error)
        }else{
            this.setState({status:"content"});
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    openIdError = (status, resultCode, message, data) =>{
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    wechatLoginStep1Success = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        if (data){
            this.loginSuccess(status, resultCode, message, data);
        }
    }
    wechatLoginStep1Error = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        this.loginPress = true;
        if (resultCode && resultCode == "user_not_find"){
            this.openViewAuto('LoginAuthcPhone',{data:this.idData});
            return;
        }
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    wechatLoginError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        this.loginPress = true;
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    openHelpContent=()=>{
        var list = HelpContent.list;
        //AnalyticsUtil.eventCount('login_u_agreement');
        this.openView('HtmlContent',{content:{title:'用户协议',url:IndustryConstant.link_useAgree}});
    }

    phoneLogin = () =>{
        //AnalyticsUtil.eventCount('login_phone_index');
        this.openView("LoginPhone");
    }

    appIdSignIn = (info) => {
        if(this.state.agreement){
            if(info.nativeEvent.success){
                let data = info.nativeEvent.success;
                let params = {};
                params.appleId = data.userId;
                params.authorizationCode = data.code;
                params.identityToken = data.token;
                this.appIdAigndata = data;
                api.userLoginBySteplognin(params, this.userLoginByStepSuccess,this.userLoginByStepError);
            }else if(info.nativeEvent.error){
                // alert(info.nativeEvent.error)
            }
        }else{
            if(this.shakeRef){
                this.shakeRef.startAnimation();
            }
            Toast.show('请先勾选同意“用户协议”后再进行登录', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }


    }

    userLoginByStepSuccess = (status, resultCode, message, data) => {
        if (data){
            this.loginSuccess(status, resultCode, message, data);
        }else {
            if (this.appIdAigndata){
                this.openViewAuto('LoginAuthcPhone',{data:this.appIdAigndata,appleId:this.appIdAigndata.userId});
            }
        }
    }

    userLoginByStepError = (status, resultCode, message, data) => {
        console.warn(message, data);
    }

    renderContentView = () => {
        let title = <TouchableOpacity style={{
            height:Display.w1(50),
            width:Display.w1(100),
            padding:Display.w1(16),
            paddingRight:Display.w1(26),

        }}
                                      onPress={press.onPress(this.exitView)}
                                      activeOpacity={1}>
            <Image style={{width:Display.w1(10),height:Display.w1(16)}} source={require("../img/merchant/back.png")}></Image>
        </TouchableOpacity>
        //let wxEnable = api.wxEnable();
        //let user = api.d.user;
        // if(user != null){
        //     this.timer = setTimeout(() => {this.exitView()}, 1000);
        // }
        let winWidth = Display.w1(361);
        let winHeight = Display.w1(60);
        if(Platform.OS === "ios"){
            winWidth = constant.WINDOW.width - 40;
            winHeight = 50;
        }
        return (
            <View style={styles.container}>
                <StatusBarAndroid isWhite={false}/>
                <StatusBar/>
                {title}
                <View style={{flex:1}}></View>
                <View style={[styles.line,styles.centerView,{width:constant.WINDOW.width}]}>
                    <Image source={IndustryConstant.logo} style ={{resizeMode:'contain',width:Display.w1(104)}}/>
                </View>
                <View style={{flex:2}}></View>
                <View>
                    {
                        Platform.OS === 'ios' && !this.state.showWeChat ? null :
                            <View style={[styles.line,styles.center,{width:constant.WINDOW.width,marginTop:Display.w1(15)}]}>
                                <TouchableOpacity style={[styles.centerView,{width:winWidth,height:winHeight}]} onPress={press.onPress(this.wechatLoginParams)}  activeOpacity={0.6}>
                                    <View style={[styles.absolute]}>
                                        <Image source={require("../img/wxLogin.png")} style ={[{width:winWidth,height:winHeight}]}/>
                                    </View>
                                    <View style={[styles.line,styles.middle,{marginBottom:Display.w1(6)}]}>
                                        <Image style={{tintColor:'#ffffff'}} source={require('../img/setting/icon_wechat_black_20px.png')}></Image>
                                        <TextView style={[styles.fontWhite14,{marginLeft:4}]} >微信登录</TextView>
                                    </View>
                                </TouchableOpacity>
                            </View>
                    }
                    {
                        isIOS13 ?
                            <View style={[styles.centerView,{marginTop:Display.w1(10), width:constant.WINDOW.width,height:Display.w1(60)}]}>
                                <View style={[styles.centerView]}>
                                    <LoginAppleView
                                        style={[{width:winWidth-20,height:winHeight}]}
                                        onClick={(info)=>{
                                            this.appIdSignIn(info);
                                        }}
                                    >
                                    </LoginAppleView>
                                </View>
                            </View> : null
                    }
                    <View style={[{width:constant.WINDOW.width,marginTop:Display.w1(15)}]}>
                        <TouchableOpacity onPress={press.onPress(this.openHelpContent)} activeOpacity={1}>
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

                </View>
                <View style={{flex:1.4}}></View>
                <View style={[styles.centerView,{width:constant.WINDOW.width,bottom:0}]}>
                    <TouchableOpacity style={[styles.line,styles.middle,styles.center,{marginTop:Display.w1(10), width:constant.WINDOW.width,height:Display.w1(60)}]} onPress={press.onPress(this.phoneLogin)} activeOpacity={1}>
                        <TextView style={[styles.fontDeepMid14]} >手机登录</TextView>
                    </TouchableOpacity>
                    <TextView style={[styles.fontNomal10,{marginBottom:20}]}>©2021 VPALM TECHNOLOGY Co.,Ltd.</TextView>
                    <TextView style={[styles.fontNomal10,{marginBottom:20}]}>软件版本号{api.d.deviceVersion}</TextView>
                </View>
            </View>
        );
    };

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }

}

export default Login;
