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
    NativeModules,
    TouchableOpacity, Platform, Linking, Clipboard, DeviceEventEmitter,
} from 'react-native';
import Toast from "react-native-root-toast";
import api from "./core/api"
import press from "./core/press";
import styles from "./core/styles";
import TextView from "./component/TextView";
import * as Display from "./core/Display";
import * as util from "./core/util";
import ImageCache from "./component/ImageCache";
import Divider from "./component/Divider";
import {captureRef} from "react-native-view-shot";
import constant from "./core/constant";
import IndustryConstant from "./industry/IndustryConstant";
var WeChat=require('react-native-wechat-lib');
//import fs from 'react-native-fs';

class ShareMerchant extends Component
{
    constructor(props)
    {
        super(props);
        this.state = {
            title:"",
            description:"",
            webpageUrl:"",
            isImage:false,
            thumbImage:"",
        }
        this.shareType = "";
        this.touchEnd = true;
    }

    static defaultProps = {
        type:null,
        id:null,
        merchantCode:null,
        userId:null,
        titleString:"",
        codeString:null,
        descriptionString:"",
        imgUrl:"",
        onPress:null,
        data:null,
        tagRank:null,
        simple:true,
        showPoster:false,
    };

    props : {
        type:PropTypes.string,
        id:PropTypes.number,
        merchantCode:PropTypes.number,
        userId:PropTypes.number,
        codeString:PropTypes.string,
        titleString:PropTypes.string,
        descriptionString:PropTypes.string,
        imgUrl:PropTypes.string,
        onPress:PropTypes.func,
        data:any,
        tagRank:PropTypes.string,
        simple:PropTypes.bool,
        showPoster:PropTypes.bool,
    };

