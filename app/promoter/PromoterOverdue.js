"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    RefreshControl,
    FlatList,
} from 'react-native';
import styles from "../core/styles";
import NavView from '../core/NavView';
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import FooterView from "../component/FooterView";
import ToTopButtom from "../ToTopButtom";
import api from "../core/api";
import * as Display from "../core/Display";
import MerChantBankListItemPromoter from "./MerChantBankListItemPromoter";
import NomalEmpty from "../empty/NomalEmpty";
import util from "../core/util";

/**
 * 推广过期企业
 */
class PromoterOverdue extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            list:[],
            isRefreshing: false,
            city:api.d.city,
            type:"county",
            status:'content',
            isLoadMore:false,
            isEmptyList:false,
        };
        this.showTop = false;
        this.more = true;
        this.isLoadMore = false;

        //local(本地),province(省份),county（全国）
        this.tagCode = null;
        this.pageIndex = 1;
        this.pageLimit = 1000;
        this.merchantCityId = null;
        //orderBy:distance,hot,time 排序方式

    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount(){
    }

    static defaultProps = {
        type:null,
    };

    props : {
        type:any,
    };

    load = () => {
        if(this.isLoadMore || this.state.status == "loading" || this.state.isRefreshing){
            return;
        }
        this.toTop();
        this.setState({status:"loading"});
        if(this.FooterView){
            this.FooterView.setInit();
        }
        this.pageIndex = 1;
        api.promoter_query_expire_mine(null,this.pageIndex,this.pageLimit,this.loadSuccess,this.loadError)
    };


    loadMore = () => {
        api.promoter_query_expire_mine(null,this.pageIndex,this.pageLimit,this.loadMoreSuccess,this.loadError)
    };

    loadSuccess = (status, resultCode, message, data) => {
        var list = [];
        this.listIdMap = {};
        if (data) {
            list = data.list;
            this.pageIndex =  this.pageIndex +1;
            this.more = data.list.length == this.pageLimit;
        }

        if(this.FooterView){
            this.FooterView.setEnd(!this.more);
        }
        if(list.length>0){
            this.setState({status:'content', list : list,isEmptyList:false, isRefreshing:false,isLoadMore:false});
        }else{
            this.setState({status:'content',list:[],isEmptyList:true, isRefreshing:false,isLoadMore:false});
        }
        this.isLoadMore = false;
    };

    loadMoreSuccess = (status, resultCode, message, data) => {
        var list =this.state.list;
        this.listIdMap = {};
        if (data) {
            list = list.concat(data.list);
            this.pageIndex =  this.pageIndex +1;
            this.more = data.list.length == this.pageLimit;
        }

        if(this.FooterView){
            this.FooterView.setEnd(!this.more);
        }
        if(list.length>0){
            this.setState({status:'content', list : list,isEmptyList:false, isRefreshing:false,isLoadMore:false});
        }else{
            this.setState({status:'content',list:[],isEmptyList:true, isRefreshing:false,isLoadMore:false});
        }
        this.isLoadMore = false;
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status:'content', isRefreshing:false,isEmptyList:false,isLoadMore:false});
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
    };

    select = (item) => {
        if(item){
            //this.openView("GuideRealEstate",{userId:item.userId, code:item.code});
            util.touchRouterWechat(item.code,'home',  {userId: item.userId, code: item.code});
        }
    };

    selectTag = (tag) => {

    };


    //上拉刷新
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

    }

    toTop =()=>{
        if(this.scrollView){
            this.scrollView.scrollToOffset(
                {
                    y: 0,
                    animated:true,
                }
            );
        }
    }

    _keyExtractor=(item, index)=>{
        return "merchant"+item.code+"index"+index;
    }

    footView=()=>{
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }



    flatListItem=(data)=>{
        var item = data.item;
        return(
            <View>
                <MerChantBankListItemPromoter index={data.index+1} key={'a' + item.id} onPress={this.select} data={item} />
            </View>
        )
    }



    selectCity = (city) => {
        if(city){
            this.setState({city:city,type:'local'});
            this.merchantCityId = city.id;
            this.type = "local";
            this.load();
        }
    };


    renderContentView =()=>{
        return (
            <View style={{backgroundColor:"#f4f4f4",marginTop:Display.w1(10)}}>
                {
                    !this.state.isEmptyList ?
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
                        >
                        </FlatList>:
                        <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
                }
            </View>


        );
    }



    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        if(this.state.topHeight == 0){
            this.setState({topHeight:y+height});
        }
    }



    render() {
        return (
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <TitleBar leftView={this.getBackView()} dividerHeight={0} titleView="过期企业管理"/>
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/nomalEmpty.png")} renderContentView={this.renderContentView}/>
                <ToTopButtom ref={listView => this._toTop = listView} callback={this.toTop}></ToTopButtom>
            </View>
        );
    }
}

export default PromoterOverdue;
