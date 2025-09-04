import React, {
    Component,
    PureComponent
} from "react";
import PropTypes from "prop-types";
import {
    AppState,
    Image,
    Platform,
    Slider,
    TouchableOpacity,
    View
} from "react-native";
import Orientation from "react-native-orientation";
import util from "../../../../core/util";
import Display from "../../../../core/Display";
import StatusBarTextColor from "../../../../StatusBarTextColor";
import styles from "../../../../core/styles";
import press from "../../../../core/press";
import ArrowLeft from "../../../../component/ArrowLeft";
import TextView from "../../../../component/TextView";
import Video from "react-native-video";
import MultiView from "../../../../component/multiview";

export default class imVideo extends PureComponent {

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
        //this.setState({ paused: true, currentTime: 0 });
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

    exitView = () => {
        if (this.props.exitViewOnPress) {
            this.props.exitViewOnPress();
        }
    }

    renderTitle = () => {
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
                }, styles.middle]}
            >
                <TouchableOpacity style={{padding:Display.w1(15)}} onPress={press.onPress(this.exitView)}>
                    <ArrowLeft width={Display.w1(10)} height={Display.w1(15)} stroke={'#ffffff'}/>
                </TouchableOpacity>
                {/*<View style={[styles.centerView, {flex:1, marginLeft:Display.w1(10), marginRight:Display.w1(10)}]}>*/}
                {/*    <TextView style={{fontSize:18, color:'#ffffff'}} ellipsizeMode={"tail"} numberOfLines={1}>{this.props.titleStr}</TextView>*/}
                {/*</View>*/}
                <View style={{width:Display.w1(40)}}/>
            </View>
        );
    }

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
                       resizeMode="cover"
                       rate={1}
                       muted={false}
                       repeat={true}
                       paused={this.state.paused}
                       style={{width:this.props.width, height:this.props.height}}
                       onLoadStart={this._onLoadStart}
                       onLoad={this._onLoad}
                       onProgress={this._onProgress}
                       onEnd={this._onEnd}
                       onAudioFocusChanged={this.onAudioFocusChanged}//音频焦点丢失时的回调 - 如果焦点丢失则暂停
                       CallBuffer = { this.onBuffer } //当远程视频正在缓冲时，回调
                       onTimedMetadata = { this.onTimedMetadata }   //当流接收到一些元数据
                       source={this.props.source}
                />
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
