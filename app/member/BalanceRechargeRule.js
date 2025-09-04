'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, Image, TouchableOpacity, Dimensions, PixelRatio, Platform, BackHandler,DeviceEventEmitter} from 'react-native';

var RNFS = require('react-native-fs');

import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";
import api from "../core/api"
import Display from "../core/Display";
import UserView from "../core/UserView";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import ArrowLeft from "../component/ArrowLeft";
import IndustryConstant from "../industry/IndustryConstant";
import WebView from "../component/cusWebView/CusWebView";

//预充值规则说明
class BalanceRechargeRule extends NavView {

    constructor(props) {
        super(props);

        //入驻方法回调
        this.sureFunc = null;
        var params = this.props.navigation.state.params;
        if (params && params.sureFunc != null && params.sureFunc != undefined){
            this.sureFunc = params.sureFunc;
        }

        //确定文案
        this.sureText = '下一步';
        if (params && params.sureText !== null && params.sureText !== undefined){
            this.sureText = params.sureText;
        }
        this.state = {
            status:'content',
        }
    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    btnSubmit = () => {
        if (this.sureFunc) {
            this.sureFunc();
        }
        this.exitView();
    }

    getMyBackView = () => {
        return this.createPressView(<ArrowLeft/>, this.exitView);
    };

    renderContentView = () => {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getMyBackView()} titleView={'预充值规则'}/>
                <View style={{backgroundColor:'#f6f6f6', flex:1}}>
                    <WebView ref={(ref)=>{this.webView = ref}} source={api.toSource(IndustryConstant.RechargeRule)}/>
                </View>
                <View style={{height:1, backgroundColor:'#eee'}}/>
                <View style={[styles.centerView, styles.line, {height:Display.w1(71)}]}>
                    {
                        this.sureFunc ?
                            <TouchableOpacity style={[styles.centerView, {marginLeft:Display.w1(23), height:Display.w1(44), width:Display.w1(160), backgroundColor:global_mainColor.mainColor, borderRadius:22}]} onPress={press.onPress(this.btnSubmit)}>
                                <TextView style={{fontSize:14, color:'#fff'}}>{this.sureText}</TextView>
                            </TouchableOpacity>
                            :null
                    }
                </View>
            </View>
        );
    }

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView view={this.renderView} />
        );
    }


}

export default BalanceRechargeRule;
