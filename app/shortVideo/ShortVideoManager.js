'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, TouchableOpacity, DeviceEventEmitter} from 'react-native';

import Toast from "react-native-root-toast";
import LinearGradient from 'react-native-linear-gradient'

import NavView from '../core/NavView';
import styles from '../core/styles';
import Display from '../core/Display';
import press from '../core/press';
import api from '../core/api';
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import AliyunOSS from "react-native-aliyun-oss-cp";
import ShortVideoPublish from "./ShortVideoPublish";
import ShortVideoRecord from "./ShortVideoRecord";
import ShortVideoPage from "./ShortVideoPage";
import LiveStartSet from "../liveplay/page/prepareLive";

import {connect} from "react-redux";

//短视频管理
class ShortVideoManager extends NavView {

    constructor(props) {
        super(props);

        let defIndex = 1;
        if (this.props.navigation.state.params && this.props.navigation.state.params.defIndex !== undefined && this.props.navigation.state.params.defIndex !== null)
        {
            defIndex = this.props.navigation.state.params.defIndex;
        }

        this.state={
            bottomIndex:defIndex,
            status:'content',
            videoUrlOss:null,
            videoUrlLocal:null,
            event:null,
            loadingHint: '',
        }
    }

    componentDidMount() {
        this.listener = DeviceEventEmitter.addListener('shortVideoPublish', ()=>{
            this.setState({bottomIndex:0, videoUrlOss:null, videoUrlLocal:null, event:null, loadingHint:''});
        });
    }

    componentWillUnmount() {
        this.listener && this.listener.remove();
        AliyunOSS.removeEventListener('uploadProgress', this.uploadProgressFunc);
    }

    eventList = () => {
        let eventCode = this.state.event ? this.state.event.code : null;
        this.openView('ShortVideoEventSelectPage', {eventCode:eventCode, onPressSure:this.eventSelectFunc})
    }

    eventSelectFunc = (event) => {
        this.setState({event:event});
    }

    uploadVideo = (path) => {
        if (path) {
            this.setState({status:'loading'});
            AliyunOSS.addEventListener('uploadProgress', this.uploadProgressFunc);
            api.uploadFile(path, "merchant/shortVideo", this.uploadSuccess, this.uploadError)
        }
    }

    uploadSuccess = (status, resultCode, message, data) => {
        AliyunOSS.removeEventListener('uploadProgress', this.uploadProgressFunc);
        this.setState({status:'content'});
        if (data && data.oss) {
            this.setState({videoUrlOss:data.oss});
        }
    }

    uploadError = (status, resultCode, message, data) => {
        AliyunOSS.removeEventListener('uploadProgress', this.uploadProgressFunc);
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    uploadProgressFunc = (data) => {
        var percent = Math.floor(data.currentSize / data.totalSize * 100).toFixed(0);
        this.setState({loadingHint:'上传中'+percent+'%'})
    }

    changeBottomIndex = (index) => {
        if (this.state.bottomIndex !== index) {
            this.setState({bottomIndex:index});
        }
    }

    btnNext = () => {
        let { MerchantInfoReducer } = this.props;
        if (MerchantInfoReducer && MerchantInfoReducer.code && this.state.videoUrlOss) {
            //无商品
            if (!this.state.event) {
                this.openView('ShortVideoEventSelectPage', {onPressSure:(event)=>{
                        this.setState({event:event}, ()=>{
                            this.openView('ShortVideoPublish', {merchantCode:MerchantInfoReducer.code, event:this.state.event, videoUrl:this.state.videoUrlOss})
                        });
                    }
                })
            }else {
                this.openView('ShortVideoPublish', {merchantCode:MerchantInfoReducer.code, event:this.state.event, videoUrl:this.state.videoUrlOss})
            }
        }
    }

    renderBottomView = () => {
        if (this.state.videoUrlOss) {
            return (
                <View style={[styles.centerView, {height:Display.w1(80), backgroundColor:'#252537'}]}>
                    <TouchableOpacity onPress={press.onPress(this.btnNext)}>
                        <LinearGradient colors={['#2E6DFF', '#5ABDFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                        style={[styles.centerView, {height:Display.w1(40), width:Display.w1(351), borderRadius:Display.w1(22)}]}>
                            <TextView style={{fontSize:18, color:'#FFFFFF'}}>下一步</TextView>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            )
        }

        let isVideoList = this.state.bottomIndex == 0;
        let isVideoPublish = this.state.bottomIndex == 1;
        let isLive = this.state.bottomIndex == 2;
        return (
            <View style={[styles.editLine, {height:Display.w1(80), backgroundColor:'#252537'}]}>
                <TouchableOpacity style={[styles.centerView, {flex:1}]} onPress={press.onPress(this.changeBottomIndex, 0)}>
                    <TextView style={{fontSize:17, color:isVideoList ? '#fff' : 'rgba(255,255,255,0.7)', fontWeight:'500'}} opacity={isVideoList ? 1 : 0.7}>视频列表</TextView>
                    <View style={{width:Display.w1(6), height:Display.w1(6), marginTop:Display.w1(9), backgroundColor:isVideoList ? '#fff' : 'transparent', borderRadius:Display.w1(3)}}/>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.centerView, {flex:1}]} onPress={press.onPress(this.changeBottomIndex, 1)}>
                    <TextView style={{fontSize:17, color:isVideoPublish ? '#fff' : 'rgba(255,255,255,0.7)', fontWeight:'500'}} opacity={isVideoPublish ? 1 : 0.7}>短视频</TextView>
                    <View style={{width:Display.w1(6), height:Display.w1(6), marginTop:Display.w1(9), backgroundColor:isVideoPublish ? '#fff' : 'transparent', borderRadius:Display.w1(3)}}/>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.centerView, {flex:1}]} onPress={press.onPress(this.changeBottomIndex, 2)}>
                    <TextView style={{fontSize:17, color:isLive ? '#fff' : 'rgba(255,255,255,0.7)', fontWeight:'500'}} opacity={isLive ? 1 : 0.7}>开直播</TextView>
                    <View style={{width:Display.w1(6), height:Display.w1(6), marginTop:Display.w1(9), backgroundColor:isLive ? '#fff' : 'transparent', borderRadius:Display.w1(3)}}/>
                </TouchableOpacity>
            </View>
        )
    }

    renderContentView = () => {
        let subPage = null;
        if (this.state.bottomIndex == 0) {
            subPage = <ShortVideoPage/>
        }else if (this.state.bottomIndex == 1) {
            subPage = <ShortVideoRecord getVideo={this.uploadVideo} eventSelect={this.eventList} setState={this.setState}
                                        ref={(ref) => {
                                            this.videoPlayRef = ref;
                                        }}
            />
        }else if (this.state.bottomIndex == 2) {
            subPage = <LiveStartSet/>
        }
        return (
            <View style={{flex:1}}>
                {subPage}
                {this.renderBottomView()}
            </View>
        );
    }

    render() {
        return (
            <View style={{flex:1}}>
                <MultiView status={this.state.status} renderContentView={this.renderContentView} loadingHint={this.state.loadingHint}/>
            </View>
        );
    }
}

const mapStateToProps = (state) => {
    const { MerchantInfoReducer } = state
    return {
        MerchantInfoReducer:MerchantInfoReducer,
    }

}
export default connect(mapStateToProps)(ShortVideoManager);
