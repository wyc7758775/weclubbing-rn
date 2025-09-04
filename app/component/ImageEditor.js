/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, TouchableOpacity, Image, Platform, PermissionsAndroid, NativeModules} from "react-native";

import press from "../core/press";
import ActionSub from "./ActionSub";
import ShapeAdd from "./ShapeAdd";

import RNMediaPicker from "react-native-media-picker";
import Toast from "react-native-root-toast";
import ImageCache from "./ImageCache";
import Loading from "./multiview/Loading";
import styles from "../core/styles";
import TextView from "./TextView";
import AliyunOSS from "react-native-aliyun-oss-cp";
import util from "../core/util";
import api from "../core/api";
import ShapeAddMedia from "./ShapeAddMedia";

class ImageEditor extends Component<{}> {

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
        borderWidth:1,
        borderColor:'#cccccc',
        backgroundColor:'#ffffff',

        showAdd:true,
        showDelete:true,

        onSaves:null,
        onSave:null,
        upload:null,
        uploadPath:"image",
        imageWidth:0,
        imageHeight:0,
        isCompress:true,
        count:1,
        miniSize:0,//图片小于100k
        maxSize:1024*1024*10,//大于10M对鉴黄接口有影响
        miniWidth:500,//图片宽度不小于500
        miniHeight:200,
        maxDoubleWidth:4096,//图片宽度不同时大于4096
        maxSingleWidth:4096*4,//图片单边不能超4096*4
        textIntro:"图片",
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
        imageWidth:PropTypes.number,
        imageHeight:PropTypes.number,
        count: PropTypes.number,
        isCompress:PropTypes.bool,
        miniSize:PropTypes.number,
        maxSize:PropTypes.number,
        miniWidth:PropTypes.number,
        miniHeight:PropTypes.number,
        maxDoubleWidth:PropTypes.number,
        maxSingleWidth:PropTypes.number,
        textIntro:PropTypes.string,
    };

    getUrl = (data) => {
        if (data.oss) {
            return data.oss;
        } else {
            return data.url;
        }
    };

    editImageSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        if (data) {
            if(data instanceof Array){
                var arr = [];
                for(var i = 0; i < data.length ; i ++) {
                    arr.push(this.getUrl(data[i]));
                }
                this.props.onSaves(this.props.data, arr);
            } else {
                this.props.onSave(this.props.data, this.getUrl(data));
            }
        }
        AliyunOSS.removeEventListener('uploadProgress', this.uploadProgress);
    };

    editImageError = (status, resultCode, message, data) => {
        Toast.show(message ? message : '编辑错误', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:"content"});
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


     editImage = async () => {
         if(Platform.OS == "android"){
            //判断是否获取了权限
             const granted = await PermissionsAndroid.requestMultiple([
                 PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
                 PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
                 PermissionsAndroid.PERMISSIONS.CAMERA,
             ])
             if (granted['android.permission.WRITE_EXTERNAL_STORAGE'] === PermissionsAndroid.RESULTS.GRANTED && granted['android.permission.READ_EXTERNAL_STORAGE'] === PermissionsAndroid.RESULTS.GRANTED) {
                 if(granted['android.permission.CAMERA'] != PermissionsAndroid.RESULTS.GRANTED){
                     util.AlertDialog("相机权限被禁止","请在-应用设置-权限-中，开启相机权限，否则无法使用该功能,开启后关闭并重新打开该功能",()=>{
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
             // 继续运行其它代码
            this.openMedia();
        }


    };
     openMedia =()=>{
         if(!this.props.showAdd && !this.props.showDelete)return;
         this.setState({status:"loading"});
         var crop = this.props.imageWidth > 0 && this.props.imageHeight > 0;
         RNMediaPicker.showImagePicker({
             count: this.props.count,
             isCamera: true,
             isCrop: crop,
             allowsEditing: crop,
             CropW: this.props.imageWidth,
             CropH: this.props.imageHeight,
             isGif: false,
             showCropCircle: false,
             circleCropRadius: 0,
             showCropFrame: true,
             showCropGrid: false,
             quality: 90,
             isCompress:this.props.isCompress,
         }, (err, selectedFiles) => {
             if(!err){
                 var files = this.checkImageFile(selectedFiles);
                 if(!err && files.length > 0) {
                     var uri = null;
                     var upload = null;
                     if(this.props.count == 1){
                         uri = this.editSelect(files);
                         upload = this.props.upload;
                     } else {
                         uri = this.editSelects(files);
                         upload = this.props.uploads;
                     }
                     this.setState({curUploadIndex:1, totalUploadCount:files.length});
                     upload(uri, this.props.uploadPath, this.editImageSuccess, this.editImageError);

                     this.bLoadNextMedia = false;
                     AliyunOSS.addEventListener('uploadProgress', this.uploadProgress);
                 } else {
                     this.setState({status:"content"});
                 }
             }else{
                 this.setState({status:"content"});
             }
         });
     }

    /**
     * 判断宽度，高度，宽度不能小于750，宽高都不能同时超4096*4096，单边不能超4096*4，单张图片不能小于150k,如果压缩的图不能超10M
     * @param files
     */
    checkImageFile = (files) =>{
        var fs = [];
        var miniWidth = 0;
        var miniHeight = 0;
        var doubleWidth = 0;
        var singleWidth = 0;
        var miniSize = 0;
        var maxSize = 0;
        if(files.length>0){
            for(var i = 0;i<files.length;i++){
                var file = files[i];
                if(file){
                    var width = file.width;
                    var height = file.height;
                    var size = file.size;
                    if(size > this.props.maxSize){
                        maxSize = maxSize +1;
                    }else if(width < this.props.miniWidth){
                        miniWidth = miniWidth +1;
                    }else if(height < this.props.miniHeight){
                        miniHeight = miniHeight +1;
                    }else if(width > this.props.maxDoubleWidth && height > this.props.maxDoubleWidth){
                        doubleWidth = doubleWidth +1;
                    }else if(width >this.props.maxSingleWidth || height > this.props.maxSingleWidth){
                        singleWidth = singleWidth +1;
                    }else{
                        fs.push(file);
                    }
                }
            }
        }
        var text = "";
        var text1="";
        var text2="";
        var text3="";
        var text4="";
        var text5="";
        if(miniWidth>0){
            text1 = "有"+miniWidth+"张图片像素宽度小于"+this.props.miniWidth+",";
        }
        if(miniHeight>0){
            text1 = "有"+miniHeight+"张图片像素宽高小于"+this.props.miniHeight+",";
        }

        if(doubleWidth>0){
            text2 = "有"+doubleWidth+"张图片像素宽度同时大于"+this.props.maxDoubleWidth+",";
        }
        if(doubleWidth>0){
            text3 = "有"+singleWidth+"张图片像素宽或高大于"+this.props.maxSingleWidth+",";
        }
        if(maxSize>0){
            text5 = "有"+maxSize+"张图片经过压缩后仍大于"+this.props.maxSize/(1024*1024)+"M"+",";
        }
        text = text1+text2+text3+text5;
        if(text != ""){
            text = "您"+text+"已取消该图片上传，请修改后重新上传!";
            util.AlertDialogNotice("图片上传错误提示",text,null);
        }
       return fs;
    }
    uploadProgress = (data) => {
        var percent = Math.floor(data.currentSize / data.totalSize * 100).toFixed(0);
        var curUploadIndex = this.state.curUploadIndex;
        if (this.bLoadNextMedia) {
            curUploadIndex += 1;
            console.warn('curUploadIndex===='+curUploadIndex)
            this.bLoadNextMedia = false;
        }
        if (data.currentSize == data.totalSize && curUploadIndex < this.state.totalUploadCount) {
            this.bLoadNextMedia = true;
        }
        this.setState({uploadPercent:percent+'%', curUploadIndex:curUploadIndex});
    }

    editDelete = () => {
        //console.warn('editDelete'+this.props.data);
        this.props.onSave(this.props.data, null);
    }

    render() {
        let iw = this.props.width - 2 * this.props.borderWidth;
        let ih = this.props.height - 2 * this.props.borderWidth;
        var img = null;

        if(this.props.source && this.props.source.uri) {
            img = <ImageCache width={iw} height={ih} borderRadius={this.props.borderRadius} onErrorDefault={true} source={this.props.source}/>
        }
        var addWidth = this.props.width/3;
        if(this.props.width > this.props.height){
            addWidth = this.props.height/3;
        }
		return (
		    <TouchableOpacity  activeOpacity={0.9} onPress={press.onPress(this.editImage)} width={this.props.width} height={this.props.height}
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
                        this.props.showAdd  && (!this.props.source || (this.props.source && !this.props.source.uri)) ?
                            <View style={{ position:"absolute", justifyContent: 'center', alignItems: 'center', top:0, bottom:0, left:0, right:0,}} >
                                <Image source={require("../img/merchant/group/addImgBg.png")} style={{tintColor:this.props.borderColor,width:addWidth,height:addWidth}}></Image>
                                {
                                    this.props.textIntro?<TextView style={{marginTop:4,fontSize:10,color:this.props.borderColor}}>{this.props.textIntro}</TextView>:null
                                }
                            </View>
                            :
                            null
                    }
                    {img}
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
                            <View style={[styles.line, styles.centerView, styles.absolute, {width:this.props.width, height:this.props.height}]}>
                                <Loading loadingHint={"上传中..."} borderRadius={this.props.borderRadius} height={this.props.height} width={this.props.width} containerBgColor={"rgba(102,102,102,0.2)"} backColor={"#525758aa"}/>
                                <View style={[styles.line, styles.centerView, styles.absolute, {width:this.props.width, bottom:0}]}>
                                    <TextView style={{fontSize:14, color:"#999999"}}>{this.state.curUploadIndex+'/'+this.state.totalUploadCount}</TextView>
                                    <TextView style={{fontSize:14, color:"#999999", marginLeft:5}}>{this.state.uploadPercent}</TextView>
                                </View>
                            </View>
                            :null
                    }
                </View>
            </TouchableOpacity>
		);
    }

}
export default ImageEditor;
