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
    Dimensions,
    PanResponder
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
import TextInput from "../component/textinput";

import * as WeChat from 'react-native-wechat-lib';
import constant from "../core/constant";
import StatusBar from "../component/StatusBar";
import StatusBarAndroid from "../component/StatusBarAndroid";

import Client from "../client/Client";
//import AnalyticsUtil from '../AnalyticsUtil'
import Display from "../core/Display";
import Divider from "../component/Divider";
import * as OpenNativeModule from "../OpenNativeModule";
import DeviceInfo from "react-native-device-info";
import ScrollView from "../component/scrollview"
import LoginApi from "./api/index";
import imApi
    from "../message/util/imApi";
import AnimatedShake from "../component/AnimatedShake";
import HelpContent from "../HelpContent";
import IndustryConstant from "../industry/IndustryConstant";
import imUtil
    from "../message/util/imUtil";
const dismissKeyboard = require('dismissKeyboard');
const NetNativeModule = NativeModules.NetNativeModule;
const MessageModules = NativeModules.CalendarManager;
class LoginPhone extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            username:__DEV__ ? "":'',
            password:__DEV__ ? "":'',
            // username:__DEV__ ? "19163787396":'',
            // password:__DEV__ ? "123456":'',

            // username:__DEV__ ? "":'',
            // password:__DEV__ ? "":'',
            // username:__DEV__ ? "19163686390":'',
            // password:__DEV__ ? "111111":'',
            // username:__DEV__ ? "18176157950":'',
            // password:__DEV__ ? "111111":'',
            // username:__DEV__ ? "18277135062":'',
            // password:__DEV__ ? "222222":'',

            // username:__DEV__ ? "18276102422":'',  //184807
            // password:__DEV__ ? "111111":'',

            // username:__DEV__ ? "18277135062":'',
            // password:__DEV__ ? "111111":'',

            // username:__DEV__ ? "13021117364":'',
            // password:__DEV__ ? "123456":'',
            // username:__DEV__ ? "18507706760":'',
            // password:__DEV__ ? "123456":'',

            autoInput:true,
            status:"content",
            showPw:true,
            agreement:false,
        };
        this.loginPress = true;
        this.merchantData = {};
        this.groupData = {};

        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }
    }

    componentWillMount() {
        this._panResponder = PanResponder.create({
            // 要求成为响应者：
            onMoveShouldSetPanResponder: (evt, gestureState) => {
                return this.state.autoInput;
            },
            onPanResponderGrant: (evt, gestureState) => {
                // 开始手势操作。给用户一些视觉反馈，让他们知道发生了什么事情！
                if (Platform.OS == 'android') {
                    dismissKeyboard();
                }
            },
            onPanResponderRelease:  (evt, gestureState) => {
                // 用户放开了所有的触摸点，且此时视图已经成为了响应者。
                // 一般来说这意味着一个手势操作已经成功完成。

            },
        });
    }

    componentDidMount() {
        //收到监听
        api.d.showLogin = true;
        this.listener = DeviceEventEmitter.addListener('user',this.userEvent);
        this.listenerLogin = DeviceEventEmitter.addListener('LoginLoginAuthcPhone',this.userLoginEvent);
        // if (__DEV__) {
        //     this.login();
        // }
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
                // if(this.goBackKey){
                //
                // }
                //this.exitView();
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

    static defaultProps = {
        isInnerView:false,
    };

    props : {
        isInnerView:PropTypes.bool,
    };
    openHelpContent=()=>{
        //AnalyticsUtil.eventCount('login_u_agreement');
        this.openView('HtmlContent',{content:{title:'用户协议',url:IndustryConstant.link_useAgree}});
    }
    merchantInfoError =(status, resultCode, message, data)=>{
        this.setState({status:"content",isRefreshing:false});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    huanxinloginError = (status, resultCode, message, data) => {
        DeviceEventEmitter.emit('ringLetterLoginSuccess',null);
    };

    citylistChildrenSuccess = (status, resultCode, message, data) => {
        if (data){
            util.addressProvinceCityArea(data);
        }
    }

    loginSuccess = (status, resultCode, message, data) => {
        try {
            api.save("loginTime",util.timestamp());
            this.loginPress = true;
            let user = api.d.user;
            if (Platform.OS === 'android') {
                if(api.d.user && api.d.user.id){
                    let device = DeviceInfo.getUniqueID();
                    NetNativeModule.init(api.d.user.id + "",device);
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
            api.citylistChildren(this.citylistChildrenSuccess, this.huanxinloginError);

            if(user.phone && user.phone.length > 0){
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
        //let msg =  message
        // if(resultCode && resultCode == "auth.login.exception.error") {
        //     LoginApi.personCountChange(util.phoneString(this.state.username),
        //         (status, resultCode, message, data)=>{
        //         if(!data){
        //             util.AlertDialog("设置密码","您还未设置初始密码，可重置密码后再使用手机登录！",()=>{
        //                 this.openView("MineResetPassword",{phone:this.state.username});
        //             })
        //         }else{
        //             Toast.show(msg, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //         }
        //     },(status, resultCode, message, data)=>{
        //             Toast.show(msg, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //         })
        // }else{
        //     Toast.show(msg, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        // }

        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    login = () => {
        if(!this.state.agreement){
            if(this.shakeRef){
                this.shakeRef.startAnimation();
            }
            Toast.show('请先勾选同意“用户协议”后再进行登录', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if(this.loginPress){
            //AnalyticsUtil.eventCount('login_phone_login');
            if(this.state.username == null || this.state.username == undefined || this.state.username == ""){
                Toast.show("号码不能为空!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }else{
                if(!util.isRealPhone(this.state.username)){
                    Toast.show("请填写正确手机号码!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return;
                }
            }

            if(this.state.password == null || this.state.password == undefined || this.state.password == ""){
                Toast.show("密码不能为空!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }

            this.setState({status:"loading"});
            this.loginPress = false;
            api.login(util.phoneString(this.state.username), this.state.password, this.loginSuccess, this.loginError);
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
        //AnalyticsUtil.eventCount('login_phone_reg');
        this.changeView('Register');
    };

    wechatLoginParams = () =>{
        if(!this.state.agreement){
            if(this.shakeRef){
                this.shakeRef.startAnimation();
            }
            Toast.show('请先勾选同意“用户协议”后再进行登录', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if(this.loginPress){
            this.loginPress = false;
            this.setState({status:"loading"});
            api.wechatLoginParams(this.wechatLoginParamsSuccess, this.wechatLoginError);
        }
    }

    wechatLoginParamsSuccess = (status, resultCode, message, data) => {
        this.loginPress = true;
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
                            this.setState({status:"loading"});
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
    }

    wechatLoginStep1Success = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        if (data){
            this.loginSuccess(status, resultCode, message, data);
        }
    }
    wechatLoginStep1Error = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        if (data){
            if (resultCode == "user_unregistered" || resultCode == "user_unbound_phone"){
                this.openViewAuto('LoginAuthcPhone',{data:data});
                return;
            }
        }
        this.loginPress = true;
        Toast.show("登录失败! "+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    wechatLoginError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        this.loginPress = true;
        Toast.show("登录失败!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    renderContentView = () => {
        let title = null;
        if(this.props.isInnerView === true) {
        } else {
            title = <TouchableOpacity style={{
                height:Display.w1(50),
                width:Display.w1(100),
                padding:Display.w1(16),
                paddingRight:Display.w1(26),

            }}
                                      onPress={press.onPress(this.exitView)}
                                      activeOpacity={1}>
                <Image style={{width:Display.w1(10),height:Display.w1(16)}} source={require("../img/merchant/back.png")}></Image>
            </TouchableOpacity>
        }
        let wxEnable = api.wxEnable();
        //let user = api.d.user;
        // if(user != null && user != undefined){
        //     this.timer = setTimeout(() => {this.exitView()}, 1000);
        // }
        return (
            <ScrollView style={{flex:1,backgroundColor:'#ffffff'}}>
                <View style={[styles.container,{height:Dimensions.get('window').height,backgroundColor:"#ffffff"}]} {...this._panResponder.panHandlers}>
                    <StatusBarAndroid isWhite={false}/>
                    <StatusBar/>
                    {title}
                    <View style={{marginLeft:Display.w1(16),marginRight:Display.w1(16),marginTop:Display.w1(60)}}>
                        <TextView style={[styles.fontTitle18]}>手机登录</TextView>
                        <View style={[styles.line,styles.middle,{marginTop:Display.w1(50),height:Display.w1(46)}]}>
                            <TextInput onChangeText={(content) => {
                                var re = /^[0-9]*$/;
                                if(Platform.OS === 'android'){
                                    let cont = util.removeEmpty(content);
                                    if(re.test(cont)){
                                        this.setState({username: cont});
                                    }
                                }else{
                                    let inputValue = '';
                                    try{
                                        inputValue = util.removeEmpty(content);
                                        this.setState({username: inputValue});
                                    }catch (e) {

                                    }
                                }
                            }}
                                       keyboardType="numeric"
                                       placeholder="请输入手机号" underlineColor='#32323200'
                                       placeholderTextColor={"#a0a0a0"}
                                       maxLength={15}
                                       onBlur={(text) => {
                                           this.setState({autoInput:false}); //失去
                                       }}
                                       onFocus={(text) => {
                                           this.setState({autoInput:true});
                                       }}
                                       autoFocus={true}
                                       style={[{ flex: 1,
                                           height: 40,
                                           fontSize: 14,
                                           color:'#a0a0a0',}]}
                                       value={this.state.username}/>
                            <TouchableOpacity style={{padding:6}} onPress={()=>{
                                this.setState({username:''});
                            }}>
                                <Image style={{width:Display.w1(18),height:Display.w1(18)}} source={require("../img/setting/icon_clear.png")}></Image>
                            </TouchableOpacity>

                        </View>
                        <Divider height={0.6} backgroundColor={"#eeeeee"}/>
                        <View style={[styles.line,styles.middle,{height:Display.w1(46)}]}>
                            <TextInput onChangeText={(content) => { this.setState({password: content}) }}
                                       placeholder="请输入密码" underlineColor='#32323200'
                                       placeholderTextColor={"#a0a0a0"}
                                       style={[{ flex: 1,
                                           height: 40,
                                           fontSize: 14,
                                           color:'#a0a0a0',}]}
                                       value={this.state.password}
                                       onBlur={(text) => {
                                           this.setState({autoInput:false}); //失去
                                       }}
                                       onFocus={(text) => {
                                           this.setState({autoInput:true});
                                       }}
                                       secureTextEntry={this.state.showPw}/>
                            <TouchableOpacity style={{padding:6}} onPress={()=>{
                                this.setState({showPw:!this.state.showPw});
                            }}>
                                <Image style={{width:Display.w1(18),height:Display.w1(18)}} source={!this.state.showPw ? require("../img/setting/icon_eye.png") : require("../img/setting/icon_eye_closed.png")}></Image>
                            </TouchableOpacity>
                        </View>
                        <Divider height={0.6}  backgroundColor={"#eeeeee"}/>
                        <View style={[styles.line,{marginTop:16,marginBottom:16}]}>
                            <View style={{flex:1}}>
                            </View>
                            <View style={{flex:1}}>
                                <TouchableOpacity onPress={this.forget}  style={{padding:2,alignSelf:'flex-end'}}>
                                    <TextView style={{fontSize: 14,color:"#a0a0a0"}}>忘记密码?</TextView>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                    <View style={[styles.line,styles.center,{marginTop:Display.w1(10),width:constant.WINDOW.width}]}>
                        <TouchableOpacity style={[styles.centerView,{width:Display.w1(361),height:Display.w1(60)}]} onPress={press.onPress(this.login)}  activeOpacity={0.6}>
                            <View style={[styles.absolute]}>
                                <Image source={require("../img/wxLogin.png")} style ={[{width:Display.w1(361),height:Display.w1(62)}]}/>
                            </View>
                            <View style={[styles.line,styles.middle,{marginBottom:Display.w1(6)}]}>
                                <TextView style={[styles.fontWhite14,{marginLeft:4}]} >登录</TextView>
                            </View>
                        </TouchableOpacity>
                    </View>

                    <View style={[{width:constant.WINDOW.width,marginTop:Display.w1(6)}]}>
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
                    <View style={[{width:constant.WINDOW.width,marginTop:Display.w1(26)}]}>
                        <TouchableOpacity onPress={this.register} activeOpacity={1}>
                            <View style={[styles.line,styles.center]}>
                                <TextView style={[styles.fontNomal14]} >没有账户？</TextView>
                                <TextView style={[styles.fontBlue14]} >立即注册</TextView>
                            </View>
                        </TouchableOpacity>
                    </View>

                    {
                        Platform.OS === 'android' ?
                            <View style={[styles.absolute,{flexDirection:'column-reverse',width:constant.WINDOW.width,height:Dimensions.get('window').height}]}>
                                <View style={{marginBottom:6}}>
                                    {
                                        wxEnable ?
                                            <View style={styles.centerView}>
                                                <TextView style={{fontSize:14,color:'#323232'}} >其他登录方式</TextView>
                                                <TouchableOpacity onPress={press.onPress(this.wechatLoginParams)} style = {{marginTop:Display.w1(20)}} activeOpacity={1}>
                                                    <Image source={require("../img/setting/icon_wechat_black_20px.png")} style ={{width:Display.w1(32),height:Display.w1(32)}}/>
                                                </TouchableOpacity>
                                                <TextView style={[styles.fontNomal10,{marginTop:20 }]}>©2021 VPALM TECHNOLOGY Co.,Ltd.</TextView>
                                            </View>
                                            :
                                            null
                                    }
                                </View>
                            </View>
                            :
                            <View style={[styles.absolute,{flexDirection:'column-reverse',width:constant.WINDOW.width,bottom:Display.w1(20)}]}>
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
                            </View>
                    }
                </View>
            </ScrollView>

        );
    };

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }

}

export default LoginPhone;
