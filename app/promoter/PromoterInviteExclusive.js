"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, Image, TouchableOpacity, CameraRoll,Platform,ScrollView} from 'react-native';
import styles from "../core/styles";
import Display from "../core/Display";
import NavView from "../core/NavView";
import util from "../core/util";
import api from "../core/api";
import {captureRef} from "react-native-view-shot";
import Toast from "react-native-root-toast";
import TextView from "../component/TextView";
import IndustryConstant from "../industry/IndustryConstant";
import {getBatchId} from "../core/api/commonality";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import * as Username from "../Username";
import PopupWindow from "../component/PopupWindow";
import constant from "../core/constant";
import press from "../core/press";
import {MINI_PROGRAMMER_URL} from "../component/shareModule/assets/contants";
var WeChat=require('react-native-wechat-lib');

/**
 * 邀请专属小程序企业入驻
 */
class PromoterInviteExclusive extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            status:'content',//为了刷新界面用的字段
            list:[],
            qrCode:"",
            showShare:false,
            scale:0.8,

            title: '邀请开通个人专属小程序',
            hdImageData:'',
            thumbImage:  '',
            description:  '邀请开通个人专属小程序',
            webpageUrl: '',
            userName:'',
        }

        this.qrCodePath = null;

    }

    saveImage = () =>{
        this.setState({showShare:false});
        this.openView('PromoterInviteInfoExclusive');

        // util.testStoragePermissions(this.saveImageCheck);
    }

    saveImageCheck = () =>{
        if(!this.state.qrCode){
            Toast.show('二维码不存在', {duration: Toast.durations.LONG, position: Toast.positions.CENTER});
            return;
        }
        this.setState({showShare:false});
        if(this.qrView){
            captureRef(this.qrView,{
                format: "jpg",
                quality: 0.8,
                result: "tmpfile",
                snapshotContentContainer: false,
            }).then(
                (uri) => {
                    this.qrCodePath = uri;
                    var promise = CameraRoll.saveToCameraRoll(uri);
                    promise.then(function(result) {
                        Toast.show('成功保存至相册', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
                    }).catch(function(error) {
                        Toast.show('保存失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    });
                }
            ).catch(
                (error) => {
                    Toast.show('保存失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            );
        }

    }

    shareQRcoreToFriend =()=>{
        if(!this.state.qrCode){
            Toast.show('二维码不存在', {duration: Toast.durations.LONG, position: Toast.positions.CENTER});
            return;
        }
        this.setState({showShare:false});
        if(this.qrView){
            captureRef(this.qrView,{
                format: "jpg",
                quality: 0.8,
                result: "tmpfile",
                snapshotContentContainer: false,
            }).then(
                (uri) => {
                    this.qrCodePath = uri;
                    if(Platform.OS === 'ios' && !uri.startsWith("file://")){
                        this.qrCodePath = "file://" + uri;
                    }
                    this.shareToFriend();
                }
            ).catch(
                (error) => {
                    Toast.show('分享失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            );
        }

    }
    shareQRcoreToPYQ=()=>{
        if(!this.state.qrCode){
            Toast.show('二维码不存在', {duration: Toast.durations.LONG, position: Toast.positions.CENTER});
            return;
        }

        this.setState({showShare:false});
        if(this.qrView){
            captureRef(this.qrView,{
                format: "jpg",
                quality: 0.8,
                result: "tmpfile",
                snapshotContentContainer: false,
            }).then(
                (uri) => {
                    this.qrCodePath = uri;
                    if(Platform.OS === 'ios' && !uri.startsWith("file://")){
                        this.qrCodePath = "file://" + uri;
                    }
                    this.shareToPYQ();
                }
            ).catch(
                (error) => {
                    Toast.show('分享失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            );
        }

    }

    shareToFriend = () => {
        //应用注册
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled)=>{
                if(isInstalled){
                    WeChat.shareToSession({
                        type:"imageUrl",
                        title:"",
                        description:"",
                        imageUrl:this.qrCodePath ,
                    })
                        .catch((error)=>{
                            console.log(error.message)
                        });
                }else{
                    if(Platform.OS === 'android') {
                        Toast.show("没有安装微信，请您安装微信后重试！", {
                            duration: Toast.durations.SHORT,
                            position: Toast.positions.CENTER
                        });
                    }
                }
            });
    }

    shareToPYQ = () => {
        //应用注册
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled)=>{
                if(isInstalled){
                    WeChat.shareToTimeline({
                        type:"imageUrl",
                        title:"",
                        description:"",
                        imageUrl: this.qrCodePath ,
                    })
                        .catch((error)=>{
                            console.log(error.message)
                        });
                }else{
                    if(Platform.OS === 'android') {
                        Toast.show("没有安装微信，请您安装微信后重试！", {
                            duration: Toast.durations.SHORT,
                            position: Toast.positions.CENTER
                        });
                    }
                }
            });
    }


    inviteQrcodeSuccess = (status, resultCode, message, data) => {
        this.setState({
            qrCode:data,
            status:"content"
        });
    };

    inviteQrcodeError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show('获取二维码失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    componentDidMount() {
        this.loadQrcCode();
    }

    componentWillUnmount() {
    }

    loadQrcCode = ()=>{
        var user = api.d.user;
        if(user && user.code && user.promoterCode){
            this.setState({status:'loading'});
            let params = {};
            params.higherLevelCode = api.d.user.code;
            params.promoterCode = user.promoterCode;
            params.key = 'exclusiveSettled';
            params.merchantType = 'pbc';
            params.batchShare = util.getBatchShare({userId:user.id});
            getBatchId(params,(status, resultCode, message, data)=>{
                if(data){
                    api.wxmlQrcodeMapWithId(api.d.user.id,null,500,
                        "batchId="+data, MINI_PROGRAMMER_URL.invite,"wx9a08252aae00842f",this.inviteQrcodeSuccess,this.inviteQrcodeError)
                }else{
                    api.wxmlQrcodeMapWithId(api.d.user.id,null,500,
                        api.d.user.code + '$' + user.promoterCode,MINI_PROGRAMMER_URL.invite,"wx9a08252aae00842f",this.inviteQrcodeSuccess,this.inviteQrcodeError)
                }
            },(status, resultCode, message, data)=>{
                api.wxmlQrcodeMapWithId(api.d.user.id,null,500,
                    api.d.user.code + '$' + user.promoterCode,MINI_PROGRAMMER_URL.invite,"wx9a08252aae00842f",this.inviteQrcodeSuccess,this.inviteQrcodeError)
            })
        }

    }

    shareFriend = ()=>{
        var user = api.d.user;
        if(user && user.promoterCode){
            this.setState({status:'loading'});
            let params = {};
            params.higherLevelCode = api.d.user.code;
            params.promoterCode = user.promoterCode;
            params.key = 'exclusiveSettled';
            params.merchantType = 'pbc';
            params.batchShare = util.getBatchShare({userId:user.id});
            var url = MINI_PROGRAMMER_URL.invite + "?higherLevelCode="+api.d.user.code + "&promoterCode="+user.promoterCode +"&batchShare="+params.batchShare;
            getBatchId(params,(status, resultCode, message, data)=>{
                if(data){
                    url = MINI_PROGRAMMER_URL.invite +"?batchId="+data;
                }
                this.getShareUrlInfoFriend(url);
                this.setState({status:'content'});
            },(status, resultCode, message, data)=>{
                Toast.show('网络错误，请稍后再试！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                //this.getShareUrlInfoFriend(url);
                this.setState({status:'content'});
            })
        }
    }

    getShareUrlInfoFriend = (url) => {
        this.shareType = "Friend";
        var image = IndustryConstant.link_personalInvite;
        var title = Username.name(api.d.user)+"邀请开通个人专属小程序";

        this.setState({
            title:title,
            description:title,
            thumbImage:image,
            wxMinId:"gh_73fed31639fe",
            webpageUrl:url,
        });
        this.shareToFriendFinal();
    }

    shareToFriendFinal = () => {
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled)=>{
                if(isInstalled){
                    var weixinMiniProgramShareInfo = {
                        type: 'miniProgram',
                        title: this.state.title,
                        hdImageData:this.state.thumbImage,
                        thumbImage: this.state.thumbImage,
                        description: this.state.description,
                        webpageUrl: this.state.webpageUrl,
                        userName:this.state.wxMinId,
                        path:this.state.webpageUrl,
                        miniprogramType:__DEV__ ? 2 : 0   // 正式版:0，测试版:1，体验版:2
                    };
                    WeChat.shareToSession(weixinMiniProgramShareInfo)
                        .catch((error)=>{
                            console.log(error.message)
                        });
                }else{
                    Toast.show("没有安装微信，请您安装微信后重试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                }
            });
    };

    renderContentView = () => {
        var qrCode = this.state.qrCode;
        if(qrCode){
            qrCode = api.toSource(qrCode);
        }

        const rightView = <TouchableOpacity style={[styles.center, {paddingHorizontal: Display.w1(16)}]} onPress={press.onPress(()=>{
            this.setState({showShare:true})
        })} activeOpacity={0.6}>
            <Image source={require('../img/icon/share.png')} style={[{width:Display.w1(21), height:Display.w1(21)}]}/>
        </TouchableOpacity>
        return (
            <View style={[styles.container,{backgroundColor:"#f6f6f6"}]}>
                <TitleBar leftView={this.getBackView()} titleView={'邀请专属小程序'} rightView={rightView}></TitleBar>
                <ScrollView style={{flex:1}}>

                    <TouchableOpacity activeOpacity={0.9} onPress={
                        ()=>{ this.setState({showShare:true});}
                    } ref={(ref) => { this.qrView = ref; }}>
                        <Image
                            source={require('./images/inviteExclysive.jpg')}
                            style={{width:Display.w1(375),height:Display.w1(812)}}
                        ></Image>
                        <View style={[styles.line,styles.centerView,styles.absolute, {width:Display.w1(313),left:Display.w1(31),bottom:Display.w1(33)}]}>
                            <View  style={[{backgroundColor:"#ffffff",borderRadius:4,width:Display.w1(72),height:Display.w1(72)}]}>
                                {
                                    qrCode?
                                        <Image source={qrCode} style={{borderRadius:6,width:Display.w1(72),height:Display.w1(72)}}/>:
                                        <TouchableOpacity
                                            onPress={this.loadQrcCode}
                                            activeOpacity={0.8}
                                            style={[styles.centerView,{borderRadius:6,width:Display.w1(72),height:Display.w1(72)}]}>
                                            <TextView style={{fontSize:12}}>二维码为空</TextView>
                                        </TouchableOpacity>
                                }
                            </View>

                            <View style={{marginLeft:Display.w1(12)}}>
                                <TextView
                                    numberOfLines={2}
                                    style={{
                                        fontSize:14,
                                        color:"#000000",
                                        maxWidth:Display.w1(240)
                                    }}>{api.d.user ? api.d.user.nickname:''}邀请开通个人专属小程序</TextView>
                                <TextView style={{
                                    marginTop:Display.w1(6),
                                    fontSize:12,
                                    color:"#ABB1B8",
                                }}>长按识别图中二维码申请小程序</TextView>
                            </View>
                        </View>
                    </TouchableOpacity>
                </ScrollView>

                {
                    this.state.showShare ?
                        <PopupWindow onClose={()=>{this.setState({showShare:false})}} mOpacity={1} visible={this.state.showShare} backgroundColor="#40404030">
                            <View style={[styles.absolute,{bottom:0,margin:Display.w1(12), width:constant.WINDOW.width-Display.w1(24), backgroundColor:"#ffffff", borderRadius:12}]}>
                                <View style={[styles.middle,styles.center, styles.line, {width:'100%', marginTop:Display.w1(24)}]}>
                                    <TextView style={{fontSize:14, color:'#717171'}}>{'分享至'}</TextView>
                                </View>
                                <View style={[styles.line,styles.middle,styles.center,{marginTop:Display.w1(24)}]}>
                                    <TouchableOpacity onPress={this.shareFriend} activeOpacity={0.2} style={[styles.center,styles.middle,{flex:1}]}>
                                        <View style={[styles.centerView]}>
                                            <Image style={{resizeMode:'contain',width:Display.w1(32), height:Display.w1(32)}} source={ require('../img/huanxinIM/share_wechat.png') } />
                                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>微信</TextView>
                                        </View>
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={this.shareQRcoreToFriend} activeOpacity={0.2} style={[styles.center,styles.middle,{flex:1}]}>
                                        <View style={[styles.centerView]}>
                                            <Image style={{resizeMode:'contain',width:Display.w1(32), height:Display.w1(32)}} source={ require('../img/huanxinIM/sharePoster.png') } />
                                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>海报</TextView>
                                        </View>

                                    </TouchableOpacity>

                                    <TouchableOpacity  onPress={this.shareQRcoreToPYQ} activeOpacity={0.2}  style={[styles.center,styles.middle,{flex:1}]}>
                                        <View style={[styles.centerView]}>
                                            <Image style={{resizeMode:'contain',width:Display.w1(32), height:Display.w1(32)}} source={ require('../img/huanxinIM/share_pengyouquan.png') } />
                                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>朋友圈</TextView>
                                        </View>

                                    </TouchableOpacity>

                                    <TouchableOpacity onPress={this.saveImage} activeOpacity={0.2} style={[styles.center,styles.middle,{flex:1}]}>
                                        <View style={[styles.centerView]}>
                                            <Image style={{resizeMode:'contain',width:Display.w1(32), height:Display.w1(32)}} source={ require('../img/huanxinIM/share_wechat.png') } />
                                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>一键邀请</TextView>
                                        </View>
                                    </TouchableOpacity>
                                </View>
                                <TouchableOpacity style={{
                                    marginTop:Display.w1(16),
                                    borderBottomLeftRadius:12,
                                    borderBottomRightRadius:12,
                                    backgroundColor:'#ffffff'
                                }
                                }  onPress={()=>{
                                    this.setState({showShare:false});
                                }}>
                                    <View style={[styles.middle,styles.center,{height:Display.w1(56)}]}>
                                        <TextView style={{fontSize:16, color:'#323232'}}>取消</TextView>
                                    </View>
                                </TouchableOpacity>
                            </View>
                        </PopupWindow>
                        :null
                }
            </View>
        );

    }


    render(){
        return(
            <MultiView status={this.state.status} renderContentView={this.renderContentView}
            />
        )
    }

}

export default PromoterInviteExclusive;
