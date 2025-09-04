'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, ImageBackground, TouchableOpacity, Image, DeviceEventEmitter} from 'react-native';

import styles from "../core/styles";
import api from "../core/api";
import press from "../core/press";
import NavView from '../core/NavView';
import UserView from "../core/UserView";
import util from "../core/util";

import MultiView from "../component/multiview";
import Toast from "react-native-root-toast";
import TitleBar from "../component/TitleBar";
import ButtonSubmit from "../component/ButtonSubmit";
import ActionCounter from "../component/ActionCounter";
import TextView from "../component/TextView";
import TextInput from "../component/textinput";
import constant from "../core/constant";

class AuthcPhone extends NavView {

    constructor(props) {
        super(props);

        let user = api.d.user;
        this.state = { cert:null ,phone:user.phone, captcha:'', status:"content"};

    }

    componentDidMount() {
        api.authcCertFind(null, "phone", this.findSuccess, this.findError);
    }

    findSuccess = (status, resultCode, message, data) => {
        this.setState({status: "content", cert:data});
    };

    findError = (status, resultCode, message, data) => {
        this.setState({status: "content"});
    };

    finishRefreshAndExit = ()=>{
        //如果是更换认证，要刷新上一个界面
        DeviceEventEmitter.emit("phoneChange",null);
        this.exitView();
    }

    authcSuccess = (status, resultCode, message, data) => {
        api.certCheck();
        api.profile(this.finishRefreshAndExit,this.exitView);
    };

    authcError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    authc = () => {
        var phone = util.phoneString(this.state.phone);
        if(phone == ''){
            Toast.show("请输入手机号！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if(this.state.captcha == ''){
            Toast.show("请输入验证码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        this.setState({status:"loading"});
        api.authcPhone(phone, this.state.captcha, this.authcSuccess, this.authcError);
    };

    getCaptchaSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show("获取验证码成功！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    getCaptchaError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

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
        api.authcPhoneCaptcha(phone, this.getCaptchaSuccess, this.getCaptchaError);
    };

    renderContentView = () => {
        let status = "未认证";

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="手机认证"/>
                <View style={styles.padding30}>
                    <ImageBackground source={require("../img/mine/login/register_editBg.png")} style ={[styles.center,{marginTop:10, width:constant.WINDOW.width*0.8,height:constant.WINDOW.width*0.8*136/1019}]}>
                        <View style={[styles.line, styles.middle]}>
                            <TextView style={[{marginLeft:10,alignSelf:'center',fontSize:20,color:'#bfbfbf'}]}>+86</TextView>
                            <Image source={require("../img/mine/login/register_edit1.png")} style ={[{marginLeft:10, width:11,height:7}]}/>
                            <Image source={require("../img/mine/login/register_edit2.png")} style ={[{marginLeft:10, width:2,height:25}]}/>
                            <TextInput onChangeText={(content) => { this.setState({phone: content}) }}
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
                    <ButtonSubmit onPress={this.authc} label="认证"/>
                </View>
            </View>
        );
    };

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView  view={this.renderView} />
        );
    }

}
export default AuthcPhone;
