/**
 *
 Sample React Native App
 *

 https://github.com/facebook/react-native
 *
 @flow
 */

import React,{ Component} from 'react';

import {
    AppRegistry,
    StyleSheet,
    Text,
    View,
    TouchableHighlight,
    Image,
    TouchableOpacity,
} from 'react-native';
import Toast from "react-native-root-toast";
import api from "./core/api"
import press from "./core/press";
import styles from "./core/styles";
import TextView from "./component/TextView";
import * as Display from "./core/Display";
import Divider from "./component/Divider";
import IndustryConstant from "./industry/IndustryConstant";

var WeChat=require('react-native-wechat-lib');
//import fs from 'react-native-fs';

class ShareAppDownPageToThirdApp extends Component
{
    constructor(props)
    {
        super(props);

        this.state = {
            webpageUrl:'',
        }

        this.shareType = "";
    }

    static defaultProps = {
        titleString:"",
        codeString:null,
        descriptionString:"",
        imgUrl:"",
        userId:null,
        onPress:null,
    };

    props : {
        codeString:PropTypes.string,
        titleString:PropTypes.string,
        descriptionString:PropTypes.string,
        imgUrl:PropTypes.string,
        userId:any,
        onPress:PropTypes.func,
    };

    getShareUrlInfoPYQ = () => {
        this.shareType = "PYQ";
        if (this.props.imgUrl.length === 0){
            Toast.show("没有可分享内容", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        api.wxmlShareCode(this.props.userId, 'user', null, null, this.UrlSuccess,this.UrlFail);
    }

    getShareUrlInfoFriend = () => {
        this.shareType = "Friend";
        if (this.props.imgUrl.length === 0){
            Toast.show("没有可分享内容", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        //微信小程序
        api.wxmlShareCode(this.props.userId, 'user', null, null, this.UrlSuccess,this.UrlFail);
    }

    UrlSuccess = (status, resultCode, message, data) =>{
        var url = "";
        if (this.shareType === "Friend"){
            url = data.webpageUrl + "&fromApp=true&wxAppId=" + IndustryConstant.wxAppId;
        }else if(this.shareType === "PYQ"){
            url = data.webpageUrl;
        }
        //url = url + "&fromApp=true";

        this.setState({
            webpageUrl:url
        });
        if (this.shareType === "Friend"){
            this.shareToFriend();
        }else if(this.shareType === "PYQ"){
            this.shareToPYQ();
        }
        this.shareType = "";
    }

    UrlFail = (status, resultCode, message, data) =>{
        this.shareType = "";
        Toast.show("分享失败,请稍后再试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    }

    shareToFriend = () => {
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled)=>{
                if(isInstalled){
                    WeChat.shareToSession({
                        type:"news",
                        title:this.props.titleString,
                        description:this.props.descriptionString,
                        webpageUrl:this.state.webpageUrl,
                        thumbImage:this.props.imgUrl,
                    })
                        .catch((error)=>{
                            console.log(error.message)
                        });
                }else{
                    Toast.show("没有安装微信，请您安装微信后重试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                }
            });
        this.Cencel();
    };

    shareToPYQ = () => {
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled)=>{
                if(isInstalled){
                    WeChat.shareToTimeline({
                        type:"news",
                        title:this.props.titleString,
                        description:this.props.descriptionString,
                        webpageUrl:this.state.webpageUrl,
                        thumbImage:this.props.imgUrl,
                    })
                    .catch((error)=>{
                        console.log(error.message)
                    });
                }else{
                    Toast.show("没有安装微信，请您安装微信后重试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                }
            });

        this.Cencel();
    }
    componentDidMount() {
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        //收到监听
    }

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer);
    }

    Cencel = () =>{
        if (this.props.onPress){
            this.timer && clearTimeout(this.timer);
            this.timer = setTimeout(() => {this.props.onPress();}, 1);
        }
    }

    wechatParamsError = (status, resultCode, message, data) => {
        Toast.show("获取微信分享信息失败，请稍后再试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    };

    render()
    {
        return(
            <TouchableOpacity activeOpacity={1} style={[styles.container]}>
                <View style={[styles.middle,styles.center,{height:30, backgroundColor:'#eff0f4'}]}>
                    <TextView style={[styles.fontBlue14]}>分享</TextView>
                </View>
                <View style={[styles.line,styles.middle,styles.center,{height:100,backgroundColor:'#eff0f4'}]}>
                    <TouchableOpacity activeOpacity={0.2} onPress={this.getShareUrlInfoFriend} style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]}>
                            <Image style={{width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/wfriend.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>微信</TextView>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.2} onPress={this.getShareUrlInfoPYQ} style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]}>
                            <Image style={{width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/pengyouquan.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>朋友圈</TextView>
                        </View>
                    </TouchableOpacity>
                </View>
                <Divider/>
                <TouchableOpacity onPress={this.Cencel}>
                    <View style={[styles.middle,styles.center,{height:50}]}>
                        <TextView style={[styles.fontNomal16]}>取消</TextView>
                    </View>
                </TouchableOpacity>
            </TouchableOpacity>
        );
    }
}

AppRegistry.registerComponent('ShareContentToThirdApp', () => ShareContentToThirdApp);

export default ShareAppDownPageToThirdApp;
