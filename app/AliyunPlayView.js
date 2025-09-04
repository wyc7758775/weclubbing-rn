'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {Platform, StatusBar, View} from 'react-native';

import styles from "./core/styles";
import api from "./core/api";
import NavView from './core/NavView';

import MultiView from "./component/multiview";
import AliyunVideo from "./component/AliyunVideo";

class AliyunPlayView extends NavView {

    constructor(props) {
        super(props);

        this.source = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.url){
            this.source = this.props.navigation.state.params.url;
        }

        this.videoPath = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.videoPath){
            this.videoPath = this.props.navigation.state.params.videoPath;
        }

        this.sourceConvert = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.sourceConvert){
            this.sourceConvert = this.props.navigation.state.params.sourceConvert;
        }

        //视频尺寸
        this.sizeWidth = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.sizeWidth){
            this.sizeWidth = this.props.navigation.state.params.sizeWidth;
        }

        this.sizeHeight = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.sizeHeight){
            this.sizeHeight = this.props.navigation.state.params.sizeHeight;
        }

        this.callVideo = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.callVideo){
            this.callVideo = this.props.navigation.state.params.callVideo;
        }

        this.callVideo = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.downLoadVideo){
            this.downLoadVideo = this.props.navigation.state.params.downLoadVideo;
        }

        this.seekToTime = 0;
        if (this.props.navigation.state.params && this.props.navigation.state.params.seekToTime){
            this.seekToTime = this.props.navigation.state.params.seekToTime;
        }
    }

    componentDidMount() {
        // if(Platform.OS === 'android'){
        //     StatusBar.setBarStyle("light-content"); //状态栏文字颜色
        // }
    }

    componentWillUnmount(){
        if(this.callVideo){
            this.callVideo();
        }
        if (this.videoRef) {
            this.videoRef.Stop();
        }
        // if(Platform.OS === 'android'){
        //     StatusBar.setBarStyle("dark-content"); //状态栏文字颜色
        // }
    }

    renderContentView = () => {
        return (
            <View style={styles.container}>
                <AliyunVideo
                    ref={ref => {this.videoRef = ref;}}
                    showTitle={true}
                    showTimeLine={true}
                    seekTo={this.seekToTime}
                    source={api.toSource(this.source)}
                    sourceConvert={this.sourceConvert}
                    sourceWidth={this.sizeWidth}
                    sourceHeight={this.sizeHeight}
                    videoPath={this.videoPath}
                    downLoadVideo={this.downLoadVideo}
                />
            </View>
        );
    };

    render() {
        return (
            <MultiView renderContentView={this.renderContentView} />
        );
    }

}
export default AliyunPlayView;
