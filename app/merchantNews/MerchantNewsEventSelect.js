"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, DeviceEventEmitter, Animated, BackHandler, Easing, RefreshControl, FlatList, Dimensions} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import api from "../core/api";
import UserView from "../core/UserView";
import Display from "../core/Display";
import press from "../core/press";
import util from "../core/util";
import NavView from "../core/NavView";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import ButtonText from "../component/ButtonText";
import TextView from "../component/TextView";
import NomalEmpty from "../empty/NomalEmpty";
import FooterView from "../component/FooterView";

import EventSelectItem from "./EventSelectItem";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//发布动态
class MerchantNewsEventSelect extends NavView {

    constructor(props) {
        super(props);
        this.permissionCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.permissionCode)
        {
            this.permissionCode = this.props.navigation.state.params.permissionCode;
        }
        let selectEventList = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.selectEventList)
        {
            selectEventList = util.jsonParse(util.jsonStringify(this.props.navigation.state.params.selectEventList));
        }

        this.onPressSure = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.onPressSure)
        {
            this.onPressSure = this.props.navigation.state.params.onPressSure;
        }

        this.state = {
            eventList:[],
            selectEventList:selectEventList,
        };

        this.pageIndex = 0;
        this.pageLimit = 20;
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
        if (this.isRefreshing || this.isLoadMore){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 0;

        let storeCode = null;
        if(this.permissionCode){
            storeCode = this.permissionCode;
        }else if (api.d.user) {
            storeCode = api.d.user.merchantCode;
        }
        if (storeCode) {
            let params = {
                pageIndex: this.pageIndex,
                pageLimit: this.pageLimit,
                statuses: JSON.stringify([1]),
                productStatus: JSON.stringify([1]),
                excludedTypeCodes:JSON.stringify(['inreward']),   //排除名片商城
                storeCode: storeCode, // 权限共用
            }
            this.setState({status:'loading'});
            api.eventStorePage(params, this.eventPageSuccess, this.eventPageError)
        }
    };

    loadMore = () => {
        if(!this.goodsMore){
            return;
        }
        if (this.isLoadMore){
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;

        let storeCode = null;
        if(this.permissionCode){
            storeCode = this.permissionCode;
        }else if (api.d.user) {
            storeCode = api.d.user.merchantCode;
        }
        if (storeCode) {
            let params = {
                pageIndex: this.pageIndex,
                pageLimit: this.pageLimit,
                statuses: JSON.stringify([1]),
                productStatus: JSON.stringify([1]),
                excludedTypeCodes:JSON.stringify(['inreward']),   //排除名片商城
                storeCode: storeCode, // 权限共用
            }
            this.setState({status:'loading'});
            api.eventStorePage(params, this.eventPageSuccess, this.eventPageError);

            if(this.FooterView){
                this.FooterView.setLoadding(true);
            }
        }
    };

    eventPageSuccess = (status, resultCode, message, data) => {
        if (data) {
            var list = this.state.eventList;
            if (data && data.list) {
                if(data.index <= 1){
                    list = data.list;
                } else if(data.list.length){
                    list = list.concat(data.list);
                }

            }
            this.pageIndex = data.index;
            this.pageLimit = data.limit;
            this.goodsMore = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;

            if(this.FooterView){
                this.FooterView.setEnd(!this.goodsMore);
            }

            this.setState({eventList:list, status:'content'});
        }else{
            this.goodsMore = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
            if(this.FooterView){
                this.FooterView.setLoadding(false);
                this.FooterView.setEnd(false);
            }
        }
    };

    eventPageError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(false);
        }
    }

    selectEvent = (data) => {
        if (data) {
            var itemIndex = -1;
            for (var i = 0; i < this.state.selectEventList.length; i++) {
                if (this.state.selectEventList[i] && this.state.selectEventList[i].code == data.code) {
                    itemIndex = i;
                    break;
                }
            }
            //名片商城
            if (data.typeCode == 'inreward' && itemIndex == -1) {
                Toast.show('不能携带名片商城商品', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }

            if (itemIndex >= 0 && this.state.selectEventList[itemIndex]) {
                this.state.selectEventList.splice(itemIndex, 1);
            }else {
                if (this.state.selectEventList.length >= 6) {
                    Toast.show('最多选择6个商品', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return;
                }
                this.state.selectEventList.push(data);
            }

            var list = [];
            for (var i = 0; i < this.state.eventList.length; i++) {
                list.push(this.state.eventList[i]);
            }

            this.setState({selectEventList:this.state.selectEventList, eventList:list});
        }
    }

    btnSure = () => {
        if (this.state.selectEventList.length > 6) {
            Toast.show('最多选择6个商品，请移除多余商品', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        for (var i = 0; i < this.state.selectEventList.length; i++) {
            if (this.state.selectEventList[i] && this.state.selectEventList[i].typeCode == 'inreward') {
                Toast.show('不能携带名片商城商品', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
        }

        if (this.onPressSure) {
            let selectEventList = util.jsonParse(util.jsonStringify(this.state.selectEventList));
            this.onPressSure(selectEventList);
        }
        this.exitView();
    }

    _keyExtractor=(item, index)=>{
        return "index"+item.id;
    }

    flatListItem=(data)=>{
        if (data) {
            let item = data.item;
            let index = data.index;
            let bSelect = false;
            for (var i = 0; i < this.state.selectEventList.length; i++) {
                if (this.state.selectEventList[i] && this.state.selectEventList[i].code == item.code) {
                    bSelect = true;
                    break;
                }
            }
            return (
                <View style={{marginBottom:Display.w1(8), marginLeft:index % 2 == 0 ? Display.w1(16) : Display.w1(8)}}>
                    <EventSelectItem data={item} onPress={this.selectEvent} bSelect={bSelect}/>
                </View>
            );
        }
    }

    footView=()=>{
        if (this.state.eventList && this.state.eventList.length == 0) {
            return null;
        }

        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    //上拉刷新
    _onRefresh(){
        if(this.isLoadMore){
            return;
        }

        this.load();
    }

    _onScroll(event) {
        if(this.isRefreshing || this.isLoadMore){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    renderContentView = () => {
        var rightView = <TouchableOpacity style={[styles.center, {paddingHorizontal:Display.w1(16), height:'100%'}]} onPress={press.onPress(this.btnSure)}>
            <TextView style={{fontSize:14, color:global_mainColor.mainColor}}>确定</TextView>
        </TouchableOpacity>

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'选择附带商品'} rightView={rightView} titleHeight={Display.w1(44)}/>
                <FlatList style={{backgroundColor:'#f6f6f6'}}
                    renderItem={this.flatListItem}
                    ListEmptyComponent={
                        <View>
                            {
                                this.state.status == 'content' ?
                                    <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>:null
                            }
                        </View>

                    }
                    ListHeaderComponent ={<View style={{height:Display.w1(16)}}/>}
                    ListFooterComponent={this.footView}
                    data={this.state.eventList}
                    keyExtractor={this._keyExtractor}
                    numColumns={2}
                    onScroll={this._onScroll.bind(this)}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    showsVerticalScrollIndicator={false}
                />
            </View>
        );
    };

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView  view={this.renderView} />
        );
    }
}

export default MerchantNewsEventSelect;
