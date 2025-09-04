/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, Platform, TouchableOpacity, Slider, AppState} from 'react-native';
import Video from 'react-native-video';
import Orientation from "react-native-orientation";

import MultiView from "./multiview";
import Cache from "./Cache";
import Display from "../core/Display";
import styles from "../core/styles";
import TextView from "./TextView";
import press from "../core/press";
import util from "../core/util";
import ArrowLeft from "./ArrowLeft";
import StatusBarTextColor from "../StatusBarTextColor";

class PlayVideo extends Component {

    constructor(props) {
        super(props);

        this.state = {
            currentTime: 0,
            duration: 0,
            disablePanel:false,
            paused:false,
            bFullScreen:false,
        };

        this.player = null;
        this.isSlideChange = false; //进度条是否在拖动
    }

    static defaultProps = {
        width:100,
        height:100,
        titleStr:'',
        source:null,
        exitViewOnPress:null,
    }

    props : {
        width:PropTypes.number,
        height:PropTypes.number,
        titleStr:PropTypes.string,
        source:any,
        exitViewOnPress:PropTypes.func,
    };

    componentDidMount() {
        // Orientation.lockToLandscape();
        AppState.addEventListener('change', this._handleAppStateChange);
    }

    componentWillUnmount() {
        //竖屏
        Orientation.lockToPortrait();
        this.disablePanelTimer && clearTimeout(this.disablePanelTimer);
        AppState.removeEventListener('change', this._handleAppStateChange);
    }

    _handleAppStateChange = (nextAppState) => {
        //切换到后台暂停播放
        if (nextAppState === 'background') {
            this.setState({paused: true});
        }
    }

    tooglePanel = () => {
        this.disablePanelTimer && clearTimeout(this.disablePanelTimer);
        this.disablePanelTimer = null;
        var disablePanel = this.state.disablePanel;
        if (disablePanel) {
            //显示
            this.disablePanelTimer = setTimeout(this.tooglePanel, 5000);
        }else {
            //隐藏
        }
        this.setState({disablePanel:!disablePanel});
    }

    _onProgress = ({ currentTime }) => {
        if (!this.isSlideChange) {
            this.setState({ currentTime });
        }
    };

    _onLoadStart = (...args) => {
        this.setState({status:'loading'});
    };

    _onLoad = ({ duration }) => {
        if (!this.disablePanelTimer) {
            this.disablePanelTimer = setTimeout(this.tooglePanel, 5000);
        }
        this.setState({ duration:duration, status:'content' });
    };

    _onEnd = () => {
        this.setState({ paused: true, currentTime: 0 });
    };

    onAudioFocusChanged = () => {
        this.setState({ paused: true });
    };

    onBuffer = (e) => {
        if (e) {

        }
    }

    onTimedMetadata = (e) => {
        if (e) {

        }
    }

    onSlideChange = (currentTime) => {
        this.disablePanelTimer && clearTimeout(this.disablePanelTimer);
        this.disablePanelTimer = null;

        this.isSlideChange = true;
        const { paused } = this.state;
        this.setState({paused:false, currentTime:currentTime });
    };

    seekTo = (currentTime) => {
        var self = this;
        if (this.player) {
            this.player.seek(currentTime);
            this.setState({ paused:false, currentTime:currentTime },
                ()=> {
                    self.isSlideChange = false;
                }
            );
        }
        this.disablePanelTimer && clearTimeout(this.disablePanelTimer);
        this.disablePanelTimer = setTimeout(this.tooglePanel, 5000);
    };

    btnPause = () => {
        var bPause = this.state.paused;
        this.setState({ paused:!bPause });
    }

    btnFullScreen = () => {
        var bFullScreen = this.state.bFullScreen;
        if (!bFullScreen) {
            //横屏
             Orientation.lockToLandscapeRight();
        }else {
            //竖屏
            // Orientation.lockToLandscapeRight();
            Orientation.lockToPortrait();
        }
        this.setState({bFullScreen:!bFullScreen});
    }

    formatTime = (time = 0) => {
        const { showRemainingTime, duration } = this.state;
        const symbol = showRemainingTime ? "-" : "";
        time = Math.min(Math.max(time, 0), duration);
        const minutes = time / 60;
        const seconds = time % 60;

        var formattedMinutes = Math.floor(minutes).toFixed(0);
        var formattedSeconds = Math.floor(seconds).toFixed(0);
        if (formattedSeconds < 10) {
            formattedSeconds = '0' + formattedSeconds;
        }
        return `${symbol}${formattedMinutes}:${formattedSeconds}`;
    };

