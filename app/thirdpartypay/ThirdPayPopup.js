/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View, Dimensions, TouchableOpacity, Easing, Animated, BackHandler, Platform,
    DeviceEventEmitter, Clipboard, Image
} from "react-native";

import styles from "../core/styles";
import api from "../core/api";
import Divider from "../component/Divider";
import TextView from "../component/TextView";
import press from '../core/press';
import Display from '../core/Display';
import Toast from "react-native-root-toast";
import ActionX from "../component/ActionX";
import PopupWindow from "../component/PopupWindow";
import constant from "../core/constant";
import TextInput from "../component/textinput";
import util from "../core/util";
import BankCardSourceConfig from "../wallet/BankCardSourceConfig";

const {width, height} = Dimensions.get('window');
const durTime = 200;

/**
 * 银行卡支付输入验证码弹窗
 */
class ThirdPayPopup extends Component<{}> {

    constructor(props) {
        super(props);

        this.bHide = true;
        this.refresh = false;
        this.payNum = '';
        this.state = {
            bottom:new Animated.Value(0),
            opacity: new Animated.Value(0),
            bShowAnimated:false,
            bHide:true,
            payCode:'',
            errorMessage:'',
        };
    }

    static defaultProps = {
        params:null,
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
        submitBankSuccess:null,
        totalPrice:'',
        selectPay:null,
    };

    props : {
        params:any,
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
        submitBankSuccess:PropTypes.func,
        totalPrice:PropTypes.string,
        selectPay:any,
    };

