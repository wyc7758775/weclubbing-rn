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
    Linking,
    Platform,
    TouchableOpacity, Clipboard, DeviceEventEmitter,
} from 'react-native';
import Toast from "react-native-root-toast";
import api from "./core/api"
import press from "./core/press";
import styles from "./core/styles";
import TextView from "./component/TextView";
import constant from "./core/constant";
import * as util from "./core/util";
import * as Display from "./core/Display";
import Divider from "./component/Divider";
import IndustryConstant from "./industry/IndustryConstant";
import {getBatchId} from "./core/api/commonality";
import {MARCHANTURLS, MINIMERCHANT} from "./component/shareModule/assets/contants";
var WeChat=require('react-native-wechat-lib');
//import fs from 'react-native-fs';

class ShareMerchantClerk extends Component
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
        }
        this.shareType = "";
        this.touchEnd = true;
    }

    static defaultProps = {
        type:null,
        id:null,
        userId:null,
        titleString:"这是我的名片，请您惠存！",
        descriptionString:"这是我的名片，请您惠存！",
        imgUrl:"",
        onPressShareSuccess:null,
        onPress:null,
        extendId:null,
        headImg:"",
        cover:0,
        content:"这是我的名片，请您惠存！",
        isMine:false,
        productList:false,
        data:null,
        userCode:"",
    };

    props : {
        type:PropTypes.string,
        id:PropTypes.number,
        userId:PropTypes.number,
        titleString:PropTypes.string,
        descriptionString:PropTypes.string,
        imgUrl:PropTypes.string,
        onPressShareSuccess:PropTypes.func,
        onPress:PropTypes.func,
        extendId:PropTypes.number,
        headImg:PropTypes.string,
        cover:PropTypes.string,
        content:PropTypes.string,
        isMine:PropTypes.boolean,
        productList:PropTypes.boolean,
        data:any,
        userCode:PropTypes.string,
    };

    componentDidMount() {
        WeChat.addListener(
            'SendMessageToWX.Resp',
            (response) => {
                if (parseInt(response.errCode) === 0) {
                    // ('分享成功');
                    if (this.props.onPressShareSuccess) {
                        this.props.onPressShareSuccess();
                    }
                } else {
                    // ('分享失败');
                    // if (this.props.onPressShareSuccess) {
                    //     this.props.onPressShareSuccess();
                    // }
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
                        path:this.state.webpageUrl,
                        miniprogramType:__DEV__ ? 2 : 0
                    }

                    let webPage = {
                        type:"news",
                        title:this.state.title,
                        description:this.state.description,
                        webpageUrl:this.state.webpageUrl,
                        hdImageData:this.state.thumbImage,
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

    shareUrlToFriend = () => {
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled)=>{
                if(isInstalled){
                    if(this.state.isImage ) {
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

    getShareUrlInfoPYQ = () => {
        this.shareType = "PYQ";
        var cover = null;
        if(this.props.cover == 1){
            cover = "phone"
        }
        if(this.touchEnd){
            let batchShare =  util.getBatchShare({userId:api.d.user && api.d.user.id ? api.d.user.id:''})
            var params = {batchShare:batchShare};
            params.shareCtx = IndustryConstant.APP_NAME;
            params.sharePath = "cardsIndex";
            params.cardId = this.props.id;
            params.higherLevelCode = api.d.user && api.d.user.code? api.d.user.code:"";
            params.shearId = this.props.extendId;
            params.installApp = true;
            params.clerkCode = this.props.userCode;
            if(constant.SERVER_NAME_H5 == "test"){
                //测试暂时用，后续去掉
                var url = "http://h5.vicpalm.com/testprojectonline/cardsIndex";
                if(this.props.id){
                    url = url+"?"+"&cardId="+this.props.id;
                }else{
                    return;
                }

                if(this.props.extendId){
                    url = url+"&shearId="+this.props.extendId;
                }
                if(api.d.user && api.d.user.code){
                    url = url+"&higherLevelCode="+api.d.user.code;
                }

                if(this.props.userCode){
                    url = url+"&clerk_code="+this.props.userCode;
                }
                this.tempUrl = url;
                getBatchId(params, this.UrlSuccess, this.UrlFail)
                //this.UrlSuccess(null,null,null,url);
            }else{
                api.getShareProductPyqH5Url(params, (status, resultCode, message, data)=>{
                    this.tempUrl = data
                    getBatchId(params, this.UrlSuccess, this.UrlFail)
                },this.UrlFail);
            }
        }
        this.touchEnd = false;
    }

    getShareUrl = () =>{
        this.shareType = "Url";
        let batchShare =  util.getBatchShare({userId:api.d.user && api.d.user.id ? api.d.user.id:''})
        var params = {batchShare:batchShare};
        params.shareCtx = IndustryConstant.APP_NAME;
        params.sharePath = "cardsIndex";
        params.cardId = this.props.id;
        params.higherLevelCode = api.d.user && api.d.user.code?api.d.user.code:"";
        params.shearId = this.props.extendId;
        params.installApp = true;
        params.clerkCode = this.props.userCode;
        if(constant.SERVER_NAME_H5 == "test"){
            //测试暂时用，后续去掉
            var url = "http://h5.vicpalm.com/testprojectonline/cardsIndex";
            if(this.props.id){
                url = url+"?"+"&cardId="+this.props.id;
            }else{
                return;
            }

            if(this.props.extendId){
                url = url+"&shearId="+this.props.extendId;
            }
            if(api.d.user && api.d.user.code){
                url = url+"&higherLevelCode="+api.d.user.code;
            }

            if(this.props.userCode){
                url = url+"&clerkCode="+this.props.userCode;
            }
            if(url){
                Clipboard.setString(url);
                Toast.show('已复制分享链接', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            }
            this.tempUrl = url;
            getBatchId(params, this.UrlSuccess, this.UrlFail);
            //this.UrlSuccess(null,null,null,url)
        }else{
            api.getShareProductPyqH5Url(params, (status, resultCode, message, data)=>{
                if(data){
                    Clipboard.setString(data);
                    Toast.show('已复制分享链接', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                    this.tempUrl = data
                    getBatchId(params, this.UrlSuccess, this.UrlFail)
                }else{
                    getBatchId(params, this.UrlSuccess, this.UrlFail)
                }
                //this.UrlSuccess(status, resultCode, message, data);
            },this.UrlFail);
        }
    }

    getShareProductList =()=>{
        var codeString = '';
        if(this.props.codeString){
            codeString = this.props.codeString;
        }
        var title = '企业';
        if(this.props.data && this.props.data.merchantName){
            title = this.props.data.merchantName;
        }
        var merchantBg = null;
        if(this.props.data && this.props.data.merchantBgUrls && this.props.data.merchantBgUrls.length>0){
            merchantBg = util.resizeImg(this.props.data.merchantBgUrls[0], 500, 400,'fill');
        }

        if(!merchantBg){
            merchantBg = this.props.imgUrl;
        }
        let batchShare = util.getBatchShare({userId:api.d.user && api.d.user.id? api.d.user.id:''});

        let params = {};
        params.higherLevelCode = api.d.user.code;
        params.clerk_code = this.props.userCode;
        params.workerId = this.props.id;
        params.batchShare = batchShare;
        params.merchantCode = codeString;
        params.type = 'clerk';
        params.appUrl = 'merchant';
        params.fromApp = true;
        params.wxAppId = IndustryConstant.wxAppId;
        var url = MINIMERCHANT['clerkShop']+"?higherLevelCode=" +api.d.user.code+"&clerk_code="+this.props.userCode+"&workerId="+this.props.id+ "&batchShare="+batchShare+"&merchantCode="+codeString+"&type=clerk"+"&appUrl=merchant" + "&fromApp=true&wxAppId=" + IndustryConstant.wxAppId;
        getBatchId(params,(status, resultCode, message, data)=>{
            if(data){
                url = MINIMERCHANT['clerkShop']+"?batchId=" + data;
            }
            this.setState({
                title:title,
                description:title,
                thumbImage:merchantBg,
                wxMinId:IndustryConstant.wxMinId,
                webpageUrl:url,
            });
            this.shareToFriend();
        }, (status, resultCode, message, data)=>{
            this.setState({
                title:title,
                description:title,
                thumbImage:merchantBg,
                wxMinId:IndustryConstant.wxMinId,
                webpageUrl:url,
            });
            this.shareToFriend();
        });
    }

    getShareUrlInfoFriend = () => {
        this.shareType = "Friend";
        //微信小程序
        let batchShare =  util.getBatchShare({userId:api.d.user && api.d.user.id ? api.d.user.id:''});
        var params = {batchShare:batchShare};
        params.workerId = this.props.id;
        params.shareId  = this.props.id;
        params.shearId  = this.props.extendId;
        params.shareType = this.props.type;
        params.appUrl = 'merchant';
        params.userId  = this.props.userId;
        params.image = this.props.imgUrl;
        params.title = this.props.titleString;
        params.content =this.props.descriptionString;
        params.extendId = this.props.extendId;
        params.shareType = "merchant_clerk_shop";
        params.higherLevelCode = api.d.user && api.d.user.code ? api.d.user.code:"";
        params.clerk_code = this.props.userCode;
        if(this.props.cover ==1){
            params.cover = "phone";
        }
        //微信小程序
        if(this.touchEnd){
            api.wxmlShareCodeV2(params, (status, resultCode, message, data)=>{
                this.tempUrl = data
                getBatchId(params, this.UrlSuccess, this.UrlFail)
            },this.UrlFail);
        }
        this.touchEnd = false;
    }

    shareMessege = () =>{
        //微信小程序
        let batchShare =  util.getBatchShare({userId:api.d.user && api.d.user.id ? api.d.user.id:''});
        var params = {batchShare:batchShare};
        params.shareCtx = IndustryConstant.APP_NAME;
        params.sharePath = "cardsIndex";
        params.cardId = this.props.id;
        params.higherLevelCode = api.d.user && api.d.user.code?api.d.user.code:"";
        params.shearId = this.props.extendId;
        params.installApp = true;
        params.clerkCode = this.props.userCode;
        if(constant.SERVER_NAME_H5 == "test"){
            //测试暂时用，后续去掉
            var url = "http://h5.vicpalm.com/testprojectonline/cardsIndex";
            if(this.props.id){
                url = url+"?"+"&cardId="+this.props.id;
            }else{
                return;
            }

            if(this.props.extendId){
                url = url+"&shearId="+this.props.extendId;
            }
            if(api.d.user && api.d.user.code){
                url = url+"&higherLevelCode="+api.d.user.code;
            }

            if(this.props.userCode){
                url = url+"&clerkCode="+this.props.userCode;
            }
            this.messegeSuccess(null,null,null,url);
        }else{
            api.getShareProductPyqH5Url(params, this.messegeSuccess,this.UrlFail);
        }
        // this.shareType = "PYQ";
        // var cover = null;
        // if(this.props.cover == 1){
        //     cover = "phone"
        // }
        // api.getShareProductPyqH5Url("merchantClerk", this.props.id, this.props.userId,this.props.extendId, this.props.codeString,cover, this.messegeSuccess,this.UrlFail);

    }

    sharePoster =()=>{
        if(this.props.id){
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'PosterEditor', options:{
                    higherLevelCode:api.d.user && api.d.user.code ? api.d.user.code:"",
                    clerkId: this.props.id,
                    merchantCode: this.props.codeString,
                    templateType: 'merchantEvent'}});
        }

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
                        if(this.props.content != ""){
                            return Linking.openURL("sms:"+"&body="+this.props.content+"，查看名片和留言详情可点击"+data);
                        }else{
                            return Linking.openURL("sms:"+"&body="+this.props.content+"查看名片和留言详情可点击"+data);
                        }

                    }
                }).catch((err) => {
                });
            }else{
                Linking.canOpenURL("sms:"+"").then(supported => {
                    if (supported) {
                        if(this.props.content != ""){
                            return Linking.openURL("sms:"+"?body="+this.props.content+"，查看名片和留言详情可点击"+data);
                        }else{
                            return Linking.openURL("sms:"+"?body="+this.props.content+"查看名片和留言详情可点击"+data);
                        }

                    }
                }).catch((err) => {
                });
            }
        }
    }

    UrlSuccess = (status, resultCode, message, data) =>{
        var user = api.d.user;
        var url = "";
        var image = this.props.headImg;
        if(this.shareType === "PYQ" || this.shareType === "Url"){
            image = util.resizeImg(this.props.headImg,150,150,"fill");
        }

        if (this.shareType === "Friend"){
            if (data) {
                url = MINIMERCHANT['clerk'] + '?batchId=' + data
            } else {
                url = this.tempUrl.path + "&fromApp=true&wxAppId=" + IndustryConstant.wxAppId + '&batchShare=' + this.batchShare
            }
            this.setState({
                title:this.props.titleString,
                description:this.props.descriptionString,
                thumbImage:this.props.imgUrl,
                wxMinId:IndustryConstant.wxMinId,
                webpageUrl:url,
            });
        }else if(this.shareType === "PYQ"){
            //url = data;
            if (data) {
                url = MARCHANTURLS['clerk'] + '?batchId=' + data
            } else {
                url = this.tempUrl + "&fromApp=true&wxAppId=" + IndustryConstant.wxAppId + '&batchShare=' + this.batchShare
            }
            this.setState({
                title:this.props.titleString,
                description:this.props.descriptionString,
                thumbImage:image,
                wxMinId:IndustryConstant.wxMinId,
                webpageUrl:url,
            });
        }else if(this.shareType === "Url"){
            //url = data;
            if (data) {
                url = MARCHANTURLS['clerk'] + '?batchId=' + data
            } else {
                url = this.tempUrl + "&fromApp=true&wxAppId=" + IndustryConstant.wxAppId + '&batchShare=' + this.batchShare
            }
            this.setState({
                title:this.props.titleString,
                description:this.props.descriptionString,
                thumbImage:image,
                wxMinId:IndustryConstant.wxMinId,
                webpageUrl:url,
            });
        }

        console.log('分享路径：', url)
        if (this.shareType === "Friend"){
            this.shareToFriend();
        }else if(this.shareType === "PYQ"){
            this.shareToPYQ();
        }else if(this.shareType === "Url"){
            this.shareUrlToFriend();
        }

        api.clerk_update_share(this.props.id,this.updateClerk,this.updateClerk);
        this.shareType = "";
        this.touchEnd = true;
    }

    updateClerk =(status, resultCode, message, data)=>{
    }

    UrlFail = (status, resultCode, message, data) =>{
        this.shareType = "";
        Toast.show("分享失败,请稍后再试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        this.touchEnd = true;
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
            <TouchableOpacity activeOpacity={1} style={[styles.container,{borderTopLeftRadius:Display.w1(12),borderTopRightRadius:Display.w1(12)}]}>
                <View style={[styles.middle,styles.center,{height:30, backgroundColor:'#ffffff',borderTopLeftRadius:Display.w1(12),borderTopRightRadius:Display.w1(12)}]}>
                    <TextView style={[styles.fontBlue14]}>分享</TextView>
                </View>
                <View style={[styles.line,styles.middle,styles.center,{height:this.props.productList ? 60:100,backgroundColor:'#ffffff'}]}>
                    <TouchableOpacity activeOpacity={0.2} onPress={this.getShareProductList} style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]}>
                            <Image style={{resizeMode:'contain',width:Display.w1(26), height:Display.w1(26)}} source={ require('./img/card/share_shop.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>名片商城</TextView>
                        </View>

                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.2} onPress={this.getShareUrlInfoFriend} style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]}>
                            <Image style={{resizeMode:'contain',width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/wfriend.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>微信</TextView>
                        </View>

                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.2} onPress={this.getShareUrlInfoPYQ} style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]}>
                            <Image style={{resizeMode:'contain',width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/pengyouquan.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>朋友圈</TextView>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.2} onPress={this.getShareUrl} style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]}>
                            <Image style={{resizeMode:'contain',width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/merchant/share_link.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>链接</TextView>
                        </View>
                    </TouchableOpacity>
                    {/*{*/}
                    {/*    ! this.props.productList ?*/}
                    {/*        <TouchableOpacity activeOpacity={0.2} onPress={this.shareMessege} style={[styles.center,styles.middle,{flex:1}]}>*/}
                    {/*            <View style={[styles.centerView]}>*/}
                    {/*                <Image style={{resizeMode:'contain',width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/merchant/messege.png') } />*/}
                    {/*                <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>短信</TextView>*/}
                    {/*            </View>*/}
                    {/*        </TouchableOpacity>:null*/}
                    {/*}*/}
                </View>
                {
                    this.props.productList ?
                        <View style={[styles.line,styles.middle,styles.center,{marginBottom:6,height:60,backgroundColor:'#ffffff'}]}>
                            <TouchableOpacity activeOpacity={0.2} onPress={this.sharePoster} style={[styles.center,styles.middle,{flex:1}]}>
                                <View style={[styles.centerView]}>
                                    <Image style={{resizeMode:'contain',width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/poster.png') } />
                                    <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>海报</TextView>
                                </View>
                            </TouchableOpacity>
                            <View activeOpacity={0.2}  style={[styles.center,styles.middle,{flex:1}]}>
                                {/*<View style={[styles.centerView]}>*/}
                                {/*    <Image style={{resizeMode:'contain',width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/merchant/messege.png') } />*/}
                                {/*    <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>短信</TextView>*/}
                                {/*</View>*/}
                            </View>
                            <View style={{flex:1}}></View>
                            <View style={{flex:1}}></View>
                        </View>:null
                }
                <Divider/>
                <TouchableOpacity  onPress={this.Cencel}>
                    <View style={[styles.middle,styles.center,{height:50}]}>
                        <TextView style={[styles.fontNomal16]}>取消</TextView>
                    </View>
                </TouchableOpacity>
            </TouchableOpacity>
        );
    }
}

export default ShareMerchantClerk;
