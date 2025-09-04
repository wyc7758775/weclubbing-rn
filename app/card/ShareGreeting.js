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
    TouchableOpacity, Platform, Linking, DeviceEventEmitter,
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
import constant from "./core/constant";
import {captureRef} from "react-native-view-shot";
import MerchantProductTimer from "./MerchantProductTimer";
import SharePoster from "./SharePoster";
import IndustryConstant from "./industry/IndustryConstant";

var WeChat=require('react-native-wechat-lib');
//import fs from 'react-native-fs';

class ShareMerchantProduct extends Component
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
        this.productImgUrl = null;
        this.userCode = null;  //分享code -- 分享内部龙(inreward) 如果分享人是该店成员，userCode为自己的code，反之为被分享的userId 的userCode
        this.getUserCodeOnPress = null;
    }

    static defaultProps = {
        type:null,
        id:null,
        userId:null,        //被分享的userId
        userCode:null,      //被分享人的userCode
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
        data:null,
        onProcess:null,
        isStaff:-1,
        clerk:null,
        parentUserId:null,
        isMineClerk:true,
        isParent:false,
        isMerchant:false,
        clerk_node:null,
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
        data:any,
        onProcess:PropTypes.func,
        isStaff:PropTypes.number,
        clerk:any,
        parentUserId:PropTypes.string,
        isMineClerk:PropTypes.bool,
        isParent:PropTypes.bool,
        isMerchant:PropTypes.bool,
        clerk_node:PropTypes.string,
    };

    componentDidMount() {
        this.loadOK = false;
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
        if(this.timer1){
            clearTimeout(this.timer1);
        }
    }

    eventAttend = () => {
        //要分活动拿优惠券
        if(this.props.data && this.props.data.code) {
            if(this.props.data.typeCode == "universalRebate"){
                api.rebateEvent_attend(this.props.data.code,null,null);
            }else if(this.props.data.typeCode == "original"){
                api.originalEvent_attend(this.props.data.code,null,null);
            }else if(this.props.data.typeCode == "inreward"){
                api.inRewardEvent_attend(this.props.data.code,null,null);
            }
        }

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
                        miniprogramType:__DEV__ ? 2 : 0                    }
                     WeChat.shareToSession(weixinMiniProgramShareInfo)
                        .catch((error)=>{
                            console.log(error.message)
                        });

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


    //短信
    shareMessege = () =>{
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
                           // setTimeout(this.props.onPressShareSuccess,2000);
                            this.props.onPressShareSuccess();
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
                           // setTimeout(this.props.onPressShareSuccess,2000);
                            this.props.onPressShareSuccess();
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
            }else if (this.shareType == "Friend") {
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

        this.getUserCodeOnPress = ()=>{
            var params = {};
            params.shareCtx = IndustryConstant.APP_NAME;
            params.sharePath = "commodityShare";
            params.eventCode = this.props.productCode;
            params.higherLevelCode = this.userCode;
            params.activityType = this.props.activityType;
            if (this.props.activityType && this.props.activityType == 'inreward'){
                params.clerk_code = this.props.clerk_node;
            }
            params.installApp = true;

            // params.type = 'merchantProduct';
            // params.id = this.props.productCode;
            // params.userId = this.props.userId;
            // params.inviteCode = this.userCode;
            api.getShareProductPyqH5Url(params, this.UrlSuccess,this.UrlFail);
            if (this.props.onProcess) {
                this.props.onProcess("loading");
            }
        }

        this.getUserCode();
        //参与活动
        this.eventAttend();
    }

    getShareUrlInfoFriend = () => {
        this.shareType = "Friend";
        if (this.props.imgUrl.length === 0){
            Toast.show("没有可分享内容", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }

        this.getUserCodeOnPress = ()=>{
            api.getEventWxShareParams(this.props.eventCode, this.props.activityType, this.UrlSuccess, this.UrlFail);
            if (this.props.onProcess) {
                this.props.onProcess("loading");
            }
        }

        this.getUserCode();
        //参与活动
        this.eventAttend();
    }
    UrlSuccess = (status, resultCode, message, data) =>{
        if (this.props.activityType && this.props.activityType == 'inreward' && !this.userCode) {
            Toast.show("分享失败,请稍后再试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }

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
            image = util.resizeImg(this.props.imgUrl,150,150,"fill");
        }else{
            if(this.merchantImgUrl ==null){
                image = util.resizeImg(this.props.imgUrl,500,400,"fill");
            }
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
        if(this.props.onProcess){
            this.props.onProcess("content");
        }
        this.shareType = "";
        Toast.show("分享失败,请稍后再试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    }

    Cencel = () =>{
        if (this.props.onPress){
            this.timer && clearTimeout(this.timer);
            this.timer = setTimeout(() => {this.props.onPress();}, 1);
        }
    }

    shareProductView = () =>{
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

    loadFinish =()=>{
        this.loadOK = true;
    }

    render()
    {
        var data = this.props.data;
        var bonus = 0;

        var discount = 0;
        var isReward = false;
        var isInReward = false;
        if(data && data.typeCode && data.typeCode == "universalRebate"){
            isReward = true;
            if (data.rebateEventProducts) {
                for (var i = 0; i < data.rebateEventProducts.length; i++) {
                    var item = data.rebateEventProducts[i];
                    discount = item.discountPrice ? util.fen2yuan(item.discountPrice):0;
                    if(item.bonus){
                        bonus = util.fen2yuan(item.bonus);
                    }
                    break;
                }
            }
        }else if(data && data.typeCode && data.typeCode == "inreward"){
            isInReward = true;
            if (data.inRewardEventProduct) {
                for (var i = 0; i < data.inRewardEventProduct.length; i++) {
                    var item = data.inRewardEventProduct[i];
                    if(this.props.isMineClerk){
                        if(item.bonus){
                            var bb = item.bonus;
                            var mb = item.managerBonus;
                            if(this.props.isStaff == 0){
                                bonus = util.fen2yuan(bb);
                            }else if(this.props.isStaff == 1){
                                if(bb && mb){
                                    bonus = util.fen2yuan(bb) + " + "+ util.fen2yuan(mb);
                                }else{
                                    bonus = util.fen2yuan(bb);
                                }
                            }

                        }
                    }
                    break;
                }
            }
        }else if(data && data.typeCode && data.typeCode == 'original'){
            if(data.originalEventProducts){
                for (var i = 0; i < data.originalEventProducts.length; i++) {
                    var item = data.originalEventProducts[i];
                    discount = item.discountPrice ? util.fen2yuan(item.discountPrice):0;
                    break;
                }
            }

        }
        discount = parseInt(discount);
        // ios为了过审，不能包含佣金字样
        let event_hiddenStr = '分享成交赚佣';
        if (Platform.OS === "ios"){
            if(api.d.event_hidden == 1){
                event_hiddenStr = '分享成交补贴';
            }else {
                event_hiddenStr = '分享成交赚佣';
            }
        }else {
            event_hiddenStr = '分享成交赚佣';
        }
        return(
            <TouchableOpacity activeOpacity={1} style={[styles.container,{backgroundColor:"#ffffff"}]}>
                <View style={[styles.absolute,styles.center,{bottom:-600,backgroundColor:'#ffffff'}]}>
                    {this.renderProduct()}
                </View>

                <Divider/>
                <View style={[styles.middle,styles.center,{height:30,paddingTop:Display.w1(10),backgroundColor:'#ffffff'}]}>
                    <TextView style={[styles.fontBlue14]}>分享</TextView>
                </View>
                <View style={[styles.line,styles.middle,styles.center]}>
                    {
                        isReward && bonus ?
                            <View style={[styles.line,styles.middle,styles.center,{margin:Display.w1(5)}]}>
                                <TextView style={[styles.fontRed12]}>{event_hiddenStr}</TextView>
                                <TextView style={[styles.fontRed12]}>{bonus}</TextView>
                                <TextView style={[styles.fontRed12]}>元</TextView>
                            </View>:null

                    }

                    {
                        isInReward && bonus ?
                            <View style={[styles.line,styles.middle,styles.center,{margin:Display.w1(5)}]}>
                                <TextView style={[styles.fontRed12]}>分享成交提成</TextView>
                                <TextView style={[styles.fontRed12]}>{bonus}</TextView>
                                <TextView style={[styles.fontRed12]}>元</TextView>
                            </View>:null

                    }

                    {
                        discount != 0 ?
                            <View style={[styles.line,styles.middle,styles.center,{margin:Display.w1(5)}]}>
                                <TextView style={[styles.fontRed12]}>分享优惠</TextView>
                                <TextView style={[styles.fontRed12]}>{discount}</TextView>
                                <TextView style={[styles.fontRed12]}>元</TextView>
                            </View>:null

                    }
                </View>
                <View style={[styles.line,styles.middle,styles.center,{height:100,backgroundColor:'#ffffff'}]}>

                    <TouchableOpacity activeOpacity={0.2} onPress={
                        ()=>{
                            //setTimeout(this.props.onPressShareSuccess,2000);
                            if(this.props.onPressShareSuccess){
                                this.props.onPressShareSuccess();
                            }
                            this.Cencel();
                            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"SharePoster", options:{productData:this.props.data}});

                        }
                    } style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]}>
                            <Image style={{width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/poster.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>海报</TextView>
                        </View>

                    </TouchableOpacity>

                    <TouchableOpacity activeOpacity={0.2} onPress={this.shareProductView} style={[styles.center,styles.middle,{flex:1}]}>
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
                    <View style={[styles.middle,styles.center,{height:50,backgroundColor:"#ffffff"}]}>
                        <TextView style={[styles.fontNomal16]}>取消</TextView>
                    </View>
                </TouchableOpacity>
            </TouchableOpacity>
        );
    }


    renderProduct =()=> {
        if (!this.props.data) {
            return null;
        }
        var data = this.props.data;
        var merchant = data.merchant;
        var product = data.product;
        var fileUrls = data.fileJson ? JSON.parse(data.fileJson) : null;
        var fileImg = "";
        if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
            fileImg = fileUrls.illustration[0];
        }
        var afterDiscount = 0;
        if (data.typeCode == 'discount' && product) {
            afterDiscount = product.price - data.discountPrice;
        }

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

        var endTime = (new Date()).getTime();
        if(this.props.data && this.props.data.endTime){
            endTime = this.props.data.endTime;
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
                    <ImageCache onFinish={this.loadFinish} quality={100} thumbnailRatio={1} width={Display.w1(250)} height={Display.w1(174)} style={{borderRadius:3, resizeMode:'cover'}} source={api.toSource(fileImg)}/>
                </View>
            </View>
        );
    }
}
export default ShareMerchantProduct;
