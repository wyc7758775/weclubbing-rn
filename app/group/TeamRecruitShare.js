"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, Image, TouchableOpacity, ScrollView, CameraRoll,Platform} from 'react-native';
import styles from "../core/styles";
import Display from "../core/Display";
import NavView from "../core/NavView";
import util from "../core/util";
import constant from "../core/constant";
import api from "../core/api";
import TitleBar from "../component/TitleBar";
import {captureRef} from "react-native-view-shot";
import Toast from "react-native-root-toast";
import TextView from "../component/TextView";
import Divider from "../component/Divider";
import PopupWindow from "../component/PopupWindow";
import StatusBar from "../component/StatusBar";
import StatusBarAndroid from "../component/StatusBarAndroid";
import IndustryConstant from "../industry/IndustryConstant";
var WeChat=require('react-native-wechat-lib');


class TeamRecruitShare extends NavView {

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
            scale:0.8,
        }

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

    qrCodeSuccess =(status, resultCode, message, data)=>{
        if(data){
            this.setState({qrCode:data});
        }
    }
    qrCodeError =(status, resultCode, message, data)=>{
        Toast.show('获取二维码失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    componentDidMount() {
        var user = api.d.user;
        if(this.data && this.data.id &&  user && user.code && this.data.merchant && this.data.merchant.code){
            //调用另一个接口
            api.wxmlQrcodeMapOther(api.d.user.id,this.data.merchant.code,256,
                api.d.user.code + '$' + this.data.id,"pages/tabBar_index/recruit/detail/recruit_detail",this.qrCodeSuccess,this.qrCodeError)
        }
    }

    componentWillUnmount() {
    }

    _onLayout=(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
        var scale = height/Display.w1(840);
        if(scale>1){
            scale = 1;
        }
        this.setState({scale:scale})
    }

    render() {
        var source="";
        if(this.data && this.data.jsonUrl){
            var jsonUrl = JSON.parse(this.data.jsonUrl);
            if(jsonUrl.length>0){
                for(var i =0 ;i<jsonUrl.length;i++){
                    if(jsonUrl[i].type == "image"){
                        source = jsonUrl[i].value;
                        break;
                    }
                }
            }
        }
        if(source){
            source =api.toSource(util.resizeImg(source,Display.w1(556),Display.w1(800),"fill"));
        }
        var qrCode = this.state.qrCode;
        if(qrCode){
            qrCode = api.toSource(qrCode);
        }
        var content = "";
        if(this.data && this.data.description){
            content = this.data.description;
        }
        return (
            <View onLayout={this._onLayout}  style={[styles.container]}>
                <StatusBar/>
                <StatusBarAndroid/>
                <ScrollView>
                    <View style={[styles.centerView,{backgroundColor:"#ffffff"}]}>
                        <View  ref={(ref) => { this.qrView = ref; }} style={{width:Display.w1(335),height:Display.w1(610),transform:([{scale: this.state.scale}]),backgroundColor:"#ffffff"}}>
                            <Image source={require("../img/merchant/shareJobPoster.png")} style={{resizeMode:"stretch",width:Display.w1(335),height:Display.w1(610)}}></Image>
                            <View style={[styles.absolute,styles.centerView,{top:Display.w1(35),width:Display.w1(335),height:Display.w1(413)}]}>
                                <Image source={require("../img/merchant/shareJobPosterBg.png")} style={[styles.absolute,{width:Display.w1(291),height:Display.w1(413)}]}/>
                                <View style={{width:Display.w1(278),height:Display.w1(400),backgroundColor:"#ffffff"}}>
                                    <Image source={source} style={{width:Display.w1(278),height:Display.w1(400)}}/>
                                </View>
                            </View>
                            <View style={[styles.absolute,{top:Display.w1(456),left:Display.w1(26),width:Display.w1(178)}]}>
                                <TextView numberOfLines={5} style={{color:"#ffffff",fontSize:14,fontWeight:"500"}}>{content}</TextView>
                            </View>
                            <View style={[styles.absolute,styles.centerView,{top:Display.w1(458),right:Display.w1(22),height:Display.w1(100),width:Display.w1(100),backgroundColor:"#ffffff"}]}>
                                <Image source={qrCode} style={{borderRadius:6,width:Display.w1(100),height:Display.w1(100)}}/>
                            </View>
                        </View>
                    </View>
                </ScrollView>

                <View style={[styles.absolute,{bottom:0,width:constant.WINDOW.width}]}>
                    <View style={[styles.line,styles.middle,styles.center,{width:constant.WINDOW.width,height:100,backgroundColor:"#ffffff"}]}>
                        <TouchableOpacity onPress={this.shareQRcoreToFriend} activeOpacity={0.2}  style={[styles.center,styles.middle,{flex:1}]}>
                            <View style={[styles.centerView]}>
                                <Image style={{width:Display.w1(28), height:Display.w1(28)}} source={ require('../img/wfriend.png') } />
                                <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>微信</TextView>
                            </View>

                        </TouchableOpacity>

                        <TouchableOpacity onPress={this.shareQRcoreToPYQ} activeOpacity={0.2} style={[styles.center,styles.middle,{flex:1}]}>
                            <View style={[styles.centerView]} >
                                <Image style={{width:Display.w1(28), height:Display.w1(28)}} source={ require('../img/pengyouquan.png') } />
                                <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>朋友圈</TextView>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity  onPress={this.saveImage} activeOpacity={0.2} style={[styles.center,styles.middle,{flex:1}]}>
                            <View style={[styles.centerView]} >
                                <Image style={{width:Display.w1(26), height:Display.w1(26)}} source={ require('../img/downLoadBlue.png') } />
                                <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>保存到本地</TextView>
                            </View>
                        </TouchableOpacity>

                    </View>
                    <Divider/>
                    <TouchableOpacity onPress={()=>{
                        this.exitView();
                    }} underlayColor={'#c7c7c7'}>
                        <View style={[styles.middle,styles.center,{height:50,backgroundColor:"#ffffff"}]}>
                            <TextView style={[styles.fontNomal18]}>取消</TextView>
                        </View>
                    </TouchableOpacity>
                </View>
            </View>
        );

    }

}

export default TeamRecruitShare;
