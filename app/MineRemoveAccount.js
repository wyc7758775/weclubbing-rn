import NavView from "./core/NavView";
import {
    View,
    Image,
    ImageBackground,
    TouchableOpacity,
    DeviceEventEmitter,
    Platform,
    NativeModules
} from 'react-native';
import React from 'react';
import MultiView from "./component/multiview";
import styles from "./core/styles";
import TitleBar from "./component/TitleBar";
import TextView from "./component/TextView";
import Display from "./core/Display";
import ButtonSubmit from "./component/ButtonSubmit";
import press from "./core/press";
import api from "./core/api";
import constant from "./core/constant";
import ActionCounter from "./component/ActionCounter";
import Toast from "react-native-root-toast";
import util from "./core/util";
import TextInput from "./component/textinput";
import * as WeChat from "react-native-wechat-lib";
import Client from "./client/Client";
import IndustryConstant from "./industry/IndustryConstant";
//import AnalyticsUtil from "./AnalyticsUtil";
import * as OpenNativeModule from "./OpenNativeModule";

const MessageModules = NativeModules.CalendarManager;
class MineRemoveAccount extends NavView {

    constructor(props) {
        super(props);
        let user = api.d.user;

        this.state={
            status:"content",
            step:0,
            captcha:"",
            phone:user ? user.phone:'',
            unionid:user ? user.unionid:'',
            type:null,
            nickname:'',
        }
    }

    personalSubscriberSuccess = (status, resultCode, message, data) => {
        if(data){
            var nickname = data.nickname;
            if(nickname && nickname.length > 3){
                nickname = nickname.substr(0,3) + "***";
            }
            this.setState({step:1, status:"content", type:"wechat",nickname:nickname});
        } else {
            this.personalSubscriberError(status, resultCode, message, data);
        }
    };

    personalSubscriberError = (status, resultCode, message, data) => {
        this.setState({step:1, status:"content", type:"wechat",nickname:"***"});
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
        this.setState({status:"loading"});
        this.counter.reset(60);
        api.personalProfileDeleteApplyPhoneCaptcha(this.getCaptchaSuccess, this.getCaptchaError);
    };

    zhuXiao = ()=>{
        this.setState({status:"loading"});
        api.personalProfileDeleteApply(this.zhuXiaoSuccess, this.zhuXiaoError);
    }

    zhuXiaoSuccess = (status, resultCode, message, data) => {
        if(resultCode == "personal.profile.delete.apply.phone"){
            this.setState({step:1, status:"content", type:"phone"});
        } else if(resultCode == "personal.profile.delete.apply.wechat"){
            api.personalSubscriber(this.state.unionid, this.personalSubscriberSuccess, this.personalSubscriberError);
        } else {
            this.comfirm();
        }
    }

