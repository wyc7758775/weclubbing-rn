import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, ListView, DeviceEventEmitter} from "react-native";

import press from "../core/press";
import styles from "../core/styles";
import Display from "../core/Display";
import TextView from "../component/TextView";
import  util from  "../core/util";

//文档
class FolderRoowItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state={
            iWidth:Display.w1(108),
            iHeight:Display.w1(152),
            bShowMore:false,
        }
    }

    static defaultProps = {
        data:null,
        onPress:null,
        oLongPress:null,
        onGpsPress:null,
        isUserType:null,
    };

    props : {
        data:any,
        onPress:any,
        oLongPress:any,
        onGpsPress:any,
        isUserType:PropTypes.bool,
    };

    componentDidMount() {

    }

    componentWillUnmount(){
    }

    openDetail = () => {
        if(this.props.onPress){
            this.props.onPress(this.props.data);
        }
    }
    onGpsPress= () => {
        if(this.props.onGpsPress){
            this.props.onGpsPress(this.props.data);
        }
    }
    oLongPress = () => {
        if(this.props.oLongPress){
            this.props.oLongPress(this.props.data);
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
        var title=data.title.substr(0,data.title.lastIndexOf("."));
        var fileSize=this.conver(util.number(data.fileSize));
        var modifiedTime=util.timeChangeDateNoZiYear(data.modifiedTime);
        var imageurl=require("../img/folder/usually.png");;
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
                imageurl=require("../img/folder/picture.png");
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
        var gpsview=null;
        if(data.address&&data.lat&&data.lng){
            gpsview=  <TouchableOpacity style={[styles.centerView,{padding:Display.w1(10)}]} onPress={press.onPress(this.onGpsPress)}>
                <Image style={{width: Display.w1(23),height: Display.w1(23),resizeMode:'stretch'}} source={require("../img/folder/gps.png")}/>
            </TouchableOpacity>;
        }
        return (
            <TouchableOpacity activeOpacity={1} onPress={press.onPress(this.openDetail)}  style={[styles.line,{backgroundColor:"#ffffff",width:"100%",paddingLeft:Display.w1(15),paddingRight:Display.w1(15),height:Display.w1(97)}]}>

                <View style={[styles.centerView,{height:Display.w1(96)}]}>
                    <Image style={{width: Display.w1(48),height: Display.w1(48),resizeMode:'stretch'}} source={imageurl}/>
                </View>
                <View style={styles.flex}>
                    <View style={[styles.line,styles.middle,{height: Display.w1(35),marginTop:Display.w1(16), marginLeft:Display.w1(10), marginRight:Display.w1(6)}]}>
                        <TextView  ellipsizeMode={"tail"} numberOfLines={2}  style={[styles.fontDeep12,{maxWidth: Display.w1(230)}]}>{title}</TextView>
                        <View style={styles.flex}/>
                        {gpsview}
                    </View>
                    <View style={[styles.line,styles.middle,{marginLeft:Display.w1(10), marginRight:Display.w1(6)}]}>
                        <TextView  ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontNomal10,{width:Display.w1(59)}]}>{modifiedTime}</TextView>
                        <TextView  ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontNomal10]}>{fileSize}</TextView>
                        <View style={styles.flex}/>
                        <TouchableOpacity style={[styles.centerView,{padding:Display.w1(10)}]} onPress={press.onPress(this.oLongPress)}>
                            <Image style={{width: Display.w1(23),height: Display.w1(23),resizeMode:'stretch'}} source={require("../img/folder/anchor_goodslist_home.png")}/>
                        </TouchableOpacity>
                    </View>
                </View>

            </TouchableOpacity>
        );
    }

}

export default FolderRoowItem;
