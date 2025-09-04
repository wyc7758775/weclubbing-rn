import React, {Component} from 'react';
import PropTypes from 'prop-types';
import NavView from "../../core/NavView";
import {Dimensions, Image, TouchableOpacity, View} from "react-native";

import RNMediaPicker from "react-native-media-picker";
import AliyunOSS from "react-native-aliyun-oss-cp";

import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import TextInput from "../../component/textinput";
import api from "../../core/api";
import util from "../../core/util";
import ArrowRight from "../../component/ArrowRight";
import ImageCache from "../../component/ImageCache";

import Toast from "react-native-root-toast";
import CheckinConstant from "../CheckinConstant";
import MerchantAddressView from "./MerchantAddressView";
import MineMerchantManageEditItem from "../../MineMerchantManageEditItem";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//资料审核页-基本信息view 头像（不一定有），名称，行业， 联系电话， 地址定位
class AuditEditBasicInfoView extends NavView{

    constructor(props) {
        super(props);

        this.state={
            headimg:'',
            name:'',
            intro:'',
            shortName:'',
            tagCode:'',
            tagName:'',
            inputPhone:'',
            uploadPercent:"",
            bLoading:false,
        }

        this.setDefault = true;
    }

    static defaultProps = {
        checkinType:CheckinConstant.merchant,   //入驻类型
        data:null,
        onPressAudit:null,
        bShowHeadImg:false,
        onSetStateFunc:null,
    };

