/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, TextInput, Image, TouchableOpacity, Dimensions} from "react-native";

import styles from '../core/styles';
import constant from "../core/constant";
import TextView from "../component/TextView";
import api from "../core/api";
import press from "../core/press";
import Username from "../Username";
import Display from "../core/Display";
import util from "../core/util";
import ImageCache from "../component/ImageCache";
//import AnalyticsUtil from "../AnalyticsUtil";


class LearningGardenItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            tags:[],
            rank:null,
            tagRank:null,
        }
    }


    static defaultProps = {
        data:null,
        onPress:null,
        margin:0,
        index:0,
        width: Display.w1(343),
        height:Display.w1(104),
        onPressShare:null,
        rankType:"country",
        thumbnailRatio:1,
    }

    props : {
        data:any,
        onPress:PropTypes.func,
        onPressShare:PropTypes.func,
        margin:PropTypes.num,
        index:PropTypes.num,
        width:PropTypes.num,
        height:PropTypes.num,
        rankType:PropTypes.string,
        thumbnailRatio:PropTypes.num,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    //打开直播
    openLive = () => {
        if(this.props.data && this.props.data.userId && this.props.data.code){
            util.QueryEnterpriseLiveBroadcastList(this.props.data,0);
        }
    }

    render() {

        let data = this.props.data;
        if (data == null || data == undefined){
            return null;
        }

        let name = data && data.title ? data.title : "";
        if(name){
            name = name.replace(/[\r\n]/g,"");
        }



        let bg = "";
        let media = '';
        let mediaType = '';
        let imageType = null;
        if(data && data.media && data.media == "editor"){
            mediaType = '阅读·';
        }else if(data && data.media && data.media == "image"){
            mediaType = '阅读·';
        }else if(data && data.media && data.media == "audio"){
            imageType = require('../img/empty/Learn_audio.png');
            mediaType = '播放·';
        }else if(data && data.media && data.media == "video"){
            imageType = require('../img/empty/Learn_video.png');
            mediaType = '播放·';
            //视频第一贞
            // let dataUrl = api.toSource(data.url);
            // bg = api.toSource(util.videoShotImg(dataUrl.uri))

        }
        media = data.reading || data.reading != null || data.reading != undefined ? mediaType + data.reading : '';
        if (data && data.icon) {
            bg = api.toSource(data.icon)
        }

        // if (data && data.url) {
        //     if (util.isAudio(data.url)) {
        //
        //
        //
        //     } else if (util.isVideo(data.url)) {
        //
        //
        //
        //     } else if (util.isImage(data.url)) {
        //
        //         bg = api.toSource(data.url)
        //
        //     }else if (util.isHTML(data.url)) {
        //
        //         bg = api.toSource(data.icon)
        //     }
        // }

        return (
            <TouchableOpacity activeOpacity={1} onPress={()=>{this.props.onPress(data)}} style={[styles.line,styles.middle,{
                marginRight:Display.w1(16),
                marginLeft:Display.w1(16),
                marginTop:Display.w1(6),
                marginBottom:Display.w1(6),
                width:Display.w1(343),
                height:Display.w1(114),
                paddingLeft:Display.w1(10),
                paddingRight:Display.w1(10),
                borderRadius:8,
                backgroundColor:"#ffffff"
            }]}>
                <View style={[{width:Display.w1(90), height:Display.w1(90)}]}>
                    <ImageCache resizeMode={"cover"} quality={100} width={Display.w1(90)} height={Display.w1(90)} source ={bg} borderRadius={12}/>
                    {
                        imageType ?
                            <View style={[styles.absolute,styles.centerView,{width:Display.w1(25), height:Display.w1(25),right:0}]}>
                                <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={imageType}/>
                            </View> : null
                    }
                </View>
                <View style={[{flex:1,marginLeft:Display.w1(8),height:Display.w1(80)}]}>
                    <TextView numberOfLines={1} style={[styles.fontTitle14]}>{name}</TextView>
                    <TextView numberOfLines={2} style={[{fontSize:12, color:'#808080',marginTop:Display.w1(6)}]}>{data && data.context ? data.context : ''}</TextView>
                    <View style={{flex:1}}></View>
                    <View style={[styles.line,styles.middle,{marginTop:Display.w1(16)}]}>
                        <TextView style={[{fontSize:11, color:'#a0a0a0'}]}>{media}</TextView>
                        <View style={{flex:1}}/>
                        <TouchableOpacity style={[styles.centerView,styles.line]}
                                          onPress={()=>{
                                              this.props.onPressShare(this.props.data);
                                          }}
                        >
                            <Image style={{width:Display.w1(18), height:Display.w1(18), tintColor:'#a0a0a0'}} source={require('../img/icon/share.png')}/>
                            <TextView style={{fontSize:11, color:'#a0a0a0', marginLeft:Display.w1(2)}}>分享</TextView>
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }
}
export default LearningGardenItem;
