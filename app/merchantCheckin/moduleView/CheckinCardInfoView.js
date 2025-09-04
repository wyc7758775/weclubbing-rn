import React, {Component} from 'react';
import PropTypes from 'prop-types';
import NavView from "../../core/NavView";
import {Dimensions, Image, TouchableOpacity, View} from "react-native";

import RNMediaPicker from "react-native-media-picker";
import AliyunOSS from "react-native-aliyun-oss-cp";

import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import util from "../../core/util";
import TextView from "../../component/TextView";
import TextInput from "../../component/textinput";
import ImageCache from "../../component/ImageCache";
import api from "../../core/api";
import ArrowRight from "../../component/ArrowRight";


import Toast from "react-native-root-toast";
import CheckinConstant from "../CheckinConstant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//入驻页-基本信息view 名称，行业，联系电话
class CheckinCardInfoView extends NavView{

    constructor(props) {
        super(props);

        this.state={
            clerkHeadimg:'',
            uploadPercent:"",
            bLoading:false,
            clerkName:'',
            tagCode:'',
            tagName:'',
            clerkPhone:'',
            clerkPosition:'',
            clerkWx:'',
            name:'',
            shortName:'',
        }
    }

    static defaultProps = {
        checkinType:CheckinConstant.merchant,   //入驻类型
    };

