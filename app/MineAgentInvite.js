'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, CameraRoll, TouchableOpacity, Image, Clipboard} from 'react-native';


import Toast from "react-native-root-toast";

import styles from "./core/styles";
import NavView from './core/NavView';
import UserView from "./core/UserView";
import MultiView from "./component/multiview";
import TitleBar from "./component/TitleBar";
import api from "./core/api";
import constant from "./core/constant";
import PopupWindow from "./component/PopupWindow";
import WeChatShare from "./component/WeChatShare";
import TextView from "./component/TextView";
import Display from "./core/Display";
import QRCode from 'react-native-qrcode-svg';
import ButtonSubmit from "./component/ButtonSubmit";
import {captureRef} from 'react-native-view-shot';
import IndustryConstant from "./industry/IndustryConstant";
import util from "./core/util";
import {getBatchId} from "./core/api/commonality";

class MineAgentInvite extends NavView {

    constructor(props) {
        super(props);
        this.agantCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.agantCode = this.props.navigation.state.params.data;
        }

        this.state={
            status:"content",
            QrDataStr:"",
        }
        this.qrCodePath = null;
    }
    componentDidMount() {

        let params = {};

        //"user="+api.d.user.code+"&code="+this.agantCode
        params.user = api.d.user.code;
        params.code = this.agantCode;
        let batchShare = util.getBatchShare({userId:api.d.user.id});
        params.key = 'becomePromoters';
        params.batchShare = batchShare;
        getBatchId(params,(status, resultCode, message, data)=>{
            if(data){
                this.setState({QrDataStr:IndustryConstant.minCode_promoter+"?"+
                        "batchId="+data});
            }
        },(status, resultCode, message, data)=>{
            this.setState({status:'content'});
        });


    }
    componentWillUnmount(){

    }

    copy =()=>{
        if(this.agantCode){
            Clipboard.setString(this.agantCode);
            Toast.show('已复制邀请码！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    saveImage = () =>{
        util.testStoragePermissions(this.saveImageCheck);
    }

    saveImageCheck = () =>{
        //保存view要设置一个背景颜色，不然会提示找不到viewtag
        if(this.qrView){
            captureRef(this.qrView,{
                format: "png",
                quality: 1.0,
            }).then(
                (uri) => {
                    this.qrCodePath = uri;
                    var promise = CameraRoll.saveToCameraRoll(uri);
                    promise.then(function(result) {
                        Toast.show('二维码图片成功保存至相册', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
                    }).catch(function(error) {
                        Toast.show('保存失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    });
                }
            ).catch(
                (error) => {
                    Toast.show('保存失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            );
        }

    }
    hideShare = () =>{
        this.setState({shareShow:false});
    }

    shareQRcore = () =>{
        if(this.qrView){
            captureRef(this.qrView,{
                format: "jpg",
                quality: 0.8,
                result: "tmpfile",
                snapshotContentContainer: false,
            }).then(
                (uri) => {
                    this.qrCodePath = uri;
                    this.setState({shareShow:true});
                }
            ).catch(
                (error) => {
                    Toast.show('分享失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            );
        }

    }

    renderContentView = () => {
        let wxEnable = api.wxEnable();
        var rightView =
            <View >
                <TouchableOpacity onPress={this.copy} >
                    <TextView style={[styles.fontDeep16,{marginRight:Display.w1(15)}]}>复制邀请码</TextView>
                </TouchableOpacity>
            </View>
        return (
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <TitleBar dividerHeight={0} leftView={this.getBackView()} rightView={rightView} titleView={"推广员邀请"}/>
                <View style={[styles.centerView,{width:constant.WINDOW.width,marginTop:Display.w1(30)}]}>
                    <View  ref={(ref) => {this.qrView = ref;}} style={[styles.center, styles.middle,{borderRadius:6,width:constant.WINDOW.width*0.6+Display.w1(70),padding:Display.w1(30),backgroundColor:"#ffffff"}]}>
                        <View style={{backgroundColor:"#ffffff"}}>
                            {
                                this.state.QrDataStr ?
                                    <QRCode
                                        value={this.state.QrDataStr}
                                        size={constant.WINDOW.width*0.6}
                                        color='#000000'
                                        ecl='H'
                                        backgroundColor='#ffffff'/>:null
                            }

                        </View>
                        <Image  source={require("./img/logo.png")} style={[styles.absolute,{top:constant.WINDOW.width*0.3-Display.w1(23)+Display.w1(35),width:Display.w1(46), height:Display.w1(46)}]} />
                        <View style={[styles.line,styles.middle,{marginTop:Display.w1(10)}]}>
                            <TextView style={[styles.fontTitle16]}>我的邀请码：{this.agantCode}</TextView>
                        </View>
                        <View style={[styles.middle,styles.center,{marginTop:Display.w1(10)}]}>
                            <TextView style={[styles.fontTitle16]}>{IndustryConstant.APP_NAME_STRING}扫一扫成为推广员</TextView>
                        </View>

                    </View>

                    <View style={{width:constant.WINDOW.width*0.6+Display.w1(70),marginTop:20,flexDirection:'row'}}>
                        <TouchableOpacity style={[styles.centerView,{flex:1,marginRight:Display.w1(6),height:Display.w1(40),borderRadius:8,backgroundColor:"#ffffff"}]}  onPress={this.saveImage}>
                            <TextView style={{color:'#313131',fontSize:16}}>保存至相册</TextView>
                        </TouchableOpacity>
                        {
                            wxEnable ?
                                <TouchableOpacity style={[styles.centerView,{flex:1,marginLeft:Display.w1(6),height:Display.w1(40),borderRadius:8,backgroundColor:global_mainColor.mainColor}]} onPress={this.shareQRcore}>
                                    <TextView style={{color:'#ffffff',fontSize:16}}>分享</TextView>
                                </TouchableOpacity>
                                :
                                null
                        }
                    </View>
                </View>

                {
                    this.state.shareShow ?
                        <PopupWindow visible={this.state.shareShow} onClose={this.hideShare}
                                     backgroundColor="#40404030">
                            <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>
                                <WeChatShare isImage = {true}  title={"二维码"} description={"二维码分享"} imageUrl={this.qrCodePath} onPress={this.hideShare}/>
                            </View>
                        </PopupWindow> : null
                }

            </View>
        );
    };

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
        );
    };

    render() {
        return (
            <UserView  view={this.renderView} />
        );
    }

}


export default MineAgentInvite;