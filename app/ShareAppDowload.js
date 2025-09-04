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
var WeChat=require('react-native-wechat-lib');


class ShareAppDowload extends NavView {

    constructor(props) {
        super(props);
        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
        }
        this.state = {
            status:'',//为了刷新界面用的字段
            // title:this.listData[this.curDynamicIndex].typeName,
            list:[],
            qrCode:"",
            showShare:false,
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
        //var user = api.d.user;
        //this.setState({status:"loading"});
        //api.wechatInviteQrcode(user.code,this.inviteQrcodeSuccess,this.inviteQrcodeError);
    }

    componentWillUnmount() {
    }
    render() {
        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"分享APP"}/>
                <ScrollView>
                    <View style={{backgroundColor:"#ffffff"}}>
                        <View ref={(ref) => { this.qrView = ref; }} style={{backgroundColor:"#ffffff"}}>
                            <Image source={IndustryConstant.downAppBg} style={{width:constant.WINDOW.width,height:Display.w1(724)}}></Image>
                            <TouchableOpacity style={[styles.absolute, {bottom:Display.w1(10), right:Display.w1(33), width:Display.w1(310), height:Display.w1(300)}]} onPress={()=>{
                                this.setState({showShare:true});
                            }} onPressLong={this.saveImage}>
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>

                {
                    this.state.showShare ?
                    <PopupWindow onClose={()=>{this.setState({showShare:false})}} mOpacity={1} visible={this.state.showShare} backgroundColor="#40404030">
                        <View style={[styles.absolute,{bottom:0, width:constant.WINDOW.width, backgroundColor:"#f6f6f6", borderTopLeftRadius:8, borderTopRightRadius:8}]}>
                            <View style={[styles.middle,styles.center, styles.line, {width:'100%', marginTop:Display.w1(24)}]}>
                                <View style={{height:1, width:Display.w1(20), backgroundColor: "#cccccc", marginRight:4}}/>
                                <TextView style={{fontSize:14, color:'#717171'}}>{'快来分享吧'}</TextView>
                                <View style={{height:1, width:Display.w1(20), backgroundColor: "#cccccc", marginLeft:4}}/>
                            </View>
                            <View style={[styles.line,styles.middle,styles.center,{marginTop:Display.w1(24)}]}>
                                <TouchableOpacity activeOpacity={0.2} onPress={this.shareQRcoreToPYQ} style={[styles.center,styles.middle,{flex:1}]}>
                                    <View style={[styles.centerView]}>
                                        <Image style={{width:Display.w1(48), height:Display.w1(48)}} source={ require('./img/huanxinIM/share_pengyouquan.png') } />
                                        <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>朋友圈</TextView>
                                    </View>
                                </TouchableOpacity>
                                <TouchableOpacity activeOpacity={0.2} onPress={this.shareQRcoreToFriend} style={[styles.center,styles.middle,{flex:1}]}>
                                    <View style={[styles.centerView]}>
                                        <Image style={{width:Display.w1(48), height:Display.w1(48)}} source={ require('./img/huanxinIM/share_wechat.png') } />
                                        <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>微信好友</TextView>
                                    </View>
                                </TouchableOpacity>
                            </View>
                            <TouchableOpacity style={{marginTop:Display.w1(16)}}  onPress={()=>{
                                this.setState({showShare:false});
                            }}>
                                <View style={[styles.middle,styles.center,{height:Display.w1(56),backgroundColor:"#ffffff"}]}>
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

}

export default ShareAppDowload;
