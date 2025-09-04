/**
    @activeName:  修改视频播放的逻辑
    @description:  不用等待视频加载完毕才能够滑动页面
    @author: 吴雨村
    @time: 2020-09-27 11:01:20
**/
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Image,
    Platform,
    TouchableOpacity,
    Slider,
    AppState,
    DeviceEventEmitter,
    ActivityIndicator
} from 'react-native';

import Toast from "react-native-root-toast";

import MultiView from "./multiview";
import ImageCache from "./ImageCache";
import Display from "../core/Display";
import styles from "../core/styles";
import TextView from "./TextView";
import press from "../core/press";
//import AliyunPlayView from 'react-native-aliyun-playview';
import constant from "../core/constant";
import ArrowLeft from "./ArrowLeft";
import util from "../core/util";
import * as StatusBarTextColor from "../StatusBarTextColor";
import * as api from "../core/api";
import ButtonImage from "./ButtonImage";
import * as operaFile from "../huanxinim/operaFile";
import Video from "react-native-video";
import VideoResizeMode from "react-native-video/VideoResizeMode";
//import IdleTimerManager from 'react-native-idle-timer';

//阿里云视频点播事件枚举状态
var  AliYunVideoEventType  = {
    AliyunVodPlayerEventPrepareDone:0,
    AliyunVodPlayerEventPlay:1,
    AliyunVodPlayerEventFirstFrame:2,
    AliyunVodPlayerEventPause:3,
    AliyunVodPlayerEventStop:4,
    AliyunVodPlayerEventFinish:5,
    AliyunVodPlayerEventBeginLoading:6,
    AliyunVodPlayerEventEndLoading:7,
    AliyunVodPlayerEventSeekDone:8
}

class AliyunVideo extends Component {

    constructor(props) {
        super(props);

        this.state = {
            currentTime: 0,
            duration: 0,
            disablePanel:false,
            paused:this.props.paused,
            bFullScreen:false,
            status:'loading',
            source:null,
            bIsSeeking:false,
            seek:this.props.seekTo,
        };
        this.player = null;
        this.videoPlayEnd = false;
        this.isSlideChange = false;
        console.warn(this.props.seekTo)
    }

    static defaultProps = {
        width:constant.WINDOW.width,
        height:constant.WINDOW.height,
        sourceWidth:null,
        sourceHeight:null,//视频尺寸
        titleStr:"",
        source:null,
        sourceConvert:null,
        exitViewOnPress:null,
        paused:false,
        showTitle:false,
        showTimeLine:false,
        repeat:false,
        onPress:null,
        videoPath:'',
        seekTo:0,
        timeLineBottom:Display.w1(50),
        callbackCurrentTime:null,
        downLoadVideo:false,
    }

    props : {
        width:PropTypes.number,
        height:PropTypes.number,
        sourceWidth:PropTypes.number,
        sourceHeight:PropTypes.number,
        titleStr:PropTypes.string,
        videoPath:PropTypes.string,
        source:any,
        sourceConvert:any,
        exitViewOnPress:PropTypes.func,
        paused:PropTypes.boolean,
        showTitle:PropTypes.boolean,
        showTimeLine:PropTypes.boolean,
        repeat:PropTypes.boolean,
        onPress:PropTypes.func,
        seekTo:PropTypes.number,
        timeLineBottom:PropTypes.number,
        callbackCurrentTime:PropTypes.func,
        downLoadVideo:PropTypes.boolean,
    };

    tooglePanel = () => {
        if (this.props.onPress) {
            this.props.onPress();
            return;
        }

        var disablePanel = this.state.disablePanel;
        if (disablePanel) {
            //显示
            this.disablePanelTimer && clearTimeout(this.disablePanelTimer);
            this.disablePanelTimer = null;
            this.disablePanelTimer = setTimeout(this.tooglePanel, 5000);
        }else {
            //隐藏
        }
        this.setState({disablePanel:!disablePanel});
    }

