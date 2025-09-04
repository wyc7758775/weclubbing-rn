'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {Image, TouchableOpacity, View, ScrollView} from 'react-native';

import styles from "./core/styles";
import api from "./core/api";
import NavView from './core/NavView';
import util from './core/util';
import press from "./core/press";

import MultiView from "./component/multiview";
import Toast from "react-native-root-toast";
import TitleBar from "./component/TitleBar";
import ButtonText from "./component/ButtonText";
import ButtonSubmit from "./component/ButtonSubmit";
import ActionCounter from "./component/ActionCounter";
import TextView from "./component/TextView";
import TextInput from "./component/textinput";
import * as Display from "./core/Display";
import Divider from "./component/Divider";
//import AnalyticsUtil from "./AnalyticsUtil";

class MineResetPassword extends NavView {

    constructor(props) {
        super(props);

        var params = this.props.navigation.state.params;
        var phone = null;
        if (params){
            phone = params.phone;
        }else if (api.d.user){
            phone = api.d.user.phone;
        }

        if(phone){
            this.state = {phone:phone.length == 11 ? phone:"", captcha:'', password:'', passwordr:'', status:"content", showPd:true, showPdr:true};

        }else{
            this.state = {phone:"", captcha:'', password:'', passwordr:'', status:"content", showPd:true, showPdr:true};
        }
    }

    logoutf = (error) => {
        this.setState({status:"content"});
        this.changeViewAuto('login');
    };

