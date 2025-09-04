'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {
    View,
    Image,
    CameraRoll,
    TouchableOpacity,
    Dimensions,
    AppState,
    Platform
} from 'react-native';
import PropTypes from 'prop-types';

import Toast from "react-native-root-toast";
import Camera from "react-native-camera";
import RNMediaPicker from "react-native-media-picker";
import Video from 'react-native-video';

import NavView from '../core/NavView';
import styles from '../core/styles';
import Display from '../core/Display';
import press from '../core/press';
import api from '../core/api';
import TextView from "../component/TextView";
import {ProgressCircle} from "./component/progress";

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

const MAX_RECORD_SECOND = 60;

//短视频录制
class ShortVideoRecord extends NavView {

    constructor(props) {
        super(props);

        this.state={
            flashMode: Camera.constants.TorchMode.off,
            cameraType: Camera.constants.Type.back,
            isRecording:false,
            albumDefImg:null,
            videoUrl:null,
            paused:false,
            AppStateState:'active',
        }
        //手动暂停
        this.opPaused = false;

        //录像时间（秒）
        this.recordSeconds = 0;
    }

    static defaultProps = {
        getVideo: null,
        setState: null,
        eventSelect: null,
    };

    props: {
        getVideo: PropTypes.func,
        setState: PropTypes.func,
        eventSelect: PropTypes.func,
    };

    componentDidMount() {
        AppState.addEventListener('change', this._handleAppStateChange);

        var promise = CameraRoll.getPhotos({first:1, assetType:'Videos'});
        promise.then((data)=> {
            let edges = data.edges;
            let images = edges.map((edge)=>{
                return edge.node.image
            });

            if (images && images.length) {
                this.setState({albumDefImg:images[0].uri});
            }
        }).catch(function(error) {

        });
        this.timerListener = setInterval(this.isTopScreen , MAX_RECORD_SECOND * 10);
    }

    componentWillUnmount() {
        AppState.removeEventListener('change', this._handleAppStateChange);

        this.timerListener && clearInterval(this.timerListener);
        this.timer && clearInterval(this.timer);
    }

    _handleAppStateChange=(e)=>{
        if(AppState.currentState == "background"){
            this.setState({AppStateState:'background'});
        }else if(AppState.currentState == "active"){
            this.setState({AppStateState:'active'});
        }
    }

    ///如果列表不在最顶层就暂停视频
    isTopScreen = () =>{
        var scenes = api.d.scenes;
        if (scenes && scenes.length > 0) {
            if (scenes[scenes.length - 1].route.routeName !== 'ShortVideoManager') {
                if (!this.state.paused) {
                    this.setState({paused:true});
                }
            }else {
                if (this.state.paused && !this.opPaused) {
                    this.opPaused = true;
                    this.setState({paused:false});
                }
            }
        }
    }

    // 计时
    countDown() {
        this.recordSeconds = 0;
        var startTime = new Date().getTime();
        var count = 0;
        let self = this;
        function handle() {
            count++;
            var offset = new Date().getTime() - (startTime + count * 100);
            var nextTime = 100 - offset;
            if (nextTime < 0) nextTime = 0;
            self.timer = setTimeout(handle, nextTime);
            self.recordSeconds += 1;
            if(self.recordSeconds <= MAX_RECORD_SECOND * 10){
                if (self.recordBtnRef) {
                    self.recordBtnRef.setState({progressRecord: self.recordSeconds / (MAX_RECORD_SECOND * 10), recordSeconds:self.recordSeconds});
                }
            }
        }
        this.timer = setTimeout(handle, 100);
    }

