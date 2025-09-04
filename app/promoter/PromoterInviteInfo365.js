'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, Image, Text, TouchableOpacity} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";
import api from "../core/api"
import Display from "../core/Display";
import util from "../core/util";
import UserView from "../core/UserView";
import ScrollView from "../component/scrollview";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import ArrowRight from "../component/ArrowRight";
import MultiView from "../component/multiview";
import ArrowLeft from "../component/ArrowLeft";
import MerchantAddressView from "../merchantCheckin/moduleView/MerchantAddressView";
import CheckinRuleDetailView from "../merchantCheckin/moduleView/CheckinRuleDetailView";
import TextInput from "../component/textinput";
import AliyunOSS from "react-native-aliyun-oss-cp";
import RNMediaPicker from "react-native-media-picker";
import constant from "../core/constant";
import {getBatchId} from "../core/api/commonality";
import IndustryConstant from "../industry/IndustryConstant";
import * as Username from "../Username";
import ButtonSubmit from "../component/ButtonSubmit";
import ImageCache from "../component/ImageCache";
import {MINI_PROGRAMMER_URL} from "../component/shareModule/assets/contants";
var WeChat=require('react-native-wechat-lib');


//普通企业入驻，品牌厂家入驻，个人入驻，公共事务入驻4页合一
class PromoterInviteInfo365 extends NavView {

