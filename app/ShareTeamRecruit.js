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
import IndustryConstant from "./industry/IndustryConstant";
var WeChat=require('react-native-wechat-lib');

class ShareTeamRecruit extends Component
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
        data:null,
        imgUrl:null,
        titleString:"这是我的企业，请您加入！",
        descriptionString:"这是我的企业，诚邀您加入！",
        onPress:null,
    };

    props : {
        data:any,
        imgUrl:PropTypes.string,
        titleString:PropTypes.string,
        descriptionString:PropTypes.string,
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
                        userName:IndustryConstant.wxMinAppIdMerchant,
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
    getShareUrlInfoFriend = (role) => {
        this.shareType = "Friend";

        if(this.props.data){
            var title = this.props.data.description;
            var url = "pages/tabBar_index/recruit/detail/recruit_detail"+"?id="+this.props.data.id;
            this.setState({
                title:title,
                description:title,
                thumbImage:this.props.imgUrl,
                wxMinId:IndustryConstant.wxMinAppIdMerchant, ///分享到替代程序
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
            <TouchableOpacity activeOpacity={1} style={[styles.flex,{backgroundColor:'#f4f4f4'}]}>
                <View style={[styles.line,styles.middle,styles.center,{height:100, borderTopLeftRadius:6, borderTopRightRadius:6}]}>
                    <TouchableOpacity activeOpacity={0.2} onPress={
                        ()=>{
                            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"TeamRecruitShare",options:{data:this.props.data}});
                        }
                    } style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]} >
                            <Image style={{width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/poster.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>分享海报</TextView>
                        </View>

                    </TouchableOpacity>
                    <TouchableOpacity  onPress={press.onPress(this.getShareUrlInfoFriend,"business")} activeOpacity={0.2} style={[styles.center,styles.middle,{flex:1}]}>
                        <View style={[styles.centerView]}>
                            <Image style={{width:Display.w1(28), height:Display.w1(28)}} source={ require('./img/wfriend.png') } />
                            <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>分享到微信</TextView>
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

export default ShareTeamRecruit;
