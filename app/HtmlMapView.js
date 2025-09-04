'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, Platform, Image, TouchableOpacity, DeviceEventEmitter, BackHandler} from 'react-native';

import styles from "./core/styles";
import NavView from './core/NavView';
import constant from "./core/constant";
import PropTypes from "prop-types";
import Display from "./core/Display";
import press from "./core/press";
import api from "./core/api";
import WebView from "./component/cusWebView/CusWebView";
/**
 * html 地图
 */
class HtmlMapView extends NavView {

    constructor(props) {
        super(props);
        //this.gpsdata=null;
        //this.content=null;
        // if(this.props.navigation.state.params  && this.props.navigation.state.params.location){
        //     this.gpsdata = this.props.navigation.state.params.location;
        // }
        // if(this.props.navigation.state.params  && this.props.navigation.state.params.content){
        //     this.content = this.props.navigation.state.params.content;
        // }
    }
    static defaultProps = {
        location:null,
        onClose:null,
        curOrt:'PORTRAIT', //默认竖屏 //LANDSCAPE
    };

    props : {
        location:any,
        onClose:any,
        curOrt:PropTypes.string,
    };
    onClose = () => {
        if(this.props.onClose){
            this.props.onClose();
        }
    }
    componentDidMount() {
        BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);
    }
    componentWillUnmount(){
        BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
    }
    onBackAndroid(){

    }

    //传参数到html
    bootstrapJS() {
        const data = { lng:this.props.location.lng,lat:this.props.location.lat}
        return `initdata(${JSON.stringify(data)})`
    }

    render() {
        let winWidth = this.props.curOrt == 'PORTRAIT' ? constant.WINDOW.width : constant.WINDOW.height;
        let winHeight=this.props.curOrt == 'PORTRAIT'?constant.WINDOW.height*5/7:constant.WINDOW.height;
        return (
            <View style={[styles.container,{backgroundColor:"transparent"}]}>
                <View style={[styles.line,{backgroundColor:"transparent"}]}>
                    <View style={styles.flex}/>
                    <View style={[styles.middle,{marginRight:Display.w1(20)}]}>
                        <TouchableOpacity onPress={press.onPress(this.onClose)} style={[styles.centerView,{width:Display.w1(30),height:Display.w1(30),borderRadius:Display.w1(15),backgroundColor:'rgba(26,26,26,0.44)'}]}>
                            <View style={[styles.line,styles.centerView]}>
                                <Image source={require("./img/huanxinIM/home-close.png")} style ={{width:Display.w1(16),height:Display.w1(16)}}/>
                            </View>
                        </TouchableOpacity>
                    </View>
                    {/*<TouchableOpacity style={[styles.centerView,{marginRight:Display.w1(10),borderRadius:Display.w1(15),backgroundColor:'rgba(26,26,26,0.44)'}]} onPress={press.onPress(this.onClose)}>*/}
                    {/*    <Image style={{width: Display.w1(30),height: Display.w1(30),resizeMode:'cover'}} source={require("./img/huanxinIM/home-close.png")}/>*/}
                    {/*</TouchableOpacity>*/}
                </View>
                <View style={[styles.flex,styles.middle]}>
                    <WebView ref={(ref)=>{this.webView = ref}} style={[styles.flex,{width:winWidth,height:winHeight}]} source={api.toSource('https://oss.vicpalm.com/static/htmlmapview/mapview.html')} renderError={ (e) => {
                        if (e === 'WebKitErrorDomain') {
                            return
                        }
                    }
                    } originWhitelist={['*']} javaScriptEnabled={true} injectedJavaScript={this.bootstrapJS()}/>
                </View>

            </View>
        );

    }

}

export default HtmlMapView;
