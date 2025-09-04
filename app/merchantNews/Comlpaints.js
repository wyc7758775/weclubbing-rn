'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {
    View, Image, TouchableOpacity, Platform, ScrollView, Dimensions, BackHandler,ImageBackground,
    DeviceEventEmitter, PixelRatio
} from 'react-native';
import Toast from "react-native-root-toast";

import styles from "../core/styles";
import NavView from '../core/NavView';
import api from "../core/api"
import press from "../core/press"
import Display from "../core/Display";
import UserView from "../core/UserView";
import util from "../core/util";
import TitleBar from '../component/TitleBar';
import TextView from "../component/TextView";
import TextInput from "../component/textinput";
import MultiView from "../component/multiview";
import MediaEditorGroup from "../component/MediaEditorGroup";

const introMaxLen = 200;

class Comlpaints extends NavView {

    constructor(props) {
        super(props);

        const { voiceControlCallback } = this.props.navigation.state.params;
        //商家code
        this.code = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.code)
        {
            this.code = this.props.navigation.state.params.code;
        }

        this.complaintType = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.complaintType)
        {
            this.complaintType = this.props.navigation.state.params.complaintType;
        }

        if (voiceControlCallback){
            this.voiceControlCallback = voiceControlCallback;
        }

        this.state = {
            context:"",
            imageUrls:[],
        }

    }

    componentDidMount() {
    }

    componentWillUnmount() {
        if (this.voiceControlCallback){
            this.voiceControlCallback();
        }
    }

    btnSubmit = () => {
        if (this.state.context.length == 0) {
            Toast.show('请填写投诉原因', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.code && this.complaintType) {
            let params = {
                complaintType:this.complaintType,
                dataId:this.code,
                complaintContent:this.state.context,
                complaintAttachment:util.jsonStringify(this.state.imageUrls),
            };
            this.setState({status:'loading'});
            api.complaint_add(params, this.SubmitSuccess, this.SubmitError);
        }
    }

    SubmitSuccess = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show('提交成功！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.exitView();
    }

    SubmitError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show('提交失败！'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    renderContentView = () => {
        return (
            <View style={styles.container}>
                <ScrollView>
                    <TitleBar leftView={this.getBackView()} titleView={'投诉'}/>
                    <TextView style={{fontSize:14, color:'#000000', marginLeft:Display.w1(16), marginTop:Display.w1(24)}}>投诉原因</TextView>
                    <View style={[styles.bottom,{borderWidth:0.5,borderColor:"#EEEEEE",borderRadius:8, marginTop:Display.w1(12), width:Display.w1(343), height:Display.w1(200), marginLeft:Display.w1(16)}]}>
                        <TextInput
                            onChangeText={
                                (context) => {
                                    this.setState({context:context});
                                }
                            }
                            placeholder={"请填写投诉原因"}
                            maxLength={introMaxLen}
                            multiline={true}
                            autoFocus={true}
                            underlineColorAndroid="transparent"
                            value={this.state.context}
                            blurOnSubmit={true}
                            returnKeyType ='done'
                            style={[styles.flex, {width:Display.w1(343), fontSize:12, color:'#323232', textAlignVertical:"top"}]}/>
                        <TextView style={{fontSize:12, color:'#a0a0a0', marginBottom:Display.w1(16), marginRight:Display.w1(8)}}>{this.state.context.length+'/'+introMaxLen}</TextView>
                    </View>
                    <TextView style={{marginTop:Display.w1(45), marginLeft:Display.w1(16), fontSize:14, color: '#000000'}}>图片证据</TextView>
                    <View style={{paddingHorizontal: Display.w1(16), marginTop:Display.w1(12)}}>
                        <MediaEditorGroup
                            data={this.state.imageUrls} size={12} line={4}
                            mediaType={'image'}
                            onSave={(urls)=>{
                                this.setState({imageUrls:urls});
                            }} upload={api.uploadFile} uploads={api.uploadFiles}
                            uploadPath="merchant/dynamic"/>
                    </View>
                </ScrollView>
                <View style={styles.flex}/>
                <TouchableOpacity style={[styles.centerView, {width:Display.w1(343), height:Display.w1(44), marginBottom:Display.w1(32), marginLeft:Display.w1(16), borderRadius: Display.w1(44), backgroundColor:global_mainColor.mainColor}]}
                                  onPress={press.onPress(this.btnSubmit)}
                >
                    <TextView style={{fontSize:16, color:'#ffffff'}}>{'提交'}</TextView>
                </TouchableOpacity>
            </View>
        );
    }

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }

    render() {
        return (
            <UserView view={this.renderView} />
        );
    }

}

export default Comlpaints;