    props : {
        checkinType:PropTypes.number,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    getData = () => {
        return {
            clerkName:this.state.clerkName,
            clerkHeadimg:this.state.clerkHeadimg,
            tagCode:this.state.tagCode,
            tagName:this.state.tagName,
            clerkPhone:this.state.clerkPhone,
            clerkWx:this.state.clerkWx,
            clerkPosition:this.state.clerkPosition,
            name:this.state.name,
            shortName:this.state.shortName,
        };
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
                this.setState({clerkHeadimg:arr[0]}, this.props.onSetStateFunc);
            }
        }
    };

    editMediaError = (status, resultCode, message, data) => {
        this.setState({bLoading:false});
        AliyunOSS.removeEventListener('uploadProgress', this.uploadProgressFunc);
        Toast.show('编辑错误！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    btnInputName = () => {
        this.openView('MerchantEnterInputName',{name:this.state.name, shortName:this.state.shortName, onPress:this.inputName, checkinType:CheckinConstant.personal365});
    }

    inputName = (name, shortName) => {
        this.setState({name:name, shortName:shortName});
    }

    btnSelectTag = (title) => {
        var params = {select:this.selectTag, bIsExitViewAfterSelect:true, title:title};
        if (this.props.checkinType == CheckinConstant.official) {
            params.bOnlyOffice = true;
        }else {
            params.bNotOffice = true;
        }
        this.openView('TagListMerChant', params);
    }

    selectTag = (data) => {
        if (data) {
            this.setState({tagCode:data.code, tagName:data.name});
        }
    }

    render() {
        return(
            <View style={{width:Display.w1(359),borderRadius:12,backgroundColor:"#ffffff"}}>
                <TouchableOpacity style={{width:'100%'}} onPress={press.onPress(this.changeImgOnPress)}>
                    <View style={[styles.line, styles.middle, styles.flex, {height:Display.w1(72), paddingHorizontal:Display.w1(16)}]}>
                        <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../img/icon_head.png')}/>
                        <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(14)}}>头像</TextView>
                        <View style={styles.flex}/>
                        {
                            this.state.clerkHeadimg ?
                                <View>
                                    <ImageCache thumbnailRatio={1.2} width={Display.w1(40)} height={Display.w1(40)} borderRadius={4} source={this.state.clerkHeadimg} />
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
                    </View>
                    <View style={{backgroundColor:'#eeeeee', height:0.5}}/>
                </TouchableOpacity>
                <View style={{width:'100%'}}>
                    <View style={[styles.line, styles.middle, styles.flex, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                        <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../img/icon_name.png')}/>
                        <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>{'姓名'}</TextView>
                        <View style={styles.flex}/>
                        <View style={[styles.line, styles.middle]}>
                            <TextInput underlineBottom={5} placeholder="您的姓名" placeholderTextColor={"#a0a0a0"}
                                       onChangeText={ (clerkName) => {
                                           this.setState({clerkName:clerkName});
                                       } } value={this.state.clerkName}
                                       style={[{textAlign:'right', width:Display.w1(110), fontSize: 14, color:'#37424D', marginRight:Display.w1(10)}]}
                            />
                        </View>
                    </View>
                    <View style={{backgroundColor:'#eeeeee', height:0.5}}/>
                </View>
                <View style={{width:'100%'}}>
                    <View style={[styles.line, styles.middle, styles.flex, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                        <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../../img/merchant/checkinPhone.png')}/>
                        <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>电话</TextView>
                        <View style={styles.flex}/>
                        <View style={[styles.line, styles.middle]}>
                            <TextInput underlineBottom={5} placeholder="您的电话" placeholderTextColor={"#a0a0a0"}
                                       onChangeText={ (phone) => {
                                           this.setState({clerkPhone:phone});
                                       } } keyboardType="numeric" value={this.state.clerkPhone}
                                       style={[{textAlign:'right', width:Display.w1(110), fontSize: 14, color:'#37424D', marginRight:Display.w1(10)}]}
                            />
                        </View>
                    </View>
                    <View style={{backgroundColor:'#eeeeee', height:0.5}}/>
                </View>
                <View style={{width:'100%'}}>
                    <View style={[styles.line, styles.middle, styles.flex, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                        <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../img/icon_wx.png')}/>
                        <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>微信</TextView>
                        <View style={styles.flex}/>
                        <View style={[styles.line, styles.middle]}>
                            <TextInput underlineBottom={5} placeholder="您的微信号" placeholderTextColor={"#a0a0a0"}
                                       onChangeText={ (wx) => {
                                           this.setState({clerkWx:wx});
                                       } } value={this.state.clerkWx}
                                       style={[{textAlign:'right', width:Display.w1(110), fontSize: 14, color:'#37424D', marginRight:Display.w1(10)}]}
                            />
                        </View>
                    </View>
                    <View style={{backgroundColor:'#eeeeee', height:0.5}}/>
                </View>
                {/*<View style={[styles.line, styles.middle, styles.flex, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>*/}
                    {/*<Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../img/icon_company.png')}/>*/}
                    {/*<TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>{'企业'}</TextView>*/}
                    {/*<View style={styles.flex}/>*/}
                    {/*<View style={[styles.line, styles.middle]}>*/}
                        {/*<TextInput underlineBottom={5} placeholder="请输入企业全称" placeholderTextColor={"#a0a0a0"}*/}
                                   {/*maxLength={util.maxMerchantNameLength}*/}
                                   {/*onChangeText={ (name) => {*/}
                                       {/*this.setState({name:name});*/}
                                   {/*} } value={this.state.name}*/}
                                   {/*style={[{textAlign:'right', width:Display.w1(110), fontSize: 14, color:'#37424D', marginRight:Display.w1(10)}]}*/}
                        {/*/>*/}
                    {/*</View>*/}
                {/*</View>*/}
                <TouchableOpacity style={{width:'100%'}} onPress={press.onPress(this.btnInputName)}>
                    <View style={[styles.line, styles.middle, styles.flex, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                        <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../img/icon_company.png')}/>
                        <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>公司</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:14, color:'#a0a0a0', marginRight:Display.w1(10), maxWidth:Display.w1(200)}} numberOfLines={1}>{this.state.name}</TextView>
                        <ArrowRight stroke={'#c7c7c7'}/>
                    </View>
                    <View style={{backgroundColor:'#eeeeee', height:0.5}}/>
                </TouchableOpacity>
                <View style={{width:'100%'}}>
                    <View style={[styles.line, styles.middle, styles.flex, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                        <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../img/icon_position.png')}/>
                        <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>职位</TextView>
                        <View style={styles.flex}/>
                        <View style={[styles.line, styles.middle]}>
                            <TextInput underlineBottom={5} placeholder="您的职位" placeholderTextColor={"#a0a0a0"}
                                       onChangeText={ (positon) => {
                                           this.setState({clerkPosition:positon});
                                       } } value={this.state.clerkPosition}
                                       style={[{textAlign:'right', width:Display.w1(110), fontSize: 14, color:'#37424D', marginRight:Display.w1(10)}]}
                            />
                        </View>
                    </View>
                    <View style={{backgroundColor:'#eeeeee', height:0.5}}/>
                </View>
                <TouchableOpacity style={{width:'100%'}} onPress={press.onPress(this.btnSelectTag, '行业分类')}>
                    <View style={[styles.line, styles.middle, styles.flex, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                        <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../img/icon_soft.png')}/>
                        <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>{'行业分类'}</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:14, color:'#a0a0a0', marginRight:Display.w1(10), maxWidth:Display.w1(200)}} numberOfLines={1}>{this.state.tagName}</TextView>
                        <ArrowRight stroke={'#c7c7c7'}/>
                    </View>
                </TouchableOpacity>
            </View>
        )
    }

}

export default CheckinCardInfoView;
