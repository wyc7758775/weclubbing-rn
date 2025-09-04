'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View,  DeviceEventEmitter,} from 'react-native';

import styles from "./core/styles";
import api from "./core/api";
import NavView from './core/NavView';
import press from "./core/press";

import MultiView from "./component/multiview";
import Toast from "react-native-root-toast";
import TitleBar from "./component/TitleBar";
import ButtonText from "./component/ButtonText";
import ButtonSubmit from "./component/ButtonSubmit";
import ActionCounter from "./component/ActionCounter";
import TextView from "./component/TextView";
import TextInput from "./component/textinput";
import util from "./core/util"
import * as Display from "./core/Display";

class MineResetPayPassword extends NavView {

    constructor(props) {
        super(props);

        var phone = api.d.user ? api.d.user.phone : "";
        this.state = {phone:phone, captcha:'', password:'', passwordr:'', status:"content"};
    }

    logoutf = (error) => {
        this.setState({status:"content"});
        this.changeViewAuto('login');
    };

    resetPasswordSuccess = (status, resultCode, message, data) => {
        Toast.show("重置支付密码成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('resetPayPasswordSucc',null);
        this.exitView();
    };

    resetPasswordError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    resetPassword = () => {
        if(this.state.captcha == ''){
            Toast.show("请输入验证码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if(this.state.password == ''){
            Toast.show("请输入新支付密码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        //密码限制
        if (this.state.password.length != 6){
            Toast.show('请输入长度为6位的密码', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        var reg = /^[0-9]+.?[0-9]*$/;
        if (!reg.test(this.state.password)) {
            Toast.show('密码必须全部是数字', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (isNaN(this.state.password) || this.state.password[this.state.password.length - 1] == ' ') {
            Toast.show('密码必须全部是数字', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if(this.state.passwordr == ''){
            Toast.show("请输入确认密码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if(this.state.password != this.state.passwordr){
            Toast.show("密码不一致！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        this.setState({status:"loading"});
        api.resetPayPassword(this.state.captcha, this.state.password, this.resetPasswordSuccess, this.resetPasswordError);
    };

    getCaptchaSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show("获取验证码成功！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    getCaptchaError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show('手机未注册，请检查手机号码是否正确', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    getCaptcha = () => {
        this.setState({status:"loading"});
        this.counter.reset(60);
        api.resetPayPasswordCaptcha(this.getCaptchaSuccess, this.getCaptchaError);
    };
	
	renderContentView = () => {
		return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="重置支付密码"/>
                <View style={styles.padding30}>
                    <View style={{ flexDirection: 'row',
                        alignItems: 'center',
                        height:Display.w1(46)
                    }}>
                        <TextView style={[styles.fontDeep14,{width:Display.w1(84)}]}>认证手机号</TextView>
                        <TextView style={{textAlign:'left', color:'#323232', fontSize: 16, width:180}}>{util.hiddenString(this.state.phone, 2, 3)}</TextView>
                    </View>
                    <View style={{ flexDirection: 'row',
                        alignItems: 'center',
                        height:Display.w1(46)
                    }}>
                        <TextView style={[styles.fontDeep14,{width:Display.w1(84)}]}>验证码</TextView>
                        <TextInput onChangeText={(content) => { this.setState({captcha: content}) }}
                                   keyboardType="numeric"
                                   placeholder="请输入验证码" underlineColor='#32323200'
                                   style={{
                                       flex: 1,
                                       fontSize: 14,
                                       color:'#a0a0a0'
                                   }}
                                   value={this.state.captcha}/>
                        <ActionCounter ref={(counter)=>{this.counter=counter}} counterKey="resetPassword" >
                            <ButtonText onPress={this.getCaptcha} label="获取验证码" labelStyle={{color:'#0036f6'}}/>
                        </ActionCounter>
                    </View>
                    <View style={{ flexDirection: 'row',
                        alignItems: 'center',
                        height:Display.w1(46)
                    }}>
                        <TextView style={[styles.fontDeep14,{width:Display.w1(84)}]}>支付密码</TextView>
                        <TextInput onChangeText={(content) => { this.setState({password: content}) }}
                                   placeholder="请输入支付密码（6位）" underlineColor='#32323200'
                                   style={{
                                       flex: 1,
                                       fontSize: 14,
                                       color:'#a0a0a0'
                                   }}
                                   value={this.state.password}
                                   maxLength={6}
                                   keyboardType="numeric"
                                   secureTextEntry={true}/>
                    </View>
                    <View style={{ flexDirection: 'row',
                        alignItems: 'center',
                        height:Display.w1(46)
                    }}>
                        <TextView style={[styles.fontDeep14,{width:Display.w1(84)}]}>确认密码</TextView>
                        <TextInput onChangeText={(content) => { this.setState({passwordr: content}) }}
                                   placeholder="请输入确认密码" underlineColor='#32323200'
                                   style={{
                                       flex: 1,
                                       fontSize: 14,
                                       color:'#a0a0a0'
                                   }}
                                   value={this.state.passwordr}
                                   maxLength={6}
                                   keyboardType="numeric"
                                   secureTextEntry={true}/>
                    </View>
                    <ButtonSubmit onPress={this.resetPassword} label="重置密码"/>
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

export default MineResetPayPassword;