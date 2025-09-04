/**
 *
 Sample React Native App
 *

 https://github.com/facebook/react-native
 *
 @flow
 */
import React,{ Component} from 'react';
import PropTypes from 'prop-types';

import {
    AppRegistry,
    StyleSheet,
    Text,
    View,
    TouchableHighlight,
    Image,
    NativeModules,Clipboard,
    TouchableOpacity, Platform, Linking, DeviceEventEmitter,
} from 'react-native';
import Toast from "react-native-root-toast";
import api from "../core/api"
import press from "../core/press";
import styles from "../core/styles";
import TextView from "../component/TextView";
import * as Display from "../core/Display";
import * as util from "../core/util";
import ImageCache from "../component/ImageCache";
import Divider from "../component/Divider";
import constant from "../core/constant";
import {captureRef} from "react-native-view-shot";
import SharePoster from "../SharePoster";
import IndustryConstant from "../industry/IndustryConstant";
import ShareLiveRoomPoster from "../liveplay/ShareLiveRoomPoster";

var WeChat=require('react-native-wechat-lib');

class ShareLiveRoom extends Component
{
    constructor(props)
    {
        super(props);
        this.state = {
            title:"",
            description:"",
            webpageUrl:"",
            imageUrl:"",
            isImage:false,
            thumbImage:"",
            isStaff:0,
        }
        this.shareType = "";
        this.userCode = null;  //分享code -- 分享内部龙(inreward) 如果分享人是该店成员，userCode为自己的code，反之为被分享的userId 的userCode
    }

    static defaultProps = {
        titleString:"",
        descriptionString:"",
        roomId:"",
        merchantCode:"",
        channelCode:"",
        imgUrl:"",
        onPressShareSuccess:null,
        onPress:null,
        eventType:0, //直播间状态
        merchantUserId:"",
        openJumptoShare:null,
        bShowPoster:false,
        itemString:"",
        relationSelectStore:null,
    };

    props : {
        titleString:PropTypes.string,
        descriptionString:PropTypes.string,
        roomId:PropTypes.string,
        merchantCode:PropTypes.string,
        channelCode:PropTypes.string,
        imgUrl:PropTypes.string,
        onPressShareSuccess:PropTypes.func,
        onPress:PropTypes.func,
        openJumptoShare:PropTypes.func,
        eventType:PropTypes.num,
        merchantUserId:PropTypes.string,
        itemString:PropTypes.string,
        bShowPoster:PropTypes.bool,
        relationSelectStore:PropTypes.string,      //选择直播关系的代理商的data
    };

    componentDidMount() {
        WeChat.addListener(
            'SendMessageToWX.Resp',
            (response) => {
                if (parseInt(response.errCode) === 0) {
                    if (this.props.onPressShareSuccess) {
                        this.props.onPressShareSuccess();
                    }
                } else {
                }
                this.Cencel();
            }
        );
    }

    componentWillUnmount() {
        WeChat.removeAllListeners();
        this.timer && clearTimeout(this.timer);
    }

    wechatParamsError = (status, resultCode, message, data) => {
        Toast.show("获取微信分享信息失败，请稍后再试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    };

    sharePoster = () => {
        this.getUserCodeOnPress = ()=>{
            this.props.openJumptoShare();
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"ShareLiveRoomPoster", options:{clerk_code:this.userCode, merchantCode:this.props.merchantCode, channelCode:this.props.channelCode}});
        }

        this.getUserCode();
    }

