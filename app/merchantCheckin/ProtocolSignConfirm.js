'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {
    View,
    TouchableOpacity,
    ScrollView,
    RefreshControl,
    DeviceEventEmitter,
    NativeModules,
    Platform,
    NativeEventEmitter
} from 'react-native';

import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";
import api from "../core/api"
import util from "../core/util"
import Display from "../core/Display";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import checkinApi from "./services/checkinApi";
import EsignHtmlContent from "./EsignHtmlContent";

import configureStore from "../core/redux/store/Store";
const store = configureStore();
import {
    agreementListAction
} from "./redux/action/AgreementListAction";

const { HZPushManager } = NativeModules;
const calendarManagerEmitter = new NativeEventEmitter(HZPushManager);
const MessageModules = NativeModules.CalendarManager;
//签约确认
class ProtocolSignConfirm extends NavView {

    constructor(props) {
        super(props);

        var params = this.props.navigation.state.params;

        //第三方确认签约链接
        this.signUrl = null;
        if (params && params.signUrl !== null && params.signUrl !== undefined){
            this.signUrl = params.signUrl;
        }

        this.protocolData = null;
        if (params && params.protocolData !== null && params.protocolData !== undefined){
            this.protocolData = params.protocolData;
        }

        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }

        this.state = {
            isRefreshing:false,
            bIsSignSuccess:false,
        }
    }

    componentDidMount() {
        if(Platform.OS === "ios"){
            this.eSignSuccess = calendarManagerEmitter.addListener('ESignSuccess',this.receiveESignSuccess);
        }
    }

    componentWillUnmount() {
        if(Platform.OS === "ios"){
            this.eSignSuccess && this.eSignSuccess.remove();
        }
    }

    receiveESignSuccess = () => {
        // if (this.goBackKey) {
        //     this.props.navigation.goBack(this.goBackKey);
        // }
        // this.reloadAgreementList();
    }

    reloadAgreementList = () => {
        if (api.d.user) {
            if (this.state.isRefreshing){
                return;
            }

            let params = {userId:api.d.user.id};
            checkinApi.getAgreementList(params, this.loadSuccess, this.loadError);
            this.setState({isRefreshing:true});
        }
    }

    loadSuccess = (status, resultCode, message, data) => {
        store.dispatch(agreementListAction(data));
        this.setState({isRefreshing:false});
    }

    loadError = (status, resultCode, message, data) => {
        this.setState({isRefreshing:false});
    }

    btnSure = () => {
        //跳转第三方签约
        if (this.signUrl) {
            if(Platform.OS === "ios"){
                MessageModules.signedText(this.signUrl).then(events =>{}).catch(error=>{});
            } else {
                this.openView('EsignHtmlContent',{source:this.signUrl, exitCallback:this.reloadAgreementList})
            }
        }
    }

    render() {
        //文件名
        let fileName = this.protocolData && this.protocolData.fileName ? this.protocolData.fileName : '';
        let description = "您已顺利完成提交和《" + fileName + "》相关协议所需资料，现只需轻触确认即可进行签约。";
        return (
            <View style={{flex:1, backgroundColor:global_mainColor.backgroundColor}}>
                <TitleBar leftView={this.getBackView()} titleView={'身份认证'}/>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this.reloadAgreementList.bind(this)}
                        />
                    }
                >
                    <View style={[styles.centerView, {width:'100%', height:Display.w1(60), paddingHorizontal:Display.w1(12)}]}>
                        <TextView style={{fontSize:util.displayFontSizeLock(16), color:global_mainColor.textBlack}}>您正在提交和《{fileName}》相关协议的资料</TextView>
                    </View>
                    <TextView style={{fontSize:util.displayFontSizeLock(16), color:global_mainColor.textBlack, marginLeft:Display.w1(12), marginTop:Display.w1(32), fontWeight:'500'}}>温馨提示</TextView>
                    <TextView style={{
                        fontSize: util.displayFontSizeLock(16),
                        color: global_mainColor.textBlack,
                        marginLeft: Display.w1(12),
                        marginTop: Display.w1(12),
                        width: Display.w1(351)
                    }}>{description}</TextView>
                    <TouchableOpacity style={[styles.centerView, {
                        width: Display.w1(343),
                        height: Display.w1(44),
                        marginLeft: Display.w1(16),
                        marginTop: Display.w1(50),
                        backgroundColor: global_mainColor.mainColor,
                        borderRadius: Display.w1(22)
                    }]} onPress={press.onPress(this.btnSure)}>
                        <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#fff'}}>{'确认签约'}</TextView>
                    </TouchableOpacity>
                </ScrollView>
            </View>
        );
    }


}

export default ProtocolSignConfirm;
