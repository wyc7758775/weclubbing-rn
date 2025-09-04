'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import PropTypes from 'prop-types';

import {
    View, Image, TouchableOpacity, FlatList, DeviceEventEmitter, Clipboard
} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import NavView from '../core/NavView';
import api from "../core/api"
import util from "../core/util"
import press from "../core/press"
import Display from "../core/Display";
import NomalEmpty from "../empty/NomalEmpty";

import FooterView from "../component/FooterView";
import TextView from "../component/TextView";

import MerchantNewsItem from "../merchantNews/MerchantNewsItem";
import ArrowDown from "../component/ArrowDown";
import ArrowUp from "../component/ArrowUp";
import MerchantProductSourcePage from "./MerchantProductSourcePage";
import TitleBar
    from "../component/TitleBar";
import MultiView
    from "../component/multiview";

//合伙人动态列表
class MerchantNewsList extends NavView {

    constructor(props) {
        super(props);

        this.merchantCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantCode)
        {
            this.merchantCode = this.props.navigation.state.params.merchantCode;
        }

        this.state = {
            showIntro:false,        //收起简介
            status:'content',
            list:[],
        };

        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;

        this.bInitData = false;
        this.bShow = this.props.bShow;
        this.refNewsItemMap = {};
    }

    componentDidMount() {
        this.listenerTypeDel = DeviceEventEmitter.addListener('merchantNewReLoad', ()=>{this.load(true)});
        this.initData();
    }

    componentWillUnmount() {
        this.listenerTypeDel.remove();
    }

    initData = () => {
        this.load();
    }

    load = () => {
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 1;
        this.loadApi();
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

        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }
        this.loadApi();
    };

    loadApi = () => {
        let newParams = {};
        newParams.pageIndex = this.pageIndex;
        newParams.pageLimit = this.pageLimit;
        newParams.includePlatform = true;
        newParams.setMerchant = true;
        newParams.merchantCode = this.merchantCode;
        this.setState({status:'loading'});
        api.bizUuserMerchantNewsPageClerk(newParams, this.merchantNewSuccess, this.merchantNewError);
    }

    merchantNewSuccess = (status, resultCode, message, data) => {
        if (data) {
            let list = this.state.list;
            if (data && data.list) {
                if(data.index <= 1) {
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
            this.setState({list:list,status:'content'});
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
        this.setState({status:'content'});
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
        Toast.show("获取动态列表失败！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    flatFootView=()=>{
        if (this.state.list && this.state.list.length == 0) {
            return null;
        }

        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    newsItemShowMore = (id) => {
        for (let key in this.refNewsItemMap) {
            if (key !== id && this.refNewsItemMap[key] && this.refNewsItemMap[key].IsShowMorePop()) {
                this.refNewsItemMap[key].closeMorePop();
            }
        }
    }

    renderItem = (item) => {
        if (item) {
            let id = item.item.id;
            return (
                <View key={'dy'+item.index} style={{marginTop:Display.w1(12), marginLeft:Display.w1(16)}}>
                    <MerchantNewsItem data={item.item} bShowBuyButton={true}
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
    }

    //列表的key
    _keyExtractor = (item, index) => ("dym"+item.id+ "index"+index);

    //上拉刷新
    _onRefresh(){
        if(this.isLoadMore || this.isRefreshing){
            return;
        }
        this.reLoad();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.isLoadMore || !this.more  ||this.isRefreshing){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    renderView =()=>{
        return (
            <FlatList
                ListFooterComponent={this.flatFootView}
                ListEmptyComponent={() => {
                    return (
                        <View style={[styles.container,{backgroundColor: '#f6f6f6'}]}>
                            {
                                this.state.list && this.state.list.length == 0 && this.state.status == 'content' ?
                                    <NomalEmpty noticeString={"努力加载完成，但列表空空如也"}/> : null
                            }
                        </View>
                    )
                }}
                renderItem={this.renderItem}
                data={this.state.list}
                keyExtractor={this._keyExtractor}
                showsVerticalScrollIndicator={false}
                scrollEventThrottle={50}
                onScroll={this._onScroll.bind(this)}
            />
        )
    }

    render() {
        return (
            <View style={[styles.container,{backgroundColor: '#f6f6f6'}]}>
                <TitleBar leftView={this.getBackView()} titleView={'合伙人动态'}/>
                <MultiView status={this.state.status} renderContentView={this.renderView} />
            </View>
        );
    }

}

export default MerchantNewsList;
