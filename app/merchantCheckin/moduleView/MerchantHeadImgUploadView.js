import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {Dimensions, Image, TouchableOpacity, View} from "react-native";

import RNMediaPicker from "react-native-media-picker";
import AliyunOSS from "react-native-aliyun-oss-cp";

import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import NavView from "../../core/NavView";
import api from "../../core/api";
import util from "../../core/util";
import ArrowRight from "../../component/ArrowRight";
import ImageCache from "../../component/ImageCache";

import Toast from "react-native-root-toast";
import CheckinConstant from "../CheckinConstant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//商家头像上传
class MerchantHeadImgUploadView extends NavView{

    constructor(props) {
        super(props);

        this.state={
            headimg:"",
            uploadPercent:"",
            bLoading:false,
        }
        this.setDefault = true;
    }

    static defaultProps = {
        checkinType:CheckinConstant.merchant,   //入驻类型
        onSetStateFunc:null,
        data:null,
        onPressAudit:null,
    };

    props : {
        checkinType:PropTypes.number,
        onSetStateFunc:PropTypes.func,
        data:any,
        onPressAudit:PropTypes.func,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    componentWillReceiveProps(nextProps) {
        if(nextProps.data && this.setDefault) {
            if (nextProps.data.headimg && !this.state.headimg) {
                this.setState({headimg:nextProps.data.headimg});
            }
            if (this.props.onSetStateFunc) {
                this.props.onSetStateFunc();
            }
            this.setDefault = false;
        }
    }

    getImage = () => {
        return this.state.headimg;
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
                    if(size > 10*1024*1024){
                        maxSize = maxSize +1;
                    }else if(width < 500){
                        miniWidth = miniWidth +1;
                    }else if(height < 200){
                        miniHeight = miniHeight +1;
                    }else if(width > 4068 && height > 4068){
                        doubleWidth = doubleWidth +1;
                    }else if(width >4068*2 || height > 4068*2){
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
            text1 = "有"+miniWidth+"张图片像素宽度小于"+500+",";
        }
        if(miniHeight>0){
            text1 = "有"+miniHeight+"张图片像素宽高小于"+200+",";
        }

        if(doubleWidth>0){
            text2 = "有"+doubleWidth+"张图片像素宽度同时大于"+4068+",";
        }
        if(doubleWidth>0){
            text3 = "有"+singleWidth+"张图片像素宽或高大于"+8136+",";
        }
        if(maxSize>0){
            text5 = "有"+maxSize+"张图片经过压缩后仍大于"+10+"M"+",";
        }
        text = text1+text2+text3+text4+text5;
        if(text != ""){
            text = "您"+text+"已取消该图片上传，请修改后重新上传!";
            util.AlertDialogNotice("图片上传错误提示",text,null);
        }
        return fs;
    }

    changeImgOnPress = () => {
        let wi = 1080;
        let hi = 1080;
        let w = screenW;
        let h = Math.floor(w * hi / wi);
        RNMediaPicker.showImagePicker({
            count: 1,
            isCamera: true,
            isCrop: true,
            CropW: wi,
            CropH: hi,
            isGif: false,
            showCropCircle: false,
            circleCropRadius: 0,
            showCropFrame: true,
            showCropGrid: false,
            quality: 90,
        }, (err, files) => {
            if(!err){
                var fs = this.checkImageFile(files);
                if(fs.length > 0) {
                    var list = [];
                    for(var i = 0; i < fs.length; i++){
                        list.push(fs[i].uri);
                    }
                    this.setState({bLoading:true});
                    AliyunOSS.addEventListener('uploadProgress', this.uploadProgressFunc);
                    api.uploadImages(list, 'merchant/enter', wi, hi, this.editMediaSuccess, this.editMediaError);
                }
            }
        });
    }
    getUrl = (data) => {
        if (data.oss) {
            return data.oss;
        } else {
            return data.url;
        }
    };

    uploadProgressFunc = (data) => {
        var percent = Math.floor(data.currentSize / data.totalSize * 100).toFixed(0);
        this.setState({uploadPercent:percent+'%'})
    }

    editMediaSuccess = (status, resultCode, message, data) => {
        var arr = [];
        AliyunOSS.removeEventListener('uploadProgress', this.uploadProgressFunc);
        this.setState({bLoading:false});
        if (data) {
            for(var i = 0; i < data.length ; i ++) {
                arr.push(this.getUrl(data[i]));
            }
            if (arr.length > 0) {
                this.setState({headimg:arr[0]}, this.props.onSetStateFunc);
            }
        }
    };

    editMediaError = (status, resultCode, message, data) => {
        this.setState({bLoading:false});
        AliyunOSS.removeEventListener('uploadProgress', this.uploadProgressFunc);
        Toast.show('编辑错误！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    render() {
        //var headStr = CheckinConstant.getCheckinTypeStr(this.props.checkinType).merchantName + '头像';
        var headStr = '企业头像';
        var uploadView = <View style={[styles.centerView, {width:Display.w1(40), height:Display.w1(40), borderRadius:4, backgroundColor:'#F6F6F6'}]}>
            <Image style={{width:Display.w1(27), height:Display.w1(27), tintColor:'#a0a0a0'}} source={require('../../img/merchant/group/addImgBg.png')}/>
        </View>
        return(
            <TouchableOpacity style={{height:Display.w1(60), width:'100%'}} onPress={press.onPress(this.changeImgOnPress)}>
                <View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(16), paddingRight:Display.w1(8)}]}>
                    <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../../img/merchant/checkinHead.png')}/>
                    <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(14)}}>{headStr}</TextView>
                    <View style={styles.flex}/>
                    {
                        this.props.data && this.props.data.headimgAudit == CheckinConstant.auditStatusFail ?
                            <TouchableOpacity style={[styles.editLine, {marginRight:Display.w1(4)}]} onPress={press.onPress(this.props.onPressAudit, 'headimg')}>
                                <Image style={{width:Display.w1(14), height:Display.w1(14), marginRight:Display.w1(4)}} source={require('../../img/icon/icon_circle_question.png')}/>
                                <TextView style={{fontSize:12, color:'#FF3B30'}}>点击查看拒绝理由</TextView>
                            </TouchableOpacity>
                            :null
                    }
                    {
                        this.props.data && this.props.data.headimgAudit == CheckinConstant.auditStatusProgress ?
                            <TextView style={{fontSize:12, color:'#FF3B30', marginRight:Display.w1(4)}}>审核中</TextView>
                            :null
                    }
                    {
                        this.state.headimg ?
                            <View>
                                <ImageCache thumbnailRatio={1.2} width={Display.w1(40)} height={Display.w1(40)} borderRadius={4} source={this.state.headimg} />
                                {
                                    this.state.bLoading ?
                                        <View style={[styles.line, styles.centerView, styles.absolute, {width:Display.w1(40), height:Display.w1(40)}]}>
                                            <TextView style={[{fontSize:12, color:"#ffffff"}]}>{this.state.uploadPercent}</TextView>
                                        </View>
                                        :null
                                }
                            </View>
                            :
                            <View style={[styles.centerView, {width:Display.w1(40), height:Display.w1(40), borderRadius:4, backgroundColor:'#F6F6F6'}]}>
                                {
                                    this.state.bLoading ?
                                        <View style={[styles.line, styles.centerView, styles.absolute, {width:Display.w1(40), height:Display.w1(40)}]}>
                                            <TextView style={[{fontSize:12, color:"#a0a0a0"}]}>{this.state.uploadPercent}</TextView>
                                        </View>
                                        :
                                        <Image style={{width:Display.w1(27), height:Display.w1(27), tintColor:'#a0a0a0'}} source={require('../../img/merchant/group/addImgBg.png')}/>
                                }
                            </View>
                    }
                    <View style={{width:Display.w1(4)}}/>
                    <ArrowRight stroke={'#c7c7c7'}/>
                </View>
            </TouchableOpacity>
        )
    }

}

export default MerchantHeadImgUploadView;
