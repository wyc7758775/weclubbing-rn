/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View, Dimensions, TouchableOpacity, Easing, Animated, BackHandler, Platform, Image,
    DeviceEventEmitter
} from "react-native";

import PasswordInput from "./PasswordInput";
import styles from "../core/styles";
import api from "../core/api";
import Divider from "./Divider";
import TextView from "./TextView";
import util from "../core/util";
import press from '../core/press';
import Display from '../core/Display';
import Toast from "react-native-root-toast";
import ActionX from "./ActionX";
import IndustryConstant from "../industry/IndustryConstant";

const {width, height} = Dimensions.get('window');
const durTime = 200;

class PayPasswordPopup extends Component<{}> {

    constructor(props) {
        super(props);

        this.bHide = true;
        this.refresh = false;
        this.payNum = '';
        this.state = {
            bottom:new Animated.Value(0),
            opacity: new Animated.Value(0),
            bShowAnimated:false,
        };
    }

    static defaultProps = {
        children:null,
        visible:false,
        onPressSetState:null,
        onPressRequest:null,
        onPressPswErr:null,
        onPressCheckPinSuccess:null,
        backgroundColor:'#00000066',
        mOpacity:0.1,
        bottomHeight:height,
        payType:'',
        payNum:'',
        tips:'',
        onPressRechargeSuccess:null,
        middleView:null, //中间部分自定义view
        scenesRouteName:'',
        cancelInputFunc:null,
    };

    props : {
        children:any,
        visible:PropTypes.bool,
        onClose:PropTypes.func,
        onPressSetState:PropTypes.func,
        onPressRequest:PropTypes.func,
        onPressPswErr:PropTypes.func,
        onPressCheckPinSuccess:PropTypes.func,
        backgroundColor:any,
        mOpacity:PropTypes.number,
        bottomHeight:PropTypes.number,
        payType:PropTypes.string,
        payNum:PropTypes.string,
        tips:PropTypes.string,
        onPressRechargeSuccess:PropTypes.func,
        middleView:any,
        scenesRouteName:PropTypes.string,
        cancelInputFunc:PropTypes.func,
    };

    showPswErr = () => {
        Animated.parallel([
            Animated.timing(
                this.state.opacity,
                {
                    easing: Easing.linear,
                    duration: durTime,
                    toValue: 1,
                }
            ),
        ]).start(()=>{
            if (this.refs.PasswordInput){
                this.refs.PasswordInput.textInputFocus();
            }
        });
    }

    show = () => {
        this.bHide = false;
        Animated.parallel([
            Animated.timing(
                this.state.opacity,
                {
                    easing: Easing.linear,
                    duration: durTime,
                    toValue: 1,
                }
            ),
            Animated.timing(
                this.state.bottom,
                {
                    easing: Easing.linear,
                    duration: durTime,
                    toValue: 1,
                }
            )
        ]).start(()=>{
            if (this.refs.PasswordInput){
                this.refs.PasswordInput.textInputFocus();
            }
        });
    }

    hide = () => {
        this.bHide = true;
        if (this.refs.PasswordInput){
            this.refs.PasswordInput.clearText();
        }
        Animated.parallel([
            Animated.timing(
                this.state.opacity,
                {
                    easing: Easing.linear,
                    duration: durTime,
                    toValue: 0,
                }
            ),
            Animated.timing(
                this.state.bottom,
                {
                    easing: Easing.linear,
                    duration: durTime,
                    toValue: 0,
                }
            ),
        ]).start(()=>{
            if (this.refs.PasswordInput){
                this._refresh();
            }
        });
    }

    touchOnPress = (payNumStr) =>{
        if(this.bHide){
            this.bHide = false;
            if (payNumStr != undefined && payNumStr != null){
                this.payNum = payNumStr;
            }
            this._refresh();
        }else{
            this.cancelInput();
        }
    }

    cancelInput = () => {
        this.props.cancelInputFunc && this.props.cancelInputFunc();
        this.hide();
    }

    _refresh = () =>{
        this.refresh = true;
        this.setState({bShowAnimated:!this.state.bShowAnimated});
    }

    componentDidUpdate(){
        if (this.bHide == false && this.refresh == true){
            this.show();
            this.refresh = false;
        }
    }