    _recordVideo = () => {
        if (this.camera) {
            this.setState({isRecording:true}, ()=>{
                this.beginTime = Math.round((new Date()).getTime());
                this.countDown();
                this.camera.capture({totalSeconds:MAX_RECORD_SECOND, mode: Camera.constants.CaptureMode.video})
                    .then((data) =>{
                        this.timer && clearInterval(this.timer);
                        this.setState({isRecording: false});
                        let nowTime = Math.round((new Date()).getTime());
                        console.warn((nowTime - this.beginTime) / 1000)
                        if (this.recordSeconds < 150) {
                            Toast.show('视频录制不能小于15秒', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
                            return;
                        }
                        if (data && data.path) {
                            this.setState({videoUrl:data.path});
                        }
                    })
                    .catch(err =>
                        console.error(err)
                    );
            });
        }
    }

    _endVideo = () => {
        if (this.camera) {
            if (this.recordSeconds < 150) {
                Toast.show('视频录制不能小于15秒', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
                return;
            }
            this.camera.stopCapture()
        }
    }

    onLoadVideo = ({ duration }) => {
        console.warn('duration:'+duration)
        this.props.getVideo && this.props.getVideo(this.state.videoUrl);
    };

    btnAlbum = () => {
        this.props.setState && this.props.setState({status:'loading', loadingHint:'加载中'});
        RNMediaPicker.showVideoPicker({
            count: 1,
            isCamera: false,
            isCrop: false,
            isGif: false,
            showCropCircle: false,
            circleCropRadius: 0,
            showCropFrame: true,
            showCropGrid: false,
            quality: 90,
            durationLimit: 60*10,
        }, (err, files) => {
            this.props.setState && this.props.setState({status:'content', loadingHint:''});
            if(!err && files.length > 0) {
                if (files[0].uri) {
                    this.setState({videoUrl:files[0].uri});
                }
            }
        });
    }

    flashLight = () => {
        if (this.state.flashMode === Camera.constants.TorchMode.off || this.state.flashMode === Camera.constants.TorchMode.auto) {
            this.setState({ flashMode: Camera.constants.TorchMode.on });
        } else {
            this.setState({ flashMode: Camera.constants.TorchMode.off });
        }
    }

    eventList = () => {
        this.props.eventSelect && this.props.eventSelect();
    }

    videoOnPress = () => {
        if (this.state.paused) {
            this.opPaused = false;
        }else {
            this.opPaused = true;
        }
        this.setState({paused:!this.state.paused});
    }

    //切换前后摄像头
    switchCamera = () => {
        if (this.state.isRecording) {
            return;
        }

        let cameraType = null;
        if(this.state.cameraType === Camera.constants.Type.back) {
            cameraType = Camera.constants.Type.front;
        }else{
            cameraType = Camera.constants.Type.back;
        }

        //p30直接切换摄像头画面会拉扯，所以先置空
        if(Platform.OS === 'android') {
            this.setState({cameraType: null}, () => {
                this.setState({cameraType: cameraType});
            });
        }else {
            this.setState({cameraType: cameraType});
        }
    }

    renderVideoView = () => {
        return (
            <View style={{flex:1, backgroundColor:'#000000'}}>
                <TouchableOpacity onPress={this.videoOnPress} activeOpacity={1}>
                    <Video {...this.props}
                        paused={this.state.paused}
                        rate={1}
                        style={{width:screenW, height:screenH}}
                        resizeMode={'contain'}
                        repeat={true}
                        onLoad={this.onLoadVideo}
                        source={{uri:this.state.videoUrl}}/>
                    {
                        this.state.paused ?
                            <View style={[styles.centerView, styles.absolute, {width:'100%', height:'100%'}]}>
                                <Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require('../img/mainhome/video.png')}/>
                            </View>
                            :null
                    }
                    {/*退出按钮*/}
                    <TouchableOpacity style={[styles.absolute, styles.centerView, {left:0, top:Display.w1(44), padding:Display.w1(12)}]} onPress={this.exitView}>
                        <Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require('./img/close.png')}/>
                    </TouchableOpacity>
                </TouchableOpacity>
            </View>
        )
    }

