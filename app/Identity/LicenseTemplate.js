import React from "react";
import {Image, ImageBackground, Text, TouchableOpacity, View, ScrollView, DeviceEventEmitter} from "react-native";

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
 * 授权书模板
 */
export class LicenseTemplate extends NavView{

    constructor(props) {
        super(props);
        this.state = {
            status:'content',
            selectIndex:0,
        }
    }

    componentDidMount() {
    }

    selectTab = (index) => {
        this.setState({selectIndex:index});
    }

    saveProtocolFile = () => {
        if (this.shareModuleHandle) {
            this.shareModuleHandle.shareContentToWx({title:'委托收款授权书.pdf', shareType:'Url', webpageUrl:IndustryConstant.licenseTemplate_n})
        }
        // if (this.state.selectIndex == 0) {
        //     if (this.shareModuleHandle) {
        //         this.shareModuleHandle.shareContentToWx({title:'委托收款授权书（法人个体空白版）.pdf', shareType:'Url', webpageUrl:IndustryConstant.licenseSharePdf_p})
        //     }
        // }
        // else if (this.state.selectIndex == 1) {
        //     if (this.shareModuleHandle) {
        //         this.shareModuleHandle.shareContentToWx({title:'委托收款授权书（自然人空白版）.pdf', shareType:'Url', webpageUrl:IndustryConstant.licenseSharePdf_n})
        //     }
        // }
    }

    render () {
        let url = IndustryConstant.licenseTemplate_n;

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'委托收款授权书'}/>
                {/*<View style={[styles.editLine, {height:Display.w1(36), width:'100%'}]}>*/}
                    {/*{*/}
                        {/*this.state.selectIndex == 0 ?*/}
                            {/*<TouchableOpacity style={[styles.middle, styles.flex]} onPress={()=>{ this.selectTab(0); }}>*/}
                                {/*<TextView style={{fontSize:14, color:global_mainColor.mainColor, fontWeight:'500'}}>企业法人/个体户</TextView>*/}
                                {/*<View style={{width:Display.w1(16), marginTop:Display.w1(4), height:2, borderRadius:1, backgroundColor:global_mainColor.mainColor}}/>*/}
                            {/*</TouchableOpacity>*/}
                            {/*:*/}
                            {/*<TouchableOpacity style={[styles.middle, styles.flex]} onPress={()=>{ this.selectTab(0); }}>*/}
                                {/*<TextView style={{fontSize:14, color:'#000000'}}>企业法人/个体户</TextView>*/}
                                {/*<View style={{marginTop:Display.w1(4), height:2}}/>*/}
                            {/*</TouchableOpacity>*/}
                    {/*}*/}
                    {/*{*/}
                        {/*this.state.selectIndex == 1 ?*/}
                            {/*<TouchableOpacity style={[styles.middle, styles.flex]} onPress={()=>{ this.selectTab(1); }}>*/}
                                {/*<TextView style={{fontSize:14, color:global_mainColor.mainColor, fontWeight:'500'}}>自然人</TextView>*/}
                                {/*<View style={{width:Display.w1(16), marginTop:Display.w1(4), height:2, borderRadius:1, backgroundColor:global_mainColor.mainColor}}/>*/}
                            {/*</TouchableOpacity>*/}
                            {/*:*/}
                            {/*<TouchableOpacity style={[styles.middle, styles.flex]} onPress={()=>{ this.selectTab(1); }}>*/}
                                {/*<TextView style={{fontSize:14, color:'#000000'}}>自然人</TextView>*/}
                                {/*<View style={{marginTop:Display.w1(4), height:2}}/>*/}
                            {/*</TouchableOpacity>*/}
                    {/*}*/}
                {/*</View>*/}
                <View style={{flex:1, width:'100%', backgroundColor:'#F6F6F6', paddingHorizontal:Display.w1(16), paddingTop:Display.w1(16)}}>
                    <WebView style={{flex:1, backgroundColor:'#FFF'}} source={{uri:url}}></WebView>
                </View>
                <View style={{width:'100%', height:1, backgroundColor:'#EEEEEE'}}/>
                <TouchableOpacity style={[styles.centerView, {width:'100%', height:Display.w1(48)}]} onPress={press.onPress(this.saveProtocolFile)}>
                    <Image style={{width:Display.w1(20), height:Display.w1(20), resizeMode:'contain'}} source={require('../img/icon/share.png')}/>
                    <TextView style={{fontSize:11, color:'#37424D', marginTop:Display.w1(5)}}>转发文档</TextView>
                </TouchableOpacity>
                <ShareWechat ref={(ref) => this.shareModuleHandle = ref}/>
            </View>
        );
    };
}

/**
 * 导出信息填写
 */
export default LicenseTemplate;
