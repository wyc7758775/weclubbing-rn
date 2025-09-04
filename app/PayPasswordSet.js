'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View, TouchableOpacity, Dimensions, DeviceEventEmitter, Image, BackHandler,
} from 'react-native';
import PropTypes from 'prop-types';
import Toast from "react-native-root-toast";

import press from "./core/press";
import styles from "./core/styles";
import NavView from './core/NavView';
import api from "./core/api";
import Display from "./core/Display";

import TitleBar from "./component/TitleBar";
import TextView from "./component/TextView";
import TextInput from "./component/textinput";
import MultiView from "./component/multiview";
import PasswordInput from "./component/PasswordInput";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
const maxLength = 6;

class PayPasswordSet extends NavView {

    constructor(props) {
        super(props);

        let params = props.navigation.state.params;

        this.isChangePsw = false;
        this.onPress = null;
        if (params && params.isChangePsw != null && params.isChangePsw != undefined){
            this.isChangePsw = params.isChangePsw;
        }
        if (params && params.onPress){
            this.onPress = params.onPress;
        }

        this.state = {
            status:"content",
            step:0,     //this.isChangePsw为true时，0：输入原密码，1：输入新密码，2：再次输入新密码   this.isChangePsw为false时 0：输入新密码，1：再次输入新密码
            oldPsw: null,
            newPsw: null,
        };

    }

    componentDidMount() {
        this.listener = DeviceEventEmitter.addListener('resetPayPasswordSucc',this.resetPayPswEvent);
        // BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);
    }

    componentWillUnmount(){
        // 移除监听
        this.listener.remove();
        // BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
    }

    resetPayPswEvent=()=>{
        this.exitView();
    }

    onBackAndroid = () => {
        var scenes = api.d.scenes;
        if(scenes && scenes.length>0){
            if(scenes[scenes.length-1].route.routeName == "PayPasswordSet"){
                this.btnBack();
                return true;
            }else{
                return false;
            }
        }
    };

    btnBack = () => {
        this.exitView();
        // if (this.isChangePsw && this.state.step == 1) {
        //     this.setState({step:0, newPsw:null});
        // }else {
        //     this.exitView();
        // }
    }

    pswInputComplete = (pinText) => {
        if (this.isChangePsw) {
            if (this.state.step == 0) {
                this.setState({status:'loading'});
                api.personalCheckPin(pinText, this.checkPinSuccess, this.checkPinError);
            }else if (this.state.step == 1) {
                this.btnNextStep(pinText);
            }else {
                this.onPressSure(pinText);
            }
        }else {
            if (this.state.step == 0) {
                this.btnNextStep(pinText);
            }else {
                this.onPressSure(pinText);
            }
        }
    }

    checkPinSuccess = (status, resultCode, pin, message, data) =>{
        this.setState({status:'content'});
        if (data){
            this.btnNextStep(pin);
        }else{
            if (this.passwordInputRef){
                this.passwordInputRef.clearText();
            }
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        }
    }

    checkPinError = (status, resultCode, message, data) =>{
        this.setState({status:'content'});
        if (resultCode == 'check_pin_error'){
            if (this.passwordInputRef){
                this.passwordInputRef.clearText();
            }
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        }else{
            if (this.passwordInputRef){
                this.passwordInputRef.clearText();
            }
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        }
    }

    btnNextStep = (pinText) => {
        if (this.isChangePsw){
            if (this.state.step == 0) {
                if (!this.checkPsw(pinText)) {
                    return;
                }
                if (this.passwordInputRef){
                    this.passwordInputRef.clearText();
                }
                this.setState({step:1, oldPsw:pinText});
            }else if (this.state.step == 1) {
                if (!this.checkPsw(pinText)) {
                    return;
                }
                if (this.passwordInputRef){
                    this.passwordInputRef.clearText();
                }
                this.setState({step:2, newPsw:pinText});
            }
        }else {
            if (this.state.step == 0) {
                if (!this.checkPsw(pinText)) {
                    return;
                }
                if (this.passwordInputRef){
                    this.passwordInputRef.clearText();
                }
                this.setState({step:1, newPsw:pinText});
            }
        }
    }

