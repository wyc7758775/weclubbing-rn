'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, Platform, Image, TouchableOpacity, DeviceEventEmitter, BackHandler} from 'react-native';
import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";

import TitleBar from "../component/TitleBar";
import constant from "../core/constant";
import Display from "../core/Display";
import Html5Share from "./Html5Share";
import api from "../core/api";
import WebView from "../component/cusWebView/CusWebView";
import util from "../core/util";

const patchPostMessageFunction = function() {

    var originalPostMessage = window.postMessage;
    var patchedPostMessage = function(message, targetOrigin, transfer) {
        originalPostMessage(message, targetOrigin, transfer);
    };
    patchedPostMessage.toString = function() {
        return String(Object.hasOwnProperty).replace('hasOwnProperty', 'postMessage');
    };
    window.postMessage = patchedPostMessage;
};

const patchPostMessageJsCode = '(' + String(patchPostMessageFunction) + ')();';
const timestamp = new Date().getTime();
/**
 * 广告页的H5 跳转页面
 * 如果传递分享参数过来，支持分享，title,img,h5Url,wxUrl
 * 支持跳转到商品页面和主页,jumpType:product/merchant  ,code附带code
 */
class Html5Advert extends NavView {

    constructor(props) {
        super(props);
        this.img = null;
        this.content = null;
        this.h5Url = 0;
        this.wxUrl = null;
        var params = this.props.navigation.state.params;
        if(params){
            if(params.content){
                this.content = params.content;
            }
            if(params.img){
                this.img = params.img;
            }
            if(params.h5Url){
                this.h5Url = params.h5Url;
            }
            if(params.wxUrl){
                this.wxUrl = params.wxUrl;
            }
        }

        this.state = {
            shareShare:false,
            showWebView:false,
        }

        let source = null;

        this.navigateArr = [];
        this.navigateMap = {};
        if(this.content){
            if(this.content.html){
                this.navigateArr.push(this.content.html);
                this.navigateMap[this.content.html] = this.content.html;
            }else if(this.content.url){
                this.navigateArr.push(this.content.url);
                this.navigateMap[this.content.url] = this.content.url;
            }
        }
    }

