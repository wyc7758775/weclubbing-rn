'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View, Image, TouchableOpacity, Platform, ListView, Dimensions, BackHandler, ScrollView,RefreshControl,
    DeviceEventEmitter, FlatList} from 'react-native';

import LinearGradient from "react-native-linear-gradient";

import styles from "../core/styles";
import NavView from '../core/NavView';
import Display from "../core/Display";
import api from "../core/api";
import press from "../core/press";

import FooterView from "../component/FooterView";
import TitleBar from "../component/TitleBar";

import MerchantDragonListItem from "../MerchantDragonListItem";
import TextView from "../component/TextView";
import NomalEmpty from "../empty/NomalEmpty";
import util from "../core/util";

//特价商品列表
class SpecialOfferEventPage extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            list:[],    //商品list
            typeList:[],    //分类list
            shareShow:false,
            typeCode:null,      //玩法
            categoryCode:null,      //活动分组选择
            isStaff:false,
        }
        this.pageIndex = 0;
        this.pageLimit = 20;
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;
    }

    componentDidMount() {
        // this.loadEventTypeList();
        this.load();
    }

    componentWillUnmount() {
    }

    //分类列表
    loadEventTypeList = () => {
        if (this.code) {
            var params = {};
            params.storeCode = this.code;
            params.countEvent = 0;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.productStatuses = JSON.stringify([1]);
            if(this.state.isStaff){
                params.typeCodes = JSON.stringify(['original','inreward','universalRebate']);
            }else{
                params.typeCodes = JSON.stringify(['original','universalRebate']);
            }
            api.eventType_eventTypeListget(params, this.loadEventTypeListSuccess, this.loadEventTypeListError);
        }
    }

    loadEventTypeListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({typeList:data.typeList});
        }
    }

    loadEventTypeListError = (status, resultCode, message, data) => {
    }

    load = (data) => {
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 0;

        this.loadEventsApi();
    }

    loadMore = () => {
        if(!this.more){
            return;
        }
        if (this.isLoadMore){
            return;
        }

        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }

        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;

        this.loadEventsApi();
    };

    loadEventsApi = () => {
        var params = {};
        params.pageIndex = this.pageIndex;
        params.pageLimit = this.pageLimit;
        api.eventFastSpecialPage(params, this.eventPageSuccess, this.eventPageError);
    }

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
            var status = 'content';
            this.setState({list:list, status:status});
            if(this.FooterView){
                this.FooterView.setEnd(!this.more);
            }
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            if(this.FooterView){
                this.FooterView.setEnd(!this.more);
            }
        }
        this.setState({status:'content'});
    };

    eventPageError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setEnd(!this.more);
        }
        this.setState({status:'content'});
    };

    openDetail = (data) =>{
        if(data && data.code){
            //内部活动需要传递code过去
            const { code, typeCode } = data
            let name = util.judgeIsEstate(data.product.typeCode)
            let options = {
                eventCode: data.code,
            }

            let externData = data.product.typeCode === 'estate'?  {
                eventCode: code,
                typeCode: typeCode,
                navigation:this.props.navigation
            }: {navigation:this.props.navigation}

            if(data.merchant){
                util.touchRouterWechat(data.merchant.code, 'event', externData);
            }else{
                if (Platform.OS === 'ios') {
                    this.props.navigation.push(name,Object.assign(options, externData))
                }else {
                    this.openView(name, Object.assign(options, externData))
                }
            }
        }
    }

    onPressShare = (data) => {
        this.productData = data;
        this.setState({shareShow: true});
    }

    //刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.isRefreshing){
            return;
        }

        this.loadEventTypeList();
        this.load();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        if (this.isLoadMore || !this.more || this.isRefreshing) {
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if (y + height >= contentHeight - 20) {
            this.loadMore();
        }
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    openAllTypes = () => {
        if (this.code) {
            var params = {};
            params.storeCode = this.code;
            params.countEvent = 1;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.productStatuses = JSON.stringify([1]);
            if(this.state.isStaff){
                params.typeCodes = JSON.stringify(['original','inreward','universalRebate']);
            }else{
                params.typeCodes = JSON.stringify(['original','universalRebate']);
            }
            this.openView('MerchantCardCategorySelectPage', {merchantCode:this.code, onPressItemFunc:this.changeEventType, eventTypeParams:params, bShowAllCategory:true})
        }
    }

    changeEventType =(code)=>{
        this.setState({categoryCode:code}, ()=>{
            var index = 0;
            for (var i = 0; i < this.state.typeList.length; i++) {
                if (code == this.state.typeList[i].code) {
                    index = i + 1;
                    break;
                }
            }
            if (this.categoryScrollView) {
                try {
                    var params = {};
                    params.animated = true;
                    params.index = index;
                    params.viewPosition = 0;
                    this.categoryScrollView.scrollToIndex(params);
                }catch (e) {

                }
            }
            this.load();
        });
    }

    flatListCategoryItem = (data) =>{
        var item = data.item;
        if (item.code == null) {
            var bAllSelect = this.state.categoryCode === null;
            return (
                <TouchableOpacity style={[styles.centerView, {height:Display.w1(28), width: Display.w1(130), minWidth: Display.w1(72), marginRight:Display.w1(12), paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:14,
                    backgroundColor:bAllSelect ? global_mainColor.mainColor : "#ffffff",
                }]} onPress={press.onPress(this.changeEventType, null)}>
                    <TextView style={{fontSize:12, color: bAllSelect ? "#ffffff" : "#202020"}} numberOfLines={1}>全部商品</TextView>
                </TouchableOpacity>
            );
        }else {
            let bSelect = this.state.categoryCode == item.code;
            return (
                <TouchableOpacity style={[styles.centerView, {height:Display.w1(28), width: Display.w1(130), minWidth: Display.w1(72), paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:14,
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
                          if (ref) {
                              this.categoryScrollView = ref
                          }
                      }}
            />
        );
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    getItem = (data) =>{
        let d = data.item;
        let index = data.index;
        return(
            <View style={{overflow: 'hidden', marginLeft:(index + 1) % 2 == 0 ? Display.w1(7) : Display.w1(16), marginTop: index < 2 ? Display.w1(16) : Display.w1(8)}}>
                <MerchantDragonListItem data={d} onPressShare={this.onPressShare} openDetail={this.openDetail}/>
            </View>
        )
    }

    footView=()=>{
        if (this.state.list && this.state.list.length == 0) {
            return null;
        }

        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    renderContentView = () => {
        return (
            <FlatList
                removeClippedSubviews={true}
                ListFooterComponent={this.footView}
                ListEmptyComponent={()=>{
                    return(
                        <NomalEmpty noticeString={"努力加载完成，但列表空空如也"}/>
                    )
                }}
                refreshControl={
                    <RefreshControl
                        refreshing={this.isRefreshing}
                        onRefresh={this._onRefresh.bind(this)}
                    />
                }
                onScroll={this._onScroll.bind(this)}
                numColumns={2}
                keyExtractor={this._keyExtractor}
                data={this.state.list}
                renderItem={this.getItem}/>
        );
    }

    render() {
        return (
            <View style={{flex:1, backgroundColor:'#F6F6F6'}}>
                <TitleBar leftView={this.getBackView()} titleView={'特价商品'} titleHeight={Display.w1(44)}/>
                {/*{*/}
                    {/*this.state.typeList.length > 0 ?*/}
                        {/*<View style={{marginLeft:Display.w1(16), marginRight:Display.w1(16), marginVertical:Display.w1(13)}}>*/}
                            {/*{this.renderTypeScrollView()}*/}
                            {/*<TouchableOpacity style={[styles.absolute, {right:0}]} activeOpacity={1}*/}
                                {/*onPress={press.onPress(this.openAllTypes)}*/}
                            {/*>*/}
                                {/*<LinearGradient colors={["rgba(255, 255, 255, 0)", "rgba(246, 247, 248, 1)"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}*/}
                                                {/*style={[styles.bottom, styles.center, {height:Display.w1(28), width:Display.w1(56)}]}*/}
                                {/*>*/}
                                    {/*<Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('../img/icon/allType.png')}/>*/}
                                {/*</LinearGradient>*/}
                            {/*</TouchableOpacity>*/}
                        {/*</View>*/}
                        {/*:null*/}
                {/*}*/}
                {this.renderContentView()}
            </View>
        );
    }
}

export default SpecialOfferEventPage;