    componentDidMount() {
        if (this.props.sourceConvert) {
            this.setState({source:this.props.sourceConvert});
        } else if(this.props.source && this.props.source.uri){
            var reg = /^(outin-.*.oss-cn-shanghai.aliyuncs|vod.vicpalm).com.*$/;
            if(reg.test(this.props.source.uri)){
                this.setState({source:this.props.source.uri});
            }else{
                api.convert_vod_info(this.props.source.uri,this.convertSuccess,this.convertError)
            }
        }
        //IdleTimerManager.setIdleTimerDisabled(true);

        AppState.addEventListener('change', this._handleAppStateChange);
    }
    componentWillUnmount() {
        this.disablePanelTimer && clearTimeout(this.disablePanelTimer);
        this.videoRef && this.videoRef.stop();
        AppState.removeEventListener('change', this._handleAppStateChange);
        //IdleTimerManager.setIdleTimerDisabled(false);
    }

    changeSource = (url) => {
        api.convert_vod_info(url,this.convertSuccess,this.convertError)
    }

    _handleAppStateChange=(e)=>{
        if(AppState.currentState == "background"){
            this.pause();
        }else if(AppState.currentState == "active"){
            //this.videoRef && this.videoRef.resume();
        }
    }

    convertSuccess = (status, resultCode, message, data) =>{
        if(data && data.desUri){
            this.setState({source:data.desUri})
        }else{
            this.setState({source:this.props.source ? this.props.source.uri:null});
        }
    }

    convertError =(status, resultCode, message, data) =>{
        this.setState({source:this.props.source ? this.props.source.uri:null});
    }

    seekTo = (currentTime) => {

        this.setState({currentTime:currentTime,seek:currentTime});
        if(this.videoNomalRef){
            this.videoNomalRef.seek(currentTime)
        }

        // if (this.videoRef) {
        //     this.isSlideChange = false;
        //     this.setState({ paused:false, currentTime:currentTime });
        // }
        // this.disablePanelTimer && clearTimeout(this.disablePanelTimer);
        // this.disablePanelTimer = setTimeout(this.tooglePanel, 5000);
        // if (this.videoRef) {
        //     // this.setState({paused: true}, () => {
        //     //     this.videoRef && this.videoRef.pause();
        //     // });
        //     // this.videoRef.seekToTime((currentTime)*1000);
        //     this.setState({bIsSeeking:true}, ()=>{
        //         let curTime = currentTime;
        //         if (Platform.OS == 'android'){
        //             curTime = currentTime*1000;
        //         }
        //         this.videoRef.seekToTime(curTime);
        //     });
        // }
    };

    onSlideChange = (currentTime) => {
        this.disablePanelTimer && clearTimeout(this.disablePanelTimer);
        this.disablePanelTimer = null;

        this.isSlideChange = true;
        const { paused } = this.state;
        this.setState({paused:true, seek:currentTime, currentTime:currentTime});
    };

    renderTitle = () => {
        if (this.state.disablePanel || !this.props.showTitle) {
            return null;
        }
        var titleHeight = Platform.OS === 'ios' ? util.iphoneStatusBarHeight() : Display.w(StatusBarTextColor.BAR_HEIGHT);
        return (

        <View style={[{
                position: "absolute",
                top: 0,
                left: 0,
                zIndex: 9999,
                marginTop:titleHeight+Display.w1(6),
                marginLeft:Display.w1(10),
                width:this.props.sourceWidth,
                height:Display.w1(30),
                borderRadius:0,
                flexDirection: "row",
            }, styles.middle]}
        >
            <TouchableOpacity style={{padding:Display.w1(15)}} onPress={press.onPress(()=>{
                DeviceEventEmitter.emit('NavView', {func:'pop'});
            })}>
                <ArrowLeft width={Display.w1(10)} height={Display.w1(15)} stroke={'#ffffff'}/>
            </TouchableOpacity>
            <View style={[styles.centerView,styles.flex]}>
                    <TextView style={{fontSize:18, color:'#ffffff'}} ellipsizeMode={"tail"} numberOfLines={1}>{this.props.titleStr}</TextView>
                </View>
                <View style={{width:Display.w1(40)}}/>
            </View>

        );
    }

