import React, {Component} from "react";
import Display from "../../../../core/Display";
import PropTypes from "prop-types";
import util from "../../../../core/util";
import {
    Image,
    TouchableOpacity,
    View
} from "react-native";
import styles from "../../../../core/styles";
import press from "../../../../core/press";
import TextView from "../../../../component/TextView";

export default class PlayfolderItem extends Component<{}> {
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
        //lastIndexOf
        var data = this.props.data;
        var title=data.title.substr(0,data.title.lastIndexOf("."));
        var fileSize=this.conver(util.number(data.fileSize));
        var modifiedTime=util.timeChangeDateNoZiYear(data.modifiedTime);
        var imageurl=require("../../../image/USUAL.png");;
        if(data.title){
            var type=data.title.substr(data.title.lastIndexOf(".")+1,data.title.length);
            if(type=="txt"||type=="rtf"){
                imageurl=require("../../../image/USUAL.png");
            }else if(type=="ppt"||type=="pptx"){
                imageurl=require("../../../image/PPT.png");
            }else if(type=="xls"||type=="xlsx"){
                imageurl=require("../../../image/EXCEL.png");
            }else if(type=="doc"||type=="docx"){
                imageurl=require("../../../image/WORD.png");
            }else if(type=="pdf"){
                imageurl=require("../../../image/PDF.png");
            }else if(type=="bmp"||type=="tiff"||type=="gif"||type=="jpeg"||type=="jpg"||type=="png"){
                imageurl=require("../../../../img/folder/picture.png");
            }else if(type=="3gp"||type=="avi"||type=="mov"||type=="rmvb"||type=="rm"||type=="flv"||type=="mp4"){
                imageurl=require("../../../../img/folder/video.png");
            }else if(type=="mp3"){
                imageurl=require("../../../../img/folder/music.png");
            }else if(type=="of"){
                if(data.url){
                    imageurl=require("../../../../img/folder/panorama.png");
                }else{
                    imageurl=require("../../../../img/folder/icon_gps.png");
                }
            }
        }
        var gpsview=null;
        if(data.address&&data.lat&&data.lng){
            gpsview=  <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(this.onGpsPress)}>
                <Image style={{width: Display.w1(12),height: Display.w1(14),resizeMode:'stretch'}} source={require("../../../image/ziliaoku_position.png")}/>
            </TouchableOpacity>;
        }
        return (
            <TouchableOpacity activeOpacity={1} onPress={press.onPress(this.openDetail)}  style={[{backgroundColor:"#ffffff",padding:Display.w1(6),width:Display.w1(108),maHeight:Display.w1(152),borderRadius:Display.w1(8)}]}>
                <View style={[styles.centerView,{height:Display.w1(96)}]}>
                    <Image style={{width: Display.w1(48),height: Display.w1(48),resizeMode:'stretch'}} source={imageurl}/>
                </View>
                <View style={styles.flex}/>
                <View style={[styles.flex]}>
                    <View style={[styles.center,{height: Display.w1(32)}]}>
                        <TextView  ellipsizeMode={"tail"} numberOfLines={2}  style={[styles.fontDeep12,{maxWidth: Display.w1(230)}]}>{title}</TextView>
                    </View>
                    <View style={[styles.line,styles.flex,{marginTop:Display.w1(4),marginBottom:Display.w1(5)}]}>
                        <TextView  ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontNomal10]}>{modifiedTime}</TextView>
                        <View style={styles.flex}/>
                        {gpsview}
                    </View>
                </View>
            </TouchableOpacity>
        );
    }
}
