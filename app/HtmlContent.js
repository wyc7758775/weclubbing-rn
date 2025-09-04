'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    Platform,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    Dimensions
} from 'react-native';

import styles from "./core/styles";
import NavView from './core/NavView';
import press from "./core/press";

import TitleBar from "./component/TitleBar";
import constant from "./core/constant";
import api from "./core/api";
import Toast from "react-native-root-toast";
import Display from "./core/Display";
import MusicRotate from "./card/MusicRotate";
import WebView from "./component/cusWebView/CusWebView"

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;
class HtmlContent extends NavView {

    constructor(props) {
        super(props);
        var  content = this.props.navigation.state.params.content;
        this.orderNum = null;
        this.gpsdata=null;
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

        this.onMessageFunc = null;
        if(this.props.navigation.state.params && this.props.navigation.state.params.onMessageFunc){
            this.onMessageFunc = this.props.navigation.state.params.onMessageFunc;
        }

        // this.header = { //header中不能有"_"
        //     'xxxxx':'testing', //right
        //     'xxx-xxx':'native', //right
        //     'xxx_xxx':'native', //fail
        // };
    }

    componentDidMount() {
        if(this.orderNum){
            this.interval = setInterval(this.checkOrder,500);
            this.orderPayEnd = false;
        }

    }

    componentWillUnmount(){
        // 移除监听
        if(this.interval){
            clearInterval(this.interval);
        }
        if(this.callback){
            this.callback();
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

    checkOrder = () =>{
        if(this.orderNum){
            //判断是否是自己的当前页
            var scenes = api.d.scenes;
            if(scenes && scenes.length>0){
                if(scenes[scenes.length-1].route.routeName == "HtmlContent"){
                    api.biz_user_settlement_info(this.orderNum,this.checkOrderSuccess,this.checkOrderError);
                }
            }
        }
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

    onMessage = (data) => {
        this.onMessageFunc && this.onMessageFunc(data);
    }

    render() {

        let content = this.props.navigation.state.params.content;
        let source = null;
        let html = 'null';

        if(content && content.html){
            // ios支付临时解决方法
            if (Platform.OS === 'ios') {
                let  url = content.html.match(/location.href='(\S*)';/)[1];
                source = {uri: url};
            }else {
                source = {html:content.html};
            }

        } else if(content.url){
            source = {uri: content.url};
        }

        var title = "";
        if(content && content.title){
            title = content.title;
        }
        let gpsstatus=false;
        if(this.gpsdata && this.gpsdata.address && this.gpsdata.lng && this.gpsdata.lat){
            gpsstatus=true;
        }
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={title}/>
                <View style={[styles.flex,styles.middle]}>
                    {
                        source && source.html ?
                            <WebView
                                style={[styles.flex,{width:constant.WINDOW.width,height:constant.WINDOW.height}]}
                                source={source}
                                allowFileAccess={true}
                                originWhitelist={['*']}
                                javaScriptEnabled={true}
                                allowsInlineMediaPlayback={true}
                                mediaPlaybackRequiresUserAction={false}
                                renderError={ (e) => {
                                if (e === 'WebKitErrorDomain') {
                                    return
                                }}}
                                nativeConfig={
                                    {
                                        props: {
                                            backgroundColor: '#ffffff',
                                            height:screenH,
                                        }
                                    }
                                }
                                onMessage={this.onMessage}/>
                            :
                            <WebView
                                style={[styles.flex,{width:constant.WINDOW.width,height:constant.WINDOW.height}]}
                                source={source}
                                allowFileAccess={true}
                                originWhitelist={['*']}
                                javaScriptEnabled={true}
                                allowsInlineMediaPlayback={true}
                                mediaPlaybackRequiresUserAction={false}
                                nativeConfig={
                                    {
                                        props: {
                                            backgroundColor: '#ffffff',
                                            height:screenH,
                                        }
                                    }
                                }
                                onMessage={this.onMessage}/>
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
                               source={require("./img/folder/gps.png")}/>
                    </TouchableOpacity>
                </View>:null
                }
            </View>
        );

    }

}

export default HtmlContent;
