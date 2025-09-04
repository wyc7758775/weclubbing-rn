'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, DeviceEventEmitter, Platform, ScrollView, TouchableOpacity, Image, Dimensions} from 'react-native';

import Toast from "react-native-root-toast";
import Camera from 'react-native-camera';

import NavView from '../core/NavView';
import styles from "../core/styles";
import press from "../core/press";
import Display from "../core/Display";

import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class IdCardCamera extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            cameraType: Camera.constants.Type.back,
            status:'loading',
        };

        this.onPress = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.onPress){
            this.onPress = this.props.navigation.state.params.onPress;
        }
    }

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    //切换前后摄像头
    switchCamera = () => {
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
        if (this.camera) {
            this.camera.capture()
                .then((data) =>{
                    if (this.onPress) {
                        this.onPress(data.path);
                        this.exitView();
                    }
                })
                .catch(err => console.error(err));
        }
    }

    render() {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="身份证识别"/>
                <View style={{width:screenW, flex:1}}>
                    <Camera
                        ref={(cam) => {
                            this.camera = cam;
                        }}
                        style={{flex:1, justifyContent: 'space-between', alignItems: 'flex-end', flexDirection: 'row'}}
                        type={this.state.cameraType}
                        aspect={Camera.constants.Aspect.fill}>
                        {/*<TouchableOpacity onPress={this.switchCamera.bind(this)}>*/}
                            {/*<TextView>切换摄像头</TextView>*/}
                        {/*</TouchableOpacity>*/}
                        {/*<TouchableOpacity onPress={this.takePicture}>*/}
                            {/*<TextView>拍照</TextView>*/}
                        {/*</TouchableOpacity>*/}
                    </Camera>
                    <View style={[styles.absolute, styles.centerView, {backgroundColor:'transparent', width:'100%', height:'100%'}]}>
                        <View style={{flex:1, backgroundColor:'#8F8F8F60', width:screenW}}/>
                        <View style={[styles.line]}>
                            <View style={{flex:1, backgroundColor:'#8F8F8F60'}}/>
                            <Image style={{width:Display.w1(346), height:Display.w1(202), resizeMode:'stretch'}} source={require('../img/icon/rectangle.png')}/>
                            {/*<View style={{borderWidth:1, borderColor:global_mainColor.mainColor, width:Display.w1(300), height:Display.w1(200), backgroundColor:'transparent'}}/>*/}
                            <View style={{flex:1, backgroundColor:'#8F8F8F60'}}/>
                        </View>
                        <View style={{flex:1, backgroundColor:'#8F8F8F60', width:screenW}}/>
                    </View>
                </View>
                <View style={[styles.centerView, {width:screenW, flex:1, backgroundColor:'#fff'}]}>
                    <View style={[styles.centerView, styles.absolute, {top:Display.w1(15)}]}>
                        <TextView style={[{fontSize:16, color:'#323232'}]}>请将身份证正面放到此区域拍照</TextView>
                        <TextView style={[{fontSize:16, color:'#f60b15', marginTop:Display.w1(10)}]}>(识别成功后请核对身份证号和姓名是否正确)</TextView>
                    </View>
                    <TextView style={[styles.centerView, styles.absolute, {fontSize:16, color:'#323232', top:Display.w1(15)}]}>请将身份证正面放到此区域拍照</TextView>
                    <TouchableOpacity onPress={press.onPress(this.takePicture)}>
                        <Image style={{width:Display.w1(60), height:Display.w1(60)}} source={require('../img/icon/camera.png')}/>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }
}
export default IdCardCamera;