    zhuXiaoError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:"content"});
    }

    applyPhone = () => {
        if(this.state.captcha == ''){
            Toast.show("请输入验证码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        util.AlertDialog("提示","是否确定注销账号，注销不可逆，请谨慎操作",this.applyPhoneSubmit);
    }

    applyPhoneSubmit = () =>{
        api.personalProfileDeleteApplyPhone(this.state.captcha, this.applyPhoneSubmitSuccess, this.applyPhoneSubmitError);
    }

    applyPhoneSubmitSuccess = (status, resultCode, message, data) => {
        this.comfirm();
    }

    applyPhoneSubmitError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:"content"});
    }

    applyWechat = () => {
        util.AlertDialog("提示","是否确定注销账号，注销不可逆，请谨慎操作", this.applyWechatSubmit);
    }

    wechatParams = (success, error) =>{
        if(!this.paramsPress){
            this.paramsPress = true;
            this.setState({status:"loading"});
            api.wechatParams("app", success, error);
        }
    }

    wechatParamsError = (status, resultCode, message, data) => {
        this.paramsPress = false;
        this.setState({status:"content"});
        Toast.show("微信请求失败!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    applyWechatSubmit = () =>{
        this.wechatParams(this.applyWechatCheck, this.wechatParamsError);
    }

    applyWechatCheck = (status, resultCode, message, data) => {
        this.paramsPress = false;
        WeChat.registerApp(data.appId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        var scope = data.scope;
        var state = data.state;
        WeChat.isWXAppInstalled()
            .then((installed)=>{
                if(installed){
                    WeChat.sendAuthRequest(scope, state)
                        .then((res)=>{
                            api.personalProfileDeleteApplyWechat(res.code, this.applyWechatSuccess, this.applyWechatError);
                        })
                        .catch( (err) => {
                            this.wechatParamsError(500, 'wechat.error', 'wechat.error', null);
                        });
                } else {
                    if(!Client.checkWechatInstalled) {
                        Toast.show("请先安装微信!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    }
                    this.paramsPress = false;
                    this.setState({status:"content"});
                }
            })
            .catch( (uninstalled) => {
                if(!Client.checkWechatInstalled) {
                    Toast.show("请先安装微信!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
                this.paramsPress = false;
                this.setState({status:"content"});
            });
    }

    applyWechatSuccess = (status, resultCode, message, data) => {
        this.paramsPress = false;
        this.comfirm();
    }

    applyWechatError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:"content"});
    }

    comfirm = () => {
        api.personalProfileDelete(this.comfirmSuccess, this.comfirmError);
    }

    comfirmSuccess = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        // api.logout(this.exitView);
        // 必须先退出环信登陆，再清空数据
        if (api.d.user && api.d.user.id) {
            // 强制退出环信IM
            api.HuanXinImUserDisconnect(api.d.user.id,
                (status, resultCode, message, data)=>{
                    if (Platform.OS === 'ios') {
                        // 本地也要退出
                        MessageModules.LoggedOutCallback((error, events) => {})
                    }else{
                        OpenNativeModule.imLogOut();
                    }
            });
        }
        this.setState({status:"content"});
        api.logout(this.logoutFunc);
    }

    logoutFunc = (error) => {
        if(error){
            this.setState({ status:"content"});
            Toast.show("退出登录失败！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        } else {
            //AnalyticsUtil.onEvent('pop');
            api.d.userTagListAll = null;
            DeviceEventEmitter.emit('Logout', null);
            this.exitView();
            DeviceEventEmitter.emit('NavView', {func: 'navigate', name: "Login", options: null});
        }
    };

    comfirmError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:"content"});
    }

    renderContentView = () => {

        var step = this.state.step;

        return(
            <View style={[styles.container,{backgroundColor:"#FFFFFF"}]}>
                <TitleBar leftView={this.getBackView()} titleView="账户注销"/>
                {
                    step == 0 ?
                        <View style={{flex:1}}>
                            <View style={[styles.padding16,{backgroundColor:"#ffffff"}]}>
                                <View>
                                    <Image style={[{width:Display.w1(343),height:Display.w1(158)}]} source = {require("./img/mine/picture_warn.png")} ></Image>
                                    <View style={[styles.absolute,styles.centerView,{width:Display.w1(343),bottom:Display.w1(18)}]}>
                                        <TextView style={{fontSize:12,color:"#ffffff"}}>注销不可逆，请谨慎操作</TextView>
                                    </View>
                                </View>
                            </View>
                            <View style={[styles.line,styles.marginTop8,styles.centerView,{width:'100%'}]}>
                                <TextView style={{color:'#525558',fontSize:18}}>注销规则</TextView>
                            </View>
                            <View
                                style={[styles.padding16,{
                                paddingLeft:Display.w1(48),
                                paddingRight:Display.w1(48),
                                backgroundColor:"#ffffff"
                            }]}>
                                <TextView style={{marginTop:Display.w1(8),color:'#525558',fontSize:12}}>1.注销后您将无法登陆、使用本账号。</TextView>
                                <TextView style={{marginTop:Display.w1(8),color:'#525558',fontSize:12}}>2.注销后该账号的个人资料何历史信息（
                                    包括但不限于用户名、头像、需求、订单记录、绑定信息等）都将无法找回。</TextView>
                                <TextView style={{marginTop:Display.w1(8),color:'#525558',fontSize:12}}>3.注销后您该账号已绑定的手机号、微信、
                                    微博等账号关联将无法登陆至{IndustryConstant.APP_NAME_STRING}平台，所有关联信息将被清除。</TextView>
                            </View>
                            <View style={{flex:1}}></View>
                            <View style={[styles.paddingRight16,styles.paddingLeft16]}>
                                <ButtonSubmit onPress={press.onPress(this.zhuXiao)} label={"申请注销"}/>
                            </View>
                            <View style={[styles.line,styles.middle,styles.center,{marginBottom:Display.w1(55)}]}>
                                <TextView style={{color:'#525558',fontSize:12}}>注销不可逆，请谨慎操作</TextView>
                            </View>
                        </View>
                        :
                        <View>
                            {
                                this.state.type == "phone" ?
                                    <View>
                                        <View style={[styles.padding30,{backgroundColor:"#ffffff"}]}>
                                            <ImageBackground source={require("./img/mine/login/register_editBg.png")} style ={[styles.center,{marginTop:10, width:constant.WINDOW.width*0.8,height:constant.WINDOW.width*0.8*136/1019}]}>
                                                <View style={[styles.line, styles.middle]}>
                                                    <TextView style={[{marginLeft:10,alignSelf:'center',fontSize:16,color:'#bfbfbf'}]}>注销的账户</TextView>
                                                    <Image source={require("./img/mine/login/register_edit2.png")} style ={[{marginLeft:10, width:1,height:25}]}/>
                                                    <TextView style={[styles.nomalLFontColor,styles.fontSize16,styles.padding8]}>{this.state.phone}</TextView>
                                                </View>
                                            </ImageBackground>
                                            <ImageBackground source={require("./img/mine/login/register_editBg.png")} style ={[styles.center,{marginTop:10, width:constant.WINDOW.width*0.8,height:constant.WINDOW.width*0.8*136/1019}]}>
                                                <View style={[styles.line, styles.middle]}>
                                                    <TextInput onChangeText={(content) => { this.setState({captcha: content}) }}
                                                               placeholder="  请输入验证码"
                                                               underlineColor='transparent'
                                                               placeholderTextColor={"#bfbfbf"}
                                                               style={[styles.edit]}
                                                               maxLength={6}
                                                               keyboardType="numeric"
                                                               value={this.state.captcha}/>
                                                    <ActionCounter ref={(counter)=>{this.counter=counter}} counterKey="register" >
                                                        <TouchableOpacity style={{marginRight:10,}} onPress={press.onPress(this.getCaptcha)}>
                                                            <TextView style={[{alignSelf:'center',fontSize:16,color:global_mainColor.mainColor}]}>获取验证码</TextView>
                                                        </TouchableOpacity>
                                                    </ActionCounter>
                                                </View>
                                            </ImageBackground>
                                        </View>
                                        <View style={[styles.paddingTop16,styles.paddingRight16,styles.paddingLeft16]}>
                                            <ButtonSubmit onPress={press.onPress(this.applyPhone)} label={"提交并注销"} backgroundColor={this.state.captcha.length == 6 ? global_mainColor.mainColor : "#D8D8D8" }/>
                                        </View>
                                    </View>
                                    :
                                    null
                            }
                            {
                                this.state.type == "wechat" ?
                                    <View>
                                        <View style={[styles.padding30,{backgroundColor:"#ffffff"}]}>
                                            <View style={[styles.line,styles.middle,styles.center,styles.paddingTop16,styles.paddingBottom8]}>
                                                <Image style={[{width:Display.w(300),height:Display.w(300)}]} source = {require("./img/wechatGrap.png")} ></Image>
                                            </View>
                                            <View style={[styles.line,styles.padding8,styles.middle,styles.center]}>
                                                <TextView style={[styles.nomalDFontColor,styles.fontSize18]}>{this.state.nickname}</TextView>
                                            </View>
                                        </View>
                                        <View style={[styles.paddingTop16,styles.paddingRight16,styles.paddingLeft16]}>
                                            <ButtonSubmit onPress={press.onPress(this.applyWechat)} label={"提交并注销"} backgroundColor={"#D8D8D8"}/>
                                        </View>
                                    </View>
                                    :
                                    null
                            }
                        </View>
                }
            </View>
        )
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }

}

export default MineRemoveAccount;
