"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, DeviceEventEmitter, ScrollView} from 'react-native';


import styles from "../core/styles";
import api from "../core/api";
import UserView from "../core/UserView";
import Display from "../core/Display";
import press from "../core/press";
import util from "../core/util";
import NavView from "../core/NavView";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import AutoExpandingInput from "../component/AutoExpandingInput";
import Toast from "react-native-root-toast";
import MediaEditorGroup from "./moduleView/MediaEditorGroup";
import TextView from "../component/TextView";
import ImageEditor from "../component/ImageEditor";
import MediaView from "../component/MediaView";
import MySwtich from "../component/MySwtich"
import MerchantNewsEventItem from "./MerchantNewsEventItem";
import NewsTypeScrollView from "./moduleView/NewsTypeScrollView";
import { NoOrOff } from '../pages/goodsManage/components/NoOrOff';
import CheckinConstant from "../merchantCheckin/CheckinConstant";

//编辑动态
class MerchantNewsEdit extends NavView {

    constructor(props) {
        super(props);
        this.permissionCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.permissionCode)
        {
            this.permissionCode = this.props.navigation.state.params.permissionCode;
        }

        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
        }

        this.onPressEdit = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.onPressEdit)
        {
            this.onPressEdit = this.props.navigation.state.params.onPressEdit;
        }

        //企业类型code
        this.tagCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.tagCode)
        {
            this.tagCode = this.props.navigation.state.params.tagCode;
        }

        var content = '';
        var img3DValue = null;
        var imgFileUrls = [];
        var videoFileUrls = [];
        var img3DFileUrl = null;
        var videoImage = null;
        try{
            if (this.data) {
                content = '';
                if(this.data.json){
                    var json = JSON.parse(this.data.json);
                    for(var i = 0;i<json.length;i++){
                        if(json[i].type == "link"){
                            img3DValue = json[i].value;
                            img3DFileUrl = json[i].image ? json[i].image : null;
                        }else if (json[i].type == "web" && json[i].value) {
                            img3DValue = json[i].value.value;
                            img3DFileUrl = json[i].value.image;
                        }else if (json[i].type == "image") {
                            if(util.isVideo(json[i].value)){
                                videoFileUrls.push(json[i].value);
                            }else{
                                imgFileUrls.push(json[i].value);
                            }
                        }else if (json[i].type == "video") {
                            if (json[i].image) {
                                videoImage = json[i].image;
                            }
                            videoFileUrls.push(json[i].value);
                        }else if (json[i].type == "text" && !content) {
                            content = json[i].value;
                        }
                    }
                }
                if (!content && this.data.description) {
                    content = this.data.description;
                }
            }
        }catch (e) {
        }

        this.state = {
            status:'content',
            content:content,
            imgFileUrls:imgFileUrls,
            videoFileUrls:videoFileUrls,
            typeDataArr:[],
            img3DFileUrl:img3DFileUrl,
            img3DValue:img3DValue,
            videoImage:videoImage,        //视频封面图
            switchClerk:this.data && this.data.clerk == 1 ? 1 : 0,          //是否展示在名片
            selectEventList:this.data && this.data.eventList ? this.data.eventList : [],

            syncToBranch:this.data && this.data.syncBranchCodes && this.data.syncBranchCodes.length>0 ? 1:0,         //是否同步到分店
            merchantInfo:null,
            Convert:'no',
        };

        this.videoImageFrame = 1000;

        this.timeCount = 0;
        this.timer = null;
    }

    componentDidMount() {
        this.setState({status:"loading"});

        if (this.tagCode) {
            //根据tagCode获取动态类型
            this.loadMerchantNewsTypeList(this.tagCode);
        }else {
            // 获取tagCode
            this.loadTags();
        }
        this.listenerDel = DeviceEventEmitter.addListener('merchantNewsTypeDel', this.newTypeDelEvent);
        this.listenerReload = DeviceEventEmitter.addListener('merchantNewsTypeReload', ()=>{
            if (this.tagCode) {
                //根据tagCode获取动态类型
                this.loadMerchantNewsTypeList(this.tagCode);
            }else {
                // 获取tagCode
                this.loadTags();
            }
        });

        this.loadMerchantInfo();
    }

    componentWillUnmount(){
        this.listenerDel.remove();
        this.listenerReload.remove();
        if(this.timer){
            clearInterval(this.timer);
        }
    }

    loadTags = () => {
        if(this.permissionCode){
            api.merchantTagList(this.permissionCode, this.merchantTagListSuccess, this.merchantTagListError);
        }else if (api.d.user){
            api.merchantTagList(api.d.user.merchantCode, this.merchantTagListSuccess, this.merchantTagListError);
        }
    };

    loadMerchantNewsTypeList = (tagCode) => {
        if (tagCode) {
            if(this.permissionCode){
                api.bizUserMerchantNewTypeList(this.permissionCode, tagCode, this.newTypeListSuccess, this.newTypeListError);
            }else{
                api.bizUserMerchantNewTypeList(api.d.user.merchantCode, tagCode, this.newTypeListSuccess, this.newTypeListError);
            }
        }
    }

    loadMerchantInfo = () => {
        if(this.permissionCode){
            api.merchantInfo(this.permissionCode, this.infoSuccess, this.infoError);
        }else{
            api.merchantInfo(api.d.user.merchantCode, this.infoSuccess, this.infoError);
        }
    }

    infoSuccess =(status, resultCode, message, data)=>{
        if(data){
            this.setState({merchantInfo:data});
        }
    }

    infoError =(status, resultCode, message, data)=>{

    }

    newTypeDelEvent = (id) => {
        var typeIndex = this.state.typeIndex;
        if (this.state.typeDataArr && this.state.typeDataArr[typeIndex] && this.state.typeDataArr[typeIndex].id == id) {
            this.setState({typeIndex:0});
        }
        if (this.state.typeDataArr) {
            var typeDataArr = this.state.typeDataArr;
            for (var i = 0; i < typeDataArr.length; i++) {
                if (typeDataArr[i].id == id) {
                    typeDataArr.splice(i, 1);
                    break;
                }
            }
            this.setState({typeDataArr:typeDataArr});
        }
    }

    merchantTagListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.tagCode = data[0].tagCode;
            this.loadMerchantNewsTypeList(this.tagCode);
        }else{
            this.setState({status:"content"});
        }
    };

    merchantTagListError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    newTypeListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({typeDataArr:data});
        }
        this.setState({status:"content"});
    }

    newTypeListError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    getModeViewData = () => {
        var selectTypeIndex = -1;
        if (this.typeScrollViewRef) {
            selectTypeIndex = this.typeScrollViewRef.getSelectIndex();
        }

        return {selectTypeIndex:selectTypeIndex};
    }

    resetVideoImage = () => {
        let videoImage = null;
        this.videoImageFrame += 1000;
        if (this.state.videoFileUrls.length > 0) {
            videoImage = this.state.videoFileUrls[0] + '?x-oss-process=video/snapshot,t_' + this.videoImageFrame + ',f_jpg,ar_auto'
        }

        this.setState({videoImage:videoImage});
    }

    setMediaArr = (arr) => {
        if (arr) {
            var imgFileUrls = [];
            var videoFileUrls = [];
            for (var i = 0; i < arr.length; i++) {
                if (util.isImage(arr[i])) {
                    imgFileUrls.push(arr[i])
                }else if (util.isVideo(arr[i])) {
                    videoFileUrls.push(arr[i])
                }
            }
            if (videoFileUrls.length > 1) {
                Toast.show("只能上传1个视频", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
            let videoImage = null;
            if (videoFileUrls.length > 0) {
                videoImage = util.videoShotImg(videoFileUrls[0])
                videoFileUrls = [videoFileUrls[0]];
            }
            this.setState({imgFileUrls:imgFileUrls, videoFileUrls:videoFileUrls, videoImage:videoImage});
        }
    }

    send = () => {
        var typeIndex = this.getModeViewData().selectTypeIndex;

        if (!this.state.typeDataArr  || (this.state.typeDataArr && !this.state.typeDataArr[typeIndex])) {
            Toast.show("请选择展示类型", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        let content = this.state.content.replace(/\ +/g, "");
        if (content && content.trim()==""){
            Toast.show('动态内容不能为空！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        var bDescription = this.state.content && this.state.content.length;
        var bHaveImg = this.state.imgFileUrls && this.state.imgFileUrls.length;
        var bHaveVideo = this.state.videoFileUrls && this.state.videoFileUrls.length;

        var bHaveSource = false;
        if (this.state.img3DValue && this.state.img3DFileUrl && this.state.img3DFileUrl.length > 0) {
            bHaveSource = true;
        }

        if (bHaveImg && bHaveVideo) {
            Toast.show("图片和视频不能同时发布", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (!bHaveImg && !bHaveVideo && !bHaveSource && !bDescription) {
            Toast.show("请填写文字或选择图片/视频、全景图", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.videoFileUrls && this.state.videoFileUrls.length > 1) {
            Toast.show("只能上传1个视频", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.imgFileUrls) {
            for (var i = 0; i < this.state.imgFileUrls.length; i++) {
                if (util.isVideo(this.state.imgFileUrls[i])) {
                    Toast.show("图片格式不正确", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return;
                }
            }
        }

        if (this.state.videoFileUrls) {
            for (var i = 0; i < this.state.videoFileUrls.length; i++) {
                if (!util.isVideo(this.state.videoFileUrls[i])) {
                    Toast.show("视频格式不正确", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return;
                }
            }
        }

        if (typeIndex >= 0) {
            //展示类型
            var jsonArr = [];
            if (this.state.content.length > 0) {
                jsonArr.push({type:"text",value:this.state.content});
            }
            if (this.state.imgFileUrls && this.state.imgFileUrls.length > 0) {
                for (var i = 0; i < this.state.imgFileUrls.length; i++) {
                    jsonArr.push({type:"image",value:this.state.imgFileUrls[i]});
                }
            }
            if (this.state.videoFileUrls && this.state.videoFileUrls.length > 0) {
                for (var i = 0; i < this.state.videoFileUrls.length; i++) {
                    let jsonData = {type:"video", value:this.state.videoFileUrls[i]};
                    if (this.state.videoImage) {
                        jsonData.image = this.state.videoImage;
                    }
                    jsonArr.push(jsonData);
                }
            }

            if(this.state.img3DValue && this.state.img3DFileUrl){
                jsonArr.push({type:"link",value:this.state.img3DValue,image:this.state.img3DFileUrl,is3D:true});
            }

            var params = {};
            params.type = this.state.typeDataArr[typeIndex].type;
            params.typeName = this.state.typeDataArr[typeIndex].typeName;
            params.description = this.state.content;
            //控制是否同步到分店
            if(this.state.merchantInfo && this.state.merchantInfo.merchantType && this.state.merchantInfo.merchantType == 'mainStore'){
                params.syncToBranch = this.state.syncToBranch ? true : false;
            }

            // params.fileUrls = JSON.stringify(this.state.imgFileUrls);
            params.json = util.jsonStringify(jsonArr);
            params.clerk = this.state.switchClerk;
            if(this.permissionCode){
                params.merchantCode = this.permissionCode;
            }
            if (this.state.selectEventList && this.state.selectEventList.length) {
                let codeList = [];
                for (var i = 0; i < this.state.selectEventList.length; i++) {
                    codeList.push(this.state.selectEventList[i].code);
                }
                params.eventList = util.jsonStringify(codeList);
            }

            if (this.data) {
                params.id = this.data.id;
                params.level = this.data.level;
                this.setState({status:"loading"});
                api.bizUserMerchantNewEdit(params, this.sendSuccess, this.sendError);
            }
        }
    };

    sendSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('merchantNewReLoad');
        this.exitView();
    };

    sendError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
    };

    editSave =(key, data)=>{
        if(data){
            if(this.state.status != "loading"){
                this.timeCount = 0;
                this.setState({img3DFileUrl:data, status:"loading", Convert:'ing'});
                api.convert_image_info(data,this.addPanoramaSuccess,this.addPanoramaError);
                this.timer = setInterval(this.getPanoramaInfo,8000);
            }
        }else{
            this.setState({img3DFileUrl:data, img3DValue:null});
        }
    }

    addPanoramaSuccess =(status, resultCode, message, data)=>{
        if(data){
            if(data.status == 1 && data.desUri!=null && data.desUri!=undefined){
                this.setState({img3DValue:data.desUri,status:"content", Convert:'complete'});
                if(this.timer){
                    clearInterval(this.timer);
                }
            }
        }else{
            this.setState({status:"content", Convert:'error'});
            if(this.timer){
                clearInterval(this.timer);
            }
            this.timeCount = 0;
        }
    }

    addPanoramaError=(status, resultCode, message, data)=>{
        this.setState({status:"content", Convert:'error'});
        this.timeCount = 0;
    }

    getPanoramaInfo =()=>{
        this.timeCount = this.timeCount+1;
        if(this.timeCount < 6){
            api.convert_image_info(this.state.img3DFileUrl,this.addPanoramaSuccess,this.addPanoramaError);
        }else{
            if(this.timer){
                clearInterval(this.timer);
            }
            this.setState({image:null,value:null,status:"content"});
            this.timeCount = 0;
            Toast.show("转换超时，请确保图片是全景图片后再重新上传！", {duration: Toast.durations.LONG, position: Toast.positions.CENTER});
        }
    }

    setGoodsList = (list) => {
        if (list) {
            this.setState({selectEventList:list});
        }
    }

    selectGoodsList = () => {
        this.openView('MerchantNewsEventSelect', {permissionCode:this.permissionCode, onPressSure:this.setGoodsList, selectEventList:this.state.selectEventList});
    }

    setNewsType = (typeDataArr, func) => {
        if (typeDataArr) {
            this.setState({typeDataArr:typeDataArr}, func);
        }
    }

    getGoodsView = () => {
        var arr = [];
        if (this.state.selectEventList) {
            for (var i = 0; i < this.state.selectEventList.length; i++) {
                arr.push(<View style={{marginBottom:Display.w1(12)}} key={''+i}>
                    <MerchantNewsEventItem key={'index'+i} data={this.state.selectEventList[i]}/>
                </View>)
            }
        }

        return (
            <View style={{paddingLeft:Display.w1(16)}}>
                {arr}
            </View>
        );
    }

    renderContentView = () => {
        var rightView= <TouchableOpacity style={{marginRight:Display.w1(15)}} onPress={press.onPress(this.send)}>
            <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require("../img/merchant/news/icon_spread.png")}/>
        </TouchableOpacity>;
        var titleView = <TextView style={{fontSize: 18, color: "#323232"}}>{'编辑动态'}</TextView>;

        //初始化的typeIndex
        var selectTypeIndex = 0;
        if (this.data && this.state.typeDataArr) {
            for (var i = 0; i < this.state.typeDataArr.length; i++) {
                if (this.data.type == this.state.typeDataArr[i].type) {
                    selectTypeIndex = i;
                    break;
                }
            }
        }

        var convertStr = '';
        if (this.state.Convert == 'no') {
            convertStr = ''
        }else if (this.state.Convert == 'ing') {
            convertStr = '(转换中)'
        }else if (this.state.Convert == 'complete') {
            convertStr = '(转换完成)'
        }else if (this.state.Convert == 'error') {
            convertStr = '(转换失败)'
        }

        var mediaFileUrls = [];
        var mediaType = null;
        var mediaSize = 9;
        if (this.state.imgFileUrls && this.state.imgFileUrls.length > 0) {
            mediaFileUrls = this.state.imgFileUrls;
            mediaType = 'image';
            mediaSize = 9;
        }else if (this.state.videoFileUrls && this.state.videoFileUrls.length > 0) {
            mediaType = 'video';
            mediaFileUrls = this.state.videoFileUrls;
            mediaSize = 1;
        }


        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={titleView} rightView={rightView}/>
                <ScrollView>
                    <TextView style={{marginLeft:Display.w1(16), marginTop:Display.w1(16), fontSize:16, color:'#202020'}}>发布的动态分类</TextView>
                    <View style={{marginTop:Display.w1(16)}}>
                        {
                            this.state.typeDataArr && this.state.typeDataArr.length ?
                                <NewsTypeScrollView typeDataArr={this.state.typeDataArr} typeEditFunc={this.setNewsType} selectTypeIndex={selectTypeIndex}
                                                    ref={(ref)=>{
                                                        if (ref) {
                                                            this.typeScrollViewRef = ref;
                                                        }
                                                    }}
                                />
                                :
                                <View style={{height:Display.w1(28)}}/>
                        }
                    </View>
                    <View style={[{paddingHorizontal: Display.w1(16), marginTop:Display.w1(24)}]}>
                        <AutoExpandingInput onChangeText={(content) => {
                            this.setState({content: content})
                        }}
                                            fontSize={14}
                                            height={Display.w1(99)}
                                            maxLength={500}
                                            autoFocus={true}
                                            placeholder="说些什么"
                                            multiline={true}
                                            value={this.state.content}/>
                        <View style={[styles.flex, styles.bottom]}>
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0'
                            }}>{this.state.content.length + '/500'}</TextView>
                        </View>
                    </View>
                    <TextView style={{marginTop:Display.w1(24), marginLeft:Display.w1(16), fontSize:14, color: '#37424D'}}>照片或视频</TextView>
                    <TextView style={{marginTop:Display.w1(4), marginLeft:Display.w1(16), fontSize:11, color: '#A0A0A0'}}>最多上传9张图片或1个视频</TextView>
                    {/*<TextView style={{marginTop:Display.w1(4), marginLeft:Display.w1(16), fontSize:11, color: '#A0A0A0'}}>长按可拖动更换排序</TextView>*/}
                    <View style={{paddingHorizontal: Display.w1(16), marginTop:Display.w1(16)}}>
                        <View style={[styles.line, styles.center]}>
                            <MediaEditorGroup
                                data={mediaFileUrls} size={mediaSize} line={4} videoCount={mediaSize} mediaType={mediaType}
                                onSave={this.setMediaArr} upload={api.uploadFile} uploads={api.uploadFiles}
                                uploadPath="merchant/dynamic"/>
                        </View>
                        {
                            mediaType == 'video' && mediaFileUrls[0] && this.state.videoImage ?
                                <View style={{marginTop:Display.w1(16)}}>
                                    <TextView style={{fontSize:14, color: '#37424D'}}>视频封面图</TextView>
                                    <View style={[styles.line, styles.middle, {marginTop:Display.w1(8)}]}>
                                        <MediaView width={Display.w1(60)} height={Display.w1(60)}
                                                   borderWidth={2} resizeMode={'contain'}
                                                   source={api.toSource(this.state.videoImage)}
                                                   list={[this.state.videoImage]}
                                                   index={0}/>
                                        <TouchableOpacity onPress={press.onPress(this.resetVideoImage)}>
                                            <TextView style={{marginLeft:Display.w1(8), fontSize:14, color: '#37424D'}}>换一张</TextView>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                                :null
                        }
                    </View>
                    <TextView style={{marginTop: Display.w1(24), marginLeft: Display.w1(16), fontSize: 14, color: '#323232'}}>3D全景图{convertStr}</TextView>
                    <View style={{paddingHorizontal: Display.w1(16), marginTop: Display.w1(16)}}>
                        <View style={[styles.line, styles.middle]}>
                            {
                                this.state.img3DFileUrl == null || this.state.img3DFileUrl == undefined || this.state.img3DFileUrl == "" ?
                                    <ImageEditor width={Display.w1(60)} height={Display.w1(60)} showAdd={true}
                                                 showDelete={true}
                                                 source={api.toSource(this.state.img3DFileUrl)}
                                                 count={1}
                                                 data={"image"}
                                                 isCompress={false}
                                                 maxSize={1024 * 1024 * 200}
                                                 maxDoubleWidth={4096 * 20}
                                                 maxSingleWidth={4096 * 20}
                                                 onSave={(key, data) => {
                                                     this.editSave(key, data);
                                                 }}
                                                 upload={api.uploadFile} uploads={api.uploadFiles}
                                                 uploadPath={'merchant/Image3D_lv0'}/>
                                    :
                                    <MediaView width={Display.w1(60)} height={Display.w1(60)} showDelete={true}
                                               borderWidth={Display.w1(4)}
                                               source={api.toSource(this.state.img3DFileUrl)}
                                               list={[this.state.img3DFileUrl]}
                                               onSave={(key, data) => {
                                                   this.editSave(key, data, 0);
                                               }} index={1} data={1}/>
                            }
                        </View>
                    </View>
                    {
                        this.state.merchantInfo && this.state.merchantInfo.merchantType && this.state.merchantInfo.merchantType !== CheckinConstant.personal365 ?
                            <React.Fragment>
                                <View style={{marginTop:Display.w1(24), marginLeft:Display.w1(16)}}>
                                    <TextView style={{fontSize:14, color: '#37424D'}}>动态商品</TextView>
                                    <TextView style={{marginLeft:Display.w1(4), fontSize:11, color: '#A0A0A0'}}>最多上传6个</TextView>
                                </View>
                                <View style={{height:Display.w1(16)}}/>
                                {
                                    this.getGoodsView()
                                }
                                <View style={{marginLeft:Display.w1(16)}}>
                                    <TouchableOpacity style={[styles.editLine, {height:Display.w1(60), width:Display.w1(343), backgroundColor:'#F6F6F6', paddingHorizontal: Display.w1(12), borderRadius:12}]}
                                                      onPress={press.onPress(this.selectGoodsList)}
                                    >
                                        <Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require('../img/merchant/news/selectGoods.png')}/>
                                        <TextView style={{marginLeft:Display.w1(8), fontSize:12, color:'#37424D'}}>{this.state.selectEventList && this.state.selectEventList.length ? '编辑选择修改附带商品' : '选择附带的商品'}</TextView>
                                    </TouchableOpacity>
                                </View>
                            </React.Fragment>
                            : null
                    }
                    <View style={[styles.editLine, {height:Display.w1(52), width:Display.w1(343), marginLeft:Display.w1(16), marginTop:Display.w1(34), backgroundColor:'#FBFBFB', paddingHorizontal:Display.w1(16), borderRadius:12}]}>
                        <TextView style={{fontSize:12, color:'#37424D'}}>展示在名片</TextView>
                        <View style={styles.flex}/>
                        <NoOrOff data={this.state.switchClerk}/>
                        <MySwtich
                            checkedColor={global_mainColor.mainColor}
                            unCheckColor={'#FFFFFF'}
                            borderWidth={1}
                            borderColor={'#c7c7c7'}
                            marginLeft={5}
                            ThumbBorderColor={'#eeeeee'}
                            state={this.state.switchClerk}
                            onCheckChangeListener={(isCheck) => {
                                if (isCheck) {
                                    this.setState({switchClerk: 1});
                                } else {
                                    this.setState({switchClerk: 0});
                                }
                            }}
                        />
                    </View>
                    {
                        this.state.merchantInfo &&
                        this.state.merchantInfo.merchantType &&
                        this.state.merchantInfo.merchantType == 'mainStore' ?
                            <View style={[styles.editLine, {height:Display.w1(52), width:Display.w1(343), marginLeft:Display.w1(16), marginTop:Display.w1(34), backgroundColor:'#FBFBFB', paddingHorizontal:Display.w1(16), borderRadius:12}]}>
                                <TextView style={{fontSize:12, color:'#37424D'}}>同步到分店</TextView>
                                <View style={styles.flex}/>
                                <NoOrOff data={this.state.syncToBranch}/>
                                <MySwtich
                                    checkedColor={global_mainColor.mainColor}
                                    unCheckColor={'#c7c7c7'}
                                    marginLeft={5}
                                    state={this.state.syncToBranch}
                                    onCheckChangeListener={(isCheck) => {
                                        if (isCheck) {
                                            this.setState({syncToBranch: 1});
                                        } else {
                                            this.setState({syncToBranch: 0});
                                        }
                                    }}
                                />
                            </View>:null
                    }
                    <View style={{height:Display.w1(44)}}/>
                </ScrollView>
            </View>
        )
    };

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

export default MerchantNewsEdit;
