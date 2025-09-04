'use strict';
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Dimensions,
    Image,
    FlatList,
    RefreshControl,
    TouchableOpacity,
    Platform
} from 'react-native';
import styles from "../core/styles";
import NavView from '../core/NavView';
import Display from "../core/Display";

import ButtonText from "../component/ButtonText";

import WorkSequenceDragonItem from "./WorkSequenceDragonItem";
import TextView from "../component/TextView";
import constant from "../core/constant";
import api from "../core/api";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

/**
 * 商务名片接龙 商务名片详情 tab 1
 * anthor lhf
 * date 2019-12-31
 *  WorkCard 在使用
 */

class WorkSequenceDragon extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            status:'content',
            shareData:null,
            shareShow:false,
            typeCode:null,
            isStaff:false,
            productList:[],
        }
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.typeCode = null;
        this.bShow = this.props.bShow;
    }
    static defaultProps = {
        code:null,
        userId:null,
        onPressRefresh:null,
        onPressShare:null,
        bShow:false,
        data:null,

    };

    props : {
        code:any,
        userId:any,
        onPressRefresh:PropTypes.func,
        onPressShare:PropTypes.func,
        bShow:PropTypes.bool,
        data:any,
    };

    componentDidMount() {
        this.initData();
    }

    componentWillUnmount() {
    }

    initData = () => {
        if (!this.props.bShow) {
            return;
        }
        this.loadProductEvent();
    }
    //获取商品列表
    loadProductEvent = () => {
        if (this.props.data) {
            if (this.isRefreshing){
                return;
            }
            this.isRefreshing = true;
            this.pageIndex = 1;
            var params = {};
            params.storeCode = this.props.data.merchantCode;
            params.pageIndex = this.pageIndex;
            params.pageLimit = this.pageLimit;
            params.sortType = 'customize';
            params.sortOrder = 'asc';
            if (Platform.OS === "ios" && api.d.event_hidden == 1) {
                params.excludedProductTypeCodes = JSON.stringify(['virtual']);
                params.hidden = 1;
            }
            api.internalRewardEventPage(params, this.internalRewardEventPageSuccess, this.internalRewardEventPageError);
            this.setState({status:'loading'});
        }
    }
    //获取商品列表
    loadMoreProductEvent = () => {
        if (this.props.data) {
            if(!this.more){
                return;
            }
            if (this.isLoadMore){
                return;
            }
            this.pageIndex = this.pageIndex + 1;
            this.isLoadMore = true;

            var params = {};
            params.storeCode = this.props.data.merchantCode;
            params.pageIndex = this.pageIndex;
            params.pageLimit = this.pageLimit;
            params.sortType = 'customize';
            params.sortOrder = 'asc';
            if (Platform.OS === "ios" && api.d.event_hidden == 1) {
                params.excludedProductTypeCodes = JSON.stringify(['virtual']);
                params.hidden = 1;
            }
            api.internalRewardEventPage(params, this.internalRewardEventPageSuccess, this.internalRewardEventPageError);
            this.setState({status:'loading'});
        }
    }

    internalRewardEventPageSuccess =(status, resultCode, message, data)=>{
        if (data) {
            var list = this.state.productList;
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
            this.setState({productList:list,status:'content'});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
        }
    }
    internalRewardEventPageError =(status, resultCode, message, data)=>{
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    }
    //上拉刷新
    _onRefresh(){
        if(this.isLoadMore){
            return;
        }
        if(this.props.data && this.props.data.merchantCode !="temporary" && this.props.data.status != 2){
            this.loadProductEvent();
        }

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
            if(this.props.data && this.props.data.merchantCode !="temporary" && this.props.data.status != 2){
                this.loadMoreProductEvent();
            }
        }
    }
    _keyExtractor=(item, index)=>{
        return "index"+item.id;
    }
    flatListItem=(data)=>{
            //console.warn(rowData);
            return(
                    <View style={{marginTop:Display.w1(15),marginRight:Display.w1(15)}}>
                        <WorkSequenceDragonItem data={data.item}/>
                    </View>
            );


    }
    //测量高度
    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.screenH = height;
    }
    render = () => {
        if (!this.props.bShow) {
            return null;
        }
        if(this.state.productList.length==0){
            return null;
        }


        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : null;


        return (
            <View onLayout={this._onLayout} style={{flex:1}}>


                <FlatList style={{backgroundColor:'#031637',padding:Display.w1(15),marginBottom:Display.w1(50)}}
                          renderItem={this.flatListItem}
                          data={this.state.productList}
                          keyExtractor={this._keyExtractor}
                          ref={scrollView => this.scrollView = scrollView}
                          ListFooterComponent={
                              <View>
                                  {
                                      more
                                  }
                                  <View style={{height:this.state.productList.length > 0 ? Display.w1(20) : 0}}/>
                              </View>
                          }
                          numColumns={2}
                          refreshControl={
                              <RefreshControl
                                  refreshing={this.isRefreshing}
                                  onRefresh={this._onRefresh.bind(this)}
                              />
                          }
                          onScroll={this._onScroll.bind(this)}
                />
                <View style={[styles.flex, {height:Display.w1(50)}]}/>
            </View>


        );
    }

}

export default WorkSequenceDragon;
