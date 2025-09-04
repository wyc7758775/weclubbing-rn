'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';

import {
    View,
    Image,
    TouchableOpacity,
    Platform,
    ListView,
    Dimensions,
    RefreshControl,
    ScrollView,
    DeviceEventEmitter,
    FlatList,
    AlertIOS,
    Alert
} from 'react-native';

import LinearGradient from "react-native-linear-gradient";

import styles from "../core/styles";
import NavView from '../core/NavView';
import api from '../core/api';
import Display from "../core/Display";
import util from "../core/util";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import ButtonText from "../component/ButtonText";
import ImageCache from "../component/ImageCache";

import * as press from "../core/press";
import Toast from "react-native-root-toast";
import constant from "../core/constant";
import ShareMerchantProduct from "../ShareMerchantProduct";
//import AnalyticsUtil from "../AnalyticsUtil";
import NomalEmpty from "../empty/NomalEmpty";
import MerchantDragonListItem from "../MerchantDragonListItem";
import CheckinConstant
    from "../merchantCheckin/CheckinConstant";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//企业接龙列表
class MyBrowseRecordLists extends NavView {

    constructor(props) {
        super(props);

        this.typeCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.typeCode)
        {
            this.typeCode = this.props.navigation.state.params.typeCode;
        }
        this.tagCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.tagCode)
        {
            this.tagCode = this.props.navigation.state.params.tagCode;
        }
        this.typeTxt = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.typeTxt)
        {
            this.typeTxt = this.props.navigation.state.params.typeTxt;
        }

        this.state = {
            oldSelectTagIndex:null,
            selectTagIndex:0,
            list:[],
            sortType:'distance', //distance/time
            productTypeCode:null,
            productTypeTag:0,
            tagCodes:[],
            typeCode:this.typeCode ? [this.typeCode]:null,
            isEmptyList:false,
            topHeight:Display.w1(150),
            search:'',
        }
        this.pageIndex = 1;
        this.pageLimit = 20;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.initTagList();
        this.screenH = constant.WINDOW.height;
        //api.load("merchantDragonList",this.loadLocalDragonList);

        //this.topHeight = Display.w1(150);
    }

    componentDidMount() {
        this.cancelCollection = DeviceEventEmitter.addListener('cancelCollection',this.receiveCancelCollection);
        this.load();
    }

    componentWillUnmount() {
        this.cancelCollection.remove();
    }

    receiveCancelCollection  = () =>{
        this.load();
    }


    //先拿本地数据
    loadLocalDragonList = () =>{
        var arr = api.d.merchantDragonList;
        if(arr){
            this.setState({list:arr});
        }
    }

    loadTagList = () => {
        let params = {};
        params.rootCode = 'productBrowsingHistory';
        if (api.d.user && api.d.user.id){
            params.userId = api.d.user.id;
        }
        //分店只展示总店的货源
        // if (api.d.user && api.d.user.merchantType == CheckinConstant.branchStore && api.d.user.mainStoreCode) {
        //     params.mainStoreCode = api.d.user.mainStoreCode;
        // }
        api.taskTagList(params, this.infoTagsSuccess, this.infoTagsError);
    };

    save = (error) => {
        var tagList = api.d.tagMerchantList && api.d.tagMerchantList.subs ? api.d.tagMerchantList.subs : [];
        var list = [];
        list.push({code:'all', name:'全部'});

        var selectTagIndex = 0;
        for (var i = 0; i < tagList.length; i++) {
            if(tagList[i].code != "official"){
                if (tagList[i].code == this.tagCode) {
                    selectTagIndex = i + 1;
                }
                list.push({code:tagList[i].code, name:tagList[i].name});
            }
        }
        this.setState({tagCodes:list, selectTagIndex:selectTagIndex,status: 'content'});
    }

    infoTagsSuccess = (status, resultCode, message, data) => {
        if(status == 200 && data){
            api.save('tagMerchantList', data, this.save);
        } else {
            this.setState({status:'content'});
        }
    };

    infoTagsError = (status, resultCode, message, data) => {
        Toast.show("获取分类列表失败！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    };

    initTagList = () => {
        this.loadTagList();
        // if(!api.d.tagMerchantList){
        //     this.loadTagList();
        //     return;
        // }
        // var tagList = api.d.tagMerchantList && api.d.tagMerchantList.subs ? api.d.tagMerchantList.subs : [];
        // var list = [];
        // list.push({code:'all', name:'全部'});
        // var selectTagIndex = 0;
        // for (var i = 0; i < tagList.length; i++) {
        //     if(tagList[i].code != "official"){
        //         if (tagList[i].code == this.tagCode) {
        //             selectTagIndex = i + 1;
        //         }
        //         list.push({code:tagList[i].code, name:tagList[i].name});
        //     }
        // }
        // this.state.tagCodes = list;
        // this.state.selectTagIndex = selectTagIndex;
        // this.setState({tagCodes:list, selectTagIndex:selectTagIndex});
    }

    load = () => {
        if (this.isRefreshing){
            return;
        }
        if (this.isLoadMore){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 1;
        this.setState({status:'loading', isEmptyList:false});
        var code = null;
        if (this.state.tagCodes[this.state.selectTagIndex] && this.state.selectTagIndex > 0) {
            code = this.state.tagCodes[this.state.selectTagIndex].code;
        }
        var params = {};
        params.catalog = code;
        if (code == null){
            params.catalog = 'all';
        }
        params.index = this.pageIndex;
        if (this.typeTxt && this.typeTxt == 'browse') {
            params.userId = api.d.user.id;
            params.recordType = 1;
            api.getBrowseRecordLists(params,this.eventPageSuccess,this.eventPageError);
        }else {
            api.getFavoritesList(params,this.eventPageSuccess,this.eventPageError);
        }
    }

    loadMore = () => {
        if(!this.more){
            return;
        }
        if (this.isRefreshing){
            return;
        }
        if (this.isLoadMore){
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;
        var code = null;
        if (this.state.tagCodes[this.state.selectTagIndex] && this.state.selectTagIndex > 0) {
            code = this.state.tagCodes[this.state.selectTagIndex].code;
        }
        var params = {};
        params.catalog = code;
        if (code == null){
            params.catalog = 'all';
        }
        params.index = this.pageIndex;
        if (this.typeTxt && this.typeTxt == 'browse') {
            params.userId = api.d.user.id;
            params.recordType = 1;
            api.getBrowseRecordLists(params,this.eventPageSuccess,this.eventPageError);
        }else {
            api.getFavoritesList(params,this.eventPageSuccess,this.eventPageError);
        }
        this.setState({status:'loading', isEmptyList:false});
    };

    eventPageSuccess = (status, resultCode, message, data) => {
        console.log('浏览数据：', data)
        if (this.tagCode) {
            for (var i = 0; i < this.state.tagCodes.length; i++) {
                if (this.state.tagCodes[i].code == this.tagCode) {
                    if (this.tagTopList) {
                        var params = {};
                        params.animated = true;
                        params.index = i;
                        params.viewPosition = 0;
                        this.tagTopList.scrollToIndex(params);
                        this.tagCode = null;
                    }
                }
            }
        }
        if (data) {
            var list = this.state.list;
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
            var isEmptyList = list.length > 0 ? false : true;
            this.setState({list:list, status:'content', isEmptyList:isEmptyList, oldSelectTagIndex:null});

            // if(data.index < 1){
            //     api.save('merchantDragonList', list, (error) => {
            //     });
            // }

        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content',list:[], oldSelectTagIndex:null});
        }
    };

    eventPageError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
        Toast.show('获取列表失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //跳回原来的tagindex
        if (this.state.oldSelectTagIndex !== null) {
            this.setState({selectTagIndex:this.state.oldSelectTagIndex, oldSelectTagIndex:null}, ()=>{
                if (this.tagTopList) {
                    var params = {};
                    params.animated = true;
                    params.index = this.state.selectTagIndex;
                    params.viewPosition = 0;
                    this.tagTopList.scrollToIndex(params);
                }
            });
        }
    };

    //刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.isRefreshing){
            return;
        }
        this.load();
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
            this.loadMore();
        }
    }

    btnSortType = (typeStr) =>{
        this.state.sortType = typeStr;
        this.setState({sortType:typeStr});
        this.load();
    }

    dwSortType = (typeStr) =>{
        if(this.state.productTypeCode == null && this.state.productTypeTag == 0){
            this.state.productTypeCode = typeStr;
            this.setState({productTypeCode:typeStr});
            this.load();
            this.state.productTypeTag = 1;
        }else if(this.state.productTypeCode == typeStr && this.state.productTypeTag == 1){
            this.state.productTypeCode = null;
            this.setState({productTypeCode:null});
            this.load();
            this.state.productTypeTag = 0;
        }else if(this.state.productTypeCode != typeStr){
            this.state.productTypeCode = typeStr;
            this.setState({productTypeCode:typeStr});
            this.load();
            this.state.productTypeTag = 1;
        }
    }

    btnSortTag = (index) =>{
        var list = [];
        //刷新FlatList
        for (var i = 0; i < this.state.tagCodes.length; i++) {
            list.push({code:this.state.tagCodes[i].code, name:this.state.tagCodes[i].name});
        }
        var oldSelectTagIndex = this.state.selectTagIndex
        this.setState({selectTagIndex:index, tagCodes:list, oldSelectTagIndex:oldSelectTagIndex}, ()=>{
            this.load();
        });

        if (this.tagTopList) {
            var params = {};
            params.animated = true;
            params.index = index;
            params.viewPosition = 0;
            this.tagTopList.scrollToIndex(params);
        }
    }

    openDetail = (data) =>{
        if(data){
            this.openView('MerchantProduct',{data:data});
        }
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    flatListItem=(data)=>{
        if (data) {
            var item = data.item;
            var marginLeft = data.index == 0 ? Display.w1(15) : Display.w1(35);
            if (data.index == this.state.selectTagIndex) {
                return <TouchableOpacity style={[styles.centerView, {marginLeft:marginLeft, height:Display.w1(36)}]} onPress={press.onPress(this.btnSortTag, data.index)}>
                    <TextView style={{fontSize:14, color:'#2E6DFF'}}>{item.name}</TextView>
                    <View style={[styles.absolute, {bottom:0, width:Display.w1(20), height:Display.w1(4), borderRadius:5, backgroundColor:"#2E6DFF"}]}/>
                </TouchableOpacity>
            }else{
                return <TouchableOpacity style={[styles.center, {marginLeft:marginLeft, height:Display.w1(36)}]} onPress={press.onPress(this.btnSortTag, data.index)}>
                    <TextView style={{fontSize:14, color:'#323232'}}>{item.name}</TextView>
                </TouchableOpacity>
            }
        }
    }

    onPressShare = (data) =>{
        this.productData = data;
        this.setState({shareShow:true});
    }

    flatListItem1=(data)=>{
        if (data) {
            let item = data.item.orderEvent;
            let index = data.index;
            return (
                <View style={{overflow: 'hidden', marginLeft:(index + 1) % 2 == 0 ? Display.w1(7) : Display.w1(16), marginTop: index < 2 ? Display.w1(16) : Display.w1(8)}}>
                    <MerchantDragonListItem data={item} bMargin={true} index={index}/>
                </View>
            );
        }
    }

    _onLayout =(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
        //this.topHeight = height;
        this.setState({topHeight:height});
    }


    _onContainLayout =(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.screenH = height;
        //this.setState({topHeight:height});
    }

    del = () =>{
        var params = {};
        params.userId = api.d.user.id;
        params.recordType = 0;
        api.clearBrowRecord(params,this.clearBrowRecordSuccess,this.clearBrowRecordError);
    }

    btnDel = () =>{
        if (Platform.OS === 'ios'){
            AlertIOS.alert('提示', '确定清空所有足迹吗？', [
                {
                    text: '取消',
                    textColor:'#d1d1d1',
                },
                {
                    text: '删除',
                    textColor:'#ff0000',
                    onPress:this.del
                },
            ])
        }else{
            Alert.alert('提示','确定清空所有足迹吗？',
                [
                    {
                        text:"取消",
                        textColor:'#d1d1d1',
                    },
                    {
                        text:"删除",
                        textColor:'#ff0000',
                        onPress:this.del
                    },
                ]
            );
        }
    }


    clearBrowRecordSuccess = (status, resultCode, message, data) => {
        Toast.show('清空完成', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.load();
    }

    clearBrowRecordError  = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    }

    akeyToEmpty  = () => {
        if (this.state.list.length > 0){
            this.btnDel();
        } else {
            Toast.show('没有可清空的活动哦！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    rightView = () => {
        return(
            <View style={[styles.middle,styles.line]}>
                <TouchableOpacity style={[styles.centerView,{marginRight:Display.w1(14)}]} onPress={press.onPress(this.akeyToEmpty)}>
                    {/*<Image source={require("../img/huanxinIM/IMGroupChatSet.png")} style ={{width:25,height:Display.w1(25)}}/>*/}
                    <TextView style={{fontSize:12, color:'#323232'}} ellipsizeMode={"tail"}>一键清空</TextView>
                </TouchableOpacity>
            </View>
        );
    }


    render() {
        var titleName = "浏览记录";
        if (this.typeTxt == 'collection'){
            titleName = '我的收藏';
        }

        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more && this.state.list.length > 0 ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : null;

        //分享参数
        var title = this.productData ? this.productData.title :"商品名称";
        var infoContent = this.productData? this.productData.description :"商品详情";
        var shareImg = '';
        try{
            if(this.productData && this.productData.fileJson){
                var file = JSON.parse(this.productData.fileJson)
                shareImg = file.illustration[0];
            }
        }catch (e) {

        }


        let noData = <View style={[styles.centerView,{width:constant.WINDOW.width,padding:8}]}>
            <TextView style={[styles.fontNomal14]}>没有更多数据了</TextView>
        </View>


        return (
            <View onLayout={this._onContainLayout} style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <TitleBar backgroundColor={"#ffffff"} dividerHeight={0} leftView={this.getBackView()} titleView={titleName} rightView={ this.typeTxt != 'collection'? this.rightView() : null}/>
                <View onLayout={this._onLayout}>
                    <View style={[styles.center, {height:Display.w1(40)}]}>
                        <FlatList
                            ref={scrollView => this.tagTopList = scrollView}
                            style={{backgroundColor:'#ffffff'}}
                            renderItem={this.flatListItem}
                            data={this.state.tagCodes}
                            keyExtractor={this._keyExtractor}
                            removeClippedSubviews={true}
                            scrollEventThrottle={50}
                            horizontal={true}
                            showsHorizontalScrollIndicator={false}
                        />
                    </View>
                </View>
                <FlatList
                    renderItem={this.flatListItem1}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent ={
                        !more && this.state.list.length > 0 ?
                            <View>{noData}</View>:<View>{more}</View>

                    }
                    ListEmptyComponent={
                        <TouchableOpacity style={[styles.centerView]}>
                            {
                                this.isRefreshing != true ?
                                    <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>:null
                            }

                        </TouchableOpacity>
                    }
                    scrollEventThrottle={50}
                    numColumns={2}
                    columnWrapperStyle={{}}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                />


                {
                    this.state.shareShow && this.productData && this.productData.merchant?
                        <TouchableOpacity style = {[styles.absolute, styles.middle, styles.right, {height:'100%', width:'100%', backgroundColor:"#40404070", zIndex:2}]}  mOpacity={1} onPress={()=>{this.setState({shareShow:false})}}>
                            <ShareMerchantProduct data={this.productData} type="shareBuy" productCode={this.productData.code} activityType={this.productData.typeCode} id={this.productData.merchant.userId} eventCode={this.productData.code} userId={this.productData.merchant.userId} titleString={title} descriptionString={infoContent} imgUrl={shareImg} onPress={()=>{this.setState({shareShow:false})}}/>
                            <View style={{height:Display.w1(12)}}/>
                        </TouchableOpacity>: null
                }

            </View>
        );
    }

}

export default MyBrowseRecordLists;
