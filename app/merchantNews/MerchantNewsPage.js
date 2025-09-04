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
import TitleBar from "../component/TitleBar";

import constant from "../core/constant";
import TextView from "../component/TextView";
import * as util from "../core/util";
import FooterView from "../component/FooterView";
import NomalEmpty from "../empty/NomalEmpty";
import MerchantNewsItem from "./MerchantNewsItem";

//企业动态页
class MerchantNewsPage extends NavView {

    constructor(props) {
        super(props);
        this.merchantCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantCode)
        {
            this.merchantCode = this.props.navigation.state.params.merchantCode;
        }
        this.state = {
            status:'content',
            list:[],
            tagCodes:[],//分类数组
            selectTagIndex:0,//分类index
            scrollToItemIndex:0,//当前滑动到的item
        }
        this.pageIndex = 1;
        this.pageLimit = 20;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;

        this.refNewsItemMap = {};
    }

    componentDidMount() {
        this.listenerDel = DeviceEventEmitter.addListener('merchantNewDel', this.newDelEvent);
        this.listenerLoad = DeviceEventEmitter.addListener('merchantNewReLoad', this.load);
        this.load();
    }
    componentWillUnmount(){
        // 移除监听
        this.listenerDel.remove();
        this.listenerLoad.remove();
    }

    loadTagList = () => {
        api.taskTagMerchantList(this.infoTagsSuccess, this.infoTagsError);
    };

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

    //获取商家分类end
    load=()=>{
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 1;
        this.loadApi();
    }

    loadMore = () => {
        if(this.more){
            return;
        }
        if (this.isLoadMore){
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;

        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }
        this.loadApi();
    };

    loadApi = () => {
        var newParams = {};
        newParams.pageIndex = this.pageIndex;
        newParams.pageLimit = this.pageLimit;
        newParams.scope = 'merchant';
        newParams.includePlatform = true;
        newParams.setMerchant = true;
        newParams.merchantCode = this.merchantCode;
        newParams.hidden = 1;
        api.bizUserMerchantNewPage(newParams, this.merchantNewSuccess, this.merchantNewError);
        // this.setState({status:'loading'});
    }

    merchantNewSuccess = (status, resultCode, message, data) => {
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
        Toast.show("获取动态列表失败！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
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

    newsItemShowMore = (id) => {
        for (var key in this.refNewsItemMap) {
            if (key !== id && this.refNewsItemMap[key] && this.refNewsItemMap[key].IsShowMorePop()) {
                this.refNewsItemMap[key].closeMorePop();
            }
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

    footView=()=>{
        return(
            <FooterView ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    renderView = () =>{
        var headView = <View style={{height:10}}/>

        return (
            <View style={{flex:1, backgroundColor:"#f4f4f4"}}>
                {
                    this.state.list.length > 0?
                        <FlatList
                            ListHeaderComponent={headView}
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
            </View>
        );
    }
    render() {
        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={'最新动态'}/>
                <MultiView status={this.state.status} renderContentView={this.renderView} />
            </View>
        );
    }
}

export default MerchantNewsPage;
