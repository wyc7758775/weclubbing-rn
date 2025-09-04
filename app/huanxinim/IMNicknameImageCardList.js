"use strict";
/**
 * 只用于合伙人群，修改自己在本群的头像与昵称名片选择列表
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    DeviceEventEmitter,
    RefreshControl,
    FlatList,
    TouchableOpacity,
    Image,
    Platform,
    AlertIOS,
    Alert
} from 'react-native';

import Toast from "react-native-root-toast";
import NavView from '../core/NavView';
import api from "../core/api";
import styles from "../core/styles";
import press from "../core/press";
import MultiView from "../component/multiview";
import ScrollView from "../component/scrollview";
import * as Display from "../core/Display";
import TextView from "../component/TextView";
import Pinyin from "../component/Pinyin";
import TitleBar from "../component/TitleBar";
import IMNicknameImageCardItem from "../huanxinim/IMNicknameImageCardItem";
import operaFile from "./operaFile";
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";
import imUtil
    from "../message/util/imUtil";

class IMNicknameImageCardList extends NavView {

    constructor(props) {
        super(props);

        this.groupData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.groupData)
        {
            this.groupData = this.props.navigation.state.params.groupData;
        }

        // this.goBackKey = null;
        // if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
        //     this.goBackKey = this.props.navigation.state.params.go_back_key;
        // }

        this.MerchantData = {};
        if (this.props.navigation.state.params && this.props.navigation.state.params.MerchantData)
        {
            this.MerchantData = this.props.navigation.state.params.MerchantData;
        }

        this.state = {
            status:'content',
            currentIndex:0,
            selectSortIndex:0,
            list:[],
            imageArr:[],
            staffCount:0,
            merchantData:{},
            codeList:[],
            bIsEmpty:false,
            searchClerk:"",
            topHeight:20,
            selectTagIndex:0,
        };
        this.searResult = [];
        this.isRefreshing = false;
        this.tagCode = null;
        this.tagCodeName = {};
        this.allList = [];
        this.imageArr = [];
    }

    componentDidMount() {
        this.refreshListener = DeviceEventEmitter.addListener('MerchantClerkEdit',this.load);
        this.delListener = DeviceEventEmitter.addListener('MerchantClerkDel',this.load);
        this.onLoginSuccess = DeviceEventEmitter.addListener('onLoginSuccess',this.load);
        this.localImageLoadComplete = DeviceEventEmitter.addListener('LocalImageLoadComplete',this.localImageLoadCompletes);
        if(api.d.user && (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA || api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) ){
            //获取职员数量
            api.clerk_user_count(api.d.user.merchantCode,this.clerkStaffSuccess,this.clerkStaffError);
        }

        this.load();
        this.LoadLocalImage();
    }
    componentWillUnmount(){
        // 移除监听
        this.refreshListener.remove();
        this.delListener.remove();
        this.onLoginSuccess.remove();
        this.localImageLoadComplete.remove();
    }

    localImageLoadCompletes =()=>{
        this.LoadLocalImage();
    }

    LoadLocalImage  =()=>{
        imUtil.loadLocalImage((imageList)=>{
            this.imageArr = imageList;
        });
    }

    load = () => {
        this.LoadLocalImage();
        this.setState({status:'loading', bIsEmpty:false});
        this.bIsOnlyOther = false;

        var params = {};
        params.filter = null;
        api.getClerkMineListByFilter(params, this.getCodeSuccess, this.getCodeError);

        if(api.d.user && (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA || api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE)){
            api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        }
    };

    getCodeSuccess =(status, resultCode, message, data)=>{
        if(data && data.length>0){
            this.tagCodeName = {};
            var clerks = [];
            var tags = [];
            var obj = {};
            obj.tagCode = "";
            obj.tagName = "全部";
            tags.push(obj);

            var dataArr = data;
            var arr = [];
            let dataSource = [];

            //按热度排序
            var s;
            for (var i = 1; i < dataArr.length; i++) {
                for (var j = i; j > 0; j--) {
                    if (dataArr[j].shares > dataArr[j - 1].shares) {
                        s= dataArr[j];
                        dataArr[j] = dataArr[j-1];
                        dataArr[j-1] = s;
                    }
                }
            }

            for(var i=0;i<dataArr.length;i++) {

                if(api.d.user && (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA || api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) && api.d.user.merchantCode == dataArr[i].merchantCode){
                    if (dataArr[i].merchantCode && dataArr[i].merchantCode != "temporary") {
                        arr.unshift(dataArr[i]);
                    }
                }else {
                    if (dataArr[i].merchantCode && dataArr[i].merchantCode != "temporary") {
                        arr.push(dataArr[i]);
                    }
                }
            }

            for(var i = 0;i<arr.length;i++){
                var item = arr[i];
                if(item.merchantCode !="temporary"){
                    var obj = {};
                    obj.tagCode = item.tagCode;
                    obj.tagName = item.tagName;
                    if(this.tagCodeName[item.tagCode] == null || this.tagCodeName[item.tagCode] == undefined){
                        tags.push(obj);
                    }
                    this.tagCodeName[item.tagCode] = obj;
                    clerks.push(item);
                }
            }

            if(tags.length>0){
                this.allList = clerks;
                this.setState({list:clerks,codeList:tags,status:"content",bIsEmpty:false,currentIndex:0});
            }else{
                this.allList = clerks;
                this.setState({list:clerks,codeList:tags,status:"content",bIsEmpty:true,currentIndex:0});
            }

        }else{
            this.setState({status:"content",bIsEmpty:true,currentIndex:0});
        }
    }

    getCodeError =(status, resultCode, message, data)=>{
        this.setState({status:"content"});
    }


    merchantInfoSuccess = (status, resultCode, message, data)=>{
        if(data){
            this.setState({merchantData:data});
        }
    }

    merchantInfoError =(status, resultCode, message, data)=>{
        //  Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    _onRefreshScroll (){
        if(this.isRefreshing){
            return;
        }
        // this.reLoad();
        this.load();
        // this.btnSortMainTag(0);
    }

    reLoad = () => {
        this.setState({bIsEmpty:false});
        this.bIsOnlyOther = false;
        var params = {};
        params.filter = this.tagCode;
        api.getClerkMineListByFilter(params,this.loadSuccess, this.loadError);
    };

    loadSuccess = (status, resultCode, message, data) => {
        if (data) {
            var clerks = [];
            for(var i = 0;i<data.length;i++){
                var item = data[i];
                if(item.merchantCode !="temporary"){
                    clerks.push(item);
                }
            }
            this.setState({list:clerks});
        }
        this.setState({status:'content'});
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show('获取列表失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    clerkStaffSuccess = (status, resultCode, message, data) =>{
        if(data != null && data != undefined){
            this.setState({staffCount:data});
        }
    }

    clerkStaffError = (status, resultCode, message, data) =>{

    }

    imGroupChangeNickNameError  = (status, resultCode, message, data) =>{
        console.warn(message,data);
    }

    imGroupChangeNickNameSuccess  = (status, resultCode, message, data) =>{
        Toast.show('修改成功！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.exitView();
    }

    //搜索名片
    searchClerk =(value)=>{
        this.setState({searchClerk:value});
        this.searResult=[];
        if(!value){
            return;
        }
        var clerkList = this.allList;
        var text = value;
        var reg = /^[\u4E00-\u9FA5]+$/;
        var regPiny = /[a-z]/i;
        //判断是否是中文
        if(reg.test(text)){
            for(var i = 0;i< clerkList.length;i++){
                var item = clerkList[i].merchantName;
                var num = item.indexOf(text);
                if(num>-1){
                    if(item == text){
                        this.searResult=[];
                        this.searResult.push(clerkList[i]);
                        break;
                    }else{
                        if(num == 0){
                            this.searResult.splice(0,0,clerkList[i]);
                        }else{
                            this.searResult.push(clerkList[i]);
                        }
                    }
                }
            }
        }else if(regPiny.test(text)){ //是否全部是拼音
            for(var i = 0;i< clerkList.length;i++){
                var item = clerkList[i].merchantName;
                var pinyin = Pinyin.getFullChars(item);
                var text1 = text.toLowerCase();
                var pinyin = pinyin.toLowerCase();
                var num = pinyin.indexOf(text1);
                if(num>-1){
                    if(item == text){
                        this.searResult=[];
                        this.searResult.push(clerkList[i]);
                        break;
                    }else{
                        if(num == 0){
                            this.searResult.splice(0,0,clerkList[i]);
                        }else{
                            this.searResult.push(clerkList[i]);
                        }
                    }
                }

            }
        }

    }

    //上拉刷新
    _onRefresh = () =>{
        if(this.isRefreshing){
            return;
        }
        this.reLoad();
    }

    select = (data) =>{
        if(data){
            let ret = this;
            var parameter = {};
            parameter.groupId =  this.groupData.groupId;
            parameter.userId = api.d.user.id;
            parameter.nickname = data.name;
            parameter.headimg = data.headimg;
            let jsonData = JSON.stringify(parameter);
            console.warn(jsonData);
            if (Platform.OS === 'ios'){
                AlertIOS.alert('提示', '确定以此名片信息作为你在本群的头像与昵称吗？', [
                    {
                        text: '取消',
                    },
                    {
                        text: '确定',
                        onPress:function (){
                            api.imGroupChangeNickName(jsonData, ret.imGroupChangeNickNameSuccess, ret.imGroupChangeNickNameError);
                        }
                    },
                ])
            }else{
                Alert.alert('提示','确定以此名片信息作为你在本群的头像与昵称吗？', [
                        {
                            text:"取消",
                        },
                        {
                            text:"确定",
                            onPress:function (){
                                api.imGroupChangeNickName(jsonData, ret.imGroupChangeNickNameSuccess, ret.imGroupChangeNickNameError);
                            }
                        },
                    ]
                );
            }

        }

    }

    btnSortMainTag =(index)=>{

        this.setState({currentIndex:index});
        var item = this.state.codeList[index];
        if(item && item.tagCode){
            this.tagCode = item.tagCode;
            this.reLoad();
        }else{
            this.tagCode = null;
            this.load();
        }
    }

    flatListItem=(data)=>{
        if (data) {
            var item = data.item;
            var marginLeft = data.index == 0 ? Display.w1(15) : Display.w1(35);
            if (item.selcted) {
                return <TouchableOpacity style={[styles.centerView, {marginLeft:marginLeft, height:Display.w1(36)}]} onPress={press.onPress(this.btnSortMainTag, data.index)}>
                    <TextView style={{fontSize:14, color:'#2E6DFF'}}>{item.tagName}</TextView>
                    <View style={[styles.absolute, {bottom:0, width:Display.w1(20), height:Display.w1(4), borderRadius:5, backgroundColor:"#2E6DFF"}]}/>
                </TouchableOpacity>
            }else{
                return <TouchableOpacity style={[styles.center, {marginLeft:marginLeft, height:Display.w1(36)}]} onPress={press.onPress(this.btnSortMainTag, data.index)}>
                    <TextView style={{fontSize:14, color:'#323232'}}>{item.tagName}</TextView>
                </TouchableOpacity>
            }
        }
    }

    openQrcode = (data) =>{
        this.openView("MerchantClerkQrcode",{data:data});
    }


    getClerkListView = (videoListData) => {

        var fileArr = [];

        if (videoListData.length > 0) {
            for (var i = 0; i < videoListData.length; i++)  {
                let data = videoListData[i];
                let index = i;
                fileArr.push(
                    <IMNicknameImageCardItem key={'a' + i} data={data} onPress={this.select} imageArr={this.imageArr} index={index} staffCount={this.state.staffCount} width={Display.w1(346)}/>
                );
            }
        }

        return (
            <View >
                {
                    fileArr
                }
            </View>
        );
    }

    rightView = () => {
        return(
            <View style={[styles.middle,styles.line]}>
                <TouchableOpacity style={[styles.centerView,{marginRight:Display.w1(14)}]} onPress={press.onPress(()=>{this.openView("Scan",{inputType:1})})} activeOpacity={0.6}>
                    <Image source={require('../img/scan.png')} style={[{marginRight:5,width:18,height:18, tintColor:'#323232'}]}/>
                </TouchableOpacity>
            </View>
        );
    }

    renderContentView = () => {

        var list = [];
        if(this.state.codeList){
            for(var i = 0;i<this.state.codeList.length;i++){
                var item = this.state.codeList[i];
                if(this.state.currentIndex == i){
                    item.selcted = true;
                }else{
                    item.selcted = false;
                }
                list.push(item);
            }
        }

        return (
            <View style={[styles.container]}>
                <TitleBar  leftView={this.getBackView()}  titleView={'请选择名片'}/>
                <View style={[styles.container,{backgroundColor:'#f4f4f4'}]}>
                    <ScrollView
                        refreshControl={
                            <RefreshControl
                                title={'下拉刷新'}
                                refreshing={this.isRefreshing}
                                onRefresh={this._onRefreshScroll.bind(this)}
                            />
                        }
                    >
                        {
                            this.getClerkListView(this.state.list)
                        }
                    </ScrollView>
                </View>
            </View>
        );
    };

    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.setState({topHeight:y+height});
    }

    render() {
        return (
            <View style={[styles.container]}>
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/fensiEmpty.png")}  renderContentView={this.renderContentView} />
            </View>
        );
    }
}

export default IMNicknameImageCardList;
