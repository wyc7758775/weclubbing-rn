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
    FlatList,
    Platform,
    Dimensions,
    ScrollView,
    RefreshControl,
    BackHandler} from 'react-native';

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import press from "../core/press";
import NavView from "../core/NavView";
import util from "../core/util";
import UserView from "../core/UserView";
import ChannelSalesSourceItem from "./ChannelSourceManagement/ChannelSalesSourceItem";

import constant from "../core/constant";
import VideoCache from "../component/VideoCache";
import FitImage from "../FitImage";
import Divider from "../component/Divider";
import ImageCache from "../component/ImageCache";
import TitleBar from "../component/TitleBar";
import ArrowRight from "../component/ArrowRight";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import ButtonText from "../component/ButtonText";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;


class MerchantsChannelSourceEnd extends NavView {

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

        var params = {
            pageIndex:this.pageIndex,
            pageLimit:this.pageLimit,
            statuses:JSON.stringify([-1]),
        };
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 0;
        }
        api.productPage(params, this.loadSuccess, this.loadError);
        this.setState({status:'loading'});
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

        var params = {
            pageIndex:this.pageIndex,
            pageLimit:this.pageLimit,
            statuses:JSON.stringify([-1]),
        };
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 0;
        }
        api.productPage(params, this.loadSuccess, this.loadError);
        this.setState({status:'loading'});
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

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    flatListItem=(data)=>{
        if (data) {
            var item = data.item;

            return (
                <View key={data.index}>
                    <ChannelSalesSourceItem data={item}/>
                </View>
            );
        }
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
                          refreshControl={
                              <RefreshControl
                                  refreshing={this.isRefreshing}
                                  onRefresh={this._onRefresh.bind(this)}
                              />
                          }
                          ListFooterComponent ={more}
                          onScroll={this._onScroll.bind(this)}
                />
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
}
export default MerchantsChannelSourceEnd;