    shareUrlToFriend = () => {
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled)=>{
                if(isInstalled){
                    if(this.state.isImage) {
                        WeChat.shareToSession({
                            type:"imageUrl",
                            title:this.state.title,
                            description:this.state.description,
                            imageUrl:this.state.imageUrl,
                        })
                            .catch((error)=>{
                                console.log("ssssss:"+error.message)
                            });
                    }else{
                        WeChat.shareToSession({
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

    shareToFriend = () => {
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled)=>{
                if(isInstalled){
                    let weixinMiniProgramShareInfo={
                        type: 'miniProgram',
                        title: this.state.title,
                        hdImageData:this.state.thumbImage,
                        thumbImage:this.state.thumbImage,
                        description: this.state.description,
                        webpageUrl: this.state.webpageUrl,
                        userName:this.state.wxMinId,
                        path:this.state.webpageUrl,
                        miniprogramType:__DEV__ ? 2 : 0}
                        WeChat.shareToSession(weixinMiniProgramShareInfo)
                        .catch((error)=>{
                            console.log(error.message)
                        });
                    this.props.openJumptoShare();
                    if (this.props.onPressShareSuccess) {
                        // setTimeout(this.props.onPressShareSuccess,2000);
                        this.props.onPressShareSuccess();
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
                    WeChat.shareToTimeline({
                        type:'news',
                        title:this.state.title,
                        description:this.state.description,
                        webpageUrl:this.state.webpageUrl,
                        thumbImage:this.state.thumbImage,
                    })
                        .catch((error)=>{
                            console.log(error.message)
                        });
                    this.props.openJumptoShare();
                    if (this.props.onPressShareSuccess) {
                        //setTimeout(this.props.onPressShareSuccess,2000);
                        this.props.onPressShareSuccess();
                    }
                }else{
                    Toast.show("没有安装微信，请您安装微信后重试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                }
            });

        this.Cencel();
    }

    getShareUrlInfoPYQ = () => {
        this.shareType = 'PYQ';
        if (!api.d.user) {
            return;
        }

        if (this.props.imgUrl && this.props.imgUrl.length === 0){
            Toast.show("没有可分享内容", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }

        if (!this.props.merchantCode) {
            Toast.show("分享失败", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }

        if (!this.props.channelCode) {
            Toast.show("分享失败", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }

        this.getUserCodeOnPress = ()=>{
            var image = this.props.imgUrl;
            if(this.shareType === "PYQ"){
                image = util.resizeImg(this.props.imgUrl,150,150,"fill");
            }else{
                if(this.merchantImgUrl ==null){
                    image = util.resizeImg(this.props.imgUrl,500,400,"fill");
                }
            }
            //test http://h5.vicpalm.com/testProject
            //main http://h5.vicpalm.com/weclubbing
            var urlHead = "";
            if(constant.SERVER_NAME_H5 == 'test'){
                urlHead = "http://h5.vicpalm.com/testprojectonline";
            }else{
                urlHead = "http://h5.vicpalm.com/weclubbing";
            }

            var url = urlHead + "/flvLive?roomId="+this.props.roomId+"&channelCode="+this.props.channelCode+"&merchantCode="+this.props.merchantCode+"&higherLevelCode="+api.d.user.code+"&clerk_code="+this.userCode;
            this.setState({
                title:this.props.titleString,
                description:this.props.descriptionString,
                thumbImage:image,
                wxMinId:IndustryConstant.wxMinId,
                webpageUrl:url,
            }, ()=>{
                this.shareToPYQ();
                this.shareType = "";
            });
        }

        this.getUserCode();
    }

    getShareUrl =()=>{
        this.shareType = 'Url';
        if (!api.d.user) {
            return;
        }

        if (this.props.imgUrl && this.props.imgUrl.length === 0){
            Toast.show("没有可分享内容", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }

        if (!this.props.merchantCode) {
            Toast.show("分享失败", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }

        if (!this.props.channelCode) {
            Toast.show("分享失败", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }

        this.getUserCodeOnPress = ()=>{
            var image = this.props.imgUrl;
            if(this.shareType === "Url"){
                image = util.resizeImg(this.props.imgUrl,150,150,"fill");
            }else{
                if(this.merchantImgUrl ==null){
                    image = util.resizeImg(this.props.imgUrl,500,400,"fill");
                }
            }
            //test http://h5.vicpalm.com/testProject
            //main http://h5.vicpalm.com/weclubbing
            var urlHead = "";
            if(constant.SERVER_NAME_H5 == 'test'){
                urlHead = "http://h5.vicpalm.com/testprojectonline";
            }else{
                urlHead = "http://h5.vicpalm.com/weclubbing";
            }

            var url = urlHead + "/flvLive?roomId="+this.props.roomId+"&channelCode="+this.props.channelCode+"&merchantCode="+this.props.merchantCode+"&higherLevelCode="+api.d.user.code+"&clerk_code="+this.userCode;

            if(url){
                Clipboard.setString(url);
                Toast.show('已复制分享链接', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});

                this.setState({
                    title:this.props.titleString,
                    description:this.props.descriptionString,
                    thumbImage:image,
                    wxMinId:IndustryConstant.wxMinId,
                    webpageUrl:url,
                }, ()=>{
                    this.shareUrlToFriend();
                    this.shareType = "";
                });

            }
        }

        this.getUserCode();
    }

    getUserCode = () => {
        if (this.props.relationSelectStore != null) {
            //选择直播关系的代理商的话传自己的userCode
            this.userCode = api.d.user ? api.d.user.code:"";
            if (this.getUserCodeOnPress) {
                this.getUserCodeOnPress();
            }
        }else {
            //是否是老板 (分享朋友圈同样)
            if(this.props.isStaff == 0 || this.props.isStaff == 1 || this.props.isStaff == 2){
                this.userCode = api.d.user ? api.d.user.code:"";
                if (this.getUserCodeOnPress) {
                    this.getUserCodeOnPress();
                }
            }else {
                api.personalInfo(this.props.merchantUserId,
                    (status, resultCode, message, data)=>{
                        this.userCode = data.code;
                        if (this.getUserCodeOnPress) {
                            this.getUserCodeOnPress();
                        }
                    },(status, resultCode, message, data)=>{
                        Toast.show("分享失败,请稍后再试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                    });
            }
        }
    }


    getShareUrlInfoFriend = () => {
        this.shareType = "Friend";
        if (this.props.imgUrl && this.props.imgUrl.length === 0){
            Toast.show("没有可分享内容", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }

        if (!api.d.user) {
            return;
        }

        if (!this.props.merchantCode) {
            Toast.show("分享失败", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        if (!this.props.channelCode) {
            Toast.show("分享失败", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }

        this.getUserCodeOnPress = ()=>{
            var image = this.props.imgUrl;
            if(this.shareType === "PYQ"){
                image = util.resizeImg(this.props.imgUrl,150,150,"fill");
            }else{
                if(this.merchantImgUrl ==null){
                    image = util.resizeImg(this.props.imgUrl,500,400,"fill");
                }
            }
            var url = "livePackage/pages/live/live?roomId="+this.props.roomId+"&channelCode="+this.props.channelCode+"&merchantCode="+this.props.merchantCode+"&higherLevelCode="+api.d.user.code+"&clerk_code="+this.userCode;
            this.setState({
                title:this.props.titleString,
                description:this.props.descriptionString,
                thumbImage:image,
                wxMinId:IndustryConstant.wxMinIdZCRS,
                webpageUrl:url,
            }, ()=>{
                this.shareToFriend();
                this.shareType = "";
            });
        }
        this.getUserCode();

    }

    Cencel = () =>{
        if (this.props.onPress){
            this.timer && clearTimeout(this.timer);
            this.timer = setTimeout(() => {this.props.onPress();}, 1);
        }
    }

    render() {
        // 为了过审，不能包含佣金字样
        let event_hiddenStr = this.props.itemString;
        if (Platform.OS === "ios"){
            if(api.d.event_hidden == 1){
                event_hiddenStr = '分享直播间';
            }else {
                event_hiddenStr = this.props.itemString;
            }
        }else {
            event_hiddenStr = this.props.itemString;
        }
        return(
            <TouchableOpacity activeOpacity={1} style={{backgroundColor:"#fff", width:Display.w1(343), height:Display.w1(188), borderRadius:12}}>
                <View style={[styles.middle,styles.center, styles.line, {width:'100%', marginTop:Display.w1(8)}]}>
                    <TextView style={{fontSize:14, color:'#2E6DFF', maxWidth:'80%'}}>{event_hiddenStr}</TextView>
                </View>
                <View style={[styles.line,styles.middle,styles.center,{flex:1}]}>
                    <TouchableOpacity activeOpacity={0.2} onPress={press.onLogin(this.getShareUrlInfoFriend)} style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]}>
                            <Image style={{resizeMode:'contain',width:Display.w1(32), height:Display.w1(32)}} source={ require('../img/huanxinIM/share_wechat.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>微信</TextView>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.2} onPress={press.onLogin(this.getShareUrlInfoPYQ)} style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]}>
                            <Image style={{resizeMode:'contain',width:Display.w1(32), height:Display.w1(32)}} source={ require('../img/huanxinIM/share_pengyouquan.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>朋友圈</TextView>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.2} onPress={press.onLogin(this.getShareUrl)} style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]}>
                            <Image style={{resizeMode:'contain',width:Display.w1(28), height:Display.w1(28)}} source={ require('../img/merchant/share_link.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>链接</TextView>
                        </View>
                    </TouchableOpacity>
                    {
                        this.props.bShowPoster ?
                            <TouchableOpacity activeOpacity={0.2} onPress={press.onLogin(this.sharePoster)} style={[styles.center,styles.middle,{flex:1}]}>
                                <View style={[styles.centerView]}>
                                    <Image style={{resizeMode:'contain',width:Display.w1(32), height:Display.w1(32)}} source={ require('../img/huanxinIM/sharePoster.png') } />
                                    <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>生成海报</TextView>
                                </View>
                            </TouchableOpacity>
                            :null
                    }
                </View>
                <View style={{height:Display.w1(10), backgroundColor:"#f6f6f6"}}/>
                <TouchableOpacity style={{height:Display.w1(48)}} onPress={this.Cencel}>
                    <View style={[styles.middle,styles.center,{height:Display.w1(56)}]}>
                        <TextView style={{fontSize:16, color:'#323232'}}>取消</TextView>
                    </View>
                </TouchableOpacity>
            </TouchableOpacity>
        );
    }
}

export default ShareLiveRoom;