    exitView = () => {

        var bFullScreen = this.state.bFullScreen;
        if (bFullScreen) {
            Orientation.lockToPortrait();
            this.setState({ bFullScreen:!bFullScreen });
            return;
        }

        if (this.props.exitViewOnPress) {
            this.props.exitViewOnPress();
        }
    }

    renderTitle = () => {
        if (this.state.disablePanel) {
            return null;
        }
        var titleHeight = Platform.OS === 'ios' ? util.iphoneStatusBarHeight() : Display.w(StatusBarTextColor.BAR_HEIGHT);
        return (
            <View
                style={[{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    zIndex: 9999,
                    paddingLeft: 0,
                    paddingRight: Display.w1(15),
                    width: "100%",
                    height:Display.w1(50)+titleHeight,
                    flexDirection: "row",
                    backgroundColor: "rgba(0, 0, 0, 0.1)"
                }, styles.middle]}
            >
                <TouchableOpacity style={{padding:Display.w1(15)}} onPress={press.onPress(this.exitView)}>
                    <ArrowLeft width={Display.w1(10)} height={Display.w1(15)} stroke={'#ffffff'}/>
                </TouchableOpacity>
                <View style={[styles.centerView, {flex:1, marginLeft:Display.w1(10), marginRight:Display.w1(10)}]}>
                    <TextView style={{fontSize:18, color:'#ffffff'}} ellipsizeMode={"tail"} numberOfLines={1}>{this.props.titleStr}</TextView>
                </View>
                <View style={{width:Display.w1(40)}}/>
            </View>
        );
    }

    renderSlider = () => {
        const { currentTime, duration , disablePanel} = this.state;
        return disablePanel || !duration ? null : (
            <View
                style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    zIndex: 9999,
                    paddingLeft: Display.w1(20),
                    paddingRight: Display.w1(20),
                    width: "100%",
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "rgba(0, 0, 0, 0.1)"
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
                <Slider
                    step={1}
                    style={{ flex: 1, height: Display.w1(40), marginLeft:Display.w1(10), marginRight:Display.w1(10) }}
                    value={currentTime}
                    thumbTintColor="#11a4f0"
                    minimumTrackTintColor="#11a4f0"
                    maximumTrackTintColor="#fff"
                    maximumValue={duration}
                    onValueChange={this.onSlideChange} //当用户正在拖拽滑动滑块的时候连续回调这个函数
                    onSlidingComplete={this.seekTo} //当用户完成滑块滑动的时候，回调这个函数
                />
                <View style={{marginRight:Display.w1(20)}}>
                    <TextView style={{ color: "#fff", fontSize:12 }}>
                        {this.formatTime(duration - currentTime)}
                    </TextView>
                </View>
                <TouchableOpacity activeOpacity={1} onPress={press.onPress(this.btnFullScreen)}>
                        <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('../img/icon/VideoPlayer/FullScreen.png')}/>
                </TouchableOpacity>
            </View>
        );
    };

    renderContentView = () => {
        return (
            <TouchableOpacity style={[{width:this.props.width, height:this.props.height, backgroundColor:'#000000'}]} activeOpacity={1}
                onPress={press.onPress(this.tooglePanel)}
            >
                {
                    this.renderTitle()
                }
                <Video {...this.props}
                       ref={videoPlayer => (this.player = videoPlayer)}
                       resizeMode="contain"
                       rate={1}
                       muted={false}
                       paused={this.state.paused}
                       style={{width:this.props.width, height:this.props.height}}
                       onLoadStart={this._onLoadStart}
                       onLoad={this._onLoad}
                       onProgress={this._onProgress}
                       onEnd={this._onEnd}
                       onAudioFocusChanged={this.onAudioFocusChanged}//音频焦点丢失时的回调 - 如果焦点丢失则暂停
                       CallBuffer = { this.onBuffer } //当远程视频正在缓冲时，回调
                       onTimedMetadata = { this.onTimedMetadata }   //当流接收到一些元数据
                       source={this.props.source}/>
                {
                    this.renderSlider()
                }
            </TouchableOpacity>
        );
    }

    render() {
        return (
            <MultiView
                width={this.props.width}
                height={this.props.height}
                status={this.state.status}
                renderContentView={this.renderContentView}
                renderErrorView={()=>{return <View style={[styles.container, styles.center, styles.middle, {width:this.props.width,height:this.props.height,backgroundColor:"rgba(102,102,102,0.2)"}]}><TextView>无法播放此视频</TextView></View>}}
                loadingHint=""/>
        );
    }

}
export default PlayVideo;
