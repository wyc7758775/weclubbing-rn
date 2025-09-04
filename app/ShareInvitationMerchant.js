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
    TouchableHighlight,
    Image,
    TouchableOpacity, DeviceEventEmitter,
} from 'react-native';
import Toast from "react-native-root-toast";
import api from "./core/api"
import styles from "./core/styles";
import Display from "./core/Display";
import TextView from "./component/TextView";
import * as Username from "./Username";
import * as press from "./core/press";
import Divider from "./component/Divider";
import ShareInvitationPoster from "./ShareInvitationPoster";
import IndustryConstant from "./industry/IndustryConstant";
import {getBatchId} from "./core/api/commonality";
import util from "./core/util";
var WeChat=require('react-native-wechat-lib');

class ShareInvitationMerchant extends Component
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
        recommender:null,
        titleString:"这是我的企业，请您加入！",
        descriptionString:"这是我的企业，诚邀您加入！",
        role:3,
        onPress:null,
    };

    props : {
        recommender:PropTypes.number,
        titleString:PropTypes.string,
        descriptionString:PropTypes.string,
        role:PropTypes.number,
        onPress:PropTypes.func,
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
        this.Cencel();
    };

    getShareId = (role) =>{
        let params = {};
        let url = "/pages/tabBar_enter/settled_in/settled_in"+"?higherLevelCode="+api.d.user.code + "&recommender="+this.props.recommender+"&checkInType="+ role;
        if(this.props.recommender && api.d.user){
            params.higherLevelCode = api.d.user.code;
            params.recommender = this.props.recommender;
            params.checkInType = role;
            let obj = {};
            obj.userId = api.d.user.id;
            let batchShare = util.getBatchShare(obj);
            params.batchShare = batchShare;
            getBatchId(params,(status, resultCode, message, data)=>{
                if(data){
                    url = "/pages/tabBar_enter/settled_in/settled_in"+"?batchId="+data;
                }else{
                    url = "/pages/tabBar_enter/settled_in/settled_in"+"?higherLevelCode="+api.d.user.code + "&recommender="+this.props.recommender+"&checkInType="+ role +"&batchShare="+batchShare;
                }
                this.getShareUrlInfoFriend(role,url);
            },(status, resultCode, message, data)=>{
                url = "/pages/tabBar_enter/settled_in/settled_in"+"?higherLevelCode="+api.d.user.code + "&recommender="+this.props.recommender+"&checkInType="+ role+"&batchShare="+batchShare;
                this.getShareUrlInfoFriend(role,url);
            })
        }
    }

    getShareUrlInfoFriend = (role,url) => {
        this.shareType = "Friend";
        var image = IndustryConstant.link_merchantInvite;
        var title = Username.name(api.d.user)+"邀请您的入驻";
        if(role == "business"){
            image = IndustryConstant.link_merchantInvite;
            title = Username.name(api.d.user)+"邀您的企业入驻"+IndustryConstant.APP_NAME_STRING;
        }else if(role == "channel"){
            title = Username.name(api.d.user)+"邀您入驻"+IndustryConstant.APP_NAME_STRING+"品牌厂家";
            image = IndustryConstant.link_channelInvite;
        }else if(role == "ultimate"){
            title = Username.name(api.d.user)+"邀您入驻"+IndustryConstant.APP_NAME_STRING+util.UltimateStringName;
            image = IndustryConstant.link_ultimateInvite;
        }

        if(this.props.recommender && api.d.user){
            this.setState({
                title:title,
                description:title,
                thumbImage:image,
                wxMinId:IndustryConstant.wxMinId,
                webpageUrl:url,
            });
            this.shareToFriend();
        }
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
            <TouchableOpacity activeOpacity={1} style={{backgroundColor: "#fff", width: Display.w1(343), borderRadius: 12}}>
                <View style={[styles.middle, styles.center, styles.line, {width: '100%', marginTop: Display.w1(8)}]}>
                    <TextView style={{fontSize: 14, color: '#37424D'}}>分享</TextView>
                </View>
                <View style={[styles.line,styles.middle,styles.center, {paddingTop:Display.w1(12), paddingBottom:Display.w1(6)}]}>
                    <TouchableOpacity activeOpacity={0.2} onPress={
                        ()=>{
                             DeviceEventEmitter.emit('NavView',{func:'navigate', name:"ShareInvitationPoster",options:{type:"business"}});
                        }
                    } style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]} >
                            <Image style={{width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/poster.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>企业海报</TextView>
                        </View>

                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.2} onPress={
                        ()=>{
                            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"ShareInvitationPoster",options:{type:"channel"}});
                        }
                    } style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]} >
                            <Image style={{width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/poster.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>品牌厂家海报</TextView>
                        </View>

                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.2} onPress={
                        ()=>{
                            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"ShareInvitationPoster",options:{type:"ultimate"}});
                        }
                    } style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]} >
                            <Image style={{width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/poster.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>{util.UltimateStringName}海报</TextView>
                        </View>

                    </TouchableOpacity>
                </View>
                <View style={[styles.line,styles.middle,styles.center, {paddingTop:Display.w1(6), paddingBottom:Display.w1(12)}]}>
                    <TouchableOpacity  onPress={press.onPress(this.getShareId,"business")} activeOpacity={0.2} style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]}>
                            <Image style={{width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/wfriend.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>企业</TextView>
                        </View>

                    </TouchableOpacity>
                    <TouchableOpacity onPress={press.onPress(this.getShareId,"channel")} activeOpacity={0.2}  style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]} >
                            <Image style={{width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/wfriend.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>品牌厂家</TextView>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={press.onPress(this.getShareId,"ultimate")} activeOpacity={0.2}  style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]} >
                            <Image style={{width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/wfriend.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>{util.UltimateStringName}</TextView>
                        </View>
                    </TouchableOpacity>
                </View>
                <View style={{height: Display.w1(10), backgroundColor: "#f6f6f6"}}/>
                <TouchableOpacity onPress={this.Cencel}>
                    <View style={[styles.middle,styles.center,{height:Display.w1(48)}]}>
                        <TextView style={[styles.fontNomal16]}>取消</TextView>
                    </View>
                </TouchableOpacity>
            </TouchableOpacity>
        );
    }
}

export default ShareInvitationMerchant;
