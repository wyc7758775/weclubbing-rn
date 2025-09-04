'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    ListView,
    TouchableOpacity,
    Image,
    RefreshControl,
    FlatList,
    Platform,
} from 'react-native';

import { TabNavigator } from 'react-navigation';

import press from "../core/press";
import api from "../core/api";
import styles from "../core/styles";
import NavView from '../core/NavView';
import TitleBar from "../component/TitleBar";

import SearchBar from "../search/SearchBar";
import constant from "../core/constant";
import TextView from "../component/TextView";
import Display from "../core/Display";
import CommanderSourcePlazaItem from "./CommanderSourcePlazaItem";
import ArrowDown from "../component/ArrowDown";
import NomalEmpty from "../empty/NomalEmpty";

class GroupSourcePlazaSearch extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            list:[],
            isRefreshing:false,
        };
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.keyword = "";
    }


    load = () => {
        if (this.state.isRefreshing){
            return;
        }
        this.pageIndex = 0;

        var params = {
            pageIndex:this.pageIndex,
            pageLimit:this.pageLimit,
            agentCode:api.d.user?api.d.user.merchantCode:"",
            keyword:this.keyword,
        };
        // if (this.state.selectTagIndex > 0) {
        //     params.tagCodes = JSON.stringify([this.state.tagCodes[this.state.selectTagIndex].code]);
        // }
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 0;
        }
        api.productPage(params, this.productPageSuccess, this.productPageError);
        this.setState({isRefreshing:true, isEmptyList:false});
    }

    productPageLoadMore = () => {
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
            agentCode:api.d.user?api.d.user.merchantCode:"",
            keyword:this.keyword,
        };
        // if (this.state.selectTagIndex > 0) {
        //     params.tagCodes = JSON.stringify([this.state.tagCodes[this.state.selectTagIndex].code]);
        // }
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 0;
        }
        api.productPage(params, this.productPageSuccess, this.productPageError);
        this.setState({ isEmptyList:false});
    };

    productPageSuccess =(status, resultCode, message, data)=> {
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
            this.isLoadMore = false;
            var isEmptyList = list.length > 0 ? false : true;
            this.setState({list:list, isRefreshing:false,status:'content', isEmptyList:isEmptyList});
        }else{
            this.more = false;
            this.isLoadMore = false;
            this.setState({status:'content',isRefreshing:false,});
        }
    }

    productPageError =(status, resultCode, message, data)=> {
        this.more = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    }

    componentDidMount() {
        api.searchHotHistory('merchant',this.infoSearchSuccess, this.infoSearchError);
    }

    infoSearchSuccess = (status, resultCode, message, data) => {
        api.save('searchHotList',data, (error) =>{
            this.setState({hot:data});
        }) ;
    }

    infoSearchError = (status, resultCode, message, data) => {

    }

    search = (value) => {
        this.keyword = value;
        this.load();
    }

    clear = () => {

    };

    //刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.state.isRefreshing){
            return;
        }
        this.load();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        if(this.isLoadMore || !this.more || this.state.isRefreshing){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.productPageLoadMore();
        }
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }
    flatListItem1=(data)=>{
        if (data) {
            var item = data.item;
            let index = data.index;
            return (
                <View key={data.index} style={{marginLeft:(index + 1) % 2 == 0 ? Display.w1(7) : Display.w1(16), marginTop: index < 2 ? Display.w1(16) : Display.w1(8)}}>
                    <CommanderSourcePlazaItem data={item}/>
                </View>
            );
        }
    }

    render(){
        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more && this.state.list.length > 0 ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.productPageLoadMore} label={str}/></View> :
            <View style={[styles.centerView,{marginTop:Display.w1(15)}]}>
                {
                    this.state.list.length > 0?
                        <TextView style={[styles.fontNomal14]}>没有更多数据了</TextView>:null
                }
            </View>;
        let touchSeleted = 0;
        return (
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <TitleBar dividerHeight={0} leftView={this.getBackView()} titleView={<View style={[styles.padding4,{width:constant.WINDOW.width - 100, height:Display.w1(36)}]}><SearchBar search={this.search}/></View>}/>
                <View style={[styles.line,styles.middle,{padding:6,backgroundColor:"#ffffff"}]}>
                    <View style={[styles.centerView,{flex:1}]}>
                        <View style={[styles.line,styles.middle]}>
                            <TextView style={{color:touchSeleted == 0 ? global_mainColor.mainColor:"#a0a0a0",fontSize:14,fontWeight:"500",marginRight:Display.w1(4)}}>代理数</TextView>
                            <ArrowDown width={8} height={4} stroke={touchSeleted == 0 ? global_mainColor.mainColor:"#a0a0a0"}/>
                        </View>
                        <View style={{marginTop:4,borderRadius:4,width:Display.w1(20),height:Display.w1(4),backgroundColor:touchSeleted == 0 ? global_mainColor.mainColor:"#ffffff"}}></View>
                    </View>
                    <View style={[styles.centerView,{flex:1}]}>
                        <View style={[styles.line,styles.middle]}>
                            <TextView style={{color:touchSeleted == 1 ? global_mainColor.mainColor:"#a0a0a0",fontSize:14,fontWeight:"500",marginRight:Display.w1(4)}}>建议零售价</TextView>
                            <ArrowDown width={8} height={4} stroke={touchSeleted == 1 ? global_mainColor.mainColor:"#a0a0a0"}/>
                        </View>
                        <View style={{marginTop:4,borderRadius:4,width:Display.w1(20),height:Display.w1(4),backgroundColor:touchSeleted == 1 ? global_mainColor.mainColor:"#ffffff"}}></View>
                    </View>

                </View>
                <FlatList
                    renderItem={this.flatListItem1}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListEmptyComponent={
                        <View>
                            {
                                this.state.isEmptyList ?
                                    <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>:null
                            }
                        </View>

                    }
                    ListFooterComponent={more}
                    scrollEventThrottle={50}
                    numColumns={2}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                />
            </View>
        );
    }

}

export default GroupSourcePlazaSearch;
