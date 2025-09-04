'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View,TouchableOpacity,Image} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "./core/styles";
import press from "./core/press";
import api from "./core/api";
import NavView from './core/NavView';
import UserView from "./core/UserView";

import MultiView from "./component/multiview";
import TitleBar from "./component/TitleBar";
import ButtonSubmit from "./component/ButtonSubmit";
import TextView from "./component/TextView";
import TextInput from "./component/textinput";
import * as Display from "./core/Display";
import Divider from "./component/Divider";

class MineChangePassword extends NavView {

    constructor(props) {
        super(props);
        const { successCallback } = this.props.navigation.state.params;
        this.successCallback = null;
        if (successCallback){
            this.successCallback = successCallback;
        }
        this.state = {
            passwordo:'',
            password:'',
            passwordr:'',
            showPdo:true,
            showPd:true,
            showPdr:true,
            status:"content"
        };
    }

    logoutf = (error) => {
        this.setState({status:"content"});
        this.exitView();
        if (this.successCallback){
            this.successCallback();
        }
    };

    changePasswordSuccess = (status, resultCode, message, data) => {
        api.logout(this.logoutf);
    };

    changePasswordError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    changePassword = () => {
        if(this.state.passwordo == ''){
            Toast.show("请输入原登录密码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if(this.state.password == ''){
            Toast.show("请输入新登录密码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (this.state.password.length < 6 || this.state.password.length > 18){
            Toast.show("请输入6-18位的密码", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (this.state.password.indexOf(" ") != -1) {
            Toast.show("密码不能包含空格", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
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
        this.setState({status:"loading"});
        api.changePassword(this.state.passwordo, this.state.password, this.changePasswordSuccess, this.changePasswordError);
    };

    forget = () => {
        this.openView('MineResetPassword');
    };

	renderContentView = () => {
	    let rightView = <TouchableOpacity style={[styles.centerView,{paddingLeft:Display.w1(15),paddingRight:Display.w1(15),height:Display.w1(40)}]} onPress={this.forget}>
            <TextView style={[styles.fontDeep14]}>找回密码</TextView>
        </TouchableOpacity>
		return (
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <TitleBar leftView={this.getBackView()} titleView="修改密码" rightView={rightView} />
                <View style={[styles.line,styles.middle,{marginTop:Display.w1(12),marginBottom:Display.w1(12),paddingLeft:Display.w1(15),paddingRight:Display.w1(15),height:Display.w1(48),backgroundColor:"#ffffff"}]}>
                    <TextView style={[styles.fontDeep14,{width:Display.w1(100)}]}>原登录密码</TextView>
                    <TextInput onChangeText={(content) => { this.setState({passwordo: content}) }}
                               placeholder="请输入原登录密码" underlineColor='#32323200'
                               autoFocus={true}
                               style={[{ flex: 1,
                                   height: 40,
                                   fontSize: 14,
                                   color:'#a0a0a0',}]}
                               value={this.state.passwordo}
                               secureTextEntry={this.state.showPdo}/>
                   <TouchableOpacity style={{padding:6}} onPress={()=>{
                       this.setState({showPdo:!this.state.showPdo});
                   }}>
                       <Image style={{width:Display.w1(18),height:Display.w1(18)}} source={!this.state.showPdo ? require("./img/setting/icon_eye.png") : require("./img/setting/icon_eye_closed.png")}></Image>
                   </TouchableOpacity>
                </View>
                <View style={{marginLeft:Display.w1(16),height:0.8,backgroundColor:'#f4f4f4'}}/>
                <View style={[styles.line,styles.middle,{paddingLeft:Display.w1(15),paddingRight:Display.w1(15),height:Display.w1(48),backgroundColor:"#ffffff"}]}>
                    <TextView style={[styles.fontDeep14,{width:Display.w1(100)}]}>新登录密码</TextView>
                    <TextInput onChangeText={(content) => { this.setState({password: content}) }}
                               placeholder="请输入新登录密码（6-18位）" underlineColor='#32323200'
                               style={[{ flex: 1,
                                   height: 40,
                                   fontSize: 14,
                                   color:'#a0a0a0',}]}
                               value={this.state.password}
                               maxLength={18}
                               secureTextEntry={this.state.showPd}/>
                    <TouchableOpacity style={{padding:6}}  onPress={()=>{
                        this.setState({showPd:!this.state.showPd});
                    }}>
                        <Image style={{width:Display.w1(18),height:Display.w1(18)}} source={!this.state.showPd ? require("./img/setting/icon_eye.png") : require("./img/setting/icon_eye_closed.png")}></Image>
                    </TouchableOpacity>
                </View>
                <View style={{marginLeft:Display.w1(16),height:0.8,backgroundColor:'#f4f4f4'}}/>
                <View style={[styles.line,styles.middle,{paddingLeft:Display.w1(15),paddingRight:Display.w1(15),height:Display.w1(48),backgroundColor:"#ffffff"}]}>
                    <TextView style={[styles.fontDeep14,{width:Display.w1(100)}]}>确认密码</TextView>
                    <TextInput onChangeText={(content) => { this.setState({passwordr: content}) }}
                               placeholder="请输入确认密码" underlineColor='#32323200'
                               style={[{ flex: 1,
                                   height: 40,
                                   fontSize: 14,
                                   color:'#a0a0a0',}]}
                               value={this.state.passwordr}
                               maxLength={18}
                               secureTextEntry={this.state.showPdr}/>
                    <TouchableOpacity style={{padding:6}}  onPress={()=>{
                        this.setState({showPdr:!this.state.showPdr});
                    }}>
                        <Image style={{width:Display.w1(18),height:Display.w1(18)}} source={!this.state.showPdr ? require("./img/setting/icon_eye.png") : require("./img/setting/icon_eye_closed.png")}></Image>
                    </TouchableOpacity>
                </View>
                <View style={{marginLeft:Display.w1(16),height:0.8,backgroundColor:'#f4f4f4'}}/>
                <View style={{margin:Display.w1(15)}}>
                    <ButtonSubmit backgroundColor={this.state.passwordo && this.state.password && this.state.passwordr ? global_mainColor.mainColor:"#D8D8D8"} onPress={this.changePassword} label="修改密码"/>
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

export default MineChangePassword;
