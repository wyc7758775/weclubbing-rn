"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import { View,TouchableWithoutFeedback} from 'react-native';

import {IndicatorViewPager, PagerDotIndicator} from 'rn-viewpager';

import api from "../core/api";
import constant from "../core/constant";
import press from "../core/press";
import util from "../core/util";
import VideoCache from "./VideoCache";
import ImageCache from "./ImageCache";
import MediaDownloadView from "./MediaDownloadView";
import ButtonImage from "./ButtonImage";
import AliyunVideo from "./AliyunVideo";

class MediaPage extends Component<{}> {

    constructor(props) {
        super(props);
        this.refm = {};
        this.dv = null;
        this.index = this.props.index;
    }

    static defaultProps = {
        list:null,
        index:0,
        onPress:null,
        width: constant.WINDOW.width,
        height: constant.WINDOW.height,
        backgroundColor:'#000000',
        autoPlayEnable:false,
        indicator:true,

        showDelete:false,
        onDelete:null,
        watermark:false,
    }

    props : {

        list:any,
        index:PropTypes.number,
        onPress:PropTypes.func,
        width: PropTypes.number,
        height: PropTypes.number,
        backgroundColor:any,
        autoPlayEnable:PropTypes.bool,
        indicator:PropTypes.bool,

        showDelete:PropTypes.bool,
        onDelete:PropTypes.func,
        watermark:PropTypes.bool,
    };

    onRef = (v) => {
        if(v){
            this.refm[v.props.positionKey] = v;
            if(this.index == v.props.positionKey){
                if(this.dv && this.dv.cache){
                    this.dv.cache(v);
                }
            }
        }
    };

    onDownloadRef = (d) => {
        if(d){
            this.dv = d;
        }
        var ref = this.refm[this.index];
        if(this.dv && this.dv.cache){
            this.dv.cache(ref);
        }
    };

    onPageSelected = (page) => {
        this.play(page.position);
    };

    play = (index) => {
        if(this.index != index){
            ref = this.refm[this.index];
            if(ref && ref.paused){
                ref.paused(true);
            }
        }
        this.index = index;
        var ref = this.refm[index];
        if(ref && ref.paused){
            ref.paused(false);
        }
        if(this.dv && this.dv.cache){
            this.dv.cache(ref);
        }
    };

    onShow = () => {
        var ref = this.refm[this.index];
        if(this.dv && this.dv.cache){
            this.dv.cache(ref);
        }
    }

    zoomableOnNext = () => {
        var length = this.props.list ? this.props.list.length : 0;
        var i = this.index + 1;
        if(this.viewPager && i < length){
            this.viewPager.setPage(i);
        }
    }

    zoomableOnPrevious = () => {
        var i = this.index - 1;
        if(this.viewPager && i >= 0){
            this.viewPager.setPage(i);
        }
    }

    list = () => {
        var list = this.props.list;
        return list ? list : [];
    };

    onDelete = () =>{
        if(this.props.onDelete){
            this.props.onDelete(this.index);
        }
    };

    render() {
        var container = {width: this.props.width, height: this.props.height, backgroundColor:this.props.backgroundColor, };

        var list = this.list();
        var length = list.length;
        var arr = [];

        for (var i = 0; i < length; i++) {
            let item = list[i];
            var cache = null;
            if(util.isVideo(item)){
                var paused = this.props.index != i;
                cache = <TouchableWithoutFeedback key={"vct" + i + item} style={container} onPress={press.onPress(this.props.onPress)}>
                            <VideoCache key={"vc" + i + item} positionKey={i} ref={this.onRef} onShow={this.onShow}
                                        paused={paused} volume={1} muted={paused ? true : false} repeat={true} autoPlay={true} resizeMode="contain"
                                        source={api.toSource(item)} width={this.props.width} height={this.props.height} />
                        </TouchableWithoutFeedback>
            } else {
                cache = <ImageCache key={"ic" + i + item} positionKey={i} ref={this.onRef} source={api.toSource(item)}
                                    style={{resizeMode: 'contain',}} resizeMode="contain" watermark={this.props.watermark}
                                    width={this.props.width} height={this.props.height} onShow={this.onShow} thumbnailRatio={2}
                                    zoomable={true} zoomableOnPress={press.onPress(this.props.onPress)} zoomableOnNext={this.zoomableOnNext} zoomableOnPrevious={this.zoomableOnPrevious}/>
            }
            arr.push(<View key={"v" + i + item} style={[container]}>{cache}</View>);
        }
        if(length > 0){
            let indicator = null;
            if(this.props.indicator){
                indicator = <PagerDotIndicator pageCount={length} />;
            }
            var views = [];
            views.push(
                <IndicatorViewPager key="ivp" ref={(ref) =>{this.viewPager = ref}} initialPage={this.props.index}
                                    style={container} autoPlayEnable={this.props.autoPlayEnable} keyboardDismissMode="none" indicator={indicator}
                                    onPageSelected={this.onPageSelected}>
                    {arr}
                </IndicatorViewPager>
            );
            views.push(
                <MediaDownloadView key="mdv" ref={this.onDownloadRef} />
            );
            if(this.props.showDelete && this.props.onDelete){
                views.push(
                    <View key="remove" style={{position:'absolute',right:16,top:16}}>
                        <ButtonImage imageWidth={28} imageHeight={28} image={require("../img/bgDelete.png")} onPress={this.onDelete} />
                    </View>
                );
            }
            return (
                views
            );
        } else {
            return null;
        }
    }

}
export default MediaPage;