    show = () => {
        this.bHide = false;
        this.setState({bHide:false});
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
            if (this.PasswordInput){
                this.PasswordInput.textInputFocus();
            }
        });
    }

    hide = () => {
        this.bHide = true;
        this.setState({bHide:true});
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

    setParams = (params)=>{
        this.params = params;
    }

    touchOnPress = (payNumStr) =>{
        if(this.bHide){
            this.bHide = false;
            if (payNumStr != undefined && payNumStr != null){
                this.payNum = payNumStr;
            }
            this._refresh();
        }else{
            this.hide();
        }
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
        if (this.bHide){
            return false;
        }
        this.hide();
        return true;
    };

    //提交验证
    checkPin=()=>{

        if(!this.state.payCode){
            Toast.show("请填写短信验证码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        var reg = /^\d{6}$/;
        if(!reg.test(this.state.payCode)){
            Toast.show("请正确填写短信验证码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        //提交支付
        if(!this.params){
            Toast.show("支付参数错误！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        var params  = this.params;
        params.smsCode = this.state.payCode;
        this.hide();
        if (this.props.onPressSetState){
            this.props.onPressSetState("loading");
        }
        api.join_pay_unipay_bank_sign_pay(params,this.checkPinSuccess, this.checkPinError);

    }

    checkPinSuccess = (status, resultCode, message, data) =>{
        //回调轮询
        if(data && data.params && data.params.ra_Status && data.params.ra_Status == 100){
            if(this.props.submitBankSuccess){
                this.props.submitBankSuccess();
            }else{
                if (this.props.onPressSetState){
                    this.props.onPressSetState("content");
                }
                Toast.show("回调函数为空", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        }else{
            if (this.props.onPressSetState){
                this.props.onPressSetState("content");
            }
            Toast.show("提交失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            if(data && data.params && data.params.rb_Msg){
                this.setState({payCode:'',errorMessage:data.params.rb_Msg});
                this.show();
            }
        }

    }
    checkPinError = (status, resultCode, message, data) =>{
        if (this.props.onPressSetState){
            this.props.onPressSetState("content");
        }
        Toast.show("提交失败,"+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({payCode:'',errorMessage:message});
        this.show();

    }

    //新增黏贴验证码操作
    getText = async()=> {
        var str = await Clipboard.getString();
        if(str){
            var reg = /^\d{6}$/;
            if(reg.test(str)){
                this.setState({payCode:str});
            }else{
                Toast.show("您复制的内容不符合6位数字验证码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        }else{
            Toast.show("您还未复制验证码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }


    render() {
        if (this.props.payNum.length > 0){
            this.payNum = this.props.payNum;
        }


        var cardItem = this.props.selectPay;
        var name ='';
        var source =''
        if(cardItem && cardItem.bankCard && cardItem.bank){
            name = cardItem.bankCard;
            if(name && name.length > 4){
                name ="(" + name.substring(name.length-4)+")";
            }
            source = require('../img/mine/wallet/bankCard/icon/default.png');
            if (cardItem.bank) {
                name = cardItem.bank + name;
                source = BankCardSourceConfig.getBankIcon(cardItem.bank);
            }
        }

        return (
            <View>
                {
                    !this.state.bHide ?
                        <PopupWindow visible={!this.state.bHide} mOpacity={1}
                                     backgroundColor="#40404030">
                            <Animated.View style={[{bottom:this.state.bottom.interpolate({
                                    inputRange:[0,1],
                                    outputRange:[-this.props.bottomHeight-200,0]
                                }),opacity:this.state.opacity}]}>
                                <View style={[styles.container, styles.middle, {width:constant.WINDOW.width,backgroundColor:'#8F8F8F60', height:height+200}]}>
                                    <View style={{width:Display.w1(288), height:Display.w1(288), marginTop:'20%', backgroundColor:"#ffffff", borderRadius:6}}>
                                        <View style={[styles.line, styles.middle, {height:Display.w1(47)}]}>
                                            <TouchableOpacity style={[styles.centerView, {height:Display.w1(47), width:Display.w1(42)}]} onPress={press.onPress(this.hide)}>
                                                <ActionX stroke={'#a0a0a0'} strokeWidth={1} width={Display.w1(12)} height={Display.w1(12)} onPress={this.hide}/>
                                            </TouchableOpacity>
                                            <View style={styles.flex}/>
                                            <TextView style={[styles.fontSize16, styles.marginLeft6]}>输入支付短信验证码</TextView>
                                            <View style={styles.flex}/>
                                            <View style={{height:Display.w1(47), width:Display.w1(42)}}/>
                                        </View>
                                        <Divider height={0.5} backgroundColor={"#eee"}/>
                                        <View style={[styles.middle, styles.center, {height:Display.w1(136)}]}>
                                            {
                                                this.props.totalPrice?
                                                    <View style={[styles.centerView]}>
                                                        <TextView style={[styles.fontNomal14]}>支付金额</TextView>
                                                        <View style={[styles.line, styles.middle]}>
                                                            <View>
                                                                <View style={{flex:1}}></View>
                                                                <TextView style={[styles.fontDeepMid18,{marginBottom:Display.w1(4)}]}>¥</TextView>
                                                            </View>
                                                            <TextView style={[styles.fontDeepMid26,{marginLeft:Display.w1(4)}]}>{util.fen2yuan(this.props.totalPrice)}</TextView>
                                                        </View>
                                                    </View>
                                                    :null
                                            }

                                            <View style={[{width:Display.w1(258),marginLeft:Display.w1(15),marginRight:Display.w1(15),marginTop:Display.w1(24)}]}>
                                                <Divider backgroundColor={"#f4f4f4"}/>
                                            </View>

                                            {
                                                cardItem && cardItem.bankCard && cardItem.bank ?
                                                    <View style={[styles.line,styles.middle,{marginLeft:Display.w1(15),marginRight:Display.w1(15),marginTop:Display.w1(10)}]}>
                                                        <TextView style={[styles.fontNomal14]}>支付卡号</TextView>
                                                        <View style={{flex:1}}></View>
                                                        <Image source={source} style={{width:Display.w1(18),height:Display.w1(18)}}></Image>
                                                        <TextView style={[styles.fontNomal14,{marginLeft:Display.w1(4)}]}>{name}</TextView>
                                                    </View>:null
                                            }
                                            <View style={[styles.line,{marginLeft:Display.w1(15),marginTop:Display.w1(10)}]}>
                                                <TextView style={[styles.fontNomal10]}>支付短信验证码已发送</TextView>
                                                <View style={{flex:1}}></View>
                                            </View>
                                        </View>
                                        <View style={[styles.line,styles.middle,{width:Display.w1(258),paddingLeft:Display.w1(15),marginRight:Display.w1(15)}]}>
                                            <View style={{flex: 1,borderWidth:1,borderRadius:3,borderColor:"#f4f4f4"}}>
                                                <TextInput onChangeText={(content) => {
                                                    var re = /^[0-9]*$/;
                                                    if(re.test(content)){
                                                        this.setState({payCode: content});
                                                    }
                                                }}
                                                           keyboardType="numeric"
                                                           placeholder="短信验证码" underlineColor='#32323200'
                                                           placeholderTextColor={"#a0a0a0"}
                                                           maxLength={6}
                                                           autoFocus={true}
                                                           style={[{ flex: 1,
                                                               height: 40,
                                                               fontSize: 16,
                                                               padding:6,
                                                               color:'#a0a0a0',}]}
                                                           value={this.state.payCode}/>
                                            </View>

                                            <TouchableOpacity onPress={()=>{
                                                this.getText();
                                            }} style={[styles.centerView]}>
                                                <TextView style={[styles.fontBlue14,styles.padding8]}>粘贴验证码</TextView>
                                            </TouchableOpacity>
                                        </View>
                                        {
                                            this.state.errorMessage?
                                                <View style={[styles.line,{marginLeft:Display.w1(15),marginTop:Display.w1(3)}]}>
                                                    <TextView style={[styles.fontRed10]}>{this.state.errorMessage}</TextView>
                                                </View>:null
                                        }
                                        <View style={{flex:1}}></View>

                                        <TouchableOpacity onPress={this.checkPin} style={[styles.centerView,{marginTop:Display.w1(10),marginLeft:Display.w1(15),backgroundColor:global_mainColor.mainColor,borderRadius:4,width:Display.w1(258),height:Display.w1(36)}]}>
                                            <TextView style={[styles.fontWhite16]}>提交支付</TextView>
                                        </TouchableOpacity>

                                    </View>
                                </View>
                            </Animated.View>
                        </PopupWindow>:null
                }
            </View>


        );
    }
}
export default ThirdPayPopup;
