'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View,Image,Platform} from 'react-native';

import Toast from "react-native-root-toast";

import press from "./core/press";
import api from "./core/api";
import styles from "./core/styles";
import storage from "./core/storage";
import NavView from './core/NavView';

import MultiView from "./component/multiview";
import TitleBar from "./component/TitleBar";
import Display from "./core/Display";
import DeviceInfo from "react-native-device-info/deviceinfo";
import TextView from "./component/TextView";
import IndustryConstant from "./industry/IndustryConstant";
class HelpVersion extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
        };

        this.version = DeviceInfo.getVersion();
        this.codeVersion = DeviceInfo.getAPILevel();
    }

    renderContentView = () => {
        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView="版本说明"/>
                <View style={[styles.centerView,{marginTop:Display.w1(50),marginRight:Display.w1(15),marginLeft:Display.w1(15)}]}>
                    <Image source={IndustryConstant.logo} style={{resizeMode:'contain',width:Display.w1(136)}}></Image>
                    <View style={[styles.line,styles.middle,{marginTop:Display.w1(50)}]}>
                        <Image source={require("./img/setting/icon_version_black_20px.png")} style={{width:Display.w1(18),height:Display.w1(18)}}></Image>
                        <TextView style={[styles.fontDeep14,{marginLeft:Display.w1(6)}]}>软件版本为：{this.version}</TextView>
                    </View>
                    {
                        Platform.OS === 'android'?
                            <View style={[styles.line,styles.middle,{marginTop:Display.w1(20)}]}>
                                <Image source={require("./img/setting/icon_phone_black_20px.png")} style={{width:Display.w1(18),height:Display.w1(18)}}></Image>
                                <TextView style={[styles.fontDeep14,{marginLeft:Display.w1(6)}]}>手机系统版本为：{this.codeVersion}</TextView>
                            </View>:null
                    }
                </View>
            </View>
        );
    };

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }

}

export default HelpVersion;