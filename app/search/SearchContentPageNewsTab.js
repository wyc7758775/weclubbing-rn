'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, ScrollView, TouchableOpacity, DeviceEventEmitter, RefreshControl, Image} from 'react-native';

import api from "../core/api";
import styles from "../core/styles";
import NavView from '../core/NavView';

import MultiView from "../component/multiview/index";
import ButtonText from "../component/ButtonText";
import Divider from "../component/Divider";

import MerchantNewsItem from "../merchantNews/MerchantNewsItem";
import * as Display from "../core/Display";
import * as util from "../core/util";
import IndustryConstant from "../industry/IndustryConstant";
import NomalEmpty from "../empty/NomalEmpty";

class SearchContentPageNewsTab extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
            list:[],
            shareId:null,
            shareTitleStr:'',
            ShareDescription:'',
            ShareImage:null,
        }
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.refNewsItemMap = {};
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

        var newParams = {};
        newParams.pageIndex = this.pageIndex;
        newParams.pageLimit = this.pageLimit;
        newParams.searchValue = api.d.search;
        newParams.tagCodeBig = IndustryConstant.ROOT_TAG;
        newParams.hidden = 1;
        newParams.setMerchant = true;
        api.bizUserMerchantNewPage(newParams, this.merchantNewSuccess, this.merchantNewError);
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

        var newParams = {};
        newParams.pageIndex = this.pageIndex;
        newParams.pageLimit = this.pageLimit;
        newParams.searchValue = api.d.search;
        newParams.tagCodeBig = IndustryConstant.ROOT_TAG;
        newParams.setMerchant = true;
        newParams.hidden = 1;
        api.bizUserMerchantNewPage(newParams, this.merchantNewSuccess, this.merchantNewError);
        this.setState({status:'content'});
    };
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

    merchantNewError = (status, resultCode, message, data) => {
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

    renderView = () =>{
        var listDynamic = [];
        for (var i = 0; i < this.state.list.length; i++) {
            let index = i;
            let id = this.state.list[i].id;
            listDynamic.push(
                <View style={{marginLeft:Display.w1(16), marginBottom:Display.w1(12)}} key={index}>
                    <MerchantNewsItem data={this.state.list[index]} bShowBuyButton={true}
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

        var str = this.isLoadMore ? "正在加载" : ""
        let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : null;

        return (
            <View style={{flex:1}}>
                <ScrollView style={{backgroundColor:"#f4f4f4", flex:1}}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    removeClippedSubviews={true}
                    onScroll={this._onScroll.bind(this)}
                >
                    {
                        this.state.status == "nothing" ?
                            <NomalEmpty noticeString={'搜索完成，但列表空空如也'}/>:null
                    }
                    <View style={{height:Display.w1(12)}}/>
                    {
                        listDynamic
                    }
                    {
                        more
                    }
                </ScrollView>
            </View>
        );
    }
    render() {
        return (
            <View style={{flex:1}}>
                <MultiView status={this.state.status}  renderContentView={this.renderView} />
            </View>
        );
    }
}

export default SearchContentPageNewsTab;
