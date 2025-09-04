'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, Dimensions, PixelRatio, Platform, BackHandler,DeviceEventEmitter} from 'react-native';

var RNFS = require('react-native-fs');

import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";
import api from "../core/api"
import Display from "../core/Display";
import UserView from "../core/UserView";
import util from "../core/util";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import ArrowLeft from "../component/ArrowLeft";
import CorporateAccountInformation from "./CorporateAccountInformation";
import ShareModule from "../component/shareModule/index";

import * as operaFile from "../huanxinim/operaFile";
import ShareWechat from "../component/shareModule/ShareWechat";
import IndustryConstant from "../industry/IndustryConstant";
import WebView from "../component/cusWebView/CusWebView";
const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

//入驻资费协议展示页面
class MerchantEnterProtocol extends NavView {

    constructor(props) {
        super(props);

        //入驻方法回调
        this.checkinFunc = null;
        var params = this.props.navigation && this.props.navigation.state && this.props.navigation.state.params;
        if (params && params.checkinFunc != null && params.checkinFunc != undefined){
            this.checkinFunc = params.checkinFunc;
        }

        //是否有资费协议
        this.protocol = null;
        if (params && params.protocol !== null && params.protocol !== undefined){
            this.protocol = params.protocol;
        }
        //确定文案
        this.sureText = '确定';
        if (params && params.sureText !== null && params.sureText !== undefined){
            this.sureText = params.sureText;
        }
        this.state = {
            status:'content',
        }
    }

    static defaultProps = {
        isSubTab:false,
        protocol:null,
    };

    props : {
        isSubTab:PropTypes.bool,
        protocol:PropTypes.string,
    };

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    openBankCardInfo = () => {
        this.openView('CorporateAccountInformation');
    }

    btnSubmit = () => {
        if (this.checkinFunc) {
            this.checkinFunc();
        }
        this.exitView();
    }

    getMyBackView = () => {
        return this.createPressView(<ArrowLeft/>, this.exitView);
    };

    saveProtocolFile =() => {
        if (this.shareModuleHandle) {
            this.shareModuleHandle.shareContentToWx({title:'购买合同协议', shareType:'Url', webpageUrl:IndustryConstant.checkinProtocolFile})
        }
    }

    renderContentView = () => {
        var rightView = <TouchableOpacity
            onPress={this.saveProtocolFile}
            style={[styles.center, {paddingHorizontal:Display.w1(16), height:'100%'}]}
        >
            <TextView style={{fontSize:util.displayFontSizeLock(16),color:"#37424d"}}>保存</TextView>
        </TouchableOpacity>

        let protocol = this.protocol;
        if (this.props.isSubTab && this.props.protocol) {
            protocol = this.props.protocol;
        }

        return (
            <View style={styles.container}>
                {
                    !this.props.isSubTab ?
                        <TitleBar leftView={this.getBackView()} titleView={'购买合同协议'} rightView={rightView}/>:null
                }
                <View style={{backgroundColor:global_mainColor.backgroundColor, flex:1}}>
                    {
                        protocol ?
                            <WebView ref={(ref)=>{this.webView = ref}} source={api.toSource(protocol)} renderError={ (e) => {
                                if (e === 'WebKitErrorDomain') {
                                    return
                                }
                            }}/>
                            :null
                    }
                </View>
                <View style={{height:1, backgroundColor:'#eee'}}/>
                <View style={[styles.centerView, styles.line, {height:Display.w1(71)}]}>
                    <TouchableOpacity style={[styles.centerView, {height:Display.w1(44), width:Display.w1(160), backgroundColor:global_mainColor.mainColor, borderRadius:22}]} onPress={press.onPress(this.openBankCardInfo)}>
                        <TextView style={{fontSize:14, color:'#fff'}}>{'对公账号信息'}</TextView>
                    </TouchableOpacity>
                    {
                        this.checkinFunc ?
                            <TouchableOpacity style={[styles.centerView, {marginLeft:Display.w1(23), height:Display.w1(44), width:Display.w1(160), backgroundColor:global_mainColor.mainColor, borderRadius:22}]} onPress={press.onPress(this.btnSubmit)}>
                                <TextView style={{fontSize:14, color:'#fff'}}>{this.sureText}</TextView>
                            </TouchableOpacity>
                            :null
                    }
                </View>
                <ShareWechat ref={(ref) => this.shareModuleHandle = ref}/>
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

export default MerchantEnterProtocol;