    renderSlider = () => {
        const { currentTime, duration , disablePanel} = this.state;
        return disablePanel || !duration || !this.props.showTimeLine ? null : (
            <View
                style={{
                    position: "absolute",
                    bottom: this.props.timeLineBottom,
                    left: 0,
                    zIndex: 9999,
                    marginLeft: Display.w1(15),
                    marginRight: Display.w1(15),
                    paddingLeft: Display.w1(10),
                    paddingRight: Display.w1(10),
                    width: constant.WINDOW.width - Display.w1(30),
                    borderRadius:4,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "rgba(0, 0, 0, 0.4)"
                }}
            >
                <TouchableOpacity activeOpacity={1} onPress={press.onPress(this.btnPause)}>
                    {
                        this.state.paused ?
                            <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('../img/icon/VideoPlayer/VideoPlay.png')}/>
                            :
                            <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('../img/icon/VideoPlayer/VideoPause.png')}/>
                    }
                </TouchableOpacity>
                <View style={{marginLeft:Display.w1(10)}}>
                    <TextView style={{ color: "#fff", fontSize:12 }}>
                        {this.formatTime(currentTime)}
                    </TextView>
                </View>
                <Slider
                    step={1}
                    style={{ flex: 1, height: Display.w1(40) }}
                    value={currentTime}
                    thumbTintColor="#11a4f0"
                    minimumTrackTintColor="#11a4f0"
                    maximumTrackTintColor="#fff"
                    maximumValue={duration}
                    onValueChange={this.onSlideChange} //当用户正在拖拽滑动滑块的时候连续回调这个函数
                    onSlidingComplete={this.seekTo} //当用户完成滑块滑动的时候，回调这个函数
                />
                <View>
                    <TextView style={{ color: "#fff", fontSize:12 }}>
                        {this.formatTime(duration)}
                    </TextView>
                </View>

