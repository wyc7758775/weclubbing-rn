import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, ListView, DeviceEventEmitter, Dimensions} from "react-native";

import press from "../core/press";
import styles from "../core/styles";
import Display from "../core/Display";
import TextView from "../component/TextView";
import  util from  "../core/util";
import constant from "../core/constant";
import api from "../core/api";
const screenW = constant.WINDOW.width;
const screenH = constant.WINDOW.height;
//文档
class FolderListItemFile extends Component<{}> {

    constructor(props) {
        super(props);

        this.state={
            iWidth:Display.w1(108),
            iHeight:Display.w1(152),
        }
    }

    static defaultProps = {
        data:null,
        onPress:null,
        onLongPress:null,
        activityCode:null,
        onPressShare:null,
        openDetail:null,
        AnalyticsTypeStr:'',
        selector:null,
        allstatus:false,
        isNameOfTwoLine: true
    };

    props : {
        data:any,
        onPress:any,
        onLongPress:any,
        activityCode:any,
        onPressShare:any,
        openDetail:any,
        selector:any,
        AnalyticsTypeStr:PropTypes.string,
        allstatus:PropTypes.bool,
        isNameOfTwoLine: PropTypes.bool // name部分是否只是一行
    };

    componentDidMount() {

    }

    componentWillUnmount(){
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
        }
    }

    selector =()=>{
        if(this.props.selector){
            this.props.selector(this.props.data);
        }
    }
    merchantInfoError = (status, resultCode, message, data) => {
    }
    oLongPress = () => {
        if(this.props.onLongPress){
            this.props.onLongPress(this.props.data);
        }
    }
    openDetail = () => {
        if(this.props.onPress){
            this.props.onPress(this.props.data);
        }
    }
    conver(limit){
        var size = "";
        if(limit < 1024 ){//如果转化成KB
            size = limit + "KB";
        }else if(limit < 0.1*1024 * 1024){ //如果转化成MB
            size = (limit / 1024) + "MB";
        }else{ //其他转化成GB
            size = (limit / (1024 * 1024)) + "GB";
        }

        var sizestr = size + "";
        var len = sizestr.indexOf(".");
        if(len>0){//去掉小数部分
            return sizestr.substr(0,len+2)+sizestr.substr(sizestr.length-2,sizestr.length);
        }

        return sizestr;
    }
    render() {
        if (!this.props.data) {
            return null;
        }
        var data = this.props.data;

        var data = this.props.data;
        var title=data.title.substr(0,data.title.lastIndexOf("."));
        var fileSize=this.conver(util.number(data.fileSize));
        var modifiedTime=util.timeChangeDateNoZiYear(data.modifiedTime);
        var imageurl=require("../img/folder/usually.png");
        if(data.title){
            var type=data.title.substr(data.title.lastIndexOf(".")+1,data.title.length);
            if(type=="txt"||type=="rtf"){
                imageurl=require("../img/folder/usually.png");
            }else if(type=="ppt"||type=="pptx"){
                imageurl=require("../img/folder/ppt.png");
            }else if(type=="xls"||type=="xlsx"){
                imageurl=require("../img/folder/excel.png");
            }else if(type=="doc"||type=="docx"){
                imageurl=require("../img/folder/word.png");
            }else if(type=="pdf"){
                imageurl=require("../img/folder/pdf.png");
            }else if(type=="bmp"||type=="tiff"||type=="gif"||type=="jpeg"||type=="jpg"||type=="png"){
                // imageurl=require("../img/folder/picture.png");
                imageurl = api.toSource(data.url)
            }else if(type=="3gp"||type=="avi"||type=="mov"||type=="rmvb"||type=="rm"||type=="flv"||type=="mp4"){
                imageurl=require("../img/folder/video.png");
            }else if(type=="mp3"){
                imageurl=require("../img/folder/music.png");
            }else if(type=="of"){
                if(data.url){
                    imageurl=require("../img/folder/panorama.png");
                }else{
                    imageurl=require("../img/folder/icon_gps.png");
                }
            }
        }
        return (
            <TouchableOpacity activeOpacity={1} onPress={press.onPress(this.openDetail)} onLongPress={press.onPress(this.oLongPress)} style={[{backgroundColor:"#ffffff",height: this.props.isNameOfTwoLine? Display.w1(152): Display.w1(132),borderRadius:8}]}>

                <View style={[styles.top, {width: "100%",height: Display.w1(20)}]}/>
                <View style={[styles.centerView,{ height:Display.w1(56)}]}>
                    <Image style={{width: Display.w1(56),height: Display.w1(56),resizeMode:'stretch'}} source={imageurl}/>
                </View>
                <View style={[styles.line,styles.centerView, {height: this.props.isNameOfTwoLine? Display.w1(35): Display.w1(16),marginTop:Display.w1(16), marginLeft:Display.w1(6), marginRight:Display.w1(6)}]}>
                    <TextView  ellipsizeMode={"tail"} numberOfLines={1}  style={styles.fontDeep12}>{title}</TextView>
                </View>
                <View style={[styles.line,{marginTop:Display.w1(4), marginLeft:Display.w1(6), marginRight:Display.w1(6)}]}>
                    <TextView  ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontNomal10]}>{fileSize}</TextView>
                    <View style={styles.flex}/>
                    <TextView  ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontNomal10,styles.marginLeft4]}>{modifiedTime}</TextView>
                </View>
            </TouchableOpacity>
        );
    }

}

export default FolderListItemFile;
