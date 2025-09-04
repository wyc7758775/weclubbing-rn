"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, TouchableOpacity, DeviceEventEmitter, Image, FlatList, Dimensions, RefreshControl} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import NavView from "../core/NavView";
import constant from "../core/constant";
import press from "../core/press";
import util from "../core/util";
import MerchantTypePermission from "../core/util/MerchantTypePermission";
import TextView from "../component/TextView";
import MultiView from "../component/multiview/index";
import ButtonText from "../component/ButtonText";
import TitleBar from "../component/TitleBar";
import PopupTips from "../component/PopupTips";
import UseFreightItem from "./UseFreightItem";
import NomalEmpty from "../empty/NomalEmpty";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//仓储管理(也包含货源)
class UseFreight extends NavView {

    constructor(props) {
        super(props);

        //权限
        this.permissionCode = null;
        this.logistictempCode = null;
        var params = this.props.navigation.state.params;
        if (params && params.logistictempCode){
            this.logistictempCode = params.logistictempCode;
        }
        this.storeCode = null;
        if(api.d.user && api.d.user.merchantCode){
            this.storeCode = api.d.user.merchantCode;
        }


        this.state = {
            status:'content',
            list:[],
            selectEditList:[],//选择list
            merchantData:null,
            refresh:false,
            bIsEdit:false,
        }
        this.pageIndex = 1;
        this.pageLimit = 10;
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;

        //控制只有一个更多按钮弹框
        this.refMap = {};
        this.refShowMore = null;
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
        this.pageIndex = 1;
        this.isRefreshing = true;
        if (api.d.user) {
            var params = {
                logistictempCode:this.logistictempCode,
                pageIndex:this.pageIndex,
                pageLimit:this.pageLimit,
                sourceTypes:JSON.stringify(['self_sell', 'agent']),
                storeCode:this.storeCode,
                statuses:JSON.stringify([1, 2, 4]),
            };

            api.productStorePage(params, this.loadSuccess, this.loadError);
            //api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
            api.merchantInfo(this.storeCode, this.merchantInfoSuccess, this.merchantInfoError);
        }
        this.hideAllShowMore();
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

        if (api.d.user) {
            var params = {
                logistictempCode:this.logistictempCode,
                pageIndex:this.pageIndex,
                pageLimit:this.pageLimit,
                sourceTypes:JSON.stringify(['self_sell', 'agent']),
                storeCode:this.storeCode,
                statuses:JSON.stringify([1, 2, 4]),
            };
            api.productStorePage(params, this.loadSuccess, this.loadError);
        }
    }