    wechatParamsError = (status, resultCode, message, data) => {
        Toast.show("获取微信分享信息失败，请稍后再试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    };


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
                            imageUrl:this.state.thumbImage,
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
                        thumbImage: this.state.thumbImage,
                        description: this.state.description,
                        webpageUrl: this.state.webpageUrl,
                        userName:this.state.wxMinId,
                        path:this.state.webpageUrl, // batchShare=app_userID_1293129312234,
						miniprogramType:__DEV__ ? 2 : 0
                    }

                    let webPage = {
                        type:"news",
                        title:this.state.title,
                        description:this.state.description,
                        webpageUrl:this.state.webpageUrl,
                        thumbImage:this.state.thumbImage,
                    };

                    if(this.state.isImage){
                        WeChat.shareToSession({
                            type:"imageUrl",
                            title:this.state.title,
                            description:this.state.description,
                            imageUrl:this.state.thumbImage,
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
                    if(this.state.isImage) {
                        WeChat.shareToTimeline({
                            type:"imageUrl",
                            title:this.state.title,
                            description:this.state.description,
                            imageUrl:this.state.thumbImage,
                        })
                            .catch((error)=>{
                                console.log("ssssss:"+error.message)
                            });
                    }else{
                        // console.log('分享地址确定：', this.state.webpageUrl)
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

    //短信
    shareMessege = () =>{
        //微信小程序
        this.shareType = "PYQ";
        let params = {};
        params.shareCtx = IndustryConstant.APP_NAME;
        params.sharePath = "businessHome";
        params.merchantCode = this.props.merchantCode;
        params.higherLevelCode = api.d.user && api.d.user.code?api.d.user.code:"";
        params.installApp = true;
        params.homeTemplate = this.props.simple ? 'streamline':'defalut';

        if(constant.SERVER_NAME_H5 == "test"){
            //测试暂时用，后续去掉
            var url = "http://h5.vicpalm.com/testprojectonline/businessHome";
            if(this.props.merchantCode){
                url = url+"?"+"&merchantCode="+this.props.merchantCode;
            }else{
                return;
            }
            if(api.d.user && api.d.user.code){
                url = url+"&higherLevelCode="+api.d.user.code;
            }
            let simpleMerchant = this.props.simple ? 'streamline':'defalut';
            url = url+"&homeTemplate="+simpleMerchant;
            this.messegeSuccess(null,null,null,url)
        }else{
            api.getShareProductPyqH5Url(params, this.messegeSuccess,this.UrlFail);
        }
    }

    sharePoster = () => {
        DeviceEventEmitter.emit('PosterTemplate');
    }

    messegeSuccess =(status, resultCode, message, data)=>{
        if(data){
            api.aliyun_short_url_captcha(data,this.openMessege,this.UrlFail);
        }
    }

    openMessege = (status, resultCode, message, data) =>{
        if(data){
            if(Platform.OS==="ios"){
                Linking.canOpenURL("sms:"+"").then(supported => {
                    if (supported) {
                        if(this.props.titleString != ""){
                            return Linking.openURL("sms:"+"&body="+this.props.titleString+"，查看企业详情可点击"+data);
                        }else{
                            return Linking.openURL("sms:"+"&body="+this.props.titleString+"查看企业详情可点击"+data);
                        }

                    }
                }).catch((err) => {
                });
            }else{
                Linking.canOpenURL("sms:"+"").then(supported => {
                    if (supported) {
                        if(this.props.titleString != ""){
                            return Linking.openURL("sms:"+"?body="+this.props.titleString+"，查看企业详情可点击"+data);
                        }else{
                            return Linking.openURL("sms:"+"?body="+this.props.titleString+"查看企业详情可点击"+data);
                        }

                    }
                }).catch((err) => {
                });
            }
        }
    }


    getShareUrlInfoPYQ = () => {
        this.shareType = "PYQ";
        if(this.touchEnd){
            var params = {};
            params.shareCtx = IndustryConstant.APP_NAME;
            params.sharePath = "index";
            params.merchantCode = this.props.merchantCode;
            params.higherLevelCode = api.d.user && api.d.user.code?api.d.user.code:"";
            params.installApp = true;
            params.homeTemplate = this.props.simple ? 'streamline':'defalut';

            if(constant.SERVER_NAME_H5 == "test"){
                //测试暂时用，后续去掉
                var url = "http://h5.vicpalm.com/testprojectonline/index";
                if(this.props.merchantCode){
                    url = url+"?"+"&merchantCode="+this.props.merchantCode;
                }else{
                    return;
                }
                if(api.d.user && api.d.user.code){
                    url = url+"&higherLevelCode="+api.d.user.code;
                }
                let simpleMerchant = this.props.simple ? 'streamline':'defalut';
                url = url+"&homeTemplate="+simpleMerchant;
                this.UrlSuccess(null,null,null,url);
            }else{
                api.getShareProductPyqH5Url(params, this.UrlSuccess,this.UrlFail);
            }

            //api.getShareUrl(this.props.type, this.props.merchantCode, this.props.userId, this.props.codeString, this.UrlSuccess,this.UrlFail);
        }

        this.touchEnd = false;
    }

    getShareUrl = () => {
        this.shareType = "Url";
        var params = {};
        params.shareCtx = IndustryConstant.APP_NAME;
        params.sharePath = "index";
        params.merchantCode = this.props.merchantCode;
        params.higherLevelCode = api.d.user && api.d.user.code?api.d.user.code:"";
        params.installApp = true;
        params.homeTemplate = this.props.simple ? 'streamline':'defalut';
        if(constant.SERVER_NAME_H5 == "test"){
            //测试暂时用，后续去掉
            var url = "http://h5.vicpalm.com/testprojectonline/index";
            if(this.props.merchantCode){
                url = url+"?"+"&merchantCode="+this.props.merchantCode;
            }else{
                return;
            }
            if(api.d.user && api.d.user.code){
                url = url+"&higherLevelCode="+api.d.user.code;
            }
            let simpleMerchant = this.props.simple ? 'streamline':'defalut';
            url = url+"&homeTemplate="+simpleMerchant;
            if(url){
                Clipboard.setString(url);
                Toast.show('已复制分享链接', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            }
            this.UrlSuccess(null,null,null,url)
        }else{
            api.getShareProductPyqH5Url(params, (status, resultCode, message, data)=>{
                if(data){
                    Clipboard.setString(data);
                    Toast.show('已复制分享链接', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                }
                this.UrlSuccess(status, resultCode, message, data);
            },this.UrlFail);
        }
    }

    getShareUrlInfoFriend = () => {
        this.shareType = "Friend";
        if (!this.props.imgUrl || (this.props.imgUrl && this.props.imgUrl.length === 0)){
            Toast.show("没有可分享内容", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }

        var params = {};
        params.shareId  = this.props.id;
        params.shareType = this.props.type;
        params.appUrl = '&merchantCode='+this.props.merchantCode;
        params.userId  = this.props.userId;
        params.image = this.props.imgUrl;
        params.title = this.props.titleString;
        params.content =this.props.descriptionString;

        //微信小程序
        api.wxmlShareCodeV2(params,this.UrlSuccess,this.UrlFail);
    }

    UrlSuccess = (status, resultCode, message, data) =>{
        var url = "";
        if (this.shareType === "Friend") {
            let higherLevelCode = api.d.user && api.d.user.code?api.d.user.code:"";
            // 精简主页
            let simplify = this.props.simple ? '1':'0';
            url = data.path + "&higherLevelCode="+higherLevelCode + "&simplify="+simplify + "&fromApp=true&wxAppId=" + IndustryConstant.wxAppId
            // ⬇️ 房地产版本小程序
            if (this.props.data.template && this.props.data.template.templateCode === 'estate') {
                url = `estatePackage/pages/home/home?merchantCode=${this.props.merchantCode}&higherLevelCode=${higherLevelCode}`
            }
            // ⬆️ 房地产版本小程序路径和参数
        } else if (this.shareType === "PYQ" || this.shareType === "Url") {
            url = data
        }
        //url = url + "&fromApp=true";
        var image = this.props.imgUrl;
        if(this.shareType === "PYQ" || this.shareType === "Url"){
            image = util.resizeImg(this.props.imgUrl,150,150,"fill");
        }else{
            if(this.merchantImgUrl ==null){
                image = util.resizeImg(this.props.imgUrl,500,400,"fill");
            }
        }
        console.log(url)
        this.setState({
            title:this.props.titleString,
            description:this.props.descriptionString,
            thumbImage:this.merchantImgUrl ? this.merchantImgUrl:image,
            wxMinId:IndustryConstant.wxMinId,
            webpageUrl:url
        });
        if (this.shareType === "Friend"){
            this.shareToFriend();
        }else if(this.shareType === "PYQ"){
            this.shareToPYQ();
        }else if(this.shareType === "Url"){
            this.shareUrlToFriend();
        }
        this.shareType = "";
        this.touchEnd = true;
    }

    UrlFail = (status, resultCode, message, data) =>{
        this.shareType = "";
        this.touchEnd = true;
        Toast.show("分享失败,请稍后再试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    }

    componentDidMount() {
        //应用注册
        this.loadOK = false;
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

    render()
    {
        return(
            <TouchableOpacity activeOpacity={1} style={[styles.container,{width:Display.w1(343),marginLeft:Display.w1(16),marginBottom:Display.w1(12), borderRadius:12,backgroundColor:"#ffffff"}]}>
                <View style={[styles.absolute,styles.middle,styles.center,{bottom:-600,backgroundColor:'#ffffff'}]}>
                    {this.renderMerchant()}
                </View>
                <View style={[styles.middle,styles.center,{height:30,paddingTop:Display.w1(10)}]}>
                    <TextView style={[styles.fontDeep14]}>{this.props.simple ? '分享主页':'分享主页'}</TextView>
                </View>
                <View style={[styles.line,styles.middle,styles.center,{height:100,backgroundColor:'#ffffff'}]}>
                    <TouchableOpacity activeOpacity={0.2} onPress={this.shareMerchantView} style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]}>
                            <Image style={{resizeMode:'contain',width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/merchant/wechat.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>微信</TextView>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.2} onPress={this.getShareUrlInfoPYQ} style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]}>
                            <Image style={{resizeMode:'contain',width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/merchant/pengyouquan.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>朋友圈</TextView>
                        </View>

                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.2} onPress={this.getShareUrl} style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]}>
                            <Image style={{resizeMode:'contain',width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/merchant/share_link.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>链接</TextView>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.2} onPress={this.shareMessege} style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]}>
                            <Image style={{resizeMode:'contain',width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/merchant/messege.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>短信</TextView>
                        </View>

                    </TouchableOpacity>

                    {
                        this.props.showPoster ?
                            <TouchableOpacity activeOpacity={0.2} onPress={()=>{
                                if(api.d.user){
                                    // DeviceEventEmitter.emit('NavView',{func:'navigate', name:'ShareMerchantPoster', options:{merchantCode:this.props.merchantCode,templateType:'merchantEvent'}});
                                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:'PosterEditor', options:{merchantCode:this.props.merchantCode,templateType:'merchantEvent'}});
                                }else{
                                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:'Login'});
                                }
                            }} style={[styles.center,styles.middle,{flex:1}]}>
                                <View style={[styles.centerView]}>
                                    <Image style={{resizeMode:'contain',width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/poster.png') } />
                                    <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>海报</TextView>
                                </View>

                            </TouchableOpacity>:null
                    }
                </View>
                <View style={{height:Display.w1(10), backgroundColor:"#f6f6f6"}}/>
                <TouchableOpacity onPress={this.Cencel}>
                    <View style={[styles.middle,styles.center,{height:Display.w1(48)}]}>
                        <TextView style={[styles.fontNomal16]}>取消</TextView>
                    </View>
                </TouchableOpacity>
            </TouchableOpacity>
        );
    }


    shareMerchantView = () =>{
        this.merchantImgUrl = null;
        if(this.touchEnd){
            if(this.loadOK){
                if(this.clerkView){
                    captureRef(this.clerkView,{
                        format: "png",
                        quality: 0.8,
                        result: "tmpfile",
                        width:200,
                        height:160,
                        snapshotContentContainer: false,
                    }).then(
                        (uri) => {
                            if(Platform.OS === 'ios'){
                                this.merchantImgUrl = 'file:///' + uri;
                            }else{
                                this.merchantImgUrl = uri;
                            }
                            this.getShareUrlInfoFriend();

                        }
                    ).catch(
                        (error) => {
                            this.getShareUrlInfoFriend();
                        }
                    );
                }else{
                    this.getShareUrlInfoFriend();
                }
            }else{
                this.getShareUrlInfoFriend();
            }
        }
        this.touchEnd = false;

    }

    loadFinish =()=>{
        this.loadOK = true;
    }

    renderMerchant =()=> {
        if (!this.props.data) {
            return null;
        }
        var fileImg = "";
        if (this.props.data && this.props.data.headimg && this.props.data.headimg.length>0) {
            fileImg =this.props.data.headimg;
        }

        if(this.props.imgUrl && this.props.imgUrl !=""){
            fileImg =this.props.imgUrl;
        }
        var merchantName = "";
        if(this.props.data && this.props.data.name){
            merchantName  = this.props.data.name;
        }

        if(this.props.data && this.props.data.shortName){
            merchantName  = this.props.data.shortName;
        }
        var addr = "";
        if(this.props.data && this.props.data.addr){
            addr = this.props.data.addr;
        }

        var hot = "";
        if(this.props.data && this.props.data.hot){
            hot = util.numChangeAuto(this.props.data.hot);
        }

        var rank = "";
        if(this.props.tagRank){
            rank = "本地行业排名"+this.props.tagRank;
        }

        var tagName = "";
        if(this.props.data && this.props.data.tagName){
            tagName = this.props.data.tagName;
        }

        return (
            <View ref={(ref) => { this.clerkView = ref; }} style={[styles.center,styles.middle,{backgroundColor:"#ffffff",width:Display.w1(250),height:Display.w1(200),marginLeft:Display.w1(2), marginRight:Display.w1(2), marginBottom:Display.w1(10)}]}>
                <ImageCache thumbnailRatio={1.2} onFinish={this.loadFinish} quality={100} width={Display.w1(250)} height={Display.w1(200)} style={{borderRadius:3, resizeMode:'cover'}} source={api.toSource(fileImg)}/>
                <View style={[styles.absolute,{borderRadius:2,bottom:2,left:Display.w1(2),width:Display.w1(246)}]}>
                    <Image resizeMode={"stretch"} source ={require("./img/merchant/hyitem.png")} style={[styles.absolute,{bottom:0,borderRadius:0,width:"100%",height:"100%"}]}></Image>
                    <View style={[styles.line,styles.middle,{paddingRight:Display.w1(2),paddingLeft:Display.w1(2)}]}>
                        <TextView style={[styles.fontWhiteTitle14,{ textShadowOffset:{width:0.4, height:0.2},
                            textShadowColor:'#424242'}]}>{merchantName}</TextView>
                    </View>
                    <View style={[styles.line,styles.middle,{paddingRight:Display.w1(2),paddingLeft:Display.w1(2)}]}>
                        <TextView style={[styles.fontWhite10,{ textShadowOffset:{width:0.4, height:0.2},
                            textShadowColor:'#424242'}]}>{tagName}</TextView>
                        <TextView style={[styles.fontWhite10,{ textShadowOffset:{width:0.4, height:0.2},
                            textShadowColor:'#424242',paddingRight:Display.w1(3),paddingLeft:Display.w1(3)}]}>|</TextView>
                        <TextView style={[styles.fontWhite10,{ textShadowOffset:{width:0.4, height:0.2},
                            textShadowColor:'#424242',marginLeft:Display.w1(3)}]}>热度{hot}</TextView>
                        <TextView style={[styles.fontWhite10,{ textShadowOffset:{width:0.4, height:0.2},
                            textShadowColor:'#424242',marginLeft:Display.w1(3)}]}>{rank}</TextView>
                    </View>

                    <View style={{paddingRight:Display.w1(2),paddingLeft:Display.w1(2)}}>
                        <TextView numberOfLines={1} style={[styles.fontWhite10,{ textShadowOffset:{width:0.4, height:0.2},
                            textShadowColor:'#424242'}]}>{addr}</TextView>
                    </View>
                </View>
            </View>
        );
    }
}
export default ShareMerchant;
