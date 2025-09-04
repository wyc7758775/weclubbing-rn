/**
 *
 Sample React Native App
 *

 https://github.com/facebook/react-native
 *
 @flow
 */

import React,{ Component} from 'react';
import PropTypes from 'prop-types';

import {View,FlatList,TouchableOpacity,RefreshControl,Image,Platform,Dimensions,DeviceEventEmitter} from 'react-native';

import press from "../core/press";
import api from "../core/api";
import styles from "../core/styles";
import NavView from '../core/NavView';
import TitleBar from "../component/TitleBar";
import MainHomeCity from "../MainHomeCity";
import Display from '../core/Display';
import util from "../core/util";

import SearchBar from "./SearchBar";
import constant from "../core/constant";
import MerChantBankListItem from "../MerChantBankListItem";
import TextView from "../component/TextView";
import ArrowDown from "../component/ArrowDown";
import FooterView from "../component/FooterView";
import Divider from "../component/Divider";

//import fs from 'react-native-fs';

class SearchMerchantOnly extends NavView {

    constructor(props)
    {
        super(props);

        this.state = {
            list:[],
            city:api.d.city,
            isRefreshing: false,
        };

        this.pageLimit = 10;
        this.pageIndex = 1;
        this.more = false;
        this.isLoadMore = false;
    }

    componentDidMount() {
        this.listenerCity = DeviceEventEmitter.addListener('citySelected',this.cityEvent);
    }

    componentWillUnmount(){
        // 移除监听
        this.listenerCity.remove();
    }

    cityEvent=(e)=>{
        this.merchantCityId = api.d.city ? api.d.city.id:1;
    }

    load = () => {
        if (this.state.isRefreshing){
            return;
        }
        this.setState({
            isRefreshing:true, list:[]
        });
        this.pageIndex = 0;
        var city = api.d.searchCity ? api.d.searchCity : api.d.city;
        api.merchantFilterList('country', null, this.pageIndex*this.pageLimit, this.pageLimit, api.d.search, city ? city.id : 1, this.loadSuccess, this.loadError);
    };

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
        this.isLoadMore = true;
        this.pageIndex = this.pageIndex + 1;
        var city = api.d.searchCity ? api.d.searchCity : api.d.city;
        api.merchantFilterList('country', null, this.pageIndex*this.pageLimit, this.pageLimit, api.d.search, city ? city.id : 1, this.loadMoreSuccess, this.loadError);
    };

    loadSuccess = (status, resultCode, message, data) => {
        var list = [];
        if (data) {
            list = data;
        }
        this.more = data.length == this.pageLimit;
        if(this.FooterView){
            this.FooterView.setEnd(!this.more);
        }
        this.setState({status:'content', list : list, isRefreshing:false});
        this.isLoadMore = false;
    };

    loadMoreSuccess = (status, resultCode, message, data) => {
        var list = this.state.list;
        if(!list){
            list = [];
        }
        if (data) {
            var arr = [];
            list = list.concat(arr);
        }

        this.more = data.length == this.pageLimit;
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(!this.more);
        }
        this.setState({status:'content', list:list, isRefreshing:false});
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status:'error', isRefreshing:false});
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
    };

    reload=()=>{
        this.load();
    }

    //上拉刷新
    _onRefresh(){
        if(this.state.isRefreshing){
            return;
        }
        this.reload();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.state.isRefreshing || this.isLoadMore){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }
    search = (value) => {
        if(value == null)return;
        value = value.trim();
        if(value.length == 0)return;
        let list = api.d.searchRecords;
        if(!list){
            list = [];
        }
        var l = [];
        if(!list.includes(value)){
            l.push(value);
        }
        for(var i = 0; i < 11 && i < list.length; i ++){
            l.push(list[i]);
        }
        api.save('searchRecords',l);
        api.d.search = value;
        api.d.searchCity = this.state.city;
        this.load();
    }

    selectRegion = () =>{
        this.openView('CitySelect',{onSelect:this.selectCity});
    };

    selectCity = (city) => {
        if(city){
            this.setState({city:city});
        }
    };
    footView=()=>{
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }
    _keyExtractor=(item, index)=>{
        return "index"+item.id;
    }

    select = (item) => {
        if(item){
            //this.openView("GuideRealEstate",{userId:item.userId, code:item.code});
            util.touchRouterWechat(item.code,'home',  {userId: item.userId, code: item.code});
        }
    };

    flatListItem=(data)=>{
        var item = data.item;
        if(item){
            return(
                <View style={{marginTop:data.index == 0 ? Display.w1(12) : Display.w1(8)}}>
                    <MerChantBankListItem key={'a' + item.id} margin={Display.w(40)} onPress={this.select} data={item} />
                </View>
            )
        }
    }

    render () {
        var rigthView = <TouchableOpacity onPress={this.exitView} style={[styles.line,styles.middle, {paddingRight:Display.w1(15)}]}>
            <TextView style={[styles.fontNomal14]}>取消</TextView>
        </TouchableOpacity>

        return (
            <View style={{backgroundColor: '#f6f6f6', flex: 1}}>
                <TitleBar dividerHeight={0}
                          leftView={ <TouchableOpacity onPress={press.onPress(this.selectRegion)} style={[styles.line,styles.middle,{width:Display.w1(80),paddingLeft:Display.w1(16)}]}>
                              <TextView numberOfLines={1} ellipsizeMode={"tail"} style={[styles.fontDeep14,styles.paddingRight4]}>{this.state.city ? this.state.city.name : "选择"}</TextView>
                              <ArrowDown width={10} height={6} stroke={"#323232"}/>
                          </TouchableOpacity>}
                          titleView={<View style={[styles.padding4, {width:constant.WINDOW.width - 150, height:Display.w1(36)}]}><SearchBar search={this.search}/></View>}
                          rightView={rigthView}
                />
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent ={this.footView}
                    removeClippedSubviews={true}
                    ref={scrollView => this.scrollView = scrollView}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                />
            </View>
        );
    }
}
export default SearchMerchantOnly;