    props : {
        checkinType:PropTypes.string,
        data:any,
        onPressAudit:PropTypes.func,
        bShowHeadImg:PropTypes.bool,
        onSetStateFunc:PropTypes.func,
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
            if (nextProps.data.name && !this.state.name) {
                this.setState({name:nextProps.data.name});
            }
            if (nextProps.data.shortName && !this.state.shortName) {
                this.setState({shortName:nextProps.data.shortName});
            }
            if (nextProps.data.intro && !this.state.intro) {
                this.setState({intro:nextProps.data.intro});
            }
            if (nextProps.data.tagCode && !this.state.tagCode) {
                this.setState({tagCode:nextProps.data.tagCode});
            }
            if (nextProps.data.tagName && !this.state.tagName) {
                this.setState({tagName:nextProps.data.tagName});
            }
            if (nextProps.data.phone && !this.state.inputPhone) {
                var arr = nextProps.data.phone.split(',');
                var inputPhone = "";
                if(arr.length>0){
                    inputPhone = arr[0];
                }
                this.setState({inputPhone:inputPhone});
            }
            if (this.props.onSetStateFunc) {
                this.props.onSetStateFunc();
            }
            this.setDefault = false;
        }
    }

    uploadProgressFunc = (data) => {
        var percent = Math.floor(data.currentSize / data.totalSize * 100).toFixed(0);
        this.setState({uploadPercent:percent+'%'})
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

    editMediaSuccess = (status, resultCode, message, data) => {
        AliyunOSS.removeEventListener('uploadProgress', this.uploadProgressFunc);
        this.setState({bLoading:false});
        var arr = [];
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
        AliyunOSS.removeEventListener('uploadProgress', this.uploadProgressFunc);
        this.setState({bLoading:false});
        Toast.show('编辑错误！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    getData = () => {
        var lng = '';
        var lat = '';
        var addr = '';
        if (this.addressRef) {
            lng = this.addressRef.getData().lng;
            lat = this.addressRef.getData().lat;
            addr = this.addressRef.getData().addr;
        }

        return {
            headimg:this.state.headimg,
            name:this.state.name,
            intro:this.state.intro,
            shortName:this.state.shortName,
            tagCode:this.state.tagCode,
            tagName:this.state.tagName,
            inputPhone:this.state.inputPhone,
            lng:lng,
            lat:lat,
            addr:addr,
        };
    }

    btnInputName = () => {
        let nameReason = this.props.data && this.props.data.nameReason ? this.props.data.nameReason : null;
        let nameAudit = this.props.data && this.props.data.nameAudit ? this.props.data.nameAudit : null;
        let shortNameAudit = this.props.data && this.props.data.shortNameAudit ? this.props.data.shortNameAudit : null;
        let shortNameReason = this.props.data && this.props.data.shortNameReason ? this.props.data.shortNameReason : null;
        this.openView('MerchantEnterInputName', {
            name: this.state.name,
            shortName: this.state.shortName,
            onPress: this.inputName,
            nameReason: nameReason,
            nameAudit: nameAudit,
            shortNameAudit: shortNameAudit,
            shortNameReason: shortNameReason,
        });
    }

    btnInputIntro = () => {
        this.openView('MineMerchantManageEditItem', {data:this.state.intro, type:'intro', onPress:this.InputIntro});
    }

    InputIntro = (intro) => {
        this.setState({intro:intro}, this.props.onSetStateFunc);
    }

    inputName = (name, shortName) => {
        this.setState({name:name, shortName:shortName}, this.props.onSetStateFunc);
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
            this.setState({tagCode:data.code, tagName:data.name}, this.props.onSetStateFunc);
        }
    }

    render() {
        // var headStr = CheckinConstant.getCheckinTypeStr(this.props.checkinType).merchantName + '头像';
        // var nameStr = CheckinConstant.getCheckinTypeStr(this.props.checkinType).merchantName + '名称';
        // var tagNameStr = CheckinConstant.getCheckinTypeStr(this.props.checkinType).merchantName + '行业';
        // var introStr = CheckinConstant.getCheckinTypeStr(this.props.checkinType).merchantName + '介绍';

        var headStr = '企业头像';
        var nameStr = '企业名称';
        var tagNameStr = '企业分类';
        var introStr =  '企业介绍';

        if (this.props.checkinType == CheckinConstant.official) {
            tagNameStr = '类型';
        }

        return(
            <View style={{width:Display.w1(359),borderRadius:12,backgroundColor:"#ffffff"}}>
                {
                    this.props.bShowHeadImg ?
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
                            <View style={{marginLeft:Display.w1(8), backgroundColor:'#eeeeee', height:0.5}}/>
                        </TouchableOpacity>
                        :null
                }
                <TouchableOpacity style={{height:Display.w1(48), width:'100%'}} onPress={press.onPress(this.btnInputName)}>
                    <View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(16), paddingRight:Display.w1(8)}]}>
                        <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../../img/merchant/checkinName.png')}/>
                        <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>{nameStr}</TextView>
                        <View style={styles.flex}/>
                        {
                            this.props.data && (this.props.data.nameAudit == CheckinConstant.auditStatusFail || this.props.data.shortNameAudit == CheckinConstant.auditStatusFail)?
                                <TouchableOpacity style={[styles.editLine, {marginRight:Display.w1(4)}]} onPress={press.onPress(this.props.onPressAudit, 'name')}>
                                    <Image style={{width:Display.w1(14), height:Display.w1(14), marginRight:Display.w1(4)}} source={require('../../img/icon/icon_circle_question.png')}/>
                                    <TextView style={{fontSize:12, color:'#FF3B30'}}>点击查看拒绝理由</TextView>
                                </TouchableOpacity>
                                :null
                        }
                        {
                            this.props.data && this.props.data.nameAudit == CheckinConstant.auditStatusProgress ?
                                <TextView style={{fontSize:12, color:'#FF3B30', marginRight:Display.w1(4)}}>审核中</TextView>
                                :null
                        }
                        <TextView style={{fontSize:14, color:'#a0a0a0', marginRight:Display.w1(10), maxWidth:Display.w1(100)}} numberOfLines={1}>{this.state.name}</TextView>
                        <ArrowRight stroke={'#c7c7c7'}/>
                    </View>
                    <View style={{marginLeft:Display.w1(8), backgroundColor:'#eeeeee', height:0.5}}/>
                </TouchableOpacity>
                <TouchableOpacity style={{height:Display.w1(48), width:'100%'}} onPress={press.onPress(this.btnSelectTag, tagNameStr)}>
                    <View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(16), paddingRight:Display.w1(6)}]}>
                        <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../../img/merchant/checkinCategory.png')}/>
                        <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>{tagNameStr}</TextView>
                        <View style={styles.flex}/>
                        {
                            this.props.data && this.props.data.tagCodeAudit == CheckinConstant.auditStatusFail ?
                                <TouchableOpacity style={[styles.editLine, {marginRight:Display.w1(4)}]} onPress={press.onPress(this.props.onPressAudit, 'tagCode')}>
                                    <Image style={{width:Display.w1(14), height:Display.w1(14), marginRight:Display.w1(4)}} source={require('../../img/icon/icon_circle_question.png')}/>
                                    <TextView style={{fontSize:12, color:'#FF3B30'}}>点击查看拒绝理由</TextView>
                                </TouchableOpacity>
                                :null
                        }
                        {
                            this.props.data && this.props.data.tagCodeAudit == CheckinConstant.auditStatusProgress ?
                                <TextView style={{fontSize:12, color:'#FF3B30', marginRight:Display.w1(4)}}>审核中</TextView>
                                :null
                        }
                        <TextView style={{fontSize:14, color:'#a0a0a0', marginRight:Display.w1(10), maxWidth:Display.w1(200)}} numberOfLines={1}>{this.state.tagName}</TextView>
                        <ArrowRight stroke={'#c7c7c7'}/>
                    </View>
                    <View style={{marginLeft:Display.w1(8), backgroundColor:'#eeeeee', height:0.5}}/>
                </TouchableOpacity>
                <View style={{height:Display.w1(48), width:'100%'}}>
                    <View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(16), paddingRight:Display.w1(8)}]}>
                        <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../../img/merchant/checkinPhone.png')}/>
                        <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>联系电话</TextView>
                        <View style={styles.flex}/>
                        {
                            this.props.data && this.props.data.phoneAudit == CheckinConstant.auditStatusFail ?
                                <TouchableOpacity style={[styles.editLine, {marginRight:Display.w1(4)}]} onPress={press.onPress(this.props.onPressAudit, 'phone')}>
                                    <Image style={{width:Display.w1(14), height:Display.w1(14), marginRight:Display.w1(4)}} source={require('../../img/icon/icon_circle_question.png')}/>
                                    <TextView style={{fontSize:12, color:'#FF3B30'}}>点击查看拒绝理由</TextView>
                                </TouchableOpacity>
                                :null
                        }
                        {
                            this.props.data && this.props.data.phoneAudit == CheckinConstant.auditStatusProgress ?
                                <TextView style={{fontSize:12, color:'#FF3B30', marginRight:Display.w1(4)}}>审核中</TextView>
                                :null
                        }
                        <View style={{marginRight:Display.w1(12), backgroundColor:'#eeeeee', height:Display.w1(15), width:1}}/>
                        <View style={[styles.line, styles.middle]}>
                            <TextInput underlineBottom={5} placeholder="请输入电话" placeholderTextColor={"#a0a0a0"}
                                       onChangeText={ (phone) => {
                                           this.setState({inputPhone:phone}, this.props.onSetStateFunc);
                                       } } keyboardType="numeric" value={this.state.inputPhone}
                                       style={[{textAlign:'right', width:Display.w1(110), fontSize: 14, color:'#37424D', marginRight:Display.w1(10)}]}
                            />
                        </View>
                    </View>
                    <View style={{marginLeft:Display.w1(8), backgroundColor:'#eeeeee', height:0.5}}/>
                </View>
                <TouchableOpacity style={{height:Display.w1(48), width:'100%'}} onPress={press.onPress(this.btnInputIntro)}>
                    <View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(16), paddingRight:Display.w1(8)}]}>
                        <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../../img/icon/icon_intro.png')}/>
                        <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>{introStr}</TextView>
                        <View style={styles.flex}/>
                        {
                            this.props.data && this.props.data.introAudit == CheckinConstant.auditStatusFail ?
                                <TouchableOpacity style={[styles.editLine, {marginRight:Display.w1(4)}]} onPress={press.onPress(this.props.onPressAudit, 'intro')}>
                                    <Image style={{width:Display.w1(14), height:Display.w1(14), marginRight:Display.w1(4)}} source={require('../../img/icon/icon_circle_question.png')}/>
                                    <TextView style={{fontSize:12, color:'#FF3B30'}}>点击查看拒绝理由</TextView>
                                </TouchableOpacity>
                                :null
                        }
                        {
                            this.props.data && this.props.data.introAudit == CheckinConstant.auditStatusProgress ?
                                <TextView style={{fontSize:12, color:'#FF3B30', marginRight:Display.w1(4)}}>审核中</TextView>
                                :null
                        }
                        <TextView style={{fontSize:14, color:'#a0a0a0', marginRight:Display.w1(10), maxWidth:Display.w1(200)}} numberOfLines={1}>{this.state.intro}</TextView>
                        <ArrowRight stroke={'#c7c7c7'}/>
                    </View>
                    <View style={{marginLeft:Display.w1(8), backgroundColor:'#eeeeee', height:0.5}}/>
                </TouchableOpacity>
                {
                    this.props.data ?
                        <MerchantAddressView data={this.props.data} onPressAudit={this.props.onPressAudit}
                                             ref={(ref) => {
                                                 if (ref) {
                                                     this.addressRef = ref;
                                                 }
                                             }}
                        />
                        :null
                }
            </View>
        )
    }

}

export default AuditEditBasicInfoView;
