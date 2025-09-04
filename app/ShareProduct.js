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
    View, Platform, Linking,
} from 'react-native';
import Toast from "react-native-root-toast";
import api from "./core/api"
import styles from "./core/styles";
import TextView from "./component/TextView";
import Display from "./core/Display";
import util from "./core/util";
import ImageCache from "./component/ImageCache";
import {captureRef} from "react-native-view-shot";
import NavView from "./core/NavView";
import MultiView from "./component/multiview";
import constant from "./core/constant";
import IndustryConstant from "./industry/IndustryConstant";
var WeChat=require('react-native-wechat-lib');

class ShareProduct extends NavView
{
    constructor(props)
    {
        super(props);
        this.state = {
            status:'content',
            title:"",
            description:"",
            webpageUrl:"",
            imageUrl:"",
            isImage:false,
            thumbImage:"",
        }
        this.shareType = "";
        this.productImgUrl = null;
        this.getUserCodeOnPress = null;
    }

    static defaultProps = {
        type:null,
        id:null,
        userId:null,
        merchantCode:null,
        titleString:"",
        codeString:null,
        descriptionString:"",
        eventCode:null,
        activityType:null,
        imgUrl:"",
        productCode:null,
        onPress:null,
        onPressShareSuccess:null,
        onProcess:null,
        data:null,
        isStaff:-1,
    };

