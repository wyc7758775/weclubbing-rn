'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {
    View, Image, TouchableOpacity, Dimensions, RefreshControl, DeviceEventEmitter, Platform,
    NativeModules
} from 'react-native';

import Toast from "react-native-root-toast";
const MessageModules = NativeModules.CalendarManager;

import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";
import api from "../core/api"
import Display from "../core/Display";
import UserView from "../core/UserView";
import constant from "../core/constant";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import WebView from "../component/cusWebView/CusWebView";
import ShareWechat from "../component/shareModule/ShareWechat";

import ProtocolSubmit from "./ProtocolSubmit";
import checkinApi from "./services/checkinApi";
import operaFile from "../huanxinim/operaFile";
import ProtocolSubmitAudit from "./ProtocolSubmitAudit";

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

//协议详情页
class ProtocolDetailPage extends NavView {

    constructor(props) {
        super(props);

        var params = this.props.navigation.state.params;
        //协议数据
        this.data = null;
        if (params && params.data != null && params.data != undefined){
            this.data = params.data;
        }

        this.state = {
            status:'content',
            list:[],
            fileUrl:null,
            showSignTypeSelect:false,           //企业身份，个人身份
        }
        this.isRefreshing = false;

        // 签约链接
        this.signUrl = null;
    }

    componentDidMount() {
        this.load();

        //开定时器获取文件下载地址
        if (this.data && this.data.signStatus == 1 && !this.data.fileUrl && this.data.flowId) {
            this.timer = setInterval(() => {
                this.loadFileUrl();
            }, 5000)
        }
    }

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer);
    }

    //是否可签约
    load = () => {
        if (this.data && this.data.templateId && api.d.user) {
            this.setState({status:'loading'});
            let params = {templateId:this.data.templateId, userId:api.d.user.id};
            if (this.data.countyCode) {
                params.countyCode = this.data.countyCode;
            }
            checkinApi.getJudgeStatus(params, this.getJudgeStatusSuccess, this.getJudgeStatusError);
        }
    }

    getJudgeStatusSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.signUrl = data;
        }
        this.setState({status:'content'});
    }

    getJudgeStatusError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
    }

    downLoadFile = (data) => {
        if (data) {
            let fileUrl = data.fileUrl || this.state.fileUrl;
            if (fileUrl) {
                // operaFile.downLoadSingleFile(constant.HOST + constant.UPLOAD_PATH + data.fileUrl, data.fileName,
                //     ()=>{
                //         Toast.show('下载成功', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                //     }
                // );
                if (this.shareModuleHandle) {
                    this.shareModuleHandle.shareContentToWx({title:data.fileName, shareType:'Url', webpageUrl:constant.HOST + constant.UPLOAD_PATH + fileUrl})
                }
            }else {
                Toast.show('合同生成中，请稍后再试', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            }
        }
    }

    loadFileUrl = () => {
        if (this.isRefreshing){
            return;
        }

        let params = {flowId:this.data.flowId};
        checkinApi.getFlowDownLoadUrl(params, this.loadFileUrlSuccess, this.loadFileUrlError);
        this.setState({status:'loading'});
    }

    loadFileUrlSuccess = (status, resultCode, message, data) => {
        if (data && data.fileUrl) {
            this.setState({fileUrl:data.fileUrl});
            this.timer && clearTimeout(this.timer);
        }
        this.isRefreshing = true;
        this.setState({status:'content'});
    }

    loadFileUrlError = (status, resultCode, message, data) => {
        this.isRefreshing = true;
        this.setState({status:'content'});
    }

    selectSignType = (signIde) => {
        this.changeView('ProtocolSubmit', {data:this.data, signIde:signIde})
    }

    openDetail = () => {
        if (this.data) {
            if (this.data.signStatus == 0 || this.data.signStatus == 3 || this.data.signStatus == 5) { //待签约/完善 升级签约 重新签约
                if (this.data.allowSignIde === 0) {
                    this.signPop();
                }else if (this.data.allowSignIde === 1) {
                    this.changeView('ProtocolSubmit', {data:this.data, signIde:1})
                }else if (this.data.allowSignIde === 2) {
                    this.changeView('ProtocolSubmit', {data:this.data, signIde:2})
                }
            }else if (this.data.signStatus == 1) { //已签约
                this.downLoadFile(this.data);
            }else if (this.data.signStatus == 6) { //审核中
                this.changeView('ProtocolSubmitAudit')
            }else if (this.data.signStatus == 2) { //审核失败
                if (this.data.allowSignIde === 0) {
                    this.signPop();
                }else if (this.data.allowSignIde === 1) {
                    this.changeView('ProtocolSubmit', {data:this.data, signIde:1})
                }else if (this.data.allowSignIde === 2) {
                    this.changeView('ProtocolSubmit', {data:this.data, signIde:2})
                }
            }else if (this.data.signStatus == 7) {  //可签约
                //跳转第三方签约
                if (this.signUrl) {
                    if(Platform.OS === "ios"){
                        MessageModules.signedText(this.signUrl).then(events =>{}).catch(error=>{});
                    } else {
                        this.changeView('EsignHtmlContent',{source:this.signUrl})
                    }
                }
            }
        }
    }

    signPop = () => {
        this.setState({showSignTypeSelect:!this.state.showSignTypeSelect});
    }

    renderContentView = () => {
        if (!this.data) {
            return null;
        }

        let btnText = this.data.tip;
        return (
            <View style={{backgroundColor: global_mainColor.backgroundColor, flex: 1}}>
                <TitleBar leftView={this.getBackView()} titleView={'协议详情'}/>
                <View style={{backgroundColor:global_mainColor.backgroundColor, flex:1}}>
                    <WebView ref={(ref)=>{this.webView = ref}} source={api.toSource(this.data.contractUrl)} renderError={ (e) => {
                        if (e === 'WebKitErrorDomain') {
                            return
                        }
                    }}/>
                </View>
                {
                    this.data.signStatus >= 0 && this.data.signStatus !== 4 ?
                        <TouchableOpacity style={[styles.centerView, styles.absolute, {bottom:Display.w1(16), left:Display.w1(16), height:Display.w1(44), width:Display.w1(343), backgroundColor:global_mainColor.mainColor, borderRadius:Display.w1(22)}]} onPress={press.onPress(this.openDetail)}>
                            <TextView style={{fontSize:14, color:'#fff'}}>{btnText}</TextView>
                        </TouchableOpacity>
                        :null
                }
                {
                    this.state.showSignTypeSelect ?
                        <TouchableOpacity style={[styles.absolute, {width: '100%', height: '100%', backgroundColor:'rgba(0,0,0,0.5)'}]} activeOpacity={1} onPress={this.signPop}>
                            <View style={[styles.absolute, {left:Display.w1(12), bottom:Display.w1(20), width:Display.w1(351), borderRadius:Display.w1(12), backgroundColor:'#fff', overflow:'hidden'}]}>
                                <View style={[styles.centerView, {width:'100%', marginTop:Display.w1(12)}]}>
                                    <TextView style={{color:global_mainColor.textBlack, fontSize:17}}>请选择身份</TextView>
                                </View>
                                <View style={[styles.line, {height:Display.w1(107), width:'100%'}]}>
                                    <TouchableOpacity style={[styles.centerView, {flex:1, height:'100%'}]} activeOpacity={1} onPress={press.onPress(this.selectSignType, 2)}>
                                        <Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require("./img/company.png")}/>
                                        <TextView style={{fontSize:13, color:global_mainColor.textBlack, marginTop:Display.w1(9)}}>企业身份</TextView>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={[styles.centerView, {flex:1, height:'100%'}]} activeOpacity={1} onPress={press.onPress(this.selectSignType, 1)}>
                                        <Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require("./img/identity.png")}/>
                                        <TextView style={{fontSize:13, color:global_mainColor.textBlack, marginTop:Display.w1(9)}}>个人身份</TextView>
                                    </TouchableOpacity>
                                </View>
                                <View style={{width:'100%', height:0.5, backgroundColor:'#F1F2F5'}}/>
                                <TouchableOpacity style={[styles.centerView, {width:'100%', height:Display.w1(48)}]} activeOpacity={1} onPress={this.signPop}>
                                    <TextView style={{fontSize:15, color:'#858C96'}}>取消</TextView>
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>
                        :null
                }
                <ShareWechat ref={(ref)=> this.shareModuleHandle = ref}/>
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
export default ProtocolDetailPage;
