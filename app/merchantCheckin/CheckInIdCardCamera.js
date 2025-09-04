'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View, DeviceEventEmitter, Platform, ScrollView, TouchableOpacity, Image, Dimensions,NativeModules,
    PermissionsAndroid
} from 'react-native';

import RNMediaPicker from "react-native-media-picker";
import Toast from "react-native-root-toast";
import Camera from 'react-native-camera';

import NavView from '../core/NavView';
import styles from "../core/styles";
import api from "../core/api";
import press from "../core/press";
import Display from "../core/Display";
import util from "../core/util";

import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import ButtonText from "../component/ButtonText";
import * as RequestPermissionAndroid from "../RequestPermissionAndroid";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class CheckInIdCardCamera extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            cameraType: Camera.constants.Type.back,
        };

        this.bIsFront = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.bIsFront){
            this.bIsFront = this.props.navigation.state.params.bIsFront;
        }

        this.onPress = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.onPress){
            this.onPress = this.props.navigation.state.params.onPress;
        }

        //检测相机权限是否开启
        if(Platform.OS === 'android'){
            RequestPermissionAndroid.checkCameraPermissions();
        }else {
            util.iosPermissionsToDetect('Camera',()=>{
                // this.exitView();
            });
        }
    }

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    checkPermissions = async () =>{
        if(Platform.OS == "android"){
            //判断是否获取了权限
            const granted = await PermissionsAndroid.requestMultiple([PermissionsAndroid.PERMISSIONS.CAMERA])
            if (granted['android.permission.CAMERA'] === PermissionsAndroid.RESULTS.GRANTED) {
            } else {
                return false;
            }
        }else{
            util.iosPermissionsToDetect('Camera',()=>{
                return false;
            });
        }
        return true;
    }

    //切换前后摄像头
    switchCamera = () => {
        if (!this.checkPermissions()) {
            return;
        }

        var state = this.state;
        if(state.cameraType === Camera.constants.Type.back) {
            state.cameraType = Camera.constants.Type.front;
        }else{
            state.cameraType = Camera.constants.Type.back;
        }
        this.setState(state);
    }

    //拍摄照片
    takePicture = () => {
        if (!this.checkPermissions()) {
            return;
        }

        if (this.camera) {
            this.camera.capture()
                .then((data) =>{
                    this.exitView();
                    // this.timer = setInterval(()=>{
                    //     if(this.timer){
                    //         clearInterval(this.timer);
                    //         this.timer = null;
                    //     }
                        if (this.onPress) {
                            this.onPress(data.path);
                        }
                    // },1000);
                })
                .catch(err => console.error(err));
        }
    }

    btnAlbum = () => {
        let wi = 1920;
        let hi = 885;

        let w = screenW;
        let h = Math.floor(w * hi / wi);
        RNMediaPicker.showImagePicker({
            count: 1,
            isCamera: true,
            isCrop: false,
            CropW: wi,
            CropH: hi,
            isGif: false,
            showCropCircle: false,
            circleCropRadius: 0,
            showCropFrame: true,
            showCropGrid: false,
            quality: 90
        }, (err, files) => {
            if(!err && files.length > 0) {
                this.exitView();
                // this.timer = setInterval(()=>{
                //     if(this.timer){
                //         clearInterval(this.timer);
                //         this.timer = null;
                //     }
                    if (this.onPress) {
                        this.onPress(files[0].uri);
                    }
                // },1000);
            }
        });
    }

    render() {
        var rightView = <ButtonText labelStyle={{color:'#FFFFFF', fontSize:14}} label={'相册'} onPress={press.onPress(this.btnAlbum)}/>;
        var leftView = this.createPressView(
            <Image style={{width:Display.w1(10),height:Display.w1(16), resizeMode:"contain", tintColor:'#fff'}} source={require("../img/merchant/back.png")}></Image>
            , this.exitView);
        var titletView = <TextView style={{fontSize:18, color:'#fff'}}>{this.bIsFront ? '上传身份证国徽面' : '上传身份证人像面'}</TextView>

        return (
            <View style={{backgroundColor:'#000', flex: 1}}>
                <Camera
                    ref={(cam) => {
                        this.camera = cam;
                    }}
                    style={{flex:1, justifyContent: 'space-between', alignItems: 'flex-end', flexDirection: 'row'}}
                    type={this.state.cameraType}
                    captureTarget={Camera.constants.CaptureTarget.disk}
                    aspect={Camera.constants.Aspect.fill}>
                </Camera>
                {/*界面*/}
                <View style={[styles.absolute, styles.middle, {width:'100%', height:'100%'}]}>
                    <View style={{width:'100%'}}>
                        <TitleBar leftView={leftView} titleView={titletView} rightView={rightView} backgroundColor={'transparent'}/>
                    </View>
                    {/*{*/}
                        {/*this.bIsFront ?*/}
                            {/*<Image style={{width:Display.w1(336), height:Display.w1(216), marginTop:Display.w1(54)}} source={require('../img/merchant/cameraIdcardFront.png')}/>*/}
                            {/*:*/}
                            {/*<Image style={{width:Display.w1(336), height:Display.w1(216), marginTop:Display.w1(54)}} source={require('../img/merchant/cameraIdcardBack.png')}/>*/}
                    {/*}*/}
                    <View style={[styles.centerView, {marginTop:Display.w1(24), paddingHorizontal:Display.w1(16), paddingVertical:2, borderRadius:12, backgroundColor:'#37424d'}]}>
                        <TextView style={{fontSize:14, color:'#F6F6F6'}}>{'身份证仅用于身份验证，请放心上传'}</TextView>
                    </View>
                    <View style={{marginTop:Display.w1(14), width:Display.w1(264)}}>
                        <TextView style={{fontSize:12, color:'#A0A0A0'}}>{'1、请保证证件在有效期内'}</TextView>
                        <TextView style={{fontSize:12, color:'#A0A0A0', marginTop:Display.w1(4)}}>{'2、照片清晰可辨，信息完整无缺失'}</TextView>
                        <TextView style={{fontSize:12, color:'#A0A0A0', marginTop:Display.w1(4)}}>{'3、证件照片真实，无修改'}</TextView>
                    </View>
                    <View style={styles.flex}/>
                    <TouchableOpacity style={{marginBottom:Display.w1(28)}} onPress={press.onPress(this.takePicture)}>
                        <Image style={{width:Display.w1(60), height:Display.w1(60)}} source={require('../img/merchant/idcardCamera.png')}/>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }
}
export default CheckInIdCardCamera;
