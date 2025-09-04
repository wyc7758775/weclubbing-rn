/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, TouchableOpacity, Platform, Image, PermissionsAndroid, NativeModules} from "react-native";

import press from "../core/press";
import util from "../core/util";
import styles from "../core/styles";
import ActionSub from "./ActionSub";
import RNMediaPicker from "react-native-media-picker";
import Toast from "react-native-root-toast";
import ImageCache from "./ImageCache";
import Loading from "./multiview/Loading";
import AliyunOSS from "react-native-aliyun-oss-cp";
import TextView from "./TextView";
import * as api from "../core/api";
import * as Display from "../core/Display";
class MediaEditor extends Component<{}> {

    constructor(props) {
        super(props);
        //判断配置的大于默认的才用
        const uptime = api.d.videoTime ? parseInt(api.d.videoTime*1000):0;
        this.state = {status:"content", uploadPercent:'0%', curUploadIndex:0, totalUploadCount:0,
            uptime: uptime && uptime > this.props.uptime ? uptime : this.props.uptime,//如果存在自定义则用自定义
            uptimePublic:uptime && uptime > this.props.uptimePublic? uptime : this.props.uptimePublic,//如果存在自定义则用自定义
        };
        this.uriPath = null;
    }

    //修改 defaultProps属性要跟着改所有继承MediaEditor的组件(SpecificationMediaEditor, ActivityMediaEditor)的defaultProps
    static defaultProps = {
        source:null,
        data:undefined,

        width: 100,
        height: 100,
        borderRadius:8,
        borderWidth:1,
        borderColor:'#eeeeee',
        backgroundColor:'#ffffff',

        showAdd:true,
        showDelete:true,

        onSaves:null,
        onSave:null,
        upload:null,
        uploadPath:"media",//商家板块 uploadPath 路径必须带有'merchant'字符串，因为图片上传限制级别和个人板块不同
        count:1,
        videoCount:0,       //media模式同时选择图片和视频时，视频的选择限制数
        isCompress:true,
        miniSize:0,//图片小于100k
        maxSize:1024*1024*10,//大于10M对鉴黄接口有影响
        miniWidth:500,//图片宽度不小于500
        miniHeight:200,
        maxDoubleWidth:4096,//图片宽度不同时大于4096
        maxSingleWidth:4096*4,//图片单边不能超4096*4
        mediaType:null,
        textIntro:"图片/视频",
        uptime:1000*60,//一般情况时间
        uptimePublic:5000*60,//公共事务时间
        durationLimit:60*60*3,//视频筛选最大秒数
        uploadProgressBlock:null,
    }