    renderCamera = () => {
        let captureTargetType = Platform.OS === "ios" ? Camera.constants.CaptureTarget.disk : Camera.constants.CaptureTarget.cameraRoll;
        return (
            <View style={{flex:1}}>
                {
                    this.state.AppStateState === 'active' && this.state.cameraType !== null ?
                        <Camera
                            ref={(cam) => {
                                this.camera = cam;
                            }}
                            style={{flex:1}}
                            type={this.state.cameraType}
                            captureTarget={captureTargetType}
                            captureQuality={'720p'}
                            torchMode={this.state.flashMode}
                        />
                        :null
                }
                {/*界面*/}
                <View style={[styles.absolute, styles.middle, {width:'100%', height:'100%'}]}>
                    {/*退出按钮*/}
                    <TouchableOpacity style={[styles.absolute, styles.centerView, {left:0, top:Display.w1(44), padding:Display.w1(12)}]} onPress={this.exitView}>
                        <Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require('./img/close.png')}/>
                    </TouchableOpacity>
                    {/*旋转、商品、闪光灯*/}
                    {
                        !this.state.isRecording ?
                            <View style={[styles.absolute, {right:0, top:Display.w1(44)}]}>
                                <TouchableOpacity style={[styles.centerView, {padding:Display.w1(12)}]} onPress={this.switchCamera}>
                                    <Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require('./img/rotating.png')}/>
                                    <TextView style={{fontSize:15, color:'#FFFFFF', marginTop:Display.w1(8)}}>旋转</TextView>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.centerView, {padding:Display.w1(12), marginTop:Display.w1(6)}]} onPress={this.flashLight}>
                                    {
                                        this.state.flashMode == Camera.constants.TorchMode.on ?
                                            <Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require('./img/flash_open.png')}/>
                                            :
                                            <Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require('./img/flash.png')}/>
                                    }
                                    <TextView style={{fontSize:15, color:'#FFFFFF', marginTop:Display.w1(8)}}>闪光灯</TextView>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.centerView, {padding:Display.w1(12), marginTop:Display.w1(6)}]} onPress={this.eventList}>
                                    <Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require('./img/ShoppingCart.png')}/>
                                    <TextView style={{fontSize:15, color:'#FFFFFF', marginTop:Display.w1(8)}}>商品</TextView>
                                </TouchableOpacity>
                            </View>
                            :null
                    }
                    {/*底部按钮*/}
                    <View style={[styles.absolute, styles.line, styles.centerView, {bottom:Display.w1(30), width:'100%'}]}>
                        {/*录像按钮*/}
                        {
                            !this.state.isRecording ?
                                <React.Fragment>
                                    <View style={styles.flex}/>
                                    <TouchableOpacity onPress={this._recordVideo}>
                                        <Image style={{width:Display.w1(60), height:Display.w1(60)}} source={require('./img/video.png')}/>
                                    </TouchableOpacity>
                                    <View style={styles.flex}>
                                        <TouchableOpacity style={[styles.centerView, {marginLeft:Display.w1(30)}]} onPress={press.onPress(this.btnAlbum)}>
                                            {
                                                this.state.albumDefImg ?
                                                    <View style={{borderWidth:1, borderColor:'#fff', borderRadius:4, overflow:'hidden'}}>
                                                        <Image style={{width:Display.w1(38), height:Display.w1(30)}} source={{uri:this.state.albumDefImg}}/>
                                                    </View>
                                                    :<Image style={{width:Display.w1(38), resizeMode:'contain'}} source={require('./img/album.png')}/>
                                            }
                                            <TextView style={{fontSize:15, color:'#FFFFFF', marginTop:Display.w1(5)}}>相册</TextView>
                                        </TouchableOpacity>
                                    </View>
                                </React.Fragment>
                                :
                                <StopVideoRecordBtn onPress={this._endVideo}
                                                    ref={(ref) => {
                                                        this.recordBtnRef = ref;
                                                    }}
                                />
                        }
                    </View>
                </View>
            </View>
        )
    }

    render() {
        return (
            <View style={{flex:1}}>
                {
                    this.state.videoUrl ?
                        this.renderVideoView()
                        :this.renderCamera()
                }
            </View>
        );
    }
}

export default ShortVideoRecord;

class StopVideoRecordBtn extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            progressRecord:0,
            recordSeconds:0,
        };
    }

    props: {
        onPress: PropTypes.func,
    };

    render() {
        let timeString = Math.floor(this.state.recordSeconds / 10);

        return (
            <TouchableOpacity style={[styles.centerView]} onPress={this.props.onPress}>
                <TextView style={{fontSize:15, color:'#fff', marginBottom:Display.w1(12)}}>{timeString}秒</TextView>
                <ProgressCircle
                    style={{
                        borderRadius: (Display.w1(88) + 2) / 2,
                        width: Display.w1(88) + 2,
                        height: Display.w1(88) + 2,
                        backgroundColor:'rgba(255,255,255,0.7)',
                    }}
                    size={Display.w1(88) + 2} // 圆的直径
                    progress={this.state.progressRecord} // 进度
                    color={global_mainColor.mainColor} // 颜色
                    thickness={2} // 内圆厚度
                    direction="clockwise" // 方向
                    borderWidth={0} // 边框
                    children={ // 子布局
                        <View style={[styles.absolute, styles.centerView, {width:'100%', height:'100%'}]}>
                            {/*<Image style={{width:Display.w1(88), height:Display.w1(88)}} source={require('./img/video_stop.png')}/>*/}
                            <View style={[styles.centerView, {width:Display.w1(48), height:Display.w1(48), borderRadius:Display.w1(24), backgroundColor:'#fff'}]}>
                                <View style={{width:Display.w1(15), height:Display.w1(15), borderRadius:3, backgroundColor:'rgba(46,109,255,1)'}}/>
                            </View>
                        </View>
                    }
                />
            </TouchableOpacity>
        );
    }
}
