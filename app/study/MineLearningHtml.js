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
import api from "../core/api";
import Display from "../core/Display";
import util
    from "../core/util";
import LearningShare
    from "../share/LearningShare";
import Loading
    from "../component/multiview/Loading";
import ImageCache
    from "../component/ImageCache";
import ShareModule
    from "../component/shareModule";
import {getResImageInLearning} from "../component/shareModule/assets/util";
import WebView from "../component/cusWebView/CusWebView"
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
class MineLearningHtml extends NavView {

    constructor(props) {
        super(props);
        var  content = this.props.navigation.state.params.content;
        this.orderNum = null;
        this.gpsdata=null;
        this.shareData=null;
        this.content = null;
        this.levelPage = 0;
        this.typePage = null;
        if(this.props.navigation.state.params && this.props.navigation.state.params.content && this.props.navigation.state.params.content.data){
            this.shareData = this.props.navigation.state.params.content.data;
            if(this.props.navigation.state.params.content.levelPage){
                this.levelPage = this.props.navigation.state.params.content.levelPage;
            }

        }
        if(this.props.navigation.state.params && this.props.navigation.state.params.content){
            this.content = this.props.navigation.state.params.content;
        }

        if(this.props.navigation.state.params && this.props.navigation.state.params.content && this.props.navigation.state.params.content.orderNum){
            this.orderNum = this.props.navigation.state.params.content.orderNum;
        }
        if(this.props.navigation.state.params && this.props.navigation.state.params.content && this.props.navigation.state.params.content.gpsdata){
            this.gpsdata = this.props.navigation.state.params.content.gpsdata;
        }
        this.callback = null;
        if(this.props.navigation.state.params && this.props.navigation.state.params.callback){
            this.callback = this.props.navigation.state.params.callback;
        }

        if(this.props.navigation.state.params && this.props.navigation.state.params.content.typePage){
            this.typePage = this.props.navigation.state.params.content.typePage;
        }

        if(this.shareData){
            this.shareData.canGoBack = false;
        }
        this.currentData = {};
        this.currentData.icon = this.shareData && this.shareData.icon ? this.shareData.icon:'';
        this.currentData.url = this.content && this.content.url ? this.content.url:'';
        this.currentData.title = this.content && this.content.title ? this.content.title:'';
        this.currentData.id = this.shareData ? this.shareData.id :'';
        this.currentData.media = this.shareData.media ? this.shareData.media :'';
        this.currentData.reading = this.shareData.reading ? this.shareData.reading :'';
        this.currentData.canGoBack = false;
        let merchantData = null;
        if (this.shareData.toMerchantIndex && this.shareData.toMerchantIndex != undefined) {
            try{
                merchantData = JSON.parse(this.shareData.toMerchantIndex);
            }catch (e) {}
        }
        this.currentData.merchantCode = merchantData &&  merchantData.merchantCode ? merchantData.merchantCode : '';
        this.currentData.userId = merchantData &&  merchantData.userId ? merchantData.userId : '';
        this.currentData.cover = merchantData &&  merchantData.cover ? merchantData.cover : '';
        this.initData = this.currentData;

        let level = 0;
        if(this.currentData && this.currentData.url &&  this.currentData.url.indexOf('learningClassify')>0){
            level = 1;
        }
        this.state = {
            liveLoding:true,
            shareLearning:false,
            shareData:this.currentData,
            key:100,
            share:level,
        }


    }

