import React from "react";
import {Image, ImageBackground, Text, TouchableOpacity, View, ScrollView, DeviceEventEmitter, Platform} from "react-native";

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import Display from "../core/Display";
import press from "../core/press";
import NavView from "../core/NavView";

import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import ShareWechat from "../component/shareModule/ShareWechat";

import IndustryConstant from "../industry/IndustryConstant";
import operaFile from "../huanxinim/operaFile";
import WebView from "../component/cusWebView/CusWebView"
/**
 * 公共事务入驻，邀请函模板
 */
export class CheckinOfficeDocTemplate extends NavView{

    constructor(props) {
        super(props);
        this.state = {
            status:'content',
        }
    }

    componentDidMount() {
    }

    saveProtocolFile = () => {
        if (this.shareModuleHandle) {
            this.shareModuleHandle.shareContentToWx({title:'公共事务入驻邀请函', shareType:'Url', webpageUrl:IndustryConstant.checkinOfficeDocWord})
        }
    }

    downLoadFile = () => {
        operaFile.downLoadSingleFile(IndustryConstant.checkinOfficeDocWord, '公共事务入驻邀请函.docx',
            ()=>{
                Toast.show('下载成功', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            }
        );
    }

    render () {
        let url = IndustryConstant.checkinOfficeDocHtml;

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'邀请函模板'}/>
                <View style={{flex:1, width:'100%', backgroundColor:'#F6F6F6', paddingHorizontal:Display.w1(16), paddingTop:Display.w1(16)}}>
                    <WebView style={{flex:1, backgroundColor:'#FFF'}} source={{uri:url}}></WebView>
                </View>
                <View style={{width:'100%', height:1, backgroundColor:'#EEEEEE'}}/>
                {
                    Platform.OS === 'ios' ?
                        <TouchableOpacity style={[styles.centerView, {width:'100%', height:Display.w1(48)}]} onPress={press.onPress(this.saveProtocolFile)}>
                            <Image style={{width:Display.w1(20), height:Display.w1(20), resizeMode:'contain'}} source={require('../img/icon/share.png')}/>
                            <TextView style={{fontSize:11, color:'#37424D', marginTop:Display.w1(5)}}>转发文档</TextView>
                        </TouchableOpacity>
                        :
                        <TouchableOpacity style={[styles.centerView, {width:'100%', height:Display.w1(48)}]} onPress={press.onPress(this.downLoadFile)}>
                            <Image style={{width:Display.w1(20), height:Display.w1(20), resizeMode:'contain'}} source={require('../img/icon/icon_download.png')}/>
                            <TextView style={{fontSize:11, color:'#37424D', marginTop:Display.w1(5)}}>下载文档</TextView>
                        </TouchableOpacity>
                }
                <ShareWechat ref={(ref) => this.shareModuleHandle = ref}/>
            </View>
        );
    };
}

/**
 * 导出信息填写
 */
export default CheckinOfficeDocTemplate;
