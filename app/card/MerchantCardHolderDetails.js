'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {
    View,
    DeviceEventEmitter,
    TouchableOpacity,
    FlatList,
    RefreshControl,
    Image,
    ImageBackground,
    PixelRatio,
    Dimensions,
    Platform,
    Clipboard,
    Linking,
    PermissionsAndroid,
    ScrollView,
} from 'react-native';

import Toast from "react-native-root-toast";
import LinearGradient from "react-native-linear-gradient";

import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import util from "../core/util";
import NavView from '../core/NavView';

import MultiView from "../component/multiview/index";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import ButtonText from "../component/ButtonText";
import Dot from "../component/Dot";
import Divider from "../component/Divider";
import ArrowDown from "../component/ArrowDown";
import ArrowUp from "../component/ArrowUp";
import ImageCache from "../component/ImageCache";

import Display from "../core/Display";
import constant from "../core/constant";

import {captureRef} from "react-native-view-shot";

import Contacts from 'react-native-contacts';
import ShareMerchantClerk from "../ShareMerchantClerk";
import MerchantClerkProductItem from "./MerchantClerkProductItem";
import MerchantClerkCollection from "./MerchantClerkCollection";
import * as RequestPermissionAndroid from "../RequestPermissionAndroid";
import ShareMerchantProduct from "../ShareMerchantProduct";
import UserView from "../core/UserView";
import radar
    from "../component/radar/index";
import ShareModule from "../component/shareModule/index";

//别人的名片
class MerchantCardHolderDetails extends NavView {

    constructor(props) {
        super(props);
        console.warn('大煞风景快乐')
        this.data = null;
        this.Occasiondata = null;
        this.merchantInfo = null;
        this.userCode = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.follow = false;
            if(this.props.navigation.state.params.data.follow != null && this.props.navigation.state.params.data.follow != undefined){
                this.follow = this.props.navigation.state.params.data.follow;
            }
            this.data = this.props.navigation.state.params.data.clerk ? this.props.navigation.state.params.data.clerk : this.props.navigation.state.params.data;
            this.merchantInfo = this.props.navigation.state.params.data.merchant ? this.props.navigation.state.params.data.merchant : null;
            if (this.data && this.data.userCode) {
                this.userCode = this.data.userCode;
            }
        }
        if (this.props.navigation.state.params && this.props.navigation.state.params.Occasiondata)
        {
            this.data = this.props.navigation.state.params.Occasiondata.clerk;
            this.follow = this.props.navigation.state.params.Occasiondata.follow;
        }

