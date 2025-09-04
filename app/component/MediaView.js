/**
 *
 */
import React from 'react';
import PropTypes from 'prop-types';
import {View, TouchableOpacity, Image, BackHandler} from "react-native";
import press from "../core/press";
import util from "../core/util";
import ImageCache from "./ImageCache";
import VideoCache from "./VideoCache";
import NavView from "../core/NavView";
import MediaPageView from "./MediaPageView";
import ActionSub from "./ActionSub";
import styles from "../core/styles";
import * as Display from "../core/Display";
import api from "../core/api";
import AliyunPlayView from "../AliyunPlayView";
import constant from "../core/constant";
class MediaView extends NavView {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        source:null,
        data:undefined,
        width: 104,
        height: 104,
        borderWidth:2,
        borderColor:'#dddddd',
        backgroundColor:'#ffffff',
        list:[],
        index:0,
        showDelete:false,
        onSave:null,
        onSaves:null,
        onPress:null,
        borderRadius:2,
        borderTopRight:2,
        borderTopLeft:2,
        onPopup:null,
        videoPath:'',
        onPopupData:null,
        showPoster:true,
        paused:true,
        repeat:false,
        thumbnailRatio:1,
        resizeMode:"cover",
        videoImage:null,        //视频封面图
    }

    props : {
        source:any,
        data:any,
        borderRadius:PropTypes.number,
        borderTopRight:PropTypes.number,
        borderTopLeft:PropTypes.number,
        width: PropTypes.number,
        height: PropTypes.number,
        borderWidth:PropTypes.number,
        borderColor:any,
        backgroundColor:any,
        list:any,
        index:PropTypes.number,
        showDelete:PropTypes.bool,
        onSaves:PropTypes.func,
        onSave:PropTypes.func,
        onPress:PropTypes.func,
        onPopup:PropTypes.func,
        onPopupData:any,
        showPoster:PropTypes.bool,
        paused:PropTypes.bool,
        repeat:PropTypes.bool,
        thumbnailRatio:PropTypes.number,
        videoPath:PropTypes.string,
        resizeMode:PropTypes.string,
        videoImage:any,
    };

    popup = (visible) => {
        //新增区分视频或者图片分开看
        var images = [];
        var index = this.props.index;
        for(var i = 0;i<this.props.list.length;i++){
            if(!util.isVideo(this.props.list[i])){
                images.push(this.props.list[i]);
            }else{
                if(index >= i){
                    index = index -1;
                }
            }
        }
        if(index < 0){
           index = 0;
        }
        //添加点击事件后相应事件，如果没有事件则打开媒体页
        if(this.props.onPress){
            this.props.onPress();
        }else{
            if(this.props.source && this.props.source.uri && util.isVideo(this.props.source.uri)){
                this.openView("AliyunPlayView",{url:this.props.source.uri,videoPath:this.props.videoPath});
            }else{
                this.openView("MediaPageView",{list:images, index:index, showDelete:this.props.showDelete, onSaves:this.props.onSaves});
            }
            if(this.props.onPopup){
                this.props.onPopup(this.props.onPopupData);
            }
        }

    };

    editDelete = () => {
        if(!this.props.showDelete)return;
        this.props.onSave(this.props.data, null);
    }

    render() {
        var cache = null;
        if(this.props.source && this.props.source.uri) {
            if (util.isVideo(this.props.source.uri)) {
                let source = util.videoShotImg(this.props.source.uri);
                if (this.props.videoImage) {
                    source = this.props.videoImage;
                }
                cache =
                    <View style={{backgroundColor:"#eeeeee",width:this.props.width - 2 * this.props.borderWidth, height:this.props.height - 2 * this.props.borderWidth,borderRadius:this.props.borderRadius}}>
                        <ImageCache resizeMode="contain" width={this.props.width - 2 * this.props.borderWidth} height={this.props.height - 2 * this.props.borderWidth} borderTopRight={this.props.borderTopLeft} borderTopRight={this.props.borderTopRight} borderRadius={this.props.borderRadius} thumbnailRatio={this.props.thumbnailRatio} source={source}/>
                        <View style={[styles.center,styles.middle,styles.absolute,{width:this.props.width - 2 * this.props.borderWidth, height:this.props.height - 2 * this.props.borderWidth}]}>
                            <Image style={{width:Display.w1(30),height:Display.w1(30)}} source={require("../img/merchant/videoDefault.png")}></Image>
                        </View>
                    </View>

            } else {
                //cache = <ImageCache resizeMode={this.props.resizeMode} width={this.props.width - 2 * this.props.borderWidth} height={this.props.height - 2 * this.props.borderWidth} borderTopRight={this.props.borderTopLeft} borderTopRight={this.props.borderTopRight} borderRadius={this.props.borderRadius} thumbnailRatio={this.props.thumbnailRatio} source={this.props.source}/>
                cache = <ImageCache resizeMode={this.props.resizeMode} width={this.props.width - 2 * this.props.borderWidth} height={this.props.height - 2 * this.props.borderWidth} borderRadius={this.props.borderRadius} thumbnailRatio={this.props.thumbnailRatio} source={this.props.source}/>
            }
        }
		return (
		    <TouchableOpacity  activeOpacity={0.9} onPress={press.onPress(this.popup,true)}>
                <View style={[
                      {
                          justifyContent: 'center',
                          alignItems: 'center',
                      },
                      {
                          width:this.props.width,
                          height:this.props.height,
                      }]}>
                    {cache}
                    {
                        this.props.showDelete && this.props.source && this.props.source.uri ?
                            <TouchableOpacity style={{ position:"absolute", justifyContent: 'center', alignItems: 'center', top:0 + this.props.borderWidth, right:0 + this.props.borderWidth}} onPress={press.onPress(this.editDelete)}>
                                <Image source={require('../img/icon/close.png')} resizeMode='stretch' style={{width:20, height:20, borderTopRightRadius:this.props.borderRadius, borderBottomLeftRadius:this.props.borderRadius}}/>
                            </TouchableOpacity>
                            :
                            null
                    }
                </View>
            </TouchableOpacity>
		);
    }
}
export default MediaView;
