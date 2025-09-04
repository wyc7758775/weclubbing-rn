/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, TouchableOpacity, Platform, Image} from "react-native";

import press from "../core/press";
import util from "../core/util";
import styles from "../core/styles";
import ActionX from "../component/ActionX";
import MediaEditor from "../component/MediaEditor";

import ImageCache from "../component/ImageCache";

import TextView from "../component/TextView";
import * as api from "../core/api";
import * as Display from "../core/Display";

class SpecificationMediaEditor extends MediaEditor {

    constructor(props) {
        super(props);

        this.state = {status:"content", uploadPercent:'0%', curUploadIndex:0, totalUploadCount:0};
    }

    static defaultProps = {
        source:null,
        data:undefined,

        width: 100,
        height: 100,
        borderRadius:3,
        borderWidth:0,
        borderColor:'#cccccc',
        backgroundColor:'#ffffff',

        showAdd:true,
        showDelete:true,

        onSaves:null,
        onSave:null,
        upload:null,
        uploadPath:"media",//商家板块 uploadPath 路径必须带有'merchant'字符串，因为图片上传限制级别和个人板块不同
        count:1,
        isCompress:true,
        miniSize:0,//图片小于100k
        maxSize:1024*1024*10,//大于10M对鉴黄接口有影响
        miniWidth:500,//图片宽度不小于500
        miniHeight:200,
        maxDoubleWidth:4096,//图片宽度不同时大于4096
        maxSingleWidth:4096*4,//图片单边不能超4096*4
        mediaType:null,
        textIntro:"视频",
        uptime: 1000*60,
        durationLimit:60*60*3,//视频筛选最大秒数
        customUploadView:null,  //自定义上传view
    }

    props : {
        source:any,
        data:any,

        width: PropTypes.number,
        height: PropTypes.number,
        borderRadius:PropTypes.number,
        borderWidth:PropTypes.number,
        borderColor:any,
        backgroundColor:any,

        showAdd:PropTypes.bool,
        showDelete:PropTypes.bool,
        onSaves:PropTypes.func,
        onSave:PropTypes.func,
        upload:PropTypes.func,
        uploadPath:PropTypes.string,
        count: PropTypes.number,
        mediaType:PropTypes.string,
        isCompress:true,
        miniSize:PropTypes.number,//图片小于150k
        maxSize:PropTypes.number,//大于10M对鉴黄接口有影响
        miniWidth:PropTypes.number,//图片宽度不小于750
        miniHeight:PropTypes.number,
        maxDoubleWidth:PropTypes.number,//图片宽度不同时大于4096
        maxSingleWidth:PropTypes.number,//图片单边不能超4096*4
        textIntro:PropTypes.string,
        uptime: PropTypes.number,
        durationLimit: PropTypes.number,
        customUploadView:any,
    };

    render() {
        let iw = this.props.width - 2 * this.props.borderWidth;
        let ih = this.props.height - 2 * this.props.borderWidth;
        var cache = null;
        if(this.props.source && this.props.source.uri) {
            if (util.isVideo(this.props.source.uri)) {
                cache = <View style={{backgroundColor:"#eeeeee",width:iw, height:ih,borderRadius:this.props.borderRadius}}>
                    <ImageCache width={iw} height={ih} resizeMode={'contain'} borderRadius={this.props.borderRadius} source={util.videoShotImg(this.props.source.uri)}/>
                    <View style={[styles.center,styles.middle,styles.absolute,{width:iw, height:ih}]}>
                        <Image style={{width:Display.w1(30),height:Display.w1(30)}} source={require("../img/merchant/videoDefault.png")}></Image>
                    </View>
                </View>
            } else {
                cache = <ImageCache width={iw} height={ih} resizeMode={'contain'} borderRadius={this.props.borderRadius} source={this.props.source}/>
            }
        }

        var addWidth = this.props.width;
        if(this.props.width > this.props.height){
            addWidth = this.props.height;
        }

        var uploadView = null;
        if (this.props.customUploadView) {
            uploadView = this.props.customUploadView;
        }else {
            if (this.props.mediaType == "image") {
                uploadView = <View style={[styles.centerView]}>
                    <Image source={require("../img/merchant/group/addImgBg.png")} style={{tintColor:this.props.borderColor,width:addWidth,height:addWidth}}></Image>
                </View>
            }else {
                uploadView = <View style={[styles.centerView]}>
                    <Image source={require("../img/merchant/group/addVideoBg.png")} style={{tintColor:this.props.borderColor,width:addWidth,height:addWidth}}></Image>
                </View>
            }
        }

		return (
		    <TouchableOpacity activeOpacity={0.9} onPress={press.onPress(this.editMedia)}
                                      style={[styles.centerView, {paddingLeft:8, paddingRight:8, paddingTop:8}]}>
                <View style={[styles.centerView, {width:Display.w1(this.props.width), height:this.props.height,
                    borderColor:this.props.borderColor, borderWidth:this.props.borderWidth, borderRadius:this.props.borderRadius}]}>
                    {
                        this.props.showAdd && (!this.props.source || (this.props.source && !this.props.source.uri)) && this.state.status != "loading" ?
                            <View style={[styles.centerView, { position:"absolute", top:0, bottom:0, left:0, right:0}]} >
                                {
                                    uploadView
                                }
                            </View>
                            :
                            null
                    }
                    {cache}
                </View>
                {
                    this.props.showDelete && this.props.source && this.props.source.uri ?
                        <TouchableOpacity style={[styles.absolute, styles.centerView, {backgroundColor:'#a0a0a0', width:16, height:16, borderRadius:8, top:0, right:0}]}
                                          onPress={press.onPress(this.editDelete)}
                        >
                            <ActionX padding={0} width={8} height={8} stroke={'#ffffff'} onPress={this.editDelete}/>
                        </TouchableOpacity>
                        :
                        null
                }
                {
                    this.state.status == "loading" ?
                        <View style={[styles.line, styles.centerView, styles.absolute, {width:this.props.width, height:this.props.height, bottom:0}]}>
                            <TextView style={{fontSize:10, color:"#999999"}}>{this.state.uploadPercent}</TextView>
                        </View>
                        :
                        null
                }
            </TouchableOpacity>
		);
    }

}
export default SpecificationMediaEditor;