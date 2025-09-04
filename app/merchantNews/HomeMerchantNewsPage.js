'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, FlatList, TouchableOpacity, Image, NativeModules, DeviceEventEmitter, RefreshControl} from 'react-native';

import Toast from "react-native-root-toast";

import api from "../core/api";
import styles from "../core/styles";
import NavView from '../core/NavView';
import Display from '../core/Display';


import MultiView from "../component/multiview";

import constant from "../core/constant";
import TextView from "../component/TextView";
import * as press from "../core/press";
import * as util from "../core/util";
import StatusBar from "../component/StatusBar";
import StatusBarAndroid from "../component/StatusBarAndroid";
import TextInput from "../component/textinput";
import FooterView from "../component/FooterView";

import IndustryConstant from "../industry/IndustryConstant";
import storage from "../core/storage";
import NomalEmpty from "../empty/NomalEmpty";
import MerchantNewsItem from "./MerchantNewsItem";
import CheckinConstant from "../merchantCheckin/CheckinConstant";
import TitleBar from "../component/TitleBar";
import QuickButton from "../switch/QuickButton";
import SwitchConstant from "../switch/constant";
import QuickNavigation from "../switch/QuickNavigation";

//首页动态页
class HomeMerchantNewsPage extends NavView {

    constructor(props) {
        super(props);

        this.type = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.type)
        {
            this.type = this.props.navigation.state.params.type;
        }
        this.state = {
            status:'content',
            list:[],
            tagCodes:[],//分类数组
            selectTagIndex:0,//分类index
            scrollToItemIndex:0,//当前滑动到的item
            search:'',
        }
        this.pageIndex = 1;
        this.pageLimit = 20;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.itemHeightArr = [];

        //加载缓存，按分类加载
        if(this.type){
            storage.getItem(
                "dynamicPage"+this.type,
                (error, str) => {
                    let data = null;
                    try{
                        if (str) {
                            data = JSON.parse(str);
                            this.setState({list:data});
                        }
                    }catch(e){
                    }
                }
            );
        }else{
            storage.getItem(
                "dynamicPageList",
                (error, str) => {
                    let data = null;
                    try{
                        if (str) {
                            data = JSON.parse(str);
                            this.setState({list:data});
                        }
                    }catch(e){
                    }
                }
            );
        }