    constructor(props) {
        super(props);

        var phoneList = [];
        if (api.d.user) {
            var user = api.d.user;
            phoneList.push(user.phone);
        }

        let servicesList = [];
        //增值服务code
        var params = this.props.navigation.state.params;
        //优惠券码
        this.ticketCode = '';
        //获取传过来的优惠券
        if (params && params.ticketCode != null && params.ticketCode != undefined){
            this.ticketCode = params.ticketCode;
        }

        if (params && params.increaseServiceCode !== null && params.increaseServiceCode !== undefined && params.increaseServiceName){
            servicesList.push({code:params.increaseServiceCode, ticketCode:this.ticketCode, name:params.increaseServiceName});
        }

        this.state = {
            list:[],
            bgImg:null,
            phoneList:phoneList,
            inputPhone:'',
            status:'content',
            serviceMode:0,
            feeInfoData:null,    //总计费用信息
            servicesList:servicesList,      //增值服务列表
            effective:false,
            officeFiles:[],
            inchargePhone:'',
            incharge:'',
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

            title: '邀请开通智能名片',
            hdImageData:'',
            thumbImage:  '',
            description:  '邀请开通智能名片',
            webpageUrl: '',
            userName:'',
            promoterCode:api.d.user && api.d.user.promoterCode ? api.d.user.promoterCode:'',
        }
        this.checkinType = '';

        var params = this.props.navigation.state.params;
        if (params && params.checkinType != null && params.checkinType != undefined){
            this.checkinType = params.checkinType;
        }

        //checkinType == merchant时使用，是否传营业执照
        this.nature = 1;
        var params = this.props.navigation.state.params;
        if (params && params.nature != null && params.nature != undefined){
            this.nature = params.nature;
        }

        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }
    }

    componentDidMount() {
        //监听微信成功回调
        WeChat.addListener(
            'SendMessageToWX.Resp',
            (response) => {
                if (parseInt(response.errCode) === 0) {
                    //分享成功回调
                    this.exitView();
                } else {

                }}
        );
    }

    componentWillUnmount() {
    }

    checkDataCompletePersonal365 = () => {
        var clerkHeadimg = this.state.clerkHeadimg;
        var clerkName = this.state.clerkName;
        var clerkPosition = this.state.clerkPosition;
        var name = this.state.name;
        var tagCode = this.state.tagCode;
        var inputPhone = this.state.clerkPhone;
        var location = this.state.location;
        var promoterCode = this.state.promoterCode;
        if (this.addressRef) {
            location = this.addressRef.getData();
        }


        if (clerkHeadimg.length == 0) {
            Toast.show('请上传头像', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        if (clerkName.length == 0) {
            Toast.show('请填写姓名', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        // if (inputPhone.length == 0) {
        //     Toast.show('请填写电话', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     return false;
        // }
        // if (!util.isPhone(inputPhone, false)) {
        //     Toast.show('电话格式错误', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     return false;
        // }

        if (name.length == 0) {
            Toast.show('请填写公司名称', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        if(name.length > util.maxMerchantNameLength){
            Toast.show('公司名称长度超过限制', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        if (clerkPosition.length == 0) {
            Toast.show('请填写职位', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        if (tagCode.length == 0) {
            Toast.show('请选择经营行业', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        if (!location) {
            Toast.show('请定位地址', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }
        if (!location.lat || !location.lng) {
            Toast.show('请定位地址', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }
        if (!location.addr) {
            Toast.show('请填写详细地址', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }

        if (promoterCode == '' || promoterCode == undefined || promoterCode == null) {
            Toast.show('请填写邀请码', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }
        return true;
    }

    btnSubmit = () => {
        if(!this.checkDataCompletePersonal365()){
            return;
        }

        var location = this.state.location;
        if (this.addressRef) {
            location = this.addressRef.getData();
        }

        var user = api.d.user;
        if(this.state.promoterCode){
            this.setState({status:'loading'});
            let params = {};
            params.promoterCode = this.state.promoterCode;
            params.batchShare = util.getBatchShare({userId:user.id});
            params.name = this.state.name;
            params.lat = location.lat;
            params.lng = location.lng;
            params.addr = location.addr;
            params.clerkName = this.state.clerkName;
            params.clerkHeadimg = this.state.clerkHeadimg;
            //params.clerkPhone = this.state.clerkPhone;   不传号码
            params.clerkWx = this.state.clerkWx;
            params.clerkPosition = this.state.clerkPosition;
            params.tagCode = this.state.tagCode;
            params.tagName = this.state.tagName;
            params.key = 'edit365';
            var url = MINI_PROGRAMMER_URL.invite+"?higherLevelCode="+api.d.user.code + "&promoterCode="+user.promoterCode +"&batchShare="+params.batchShare;
            getBatchId(params,(status, resultCode, message, data)=>{
                if(data){
                    url = MINI_PROGRAMMER_URL.invite+"?batchId="+data;
                }
                this.getShareUrlInfoFriend(url);
                this.setState({status:'content'});
            },(status, resultCode, message, data)=>{
                //this.getShareUrlInfoFriend(url);
                Toast.show('网络错误，请稍后再试！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                this.setState({status:'content'});
            })
        }else{
            Toast.show('邀请码为空！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    getShareUrlInfoFriend = (url) => {
        this.shareType = "Friend";
        var image = IndustryConstant.link_365Invite;
        var title = Username.name(api.d.user)+"邀请您开通智能名片";

        this.setState({
            title:title,
            description:title,
            thumbImage:image,
            wxMinId:IndustryConstant.wxMinId,
            webpageUrl:url,
        });
        this.shareToFriendFinal();
    }

    shareToFriendFinal = () => {
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled)=>{
                if(isInstalled){
                    var weixinMiniProgramShareInfo = {
                        type: 'miniProgram',
                        title: this.state.title,
                        hdImageData:this.state.thumbImage,
                        thumbImage: this.state.thumbImage,
                        description: this.state.description,
                        webpageUrl: this.state.webpageUrl,
                        userName:this.state.wxMinId,
                        path:this.state.webpageUrl,
                        miniprogramType:0   // 正式版:0，测试版:1，体验版:2
                    };
                    WeChat.shareToSession(weixinMiniProgramShareInfo)
                        .catch((error)=>{
                            console.log(error.message)
                        });
                }else{
                    Toast.show("没有安装微信，请您安装微信后重试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                }
            });
    };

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
        let w = constant.WINDOW.width;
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
                this.setState({clerkHeadimg:arr[0]});
            }
        }
    };
    getUrl = (data) => {
        if (data.oss) {
            return data.oss;
        } else {
            return data.url;
        }
    };

    editMediaError = (status, resultCode, message, data) => {
        this.setState({bLoading:false});
        AliyunOSS.removeEventListener('uploadProgress', this.uploadProgressFunc);
        Toast.show('编辑错误！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    btnInputName = () => {
        this.openView('MerchantEnterInputName',{name:this.state.name, shortName:this.state.shortName, onPress:this.inputName});
    }
    btnSelectTag = (title) => {
        var params = {select:this.selectTag, bIsExitViewAfterSelect:true, title:title};
        params.bNotOffice = true;
        this.openView('TagListMerChant', params);
    }

    selectTag = (data) => {
        if (data) {
            this.setState({tagCode:data.code, tagName:data.name});
        }
    }
    getMyBackView = () => {
        return this.createPressView(<ArrowLeft/>, this.exitView);
    };

    renderContentView = () => {
        const leftView = this.getMyBackView();

        return (
            <View style={styles.container}>
                <TitleBar leftView={leftView} titleView={'邀请智能名片'}/>
                <ScrollView style={{backgroundColor:'#f6f6f6'}} keyboardShouldPersistTaps={'handled'}>
                    <View style={{backgroundColor:'#ffffff',borderRadius:12,marginRight:Display.w1(8),marginLeft:Display.w1(8), marginTop:Display.w1(12)}}>
                        <TouchableOpacity style={{width:'100%'}} onPress={press.onPress(this.changeImgOnPress)}>
                            <View style={[styles.line, styles.middle, styles.flex, {height:Display.w1(72), paddingHorizontal:Display.w1(16)}]}>
                                <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../merchantCheckin/img/icon_head.png')}/>
                                <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(14)}}>头像</TextView>
                                <TextView style={{fontSize:14,color:'#FF3B30'}}> * </TextView>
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
                                                    <Image style={{width:Display.w1(27), height:Display.w1(27), tintColor:'#a0a0a0'}} source={require('../img/merchant/group/addImgBg.png')}/>
                                            }
                                        </View>
                                }
                            </View>
                            <View style={{backgroundColor:'#eeeeee', height:0.5}}/>
                        </TouchableOpacity>
                        <View style={{width:'100%'}}>
                            <View style={[styles.line, styles.middle, styles.flex, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                                <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../merchantCheckin/img/icon_name.png')}/>
                                <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>{'姓名'}</TextView>
                                <TextView style={{fontSize:14,color:'#FF3B30'}}> * </TextView>
                                <View style={styles.flex}/>
                                <View style={[styles.line, styles.middle]}>
                                    <TextInput maxLength={20} underlineBottom={5} placeholder="客户的姓名" placeholderTextColor={"#a0a0a0"}
                                               onChangeText={ (clerkName) => {
                                                   this.setState({clerkName:clerkName});
                                               } } value={this.state.clerkName}
                                               style={[{textAlign:'right', width:Display.w1(200), fontSize: 14, color:'#37424D'}]}
                                    />
                                </View>
                            </View>
                            <View style={{backgroundColor:'#eeeeee', height:0.5}}/>
                        </View>
                        {/*<View style={{width:'100%'}}>*/}
                        {/*    <View style={[styles.line, styles.middle, styles.flex, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>*/}
                        {/*        <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../img/merchant/checkinPhone.png')}/>*/}
                        {/*        <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>电话</TextView>*/}
                        {/*        <View style={styles.flex}/>*/}
                        {/*        <View style={[styles.line, styles.middle]}>*/}
                        {/*            <TextInput underlineBottom={5} placeholder="客户的电话" placeholderTextColor={"#a0a0a0"}*/}
                        {/*                       onChangeText={ (phone) => {*/}
                        {/*                           this.setState({clerkPhone:phone});*/}
                        {/*                       } } keyboardType="numeric" value={this.state.clerkPhone}*/}
                        {/*                       style={[{textAlign:'right', width:Display.w1(110), fontSize: 14, color:'#37424D', marginRight:Display.w1(10)}]}*/}
                        {/*            />*/}
                        {/*        </View>*/}
                        {/*    </View>*/}
                        {/*    <View style={{backgroundColor:'#eeeeee', height:0.5}}/>*/}
                        {/*</View>*/}
                        <View style={{width:'100%'}}>
                            <View style={[styles.line, styles.middle, styles.flex, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                                <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../merchantCheckin/img/icon_wx.png')}/>
                                <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>微信</TextView>
                                <View style={styles.flex}/>
                                <View style={[styles.line, styles.middle]}>
                                    <TextInput maxLength={30} underlineBottom={5} placeholder="客户的微信号" placeholderTextColor={"#a0a0a0"}
                                               onChangeText={ (wx) => {
                                                   this.setState({clerkWx:wx});
                                               } } value={this.state.clerkWx}
                                               style={[{textAlign:'right', width:Display.w1(200), fontSize: 14, color:'#37424D'}]}
                                    />
                                </View>
                            </View>
                            <View style={{backgroundColor:'#eeeeee', height:0.5}}/>
                        </View>
                        <View style={{width:'100%'}}>
                            <View style={[styles.line, styles.middle, styles.flex, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                                <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../merchantCheckin/img/icon_company.png')}/>
                                <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>公司</TextView>
                                <TextView style={{fontSize:14,color:'#FF3B30'}}> * </TextView>
                                <View style={styles.flex}/>
                                <View style={[styles.line, styles.middle]}>
                                    <TextInput maxLength={20} underlineBottom={5} placeholder="客户的公司名称" placeholderTextColor={"#a0a0a0"}
                                               onChangeText={ (wx) => {
                                                   this.setState({name:wx});
                                               } } value={this.state.name}
                                               style={[{textAlign:'right', width:Display.w1(200), fontSize: 14, color:'#37424D'}]}
                                    />
                                </View>
                            </View>
                            <View style={{backgroundColor:'#eeeeee', height:0.5}}/>
                        </View>
                        <View style={{width:'100%'}}>
                            <View style={[styles.line, styles.middle, styles.flex, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                                <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../merchantCheckin/img/icon_position.png')}/>
                                <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>职位</TextView>
                                <TextView style={{fontSize:14,color:'#FF3B30'}}> * </TextView>
                                <View style={styles.flex}/>
                                <View style={[styles.line, styles.middle]}>
                                    <TextInput maxLength={20} underlineBottom={5} placeholder="客户的职位" placeholderTextColor={"#a0a0a0"}
                                               onChangeText={ (positon) => {
                                                   this.setState({clerkPosition:positon});
                                               } } value={this.state.clerkPosition}
                                               style={[{textAlign:'right', width:Display.w1(200), fontSize: 14, color:'#37424D'}]}
                                    />
                                </View>
                            </View>
                            <View style={{backgroundColor:'#eeeeee', height:0.5}}/>
                        </View>
                        <View style={{width:'100%'}}>
                            <View style={[styles.line, styles.middle, styles.flex, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                                <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('./images/promoterIcon.png')}/>
                                <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>邀请码</TextView>
                                <TextView style={{fontSize:14,color:'#FF3B30'}}> * </TextView>
                                <View style={styles.flex}/>
                                <View style={[styles.line, styles.middle]}>
                                    <TextInput maxLength={20} underlineBottom={5} placeholder="您的邀请码" placeholderTextColor={"#a0a0a0"}
                                               onChangeText={ (promoterCode) => {
                                                   this.setState({promoterCode:promoterCode});
                                               } } value={this.state.promoterCode}
                                               style={[{textAlign:'right', width:Display.w1(200), fontSize: 14, color:'#37424D'}]}
                                    />
                                </View>
                            </View>
                            <View style={{backgroundColor:'#eeeeee', height:0.5}}/>
                        </View>
                        <TouchableOpacity style={{width:'100%'}} onPress={press.onPress(this.btnSelectTag, '行业分类')}>
                            <View style={[styles.line, styles.middle, styles.flex, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                                <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../merchantCheckin/img/icon_soft.png')}/>
                                <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>{'行业分类'}</TextView>
                                <TextView style={{fontSize:14,color:'#FF3B30'}}> * </TextView>
                                <View style={styles.flex}/>
                                <TextView style={{fontSize:14, color:'#a0a0a0', marginRight:Display.w1(10), maxWidth:Display.w1(200)}} numberOfLines={1}>{this.state.tagName}</TextView>
                                <ArrowRight stroke={'#c7c7c7'}/>
                            </View>
                        </TouchableOpacity>
                    </View>
                    {/*地图定位*/}
                    <View style={{marginLeft:Display.w1(8), marginTop:Display.w1(12), width:Display.w1(359),borderRadius:12,backgroundColor:"#ffffff"}}>
                        <MerchantAddressView showPoint={true} locationSelectFunc={this.loadCheckFeeInfo}
                                             ref={(ref) => {
                                                 if (ref) {
                                                     this.addressRef = ref;
                                                 }
                                             }}
                        />
                    </View>
                    <TextView style={{fontSize:14,color:'#FF3B30',marginLeft:Display.w1(16),marginTop:Display.w1(16)}}>注：带 * 号表示必填项</TextView>
                    <View style={{margin:Display.w1(16)}}>
                        <ButtonSubmit label={'邀请智能名片'} onPress={this.btnSubmit}></ButtonSubmit>
                    </View>
                    <View style={{height:Display.w1(24)}}/>
                </ScrollView>
            </View>
        );
    }

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView view={this.renderView} />
        );
    }


}

export default PromoterInviteInfo365;
