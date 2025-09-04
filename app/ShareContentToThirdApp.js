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
    NativeModules,
    TouchableOpacity,
} from 'react-native';
import Toast from "react-native-root-toast";
import api from "./core/api"
import press from "./core/press";
import styles from "./core/styles";
import TextView from "./component/TextView";
import * as util from "./core/util";
import * as Display from "./core/Display";
import IndustryConstant from "./industry/IndustryConstant";

var WeChat=require('react-native-wechat-lib');
//import fs from 'react-native-fs';

class ShareContentToThirdApp extends Component
{
    constructor(props)
    {
        super(props);
        this.state = {
            title:"",
            description:"",
            thumbImage:"",
            webpageUrl:"",
            imageUrl:"",
            isImage:false,
        }
        this.shareType = "";
    }

    static defaultProps = {
        type:null,
        id:null,
        userId:null,
        titleString:"",
        codeString:null,
        descriptionString:"",
        imgUrl:"",
        onPress:null,
    };

    props : {
        type:PropTypes.string,
        id:PropTypes.number,
        userId:PropTypes.number,
        codeString:PropTypes.string,
        titleString:PropTypes.string,
        descriptionString:PropTypes.string,
        imgUrl:PropTypes.string,
        onPress:PropTypes.func,
    };

    shareToFriend = () => {
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled)=>{
                if(isInstalled){
                    let weixinMiniProgramShareInfo={
                        type: 'miniProgram',
                        title: this.state.title,
                        thumbImage: this.state.thumbImage,
                        description: this.state.description,
                        webpageUrl: this.state.webpageUrl,
                        userName:this.state.wxMinId,
                        path:this.state.webpageUrl,
						miniprogramType:__DEV__ ? 2 : 0
                    }

                    let webPage = {
                        type:"news",
                        title:this.state.title,
                        description:this.state.description,
                        webpageUrl:this.state.webpageUrl,
                        thumbImage:this.state.thumbImage,
                    };

                    if(this.state.isImage ){
                        WeChat.shareToSession({
                            type:"imageUrl",
                            title:this.state.title,
                            description:this.state.description,
                            imageUrl:this.state.imageUrl,
                        })
                            .catch((error)=>{
                                console.log(error.message)
                            });
                    }else{
                        WeChat.shareToSession(weixinMiniProgramShareInfo)
                            .catch((error)=>{
                                console.log(error.message)
                            });
                    }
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
                    if(this.state.isImage ) {
                        WeChat.shareToTimeline({
                            type:"imageUrl",
                            title:this.state.title,
                            description:this.state.description,
                            imageUrl:this.state.imageUrl,
                        })
                            .catch((error)=>{
                                console.log("ssssss:"+error.message)
                            });
                    }else{
                        WeChat.shareToTimeline({
                            type:"news",
                            title:this.state.title,
                            description:this.state.description,
                            webpageUrl:this.state.webpageUrl,
                            thumbImage:this.state.thumbImage,
                        })
                        .catch((error)=>{
                            console.log(error.message)
                        });
                    }
                }else{
                    Toast.show("没有安装微信，请您安装微信后重试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                }
            });

        this.Cencel();
    }

    getShareUrlInfoPYQ = () => {
        this.shareType = "PYQ";
        if (this.props.imgUrl.length === 0){
            Toast.show("没有可分享内容", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        api.getShareUrl(this.props.type, this.props.id, this.props.userId, this.props.codeString, this.UrlSuccess,this.UrlFail);
    }

    getShareUrlInfoFriend = () => {
        this.shareType = "Friend";
        if (this.props.imgUrl.length === 0){
            Toast.show("没有可分享内容", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        //微信小程序
        api.wxmlShareCode(this.props.id, this.props.type, this.props.type, this.props.userId, this.UrlSuccess,this.UrlFail);
        //网页
        // api.getShareUrl(this.props.type, this.props.id, this.props.userId, this.props.codeString, this.UrlSuccess, this.UrlFail);
    }

    UrlSuccess = (status, resultCode, message, data) =>{
        var url = "";
        if (this.shareType === "Friend"){
            url = data.path + "&fromApp=true&wxAppId=" + IndustryConstant.wxAppId;
        }else if(this.shareType === "PYQ"){
            url = data;
        }
        //url = url + "&fromApp=true";

        var image = this.props.imgUrl;
        if(!this.state.isImage){
            if(this.shareType === "PYQ"){
                image = util.resizeImg(this.props.imgUrl,150,150,"fill");
            }else{
                image = util.resizeImg(this.props.imgUrl,500,400,"fill");
            }
        }
        this.setState({
            title:this.props.titleString,
            description:this.props.descriptionString,
            thumbImage:image,
            wxMinId:IndustryConstant.wxMinId,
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

    componentDidMount() {
        //应用注册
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
                    <View style={[styles.center,styles.middle,{flex:1}]}>
                        <TouchableOpacity activeOpacity={0.7} onPress={this.getShareUrlInfoFriend}>
                            <Image style={{width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/wfriend.png') } />
                        </TouchableOpacity>
                        <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>微信</TextView>
                    </View>
                    <View style={[styles.center,styles.middle,{flex:1}]}>
                        <TouchableOpacity activeOpacity={0.7} onPress={this.getShareUrlInfoPYQ}>
                            <Image style={{width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/pengyouquan.png') } />
                        </TouchableOpacity>
                        <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>朋友圈</TextView>
                    </View>
                </View>
                <TouchableHighlight underlayColor={'#c7c7c7'} onPress={this.Cencel}>
                    <View style={[styles.middle,styles.center,{height:50}]}>
                        <TextView style={[styles.fontNomal18]}>取消</TextView>
                    </View>
                </TouchableHighlight>
            </TouchableOpacity>
        );
    }
}

AppRegistry.registerComponent('ShareContentToThirdApp', () => ShareContentToThirdApp);

export default ShareContentToThirdApp;
