'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View,Image,CameraRoll, TouchableOpacity} from 'react-native';
import {captureRef} from 'react-native-view-shot';
import api from "./core/api";
import styles from "./core/styles";
import press from "./core/press";
import NavView from './core/NavView';
import TitleBar from "./component/TitleBar";
import TextView from "./component/TextView";
import Username from "./Username";
import constant from "./core/constant";
import ButtonSubmit from "./component/ButtonSubmit";
import CircularImage from "./component/CircularImage";
import Toast from "react-native-root-toast";
import PopupWindow from "./component/PopupWindow";

import WeChatShare from "./component/WeChatShare";
import MultiView from "./component/multiview";
import Display from "./core/Display";
import util from "./core/util";

class MineQrcodePicture extends NavView {

    constructor(props) {
        super(props);
        this.saveImage = this.saveImage.bind(this);
        this.shareQRcore = this.shareQRcore.bind(this);
        this.renderView = this.renderView.bind(this);
        this.qrCodePath = null;
        this.state={
            data:null,
            shareShow:false,
            status:"content",
        }

        this.image = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.image) {
            this.image = this.props.navigation.state.params.image;
        }
        this.operate = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.operate) {
            this.operate = this.props.navigation.state.params.operate;
        }

        //截图的次数
        this.captureCount = 0;
    }

    componentDidMount() {
        if (this.operate == "save"){
            this.timer && clearTimeout(this.timer);
            this.timer = setTimeout(() => {this.saveImage();}, 1000);
            this.setState({status:"loading"});
        }else if (this.operate == "share"){
            this.timer && clearTimeout(this.timer);
            this.timer = setTimeout(() => {this.shareQRcore();}, 1000);
            this.setState({status:"loading"});
        }
    }
    componentWillUnmount(){
        this.timer && clearTimeout(this.timer);
    }

    saveImage = () =>{
        util.testStoragePermissions(this.saveImageCheck);
    }

    saveImageCheck = () =>{
        //保存view要设置一个背景颜色，不然会提示找不到viewtag
        this.captureCount++;
        captureRef(this.qrView,{
            format: "jpg",
            quality: 0.8,
            result: "tmpfile",
            snapshotContentContainer: false,
        }).then(
            (uri) => {
                this.qrCodePath = uri;
                var promise = CameraRoll.saveToCameraRoll(uri);
                var self = this;
                promise.then(function(result) {
                    self.setState({status:"content"});
                    Toast.show('二维码图片成功保存至相册', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
                }).catch(function(error) {
                    if (this.captureCount <= 1){
                        this.timer && clearTimeout(this.timer);
                        this.timer = setTimeout(() => {this.saveImage();}, 1000);
                    }else{
                        self.setState({status:"content"});
                        Toast.show('保存失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    }
                });
            }
        ).catch(
            (error) => {
                if (this.captureCount <= 1){
                    this.timer && clearTimeout(this.timer);
                    this.timer = setTimeout(() => {this.saveImage();}, 1000);
                }else{
                    this.setState({status:"content"});
                    Toast.show('保存失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            }
        );
    }
    hideShare = () =>{
        this.setState({shareShow:false});
    }

    shareQRcore (){
        this.captureCount++;
        captureRef(this.qrView,{
            format: "jpg",
            quality: 0.8,
            result: "tmpfile",
            snapshotContentContainer: false,
        }).then(
            (uri) => {
                this.qrCodePath = uri;
                this.setState({shareShow:true, status:"content"});
            }
        ).catch(
            (error) => {
                if (this.captureCount <= 1){
                    this.timer && clearTimeout(this.timer);
                    this.timer = setTimeout(() => {this.saveImage();}, 1000);
                }else{
                    this.setState({status:"content"});
                    Toast.show('分享失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            }
        );


    }


    reset = (data) => {
        var d = Object.assign({}, data);
        d.source = api.toSource(d.headimg);
        return d;
    }

    renderView(){
        var user = this.reset(api.d.user);
        let wxEnable = api.wxEnable();
        return (
            <TouchableOpacity style={[styles.container,{backgroundColor:'#2f3034'}]} activeOpacity={1} onPress={press.onPress(()=>{this.setState({shareShow:!this.state.shareShow});})}>
                <View ref={(ref) => { this.qrView = ref; }} style={[{backgroundColor:'#2f3034'}]}>
                    <Image style={{resizeMode: 'stretch', width:constant.WINDOW.width, height:constant.WINDOW.height}} source={require('./img/mine/QRCodeBg.jpg')} />
                    <View style={[styles.absolute, styles.centerView, {bottom:0, width:constant.WINDOW.width}]}>
                        <View style={[styles.line, styles.middle, {marginBottom:8}]}>
                            <CircularImage source={user.source} width={Display.w(160)} height={Display.w(160)} borderWidth={0.5} borderColor={'#ffffff'}/>
                            <View style={[styles.marginLeft8,styles.center]}>
                                <View style={[styles.line,styles.middle]}>
                                    <TextView style={[{fontSize:14, color:'#ffffff',}]}>{Username.name(user)}</TextView>
                                    <View style={[styles.line,styles.marginLeft8]}>
                                        <Image style={[styles.line,styles.middle,{resizeMode:'stretch',width:Display.w(116), height:Display.w(45)}]} source={user.sex == 'male' ? require('./img/mine/male.png'):require('./img/mine/female.png')} >
                                        </Image>
                                        <View style={[styles.absolute,{left:Display.w(60)}]}>
                                            <TextView style={[{marginRight:Display.w(18),fontSize:10, color:'#ffffff',}]}> {user.age > 0 ? user.age : '--'} </TextView>
                                        </View>
                                    </View>
                                </View>
                                <View style={[styles.line]}>
                                    <View style={[styles.line, styles.center, styles.middle]}>
                                        <TextView style={{fontSize:14, color:'#ffffff'}} trim={false}>{user.locationName}{user.locationAddr}</TextView>
                                    </View>
                                </View>
                            </View>
                            <TextView style={{marginLeft:8, fontSize:14, color:'#ffffff'}}>邀你加入</TextView>
                        </View>
                        { this.image != null ?
                            <View style={[styles.middle,styles.center,{backgroundColor:'#ffffff',alignSelf:'center',borderWidth:1}]} >
                                <View  style={[styles.line, styles.center, styles.middle]}>
                                    <Image source={{uri: this.image}}
                                           style={{width: constant.WINDOW.width*0.35, height:constant.WINDOW.width*0.35}} />
                                    <Image style={[styles.absolute,{width:40, height:40}]} source={ require('./img/logo.png')} />
                                </View>
                            </View>:
                            <View style={[styles.center,styles.middle,{alignSelf:'center',width: constant.WINDOW.width*0.35, height:constant.WINDOW.width*0.35}]}>
                                <TextView style={[{fontSize:16,alignSelf:'center'}]}>二维码未加载</TextView>
                            </View>

                        }
                        <View style={[styles.middle,styles.center,styles.padding4]}>
                            {
                                (user.code != "" && user.code!=undefined) ?
                                    <View style={styles.line}>
                                        <TextView style={[styles.title, {fontSize:16, color:'#ffffff'}]}>我的邀请码：</TextView>
                                        <TextView style={[styles.title, {fontSize:16, color:'#ffffff'}]}>{user.code}</TextView>
                                    </View>:null
                            }
                        </View>
                    </View>
                </View>
                <TouchableOpacity onPress={press.onPress(this.exitView)} style={[styles.absolute, {top:30, left:30}]}>
                    <Image source={require("./img/mine/mineback.png")} style={{width:Display.w(96), height:Display.w(96)}}/>
                </TouchableOpacity>
                {
                    this.state.shareShow && this.operate == 'share' ?
                        <PopupWindow visible={this.state.shareShow} onClose={this.hideShare}
                                     backgroundColor="#40404030">
                            <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>
                                <WeChatShare isImage = {true}  title={"二维码"} description={"二维码分享"} imageUrl={this.qrCodePath} onPress={this.hideShare}/>
                            </View>
                        </PopupWindow> : null
                }
            </TouchableOpacity>
        );
    };

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderView} />
        );
    }

}

export default MineQrcodePicture;