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
    View,
    Image,
    TouchableOpacity, Clipboard,
} from 'react-native';
import Toast from "react-native-root-toast";
import api from "../core/api"
import styles from "../core/styles";
import TextView from "../component/TextView";
import * as Display from "../core/Display";
import * as util from "../core/util";
import Divider from "../component/Divider";
import constant from "../core/constant";
import IndustryConstant from "../industry/IndustryConstant";
import {getBatchId} from "../core/api/commonality";
var WeChat=require('react-native-wechat-lib');

/**
 * H5广告分享
 */
class Html5Share extends Component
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
    }

    static defaultProps = {
        type:null,
        id:null,
        url:null,
        titleString:"掌创人生精准营销工具",
        codeString:null,
        imgUrl:"",
        shareData:null,
        onPress:null,
        H5Url:"http://h5.vicpalm.com/weclubbing/settleIn",
        wxUrl:"activitiesPackage/pages/settleIn/settleIn",
    };

    props : {
        type:PropTypes.string,
        id:PropTypes.number,
        url:PropTypes.string,
        codeString:PropTypes.string,
        titleString:PropTypes.string,
        shareData:any,
        imgUrl:PropTypes.string,
        onPress:PropTypes.func,
        H5Url:PropTypes.string,
        wxUrl:PropTypes.string,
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
                    if(this.state.isImage) {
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

    }

    getShare = (type) => {

        if (type == 'Friend'){
            if (!this.props.imgUrl || (this.props.imgUrl && this.props.imgUrl.length === 0)){
                Toast.show("没有可分享内容", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                return;
            }
        }
        let url = this.props.H5Url;
        let shareTitle = this.props.titleString ? this.props.titleString : '';
        this.shareType = type;
        let params = {};
        params.shareCtx = IndustryConstant.APP_NAME;
        params.sharePath = "settleIn";
        params.url = url;
        params.title = shareTitle;
        params.type = this.props.type;
        params.higherLevelCode = api.d.user && api.d.user.code?api.d.user.code:"";
        params.installApp = true;
        let userId = api.d.user && api.d.user.id?api.d.user.id:"";
        params.batchShare = util.getBatchShare({userId});
        getBatchId(params, this.UrlSuccess,(status, resultCode, message, data) =>{
            this.UrlSuccess(null,null,null,null);
        });
    }

    UrlSuccess = (status, resultCode, message, data) =>{

        let url = this.props.H5Url;
        let higherLevelCode =  api.d.user && api.d.user.code ? api.d.user.code : '';
        let shareTitle = this.props.titleString ? this.props.titleString : '分享内容';
        let batchShare = util.getBatchShare({userId:api.d.user? api.d.user.id: ''});
        if (this.shareType === "Friend"){
            if (data){
                url = this.props.wxUrl + "?batchId=" + data + '&title=' +  shareTitle;
            } else {
                url = this.props.wxUrl + "?higherLevelCode=" + higherLevelCode + "&batchShare=" + batchShare;
            }
        }else if(this.shareType === "PYQ" || this.shareType === "Url"){
            url = url + "?batchId=" + data
            Clipboard.setString(url);
        }

        let image = this.props.imgUrl;
        //先判断是否是视频，再看图片是否是很大
        if(this.shareType === "PYQ" || this.shareType === "Url"){
            image = util.resizeImg(this.props.imgUrl,150,150,"fill");
        }else{
            image = util.resizeImgUnResize(this.props.imgUrl,500,400);
        }

        this.setState({
            title:this.props.titleString,
            description:this.props.titleString,
            thumbImage:image,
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
    }

    UrlFail = (status, resultCode, message, data) =>{
        this.shareType = "";
        Toast.show("分享失败,请稍后再试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    }

    Cencel = () =>{
        if(this.props.onPress){
          this.props.onPress();
        }
    }

    render()
    {
        return(
            <TouchableOpacity activeOpacity={1} style={[styles.container,{width:Display.w1(343),marginLeft:Display.w1(16),marginBottom:Display.w1(12), borderRadius:12,backgroundColor:"#ffffff"}]}>
                <View style={[styles.middle,styles.center,{height:30,marginTop:Display.w1(10),backgroundColor:'#ffffff'}]}>
                    <TextView style={[styles.fontBlue14]}>分享</TextView>
                </View>
                <View style={[styles.line,styles.middle,styles.center,{height:100,backgroundColor:'#ffffff'}]}>
                    <TouchableOpacity activeOpacity={0.2} onPress={()=>{this.getShare('Friend')}} style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]}>
                            <Image style={{resizeMode:'contain',width:Display.w1(28), height:Display.w1(28)}} source={ require('../img/merchant/wechat.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>微信</TextView>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.2} onPress={()=>{this.getShare('PYQ')}} style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]}>
                            <Image style={{resizeMode:'contain',width:Display.w1(28), height:Display.w1(28)}} source={ require('../img/merchant/pengyouquan.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>朋友圈</TextView>
                        </View>

                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.2} onPress={()=>{this.getShare('Url')}} style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]}>
                            <Image style={{resizeMode:'contain',width:Display.w1(28), height:Display.w1(28)}} source={ require('../img/merchant/share_link.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>链接</TextView>
                        </View>
                    </TouchableOpacity>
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
}
export default Html5Share;