                {/*<TouchableOpacity activeOpacity={1} onPress={press.onPress(this.btnFullScreen)}>*/}
                    {/*<Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('../img/icon/VideoPlayer/FullScreen.png')}/>*/}
                {/*</TouchableOpacity>*/}
            </View>
        );
    };

    formatTime = (time = 0) => {
        const { showRemainingTime, duration } = this.state;
        const symbol = showRemainingTime ? "-" : "";
       // time = Math.min(Math.max(time, 0), duration);
        const minutes = time / 60;
        const seconds = time % 60;

        var formattedMinutes = Math.floor(minutes).toFixed(0);
        var formattedSeconds = Math.floor(seconds).toFixed(0);
        if (formattedMinutes < 10) {
            formattedMinutes = '0' + formattedMinutes;
        }

        if (formattedSeconds < 10) {
            formattedSeconds = '0' + formattedSeconds;
        }
        return `${symbol}${formattedMinutes}:${formattedSeconds}`;
    };

    Stop = () => {
        if(this.videoRef){
            this.videoRef.stop();
        }
    }
    resume = () => {
        if(this.videoRef){
            this.videoRef.resume();
            this.setState({paused: false});
        }
    }
    pause = () => {
        //this.setState({paused: true});
        this.setState({seek:0, paused:true, muted: true});
        // if(this.videoRef){
        //     this.videoRef.pause();
        //     this.setState({paused: true});
        // }
    }

    reStart = () => {
        this.videoRef && this.videoRef.rePlay();
    }

    getCurrentTime =()=>{
        if(this.state.currentTime && this.state.currentTime>0){
            return this.state.currentTime;
        }else{
            return 0;
        }
    }

    btnPause = () =>{
        if (this.videoPlayEnd) {
            this.setState({paused: false}, () => {
                this.videoRef && this.videoRef.rePlay();
            });
        } else if (this.state.paused) {
            this.setState({paused: false}, () => {
                this.videoRef && this.videoRef.resume();
            });
        } else {
            this.setState({paused: true}, () => {
                this.videoRef && this.videoRef.pause();
            });
        }
        this.videoPlayEnd = false;
    }

    getSeek = (value) => {
        if(Platform.OS === 'android'){
            return value;
        } else {
            return {time:value, tolerance:100};
        }
    }

    renderContentView = () => {
        const { callbackCurrentTime } = this.props;
        if(this.state.source == null){
            return;
        }
        var sourceHeight = constant.WINDOW.width * (9 / 16);
        if (this.props.sourceWidth && this.props.sourceHeight) {
            var radio = Math.floor(this.props.sourceHeight / this.props.sourceWidth * 100) / 100;
            sourceHeight = constant.WINDOW.width * radio;
        }
        return (
            <TouchableOpacity style={[{width:this.props.width, height:this.props.height, backgroundColor:'#000000'}]} activeOpacity={1}
                              onPress={press.onPress(this.tooglePanel)}
            >
                <Video
                    ref={ref => {
                        this.videoNomalRef = ref;
                    }}
                        {...this.props}
                       rate={1}
                       resizeMode={VideoResizeMode.contain}
                       muted={false}
                       showPoster={true}
                       autoPlay={false}
                       repeat={this.props.repeat}
                       seek={this.getSeek(this.state.seek)}
                       onLoad={(data)=>{
                           this.setState({duration:data.duration})
                       }}
                       onProgress={(data)=>{
                           this.setState({currentTime:data.currentTime})
                           callbackCurrentTime && callbackCurrentTime(data.currentTime);
                       }}
                       currentTime={this.props.seekTo}
                       paused={this.state.paused}
                       style={{width:this.props.width,height:this.props.height}}
                       source={{uri:this.state.source}}
                />

                {
                    this.props.source && this.state.duration == 0 ?
                        <View style={[
                            styles.absolute,
                            styles.centerView,
                            {
                                width:this.props.width,height:this.props.height,
                            }
                        ]}>
                            <Image style={[styles.absolute,{
                                width:this.props.width,height:this.props.height,

                            }]} resizeMode={'contain'} source={{uri:util.videoShotImg(this.props.source.uri)}}></Image>
                            <ActivityIndicator color={"#ffffff"}/>
                        </View> :null
                }

                {/*<AliyunPlayView*/}
                {/*    ref={ref => {*/}
                {/*        this.videoRef = ref;*/}
                {/*    }}*/}
                {/*    style={[{width:this.props.width,height:this.props.height}]}*/}
                {/*    prepareAsyncParams={{*/}
                {/*        type: 'url',*/}
                {/*        url: this.state.source,*/}
                {/*        path:this.props.videoPath*/}
                {/*    }}*/}
                {/*    onPlayingCallback={data => {*/}
                {/*        if (this.state.paused) {*/}
                {/*            return;*/}
                {/*        }*/}
                {/*        if (this.state.bIsSeeking) {*/}
                {/*            return;*/}
                {/*        }*/}
                {/*        if (this.isSlideChange) {*/}
                {/*            return;*/}
                {/*        }*/}
                {/*        let durationTime = data.nativeEvent.duration/1000;*/}
                {/*        let currentTime = data.nativeEvent.currentTime/1000;*/}
                {/*        if(Platform.OS === 'ios'){*/}
                {/*            durationTime = data.nativeEvent.duration;*/}
                {/*            currentTime = data.nativeEvent.currentTime;*/}
                {/*        }*/}
                {/*        callbackCurrentTime && callbackCurrentTime(currentTime);*/}
                {/*        // console.warn(data.nativeEvent.currentTime, data.nativeEvent.duration);*/}
                {/*        this.setState({*/}
                {/*            currentTime:parseInt(currentTime),*/}
                {/*            duration:parseInt(durationTime)*/}
                {/*        });*/}
                {/*    }}*/}
                {/*    onEventCallback={data => {*/}
                {/*        //console.log('onEventCallback', data.nativeEvent);*/}
                {/*        let durationTime = this.state.duration/1000;*/}
                {/*        if(Platform.OS === 'ios'){*/}
                {/*            durationTime = this.state.duration;*/}
                {/*        }*/}
                {/*        // this.setState({status:'content'});*/}
                {/*        //视频加载结束*/}
                {/*        if (Number(data.nativeEvent.event) === AliYunVideoEventType.AliyunVodPlayerEventFirstFrame) {*/}
                {/*            //this.viewRef && this.viewRef.hideLoading();*/}
                {/*            // this.setState({status:'content'});*/}
                {/*            // if(this.props.seekTo >0 ){*/}
                {/*            //     this.videoRef && this.videoRef.seekToTime(this.props.seekTo);*/}
                {/*            // }*/}
                {/*            if(this.props.paused){*/}
                {/*                this.videoRef && this.videoRef.pause();*/}
                {/*            }*/}
                {/*        }*/}
                {/*        //视频播放结束*/}
                {/*        if (data.nativeEvent.event === AliYunVideoEventType.AliyunVodPlayerEventFinish) {*/}
                {/*            if(this.props.repeat){*/}
                {/*                this.videoRef && this.videoRef.rePlay();*/}
                {/*            }else{*/}
                {/*                this.videoPlayEnd = true;*/}
                {/*                this.setState({paused: true, currentTime:parseInt(durationTime)});*/}
                {/*            }*/}
                {/*        }*/}
                {/*        if (data.nativeEvent.event === AliYunVideoEventType.AliyunVodPlayerEventSeekDone) {*/}
                {/*            this.setState({paused: false, bIsSeeking:false}, () => {*/}
                {/*                // this.videoRef && this.videoRef.resume();*/}
                {/*            });*/}
                {/*        }*/}
                {/*    }}*/}
                {/*/>*/}



                {
                    this.state.paused ?
                    <View
                        style={[styles.absolute,styles.centerView,{width:this.props.width, height:this.props.height}]}
                    >
                        <TouchableOpacity
                            onPress={() => {
                                if (this.videoPlayEnd) {
                                    this.videoRef && this.videoRef.rePlay();
                                    this.setState({paused: false});
                                } else if (this.state.paused) {
                                    this.videoRef && this.videoRef.resume();
                                    this.setState({paused: false});
                                } else {
                                    this.videoRef && this.videoRef.pause();
                                    this.setState({paused: true});
                                }
                                this.videoPlayEnd = false;
                            }}
                        >
                            <Image
                                style={{width:Display.w1(60),height:Display.w1(60)}}
                                source={require("../img/merchant/videoDefault.png")}
                            />
                        </TouchableOpacity>
                    </View>: null}

                {
                    this.renderTitle()
                }
                {/*{*/}
                    {/*this.state.status == 'loading' && this.props.source ?*/}
                        {/*<View style={[styles.absolute, styles.centerView, {width:'100%', height:'100%'}]}>*/}
                            {/*<ImageCache source={util.videoShotImg(this.props.source.uri)} width={constant.WINDOW.width} height={sourceHeight}/>*/}
                        {/*</View>*/}
                        {/*: null*/}
                {/*}*/}
                {
                    this.renderSlider()
                }

                {
                   this.props.downLoadVideo && this.props.source && this.props.source.uri ?
                        <View key="download" style={{position:'absolute',right:16,bottom:16}}>
                            <ButtonImage imageWidth={28} imageHeight={28} image={require("../img/download.png")} onPress={()=>{
                                Toast.show('开始下载视频到相册',{duration: Toast.durations.SHORT, position: Toast.positions.CENTER})
                                operaFile.downLoadFileSaveCameraRoll(this.props.source.uri,(status)=>{

                                })
                            }}/>
                        </View>:null
                }

            </TouchableOpacity>
        );
    }

    render() {
        return (
            // <MultiView
            //     width={this.props.width}
            //     height={this.props.height}
            //     status={this.state.status}
            //     initContainerBgColor={"transparent"}
            //     loadingContainerBgColor={"transparent"}
            //     renderContentView={this.renderContentView}
            //     renderErrorView={()=>{return <View style={[styles.container, styles.center, styles.middle, {width:this.props.width,height:this.props.height,backgroundColor:"rgba(102,102,102,0.2)"}]}><TextView>无法播放此视频</TextView></View>}}
            //     loadingHint=""/>
            <View style={{width:this.props.width, height:this.props.height}}>
                {
                    this.renderContentView()
                }
            </View>

        );
    }

}
export default AliyunVideo;