    componentDidMount() {
        BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);
    }
    componentWillUnmount(){
        BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
    }

    onBackAndroid = () => {
        var scenes = api.d.scenes;
        if(scenes && scenes.length>0){
            if(scenes[scenes.length-1].route.routeName == this.props.scenesRouteName){
                if (this.bHide){
                    return false;
                }
                this.cancelInput();
                return true;
            }else{
                return false;
            }
        }

    };

    CheckBeforeTrading(moneyFen){
        this.payNum = util.fen2yuan(moneyFen).toString();
        api.personalWalletCheckBeforeTrading(moneyFen, this.passwordGetReadySuccess, this.passwordGetReadyError);
    }

    passwordGetReadySuccess=(status, resultCode, message, data)=>{
        if (resultCode == "personal.wallet.checkBeforeTrading.success"){
            this.touchOnPress();
        }
        if (this.props.onPressSetState){
            this.props.onPressSetState("content");
        }
    }

    passwordGetReadyError=(status, resultCode, message, data)=>{
        if (this.props.onPressSetState){
            this.props.onPressSetState("content");
        }
        if(resultCode == "no_certified_error"){
            //用户未通过认证，跳转身份验证界面
        }
        // else if(resultCode == "no_enouth_balance_error"){
        //     //用户余额不足，跳转充值界面
        //     DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:'MineRecharge', options:{onPressRechargeSuccess:this.props.onPressRechargeSuccess}});
        // }
        else if(resultCode == "check_pin_error"){
            //用户未支付设置，跳转设置界面
            DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:'PayPasswordSet', options: {onPress:this.touchOnPress}});
        }
    }

    InputPassWordOnly = (moneyFen) =>{
        if (this.props.onPressSetState){
            this.props.onPressSetState("loading");
        }
        if (moneyFen !== undefined && typeof moneyFen === "number") {
            this.payNum = util.fen2yuan(moneyFen).toString();
        }
        api.personalHavePin(this.checkPinExistSuccess, this.checkPinExistError);
    }

    checkPinExistSuccess=(status, resultCode, message, data)=>{
        if (this.props.onPressSetState){
            this.props.onPressSetState("content");
        }
        if (data == false){
            //无密码
            DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:'PayPasswordSet', options: {onPress:this.touchOnPress}});
        }else{
            //有密码
            this.touchOnPress();
        }
    }
    checkPinExistError=(status, resultCode, message, data)=>{
        if (this.props.onPressSetState){
            this.props.onPressSetState("content");
        }
        Toast.show("加载失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }


    checkPin=(pinText)=>{
        if (this.props.onPressSetState){
            this.props.onPressSetState("loading");
        }
        api.personalCheckPin(pinText, this.checkPinSuccess, this.checkPinError);
        this.hide();
    }

    checkPinSuccess = (status, resultCode, pin, message, data) =>{
        if (this.props.onPressSetState){
            this.props.onPressSetState("content");
        }
        if (data){
            if (this.props.onPressCheckPinSuccess){
                this.props.onPressCheckPinSuccess(pin);
            }
            if (this.props.onPressRequest){
                this.props.onPressRequest(pin);
            }
        }else{
            if (this.props.onPressPswErr){
                this.props.onPressPswErr();
                Toast.show("密码错误", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        }
    }
    checkPinError = (status, resultCode, message, data) =>{
        if (this.props.onPressSetState){
            this.props.onPressSetState("content");
        }
        if (resultCode == 'check_pin_error'){
            if (this.props.onPressPswErr){
                this.props.onPressPswErr();
                Toast.show("密码错误", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        }else{
            Toast.show("提交失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    btnForgetPsw = () => {
        DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:'MineResetPayPassword'});
    }

    render() {
        if (this.bHide){
            return null;
        }
        this.bHide = false;

        if (this.props.payNum.length > 0){
            this.payNum = this.props.payNum;
        }
        return (
            <Animated.View style={[{bottom:this.state.bottom.interpolate({
                    inputRange:[0,1],
                    outputRange:[-this.props.bottomHeight-200,0]
                }),opacity:this.state.opacity}]}>
                <View style={[styles.container, styles.middle, {backgroundColor:'#8F8F8F60', height:height+200}]}>
                    <View style={{width:Display.w1(316), minHeight:Display.w1(249), marginTop:'20%', paddingVertical:Display.w1(20), backgroundColor:"#ffffff", borderRadius:12}}>
                        <View style={[styles.line, styles.centerView]}>
                            <TouchableOpacity style={[styles.absolute, styles.center, {left:0, top:0, paddingHorizontal:Display.w1(16), height:'100%'}]} onPress={press.onPress(this.cancelInput)}>
                                <Image style={{height:Display.w1(16), width:Display.w1(16)}} source={require('../img/icon/icon_close.png')}/>
                            </TouchableOpacity>
                            <TextView style={{fontSize:16, color:'#37424D'}}>输入支付密码</TextView>
                        </View>

                        <View style={[styles.centerView, styles.flex]}>
                            {
                                this.props.middleView ?
                                    this.props.middleView
                                    :
                                    <View style={[styles.centerView, styles.flex, {paddingHorizontal:Display.w1(16)}]}>
                                        {
                                            this.props.tips.length > 0?
                                                <TextView style={[styles.fontSize20, styles.marginLeft6, {color:'#fb5c56'}]}>{this.props.tips}</TextView>
                                                :
                                                <TextView style={[styles.fontSize16]}>{this.props.payType}</TextView>
                                        }
                                        {
                                            this.payNum.length > 0 ?
                                                <View style={[styles.line, styles.middle]}>
                                                    <TextView style={[styles.fontSize20, {color:'#37424D', fontWeight:'bold'}]}>¥</TextView>
                                                    <TextView style={[styles.fontSize30, {color:'#37424D', fontWeight:'bold'}]}>{this.payNum}</TextView>
                                                </View>
                                                :
                                                null
                                        }
                                    </View>
                            }
                        </View>
                        <View style={[styles.middle, styles.center, {width:'100%'}]}>
                            <PasswordInput ref='PasswordInput' maxLength={6} onEnd={this.checkPin}></PasswordInput>
                        </View>
                        <TouchableOpacity style={[styles.middle, styles.center, {width:'100%', marginTop:Display.w1(20)}]} onPress={this.btnForgetPsw}>
                            <TextView style={{fontSize:12, color:'#A0A0A0'}}>忘记密码</TextView>
                        </TouchableOpacity>
                    </View>
                </View>
            </Animated.View>
        );
    }
}
export default PayPasswordPopup;