    checkPsw = (text) => {
        if (!text || text.length != maxLength){
            Toast.show('请输入长度为'+maxLength+'位的密码', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return false;
        }
        var reg = /^[0-9]+.?[0-9]*$/;
        if (!reg.test(text)) {
            Toast.show('密码必须全部是数字', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return false;
        }
        if (isNaN(text) || text[text.length - 1] == ' ') {
            Toast.show('密码必须全部是数字', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return false;
        }

        return true;
    }

    onPressSure=(pinText)=>{
        if (this.isChangePsw){
            if (!this.checkPsw(this.state.newPsw)) {
                return;
            }
            if (!this.checkPsw(pinText)) {
                return;
            }
            if (this.state.newPsw !== pinText) {
                if (this.passwordInputRef){
                    this.passwordInputRef.clearText();
                }
                Toast.show('两次密码输入不一致', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                return false;
            }
            api.personalSetPin(this.state.oldPsw, this.state.newPsw, this.setPinSuccess, this.setPinError);
            this.setState({status:'loading'});
        }else{
            if (!this.checkPsw(this.state.newPsw)) {
                return;
            }
            if (!this.checkPsw(pinText)) {
                return;
            }
            if (this.state.newPsw !== pinText) {
                if (this.passwordInputRef){
                    this.passwordInputRef.clearText();
                }
                Toast.show('两次密码输入不一致', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                return false;
            }
            api.personalSetPin(null, this.state.newPsw, this.setPinSuccess, this.setPinError);
            this.setState({status:'loading'});
        }
    }

    setPinSuccess=(status, resultCode, message, data)=> {
        this.setState({status:'content'});
        if (data){
            if (this.isChangePsw) {
                Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            }else{
                Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            }
            if (this.onPress){
                this.onPress();
            }
            this.exitView();
        }else{
            //密码错误
            if (this.isChangePsw) {
                Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                if (this.passwordInputRef){
                    this.passwordInputRef.clearText();
                }
                this.setState({newPsw:null, oldPsw:null, step:0});
            }else{
                if (this.passwordInputRef){
                    this.passwordInputRef.clearText();
                }
                Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            }
        }
    }

    setPinError=(status, resultCode, message, data)=> {
        this.setState({status:'content'});
        if (this.isChangePsw) {
            if (this.passwordInputRef){
                this.passwordInputRef.clearText();
            }
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            this.setState({newPsw:null, step:1});
        }else{
            if (this.passwordInputRef){
                this.passwordInputRef.clearText();
            }
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        }
    }

	onMineResetPayPassword = () => {
		this.openView('MineResetPayPassword');
	}


    //有密码情况下修改支付密码
    renderChangePswView = () => {
        let str1 = '';
        let str2 = '';
        if (this.state.step == 0) {
            str1 = '验证支付密码';
            str2 = '请输入当前支付密码验证身份';
        }else if (this.state.step == 1) {
            str1 = '设置新支付密码';
            str2 = '请输入6位数字密码';
        }else if (this.state.step == 2) {
            str1 = '再次输入新密码';
            str2 = '请输入6位数字密码';
        }
        return (
            <View style={[styles.middle]}>
                <TextView style={{fontSize:20, color:'#37424D', marginTop:Display.w1(88), fontWeight:'500'}}>{str1}</TextView>
                <TextView style={{fontSize:14, color:'#A0A0A0', marginTop:Display.w1(12)}}>{str2}</TextView>
                <View style={{height:Display.w1(24)}}/>
                <PasswordInput maxLength={6} onEnd={this.pswInputComplete} autoFocus={true}
                               ref={(ref) => {
                                   this.passwordInputRef = ref;
                               }}
                />
                {
                    this.state.step == 0 ?
                        <TouchableOpacity onPress={press.onPress(this.onMineResetPayPassword)} style={[styles.center, styles.middle]}>
                            <TextView style={{fontSize:12, color:'#A0A0A0', marginTop:Display.w1(20)}}>{"忘记密码"}</TextView>
                        </TouchableOpacity>
                        :null
                }
            </View>
        );
    }

	//无支付密码情况下设置支付密码
	renderSetPswView = () => {
        let str1 = '';
        let str2 = '';
        if (this.state.step == 0) {
            str1 = '设置新支付密码';
            str2 = '请输入6位数字密码';
        }else if (this.state.step == 1) {
            str1 = '再次输入新密码';
            str2 = '请输入6位数字密码';
        }
        return (
            <View style={[styles.middle]}>
                <TextView style={{fontSize:20, color:'#37424D', marginTop:Display.w1(88), fontWeight:'500'}}>{str1}</TextView>
                <TextView style={{fontSize:14, color:'#A0A0A0', marginTop:Display.w1(12)}}>{str2}</TextView>
                <View style={{height:Display.w1(24)}}/>
                <PasswordInput maxLength={6} onEnd={this.pswInputComplete} autoFocus={true}
                               ref={(ref) => {
                                   this.passwordInputRef = ref;
                               }}
                />
            </View>
        );
    }

    renderContentView = () => {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="支付设置"/>
                <View style={[styles.middle, {flex:1}]}>
                    {
                        this.isChangePsw ?
                            this.renderChangePswView()
                            :this.renderSetPswView()
                    }
                </View>
            </View>
        );
    }

    render() {
        return (
            <View style={[styles.container]}>
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        );
    }
}
export default PayPasswordSet;
