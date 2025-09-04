'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, Image, TouchableOpacity, DeviceEventEmitter, Platform} from 'react-native';

import Toast from "react-native-root-toast";
import {QRScannerView} from '../component/ac-qrcode';

import api from "../core/api";
import NavView from "../core/NavView";
import styles from "../core/styles";

import TitleBar from "../component/TitleBar";
import Camera from "react-native-camera";
import press from '../core/press';
import * as RequestPermissionAndroid from "../RequestPermissionAndroid";

class ScanLogistics extends NavView {

    constructor(props) {
        super(props);

        this.orderCode = "";
        this.type = 1;

        this.scan = null;
        this.state={
            flashMode:Camera.constants.TorchMode.off,
        }
        this.callback = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.callback)
        {
            this.callback = this.props.navigation.state.params.callback;
        }

        const { state, navigate } = this.props.navigation;
        //检测相机权限是否开启
        if(Platform.OS === 'android'){
            RequestPermissionAndroid.checkCameraPermissions();
        }
    }
    componentDidMount() {
        this.scan = null;
        this.setState({flashMode:Camera.constants.TorchMode.on});
    }

    componentWillUnmount(){
    }

    flashLight=()=>{
        if(this.state.flashMode === Camera.constants.TorchMode.off || this.state.flashMode === Camera.constants.TorchMode.auto){
            this.setState({flashMode:Camera.constants.TorchMode.on});
        } else{
            this.setState({flashMode:Camera.constants.TorchMode.off});
        }

    }

    barcodeReceived = (e) => {
        try{
            //防止多次调用
            if(this.scan){
                return;
            }
            if(e.data){
                if(this.callback){
                    this.callback(e.data);
                    this.exitView();
                }
            } else {
                this.scan = null;
            }
        } catch(e){
            this.scan = null;
        }
    };

    _renderTitleBar = () => {
        return (null);
    };

    _renderMenu = () => {

        return (null);
    };

    render() {
        let flashM = this.state.flashMode;
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="扫一扫"/>
                <View style={[styles.flex, styles.line, styles.center, styles.middle]}>
                    <QRScannerView
                        hintText="扫一扫物流码，如识别不了，请手动输入"
                        onScanResultReceived={this.barcodeReceived}
                        renderTopBarView ={this._renderTitleBar}
                        renderBottomMenuView ={this._renderMenu}
                        flashMode = {flashM}/>
                </View>
                <View style={[styles.absolute,{bottom:0,right:0,left:0}]}>
                    <View style={[{flexDirection:'row',flex:1,backgroundColor:'#00000030'}]}>
                        <View style={[styles.middle,styles.center,{paddingTop:10,paddingBottom:10,flex:1,backgroundColor:'#00000080'}]}>
                            <TouchableOpacity  activeOpacity={0.4} onPress={press.onPress(this.flashLight)}>
                                <Image source={require("../img/mine/qrcode/flashLight.png")} style={{width:61, height:80}}/>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>


            </View>
        );
    }

}

export default ScanLogistics;