import React from 'react';
import {View, Image} from 'react-native';

import NavView from "../core/NavView";
import UserView from "../core/UserView";
import MultiView from "../component/multiview";
import styles from "../core/styles";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import Display from "../core/Display";
import ButtonSubmit from "../component/ButtonSubmit";
import api from "../core/api";
import util from "../core/util";
import press from "../core/press";
import * as WeChat from "react-native-wechat-lib";
import Client from "../client/Client";
import Toast from "react-native-root-toast";
import constant from "../core/constant";

class AuthcWechat extends NavView {

    constructor(props) {
        super(props);
        let isc = this.isCert();
        this.state = {
            status: isc ? 'loading': 'content',
            nickname:'',
            bindWechatData:null,
        }
    }

    componentDidMount() {
        let isc = this.isCert();
        if(isc){
            api.getPersonalBindWechat(this.getPersonalBindWechatSuccess, this.getPersonalBindWechatError);
        }
    }

    getPersonalBindWechatSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content", bindWechatData:data ? data : null});
    };

    getPersonalBindWechatError = (status, resultCode, message, data) => {
        this.setState({status:"content", bindWechatData:null});
    };

    wechatParams = (success, error) =>{
        if(!this.paramsPress){
            this.paramsPress = true;
            this.setState({status:"loading"});
            api.wechatParams('app', success, error);
        }
    }

    wechatParamsError = (status, resultCode, message, data) => {
        this.paramsPress = false;
        this.setState({status:"content"});
        Toast.show("微信请求失败!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    BinddingReload = (status, resultCode, message, data) => {
        Toast.show("微信绑定成功!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:"content"});
    }

    wechatBinddingSuccess = (status, resultCode, message, data) => {
        api.profile(this.BinddingReload, this.BinddingReload);
    }

    wechatBinddingError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:"content"});
    }

    wechatBindding = (status, resultCode, message, data) => {
        this.paramsPress = false;
        WeChat.registerApp(data.appId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        var scope = data.scope;
        var state = data.state;
        WeChat.isWXAppInstalled()
            .then((installed)=>{
                if(installed){
                    WeChat.sendAuthRequest(scope, state)
                        .then((res)=>{
                            api.personalProfileLoginBindingWechat(res.code, this.wechatBinddingSuccess, this.wechatBinddingError);
                        })
                        .catch( (err) => {
                            this.wechatParamsError(500, 'wechat.error', 'wechat.error', null);
                        });
                } else {
                    if(!Client.checkWechatInstalled) {
                        Toast.show("请先安装微信!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    }
                }
            })
            .catch( (uninstalled) => {
                if(!Client.checkWechatInstalled) {
                    Toast.show("请先安装微信!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            });
        this.setState({status:"content"});
    }

    UnBinddingReload = (status, resultCode, message, data) => {
        Toast.show("微信解绑成功!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:"content"});
    }

    wechatUnBinddingSuccess = (status, resultCode, message, data) => {
        api.profile(this.UnBinddingReload, this.UnBinddingReload);
    }

    wechatUnBinddingError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:"content"});
    }

    wechatUnBindding = (status, resultCode, message, data) => {
        this.paramsPress = false;
        WeChat.registerApp(data.appId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        var scope = data.scope;
        var state = data.state;
        WeChat.isWXAppInstalled()
            .then((installed)=>{
                if(installed){
                    WeChat.sendAuthRequest(scope, state)
                        .then((res)=>{
                            api.personalProfileLoginUnBindingWechat(res.code, this.wechatUnBinddingSuccess, this.wechatUnBinddingError);
                        })
                        .catch( (err) => {
                            this.wechatParamsError(500, 'wechat.error', 'wechat.error', null);
                        });
                } else {
                    if(!Client.checkWechatInstalled) {
                        Toast.show("请先安装微信!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    }
                }
            })
            .catch( (uninstalled) => {
                if(!Client.checkWechatInstalled) {
                    Toast.show("请先安装微信!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            });
        this.setState({status:"content"});
    }

    bangDing =()=>{
        if(this.isCert()){
            util.AlertDialog("提示","是否解除绑定",this.unBangDing);
        }else{
            util.AlertDialog("提示","确定绑定微信",this.comfirmBangDing);
        }
    }

    unBangDing = () =>{
        this.wechatParams(this.wechatUnBindding, this.wechatParamsError);
    }

    comfirmBangDing = () =>{
        this.wechatParams(this.wechatBindding, this.wechatParamsError);
    }

    isCert = () =>{
        return api.d.user && api.d.user.unionid ? api.d.user.unionid : null;
    }

    renderContentView = () => {

        let isc = this.isCert();

        var nickname = '';
        var ImageWechatHead = <Image source={require("../img/setting/icon_wechat_black_20px.png")} style ={{resizeMode: 'contain', width:Display.w1(16),height:Display.w1(16)}}/>;
        if (this.state.bindWechatData) {
            nickname = this.state.bindWechatData.nickname ? this.state.bindWechatData.nickname : '';
            if(nickname && nickname.length > 3){
                nickname = nickname.substr(0,3) + "***";
            }
            if (this.state.bindWechatData.headimgurl) {
                ImageWechatHead = <Image source={api.toSource(this.state.bindWechatData.headimgurl)} style ={{resizeMode: 'contain', width:Display.w1(20),height:Display.w1(20),borderRadius:4}}/>;
            }
        }

        return (
            <View style={[styles.container,{backgroundColor:"#FFFFFF"}]}>
                <TitleBar leftView={this.getBackView()} titleView="微信认证"/>
                <View style={{marginTop:Display.w1(17),marginLeft:Display.w1(15),marginRight:Display.w1(15)}}>
                    <Image source={require("../img/setting/picture_wechat.png")} style ={{resizeMode: 'contain', width:Display.w1(345),height:Display.w1(158)}}/>
                </View>
                <View style={[styles.centerView,{width:constant.WINDOW.width,marginTop:Display.w1(24)}]}>
                    <TextView style={[styles.fontBlue18]}>已认证微信</TextView>
                </View>
                <View style={[styles.middle,{marginTop:Display.w1(24)}]}>
                    {
                        this.state.bindWechatData ?
                            <View style={[styles.line,styles.middle]}>
                                {
                                    ImageWechatHead
                                }
                                <TextView style={[{marginLeft:Display.w1(8),color:"#37424d"}]}>{nickname}</TextView>
                            </View> : null
                    }
                    {
                        !this.state.bindWechatData && this.state.status == 'content' ?
                            <View style={[styles.line,styles.middle]}>
                                <TextView style={[{marginLeft:Display.w1(6),color:"#37424d"}]}>重新使用微信登录后可查看绑定账号</TextView>
                            </View>:null
                    }
                </View>

                <View style={[styles.paddingTop16,styles.paddingRight16,styles.paddingLeft16]}>
                    <ButtonSubmit onPress={press.onPress(this.bangDing)} label={isc ? "解除认证":"添加认证"} backgroundColor={isc?"#D8D8D8":global_mainColor.mainColor}/>
                </View>
            </View>
        )
    }
    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
    render() {
        return (
            <UserView view={this.renderView} />
        );
    }


}

export default AuthcWechat;


