'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, FlatList, TouchableOpacity, Image, NativeModules, DeviceEventEmitter, RefreshControl} from 'react-native';

import api from "../core/api";
import styles from "../core/styles";
import NavView from '../core/NavView';
import Display from '../core/Display';

import ButtonText from "../component/ButtonText";
import constant from "../core/constant";
import TextView from "../component/TextView";
import * as util from "../core/util";
import ImageCache from "../component/ImageCache";
import UserView from "../core/UserView";
import TeamTimeSelect from "./TeamTimeSelect";
import Divider from "../component/Divider";

class TeamManageHomeSalesBank extends NavView {

    constructor(props) {
        super(props);

        this.endTime =null;
        this.startTime = null;
        this.state = {
            status:'content',
            shareShowExhibition:false,
            list:[],
            tab:0,
            merchantInfo:this.merchantInfo,
            isRefreshing:false,
            isLoadMore:false,
            startTime:this.startTime,
            endTime:this.endTime,
            //共享合伙人招聘广告数量（用于是否显示红点判断）
            jobAdCount:api.d.msgCenter_unread_jobAdCount !== null && api.d.msgCenter_unread_jobAdCount !== undefined ? api.d.msgCenter_unread_jobAdCount : 0,
            //旗下共享合伙人数量（用于是否显示红点判断）
            clerkCount:api.d.msgCenter_unread_clerkCount !== null && api.d.msgCenter_unread_clerkCount !== undefined ? api.d.msgCenter_unread_clerkCount : 0,
        }
        this.pageIndex = 1;
        this.pageLimit = 20;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.wHeight = constant.WINDOW.height;
    }


    static defaultProps = {
        data:undefined,
    };

    props : {
        data:any,
    };

    componentDidMount() {
        this.load();
    }
    componentWillUnmount(){
    }

    changeTime =(startTime,endTime)=>{
        this.startTime =null;
        this.endTime =  null;
        var st = null;
        var et = null;
        if(startTime && endTime){
            st = util.format(startTime);
            et = util.format(endTime);
            this.startTime = util.format(startTime) + " 00:00:00";
            this.endTime =  util.format(endTime) + " 23:59:59";
        }
        this.setState({startTime:st,endTime:et,isRefreshing:true});
        this.load();
    }


    //获取商家分类end
    reLoad=()=>{
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 1;

        var newParams = {};
        newParams.skip = this.pageIndex;
        newParams.limit = this.pageLimit;
        newParams.orderBy = "count_desc";
        newParams.merchantCode = api.d.user ? api.d.user.merchantCode:"";

        newParams.startTime = this.startTime;
        newParams.endTime = this.endTime;
        api.team_count_get_page_list(newParams, this.merchantNewSuccess, this.merchantNewError);
    }

    load=()=>{
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 1;

        var newParams = {};
        newParams.skip = this.pageIndex;
        newParams.limit = this.pageLimit;
        newParams.orderBy = "count_desc";
        newParams.merchantCode = api.d.user ? api.d.user.merchantCode:"";
        newParams.startTime = this.startTime;
        newParams.endTime = this.endTime;
        api.team_count_get_page_list(newParams, this.merchantNewSuccess, this.merchantNewError);

    }
    loadMore = () => {
        if(this.more){
            return;
        }
        if (this.state.isLoadMore){
            return;
        }

        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;

        var newParams = {};
        newParams.skip = this.pageIndex * this.pageLimit;
        newParams.limit = this.pageLimit;
        newParams.orderBy = "count_desc";
        newParams.merchantCode = api.d.user ? api.d.user.merchantCode:"";
        newParams.startTime = this.startTime;
        newParams.endTime = this.endTime;

        this.setState({isLoadMore:true});
        api.team_count_get_page_list(newParams, this.merchantNewSuccess, this.merchantNewError);

    };
    merchantNewSuccess = (status, resultCode, message, data) => {
        if (data) {
            let list = this.state.list;
            let d = [];
            if (data) {
                if(this.pageIndex <= 1){
                    var arr = [];
                    for(var i = 0;i<data.length;i++){
                        var item = data[i];
                        if(item.clerk){
                            arr.push(item);
                        }
                    }
                    d = arr;
                } else if(data.length){
                    var arr = [];
                    for(var i = 0;i<data.length;i++){
                        var item = data[i];
                        if(item.clerk){
                            arr.push(item);
                        }
                    }
                    d = list.concat(arr);
                }
            }
            this.more = data.length != this.pageLimit;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({isRefreshing:false,isLoadMore:false,list:d, status:'content'});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({isRefreshing:false,isLoadMore:false,status:'content'});
        }
    };

