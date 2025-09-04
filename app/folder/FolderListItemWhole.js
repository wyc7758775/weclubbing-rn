import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, ListView, DeviceEventEmitter, Dimensions} from "react-native";

import press from "../core/press";
import styles from "../core/styles";
import Display from "../core/Display";
import TextView from "../component/TextView";
import constant from "../core/constant";
const screenW = constant.WINDOW.width;
const screenH = constant.WINDOW.height;
//全部
class FolderListItemWhole extends Component<{}> {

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
    };

    componentDidMount() {

    }

    componentWillUnmount(){
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
        }
    }

    btnShare =()=>{
        if(this.props.onPressShare){
            this.props.onPressShare(this.props.data);
        }
    }
    selector =()=>{
        if(this.props.selector){
            this.props.selector(this.props.data);
        }
    }
    merchantInfoError = (status, resultCode, message, data) => {
    }

    openDetail = () => {
        if(this.props.onPress){
            this.props.onPress(this.props.data);
        }
    }
    oLongPress = () => {
        if(this.props.onLongPress){
            this.props.onLongPress(this.props.data);
        }
    }
    render() {
        if (!this.props.data) {
            return null;
        }
        var data = this.props.data;
        var title=data.title.substr(0,data.title.lastIndexOf("."));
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
        return (
            <TouchableOpacity activeOpacity={1} onPress={press.onPress(this.openDetail)} style={[styles.center,{}]} onLongPress={press.onPress(this.oLongPress)}>
                <View style={[styles.top, {width: "100%",height: Display.w1(20)}]}/>
                <View style={[styles.centerView,{height:Display.w1(45)}]}>
                    <Image style={{width: Display.w1(45),height: Display.w1(45),resizeMode:'stretch'}} source={imageurl}/>
                </View>
                <View style={[styles.line,styles.centerView, {marginTop:Display.w1(10)}]}>
                    <TextView  ellipsizeMode={"tail"} numberOfLines={2}  style={styles.fontDeep12}>{title}</TextView>
                </View>
            </TouchableOpacity>
        );
    }

}

export default FolderListItemWhole;