        this.refNewsItemMap = {};
    }

    componentDidMount() {
        this.listenerSearch = DeviceEventEmitter.addListener('search',this.searchEvent);
        this.listenerDel = DeviceEventEmitter.addListener('merchantNewDel', this.newDelEvent);
        this.listenerLoad = DeviceEventEmitter.addListener('merchantNewReLoad', this.load);
        this.setState({status:'loading'});
        this.load();
        this.loadTagList();
    }
    componentWillUnmount(){
        // 移除监听
        this.listenerSearch.remove();
        this.listenerDel.remove();
        this.listenerLoad.remove();
    }

    loadTagList = () => {
        var params = {};
        if(this.type && this.type == "recruit") {
            params.rootCode = 'recruitMerchantTree';
        }else {
            params.rootCode = IndustryConstant.ROOT_TAG;
        }
        api.taskTagList(params, this.infoTagsSuccess, this.infoTagsError);
    };

    infoTagsSuccess = (status, resultCode, message, data) => {
        if(status == 200 && data){
            var tagList = data.subs ? data.subs : [];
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
        } else {
            this.setState({status:'content'});
        }
    };
    infoTagsError = (status, resultCode, message, data) => {
        Toast.show("获取分类列表失败！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    };

    //获取商家分类end
    load=()=>{
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 1;

        var newParams = {};
        newParams.pageIndex = this.pageIndex;
        newParams.pageLimit = this.pageLimit;
        if (this.state.selectTagIndex > 0) {
            newParams.tagCodeBig = this.state.tagCodes[this.state.selectTagIndex].code
        }
        newParams.searchValue = this.state.search;
        if(this.type){
            newParams.type = this.type;
        }
        newParams.scope = 'home';
        newParams.includePlatform = true;
        newParams.setMerchant = true;
        newParams.hidden = 1;
        api.bizUserMerchantNewPage(newParams, this.merchantNewSuccess, this.merchantNewError);
    }

    loadMore = () => {
        if (this.isRefreshing || this.isLoadMore) {
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;

        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }

        var newParams = {};
        newParams.pageIndex = this.pageIndex;
        newParams.pageLimit = this.pageLimit;
        newParams.searchValue = this.state.search;
        if (this.state.selectTagIndex > 0) {
            newParams.tagCodeBig = this.state.tagCodes[this.state.selectTagIndex].code
        }
        if(this.type){
            newParams.type = this.type;
        }
        newParams.scope = 'home';
        newParams.includePlatform = true;
        newParams.setMerchant = true;
        newParams.hidden = 1;
        api.bizUserMerchantNewPage(newParams, this.merchantNewSuccess, this.merchantNewError);
        //this.setState({status:'loading'});
    };
    merchantNewSuccess = (status, resultCode, message, data) => {
        if (data) {
            var list = this.state.list;
            if (data && data.list) {
                if(data.index <= 1){
                    list = data.list;
                    this.itemHeightArr = [];
                    for (var i = 0; i < list.length; i++) {
                        this.itemHeightArr.push({mediaY:0, mediaHeight:0, y:0});
                    }

                    //保存本地数据
                    if(this.type){
                        storage.setItem(
                            "dynamicPage"+this.type,
                            JSON.stringify(list),
                            (error) => {
                            }
                        );
                    }else{
                        storage.setItem(
                            "dynamicPageList",
                            JSON.stringify(list),
                            (error) => {
                            }
                        );
                    }

                } else if(data.list.length){
                    list = list.concat(data.list);
                    for (var i = 0; i < data.list.length; i++) {
                        this.itemHeightArr.push({mediaY:0, mediaHeight:0, y:0});
                    }
                }
            }
            this.pageIndex = data.index;
            this.pageLimit = data.limit;
            this.more = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;
            if(this.FooterView){
                this.FooterView.setEnd(!this.more);
            }
            this.setState({list:list, status:'content'});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            if(this.FooterView){
                this.FooterView.setLoadding(false);
            }
            this.setState({status:'content'});
        }
    };

    merchantNewError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    newDelEvent = (id) => {
        var delIndex = null;
        for (var i = 0; i < this.state.list.length; i++) {
            if (this.state.list[i].id == id) {
                delIndex = i;
                break;
            }
        }

        if (delIndex == null) {
            return;
        }

        this.state.list.splice(delIndex, 1);
        this.setState({list:this.state.list});
    }

    searchEvent = (e) => {
        this.load();
    };

    _onLayout = (index, e) =>{
        // let {x, y, width, height} = e.nativeEvent.layout;
        NativeModules.UIManager.measure(e.target, (x, y, width, height, pageX, pageY)=>{
            // todo
            if (this.itemHeightArr[index] !== undefined || this.itemHeightArr[index] !== null) {
                var titleHeight = this.titleBarRef ? this.titleBarRef.getHeight() : 0;
                //减去分类的栏目，和titlebar
                this.itemHeightArr[index].y = pageY - Display.w1(40) - titleHeight;
            }
        })
    }

    //刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.isRefreshing){
            return;
        }

        this.load();
    }
    /**
     * 滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        for (var key in this.refNewsItemMap) {
            if (this.refNewsItemMap[key] && this.refNewsItemMap[key].IsShowMorePop()) {
                this.refNewsItemMap[key].closeMorePop();
            }
        }

        if(this.isLoadMore || !this.more){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    getItem = (data, index) => {
        let id = data.id;
        return (
            <View key={'dy'+data.id} style={{marginBottom:Display.w1(12), marginLeft:Display.w1(16)}}>
                <MerchantNewsItem data={data} bShowBuyButton={true}
                                  onPressShowMore={() => {
                                      this.newsItemShowMore(id);
                                  }}
                                  ref={(ref)=>{
                                      if (ref && id) {
                                          this.refNewsItemMap[id] = ref;
                                      }
                                  }}
                />
            </View>
        );
    }

    newsItemShowMore = (id) => {
        for (var key in this.refNewsItemMap) {
            if (key !== id && this.refNewsItemMap[key] && this.refNewsItemMap[key].IsShowMorePop()) {
                this.refNewsItemMap[key].closeMorePop();
            }
        }
    }

    getExhibitionImg = (data) => {
        var file = null;
        if (data.json && data.json.length > 0) {
            var jsonArr = null;
            try{
                jsonArr =  JSON.parse(data.json);
            }catch (e) {
            }

            if(jsonArr){
                for (var i = 0; i < jsonArr.length; i++) {
                    var item = jsonArr[i];
                    if (item.type == 'image' || item.type == 'video') {
                        file = item.value;
                        //break;
                    }else if (item.type == 'link' && item.image) {
                        file = item.image;
                        //break;
                    }else if (item.type == 'web' && item.value && item.value.image) {
                        file = item.value.image;
                        //break;
                    }
                    //如果是图片就可以了
                    if(file && util.isImage(file)){
                        break;
                    }
                }
            }
        }else if (data.fileUrls && data.fileUrls.length > 0) {
            var fileUrls = data.fileUrls;
            if(fileUrls){
                //如果有图片就用图片，没有图片才用视频
                for(var i = 0;i<fileUrls.length;i++){
                    if(util.isImage(fileUrls[i])){
                        file = fileUrls[i];
                        break;
                    }
                }
                //如果都没有图片
                if(file == null){
                    file = fileUrls[0];
                }
            }
        }
        return file;
    }

    renderItem = (item) => {
        return this.getItem(item.item, item.index);
    }

    //列表的key
    _keyExtractor = (item, index) => ("dym"+item.id+ "index"+index);

    openAllTypes = () => {
        let tagParams = {rootCode:"recruitMerchantTree"}
        this.openView('MerChantBankTagListSelect', {
            tagParams:tagParams,
            onPress:(tag)=>{
                if (tag) {
                    for (var i = 0; i < this.state.tagCodes.length; i++) {
                        if (tag.code == this.state.tagCodes[i].code) {
                            this.btnSortTag(i);
                            return;
                        }
                    }
                }
            }});
    }

    //分类选择请求
    btnSortTag = (index) =>{
        //立即更新selectTagIndex
        this.state.selectTagIndex = index;
        var list = [];
        //刷新FlatList
        for (var i = 0; i < this.state.tagCodes.length; i++) {
            list.push({code:this.state.tagCodes[i].code, name:this.state.tagCodes[i].name});
        }
        this.setState({selectTagIndex:index, tagCodes:list});
        if (this.tagTopList) {
            var params = {};
            params.animated = true;
            params.index = index;
            params.viewPosition = 0;
            this.tagTopList.scrollToIndex(params);
        }
        this.load();
    }

    //分类的item
    tagFlatListItem=(data)=>{
        if (data) {
            var item = data.item;
            if (data.index == this.state.selectTagIndex) {
                return <TouchableOpacity style={[styles.centerView, {marginRight:Display.w1(20), height:'100%'}]} onPress={press.onPress(this.btnSortTag, data.index)}>
                    <TextView style={{fontSize:14,fontWeight:"500", color:global_mainColor.mainColor}}>{item.name}</TextView>
                    <View style={[styles.absolute, styles.centerView, {bottom:0, width:'100%'}]}>
                        <View style={[{borderRadius:1,backgroundColor:global_mainColor.mainColor,width:Display.w1(16),height:Display.w1(2)}]}/>
                    </View>
                </TouchableOpacity>
            }else{
                return <TouchableOpacity style={[styles.center, {marginRight:Display.w1(20), height:'100%'}]} onPress={press.onPress(this.btnSortTag, data.index)}>
                    <TextView style={{fontSize:14 , color:'#000000'}}>{item.name}</TextView>
                </TouchableOpacity>
            }
        }
    }
    //分类的key
    _tagKeyExtractor= (item, index) => ("item"+item.id + "index"+index);

    footView=()=>{
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }
    headView = () =>{
        var title = "企业动态"
        if(this.type && this.type == "recruit"){
            title = "企业招聘"
        }
        return(
            <View style={{marginBottom:Display.w1(10)}}>
                <TitleBar
                    leftView={this.getBackView()}
                    titleView={title}
                    rightView={
                        <QuickButton callBack={()=>{
                            if(this.quickNRef){
                                this.quickNRef.showQuick();
                            }}}
                        />
                    }
                ></TitleBar>
                <View style={{backgroundColor:"#ffffff"}}>
                    <View style={[styles.line,styles.middle,{height:Display.w1(45),marginRight:Display.w1(15)}]}>
                        <View style={[styles.line,styles.centerView,{marginLeft:Display.w1(20),borderRadius:30,flex:1,height:Display.w1(32),backgroundColor:"#f4f4f4"}]}>
                            <Image source={require('../img/search.png')} style={[{marginLeft:Display.w1(15),width:16,height:16, tintColor:'#323232'}]}/>
                            <View style={{width:Display.w1(6)}}></View>
                            <TextInput
                                onChangeText={(content) => {
                                    if(content == "" && this.state.search!=""){
                                        this.setState({search:content},()=>{this.load();});
                                    }else{
                                        this.setState({search:content});
                                    }
                                }}
                                placeholder="搜索企业动态..."
                                placeholderTextColor={"#a0a0a0"}
                                underlineColor="transparent"
                                value={this.state.search}
                                returnKeyType='search'
                                onSubmitEditing={(event)=>{
                                    this.load();
                                }}
                                style={{
                                    height: 40,
                                    fontSize: 14,
                                    padding:10,
                                    flex:1,
                                    color:'#323232',}}/>
                        </View>
                    </View>
                </View>
                {/*行业类型*/}
                <View style={[styles.center, {height:Display.w1(36), paddingLeft:Display.w1(20), paddingRight:Display.w1(36), backgroundColor:'#ffffff'}]}>
                    <FlatList
                        ref={scrollView => this.tagTopList = scrollView}
                        renderItem={this.tagFlatListItem}
                        data={this.state.tagCodes}
                        keyExtractor={this._keyExtractor}
                        scrollEventThrottle={50}
                        horizontal={true}
                        showsHorizontalScrollIndicator={false}
                    />
                    {
                        this.state.tagCodes && this.state.tagCodes.length ?
                            <TouchableOpacity style={[styles.absolute, styles.centerView, {right:0, height:Display.w1(36), width:Display.w1(36)}]} activeOpacity={1}
                                              onPress={press.onPress(this.openAllTypes)}
                            >
                                <Image style={{width:Display.w1(13), height:Display.w1(13)}} source={require('../img/icon/allType.png')}/>
                            </TouchableOpacity>
                            :null
                    }
                </View>
            </View>
        )
    }

    renderView = () =>{
        var headView = this.headView();
        return (
            <View style={[styles.container,{backgroundColor:global_mainColor.backgroundColor}]}>
                {headView}
                {
                    this.state.list.length > 0?
                        <FlatList
                            ListFooterComponent ={this.footView}
                            renderItem={this.renderItem}
                            data={this.state.list}
                            keyExtractor={this._keyExtractor}
                            showsVerticalScrollIndicator={false}
                            refreshControl={
                                <RefreshControl
                                    refreshing={this.isRefreshing}
                                    onRefresh={this._onRefresh.bind(this)}
                                />
                            }
                            onScroll={this._onScroll.bind(this)}
                            scrollEventThrottle={50}
                        />:
                        <View style={[styles.middle,styles.center,{height:constant.WINDOW.width,width:constant.WINDOW.width}]}>
                            {
                                this.state.status == "loading" ?
                                    <TextView style={[styles.fontNomal14]}></TextView>:
                                    <NomalEmpty noticeString={"努力加载完成，但列表空空如也"}/>
                            }
                        </View>
                }
                <QuickNavigation
                    ref={(ref)=>{
                        this.quickNRef = ref;
                    }}
                    routerType={SwitchConstant.MERCHANT_RECRUIT}
                    navigation={this.props.navigation}/>
            </View>
        );
    }
    render() {

        return (
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <MultiView status={this.state.status} renderContentView={this.renderView} />
            </View>
        );
    }
}

export default HomeMerchantNewsPage;