    merchantNewError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({isRefreshing:false,isLoadMore:false,status:'content'});
    }

    //刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.isRefreshing){
            return;
        }
        this.setState({isRefreshing:true});
        this.load();
    }
    /**
     * 滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    getItem = (data) => {
        if(!data){
            return null;
        }
        var item = data.item;
        var index = data.index;
        if(!item){
            return null;
        }

        var clerk = item.clerk;

        var source="";
        if(clerk && clerk.headimg){
            source = api.toSource(clerk.headimg);
        }
        var role="共享合伙人";
        if(clerk && clerk.role && clerk.role == 1){
            role = "事业合伙人";
        }
        var name = "";
        if(clerk && clerk.name){
            name = clerk.name;
        }
        var orderNum = item.orderCount;
        var money = 0;
        if(item.bonusSum){
            money = util.fen2yuan(item.bonusSum)
        }
        return (
            <TouchableOpacity onPress={
                ()=>{
                    if(clerk && clerk.role && clerk.role == 1){
                        this.openView("TeamManagerDetails",{data:item});
                    }else{
                        this.openView("TeamSalesmanDetails",{data:item});
                    }
                }
            } style={{backgroundColor:"#ffffff",paddingTop:Display.w1(10),paddingBottom:Display.w1(8),width:Display.w1(346),paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}}>
                <View style={[styles.line,{width:Display.w1(315)}]}>
                    <ImageCache source={source} borderRadius={3} width={Display.w1(40)}height={Display.w1(40)}></ImageCache>
                    <View style={{marginLeft:Display.w1(15),width:Display.w1(260)}}>
                        <View style={[styles.line,styles.middle]}>
                            <View style={{flex:1}}>
                                <TextView style={[styles.fontDeepMid14,{width:Display.w1(150)}]} ellipsizeMode={"tail"} numberOfLines={1}>{name}</TextView>
                            </View>
                            {
                                index == 0?
                                    <View style={[styles.line,styles.middle]}>
                                        <Image source={require('../img/merchant/NO1.png')} style={{width:Display.w1(15),height:Display.w1(15)}}></Image>
                                        <TextView style={{marginLeft:Display.w1(4),fontSize:10,color:"#ffde0d"}}>NO.1</TextView>
                                    </View>:null
                            }
                            {
                                index == 1?
                                    <View style={[styles.line,styles.middle]}>
                                        <Image source={require('../img/merchant/NO2.png')} style={{width:Display.w1(15),height:Display.w1(15)}}></Image>
                                        <TextView style={{marginLeft:Display.w1(4),fontSize:10,color:"#a0a0a0"}}>NO.2</TextView>
                                    </View>:null
                            }
                            {
                                index == 2?
                                    <View style={[styles.line,styles.middle]}>
                                        <Image source={require('../img/merchant/NO3.png')} style={{width:Display.w1(15),height:Display.w1(15)}}></Image>
                                        <TextView style={{marginLeft:Display.w1(4),fontSize:10,color:"#f9ba2c"}}>NO.3</TextView>
                                    </View>:null
                            }
                        </View>
                        <View style={[styles.line,styles.middle,{flex:1,marginTop:Display.w1(6)}]}>
                            <View style={[styles.line,{flex:1}]}>
                                <TextView style={[styles.fontBlue12]}>{role}</TextView>
                            </View>
                            <TextView style={[styles.fontNomal12,{marginRight:Display.w1(15)}]}>订单总量 {orderNum}</TextView>
                            <TextView style={[styles.fontNomal12]}>返佣收入 {money}</TextView>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }
    //列表的key
    _keyExtractor = (item, index) => ("item"+index);

    renderContainView = () =>{
        var str = this.state.isLoadMore ? "正在加载" : "";
        let more = !this.more && this.state.list.length>0 ? <View style={[styles.center, styles.middle,{marginTop:Display.w1(6)}]}><ButtonText onPress={this.loadMore} label={str}/></View> :
            <View style={[styles.centerView]}>
                {
                    this.state.list.length>0 ?
                        <TextView style={[styles.fontNomal12,{padding:4}]}>没有更多数据了</TextView>:null
                }
            </View>;

        return (
            <View style={[styles.container,{borderRadius:8}]}>
                <Divider height={0.6}></Divider>
                <View style={[styles.line,styles.middle,{height:Display.w1(26),backgroundColor:"#ffffff"}]}>
                    <View style={{flex:1}}>
                    </View>
                    <View style={{marginRight:Display.w1(15)}}>
                        <TeamTimeSelect fontSize={12} tintColor={"#a0a0a0"} tiemBack={this.changeTime} startTime={this.state.startTime} endTime={this.state.endTime}/>
                    </View>
                </View>
                <FlatList
                        ListFooterComponent ={more}
                        renderItem={this.getItem}
                        data={this.state.list}
                        removeClippedSubviews={true}
                        ListEmptyComponent={
                            <TouchableOpacity onPress={()=>{
                                this.setState({shareShow:true});
                            }} style={[styles.centerView]}>
                                <View style={[styles.centerView,{width:Display.w1(345),height:Display.w1(160),backgroundColor:"#ffffff"}]}>
                                    <Image source={require("../img/merchant/rankEmpty.png")} style={{width:Display.w1(49),height:Display.w1(49)}}></Image>
                                    <TextView style={[styles.fontNomal14,{marginTop:Display.w1(8)}]}>你还没有任何共享合伙人，去邀请吧</TextView>
                                </View>
                            </TouchableOpacity>
                        }
                        keyExtractor={this._keyExtractor}
                        showsVerticalScrollIndicator={false}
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


    render() {
        return(
            <UserView view={this.renderContainView}/>
        )
    }
}

export default TeamManageHomeSalesBank;
