'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, ListView, TouchableOpacity, Image, ScrollView, DeviceEventEmitter, RefreshControl} from 'react-native';

import { TabNavigator } from 'react-navigation';

import press from "../core/press";
import api from "../core/api";
import styles from "../core/styles";
import NavView from '../core/NavView';
import Display from '../core/Display';
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview/index";
import ButtonText from "../component/ButtonText";

import MerchantDragonListItem from "../MerchantDragonListItem";
import constant from "../core/constant";
import TextView from "../component/TextView";
import ShareMerchantProduct from "../ShareMerchantProduct";
import IndustryConstant from "../industry/IndustryConstant";
import NomalEmpty from "../empty/NomalEmpty";

class SearchProduct extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
            list:[],
            shareShow:false,
        }

        this.productData = null;
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;

        this.Product = null;
        var params = this.props.navigation.state.params;
        if (params && params.Product != null && params.Product != undefined){
            this.Product = params.Product;
        }
        this.screenH = constant.WINDOW.height - Display.w1(100);
    }

    componentDidMount() {
        this.listenerSearch = DeviceEventEmitter.addListener('search',this.searchEvent);
        this.load();
    }
    componentWillUnmount(){
        // 移除监听
        this.listenerSearch.remove();
    }

    load=()=>{
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 0;

        var eventParams = {};
        eventParams.pageIndex = this.pageIndex;
        eventParams.pageLimit = this.pageLimit;
        eventParams.keyword = api.d.search;
        eventParams.sortType = "weight";
        eventParams.sortOrder = 'desc';
        eventParams.tagCodes = IndustryConstant.ROOT_TAG ? JSON.stringify([IndustryConstant.ROOT_TAG]) : null;
        api.eventFastPageBefore(eventParams, this.eventPageSuccess, this.eventPageError);
        this.setState({status:'content'});
    }
    loadMore = () => {
        if(!this.more){
            return;
        }
        if (this.isLoadMore){
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;

        var eventParams = {};
        eventParams.pageIndex = this.pageIndex;
        eventParams.pageLimit = this.pageLimit;
        eventParams.keyword = api.d.search;
        eventParams.sortType = "weight";
        eventParams.sortOrder = 'desc';
        eventParams.tagCodes = IndustryConstant.ROOT_TAG ? JSON.stringify([IndustryConstant.ROOT_TAG]) : null;
        api.eventFastPageBefore(eventParams, this.eventPageSuccess, this.eventPageError);
        this.setState({status:'content'});
    };
    eventPageSuccess = (status, resultCode, message, data) => {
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
            if(list.length == 0){
                this.setState({list:list, status:'nothing'});
            }else{
                this.setState({list:list, status:'content'});
            }

        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
        }
    };

    eventPageError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    }

    searchEvent = (e) => {
        this.load();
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

    onPressShare =(data)=>{
        this.productData = data;
        this.setState({shareShow:true});
    }

    renderView = () =>{
        var listProduct = [];
        var arrLine = [];
        for (var i = 0; i < this.state.list.length;) {
            var arrLine = [];
            for (var j = 0; j < 2; j++) {
                if (!this.state.list[i]) {
                    i++;
                    break;
                }
                arrLine.push(<MerchantDragonListItem onPressShare={this.onPressShare} key={j} data={this.state.list[i]}/>);
                if (j == 0) {
                    arrLine.push(<View key={'j'+j} style={styles.flex}/>);
                }
                i++;
            }
            var lineView =  <View key={i} style={[styles.line, {paddingLeft:Display.w1(15), paddingRight:Display.w1(15), marginBottom:Display.w1(20)}]}>
                {
                    arrLine
                }
            </View>
            listProduct.push(lineView);
        }

        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : null;

        return (
            <ScrollView
                refreshControl={
                    <RefreshControl
                        refreshing={this.isRefreshing}
                        onRefresh={this._onRefresh.bind(this)}
                    />
                }
                onScroll={this._onScroll.bind(this)}
                removeClippedSubviews={true}
            >
                <View style={{height:10}}></View>
                {
                    this.state.status == "nothing" ?
                        <NomalEmpty noticeString={'努力搜索完成，但列表空空如也'}/>:null
                }

                {
                    listProduct
                }
                {
                    more
                }

            </ScrollView>
        );
    }
    _onContainLayout =(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.screenH = height;
    }

    render() {
        //分享参数
        var title = this.productData ? this.productData.title :"商品名称";
        var infoContent = this.productData? this.productData.description :"商品详情";
        var shareImg = '';
        if(this.productData && this.productData.fileJson){
            try{
                var file = JSON.parse(this.productData.fileJson)
                shareImg = file.illustration[0];
            }catch (e) {
            }
        }

        return (
            <View onLayout={this._onContainLayout} style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                {this.Product ? <TitleBar leftView={this.getBackView()} titleView={'相关商品'}/>:null}
                <MultiView status={this.state.status}  renderContentView={this.renderView} />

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

export default SearchProduct;
