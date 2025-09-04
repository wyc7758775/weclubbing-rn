"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, Image, TouchableOpacity, ScrollView, CameraRoll,Platform} from 'react-native';
import styles from "./core/styles";
import Display from "./core/Display";
import NavView from "./core/NavView";
import util from "./core/util";
import constant from "./core/constant";
import api from "./core/api";
import TitleBar from "./component/TitleBar";
import {captureRef} from "react-native-view-shot";
import Toast from "react-native-root-toast";
import TextView from "./component/TextView";
import Divider from "./component/Divider";
import PopupWindow from "./component/PopupWindow";
import IndustryConstant from "./industry/IndustryConstant";
import {getBatchId} from "./core/api/commonality";
import MultiView from "./component/multiview";
var WeChat=require('react-native-wechat-lib');


class ShareInvitationPoster extends NavView {

    constructor(props) {
        super(props);
        this.type = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.type)
        {
            this.type = this.props.navigation.state.params.type;
        }
        this.state = {
            status:'content',//为了刷新界面用的字段
            // title:this.listData[this.curDynamicIndex].typeName,
            list:[],
            qrCode:"",
            showShare:false,
            scale:0.8,
        }

        this.qrCodePath = null;

    }

    saveImage = () =>{
        util.testStoragePermissions(this.saveImageCheck);
    }

    saveImageCheck = () =>{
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
        this.loadQrcCode(this.type);
    }

    componentWillUnmount() {
    }

    loadQrcCode = ()=>{
        this.setState({status:"loading"});
        var user = api.d.user;
        var type = 'b';
        if(this.type == 'business'){
            type= 'b';
        }else if(this.type == 'channel'){
            type= 'c';
        }else if(this.type == 'ultimate'){
            type= 'u';
        }
        if(user && user.code && user.promoterCode){
            this.setState({status:'loading'});
            let params = {};
            params.higherLevelCode = api.d.user.code;
            params.recommender = user.promoterCode;
            params.checkInType = this.type;
            params.batchShare = util.getBatchShare({userId:user.id});
            getBatchId(params,(status, resultCode, message, data)=>{
                if(data){
                    api.wxmlQrcodeMap(api.d.user.id,null,500,
                        "batchId="+data,"pages/tabBar_enter/settled_in/settled_in",this.inviteQrcodeSuccess,this.inviteQrcodeError)
                }else{
                    api.wxmlQrcodeMap(api.d.user.id,null,500,
                        api.d.user.code + '$' + user.promoterCode+ '$'+type,"pages/tabBar_enter/settled_in/settled_in",this.inviteQrcodeSuccess,this.inviteQrcodeError)
                }
            },(status, resultCode, message, data)=>{
                api.wxmlQrcodeMap(api.d.user.id,null,500,
                    api.d.user.code + '$' + user.promoterCode+ '$'+type,"pages/tabBar_enter/settled_in/settled_in",this.inviteQrcodeSuccess,this.inviteQrcodeError)
            })

        }

    }
    _onLayout=(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
        var scale = height/Display.w1(620);
        if(scale>1){
            scale = 1;
        }
        this.setState({scale:scale})
    }

    renderContentView = () => {
        var qrCode = this.state.qrCode;
        if(qrCode){
            qrCode = api.toSource(qrCode);
        }
        let posterImage = null;
        if (this.type == 'business') {
            posterImage = <Image source={IndustryConstant.invitationMerchant} style={{width:Display.w1(295),height:Display.w1(524)}}/>
        }else if (this.type == 'channel') {
            posterImage = <Image source={IndustryConstant.invitationChannel} style={{width:Display.w1(295),height:Display.w1(524)}}/>
        }else if (this.type == 'ultimate') {
            posterImage = <Image source={IndustryConstant.invitationUltimate} style={{width:Display.w1(295),height:Display.w1(524)}}/>
        }

        let qrCodeViewTop = Display.w1(228);
        if (this.type == 'ultimate') {
            qrCodeViewTop = Display.w1(345);
        }

        return (
            <View style={[styles.container,{backgroundColor:"#f6f6f6"}]}>
                <View onLayout={this._onLayout}  style={[styles.centerView,{flex:1,marginTop:Display.w1(15),backgroundColor:"#f4f4f4"}]}>
                    <View ref={(ref) => { this.qrView = ref; }} style={{backgroundColor:"#ffffff",width:Display.w1(295),height:Display.w1(524),transform:([{scale: this.state.scale}])}}>
                        {posterImage}
                        <View style={[styles.absolute,styles.centerView,{top:qrCodeViewTop,width:Display.w1(295)}]}>
                            <View style={[styles.centerView,{backgroundColor:"#ffffff",borderRadius:4,width:Display.w1(70),height:Display.w1(70)}]}>
                                <View style={{borderRadius:6,width:Display.w1(65),height:Display.w1(65),backgroundColor:"#ffffff"}}>
                                    <Image source={qrCode} style={{borderRadius:6,width:Display.w1(65),height:Display.w1(65)}}/>
                                </View>
                            </View>
                        </View>
                    </View>
                </View>

                <View style={{backgroundColor:"#ffffff",borderRadius:6,marginLeft:Display.w1(16),marginRight:Display.w1(16),marginBottom:Display.w1(12)}}>
                    <View style={[styles.line,styles.centerView,{margin:8}]}>
                        <TextView style={[styles.fontDeep14]}>分享邀请入驻</TextView>
                    </View>
                    <View style={[styles.line,styles.middle,styles.center,{height:100,backgroundColor:"#ffffff"}]}>
                        <TouchableOpacity onPress={this.shareQRcoreToFriend} activeOpacity={0.2} style={[styles.center,styles.middle,{flex:1}]}>
                            <View style={[styles.centerView]}>
                                <Image style={{resizeMode:'contain',width:Display.w1(32), height:Display.w1(32)}} source={ require('./img/huanxinIM/share_wechat.png') } />
                                <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>微信</TextView>
                            </View>

                        </TouchableOpacity>

                        <TouchableOpacity  onPress={this.shareQRcoreToPYQ} activeOpacity={0.2}  style={[styles.center,styles.middle,{flex:1}]}>
                            <View style={[styles.centerView]}>
                                <Image style={{resizeMode:'contain',width:Display.w1(32), height:Display.w1(32)}} source={ require('./img/huanxinIM/share_pengyouquan.png') } />
                                <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>朋友圈</TextView>
                            </View>

                        </TouchableOpacity>

                        <TouchableOpacity onPress={this.saveImage} activeOpacity={0.2} style={[styles.center,styles.middle,{flex:1}]}>
                            <View style={[styles.centerView]}>
                                <Image style={{resizeMode:'contain',width:Display.w1(32), height:Display.w1(32)}} source={ require('./img/huanxinIM/share_download.png') } />
                                <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>保存到本地</TextView>
                            </View>
                        </TouchableOpacity>

                    </View>
                    <Divider height={6} backgroundColor={"#f6f6f6"}/>
                    <TouchableOpacity onPress={this.exitView}>
                        <View style={[styles.middle,styles.center,{height:50,backgroundColor:"#ffffff"}]}>
                            <TextView style={[styles.fontNomal16]}>取消</TextView>
                        </View>
                    </TouchableOpacity>
                </View>
            </View>
        );

    }


    render(){
        return(
            <MultiView status={this.state.status}
                       renderContentView={this.renderContentView}
            />
        )
    }

}

export default ShareInvitationPoster;
