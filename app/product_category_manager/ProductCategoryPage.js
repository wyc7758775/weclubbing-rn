'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';
import {View, DeviceEventEmitter,TouchableOpacity,FlatList,
    RefreshControl,
    Image,
    Dimensions,
    Platform,
} from 'react-native';

import {createMaterialTopTabNavigator} from "react-navigation";

import api from "../core/api";
import Display from "../core/Display";
import NavView from '../core/NavView';

import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import FooterView from "../component/FooterView";

import styles from "../core/styles";
import constant from "../core/constant";
import * as press from "../core/press";

import CommanderSourcePlazaItem from "../group/CommanderSourcePlazaItem";
import NomalEmpty from "../empty/NomalEmpty";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//单个货源类别页面
class ProductCategoryPage extends NavView {
    constructor(props) {
        super(props);
        this.state = {
            status:'content',
            list:[],
        };
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;

        //商家code 必传
        this.merchantCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantCode) {
            this.merchantCode = this.props.navigation.state.params.merchantCode;
        }

        this.categoryCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.categoryCode) {
            this.categoryCode = this.props.navigation.state.params.categoryCode;
        }

        this.categoryName = "";
        if (this.props.navigation.state.params && this.props.navigation.state.params.categoryName) {
            this.categoryName = this.props.navigation.state.params.categoryName;
        }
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
            storeCode:this.merchantCode,
            isChannel:1,
            statuses:JSON.stringify([1]),
        };
        if (this.categoryCode) {
            params.categoryCode = this.categoryCode;
        }
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 0;
        }
        this.setState({status:'loading'});
        api.productPage(params, this.productPageSuccess, this.productPageError);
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
        var params = {
            pageIndex:this.pageIndex,
            pageLimit:this.pageLimit,
            storeCode:this.merchantCode,
            isChannel:1,
            statuses:JSON.stringify([1]),
        };
        if (this.categoryCode) {
            params.categoryCode = this.categoryCode;
        }
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 0;
        }
        this.setState({status:'loading'});
        api.productPage(params, this.productPageSuccess, this.productPageError);
    };

    productPageSuccess = (status, resultCode, message, data) => {
        if (data) {
            var list = this.state.list;
            if (data && data.list) {
                if(data.index <= 1){
                    list = data.list;
                } else if(data.list.length){
                    list = list.concat(data.list);
                }
            }
            this.setState({status:'content', list:list});
            this.pageIndex = data.index;
            this.pageLimit = data.limit;
            this.more = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;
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

    productPageError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
        if(this.FooterView){
            this.FooterView.setEnd(!this.more);
        }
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
            let index = data.index;
            return (
                <View key={data.index} style={{marginLeft:(index + 1) % 2 == 0 ? Display.w1(7) : Display.w1(16), marginTop: index < 2 ? Display.w1(16) : Display.w1(8)}}>
                    <CommanderSourcePlazaItem data={item} permissionCode = {this.permissionCode}/>
                </View>
            );
        }
    }

    renderContentView = () => {
        return (
            <View style={{flex:1, backgroundColor:'#f6f7f8'}}>
                <TitleBar leftView={this.getBackView()} titleView={this.categoryName} bShowBottomLine={false}/>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListEmptyComponent={
                        <View>
                            {
                                this.state.status == 'content' ?
                                    <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>:null
                            }
                        </View>

                    }
                    ListFooterComponent={<FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>}
                    scrollEventThrottle={50}
                    numColumns={2}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                />
            </View>
        );
    };

    render () {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
}


export default ProductCategoryPage;