    loadSuccess =(status, resultCode, message, data)=> {
        if (data) {
            var list = [];
            if (data && data.list) {
                if(this.pageIndex <= 1){
                    list = data.list;
                } else if(data.list.length){
                    list = this.state.list;
                    list = list.concat(data.list);
                }
            }
            var selectEditList = [];
            for (var i = 0; i < list.length; i++) {
                selectEditList.push(false);
            }
            this.more = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({list:list, selectEditList:selectEditList, status:'content'});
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
    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({merchantData:data});
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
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
        this.hideAllShowMore();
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
        if(item.id && item.modifiedTime){
            return "id"+item.id+"time"+item.modifiedTime;
        }else{
            return "index"+index;
        }
    }

    delProductOnPress = (productCode) => {
        if(this.tip){
            this.tip.show("删除仓储提示",
                "仓储相关的商品将会受到影响，请谨慎操作。",
                "取消",
                "确定",
                () => {
                    this.delProduct(productCode);
                },
                ()=>{
                    this.tip.close();
                });
        }
    }

    delProduct = (productCode) => {
        this.setState({status:'loading'});
        api.productCancel(productCode, this.delProductSuccess, this.delProductError);
    }

    delProductSuccess = (status, resultCode, message, data) => {
        Toast.show('删除仓储成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
        this.load();
    }

    delProductError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show('删除仓储失败 '+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    productSetStatusOnPress = (productCode, productStatus) => {
        if (productStatus == 1) {
            this.setProductStatus(productCode, productStatus);
        }else if(this.tip && productStatus == 2){
            this.tip.show("下架仓储提示",
                "下架仓储，仓储相关的商品将会受到影响，请谨慎操作。",
                "取消",
                "确定",
                () => {
                    this.setProductStatus(productCode, productStatus);
                },
                ()=>{
                    this.tip.close();
                });
        }
    }

    setProductStatus = (productCode, productStatus) => {
        this.setState({status:'loading'});
        var params = {
            productCode:productCode,
            status:productStatus,
        };
        api.setProductStatus(params,
            (status, resultCode , message, data)=>{
                this.setProductStatusSuccess(status, resultCode , message, data, productStatus);
            },
            (status, resultCode , message, data)=>{
                this.setProductStatusError(status, resultCode , message, data, productStatus);
            },
        );
    }

    setProductStatusSuccess = (status, resultCode , message, data, productStatus) => {
        if(productStatus == 2){
            Toast.show('下架成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else {
            Toast.show('上架成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
        this.setState({status:'content'});
        this.load();
    };

    setProductStatusError = (status, resultCode , message, data, productStatus) => {
        if (productStatus == 2) {
            Toast.show('下架失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        } else {
            Toast.show('上架失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
        this.setState({status:'content'});
    }

    productEditOnPress = (data) => {
        if(this.tip){
            this.tip.show("修改仓储提示",
                "修改出厂价或库存，仓储相关的商品将会受到影响，请谨慎操作。",
                "取消修改",
                "确定",
                () => {
                    this.productEdit(data);
                },
                ()=>{
                    this.tip.close();
                });
        }
    }

    productEdit = (data) => {
        if (data) {
            if (util.getTypeCodeType(data.typeCode) == 'EntityProduct') {
                this.openView('ProductEdit', {productData:data, sourceType:'agent'});
            }else if (util.getTypeCodeType(data.typeCode) == 'VirtualProduct') {
                this.openView('ProductEditVirtual', {productData:data, sourceType:'agent'});
            }
        }
    }

    selectEidtItem = (index) => {
        if (this.state.selectEditList[index] !== undefined) {
            this.state.selectEditList[index] = !this.state.selectEditList[index];
            this.setState({refresh:true});
        }
    }

    flatListItem=(data)=>{
        if (data) {
            var item = data.item;
            let index = data.index;
            var slected = this.state.selectEditList[index];
            if(item){
                return (
                    <View>
                        <UseFreightItem data={item} slected={slected} itemType={'mgr'} onPressDel={this.delProductOnPress} onPressStatus={this.productSetStatusOnPress} onPressEdit={this.productEditOnPress}
                                           ref={(ref)=>{this.refMap[index]=ref;}}
                                           onPressShowMore={()=>{
                                               this.showMore(index);
                                           }}
                        />
                    </View>
                );
            }
        }
    }

    showMore = (index) => {
        if (this.refShowMore && this.refShowMore.state && this.refShowMore.state.bShowMore) {
            this.refShowMore.hideShowMore();
        }
        this.refShowMore = this.refMap[index];
    }

    hideAllShowMore = () => {
        if (this.refShowMore && this.refShowMore.state && this.refShowMore.state.bShowMore) {
            this.refShowMore.hideShowMore();
        }
    }

    renderContentView = () => {

        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : <View style={{height:Display.w1(20)}}/>;

        var slectedAll = true;
        for (var i = 0; i < this.state.selectEditList.length; i++) {
            if (!this.state.selectEditList[i]) {
                slectedAll = false;
                break;
            }
        }

        return (
            <View style={{flex:1, backgroundColor:'#f4f4f4'}}>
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
                    ListEmptyComponent={
                        this.state.status == 'content' ?
                            <NomalEmpty noticeString={'该物流模板没有被使用'}/>
                            :null
                    }
                    ListFooterComponent ={more}
                    onScroll={this._onScroll.bind(this)}
                />

                {/*仓储修改提示*/}
                <PopupTips ref={(ref)=>{this.tip=ref;}}/>
            </View>
        );
    }

    render() {

        return (
            <View style={{flex:1}}>
                <TitleBar leftView={this.getBackView()} titleView={'使用情况'}/>
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        );
    };
}

export default UseFreight;