        this.isMine = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.isMine)
        {
            this.isMine = this.props.navigation.state.params.isMine;
        }

        this.clerkId = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.clerkId)
        {
            this.clerkId = this.props.navigation.state.params.clerkId;
        }

        this.scan = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.scan)
        {
            this.scan = this.props.navigation.state.params.scan;
        }

        this.radarScene = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.radarScene)
        {
            this.radarScene = this.props.navigation.state.params.radarScene;
        }

        //（名片管理）旗下精英
        this.manager = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.manager)
        {
            this.manager = this.props.navigation.state.params.manager;
        }

        // 是否允许取消收藏
        this.allowUnfollow = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.allowUnfollow)
        {
            this.allowUnfollow = this.props.navigation.state.params.allowUnfollow;
        }
        this.showPhone = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.showPhone)
        {
            this.showPhone = this.props.navigation.state.params.showPhone;
        }
        this.clerkImgUrl = this.data && this.data.merchantBgUrls && this.data.merchantBgUrls[0] ? this.data.merchantBgUrls[0]:"";
        var company = ""
        if(this.data && this.data.merchantName){
            company = this.data.merchantName;
        }else if(this.data && this.data.company){
            company = this.data.company;
        }

        this.state = {
            data:this.data,
            status:"content",
            city:api.d.city,
            productList:[], //产品列表
            typeList:[],    //分类list
            categoryCode:null,
            name:this.data ? this.data.name:"",
            company:company,
            role:this.data ? this.data.position:"",
            phone:this.data ? this.data.phone:"",
            email:this.data ? this.data.email:"--",
            addr:this.data ? this.data.addr:"",
            headimg:this.data ? this.data.headimg:"",
            wx:this.data ? this.data.wx:"--",
            qq:this.data ? this.data.qq:"--",
            isShowAll:true,
            shareShow:false,
            shareProductShow:false,
            shareProductData:null,
            content:"",
            follow:this.follow,
            closeFollowTips:this.follow ? true : false,
            merchantData:this.merchantInfo,
            changeCard:this.scan,
            records:[],
            allContact:[],
            isContact:false,
            hasPermission:false,
            closePastDueTips:false,
            parentClerk:null,
            showPhone:this.showPhone,
        };

        this.noteData = null;
        this.shareId = null;

        this.screenW = Dimensions.get('window').width;
        this.screenH = Dimensions.get('window').height;
        if(Platform.OS === 'android'){
            this.checkReadContactPermission(this.getAllContact);
        }

        this.pageIndex = 1;
        this.pageLimit = 10;
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;
    }

    componentWillMount() {
    }

    componentDidMount() {
        this.refreshListener = DeviceEventEmitter.addListener('MerchantClerkEdit',this.refresh);
        if (this.data) {
            if (this.data.merchantCode && (this.data.merchantCode != "temporary") && (this.data.merchantCode != "undefined")) {
                api.clerk_browsingel_add(this.data.merchantCode, this.data.id, this.recordSuccess, this.recordError);
            }
            api.merchantInfo(this.data.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
            //提交名片热度
            api.clerk_update_hot(this.data.id, this.recordSuccess, this.recordError);
            //获取谁看过我的名片
            api.clerk_brow_records(this.data.id, this.browRecordsSuccess, this.browRecordsError);
            //名片是否收藏
            api.clerk_check_follow(this.data.id,this.clerkCheckInfoSuccess,this.clerkCheckInfoError);

            if(this.data && this.data.merchantCode !="temporary" && this.data.status != 2){
                this.loadEventTypeList();
                this.loadProductEvent();
            }
            this.getParentClerk();
            //名片查看次数数据采集
            if (this.data.id) {
                api.setClerkCollect({targetId:this.data.id});
                //重新请求数据
                api.clerk_info(this.data.id,this.clerkSuccess,this.promoterError);
            }
        }else if(this.clerkId != null && this.clerkId != undefined){
            api.clerk_info(this.clerkId,this.clerkSuccess,this.promoterError);
        }
        radar.routingRecord('clerk', this.data.id);
        // 雷达埋点，每5秒一次
        let startTimestamp = new Date().getTime();
        this.radarCollect(startTimestamp);
    }

    componentWillUnmount(){
        this.refreshListener && this.refreshListener.remove();
        radar.cancelRadarCollect();
    }

    radarCollect = (startTimestamp) => {
        if (this.data.merchantCode && this.data.merchantCode != '' && this.data.id && this.data.id != '' && startTimestamp && api.d.user && api.d.user.id){
            let currentTimestamp = new Date().getTime();
            let params = {};
            params.merchantCode = this.data.merchantCode;
            params.userId = api.d.user && api.d.user.id ? api.d.user.id : '';
            params.clerkId = this.data.clerkId;
            params.visitor = 'app'+currentTimestamp+'abc', //游客标识：客户端+一串时间戳+随机字符串 例如：app2937489757987abc
            params.scene = this.radarScene != '' ? this.radarScene + this.data.merchantCode : 'APP' + this.data.merchantCode; //进入详情的上一页，类别+商家code，例如live202342987472599
            params.sceneDT = '0'; //进入详情的上一页，具体的id，例如名片id，动态id，商家主页的商家code，直播间的商家code
            params.progress = 100; //当前页面浏览进度，页面深度，传1，20，30，100等整数
            params.pageDescribe = '名片详情'; //页面中文描述
            params.higherLevelCode = this.userCode; //分享到IM才有
            radar.getOfCurrentRadar('clerk',params, startTimestamp);
        }
    }

    loadProductEvent = () => {
        if (this.data) {
            if (this.isRefreshing){
                return;
            }
            this.isRefreshing = true;
            this.pageIndex = 1;
            //不是老板
            var params = {};
            params.storeCode = this.data.merchantCode;
            params.pageIndex = this.pageIndex;
            params.pageLimit = this.pageLimit;
            params.sortType = 'customize';
            params.sortOrder = 'asc';
            if (this.state.categoryCode !== null) {
                params.categoryCode = this.state.categoryCode;
            }
            if (Platform.OS === "ios" && api.d.event_hidden == 1) {
                params.excludedProductTypeCodes = JSON.stringify(['virtual',"universalRebate"]);
                params.hidden = 1;
            }
            api.internalRewardEventPage(params, this.internalRewardEventPageSuccess, this.internalRewardEventPageError);
            this.setState({status:'loading'});
        }
    }
    loadMoreProductEvent = () => {
        if (this.data) {
            if(!this.more){
                return;
            }
            if (this.isLoadMore){
                return;
            }
            this.pageIndex = this.pageIndex + 1;
            this.isLoadMore = true;

            var params = {};
            params.storeCode = this.data.merchantCode;
            params.pageIndex = this.pageIndex;
            params.pageLimit = this.pageLimit;
            params.sortType = 'customize';
            params.sortOrder = 'asc';
            if (this.state.categoryCode !== null) {
                params.categoryCode = this.state.categoryCode;
            }
            if (Platform.OS === "ios" && api.d.event_hidden == 1) {
                params.excludedProductTypeCodes = JSON.stringify(['virtual',"universalRebate"]);
                params.hidden = 1;
            }
            api.internalRewardEventPage(params, this.internalRewardEventPageSuccess, this.internalRewardEventPageError);
            this.setState({status:'loading'});
        }
    }

    internalRewardEventPageSuccess =(status, resultCode, message, data)=>{
        if (data) {
            var list = this.state.productList;
            if (data && data.list) {
                if(data.index <= 1){
                    list = data.list;
                } else if(data.list.length){
                    list = list.concat(data.list);
                }
            }

            this.pageIndex = data.index;
            this.pageLimit = data.limit;
            this.more = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({productList:list, status:'content'});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
        }
    }
    internalRewardEventPageError =(status, resultCode, message, data)=>{
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    }

    //分类列表
    loadEventTypeList = () => {
        if (this.data) {
            var params = {};
            params.storeCode = this.data.merchantCode;
            params.countEvent = 0;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.productStatuses = JSON.stringify([1]);
            params.typeCodes = JSON.stringify(['inreward']);
            api.eventType_eventTypeListget(params, this.loadEventTypeListSuccess, this.loadEventTypeListError);
        }
    }

    loadEventTypeListSuccess = (status, resultCode, message, data) => {
        if (data && data.typeList) {
            var categoryCode = null;
            if (data.typeList.length > 0) {
                if (this.state.categoryCode !== null) {
                    for (var i = 0; i < data.typeList.length; i++) {
                        if (this.state.categoryCode == data.typeList[i].code) {
                            categoryCode = data.typeList[i].code;
                            break;
                        }
                    }
                }
            }
            this.setState({typeList:data.typeList, categoryCode:categoryCode});
        }
    }

    loadEventTypeListError = (status, resultCode, message, data) => {
    }

    changeEventType =(code)=>{
        this.setState({categoryCode:code}, ()=>{
            try {
                var index = 0;
            for (var i = 0; i < this.state.typeList.length; i++) {
                if (code == this.state.typeList[i].code) {
                    index = i + 1;
                    break;
                }
            }
            if (this.categoryScrollView) {
                var params = {};
                params.animated = true;
                params.index = index;
                params.viewPosition = 0;
                this.categoryScrollView.scrollToIndex(params);
            }
            this.loadProductEvent();
            } catch (e) {}
        });
    }

    openAllTypes = () => {
        if (this.data) {
            var params = {};
            params.storeCode = this.data.merchantCode;
            params.countEvent = 0;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.productStatuses = JSON.stringify([1]);
            params.typeCodes = JSON.stringify(['inreward']);
            this.openView('MerchantCardCategorySelectPage', {merchantCode:this.data.merchantCode, onPressItemFunc:this.changeEventType, eventTypeParams:params})
        }
    }

    //上拉刷新
    _onRefresh(){
        if(this.isLoadMore){
            return;
        }
        if(this.data && this.data.merchantCode !="temporary" && this.data.status != 2){
            this.loadEventTypeList();
            this.loadProductEvent();
        }

    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        if(this.isLoadMore || !this.more || this.isRefreshing){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            if(this.data && this.data.merchantCode !="temporary" && this.data.status != 2){
                this.loadMoreProductEvent();
            }
        }
    }


    browRecordsSuccess =(status, resultCode, message, data)=>{
        if(data){
            this.setState({records:data});
        }
    }
    browRecordsError =(status, resultCode, message, data)=>{
    }

    clerkCheckInfoSuccess = (status, resultCode, message, data) =>{
        if(data !=null && data !=undefined){
            this.setState({follow:data,closeFollowTips:data});
            if(data == false){
                var params = {};
                let userId = api.d.user.id;
                let merchantCode = null;
                let id = this.clerkId;
                if(this.data){
                    merchantCode = this.data.merchantCode;
                    id = this.data.id;
                }
                params.userId = userId;
                params.clerkId = id;
                params.merchantCode = merchantCode;
                if (merchantCode && (merchantCode != "temporary") && (merchantCode != "undefined")) {
                    if (this.data && this.data.merchantStatus != 3){
                        api.clerk_situation_add_clerk(params, this.CollectionSuccess, this.CollectionError);
                    }
                }
            }
        }
    }
    clerkCheckInfoError = (status, resultCode, message, data) =>{

    }
    recordSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({aa:data});
        }
    }

    recordError = (status, resultCode, message, data) => {
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({merchantData:data});
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    refresh =(e)=>{
        if (this.data) {
            api.clerk_info(this.data.id,this.clerkSuccess,this.promoterError);
        }
    }

    parentInfoSuccess =(status, resultCode, message, data)=>{
        if(data){
            this.setState({parentClerk:data});
        }
    }

    parentInfoError =(status, resultCode, message, data)=>{

    }
    getParentClerk = ()=>{
        if(this.data && this.data.parentUserId && this.data.merchantCode){
            api.merchantClerkGetClerkInfo(this.data.parentUserId,this.data.merchantCode,this.parentInfoSuccess,this.parentInfoError);
        }
    }

    clerkSuccess = (status, resultCode, message, data) => {
        if(data){
            this.data = data;
            this.setState({data:data,name:this.data ? this.data.name:"",
                company:this.data ? this.data.merchantName:"",
                role:this.data ? this.data.position:"",
                phone:this.data ? this.data.phone:"",
                email:this.data ? this.data.email:"--",
                addr:this.data ? this.data.merchantAddr:"",
                headimg:this.data ? this.data.headimg:"",
                wx:this.data ? this.data.wx:"--",
                qq:this.data ? this.data.qq:"--",});

            api.clerk_check_follow(data.id,this.clerkCheckInfoSuccess,this.clerkCheckInfoError);
            if (this.data.merchantCode && (this.data.merchantCode != "temporary") && (this.data.merchantCode != "undefined")) {
                api.clerk_browsingel_add(this.data.merchantCode, this.data.id, this.recordSuccess, this.recordError);
            }
            api.merchantInfo(this.data.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
            this.loadProductEvent();
            this.getParentClerk();
        }

    };

    promoterError = (status, resultCode, message, data) => {
        //console.warn(data)
        //Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    submit = () => {

    };

    shareClerk =()=>{
        this.setState({shareShow:false});
    }

    share = () => {

    };

    QrCodeClerk =(data)=>{
        // util.AlertDialog("提示","是否要删除该名片",this.comfirmDel);
        if(this.data && this.data.merchantStatus == 3){
            this.setState({closePastDueTips:false})
        }else{
            this.openView("MerchantClerkQrcode",{data:this.data,showPhone:this.state.showPhone});
        }

    }



    copy =(string)=>{
        if(string){
            Clipboard.setString(string);
            Toast.show('已复制', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    shareClerkView = () =>{

        captureRef(this.clerkView,{
            format: "png",
            quality: 0.8,
            result: "tmpfile",
            width:200,
            height:160,
            snapshotContentContainer: false,
        }).then(
            (uri) => {
                if(Platform.OS === 'ios'){
                    this.clerkImgUrl = 'file:///' + uri;
                }else{
                    this.clerkImgUrl = uri;
                }
                this.setState({shareShow:true, status:"content"});

            }
        ).catch(
            (error) => {
                this.setState({shareShow:true, status:"content"});
            }
        );
    }

    editSave =(key, data)=>{
        var s ={};
        s[key] = data;
        this.setState(s);
    };

    callPhone = (phone) =>{
        if(phone){
            Linking.canOpenURL("tel:"+phone).then(supported => {
                if (supported) {
                    return Linking.openURL("tel:"+phone);
                }
            }).catch((err) => {
            });
        }
    }

    btnCollection =()=>{
        if (this.data) {
            let userId = api.d.user.id;
            let merchantCode = this.data.merchantCode;
            let clerkId = this.data.id;
            if (this.state.follow == true){
                if (this.allowUnfollow){
                    var clerIdsArr = [clerkId];
                    var QrDataStr = JSON.stringify(clerIdsArr);
                    var params = {};
                    params.clerkIds = QrDataStr;
                    api.clerk_situation_delete_ids(params,this.CancelSuccess,this.CollectionError);
                }
            }else {
                if (this.data && this.data.merchantStatus == 3){
                    Toast.show("收藏失败，该名片所属企业已失效", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return;
                } else {
                    var params = {};
                    params.userId = userId;
                    params.clerkId = clerkId;
                    params.merchantCode = merchantCode;
                    if (merchantCode && (merchantCode != "temporary") && (merchantCode != "undefined")) {
                        api.clerk_situation_add_clerk(params, this.CollectionSuccess, this.CollectionError);
                    }
                    if(!this.state.isContact){
                        this.addContact();
                    }
                }
            }
        }
    }

    CollectionSuccess=(status, resultCode, message, data)=>{
        Toast.show("收藏成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({follow:true});
        DeviceEventEmitter.emit('cardCollectionSuccess',null);

    }
    CollectionError = (status, resultCode, message, data) => {
        if (this.state.follow==true){
            Toast.show("取消失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else {
            Toast.show("收藏失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    CancelSuccess=(status, resultCode, message, data)=>{
        Toast.show("取消成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({follow:false});
        DeviceEventEmitter.emit('cardCollectionSuccess',null);
    }

    selectChange = (data) =>{
        this.setState({status:"loading"});
        if(data && data.id && data.userId && this.data && this.data.userId){
            var merchantCode = "temporary"
            if(data.merchantCode != null && data.merchantCode != undefined){
                merchantCode = data.merchantCode;
            }
            api.clerk_user_exchange(merchantCode,data.id,this.data.userId,api.d.user.id,this.exChangeSuccess,this.exChangeError);
        }
    }

    exChangeSuccess =(status, resultCode, message, data)=>{
        Toast.show("名片交换成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({changeCard:false,status:"content"});
        this.addContact();
    }

    exChangeError =(status, resultCode, message, data)=>{
        if(resultCode == "biz.clerkusermerchantrel.exchangeClerk.repeat"){
            Toast.show("TA已收藏你的名片，名片交换成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            this.setState({changeCard:false,status:"content"});
            //this.addContact();
        }else{
            Toast.show("名片交换失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
        this.setState({status:"content"});
    }

    //删除名片begin
    delSuccess = (status, resultCode, message, data) => {
        // if (this.data && this.data.userId && this.data.userId != null && api.d.mainGroupId && api.d.mainGroupId != ''){
        //     let ids = JSON.stringify([this.data.userId]);
        //     let groupId = api.d.mainGroupId;
        //     api.ImGroupRemovemembers(groupId,ids, this.ImGroupRemovemembersSuccess);
        // }
        this.setState({status:"content",showEdit:false});
        this.exitView();
        Toast.show("删除成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        DeviceEventEmitter.emit("EnterPriseClerkDelete");

    }

    ImGroupRemovemembersSuccess = (status, resultCode, message, data) => {
        Toast.show("已从企业群中移除该成员", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    delError = (status, resultCode, message, data) => {
        this.setState({status:"content",showEdit:false});
        Toast.show("删除失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }
    comfirmDel =()=>{
        if(this.data){
            this.setState({status:"loading"});
            api.clerk_apply_merchant_del(this.data.id,this.data.merchantCode,this.delSuccess,this.delError);
        }
    }
    deleteClerk =()=>{
        util.AlertDialog("提示","是否要删除该名片",this.comfirmDel);

    }

    btnDeposit =()=>{
        if (!this.data) {
            return;
        }
        //displayName
        var email = this.state.email ? this.state.email : '--';
        var phone =  this.data.phone ? this.state.phone : '--';
        var company = this.state.company ? this.state.company : '--';
        var newPerson = {
            displayName: this.data.name,
            company:company,
            familyName: Platform.OS == "ios" ? this.data.name : '--',
            phoneNumbers: [{
                label: "mobile",
                number: phone,
            }],
            emailAddresses: [{
                label: "work",
                email: email,
            }],
        }
        if(Platform.OS == "android"){
            //判断是否获取了权限
            PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
                {
                    'title': 'Contacts',
                    'message': '保存通讯录需要权限该权限.'
                }
            ).then(() => {
                this.checkReadContactPermission(
                    ()=>{
                        Contacts.openContactForm(newPerson, (err, contact) => {
                            if (err) throw err;
                            // contact has been saved
                            //this.getAllContact();
                        })
                    }
                )
            })
        }else if(Platform.OS == "ios"){
            Contacts.openContactForm(newPerson, (err) => {
                // if (err) throw err;
                if (err == 'denied') {
                    Toast.show("您已拒绝打开通讯录权限，请在设置权限中打开", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return;
                }
                this.getAllContact();
            })
        }
    }

    //判断是否已经保存了通讯录
    haveContact =()=>{
        try{
            //查看是否已经有了
            var notPhone = true;
            var noPerson = true;
            for(var i = 0;i<this.state.allContact.length;i++){
                var f = this.state.allContact[i].familyName ? this.state.allContact[i].familyName:"";
                var m = this.state.allContact[i].middleName ? this.state.allContact[i].middleName:"";
                var g = this.state.allContact[i].givenName ? this.state.allContact[i].givenName:"";
                var name = f+m+g;
                if(name == this.data.name || name.indexOf(this.data.name)>=0){
                    noPerson = false;
                    var p = this.state.allContact[i].phoneNumbers;
                    for(var k = 0;k<p.length;k++){
                        if(p[k].number.replace(/ /g,'') == this.state.phone){
                            notPhone = false;
                            break;
                        }
                    }
                }
            }
            var no = noPerson;
            var not = notPhone;
            var isContact = !no && !not;
            this.setState({isContact:isContact});
        }catch (e) {

        }
    }

    addContact =()=>{
        if (!this.data) {
            return;
        }
        try{
            //displayName
            var email = this.state.email ? this.state.email : '--';
            var phone =  this.data.phone ? this.state.phone : '--';
            var company = this.state.company ? this.state.company : '--';
            var newPerson = {
                familyName: this.data.name,
                givenName: "",
                middleName:"",
                company:company,
                phoneNumbers: [{
                    label: "mobile",
                    number: phone,
                }],
                emailAddresses: [{
                    label: "work",
                    email: email,
                }],
            }

            //查看是否已经有了
            var notPhone = true;
            var noPerson = true;
            for(var i = 0;i<this.state.allContact.length;i++){
                var f = this.state.allContact[i].familyName ? this.state.allContact[i].familyName:"";
                var m = this.state.allContact[i].middleName ? this.state.allContact[i].middleName:"";
                var g = this.state.allContact[i].givenName ? this.state.allContact[i].givenName:"";
                var name = f+m+g;
                if(name == this.data.name){
                    noPerson = false;
                    var p = this.state.allContact[i].phoneNumbers;
                    for(var k = 0;k<p.length;k++){
                        if(p[k].number.replace(/ /g,'') == phone){
                            notPhone = false;
                            break;
                        }
                    }
                    newPerson = this.state.allContact[i];
                }
            }
            //判断是更新还是新增
            if(noPerson){
                //添加联系方式
                if(Platform.OS == "android"){
                    //判断是否获取了权限
                    PermissionsAndroid.request(
                        PermissionsAndroid.PERMISSIONS.WRITE_CONTACTS,
                        {
                            'title': 'Contacts',
                            'message': '保存通讯录需要权限该权限.'
                        }
                    ).then(() => {
                        this.checkReadContactPermission(
                            ()=>{
                                Contacts.addContact(newPerson, (err, contact) => {
                                    if (err){
                                        throw err;
                                    }
                                    // contact has been saved
                                    Toast.show("通讯录已保存！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                                    this.getAllContact();
                                })
                            }
                        )
                    })
                }else if(Platform.OS == "ios"){
                    Contacts.addContact(newPerson, (err) => {
                        if (err == 'denied') {
                            Toast.show("您已拒绝打开通讯录权限，请在设置权限中打开", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                            return;
                        }
                        Toast.show("通讯录已保存！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                        this.getAllContact();
                    })
                }
            }else{
                //更新联系方式
                if(notPhone){
                    let someRecord = newPerson;
                    someRecord.phoneNumbers.push({
                        "label": "mobile",
                        "number": phone,
                    })
                    if(Platform.OS == "android"){
                        //判断是否获取了权限
                        PermissionsAndroid.request(
                            PermissionsAndroid.PERMISSIONS.WRITE_CONTACTS,
                            {
                                'title': 'Contacts',
                                'message': '保存通讯录需要权限该权限.'
                            }
                        ).then(() => {
                            this.checkReadContactPermission(
                                ()=>{
                                    Contacts.updateContact(someRecord, (err) => {
                                        if (err) throw err;
                                        // record updated
                                        Toast.show("通讯录已保存！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                                        this.getAllContact();
                                    })
                                }
                            );

                        })
                    }else if(Platform.OS == "ios"){
                        Contacts.updateContact(someRecord, (err) => {
                            if (err == 'denied') {
                                Toast.show("您已拒绝打开通讯录权限，请在设置权限中打开", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                                return;
                            }
                            Toast.show("通讯录已保存！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                            this.getAllContact();
                        })
                    }
                }
            }
        }catch (e) {

        }

    }


    getAllContact =()=>{

        if(Platform.OS == "android"){
            //判断是否获取了权限
            PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
                {
                    'title': 'Contacts',
                    'message': '保存通讯录需要权限该权限.'
                }
            ).then(() => {
                this.checkReadContactPermission(()=>{
                    Contacts.getAll(
                        (err, contacts) => {
                        if (err){
                            throw err;
                        }else{
                            // contact has been saved
                            if(contacts){
                                this.setState({allContact:contacts});
                                this.haveContact();
                            }
                        }
                    })
                });

            })
        }else if(Platform.OS == "ios"){
            Contacts.getAll((err, contacts) => {
                if (err) throw err;
                if(contacts){
                    this.setState({allContact:contacts});
                    this.haveContact();
                }
            })
        }
    }


    checkReadContactPermission = async (callback) => {
        let result = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_CONTACTS);
        if(result){
            this.setState({
                hasPermission:true,
            });
            if(callback){
                callback();
            }
        }else{
            this.setState({
                hasPermission:false,
            });
            if(Platform.OS === 'android'){
                RequestPermissionAndroid.checkContactsPermissions();
            }
        }
    }

    shareCard =()=>{
        if(!this.data || this.data.status == 2){
            Toast.show("名片审核中，暂不能分享", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        this.shareClerkView();
    }

    shareProduct = (data) =>{
        this.setState({shareProductShow:!this.state.shareProductShow, shareProductData:data});
    }

    openMerchant = () => {
        if (this.data && this.data.merchantCode && this.data.merchantCode != "temporary") {
            this.openView("GuideRealEstate", {code: this.data.merchantCode, defSelectPageName: 'news', fromClerkStyle:true});
            //util.touchRouterWechat(this.data.merchantCode,'home', {code: this.data.merchantCode, defSelectPageName: 'news', fromClerkStyle:true});

        }
    }

    updateClerkRole = () => {
        if (this.data) {
            var role = this.data.role == 0 ? 1 : 0;

            var params = {};
            params.merchantCode = this.data.merchantCode;
            params.hisUserId = this.data.userId;
            params.clerkId = this.data.id;
            params.role = role;
            api.updateClerkRole(params, this.updateClerkRoleSuccess, this.updateClerkRoleError);
            this.setState({status:'loading'});
        }
    }

    updateClerkRoleSuccess = (status, resultCode, message, data) => {
        this.data.role = this.data.role == 0 ? 1 : 0;
        var str = this.data.role == 1 ? "晋升" : "撤销";
        Toast.show(str+'成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit("updateClerkRole");
        this.setState({status:'content'});
    }

    updateClerkRoleError = (status, resultCode, message, data) => {
        var str = this.data.role == 0 ? "晋升" : "撤销";
        var errorMsg = '';
        if (resultCode == 'updateClerkRole.parent_error.error') {
            errorMsg = message;
        }
        Toast.show(str+'失败，'+errorMsg, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    }

    _keyExtractor=(item, index)=>{
        return "index"+item.id;
    }

    flatListItem=(data)=>{
        var item = data.item;
        var isMine = false;
        if (this.state.data && api.d.user && this.state.data.userId == api.d.user.id) {
            isMine = true;
        }
        var parentUserId = null;
        var isParent = false;
        if(this.state.data && this.state.data.parentUserId){
            parentUserId = this.state.data.parentUserId;
            if(api.d.user && api.d.user.id == this.state.data.parentUserId){
                isParent = true;
            }
        }

        var isMerchant = false;
        if(api.d.user && api.d.user.merchantCode && this.state.data && this.state.data.merchantCode && this.state.data.merchantCode == api.d.user.merchantCode){
            isMerchant = true;
        }
        var clerk_node = '';
        if(this.state.data && this.state.data.userCode){
            clerk_node = this.state.data.userCode;
        }
        if(item){
            return(
                <MerchantClerkProductItem isMerchant={isMerchant} clerk_node={clerk_node} parentUserId={parentUserId} isParent={isParent} isMineClerk={isMine} data={item} onPressShare={this.shareProduct} role={this.data.role}/>
            )
        }
    }

    renderContentView = () => {
        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMoreProductEvent} label={str}/></View> : null;

        return (
            <FlatList style={{backgroundColor:'#f6f7f8'}}
                      renderItem={this.flatListItem}
                      data={this.state.productList}
                      keyExtractor={this._keyExtractor}
                      ListHeaderComponent ={this.renderHeadView}
                      ListFooterComponent={
                          <View>
                              {
                                  more
                              }
                              <View style={{height:this.state.productList.length > 0 ? Display.w1(20) : 0}}/>
                          </View>
                      }
                      numColumns={2}
                      refreshControl={
                          <RefreshControl
                              refreshing={this.isRefreshing}
                              onRefresh={this._onRefresh.bind(this)}
                          />
                      }
                      onScroll={this._onScroll.bind(this)}
            />
        )
    };

    flatListCategoryItem = (data) =>{
        var item = data.item;
        if (item.code == null) {
            var bAllSelect = this.state.categoryCode === null;
            return (
                <TouchableOpacity style={[styles.centerView, {height:Display.w1(28), maxWidth: Display.w1(150), minWidth: Display.w1(72), marginRight:Display.w1(12), paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:14,
                    backgroundColor:bAllSelect ? global_mainColor.mainColor : "#ffffff",
                }]} onPress={press.onPress(this.changeEventType, null)}>
                    <TextView style={{fontSize:12, color: bAllSelect ? "#ffffff" : "#202020"}} numberOfLines={1}>全部商品</TextView>
                </TouchableOpacity>
            );
        }else {
            let bSelect = this.state.categoryCode == item.code;
            return (
                <TouchableOpacity style={[styles.centerView, {height:Display.w1(28), maxWidth: Display.w1(150), minWidth: Display.w1(72), paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:14,
                    marginRight:Display.w1(12), backgroundColor:bSelect ? global_mainColor.mainColor : "#ffffff",
                }]} onPress={press.onPress(this.changeEventType, item.code)}>
                    <TextView style={{fontSize:12, color: bSelect ? "#ffffff" : "#202020"}} numberOfLines={1}>{item.name}</TextView>
                </TouchableOpacity>
            );
        }
    }

    renderTypeScrollView = () => {
        var arr = [];
        arr.push({name:'全部商品', code:null});

        for (var i = 0; i < this.state.typeList.length; i++) {
            let item = this.state.typeList[i];
            arr.push(item)
        }

        return (
            <FlatList horizontal={true} showsHorizontalScrollIndicator={false} style={{marginRight:Display.w1(36)}}
                      renderItem={this.flatListCategoryItem}
                      keyExtractor={ (item, index)=>{
                          return "index"+index + 'code' + item.code;
                      } }
                      data={arr}
                      ref={(ref)=>{
                          if (!this.categoryScrollView) {
                              this.categoryScrollView = ref
                          }
                      }}
            />
        );
    }

    renderHeadView  = () => {
        let mName = "我的名字";
        if(this.state.name && this.state.name != ""){
            mName = this.state.name;
        }
        var role = "职位";
        if(this.state.role && this.state.role != ""){
            role = this.state.role;
        }

        var phone = "电话";
        if(this.state.phone && this.state.phone != ""){
            phone = this.state.phone;
        }

        var company = "";
        if(this.state.company && this.state.company != ""){
            company = this.state.company;
        }

        var addr = "";
        if(this.state.addr && this.state.addr != ""){
            addr = this.state.addr;
        }

        if(this.data && this.data.merchantAddr){
            addr = this.data.merchantAddr;
        }

        var merchantIntro = '';
        if (this.state.merchantData && this.state.merchantData.intro) {
            merchantIntro = this.state.merchantData.intro;
        }

        var merchantBg = require("../img/sharePageBg.jpg");
        if(this.data && this.data.merchantBgUrls && this.data.merchantBgUrls.length>0){
            merchantBg = api.toSource(util.resizeImg(this.data.merchantBgUrls[0], 300, 300));
        }else{
            if(this.state.merchantData && this.state.merchantData.bgUrls && this.state.merchantData.bgUrls.length>0){
                merchantBg = api.toSource(util.resizeImg(this.state.merchantData.bgUrls[0], 300, 300));
            }
        }

        var img = null;
        if(this.state.headimg && this.state.headimg != ""){
            img = api.toSource(this.state.headimg);
        }

        var wx = "--";
        if(this.state.wx){
            wx = this.state.wx;
        }

        var qq = "--";
        if(this.state.qq){
            qq = this.state.qq;
        }

        var email = "--";
        if(this.state.email){
            email = this.state.email;
        }

        var isMine = false;
        if(this.data && (api.d.user.id == this.data.userId)){
            isMine = true;
        }

        var hot = 0;
        if(this.data && this.data.hot){
            hot = this.data.hot;
        }
        var shares = 0;
        if(this.data && this.data.shares){
            shares = this.data.shares;
        }
        var headImgs = [];
        for(var i = 0;i < this.state.records.length;i++){
            if(this.state.records[i] && this.state.records[i].headimg){
                headImgs.push(
                    <View key={"head"+i} style={{marginRight:Display.w1(4)}}>
                        <Image source={api.toSource(this.state.records[i].headimg)} style={{width:Display.w1(32),height:Display.w1(32),borderRadius:3}}></Image>
                    </View>
                )
            }
            if(i >= 8){
                headImgs.push(
                    <View key={"head_more"} style={[styles.line]}>
                        <Dot backgroundColor={'#dedede'} width={Display.w1(4)} margin={Display.w1(4)}/>
                        <Dot backgroundColor={'#dedede'} width={Display.w1(4)} margin={Display.w1(4)}/>
                        <Dot backgroundColor={'#dedede'} width={Display.w1(4)} margin={Display.w1(4)}/>
                    </View>
                )
                break;
            }

        }

        var collection = '';
        if (this.state.follow){
            if (this.allowUnfollow){
                collection = '取消收藏';
            } else {
                collection = '已收藏';
            }
        }else {
            collection = '点击收藏';
        }

        var roleString = '';
        var updataRoleStr = "";
        var roleColor = "#ff3333";
        if (this.data) {
            if (this.data.role == 0) {
                roleString = "共享合伙人";
                updataRoleStr = "晋升事业合伙人";
                roleColor = "#ff3333";
            }else if (this.data.role == 1) {
                roleString = "事业合伙人";
                updataRoleStr = "撤销事业合伙人";
                roleColor = "#a0a0a0";
            }
        }

        return (
            <View style={{backgroundColor:'#fff'}}>
                <View style={[styles.centerView,{width:Display.w1(375),height:Display.w1(306),backgroundColor:"#ffffff"}]} ref={(ref) => { this.clerkView = ref; }}>
                    <View style={{
                        paddingBottom:Display.w1(16),
                        width:Display.w1(345),
                        borderRadius:6,
                        backgroundColor:'#fff',
                        shadowColor: "rgba(0, 0, 0, 0.05)",
                        shadowOffset: {
                            width: 0,
                            height: 2
                        },
                        shadowRadius: 3,
                        shadowOpacity: 1,
                        elevation:3,}}>
                        <TouchableOpacity onPress={this.openMerchant} style={{overflow: 'hidden'}}>
                            <Image style={{borderTopLeftRadius:6,borderTopRightRadius:6,width:Display.w1(345),height:Display.w1(200)}} source={merchantBg}></Image>
                            <View style={[styles.absolute,styles.centerView,{right:Display.w1(13),top:Display.w1(13)}]}>
                                <ImageBackground style={[styles.center, {width:Display.w1(77),height:Display.w1(29)}]} source={require('../img/icon/cooperativeBg.png')}>
                                    <TextView style={{fontSize:11,color:"#ffffff", marginLeft:Display.w1(26)}}>进入企业</TextView>
                                </ImageBackground>
                            </View>
                            {/*未认证图标*/}
                            {
                                this.state.data && this.state.data.merchantCertified == 0 ?
                                    <View style={[styles.absolute, {right:Display.w1(16), top:Display.w1(80)}]}>
                                        <Image style={{width:Display.w1(56), height:Display.w1(56)}} source={require('../img/merchant/merchantNotPass.png')}/>
                                    </View>
                                    :null
                            }
                        </TouchableOpacity>
                        <View style={[styles.line, styles.middle, {marginLeft:Display.w1(15), marginTop:Display.w1(18)}]}>
                            {
                                img ?
                                    <Image style={{borderRadius:4, width:Display.w1(56), height:Display.w1(56)}} source={img}/>
                                    :
                                    null
                            }
                            <View style={{marginLeft:Display.w1(15), width:Display.w1(208)}}>
                                <View style={[styles.line, styles.bottom, {width:Display.w1(190)}]}>
                                    <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{fontSize:16, color:'#37424d', maxWidth:Display.w1(100)}}>{mName}</TextView>
                                    <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{fontSize:12, color:'#a0a0a0', marginLeft:Display.w1(15), maxWidth:Display.w1(90)}}>{role}</TextView>
                                </View>
                                <TextView ellipsizeMode={"tail"} numberOfLines={2} style={{fontSize:12, color:'#37424d', marginTop:Display.w1(8), width:Display.w1(170)}}>{company}</TextView>
                            </View>
                            {
                                !this.state.showPhone ? <View style={{width:1, height:Display.w1(50), backgroundColor:'#eee'}}/> : null
                            }
                            {
                                !this.state.showPhone ?
                                    <TouchableOpacity style={{marginLeft:Display.w1(20)}} onPress={press.onPress(this.callPhone, phone)}>
                                        <Image source={require("../img/clerk/phone.png")} style={{width:Display.w1(18),height:Display.w1(18)}}></Image>
                                    </TouchableOpacity> : null
                            }
                        </View>
                    </View>
                </View>
                <TouchableOpacity onPress={()=>{this.setState({isShowAll:!this.state.isShowAll})}} style={[styles.line,styles.middle,styles.center, {marginTop:Display.w1(15)}]}>
                    {
                        this.state.isShowAll ?
                            <View style={[styles.line,styles.middle]}>
                                <TextView style={{fontSize:14,color:"#cdcdcd"}}>收起全部名片信息</TextView>
                                <View style={{width:Display.w1(10)}}></View>
                                <ArrowUp stroke={'#cdcdcd'}/>
                            </View>:
                            <View style={[styles.line,styles.middle]}>
                                <TextView style={{fontSize:14,color:"#cdcdcd"}}>查看全部名片信息</TextView>
                                <View style={{width:Display.w1(10)}}></View>
                                <ArrowDown stroke={'#cdcdcd'}/>
                            </View>
                    }
                </TouchableOpacity>
                {
                    this.state.isShowAll ?
                        <View style={{marginTop:Display.w1(16), marginLeft:Display.w1(15), width:Display.w1(345), borderRadius:6, borderWidth: 1, borderColor: "#f4f4f4"}}>
                            <View style={[styles.line, {margin:Display.w1(15)}]}>
                                <TextView style={{fontSize:12, color:'#a0a0a0', width:Display.w1(25)}}>公司</TextView>
                                <TextView style={{fontSize:12, color:'#37424d', marginLeft:Display.w1(20), width:Display.w1(215)}} ellipsizeMode={"tail"} numberOfLines={1}>{company}</TextView>
                                <TouchableOpacity style={[styles.centerView, {width:Display.w1(34), height:Display.w1(20), borderRadius:2, borderWidth:1, borderColor:"#a0a0a0", marginLeft:Display.w1(12)}]}
                                                  onPress={press.onPress(this.copy, company)}
                                >
                                    <TextView style={{fontSize:12, color:"#a0a0a0"}}>复制</TextView>
                                </TouchableOpacity>
                            </View>
                            <View style={{width:Display.w1(304), marginLeft:Display.w1(15), height:1, backgroundColor:'#f4f4f4'}}/>
                            {
                                !this.state.showPhone ?
                                    <View style={[styles.line, {margin:Display.w1(15)}]}>
                                        <TextView style={{fontSize:12, color:'#a0a0a0', width:Display.w1(25)}}>电话</TextView>
                                        <TextView style={{fontSize:12, color:'#37424d', marginLeft:Display.w1(20), width:Display.w1(215)}} ellipsizeMode={"tail"} numberOfLines={1}>{phone}</TextView>
                                        <TouchableOpacity style={[styles.centerView, {width:Display.w1(34), height:Display.w1(20), borderRadius:2, borderWidth:1, borderColor:"#a0a0a0", marginLeft:Display.w1(12)}]}
                                                          onPress={press.onLogin(this.btnDeposit)}
                                        >
                                            <TextView style={{fontSize:12, color:"#a0a0a0"}}>保存</TextView>
                                        </TouchableOpacity>
                                    </View> : null
                            }
                            {
                                this.manager && this.data && (this.data.role == 0 || this.data.role == 1)?
                                    <View>
                                        <View style={{width:Display.w1(304), marginLeft:Display.w1(15), height:1, backgroundColor:'#f4f4f4'}}/>
                                        <View style={[styles.line, styles.middle, {margin:Display.w1(15), width:Display.w1(304)}]}>
                                            <TextView style={{fontSize:12, color:'#a0a0a0', width:Display.w1(25)}}>岗位</TextView>
                                            <TextView style={{fontSize:12, color:'#37424d', marginLeft:Display.w1(20)}}>{roleString}</TextView>
                                            <View style={styles.flex}/>
                                            <TouchableOpacity style={[styles.centerView, {paddingLeft:6, paddingRight:6, paddingTop:3, paddingBottom:3, borderRadius:2, borderWidth:1, borderColor:roleColor, marginLeft:Display.w1(12)}]}
                                                              onPress={press.onPress(this.updateClerkRole)}
                                            >
                                                <TextView style={{fontSize:12, color:roleColor}}>{updataRoleStr}</TextView>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                    :
                                    null
                            }
                            {
                                this.state.parentClerk ?
                                    <View>
                                        <View style={{width:Display.w1(304), marginLeft:Display.w1(15), height:1, backgroundColor:'#f4f4f4'}}/>
                                        <View style={[styles.line, {margin:Display.w1(15)}]}>
                                            <TextView style={{fontSize:12, color:'#a0a0a0', width:Display.w1(25)}}>上级</TextView>
                                            <TextView style={{fontSize:12, color:'#37424d', marginLeft:Display.w1(20), width:Display.w1(215)}} ellipsizeMode={"tail"} numberOfLines={1}>{this.state.parentClerk.name ? this.state.parentClerk.name:''}</TextView>
                                            <TouchableOpacity style={[styles.centerView, {width:Display.w1(34), height:Display.w1(20), borderRadius:2, borderWidth:1, borderColor:"#a0a0a0", marginLeft:Display.w1(12)}]}
                                                              onPress={()=>{
                                                                  this.openView("MerchantCardHolderDetails",{data:this.state.parentClerk});
                                                              }}
                                            >
                                                <TextView style={{fontSize:12, color:"#a0a0a0"}}>查看</TextView>
                                            </TouchableOpacity>
                                        </View>
                                    </View>:null
                            }

                            <View style={{width:Display.w1(304), marginLeft:Display.w1(15), height:1, backgroundColor:'#f4f4f4'}}/>
                            <View style={[styles.line, {margin:Display.w1(15)}]}>
                                <TextView style={{fontSize:12, color:'#a0a0a0', width:Display.w1(25)}}>地址</TextView>
                                <TextView style={{fontSize:12, color:'#37424d', marginLeft:Display.w1(20), width:Display.w1(215)}} ellipsizeMode={"tail"} numberOfLines={1}>{addr}</TextView>
                                <TouchableOpacity style={[styles.centerView, {width:Display.w1(34), height:Display.w1(20), borderRadius:2, borderWidth:1, borderColor:"#a0a0a0", marginLeft:Display.w1(12)}]}
                                                  onPress={press.onPress( ()=>{ this.openView('LocationFullScreen',{location:{lng:this.state.merchantData.lng, lat:this.state.merchantData.lat, addr:this.state.merchantData.addr, name:this.state.merchantData.name}}); } )}
                                >
                                    <TextView style={{fontSize:12, color:"#a0a0a0"}}>导航</TextView>
                                </TouchableOpacity>
                            </View>
                            {
                                !this.state.showPhone ? <View style={{width:Display.w1(304), marginLeft:Display.w1(15), height:1, backgroundColor:'#f4f4f4'}}/> : null
                            }
                            {
                                !this.state.showPhone ?
                                    <View style={[styles.line, {margin:Display.w1(15)}]}>
                                        <TextView style={{fontSize:12, color:'#a0a0a0', width:Display.w1(25)}}>微信</TextView>
                                        <TextView style={{fontSize:12, color:'#37424d', marginLeft:Display.w1(20), width:Display.w1(215)}} ellipsizeMode={"tail"} numberOfLines={1}>{wx}</TextView>
                                        <TouchableOpacity style={[styles.centerView, {width:Display.w1(34), height:Display.w1(20), borderRadius:2, borderWidth:1, borderColor:"#a0a0a0", marginLeft:Display.w1(12)}]}
                                                          onPress={press.onPress(this.copy, wx)}
                                        >
                                            <TextView style={{fontSize:12, color:"#a0a0a0"}}>复制</TextView>
                                        </TouchableOpacity>
                                    </View> : null
                            }
                            {/*<View style={{width:Display.w1(304), marginLeft:Display.w1(15), height:1, backgroundColor:'#f4f4f4'}}/>*/}
                            {/*<View style={[styles.line, {margin:Display.w1(15)}]}>*/}
                                {/*<TextView style={{fontSize:12, color:'#a0a0a0', width:Display.w1(25)}}>QQ</TextView>*/}
                                {/*<TextView style={{fontSize:12, color:'#37424d', marginLeft:Display.w1(20), width:Display.w1(215)}} ellipsizeMode={"tail"} numberOfLines={1}>{qq}</TextView>*/}
                                {/*<TouchableOpacity style={[styles.centerView, {width:Display.w1(34), height:Display.w1(20), borderRadius:2, borderWidth:1, borderColor:"#a0a0a0", marginLeft:Display.w1(12)}]}*/}
                                                  {/*onPress={press.onPress(this.copy, qq)}*/}
                                {/*>*/}
                                    {/*<TextView style={{fontSize:12, color:"#a0a0a0"}}>复制</TextView>*/}
                                {/*</TouchableOpacity>*/}
                            {/*</View>*/}
                            <View style={{width:Display.w1(304), marginLeft:Display.w1(15), height:1, backgroundColor:'#f4f4f4'}}/>
                            <View style={[styles.line, {margin:Display.w1(15)}]}>
                                <TextView style={{fontSize:12, color:'#a0a0a0', width:Display.w1(25)}}>简介</TextView>
                                <TextView style={{fontSize:12, color:'#37424d', marginLeft:Display.w1(20), width:Display.w1(260)}} ellipsizeMode={"tail"} numberOfLines={2}>{merchantIntro}</TextView>
                            </View>
                        </View>:null
                }
                <View style={[styles.line, {marginTop:Display.w1(20)}]}>
                    <View style={[styles.flex, styles.centerView]}>
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>浏览：{hot}</TextView>
                    </View>
                    <View style={[styles.flex, styles.centerView]}>
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>分享：{shares}</TextView>
                    </View>
                </View>
                <View style={[styles.line, styles.middle, {marginLeft:Display.w1(15), marginTop:Display.w1(10)}]}>
                    {
                        headImgs
                    }
                </View>
                <TextView style={{fontSize:10, color:'#a0a0a0', marginLeft:Display.w1(15), marginTop:Display.w1(5)}}>最近浏览</TextView>
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(10), marginLeft:Display.w1(15)}]}>
                    <TouchableOpacity style={[styles.centerView, {width:Display.w1(165), height:Display.w1(35),
                        borderWidth:1, borderRadius:18, borderColor:global_mainColor.mainColor, backgroundColor:'rgba(47, 149, 251, 0.15)'}]}
                                      onPress={this.btnCollection}
                    >
                        <TextView style={{fontSize:16, color:global_mainColor.mainColor}}>{collection}</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.centerView, {width:Display.w1(165), height:Display.w1(35), marginLeft:Display.w1(15), borderRadius:18, backgroundColor:this.data && this.data.merchantStatus == 3?"#a0a0a0":global_mainColor.mainColor}]}
                                      onPress={
                                          ()=>{
                                              if(this.data && this.data.merchantStatus == 3){
                                                  this.setState({closePastDueTips:false})
                                              }else{
                                                  this.shareCard();
                                              }
                                          }

                                      }
                    >
                        <TextView style={{fontSize:16, color:"#ffffff"}}>转发名片</TextView>
                    </TouchableOpacity>
                </View>
                <View style={{height:Display.w1(15)}}/>
                {
                    this.state.typeList.length > 0 && this.data && this.data.merchantCode !="temporary" ?
                        <View style={{backgroundColor:'#f6f7f8'}}>
                            <View style={{marginLeft:Display.w1(16), marginRight:Display.w1(16), marginTop:Display.w1(13)}}>
                                {this.renderTypeScrollView()}
                                <TouchableOpacity style={[styles.absolute, {right:0}]} activeOpacity={1}
                                                  onPress={press.onPress(this.openAllTypes)}
                                >
                                    <LinearGradient colors={["rgba(255, 255, 255, 0)", "rgba(246, 247, 248, 1)"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                                    style={[styles.bottom, styles.center, {height:Display.w1(28), width:Display.w1(56)}]}
                                    >
                                        <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('../img/icon/allType.png')}/>
                                    </LinearGradient>
                                </TouchableOpacity>
                            </View>
                        </View>
                        :null
                }
            </View>
        );
    }

    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.screenH = height;
    }

    renderView = () => {
        if(!this.data){
            return <View></View>;
        }

        if(this.data && this.data.merchantStatus !== '1'){
            var collection = '';
            if (this.state.follow){
                if (this.allowUnfollow){
                    collection = '取消收藏';
                } else {
                    collection = '已收藏';
                }
            }else {
                collection = '点击收藏';
            }

            return(
                <View style={[styles.container]}>
                    <TitleBar leftView={this.getBackView()} titleView={"智能名片"} rightView={this.state.follow && this.allowUnfollow ? this.getPressView(collection, ()=>{

                            let clerkId = this.data.id;
                            var clerIdsArr = [clerkId];
                            var QrDataStr = JSON.stringify(clerIdsArr);
                            var params = {};
                            params.clerkIds = QrDataStr;
                            api.clerk_situation_delete_ids(params,
                                (status, resultCode, message, data)=>{
                                    this.CancelSuccess(status, resultCode, message, data);
                                    this.exitView();
                                },
                                this.CollectionError
                            );

                    }):null}/>
                    <View style={[styles.centerView,{width:constant.WINDOW.width,height:constant.WINDOW.width}]}>
                        <TextView style={[styles.fontNomal16]}>该名片所属企业已失效，名片无法使用</TextView>
                    </View>
                </View>

            )
        }

        var name = "";
        if(this.data){
            if(this.data.merchantShortName && this.data.merchantShortName.length>0 && this.data.name){
                name = this.data.merchantShortName+" "+this.data.name;
            }else if(this.data.merchantName && this.data.merchantName.length>0 && this.data.name){
                name = this.data.merchantName+" "+this.data.name;
            }else if(this.data.company && this.data.company.length>0 && this.data.name){
                name = this.data.company+" "+this.data.name;
            }
        }

        if(this.state.content && this.state.content.length){
            name = this.state.content;
        }

        var content = "这是我的名片，请惠存！"
        if(this.data && this.data.name){
            content = this.data.name + "的名片，请惠存";
        }

        var title = this.state.shareProductData ? this.state.shareProductData.title :"商品名称";
        var infoContent = this.state.shareProductData ? this.state.shareProductData.description :"商品详情";
        var shareImg = '';
        if(this.state.shareProductData && this.state.shareProductData.fileJson){
            try{
                var file = JSON.parse(this.state.shareProductData.fileJson)
                shareImg = file.illustration[0];
            }catch (e) {
            }

        }
        let bottomArray = ['名片商城', '微信', '朋友圈', '链接' ]
        let exterArray = ['海报']
        if (this.state.productList && this.state.productList.length > 0) {
            bottomArray = [...bottomArray, ...exterArray]
        }
        var rightView =
            <View>
                {
                    this.manager ?
                        <TouchableOpacity
                            onPress={this.deleteClerk}
                            style={{paddingRight:Display.w1(16)}}
                        >
                            <TextView style={[styles.fontDeep16]}>删除名片</TextView>
                        </TouchableOpacity>
                        :
                        <TouchableOpacity
                            onPress={this.QrCodeClerk}
                            style={{paddingRight:Display.w1(16)}}
                        >
                            <Image style={{width:Display.w1(19), height:Display.w1(19)}} source={require('../img/icon/Hpqrcode.png')}/>
                        </TouchableOpacity>
                }
            </View>


        return (
            <View onLayout={this._onLayout} style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"智能名片"} rightView={rightView}/>
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
                {
                    this.state.shareShow && this.data ?
                        <ShareModule
                            titleString={name}
                            imgUrl={this.clerkImgUrl}
                            headImg={this.data.headimg}
                            isShow={this.state.shareShow}
                            userId={this.data.userId}
                            height={this.screenH}
                            type={'clerk'}
                            data={this.state.data}
                            extraData={{
                                id: this.data.id,
                                extendId: this.shareId,
                                userCode: this.data.userCode,
                                codeString: this.data.merchantCode ? this.data.merchantCode : null
                            }}
                            merchantCode={this.data.merchantCode}
                            bottomArray={bottomArray}
                            cancle={() =>  this.setState({ shareShow: false })}/>: null
                        // <TouchableOpacity style = {[styles.absolute,{height:this.screenH, width:this.screenW, backgroundColor:"#40404070"}]}  mOpacity={1} onPress={press.onPress(this.shareClerk)}>
                        //     <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>
                        //         <ShareMerchantClerk
                        //             userCode={this.data.userCode}
                        //             content={content}
                        //             headImg = {this.data.headimg}
                        //             codeString={this.data.merchantCode ? this.data.merchantCode : null}
                        //             extendId={this.shareId}
                        //             titleString={name}
                        //             onPress={this.shareClerk}
                        //             imgUrl={this.clerkImgUrl}
                        //             type="merchant_clerk"
                        //             id={this.data.id}
                        //             userId={this.data.userId}/>
                        //     </View>
                        // </TouchableOpacity>: null
                }
                {
                    this.state.shareProductShow && this.state.shareProductData ?
                        <TouchableOpacity style = {[styles.absolute, styles.middle, styles.right, {height:'100%', width:'100%', backgroundColor:"#40404070", zIndex:2}]}  mOpacity={1} onPress={this.shareProduct}>
                            <ShareMerchantProduct eventCode={this.state.shareProductData.code} productCode={this.state.shareProductData.code} activityType={this.state.shareProductData.typeCode} titleString={title} codeString={api.d.user ? api.d.user.merchantCode : null} descriptionString={infoContent} imgUrl={shareImg}
                                                  onPress={this.shareProduct} userId={this.state.shareProductData.merchant.userId} merchantCode={this.state.shareProductData.merchant.code}/>
                            <View style={{height:Display.w1(12)}}/>
                        </TouchableOpacity>: null
                }
                {
                    this.state.changeCard ?
                        <View style={[{position:'absolute', backgroundColor:'#000000A0', borderRadius:6,
                            width:constant.WINDOW.width,
                            height:this.screenH,
                        }]}>
                            <View style={[styles.centerView,{ width:constant.WINDOW.width,height:constant.WINDOW.height,}]}>
                                <MerchantClerkCollection onSelect ={this.selectChange} onCancel ={()=>{this.setState({changeCard:false})}}></MerchantClerkCollection>
                            </View>
                        </View>:null
                }

                {
                    this.data && this.data.merchantStatus == 3 && !this.state.closePastDueTips ?
                        <View style={{position:'absolute', backgroundColor:'#ffffff', borderRadius:6, top:(constant.WINDOW.height - 150) / 2, right:(constant.WINDOW.width - Display.w(1000)) / 2,
                            shadowColor: "#000000",
                            shadowOffset: { width: 4, height: 4 },
                            shadowOpacity: 1,
                            shadowRadius: 6,
                            elevation: 10,
                        }}>
                            <View style={[{width:Display.w(1000), height:150}]}>
                                <View style={[styles.centerView, {marginTop:10}]}>
                                    <TextView>温馨提示</TextView>
                                </View>
                                <View style={[styles.centerView, styles.flex, {paddingLeft:Display.w1(10), paddingRight:Display.w1(10)}]}>
                                    <TextView>{"对不起该企业名片已过期！"}</TextView>
                                </View>
                                <View style={[styles.line, {marginBottom:10}]}>
                                    <View style={[styles.flex, styles.centerView]}>
                                        <TouchableOpacity style={[styles.centerView, {backgroundColor:'#a0a0a0', width:Display.w(350), height:30, borderRadius:3}]} onPress={press.onPress( ()=>{this.setState({closePastDueTips:true});} )}>
                                            <TextView style={{color:'#ffffff'}}>关闭</TextView>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>
                        </View>
                        :
                        null
                }

            </View>

        );
    };

    render() {
        return (
            <UserView  view={this.renderView} />
        );
    }

}

export default MerchantCardHolderDetails;