    componentDidMount() {
        this.interval = setTimeout(this.checkLoading,4000);
        //监听返回键
        if(Platform.OS === 'android'){
            BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);
        }
    }

    componentWillUnmount(){
        // 移除监听
        if(this.interval){
            clearTimeout(this.interval);
        }
        if(this.callback){
            this.callback();
        }
        if(Platform.OS === 'android'){
            BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
        }
    }

    onGpsPress= () => {
        if(this.gpsdata && this.gpsdata.address && this.gpsdata.lng && this.gpsdata.lat){
            let address=this.gpsdata.address.replace(/\s/g,"");
            let lng=parseFloat(this.gpsdata.lng);
            let lat=parseFloat(this.gpsdata.lat);
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"LocationFullScreen",options:{location:{lng:lng, lat:lat, addr:address, name:"定位导航"}}});
        }
    }

    checkLoading = () =>{
        this.setState({liveLoding:false});
        // if(this.orderNum){
        //     //判断是否是自己的当前页
        //     var scenes = api.d.scenes;
        //     if(scenes && scenes.length>0){
        //         if(scenes[scenes.length-1].route.routeName == "HtmlContent"){
        //             api.biz_user_settlement_info(this.orderNum,this.checkOrderSuccess,this.checkOrderError);
        //         }
        //     }
        // }
    }

    //支付成功自动关闭当前页
    checkOrderSuccess = (status, resultCode, message, data) =>{
        if(data && !this.orderPayEnd){
            if(data.status == 4){
                this.orderPayEnd = true;
                if(this.interval){
                    clearInterval(this.interval);
                }
                this.exitView();
            }else if(data.status == 5){
                this.orderPayEnd = true;
                if(this.interval){
                    clearInterval(this.interval);
                }
                this.exitView();
            }
        }
    }

    checkOrderError = (status, resultCode, message, data) =>{
        //Toast.show('支付失败，'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    learnShare = () => {
        this.setState({shareLearning:true});
    }

    gotoIntoTheShop = () => {
        const { shareData } = this.state;
        if (shareData && shareData.userId && shareData.merchantCode){
            //DeviceEventEmitter.emit('NavView',{func:'navigate', name:"GuideRealEstate", options:{userId:shareData.userId, code:shareData.merchantCode}});
            util.touchRouterWechat(shareData.merchantCode,'home',  {userId:shareData.userId, code:shareData.merchantCode});
        }
    }

    rightView = () => {
        return(
            <View style={[styles.middle,styles.line,{marginRight:Display.w1( 16)}]}>
                {/*{*/}
                {/*    this.state.shareData && this.state.shareData.merchantCode && this.state.shareData.merchantCode != '' ?*/}
                {/*        <TouchableOpacity style={[styles.centerView,{width:Display.w1(25),height:Display.w1(25),marginRight:Display.w1( 12)}]} onPress={()=>{this.gotoIntoTheShop()}}>*/}
                {/*            <Image source={require("../img/merchant/mHomeIcon.png")} style ={{width:Display.w1(19),height:Display.w1(20),tintColor: "#37424D"}}/>*/}
                {/*        </TouchableOpacity> : null*/}
                {/*}*/}
                {
                    this.state.shareData ?
                        <TouchableOpacity style={[styles.centerView,{width:Display.w1(25),height:Display.w1(25),marginRight:Display.w1( 12)}]} onPress={()=>{util.getCustomerMessage(this.state.shareData);}}>
                            <Image source={require("../img/empty/Learn_icon_service.png")} style ={{resizeMode:'contain', width:Display.w1(20),height:Display.w1(20)}}/>
                        </TouchableOpacity> : null
                }
                {
                    this.state.share ?
                        <TouchableOpacity style={[styles.centerView,{width:Display.w1(25),height:Display.w1(25)}]} onPress={press.onPress(this.learnShare)}>
                            <Image source={require("../img/empty/Learn_icon_share.png")} style ={{resizeMode:'contain', width:Display.w1(16),height:Display.w1(16)}}/>
                        </TouchableOpacity> : null

                }
            </View>
        );
    }

    onBackAndroid = () => {
        var scenes = api.d.scenes;
        if(scenes && scenes.length>0){
            if(scenes[scenes.length-1].route.routeName == "MineLearningHtml"){
                if(this.currentData && this.currentData.canGoBack && this.levelPage){
                    if(this.webView){
                        let key = this.state.key +1;
                        //this.webView.goBack();
                        this.currentData = null;
                        this.setState({shareData:this.initData,key:key,share:0});
                        return true;
                    }
                }
                return false;
            }else{
                return false;
            }
        }
    };

    onNavigationStateChange = (e) => {
        if(e){
            // console.warn(e)
            // this.currentData.url = e.url ? e.url:this.currentData.url;
            // this.currentData.title = e.title ? e.title:this.currentData.title;
            // this.currentData.canGoBack = e.canGoBack;
        }
    }

    _handlerMessage =(evt)=>{
        this.setState({liveLoding:false})
        // console.warn(evt,evt.nativeEvent,evt.nativeEvent.data)
        if(evt && evt.nativeEvent && evt.nativeEvent.data){
            try{
                let data = JSON.parse(evt.nativeEvent.data);
                let d = {};
                d.id = data.id ? data.id:null;
                d.title = data.title? data.title:'';
                d.url = data ? util.jumpHTMLDetail(data):'';
                d.icon = data.icon ? data.icon :'';
                d.media = data.media ? data.media :'';
                d.reading = data.reading ? data.reading :'';
                //取商家code，跳转商家主页
                let merchantData = null;
                if (data.toMerchantIndex && data.toMerchantIndex != undefined) {
                    merchantData = JSON.parse(data.toMerchantIndex);
                }
                d.merchantCode = merchantData &&  merchantData.merchantCode ? merchantData.merchantCode : '';
                d.userId = merchantData &&  merchantData.userId ? merchantData.userId : '';
                d.cover = merchantData &&  merchantData.cover ? merchantData.cover : '';
                //不是平台文章不分享到小程序，因为打不开
                if(data && data.media && data.isWeb && data.media == 'editor' && data.isWeb == 1){
                    d.shareWxMin = false;
                }else{
                    d.shareWxMin = true;
                }
                this.currentData = d;
                if(this.shareData && data.id && this.shareData.id != data.id){
                    this.currentData.canGoBack = true;
                }

                let level = 0;
                if(d && d.url && d.url.indexOf('learningClassify')>0){
                    level = 1;
                }
                this.setState({shareData:d,share:level});
            }catch (e) {

            }
        }


    }

    exitHtml =()=>{
        if(this.currentData && this.currentData.canGoBack && this.levelPage){
            if(this.webView){
                let key = this.state.key +1;
                //this.webView.goBack();
                this.currentData = null;
                this.setState({shareData:this.initData,key:key,share:0});
            }
        }else{
            this.exitView();
        }
    }

    render() {

        let content = this.props.navigation.state.params.content;
        let source = null;
        let html = 'null';

        if(content && content.html){
            // ios支付临时解决方法
            if (Platform.OS === 'ios') {
                let  url = content.html.match(/location.href='(\S*)';/)[1];
                source = {uri: url, headers: { 'Cache-Control':'cache'} };
            }else {
                source = {html:content.html, headers: { 'Cache-Control':'cache'} };
            }

        } else if(content.url){
            source = {uri: content.url, headers: { 'Cache-Control':'cache'} };
        }

        var title = "";
        if(content && content.title){
            title = content.title;
        }
        if(this.state.shareData && this.state.shareData.title){
            title = this.state.shareData.title;
        }
        let gpsstatus=false;
        if(this.gpsdata && this.gpsdata.address && this.gpsdata.lng && this.gpsdata.lat){
            gpsstatus=true;
        }
        let shareImag = '';
        if (this.shareData && this.shareData.icon) {
            shareImag = getResImageInLearning(this.state.shareData.icon) // 分享使用到的图片
        }

        let arrayWx = [ '朋友圈', '链接' ];
        if( this.state.shareData && this.state.shareData.shareWxMin ){
            arrayWx = [ '微信', '朋友圈', '链接' ];
        }
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView(this.exitHtml)} rightView={this.rightView()}/>
                <View style={[styles.flex,styles.middle]}>
                    {
                        this.state.shareData && this.state.shareData.merchantCode && this.state.shareData.merchantCode && this.state.shareData.cover != '' ?
                            <TouchableOpacity onPress={()=>{this.gotoIntoTheShop()}}>
                                <View>
                                    <ImageCache style={{ resizeMode: 'cover' }} width={constant.WINDOW.width} height={80} source={api.toSource(this.state.shareData.cover)}/>
                                </View>
                            </TouchableOpacity> : null
                    }
                    {
                        source && source.html ?
                            <WebView
                            onLoadEnd={()=>{
                                if(this.state.liveLoding){
                                    this.setState({liveLoding:false})
                                }
                            }
                            } key={'id_webview'+ this.state.key} ref={webView => this.webView = webView} style={[styles.flex,{width:constant.WINDOW.width,height:constant.WINDOW.height}]} source={source} allowsInlineMediaPlayback={true} mediaPlaybackRequiresUserAction={false}  renderError={(e) => {
                                if (e === 'WebKitErrorDomain') {
                                    return
                                }
                            }}
                            mixedContentMode={'compatibility'}
                            onNavigationStateChange={e => this.onNavigationStateChange(e)}
                            originWhitelist={['*']}
                            injectedJavaScript={patchPostMessageJsCode}
                            onMessage={(event) => this._handlerMessage(event)}
                            />
                            :
                            <WebView
                            onLoadEnd={()=>{
                                if(this.state.liveLoding){
                                    this.setState({liveLoding:false})
                                }
                            }}
                            mixedContentMode={'compatibility'}
                            key={'id_webview'+ this.state.key}
                            injectedJavaScript={patchPostMessageJsCode}
                            ref={webView => this.webView = webView}
                            onMessage={(event) => this._handlerMessage(event)}
                            onNavigationStateChange={e => this.onNavigationStateChange(e)}
                            style={[styles.flex,{width:constant.WINDOW.width,height:constant.WINDOW.height}]}
                            allowsInlineMediaPlayback={true}
                            mediaPlaybackRequiresUserAction={false}
                            source={source}
                            />
                    }
                </View>
                { gpsstatus?<View style={[styles.absolute, styles.line, {
                    top: Platform.OS == "ios" && constant.WINDOW.height > 800 ? 100 : 70,
                    right: 20,
                    width: constant.WINDOW.width,
                    height: Display.w1(41)
                }]}>
                    <View style={styles.flex}/>
                    <TouchableOpacity activeOpacity={1} onPress={press.onPress(this.onGpsPress)}
                                      style={[styles.centerView, {
                                          width: Display.w1(41),
                                          height: Display.w1(41),
                                      }]}>
                        <Image style={{width: Display.w1(23), height: Display.w1(23), resizeMode: 'stretch'}}
                               source={require("../img/folder/gps.png")}/>
                    </TouchableOpacity>
                </View>:null
                }
                {/*{*/}
                {/*    this.state.shareLearning && this.state.shareData && this.state.shareData.id && this.state.shareData.url?*/}
                {/*        <TouchableOpacity style = {[styles.absolute,{height:'100%', width:'100%',  backgroundColor:"#40404070"}]}  mOpacity={1} onPress={()=>{this.setState({shareLearning:false})}}>*/}
                {/*            <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>*/}
                {/*                <LearningShare id={this.state.shareData.id} type={'href'} url={this.state.shareData.url} titleString={this.state.shareData.title?this.state.shareData.title:'学习园地'}  imgUrl={this.state.shareData.icon} shareData={this.state.shareData}*/}
                {/*                               onPress={()=>{this.setState({shareLearning:false})}}/>*/}
                {/*            </View>*/}
                {/*        </TouchableOpacity>: null*/}
                {/*}*/}
                {
                    this.state.shareLearning && this.state.shareData ?
                        <ShareModule
                            titleString={'学习园地'}
                            descriptionString={this.state.shareData.title}
                            imgUrl={shareImag}
                            isShow={this.state.shareLearning}
                            type={'learning_voice'}
                            data={{
                                title: this.state.shareData.title,
                                id: this.state.shareData.id,
                                data: this.state.shareData
                            }}
                            bottomArray={arrayWx}
                            cancle={() => this.setState({ shareLearning: false })} />: null
                }
                {
                    this.state.liveLoding ?
                        <Loading key="content_loading"
                                 borderRadius={5}
                                 indicatorColor={'#fff'}
                                 containerBgColor={'#fff'}
                                 backColor={'#525758aa'}
                                 loadingHint={'加载中...'}
                        /> : null
                }
            </View>
        );

    }

}

export default MineLearningHtml;