    //修改 props属性要跟着改所有继承MediaEditor的组件(SpecificationMediaEditor, ActivityMediaEditor)的props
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
        videoCount:PropTypes.number,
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
        uptimePublic: PropTypes.number,
        durationLimit: PropTypes.number,
        uploadProgressBlock: PropTypes.number,
    };

    componentDidMount(): void {
    }

    getUrl = (data) => {
        if (data.oss) {
            return data.oss;
        } else {
            return data.url;
        }
    };

    editMediaSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content"},()=>{
            if ( this.props.uploadProgressBlock){
                this.props.uploadProgressBlock('end');
            }
        });
        if (data) {
            if(data instanceof Array){
                var arr = [];
                for(var i = 0; i < data.length ; i ++) {
                    arr.push(this.getUrl(data[i]));
                    //如果是视频，提交格式转换
                    if(util.isVideo(this.getUrl(data[i]))){
                        api.convert_vod_info(this.getUrl(data[i]),this.coverVideo,this.coverVideo);
                    }
                }
                this.props.onSaves(this.props.data, arr,this.uriPath);
            } else {
                this.props.onSave(this.props.data, this.getUrl(data),this.uriPath);
                //如果是视频，提交格式转换
                if(util.isVideo(this.getUrl(data))){
                    api.convert_vod_info(this.getUrl(data),this.coverVideo,this.coverVideo);
                }
            }
        }
        AliyunOSS.removeEventListener('uploadProgress', this.uploadProgress);
    };

    coverVideo =(status, resultCode, message, data)=>{

    }

    editMediaError = (status, resultCode, message, data) => {
        Toast.show(message ? message : '编辑错误', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:"content"},()=>{
            if ( this.props.uploadProgressBlock){
                this.props.uploadProgressBlock('end');
            }
        });
        AliyunOSS.removeEventListener('uploadProgress', this.uploadProgress);
    };

    editSelect = (files) => {
        return files[0].uri;
    };

    editSelects = (files) => {
        var list = [];
        for(var i = 0; i<files.length; i++){
            list.push(files[i].uri);
        }
        return list;
    };

    uploadProgress = (data) => {
        let percent = Math.floor(data.currentSize / data.totalSize * 100).toFixed(0);
        let curUploadIndex = this.state.curUploadIndex;
        if (this.bLoadNextMedia) {
            curUploadIndex += 1;
            this.bLoadNextMedia = false;
        }
        if (data.currentSize == data.totalSize && curUploadIndex < this.state.totalUploadCount) {
            this.bLoadNextMedia = true;
        }
        this.setState({uploadPercent:percent+'%', curUploadIndex:curUploadIndex})
    }

    /**
     * 判断宽度，高度，宽度不能小于750，宽高都不能同时超4096*4096，单边不能超4096*4，单张图片不能小于150k,如果压缩的图不能超10M
     * @param files
     */
    checkImageFile = (imageFile) => {
        var errorCode = '';
        if(imageFile && imageFile.width && imageFile.height && imageFile.size){
            var width = imageFile.width;
            var height = imageFile.height;
            var size = imageFile.size;
            if(size > this.props.maxSize){
                errorCode = 'maxSize';
            }else if(width < this.props.miniWidth){
                errorCode = 'miniWidth';
            }else if(height < this.props.miniHeight){
                errorCode = 'miniHeight';
            }else if(width > this.props.maxDoubleWidth && height > this.props.maxDoubleWidth){
                errorCode = 'doubleWidth';
            }else if(width >this.props.maxSingleWidth || height > this.props.maxSingleWidth){
                errorCode = 'singleWidth';
            }
        }
        if (errorCode) {
            return {result:false, errorCode:errorCode};
        }else {
            return {result:true, errorCode:errorCode};
        }
    }

    checkVideoFile = (videoFile) => {
        var errorCode = '';

        var duration = videoFile.duration;
        if (duration !== null && duration !== undefined) {
            var isPublic = api.d.isPublicTagCode;
            if(isPublic){
                if(Platform.OS === "android"){
                    if (duration >= this.state.uptimePublic) {
                        Toast.show('视频长度需小于' + this.state.uptimePublic/1000 + '秒', {duration:Toast.durations.LONG, position: Toast.positions.BOTTOM});
                        return {result:false, errorCode:errorCode};
                    }else if(duration <= 5 * 1000){
                        Toast.show('视频长度需大于5秒', {duration:Toast.durations.LONG, position: Toast.positions.BOTTOM});
                        return {result:false, errorCode:errorCode};
                    }
                }else if(Platform.OS === "ios"){
                    if (duration >= this.state.uptimePublic/1000) {
                        Toast.show('视频长度需小于'+this.state.uptimePublic/1000+'秒', {duration:Toast.durations.LONG, position: Toast.positions.BOTTOM});
                        return {result:false, errorCode:errorCode};
                    }else if(duration <= 5){
                        Toast.show('视频长度需大于5秒', {duration:Toast.durations.LONG, position: Toast.positions.BOTTOM});
                        return {result:false, errorCode:errorCode};
                    }
                }

            }else{
                if(Platform.OS === "android"){
                    if (duration >= this.state.uptime) {
                        Toast.show("视频长度需小于 "+this.state.uptime/1000+" 秒", {duration:Toast.durations.LONG, position: Toast.positions.BOTTOM});
                        return {result:false, errorCode:errorCode};
                    }else if(duration <= 5 * 1000){
                        Toast.show('视频长度需大于5秒', {duration:Toast.durations.LONG, position: Toast.positions.BOTTOM});
                        return {result:false, errorCode:errorCode};
                    }
                }else if(Platform.OS === "ios"){
                    if (duration >= this.state.uptime/1000) {
                        Toast.show(' 视频长度需小于 '+ this.state.uptime/1000 +' 秒', {duration:Toast.durations.LONG, position: Toast.positions.BOTTOM});
                        return {result:false, errorCode:errorCode};
                    }else if(duration <= 5){
                        Toast.show('视频长度需大于5秒', {duration:Toast.durations.LONG, position: Toast.positions.BOTTOM});
                        return {result:false, errorCode:errorCode};
                    }
                }

            }
            return {result:true, errorCode:errorCode};
        }
        return {result:false, errorCode:errorCode};
    }

    checkMediaFiles = (selectedFiles) => {
        var files = [];
        var errorCodes = [];
        if (!selectedFiles) {
            return files;
        }

        for (let i = 0; i < selectedFiles.length; i++) {
            if (selectedFiles[i] && util.isImage(selectedFiles[i].uri)) {
                var resultData = this.checkImageFile(selectedFiles[i]);
                if (resultData.result) {
                    files.push(selectedFiles[i]);
                }else {
                    errorCodes.push(resultData.errorCode);
                }
            }else if (selectedFiles[i] && util.isVideo(selectedFiles[i].uri)) {
                var resultData = this.checkVideoFile(selectedFiles[i]);
                if (!resultData.result) {
                    break;
                }else {
                    files.push(selectedFiles[i]);
                }
            }else {
                console.warn('暂不识别的media:'+selectedFiles[i].uri)
                files.push(selectedFiles[i]);
            }
        }
        // 提示弹框
        if (errorCodes.length > 0) {
            var miniWidth = 0;
            var miniHeight = 0;
            var doubleWidth = 0;
            var singleWidth = 0;
            var maxSize = 0;
            var text = "";
            var text1="";
            var text2="";
            var text3="";
            var text4="";
            var text5="";
            for (var i = 0; i < errorCodes.length; i++) {
                if (errorCodes[i] == 'miniWidth') {
                    miniWidth += 1;
                }
                if (errorCodes[i] == 'miniHeight') {
                    miniHeight += 1;
                }
                if (errorCodes[i] == 'doubleWidth') {
                    doubleWidth += 1;
                }
                if (errorCodes[i] == 'singleWidth') {
                    singleWidth += 1;
                }
                if (errorCodes[i] == 'maxSize') {
                    maxSize += 1;
                }
            }
            if (miniWidth > 0) {
                text1 = "有" + miniWidth + "张图片像素宽度小于" + this.props.miniWidth + ",";
            }
            if (miniHeight > 0) {
                text1 = "有" + miniHeight + "张图片像素宽高小于" + this.props.miniHeight + ",";
            }
            if (doubleWidth > 0) {
                text2 = "有" + doubleWidth + "张图片像素宽度同时大于" + this.props.maxDoubleWidth + ",";
            }
            if (doubleWidth > 0) {
                text3 = "有" + singleWidth + "张图片像素宽或高大于" + this.props.maxSingleWidth + ",";
            }
            if (maxSize > 0) {
                text5 = "有" + maxSize + "张图片经过压缩后仍大于" + this.props.maxSize / (1024 * 1024) + "M" + ",";
            }
            text = text1 + text2 + text3 + text4 + text5;
            if (text != "") {
                text = "您" + text + "已取消上传该图片，请修改后重新上传!";
                util.AlertDialogNotice("图片上传错误提示", text, null);
            }
        }

        if(files.length > 0) {
            var uri = null;
            var upload = null;
            if(this.props.count == 1){
                uri = this.editSelect(files);
                upload = this.props.upload;
            } else {
                uri = this.editSelects(files);
                upload = this.props.uploads;
            }
            this.uriPath = uri;
            this.setState({curUploadIndex:1, totalUploadCount:files.length});
            upload(uri, this.props.uploadPath, this.editMediaSuccess, this.editMediaError);
            this.bLoadNextMedia = false;
            AliyunOSS.addEventListener('uploadProgress', this.uploadProgress);
        } else {
            this.setState({status:"content"},()=>{
                if ( this.props.uploadProgressBlock){
                    this.props.uploadProgressBlock('end');
                }
            });
        }
    }

    editMedia = async () => {

        if(Platform.OS == "android"){
            //判断是否获取了权限
            const granted = await PermissionsAndroid.requestMultiple([
                PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
                PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
                PermissionsAndroid.PERMISSIONS.CAMERA,
            ])
            if (granted['android.permission.WRITE_EXTERNAL_STORAGE'] === PermissionsAndroid.RESULTS.GRANTED && granted['android.permission.READ_EXTERNAL_STORAGE'] === PermissionsAndroid.RESULTS.GRANTED) {
                if(granted['android.permission.CAMERA'] != PermissionsAndroid.RESULTS.GRANTED){
                    util.AlertDialog('相机权限被禁止',"请在-应用设置-权限-中，开启相机权限，否则无法使用该功能,开启后关闭并重新打开该功能",()=>{
                        NativeModules.OpenSettings.openNetworkSettings(data => {
                        })
                    },()=>{
                        this.openMedia();
                    })
                }else{
                    this.openMedia();
                }

            } else {
                util.AlertDialog('存储权限被禁止',"请在-应用设置-权限-中，开启存储权限，否则无法使用该功能,开启后关闭并重新打开该功能",()=>{
                    NativeModules.OpenSettings.openNetworkSettings(data => {
                    })
                })
            }
        }else{
            this.openMedia();
        }


    };

    openMedia = () =>{
        // 继续运行其它代码
        if(!this.props.showAdd && !this.props.showDelete)return;
        this.setState({status:"loading", uploadPercent:'0%'},()=>{
            if ( this.props.uploadProgressBlock){
                this.props.uploadProgressBlock('start');
            }
        });
        var crop = this.props.imageWidth > 0 && this.props.imageHeight > 0;
        var func = null;
        var params = {
            count: this.props.count,
            isCamera: true,
            isGif: false,
            quality: 90,
            crop:crop,
            durationLimit:this.props.durationLimit,
            isCompress:this.props.isCompress,
        };
        if(this.props.mediaType == 'image'){
            func = RNMediaPicker.showImagePicker;
        } else if(this.props.mediaType == 'camera'){
            func = RNMediaPicker.openCamera;
        } else if(this.props.mediaType == 'video'){
            func = RNMediaPicker.showVideoPicker;
        } else {
            //图片和视频一起上传时，图片的限制数量和视频的限制数量区分开
            if (this.props.videoCount) {
                params.videoCount = this.props.videoCount;
            }
            func = RNMediaPicker.showPicker;
            // func = RNMediaPicker.showVideoPicker;
        }
        func(params, (err, selectedFiles) => {
            if (!err && selectedFiles && selectedFiles.length) {
                var files = this.checkMediaFiles(selectedFiles);
                if (files && files.length) {
                    var uri = null;
                    var upload = null;
                    if(this.props.count == 1){
                        uri = this.editSelect(files);
                        upload = this.props.upload;
                    } else {
                        uri = this.editSelects(files);
                        upload = this.props.uploads;
                    }
                    this.uriPath = uri;
                    this.setState({curUploadIndex:1, totalUploadCount:files.length});
                    upload(uri, this.props.uploadPath, this.editMediaSuccess, this.editMediaError);
                    this.bLoadNextMedia = false;
                    AliyunOSS.addEventListener('uploadProgress', this.uploadProgress);
                }
            }else {
                this.setState({status:"content"},()=>{
                    if ( this.props.uploadProgressBlock){
                        this.props.uploadProgressBlock('end');
                    }
                });
            }
        });
    }

    editDelete = () => {
        if(!this.props.showAdd && !this.props.showDelete)return;
        this.props.onSave(this.props.data, null);
    };

    render() {
        let iw = this.props.width - 2 * this.props.borderWidth;
        let ih = this.props.height - 2 * this.props.borderWidth;
        var cache = null;
        if(this.props.source && this.props.source.uri) {
            if (util.isVideo(this.props.source.uri)) {
                //cache = <VideoCache width={iw} height={ih} borderRadius={this.props.borderRadius} source={this.props.source} muted={true} showPoster={true}/>
                cache = <View style={{backgroundColor:"#eeeeee",width:iw, height:ih,borderRadius:this.props.borderRadius}}>
                    <ImageCache width={iw} height={ih} borderRadius={this.props.borderRadius} source={util.videoShotImg(this.props.source.uri)}/>
                    <View style={[styles.center,styles.middle,styles.absolute,{width:iw, height:ih}]}>
                        <Image style={{width:Display.w1(30),height:Display.w1(30)}} source={require("../img/merchant/videoDefault.png")}></Image>
                    </View>
                </View>
            } else {
                cache = <ImageCache width={iw} height={ih} borderRadius={this.props.borderRadius} source={this.props.source}/>
            }
        }

        var addWidth = this.props.width/3;
        if(this.props.width > this.props.height){
            addWidth = this.props.height/3;
        }

		return (
		    <TouchableOpacity  activeOpacity={0.9} onPress={press.onPress(this.editMedia)} width={this.props.width} height={this.props.height}
                                      style={[
                                          {
                                              justifyContent: 'center',
                                              alignItems: 'center',
                                          }]}>
                <View width={this.props.width} height={this.props.height} style={{
                    justifyContent: 'flex-start',
                    alignItems: 'flex-end',
                    width:this.props.width,
                    height:this.props.height,
                    borderColor:this.props.borderColor,
                    borderWidth:this.props.borderWidth,
                    borderRadius:this.props.borderRadius,
                }} >
                    {
                        this.props.showAdd && (!this.props.source || (this.props.source && !this.props.source.uri)) && this.state.status != "loading" ?
                            <View style={{ position:"absolute", justifyContent: 'center', alignItems: 'center', top:0, bottom:0, left:0, right:0,}} >
                                {/*<ShapeAdd width={addWidth} height={addWidth} stroke='#999999'/>*/}
                                {
                                    this.props.mediaType == "image"?
                                        <View style={[styles.centerView]}>
                                            <Image source={require("../img/card/addalbum.png")} style={{tintColor:this.props.borderColor,width:addWidth,height:addWidth}}></Image>
                                            <TextView style={{marginTop:4,fontSize:10,color:this.props.borderColor}}>{this.props.textIntro == "图片/视频"?"图片":this.props.textIntro}</TextView>
                                        </View>:null
                                }
                                {
                                    this.props.mediaType == 'video'?
                                        <View style={[styles.centerView]}>
                                            <Image source={require("../img/merchant/group/addVideoBg.png")} style={{tintColor:this.props.borderColor,width:addWidth,height:addWidth}}></Image>
                                            <TextView style={{marginTop:4,fontSize:10,color:this.props.borderColor}}>{this.props.textIntro == "图片/视频"?"视频":this.props.textIntro}</TextView>
                                        </View>:null
                                }

                                {
                                    this.props.mediaType == null || this.props.mediaType == undefined?
                                        <View style={[styles.centerView]}>
                                            <Image source={require("../img/card/addalbum.png")} style={{tintColor:this.props.borderColor,width:addWidth,height:addWidth}}></Image>
                                            <TextView style={{marginTop:4,fontSize:10,color:this.props.borderColor}}>{this.props.textIntro}</TextView>
                                        </View>:null
                                }
                            </View>
                            :
                            null
                    }
                    {cache}
                    {
                        this.props.showDelete && this.props.source && this.props.source.uri ?
                            <View style={{ position:"absolute", justifyContent: 'center', alignItems: 'center', top:0, right:0, }} >
                                <ActionSub onPress={this.editDelete} backgroundColor="#fb5d55" stroke="#ffffff" padding={6} width={12} height={12}/>
                            </View>
                            :
                            null
                    }
                    {
                        this.state.status == "loading" ?
                            <View style={{width:this.props.width, height:this.props.height,backgroundColor:"transparent"}}>
                                <Loading loadingHint={"上传中..."} borderRadius={8} width={this.props.width} height={this.props.height} containerBgColor={"rgba(102,102,102,0.2)"} backColor={"#525758aa"}/>
                                <View style={[styles.line, styles.centerView, styles.absolute, {width:this.props.width, bottom:0,}]}>
                                    <TextView style={{fontSize:14, color:"#ffffff"}}>{this.state.curUploadIndex+'/'+this.state.totalUploadCount}</TextView>
                                    <TextView style={{fontSize:14, color:"#ffffff", marginLeft:5}}>{this.state.uploadPercent}</TextView>
                                </View>
                            </View>
                            :
                            null
                    }
                </View>
            </TouchableOpacity>
		);
    }

}
export default MediaEditor;
