import React,{Component} from "react";
import {View,Image,TouchableOpacity,TouchableWithoutFeedback,TouchableHighlight,Platform} from "react-native";

import Toast from "react-native-root-toast";
import styles from "../core/styles";
import api from "../core/api";
import TextView from "./TextView";
import press from '../core/press';
import * as Display from "../core/Display";
import IndustryConstant from "../industry/IndustryConstant";

var WeChat=require('react-native-wechat-lib');

class WeChatShare extends Component<{}> {

    constructor(props) {
        super(props);
        //WeChat.registerApp(api.d.wxAppId);
    }

    static defaultProps = {
        title:"",
        description:"",
        thumbImage:"",
        webpageUrl:"",
        imageUrl:"",
        isImage:false,
        onPress:null,
    };

    props : {
        title:PropTypes.string,
        description:PropTypes.string,
        thumbImage:PropTypes.string,
        webpageUrl:PropTypes.string,
        imageUrl:PropTypes.string,
        isImage:PropTypes.bool,
        thumbImage:PropTypes.string,
        onPress:PropTypes.func,
    };

    shareToFriend = () => {
        if(this.props.onPress){
            this.props.onPress();
        }
        var imageUrl = this.props.imageUrl;
        if(Platform.OS === 'ios' && imageUrl && !imageUrl.startsWith("file://")){
            imageUrl = "file://" + imageUrl;
        }
        //应用注册
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled)=>{
            if(isInstalled){
                if(this.props.isImage ){
                    WeChat.shareToSession({
                        type:"imageUrl",
                        title:this.props.title,
                        description:this.props.description,
                        imageUrl:imageUrl,
                    })
                        .catch((error)=>{
                            console.log(error.message)
                        });
                }else{
                    WeChat.shareToSession({
                        type:"news",
                        title:this.props.title,
                        description:this.props.description,
                        webpageUrl:this.props.webpageUrl,
                        thumbImage:this.props.thumbImage,
                    })
                        .catch((error)=>{
                            console.log(error.message)
                        });
                }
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
        if(this.props.onPress){
            this.props.onPress();
        }
        var imageUrl = this.props.imageUrl;
        if(Platform.OS === 'ios' && imageUrl && !imageUrl.startsWith("file://")){
            imageUrl = "file://" + imageUrl;
        }
        //应用注册
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled)=>{
                if(isInstalled){
                    if(this.props.isImage ){
                        WeChat.shareToTimeline({
                            type:"imageUrl",
                            title:this.props.title,
                            description:this.props.description,
                            imageUrl: imageUrl,
                        })
                            .catch((error)=>{
                                console.log(error.message)
                            });
                    }else{
                        WeChat.shareToTimeline({
                            type:"news",
                            title:this.props.title,
                            description:this.props.description,
                            webpageUrl:this.props.webpageUrl,
                            thumbImage:this.props.thumbImage,
                        })
                            .catch((error)=>{
                                console.log(error.message)
                            });
                    }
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

    render() {
        return(
            <TouchableOpacity style={[styles.container]} activeOpacity={1}>
                <View style={[styles.middle,styles.center,{height:30, backgroundColor:'#eff0f4'}]}>
                    <TextView style={{fontSize:16, color:'#848484'}}>分享到</TextView>
                </View>
                <View style={[styles.line,styles.middle,styles.center,{height:100,backgroundColor:'#eff0f4'}]}>
                    <View style={[styles.center,styles.middle,{flex:1}]}>
                        <TouchableOpacity style={[styles.centerView, {width:'70%', height:'100%'}]} activeOpacity={0.7} onPress={press.onPress(this.shareToFriend)}>
                            <Image style={{width:Display.w1(28), height:Display.w1(28)}} source={ require('../img/wfriend.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>微信</TextView>
                        </TouchableOpacity>
                    </View>
                    <View style={[styles.center,styles.middle,{flex:1}]}>
                        <TouchableOpacity style={[styles.centerView, {width:'70%', height:'100%'}]} activeOpacity={0.7} onPress={press.onPress(this.shareToPYQ)}>
                            <Image style={{width:Display.w1(28), height:Display.w1(28)}} source={ require('../img/pengyouquan.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>朋友圈</TextView>
                        </TouchableOpacity>
                    </View>
                </View>
                <TouchableHighlight underlayColor={'#c7c7c7'} onPress={press.onPress(this.Cencel)}>
                    <View style={[styles.middle,styles.center,{height:50}]}>
                        <TextView style={{fontSize:20, color:'#0e0e0e'}}>取消</TextView>
                    </View>
                </TouchableHighlight>
            </TouchableOpacity>
        )
    }

}

export default WeChatShare;
