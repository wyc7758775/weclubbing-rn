"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    Platform,
    Dimensions,
    FlatList,
    RefreshControl,
    BackHandler
} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import press from "../core/press";
import NavView from "../core/NavView";
import MultiView from "../component/multiview";
import ButtonText from "../component/ButtonText";
import PopupTips from "../component/PopupTips";
import TextView from "../component/TextView";
import ApplicationAgencyItem from "./ApplicationAgencyItem";
import constant from "../core/constant";
//import AnalyticsUtil from "../AnalyticsUtil";
import NomalEmpty from "../empty/NomalEmpty";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;


class MerchantsChannelApplicationAgency extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
            list:[],
        }
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
    }

    componentDidMount() {
        this.load();
    }
    componentWillUnmount(){
    }

    load = () => {
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 0;
        if (api.d.user) {
            var params = {
                pageIndex:this.pageIndex,
                pageLimit:this.pageLimit,
                storeCode:api.d.user.merchantCode,
                statuses:JSON.stringify([1]),
            };

            api.productAgentStorePage(params, this.loadSuccess, this.loadError);
            this.setState({status:'loading'});
        }
    }

    loadMore = () => {
        if (!this.more) {
            return;
        }
        if (this.isLoadMore) {
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;

        if (api.d.user) {
            var params = {
                pageIndex:this.pageIndex,
                pageLimit:this.pageLimit,
                storeCode:api.d.user.merchantCode,
                statuses:JSON.stringify([1]),
            };
            api.productAgentStorePage(params, this.loadSuccess, this.loadError);

            this.setState({status:'loading'});
        }
    }

    loadSuccess =(status, resultCode, message, data)=> {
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
            this.setState({list:list, status:'content'});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
        }
    }

    loadError =(status, resultCode, message, data)=> {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    }

    //上拉刷新
    _onRefresh(){
        if(this.state.isLoadMore){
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

    selectImage = (url) => {
        if (url) {
            this.openView("MediaPageView",{list:[url], index:0});
        }
    }

    selectVideo = (data) => {
        if (data) {
            this.openView('MineLearningWordPlayerPage', {source:{uri:data.url}, icon:data.icon, titleStr:data.titleStr});
        }
    }

    agentAcceptAll = (agentCode) => {
        if (api.d.user) {
            if (this.tipTips) {
                //操作埋点
                //AnalyticsUtil.eventCount('business_push_acceptagent');

                this.tipTips.show("提示",
                    "是否全部接受代理",
                    "取消",
                    "确定",
                    () => {
                        var params = {};
                        params.agentCode = agentCode;
                        params.storeCode = api.d.user.merchantCode;
                        api.productAgentAcceptAll(params, this.productAgentAcceptAllSuccess, this.productAgentAcceptAllError);
                        this.setState({status: 'loading'});
                    },
                    () => {
                        this.tipTips.close();
                    });
            }
        }
    }

    productAgentAcceptAllSuccess =(status, resultCode, message, data)=> {
        Toast.show('代理成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('productAgentSuccess');
        this.load();
        this.setState({status:'content'});
    }

    productAgentAcceptAllError =(status, resultCode, message, data)=> {
        Toast.show('代理失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    }

    agentRefuseAll = (agentCode) => {
        if (api.d.user) {
            if (this.tipTips) {
                //操作埋点
                //AnalyticsUtil.eventCount('business_push_refuseagent');

                this.tipTips.show("提示",
                    "是否全部拒绝代理",
                    "取消",
                    "确定",
                    ()=>{
                        var params = {};
                        params.agentCode = agentCode;
                        params.storeCode = api.d.user.merchantCode;
                        api.productAgentRejectAll(params, this.productAgentRefuseAllSuccess, this.productAgentRefuseAllError);
                        this.setState({status:'loading'});
                    },
                    ()=>{
                        this.tipTips.close();
                    });
            }
        }
    }

    productAgentRefuseAllSuccess =(status, resultCode, message, data)=> {
        Toast.show('拒绝代理成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('productAgentSuccess');
        this.load();
        this.setState({status:'content'});
    }

    productAgentRefuseAllError =(status, resultCode, message, data)=> {
        Toast.show('拒绝代理失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    }

    flatListItem=(data)=>{
        var item = data.item;
        return(
            <ApplicationAgencyItem data={item} onPressAcceptAll={this.agentAcceptAll} onPressRefuseAll={this.agentRefuseAll}/>
        )
    }

    _keyExtractor=(item, index)=>{
        return index;
    }

    renderContentView = () => {

        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : <View style={{height:Display.w1(20)}}/>;

        return (
            <View style={[styles.container,{backgroundColor:'#f4f4f4'}]}>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent ={more}
                    ListEmptyComponent={
                        <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
                    }
                    ref={scrollView => this.scrollView = scrollView}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                />
                <PopupTips ref={(ref)=>{this.tipTips=ref;}}/>
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
}
export default MerchantsChannelApplicationAgency;