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
    RefreshControl,
    BackHandler} from 'react-native';

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import NavView from "../core/NavView";
import ChannelSalesSourceItem from "./ChannelSourceManagement/ChannelSalesSourceItem";

import MultiView from "../component/multiview";
import ButtonText from "../component/ButtonText";
import TextView from "../component/TextView";
import ImageCache from "../component/ImageCache";
import * as util from "../core/util";
import TitleBar from "../component/TitleBar";
import constant from "../core/constant";
import {createMaterialTopTabNavigator} from "react-navigation";
import ChannelSourceAgentItem from "./ChannelSourceAgentItem";
import PopupTips from "../component/PopupTips";
import Toast from "react-native-root-toast";
//import AnalyticsUtil from "../AnalyticsUtil";
import NomalEmpty from "../empty/NomalEmpty";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;


class MerchantsChannelSourceAgentManagent extends NavView {

    constructor(props) {
        super(props);

        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data){
            this.data = this.props.navigation.state.params.data;
        }

        this.permissionCode = null;
        var params = this.props.navigation.state.params;
        if (params && params.permissionCode){
            this.permissionCode = params.permissionCode;
        }

        if(api.d.user && api.d.user.merchantCode){
            this.storeCode = api.d.user.merchantCode;
        }

        if(this.permissionCode){
            this.storeCode = this.permissionCode;
        }


        this.state = {
            status:'content',
            list:[],
            isRefreshing:false,
            typeCode:null,
        }
        this.pageIndex = 1;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.typeCode = null;
    }

    componentDidMount() {
        this.load();
    }
    componentWillUnmount(){
    }

    changeType =(type)=>{
        this.setState({typeCode:type});
        this.typeCode = type;
        this.load();
    }

    load = () => {
        if(!this.data){
            return;
        }
        if (this.state.isRefreshing){
            return;
        }
        this.setState({isRefreshing:true});
        this.pageIndex = 1;

        if(api.d.user){
            var params = {
                pageIndex:this.pageIndex,
                pageLimit:this.pageLimit,
                productCode:this.data.code,
                storeCode:this.storeCode,
                statuses:JSON.stringify([2]),
                productStatuses:JSON.stringify([1,2]),
            };
            api.productAgentPage(params, this.loadSuccess, this.loadError);
        }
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

        if(api.d.user){
            var params = {
                pageIndex:this.pageIndex,
                pageLimit:this.pageLimit,
                productCode:this.data.code,
                storeCode:this.storeCode,
                statuses:JSON.stringify([2]),
                productStatuses:JSON.stringify([1,2]),
            };
            api.productAgentPage(params, this.loadSuccess, this.loadError);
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
            this.isLoadMore = false;
            this.setState({list:list,isRefreshing:false});
        }else{
            this.more = false;
            this.isLoadMore = false;
            this.setState({isRefreshing:false});
        }
    }

    loadError =(status, resultCode, message, data)=> {
        this.more = false;
        this.isLoadMore = false;
        this.setState({isRefreshing:false});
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
        if(this.isLoadMore || !this.more || this.state.isRefreshing){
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


    cancelSuccess =(status, resultCode, message, data)=>{
        this.setState({status:"content"});
        Toast.show("操作成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.load();
    }
    cancelError =(status, resultCode, message, data)=>{
        this.setState({status:"content"});
        Toast.show("取消失败"+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});

    }
    canCel =()=>{
        if(this.cancelData){
            var params = {};
            params.productAgentCode = this.cancelData.code;
            params.status = 3;
            this.setState({status:"loading"});
            api.productAgentSetStatus(params,this.cancelSuccess,this.cancelError);
        }

    }

    onPressCancel =(data)=>{
        this.cancelData = data;
        var merchantName = "";
        if(data && data.agent){
            merchantName = data.agent.name;
        }
        //操作埋点
        //AnalyticsUtil.eventCount('productSMgr_cancelagent');

        if(this.tip){
            this.tip.show("取消资格",
                "取消"+merchantName+"的资格",
                "取消",
                "确定",
                this.canCel,
                ()=>{
                    this.tip.close();
                });
        }
    }

    flatListItem=(data)=>{
        if (data) {
            var item = data.item;
            return (
                <View key={data.index}>
                    <ChannelSourceAgentItem data={item} onPressCancel={this.onPressCancel}/>
                </View>
            );
        }
    }

    renderContentView = () => {
        let str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more && this.state.list.length>0 ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> :
            <View style={[styles.centerView]}>
                {
                    this.state.list.length>0 ?
                        <TextView style={[styles.fontNomal14,{padding:4}]}>没有更多数据了</TextView>:null
                }

            </View>;
        return (
            <View style={[styles.container,{backgroundColor:'#f4f4f4'}]}>
                <TitleBar leftView={this.getBackView()} titleView={'代理企业管理'}/>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListEmptyComponent={
                        <TouchableOpacity style={[styles.centerView]}>
                            {
                                !this.state.isRefreshing ?
                                    <NomalEmpty noticeString={'该货源暂无企业代理'}/>:null
                            }

                        </TouchableOpacity>
                    }
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    ListFooterComponent ={more}
                    onScroll={this._onScroll.bind(this)}
                />
                <PopupTips ref={(ref)=>{this.tip=ref;}}/>
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
}
export default MerchantsChannelSourceAgentManagent;