    componentDidMount(): void {
        //监听返回键
        if(Platform.OS === 'android'){
            BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);
        }
        this.setState({showWebView:true});
    }
    componentWillUnmount(){
        if(Platform.OS === 'android'){
            BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
        }
        //this.webView = null;
    }

    onBackAndroid = () => {
        var scenes = api.d.scenes;
        if(scenes && scenes.length>0){
            if(scenes[scenes.length-1].route.routeName == "Html5Advert"){
                this.exitHtml();
                return true;
            }else{
                return false;
            }
        }
    };

    learnShare = () => {
        this.setState({shareShare:true});
    }

    rightView = () => {
        return(
            <View style={[styles.middle,styles.line,{marginRight:Display.w1( 16)}]}>
                {
                    this.img && (this.wxUrl || this.h5Url) ?
                        <TouchableOpacity style={[styles.centerView,{width:Display.w1(25),height:Display.w1(25)}]} onPress={press.onPress(this.learnShare)}>
                            <Image source={require("../img/empty/Learn_icon_share.png")} style ={{resizeMode:'contain', width:Display.w1(16),height:Display.w1(16)}}/>
                        </TouchableOpacity> : null

                }
            </View>
        );
    }

    _handlerMessage =(evt)=>{
        if(evt && evt.nativeEvent && evt.nativeEvent.data){
            try{
                let data = evt.nativeEvent.data;
                let routerType = data.split(',')[0] || ''
                let routerCode = data.split(',')[1] || ''
                if(routerType && routerCode){
                    if(routerType == "event"){
                        let options = {};
                        options.eventCode = routerCode;
                        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MerchantProduct", options:options});
                    }else if(routerType == "merchant"){
                        let options = {};
                        options.code = routerCode;
                        //DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "GuideRealEstate", options: options});
                        util.touchRouterWechat(routerCode,'home',  options);
                    }
                }

                if(data && data.indexOf('http') == 0){
                    if(!this.navigateMap[data]){
                        this.navigateArr.push(data) // todo:把web路由key放入原生的路由栈中没有意义咧,栈中指向的值都是null。对功能没有影响。暂时不删除
                        this.navigateMap[data] = data;
                    }

                }
            }catch (e) {

            }
        }
    }

    exitHtml =()=>{
        // if(this.navigateArr && this.navigateArr.length>1){
        //     if(this.webView){
        //         delete this.navigateMap[this.navigateArr[this.navigateArr.length-1]];
        //         this.navigateArr.pop();
        //         this.webView.goBack();
        //     }
        // }else{
        //     this.exitView();
        // }

        this.exitView();
    }


    closeView = () =>{
        return(
            <TouchableOpacity onPress={this.exitHtml} style={[styles.line, styles.middle,
                {
                    paddingLeft:Display.w1(16),
                    paddingRight:Display.w1(26),
                    paddingTop:Display.w1(16),
                    paddingBottom:Display.w1(16)}]}>
                <Image
                    source={require('../img/closeBt.png')}
                    style={{
                    width:Display.w1(16),
                    height:Display.w1(16),
                    resizeMode:"contain"}}
                ></Image>
            </TouchableOpacity>
        )
    }

    render() {
        let content = this.props.navigation.state.params.content;
        let source = null;
        if(content && content.html){
            // ios支付临时解决方法
            if (Platform.OS === 'ios') {
                let  url = content.html.match(/location.href='(\S*)';/)[1];
                source = {uri: url, headers: { 'Cache-Control':'cache'} };
            }else {
                source = {html:content.html, headers: { 'Cache-Control':'cache'} };
            }

        } else if(content.url){
            let urlTime = content.url;
            if(urlTime.indexOf("?")>=0){
                urlTime = urlTime + "&timestamp="+timestamp;
            }else{
                urlTime = urlTime + "?timestamp="+timestamp;
            }
            source = {uri: urlTime, headers: { 'Cache-Control':'cache'} };
        }

        let title = content.title ? content.title:'';
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.closeView()} titleView={title} rightView={this.rightView()}/>
                <View style={[styles.flex,styles.middle]}>
                    {
                        this.state.showWebView ?
                            <View>
                                {
                                    source && source.html ?
                                        <WebView
                                            ref={webView => this.webView = webView}
                                            style={[styles.flex,{width:constant.WINDOW.width,height:constant.WINDOW.height}]}
                                            source={source}
                                            allowsInlineMediaPlayback={true}
                                            mediaPlaybackRequiresUserAction={false}
                                            renderError={(e) => {
                                                if (e === 'WebKitErrorDomain') {
                                                    return
                                                }
                                            }}
                                            useWebKit={true}
                                            originWhitelist={['*']}
                                            injectedJavaScript={patchPostMessageJsCode}
                                            onMessage={(event) => this._handlerMessage(event)}
                                        />
                                        :
                                        <WebView
                                            injectedJavaScript={patchPostMessageJsCode}
                                            ref={webView => this.webView = webView}
                                            useWebKit={true}
                                            originWhiteList={["*"]}
                                            onMessage={(event) => this._handlerMessage(event)}
                                            style={[styles.flex,{width:constant.WINDOW.width,height:constant.WINDOW.height}]}
                                            source={source}/>
                                }
                            </View>:null
                    }

                </View>
                {
                    this.state.shareShare && this.img && (this.wxUrl || this.h5Url) ?
                        <TouchableOpacity style = {[styles.absolute,{height:'100%', width:'100%',  backgroundColor:"#40404070"}]}  mOpacity={1} onPress={()=>{this.setState({shareShare:false})}}>
                            <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>
                                <Html5Share wxUrl={this.wxUrl} H5Url={this.h5Url} imgUrl={this.img} titleString={title ? title:'掌创人生精准营销工具'} onPress={()=>{this.setState({shareShare:false})}}/>
                            </View>
                        </TouchableOpacity>: null
                }
            </View>
        );

    }

}

export default Html5Advert;