    props : {
        type:PropTypes.string,
        id:PropTypes.number,
        userId:PropTypes.number,
        codeString:PropTypes.string,
        productCode:PropTypes.number,
        merchantCode:PropTypes.number,
        titleString:PropTypes.string,
        descriptionString:PropTypes.string,
        imgUrl:PropTypes.string,
        activityType:PropTypes.string,
        eventCode:any,
        onPress:PropTypes.func,
        onPressShareSuccess:PropTypes.func,
        onProcess:PropTypes.func,
        data:any,
        isStaff:PropTypes.number,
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
            }
        );
        //回调要执行的代码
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
                    WeChat.shareToSession(weixinMiniProgramShareInfo)
                        .catch((error)=>{
                            console.log(error.message)
                        });

                    if (this.props.onPressShareSuccess) {
                        this.timer && clearTimeout(this.timer);
                        this.timer = setTimeout(this.props.onPressShareSuccess,2000);
                    }
                }else{
                    Toast.show("没有安装微信，请您安装微信后重试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                }
            });
        // this.Cencel();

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
                    if (this.props.onPressShareSuccess) {
                        this.timer && clearTimeout(this.timer);
                        this.timer = setTimeout(this.props.onPressShareSuccess,2000);
                        //this.props.onPressShareSuccess();
                    }
                }else{
                    Toast.show("没有安装微信，请您安装微信后重试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                }
            });

        //this.Cencel();
    }
    //短信
    shareMessege = () =>{
        //微信小程序
        this.shareType = "PYQ";
        var params = {};
        params.type = 'merchantProduct';
        params.id = this.props.productCode;
        params.userId = this.props.userId;
        params.inviteCode = this.props.codeString;
        api.getShareProductPyqUrl(params, this.messegeSuccess,this.UrlFail);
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
                        if (this.props.onPressShareSuccess) {
                            this.timer && clearTimeout(this.timer);
                            this.timer = setTimeout(this.props.onPressShareSuccess,2000);
                        }
                        if(this.props.titleString != ""){
                            return Linking.openURL("sms:"+"&body="+this.props.titleString+"，查看产品活动详情可点击"+data);
                        }else{
                            return Linking.openURL("sms:"+"&body="+this.props.titleString+"查看产品活动详情可点击"+data);
                        }

                    }
                }).catch((err) => {
                });
            }else{
                Linking.canOpenURL("sms:"+"").then(supported => {
                    if (supported) {
                        if (this.props.onPressShareSuccess) {
                            this.timer && clearTimeout(this.timer);
                            this.timer = setTimeout(this.props.onPressShareSuccess,2000);
                        }
                        if(this.props.titleString != ""){
                            return Linking.openURL("sms:"+"?body="+this.props.titleString+"，查看产品活动详情可点击"+data);
                        }else{
                            return Linking.openURL("sms:"+"?body="+this.props.titleString+"查看产品活动详情可点击"+data);
                        }

                    }
                }).catch((err) => {
                });
            }
        }
    }

    getUserCode = () => {
        if (this.props.activityType && this.props.activityType == 'inreward') {
            //是否是老板 (分享朋友圈同样)
            if(this.props.isStaff == 0 || this.props.isStaff == 1){
                this.userCode = api.d.user ? api.d.user.code:"";
                if (this.getUserCodeOnPress) {
                    this.getUserCodeOnPress();
                }
            }else {
                api.personalInfo(this.props.userId,
                    (status, resultCode, message, data)=>{
                        this.userCode = data.code;
                        if (this.getUserCodeOnPress) {
                            this.getUserCodeOnPress();
                        }
                    },(status, resultCode, message, data)=>{
                        Toast.show("分享失败,请稍后再试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                    });
            }
        }else {
            if (this.shareType == "PYQ") {
                this.userCode = api.d.user.code;
                if (this.getUserCodeOnPress) {
                    this.getUserCodeOnPress();
                }
            }
        }
    }

    getShareUrlInfoPYQ = () => {
        this.shareType = 'PYQ';
        if (this.props.imgUrl.length === 0){
            Toast.show("没有可分享内容", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        if(this.props.onProcess){
            this.props.onProcess("loading");
        }
        this.getUserCodeOnPress = ()=>{
            var params = {};
            params.shareCtx = IndustryConstant.APP_NAME;
            params.sharePath = "commodityShare";
            params.eventCode = this.props.productCode;
            params.higherLevelCode = api.d.user ? api.d.user.code:"";
            params.activityType = this.props.activityType;
            if (this.props.activityType && this.props.activityType == 'inreward'){
                params.clerk_code = this.userCode;
            }
            params.installApp = true;
            api.getShareProductPyqH5Url(params, this.UrlSuccess,this.UrlFail);
            if (this.props.onProcess) {
                this.props.onProcess("loading");
            }
        }

        this.getUserCode();
    }

    getShareUrlInfoFriend = () => {
        this.shareType = "Friend";
        if (this.props.imgUrl.length === 0){
            Toast.show("没有可分享内容", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            this.setState({status:"content"});
            return;
        }
        this.userCode = "";
        if(this.props.isStaff == 0 || this.props.isStaff == 1){
            this.userCode = api.d.user ? api.d.user.code:"";
            //微信小程序
            api.getEventWxShareParams(this.props.eventCode, this.props.activityType, this.UrlSuccess, this.UrlFail);
        }else {
            api.personalInfo(this.props.userId,
                (status, resultCode, message, data)=>{
                    this.userCode = data.code;
                    //微信小程序
                    api.getEventWxShareParams(this.props.eventCode, this.props.activityType, this.UrlSuccess, this.UrlFail);
                },(status, resultCode, message, data)=>{
                    Toast.show("分享失败,请稍后再试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                });
        }
    }

    UrlSuccess = (status, resultCode, message, data) =>{
        //this.setState({status:"content"});
        if(this.props.onProcess){
            this.props.onProcess("content");
        }

        // if (this.props.onPressShareSuccess) {
        //     this.props.onPressShareSuccess();
        // }
        var url = "";
        if (this.shareType === "Friend"){
            url = data.path + '&fromApp=true&wxAppId=' + IndustryConstant.wxAppId;

            if (this.props.activityType && this.props.activityType == 'inreward') {
                url += "&clerk_code=" + this.userCode;
            }

        }else if(this.shareType === 'PYQ'){
            url = data;
        }
        var image = this.props.imgUrl;
        if(this.shareType === "PYQ"){
            this.productImgUrl = null;
            image = util.resizeImg(this.props.imgUrl,150,150,"fill");
        }
        this.setState({
            title:this.props.titleString,
            description:this.props.descriptionString,
            thumbImage:this.productImgUrl ? this.productImgUrl:image,
            wxMinId:IndustryConstant.wxMinId,
            webpageUrl:url,
        });
        if (this.shareType === "Friend"){
            this.shareToFriend();
        }else if(this.shareType === "PYQ"){
            this.shareToPYQ();
        }
        this.shareType = "";
    }

    UrlFail = (status, resultCode, message, data) =>{
        //this.setState({status:"content"});
        if(this.props.onProcess){
            this.props.onProcess("content");
        }
        this.shareType = "";
        Toast.show("分享失败,请稍后再试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    }
    shareProductView = () =>{
        //this.setState({status:"loading"});
        if(this.props.onProcess){
            this.props.onProcess("loading");
        }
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
                        this.productImgUrl = 'file:///' + uri;
                    }else{
                        this.productImgUrl = uri;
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

    }

    uploadFile = ()=>{
        if(this.productImgUrl){
            api.uploadFile(this.productImgUrl,"user/share/product",this.uploadSuccess,this.uploadError)
        }else{
            this.getShareUrlInfoFriend();
        }
    }
    uploadSuccess =(status, resultCode, message, data)=>{
        if(data && data.url){
            this.productImgUrl  = data.url;
        }
        this.getShareUrlInfoFriend();
    }

    uploadError =(status, resultCode, message, data)=>{
        this.getShareUrlInfoFriend();
    }

    renderContentView =()=>{
        return(
            <View>
                <View style={[styles.absolute,styles.centerView,{bottom:-1600,backgroundColor:'#eff0f4'}]}>
                    {this.renderProduct()}
                </View>
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }

    renderProduct =()=> {
        if (!this.props.data) {
            return null;
        }
        var data = this.props.data;
        var merchant = data.merchant;
        var product = data.product;
        var fileUrls = null;
        if(data.fileJson){
            try {
                fileUrls = JSON.parse(data.fileJson);
            }catch (e) {

            }
        }
        var fileImg = "";
        if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
            fileImg = fileUrls.illustration[0];
        }
        var afterDiscount = 0;
        if (data.typeCode == 'discount' && product) {
            afterDiscount = product.price - data.discountPrice;
        }
       // var price = product ? util.moneyFen2yuan(product.price, true) : '';

        //价格区间
        var price = '';
        //价格区间
        var minprice = "0";
        var maxprice = "0";
        if(data  && data.onshelf && data.onshelf.onshelfSkus && data.onshelf.onshelfSkus.length>0){
            for(var i = 0;i<data.onshelf.onshelfSkus.length;i++){
                var sku = data.onshelf.onshelfSkus[i];
                if(i>0 && sku.price<minprice){
                    minprice = sku.price;
                }else{
                    minprice = sku.price;
                }

                if(i>0 && sku.price>maxprice){
                    maxprice = sku.price;
                }else{
                    maxprice = sku.price;
                }
            }
            minprice = util.fen2yuan(minprice);
            maxprice = util.fen2yuan(maxprice);
        }
        var price = minprice;
        if(minprice != maxprice && maxprice !="0"){
            price = minprice + "-" +maxprice;
        }

        var typeCode = product ? product.typeCode : null;
        var strProductType = '';
        var distance = null;
        if (typeCode == 'virtual') {
            strProductType = '虚拟商品';
        }else if (typeCode == 'logistics') {
            if (data.addressType == 'user') {
                strProductType = '物流商品';
            }else if (data.addressType == 'merchant') {
                strProductType = '到店商品';
            }
        }else if (typeCode == 'service') {
            strProductType = '到店商品';
        }

        return (
            <View ref={(ref) => { this.clerkView = ref; }} style={[{backgroundColor:"#ffffff",width:Display.w1(250),height:Display.w1(200)}]}>
                <View style={{height:Display.w1(26)}}>
                    <View style={[styles.line,styles.middle,{height:Display.w1(20)}]}>
                        <View style={[styles.line,styles.middle]}>
                            <View>
                                <View style={{flex:1}}></View>
                                <TextView  style={{fontSize:12, color:"#ff0011",marginBottom:1,marginRight:Display.w1(6)}}>¥</TextView>
                            </View>
                            <TextView style={{fontSize:18,fontWeight:'500', color:"#ff0011"}}>{price}</TextView>
                        </View>

                        <View style={{marginLeft:Display.w1(10)}}>
                            <View style={{flex:1}}></View>
                            <TextView style={[styles.fontDeep10,{marginBottom:2}]}>{strProductType}</TextView>
                        </View>
                    </View>
                </View>
                <View style={[styles.absolute,styles.middle,styles.center,{bottom:0}]}>
                    <ImageCache quality={100} thumbnailRatio={1} width={Display.w1(250)} height={Display.w1(174)} style={{borderRadius:3, resizeMode:'cover'}} source={api.toSource(fileImg)}/>
                </View>
            </View>
        );
    }
}

export default ShareProduct;
