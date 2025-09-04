"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {PureComponent} from 'react';
import {FlatList, View, TouchableOpacity, Image, RefreshControl} from 'react-native';

import Toast from "react-native-root-toast";

import api from "../core/api";
import Display from "../core/Display";
import styles from "../core/styles";
import press from "../core/press";
import util from "../core/util";
import NavView from "../core/NavView";
import constant from "../core/constant";

import TextView from "../component/TextView";
import ButtonText from "../component/ButtonText";
import MultiView from "../component/multiview";

import NomalEmpty from "../empty/NomalEmpty";
import IndustryConstant from "../industry/IndustryConstant";
import MerchantLivesPageItem from "./MerchantLivesPageItem";

class MerchantLivesPage extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            list:[],
            status:'content',
            tagCodes:[],
            selectTagIndex:0,
            topHeight:Display.w1(100)
        };
        this.skip = 0;
        this.limit = 10;
        this.more = true;
        this.isRefreshing = false;
        this.tagCode = IndustryConstant.ROOT_TAG;
    }

    componentDidMount() {
        this.setState({status:'loading'});
        this.initTagList();
        this.loadInit();
    }

    componentWillUnmount(){
        if(this.timer){
            clearInterval(this.timer);
        }
    }

    loadInit = () => {
        this.skip = 0;
        this.more = true;
        let params = {};
        params.type = "local";
        params.tagCode =  this.tagCode;
        params.skip = 0;
        params.limit = this.limit;
        params.orderBy = "distance";
        //params.merchantCityId = api.d.city ? api.d.city.id:1;
        params.lng = api.d.lng;
        params.lat = api.d.lat;
        params.firstTime = (new Date()).getTime();
        api.merchantLiveList(params,this.loadSuccess,this.loadError);
    };


    load = () => {
        if (this.isRefreshing || this.isLoadMore) {
            return;
        }
        this.skip = 0;
        this.isRefreshing = true;
        this.more = true;
        let params = {};
        params.type = "local";
        params.tagCode =  this.tagCode;
        params.skip = 0;
        params.limit = this.limit;
        params.orderBy = "distance";
        //params.merchantCityId = api.d.city ? api.d.city.id:1;
        params.lng = api.d.lng;
        params.lat = api.d.lat;
        params.firstTime = (new Date()).getTime();
        api.merchantLiveList(params,this.loadSuccess,this.loadError);
    };


    loadMore = () => {
        if (this.isRefreshing || this.isLoadMore) {
            return;
        }
        this.isLoadMore = true;
        let params = {};
        params.type = "local";
        params.tagCode =  this.tagCode;
        params.skip = this.skip*this.limit;
        params.limit = this.limit;
        params.orderBy = "distance";
        //params.merchantCityId = api.d.city ? api.d.city.id:1;
        params.lng = api.d.lng;
        params.lat = api.d.lat;
        params.firstTime = (new Date()).getTime();
        api.merchantLiveList(params,this.loadMoreSuccess,this.loadError);
    };

    loadSuccess = (status, resultCode, message, data) => {
        var list = [];
        this.listIdMap = {};
        if (data) {
            list = data;
            for(var i= 0;i<list.length;i++){
                var item = list[i];
                if(this.listIdMap[item.id] == null || this.listIdMap[item.id] == undefined){
                    this.listIdMap[item.id] = item;
                }
            }
        }
        this.isRefreshing = false;
        this.skip = this.skip +1;
        this.more = data.length == this.limit;
        this.setState({list : list,status:'content'});
    };

    loadMoreSuccess = (status, resultCode, message, data) => {
        var list = this.state.list;
        if(!list){
            list = [];
        }
        if (data) {
            var arr = [];
            for(var i= 0;i<data.length;i++){
                var item = data[i];
                if(this.listIdMap[item.id] == null || this.listIdMap[item.id] == undefined){
                    this.listIdMap[item.id] = item;
                    arr.push(item);
                }
            }
            list = list.concat(arr);
        }
        this.skip = this.skip +1;
        this.isLoadMore = false;
        this.more = data.length == this.limit;
        this.setState({list : list,status:'content'});
    };

    loadError = (status, resultCode, message, data) => {
        // console.warn('loadError'+message);
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    };

    infoTagsSuccess = (status, resultCode, message, data) => {
        if(status == 200 && data){
            let tagList = data && data.subs ? data.subs : [];
            let list = [];
            list.push({code:IndustryConstant.ROOT_TAG, name:'全部'});

            let selectTagIndex = 0;
            for (let i = 0; i < tagList.length; i++) {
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

    initTagList = () => {
        api.liveTaskTagList(this.infoTagsSuccess, this.infoTagsError);
    }

    btnSortTag = (index) =>{
        //立即更新selectTagIndex
        this.state.selectTagIndex = index;
        var list = [];
        //刷新FlatList
        for (var i = 0; i < this.state.tagCodes.length; i++) {
            list.push({code:this.state.tagCodes[i].code, name:this.state.tagCodes[i].name});
        }
        this.tagCode = this.state.tagCodes[index].code;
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

    flatListItem=(data)=>{
        if (data) {
            var item = data.item;
            var marginLeft = data.index == 0 ? Display.w1(18) : Display.w1(20);
            if (data.index == this.state.selectTagIndex) {
                return <TouchableOpacity style={[styles.centerView, {marginLeft:marginLeft, height:Display.w1(36)}]} onPress={press.onPress(this.btnSortTag, data.index)}>
                    <TextView style={{fontSize:16, color:'#ffffff', fontWeight:'500'}}>{item.name}</TextView>
                    <View style={[styles.absolute, {bottom:0, width:Display.w1(20), height:Display.w1(4), borderRadius:5, backgroundColor:"#ffffff"}]}/>
                </TouchableOpacity>
            }else{
                return <TouchableOpacity style={[styles.center, {marginLeft:marginLeft, height:Display.w1(36)}]} onPress={press.onPress(this.btnSortTag, data.index)}>
                    <TextView style={{fontSize:14, color:'#ffffff'}}>{item.name}</TextView>
                </TouchableOpacity>
            }
        }
    }

    _keyExtractor=(item, index)=>{
        return "recommend"+index;
    }

    _keyTagExtractor=(item, index)=>{
        return "tag"+index;
    }

    openDetail = (data) => {
        if(data.userId && data.code){
            util.QueryEnterpriseLiveBroadcastList(data,0);
        }
    }

    item = (data)=>{
        var item = data.item;
        if(!item){
            return null;
        }
        let marginLeft = (data.index + 1) % 2 == 0 ? Display.w1(7) : Display.w1(16);
        let marginTop = data.index < 2 ? Display.w1(16) : Display.w1(8);
        return(
            <View style={{marginTop:marginTop, marginLeft:marginLeft}}>
                <MerchantLivesPageItem data={item} onPress={this.openDetail}/>
            </View>
        )

    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.isRefreshing || this.isLoadMore || !this.more){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    //刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.isRefreshing){
            return;
        }
        this.load();
        this.initTagList();
    }
    _onLayout =(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
        //this.topHeight = height;
        this.setState({topHeight:height});
    }

    renderView =()=> {
        var str = this.isLoadMore ? "正在加载" : ""
        let more = this.more && this.state.list.length > 0 ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : null;
        let noData = <View style={[styles.centerView,{width:constant.WINDOW.width,padding:8}]}>
            <TextView style={{fontSize:12, color:'#D8D8D8'}}>没有更多数据了</TextView>
        </View>
        return(
            <View style={[styles.container]}>
                <View style={{height:Display.w1(152)}}>
                    <Image source={require('../img/mainhome/live_bg.png')} style={[styles.absolute, {top:0, width:constant.WINDOW.width, height:Display.w1(152)}]}/>
                    <View style={[styles.line, styles.centerView, {width:constant.WINDOW.width, marginTop:Display.w1(44), height:Display.w1(44)}]}>
                        <TouchableOpacity onPress={()=>{this.exitView()}} style={[styles.absolute,styles.middle,{left:0, paddingLeft:Display.w1(16),paddingRight:Display.w1(20)}]}>
                            <Image style={{tintColor:"#ffffff",width:Display.w1(10),height:Display.w1(16)}} source={require("../img/merchant/back.png")}></Image>
                        </TouchableOpacity>
                        <TextView style={{fontSize:17, color:'#fff'}}>直播</TextView>
                    </View>
                    <View style={[styles.center, {height:Display.w1(36)}]}>
                        <FlatList
                            ref={scrollView => this.tagTopList = scrollView}
                            renderItem={this.flatListItem}
                            data={this.state.tagCodes}
                            keyExtractor={this._keyTagExtractor}
                            removeClippedSubviews={true}
                            scrollEventThrottle={50}
                            horizontal={true}
                            showsHorizontalScrollIndicator={false}
                        />
                    </View>
                </View>
                <View style={{flex:1, backgroundColor:'#fff', marginTop:-Display.w1(16),marginBottom:Display.w1(15), borderTopLeftRadius:16, borderTopRightRadius:16}}>
                    <FlatList
                        renderItem={this.item}
                        data={this.state.list}
                        keyExtractor={this._keyExtractor}
                        //horizontal={true}
                        numColumns={2}
                        ListFooterComponent ={
                            !more && this.state.list.length > 0 ?
                                <View>{noData}</View>:<View>{more}</View>

                        }
                        ListEmptyComponent={
                            <TouchableOpacity style={[styles.centerView]}>
                                {
                                    this.state.status != 'loading' ?
                                        <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>:null
                                }

                            </TouchableOpacity>
                        }
                        showsHorizontalScrollIndicator={false}
                        refreshControl={
                            <RefreshControl
                                refreshing={this.isRefreshing}
                                onRefresh={this._onRefresh.bind(this)}
                            />
                        }
                        onScroll={this._onScroll.bind(this)}
                        scrollEventThrottle={50}
                    />
                </View>
            </View>
        );
    }


    render(){
        return(
            <MultiView status={this.state.status} renderContentView={this.renderView} />
        )

    }

}

export default MerchantLivesPage;