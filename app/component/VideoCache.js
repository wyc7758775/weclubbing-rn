/**
 *
 */
import React from 'react';
import PropTypes from 'prop-types';
import {View, Image, Platform} from 'react-native';
import Video from 'react-native-video';

import MultiView from "./multiview";
import Cache from "./Cache";
import api from "../core/api";
import styles from "../core/styles";
import TextView from "./TextView";
import util from "../core/util";
import constant from "../core/constant";

class VideoCache extends Cache {

    constructor(props) {
        super(props);
        this.state = {seek:0, paused:this.props.paused,muted:this.props.muted};
        this.cacheExt = '.mp4';
    }

    static defaultProps = {
        width:100,
        height:100,
        borderRadius:0,
        repeat:false,
        paused:true,
        positionKey:0,
        onLoad:null,
        onProgress:null,
        showPoster:false,
        autoPlay:false,
        muted:false,
        thumbnailRatio:3,
        getDurationTime:null,
    }

    props : {
        width:PropTypes.number,
        height:PropTypes.number,
        borderRadius:PropTypes.number,
        repeat:PropTypes.bool,
        paused:PropTypes.bool,
        positionKey:PropTypes.number,
        onLoad:PropTypes.func,
        onProgress:PropTypes.func,
        showPoster:PropTypes.bool,
        autoPlay:PropTypes.bool,
        muted:PropTypes.bool,
        thumbnailRatio:PropTypes.number,
        getDurationTime:PropTypes.func,
    };

    getSeek = (value) => {
        if(Platform.OS === 'android'){
            return value;
        } else {
            return {time:value, tolerance:100};
        }
    }

    paused = (paused) => {
        var p = (paused || !this.props.autoPlay);
        this.setState({seek:0, paused:p, muted: p ? true : false});
    };

    onLoad = ({ duration }) => {
        if (this.props.getDurationTime) {
            this.props.getDurationTime(duration);
        }
    };

    uriCache = (uri) =>{
        var ur = uri;
        if(this.cacheKey == 'cache'){
            var w = util.integer(constant.WINDOW.width);
            ur = ur + (ur.lastIndexOf("?") > 0 ? "&" : "?") + "x-oss-process=video/snapshot,t_1000,f_jpg,w_" + w + ",m_fast";
        }
        return ur;
    }

    onErrorNext = () =>{
        if(this.cacheKey == 'cache'){
            this.cacheKey = 'video';
            return true;
        }
        return false;
    }

    onLoadImage = (e) =>{
        this.cacheKey = 'video';
        this.loadNext(false, 100);
    }

    onErrorFormat = (e) =>{
        if(!this.unmount) {
            this.setState({status: "loading"});
        }
        if(this.props.source && this.props.source.uri){
            api.converInfo(
                this.props.source.uri,
                (status, resultCode, message, data) =>{
                    if(!this.unmount) {
                        this.setState({status: "loading"});
                    }
                    if(data && data.status == 1 && data.desUri){
                        this.realUri = data.desUri;
                        this.loadNext(true, 1000);
                    } else {
                        this.loadNext(true, 10000);
                    }
                },
                (status, resultCode, message, data) =>{
                    if(!this.unmount) {
                        this.setState({status: "loading"});
                    }
                    this.loadNext(true, 10000);
                }
            );
            return true;
        } else {
            return false;
        }
    };

    renderVideoView = () => {
        var sv = this.state['video'];
        return (
            <Video {...this.props}
                rate={1}
                muted={this.state.muted}
                seek={this.getSeek(this.state.seek)}
                paused={this.state.paused}
                style={{width:this.props.width,height:this.props.height,borderRadius:this.props.borderRadius}}
                source={sv}
                onLoad={this.onLoad}
                onProgress={this.props.onProgress}
                onErrorFormat={this.onErrorFormat}
                onError={this.error}/>
        );
    };

    renderPlayView  = () =>{
        var sc = this.state['cache'];
        var s = {
            position: 'absolute',
            left: 0, top: 0, right: 0, bottom: 0,
            justifyContent: 'center',
            alignItems: 'center',
        };
        if(!sc){
            s.backgroundColor = '#000000';
        }
        return (
            <View style={s}>
                <Image style={{width:32, height:32, resizeMode: 'contain',}} source={require("../img/icon/normal_playvideo.png")}/>
            </View>
        );
    }

    renderCacheView  = (cache) =>{
        return (
            <Image style={{ position: 'absolute',
                left: 0,
                top: 0,
                right: 0,
                bottom: 0, resizeMode: 'contain',
                backgroundColor:'#000000',}} source={cache} onError={this.error} onLoad={this.onLoadImage}/>
        );
    }

    renderContentView = () => {
        var cache = this.state['cache'];
        var cacheView = null;
        var playView = null;

        var showVideo = this.props.showPoster && this.state.paused ? false : true;
        var video = null;

        if(showVideo){
            var sv = this.state['video'];
            if(sv && sv.uri && sv.uri.length > 0){
                video = this.renderVideoView();
            } else {
                if(cache != null){
                    cacheView = this.renderCacheView(cache);
                }
            }
        } else {
            playView = this.renderPlayView();
            if(cache != null){
                cacheView = this.renderCacheView(cache);
            }
        }

        return (
            <View style={{width:this.props.width,height:this.props.height,borderRadius:this.props.borderRadius}}>
                {cacheView}
                {!showVideo ? playView : video}
            </View>
        );
    }

    render() {
        return (
            <MultiView
                width={this.props.width}
                height={this.props.height}
                status={this.state.status}
                borderRadius={this.props.borderRadius}
                renderContentView={this.renderContentView}
                renderErrorView={()=>{return <View style={[styles.container, styles.center, styles.middle, {width:this.props.width,height:this.props.height,backgroundColor:"rgba(102,102,102,0.2)"}]}><TextView>无法播放此视频</TextView></View>}}
                loadingHint=""/>
        );
    }

}
export default VideoCache;