    resetPasswordSuccess = (status, resultCode, message, data) => {
        Toast.show("重置密码成功，请使用新密码登录！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        api.logout(this.logoutf);
    };

    resetPasswordError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    resetPassword = () => {
        var phone = util.phoneString(this.state.phone);
        if(phone == ''){
            Toast.show("请输入手机号！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if(this.state.captcha == ''){
            Toast.show("请输入验证码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if(this.state.password == ''){
            Toast.show("请输入新登录密码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if(this.state.passwordr == ''){
            Toast.show("请输入新密码确认！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if(this.state.password != this.state.passwordr){
            Toast.show("密码不一致！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (this.state.password.indexOf(" ") != -1) {
            Toast.show("密码不能包含空格", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }


        if(this.state.password && this.state.password.length < 6){
            Toast.show("设置最少6位密码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if(this.state.password && this.state.password.length >18){
            Toast.show("密码不能大于18位！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        this.setState({status:"loading"});
        api.resetPassword(phone, this.state.captcha, this.state.password, this.resetPasswordSuccess, this.resetPasswordError);
    };

    getCaptchaSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        if(message){
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else{
            Toast.show('获取验证码成功!', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }

    };

    getCaptchaError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        if(message){
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else{
            Toast.show('获取验证码失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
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
        api.resetPasswordCaptcha(phone, this.getCaptchaSuccess, this.getCaptchaError);
        //AnalyticsUtil.eventCount('login_resetpwd_vcode');
    };
	
	renderContentView = () => {
		return (
            <ScrollView style={styles.container} keyboardShouldPersistTaps={'handled'}>
                <TitleBar leftView={this.getBackView()}/>
                <TextView style={[styles.fontTitle18,{marginLeft:Display.w1(28),marginTop:Display.w1(60)}]}>重置密码</TextView>
                <View style={{marginLeft:Display.w1(16),marginRight:Display.w1(16),marginTop:Display.w1(50)}}>
                    <View>
                        {
                            api.d.user && this.state.phone && this.state.phone.length == 11 ?
                                <View style={[styles.editLine,{height:Display.w1(46)}]}>
                                    <TextView style={[styles.fontDeep16,{width:Display.w1(84)}]}>认证手机</TextView>
                                    <TextView style={{textAlign:'left', color:'#323232', fontSize: 14, width:180}}>{util.hiddenString(this.state.phone, 2, 3)}</TextView>
                                </View>
                                :
                                <View style={[styles.editLine,{height:Display.w1(46)}]}>
                                    <TextInput onChangeText={(content) => {
                                        var re = /^[0-9]*$/;
                                        if(re.test(content)){
                                            this.setState({phone: content});
                                        }

                                    }}
                                               keyboardType="numeric"
                                               autoFocus={true}
                                               placeholder="请输入手机号" underlineColor='#32323200'
                                               placeholderTextColor={'#d8d8d8'}
                                               style={{
                                                   flex: 1,
                                                   fontSize: 14,
                                                   color:'#a0a0a0',
                                               }}
                                               value={this.state.phone}/>
                                </View>
                        }
                    </View>

                    <Divider height={0.5} backgroundColor={"#eeeeee"}/>
                    <View style={[styles.editLine,{marginTop:Display.w1(16),height:Display.w1(46)}]}>
                        <TextInput onChangeText={(content) => { this.setState({captcha: content}) }}
                                   keyboardType="numeric"
                                   placeholder="请输入验证码" underlineColor='#32323200'
                                   placeholderTextColor={'#d8d8d8'}
                                   style={{
                                       flex: 1,
                                       fontSize: 14,
                                       color:'#a0a0a0',

                                   }}
                                   maxLength={8}
                                   value={this.state.captcha}/>
                        <ActionCounter ref={(counter)=>{this.counter=counter}} counterKey="resetPassword" >
                            {/*<ButtonText onPress={this.getCaptcha} label="获取验证码" labelStyle={{color:global_mainColor.mainColor}}/>*/}
                            <TouchableOpacity style={[styles.centerView,{paddingLeft:Display.w1(8),paddingRight:Display.w1(8),marginRight:10,borderRadius:Display.w1(14),height:Display.w1(28),borderWidth: 1,borderColor: global_mainColor.mainColor}]} onPress={this.getCaptcha}>
                                <TextView style={[{alignSelf:'center',fontSize:14,color:global_mainColor.mainColor}]}>获取验证码</TextView>
                            </TouchableOpacity>
                        </ActionCounter>
                    </View>
                    <Divider height={0.5} backgroundColor={"#eeeeee"}/>
                    <View style={[styles.editLine,{marginTop:Display.w1(16),height:Display.w1(46)}]}>
                        <TextInput onChangeText={(content) => { this.setState({password: content}) }}
                                   placeholder="请输入登录密码" underlineColor='#32323200'
                                   placeholderTextColor={'#d8d8d8'}
                                   style={{
                                       flex: 1,
                                       fontSize: 14,
                                       color:'#a0a0a0',
                                   }}
                                   value={this.state.password}
                                   maxLength={16}
                                   secureTextEntry={this.state.showPd}/>
                        <TouchableOpacity style={{padding:6}}  onPress={()=>{
                            this.setState({showPd:!this.state.showPd});
                        }}>
                            <Image style={{width:Display.w1(18),height:Display.w1(18)}} source={!this.state.showPd ? require("./img/setting/icon_eye.png") : require("./img/setting/icon_eye_closed.png")}></Image>
                        </TouchableOpacity>
                    </View>
                    <Divider height={0.5} backgroundColor={"#eeeeee"}/>
                    <View style={[styles.editLine,{marginTop:Display.w1(16),height:Display.w1(46)}]}>
                        <TextInput onChangeText={(content) => { this.setState({passwordr: content}) }}
                                   placeholder="请输入确认密码" underlineColor='#32323200'
                                   placeholderTextColor={'#d8d8d8'}
                                   style={{
                                       flex: 1,
                                       fontSize: 14,
                                       color:'#a0a0a0',
                                   }}
                                   value={this.state.passwordr}
                                   maxLength={18}
                                   secureTextEntry={this.state.showPdr}/>
                        <TouchableOpacity style={{padding:6}}  onPress={()=>{
                            this.setState({showPdr:!this.state.showPdr});
                        }}>
                            <Image style={{width:Display.w1(18),height:Display.w1(18)}} source={!this.state.showPdr ? require("./img/setting/icon_eye.png") : require("./img/setting/icon_eye_closed.png")}></Image>
                        </TouchableOpacity>
                    </View>
                    <Divider height={0.5} backgroundColor={"#eeeeee"}/>
                </View>
                <View style={[styles.centerView,{marginTop:Display.w1(40),width:'100%'}]}>
                    {/*<ButtonSubmit onPress={this.resetPassword} label="重置密码"/>*/}
                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(361),height:Display.w1(60)}]} onPress={this.resetPassword}  activeOpacity={0.6}>
                        <View style={[styles.absolute]}>
                            <Image source={require("./img/wxLogin.png")} style ={[{width:Display.w1(361),height:Display.w1(62)}]}/>
                        </View>
                        <View style={[styles.line,styles.middle,{marginBottom:Display.w1(6)}]}>
                            <TextView style={[styles.fontWhite14,{marginLeft:4}]} >重置密码</TextView>
                        </View>
                    </TouchableOpacity>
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

export default MineResetPassword;