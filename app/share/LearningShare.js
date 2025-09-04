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

class LearningShare extends Component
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
        this.size = 100;
    }

    static defaultProps = {
        type:null,
        id:null,
        url:null,
        titleString:"学习园地",
        codeString:null,
        imgUrl:"",
        shareData:null,
        onPress:null,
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
        let url = "https://h5.vicpalm.com/weclubbing/learningClassify";
        if (constant.SERVER_NAME_H5 == "test") {
            //测试暂时用，后续去掉
            url = "https://h5.vicpalm.com/testprojectonline/learningClassify";
        }
        let shareTitle = this.props.shareData && this.props.shareData.title ? this.props.shareData.title : '';
        this.shareType = type;
        let params = {};
        params.shareCtx = IndustryConstant.APP_NAME;
        params.sharePath = "learningCorner";
        params.pageId = this.props.shareData && this.props.shareData.id ? this.props.shareData.id : '';
        params.id = this.props.shareData && this.props.shareData.id ? this.props.shareData.id : '';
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

        let url = "https://h5.vicpalm.com/weclubbing/learningClassify";
        if (constant.SERVER_NAME_H5 == "test") {
            //测试暂时用，后续去掉
            url = "https://h5.vicpalm.com/testprojectonline/learningClassify";
        }
        let shareId = this.props.shareData && this.props.shareData.id ? this.props.shareData.id : '';
        let higherLevelCode =  api.d.user && api.d.user.code ? api.d.user.code : '';
        let shareTitle = this.props.shareData && this.props.shareData.title ? this.props.shareData.title : '';
        let batchShare = util.getBatchShare({userId:api.d.user? api.d.user.id: ''});
        if (this.props.shareData) {
            if (this.shareType === "Friend"){
                if (data){
                    url = "pages/tabBar_user_center/learning_garden/learning_garden" + "?batchId=" + data + '&title=' +  shareTitle;
                } else {
                    url = "pages/tabBar_user_center/learning_garden/learning_garden" + "?url=https://h5.vicpalm.com/weclubbing/learningClassify"+"&id="+shareId+"&higherLevelCode=" + higherLevelCode + "&batchShare=" + batchShare;
                }
            }else if(this.shareType === "PYQ" || this.shareType === "Url"){
                if (data) {
                    url = url + "?batchId=" + data
                }else {
                    url = util.jumpHTMLDetail(this.props.shareData);
                }
                Clipboard.setString(url);
            }
        }else {
            return;
        }
        let image = this.props.imgUrl;
        //先判断是否是视频，再看图片是否是很大
        if(util.isVideo(this.props.imgUrl)){
            if(this.videoDesUri){
                image = api.toSource(util.videoShotImg(this.videoDesUri)).uri;
            }else{
                image = api.toSource(util.videoShotImg(this.props.imgUrl)).uri;
            }
        }else{
            if(this.shareType === "PYQ" || this.shareType === "Url"){
                if(this.getImageOutMax){
                    image = util.resizeImgUnResize(this.props.imgUrl,150,150,"fill");
                }else{
                    image = util.resizeImg(this.props.imgUrl,150,150,"fill");
                }
            }else{
                if(this.getImageOutMax){
                    image = util.resizeImgUnResize(this.props.imgUrl,500,400,"fill");
                }else{
                    image = util.resizeImg(this.props.imgUrl,500,400,"fill");
                }
            }
        }
        //默认图
        if(!image){
            image = 'https://weclubbing.oss-cn-shenzhen.aliyuncs.com/static/miniProgramBusiness/assets/learning_garden.jpg';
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
        // 学习园地分享统计
        api.biz_learn_public_count(this.props.id,'share');
        this.shareType = "";
    }

    UrlFail = (status, resultCode, message, data) =>{
        this.shareType = "";
        Toast.show("分享失败,请稍后再试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    }

    componentDidMount() {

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
            <TouchableOpacity activeOpacity={1} style={[styles.container,{backgroundColor:"#eff0f4"}]}>
                <View style={[styles.middle,styles.center,{height:30,paddingTop:Display.w1(10),backgroundColor:'#eff0f4'}]}>
                    <TextView style={[styles.fontBlue14]}>分享</TextView>
                </View>
                <View style={[styles.line,styles.middle,styles.center,{height:100,backgroundColor:'#eff0f4'}]}>
                    {
                        this.props.shareData && this.props.shareData.shareWxMin ?
                            <TouchableOpacity activeOpacity={0.2} onPress={()=>{this.getShare('Friend')}} style={[styles.center,styles.middle,{flex:1}]}>
                                <View style={[styles.centerView]}>
                                    <Image style={{resizeMode:'contain',width:Display.w1(28), height:Display.w1(28)}} source={ require('../img/wfriend.png') } />
                                    <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>微信</TextView>
                                </View>
                            </TouchableOpacity>:null
                    }

                    <TouchableOpacity activeOpacity={0.2} onPress={()=>{this.getShare('PYQ')}} style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]}>
                            <Image style={{resizeMode:'contain',width:Display.w1(28), height:Display.w1(28)}} source={ require('../img/pengyouquan.png') } />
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
export default LearningShare;
