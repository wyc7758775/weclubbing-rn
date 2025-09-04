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
    TouchableOpacity
} from 'react-native';
import styles from "../core/styles";
import NavView from '../core/NavView';
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import FooterView from "../component/FooterView";
import ToTopButtom from "../ToTopButtom";
import MerChantBankListItem from "../MerChantBankListItem";
import TextView from "../component/TextView";
import ArrowDown from "../component/ArrowDown";
import press from "../core/press";
import api from "../core/api";
import * as Display from "../core/Display";
import constant from "../core/constant";
import IndustryConstant from "../industry/IndustryConstant";
import storage from "../core/storage";
import NomalEmpty from "../empty/NomalEmpty";
import util from "../core/util";

/**
 * 首页企业推荐
 */
class MerchantRecommendList extends NavView {

    constructor(props) {
        super(props);
        var type = "county";
        if (this.props.navigation.state.params && this.props.navigation.state.params.type){
            type = this.props.navigation.state.params.type;
        }

        this.state = {
            list:[],
            isRefreshing: false,
            city:api.d.city,
            type:type,
            orderBy:'distance',
            status:'content',
            isLoadMore:false,
        };
        this.more = true;
        this.isLoadMore = false;
        //local(本地),province(省份),county（全国）
        this.type = "local";
        this.tagCode = IndustryConstant.ROOT_TAG;
        this.pageIndex = 1;
        this.pageLimit = 20;
        this.merchantCityId = api.d.city?api.d.city.id:1;
        //orderBy:distance,hot,time 排序方式
        this.orderBy = "distance";
        this.firstTime = (new Date()).getTime();
        this.listIdMap = {};
        this.lat = api.d.lat;
        this.lng = api.d.lng;

        storage.getItem(
            "merchantRecommendList",
            (error, str) => {
                let data = null;
                try{
                    if (str) {
                        data = JSON.parse(str);
                        this.setState({list:data});
                    }
                }catch(e){
                }
            }
        );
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
        if (this.isLoadMore || this.state.status == "loading" || this.state.isRefreshing){
            return;
        }
        this.merchantCityId = api.d.city ? api.d.city.id:1;
        this.pageIndex = 1;
        this.firstTime = (new Date()).getTime();
        api.merchantLatLngList(this.type,this.tagCode,this.pageIndex*this.pageLimit,this.pageLimit,this.orderBy,this.merchantCityId,this.lng,this.lat,this.firstTime,this.loadSuccess,this.loadError);
    };

    loadMore = () => {
        if(this.state.isRefreshing){
            return;
        }
        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }
        this.isLoadMore = true;
        this.setState({isLoadMore:true});
        api.merchantLatLngList(this.type,this.tagCode,this.pageIndex*this.pageLimit,this.pageLimit,this.orderBy,this.merchantCityId,this.lng,this.lat,this.firstTime,this.loadMoreSuccess,this.loadError);
    };

    loadSuccess = (status, resultCode, message, data) => {
        var list = [];
        this.listIdMap = {};
        if (data) {
            list = data;
            for(var i= 0;i<list.length;i++){
                var item = list[i];
                if(this.listIdMap[item.id] == null || this.listIdMap[item.id] == undefined){
                    this.listIdMap[item.id] = item;
                }
            }
        }
        this.isRefreshing = false;
        if(this.orderBy == "distance"){
            this.more =  (data.length == this.pageLimit) || (this.type != "county");
            if(list.length<this.pageLimit){

                if(list.length == 0){
                    if(this.type == "local"){
                        this.type = "province";
                        this.load();
                    }else if(this.type == "province"){
                        this.type = "county";
                        this.load();
                    }else{
                        if(this.FooterView){
                            this.FooterView.setEnd(!this.more);
                        }
                    }
                }else{
                    if(this.type == "local"){
                        this.type = "province";
                        this.pageIndex = this.pageIndex - 1;
                        this.loadMore();
                    }else if(this.type == "province"){
                        this.type = "county";
                        this.pageIndex = this.pageIndex - 1;
                        this.loadMore();
                    }else{
                        if(this.FooterView){
                            this.FooterView.setEnd(!this.more);
                        }
                    }
                }
            }
        }else{
            this.more = data.length == this.pageLimit;
        }

        if(this.FooterView){
            this.FooterView.setEnd(!this.more);
        }
        this.pageIndex = this.pageIndex + 1;
        this.setState({status:'content', list : list});
        api.save('merchantRecommendList', list, (error) => {
        });
    };

    loadMoreSuccess = (status, resultCode, message, data) => {
        var list = this.state.list;
        if(!list){
            list = [];
        }
        if (data) {
            var arr = [];
            for(var i= 0;i<data.length;i++){
                var item = data[i];
                if(this.listIdMap[item.id] == null || this.listIdMap[item.id] == undefined){
                    this.listIdMap[item.id] = item;
                    arr.push(item);
                }
            }
            list = list.concat(arr);
        }
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
        if(this.orderBy == "distance"){
            this.more = (data.length == this.pageLimit) || (this.type != "county");
            if(data.length<this.pageLimit){
                if(data.length == 0){
                    if(this.type == "local"){
                        this.type = "province";
                        this.pageIndex = this.pageIndex - 1;
                        this.loadMore();
                    }else if(this.type == "province"){
                        this.type = "county";
                        this.pageIndex = this.pageIndex - 1;
                        this.loadMore();
                    }else{
                        if(this.FooterView){
                            this.FooterView.setEnd(!this.more);
                        }
                    }
                }else{
                    if(this.type == "local"){
                        this.type = "province";
                        this.FooterView.setEnd(!this.more);
                    }else if(this.type == "province"){
                        this.type = "county";
                        this.FooterView.setEnd(!this.more);
                    }else{
                        if(this.FooterView){
                            this.FooterView.setEnd(!this.more);
                        }
                    }
                }
            }
        }else{
            this.more = data.length == this.pageLimit;
        }

        if(this.FooterView){
            this.FooterView.setEnd(!this.more);
        }
        this.isRefreshing = false;
        this.pageIndex = this.pageIndex + 1;
        this.setState({status:'content', list : list});
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status:'content', isRefreshing:false,isLoadMore:false});
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
    };

    select = (item) => {
        if(item){
            //this.openView("GuideRealEstate",{userId:item.userId, code:item.code});
            util.touchRouterWechat(item.code,'home',  {userId:item.userId, code:item.code});
        }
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
        var width = constant.WINDOW.width - 2*Display.w(16);
        var height = (constant.WINDOW.width - 2*Display.w(16))*0.5;
        return(
            <View style={{marginTop:data.index == 0 ? Display.w1(12) : Display.w1(8)}}>
                <MerChantBankListItem  width={width} height={height} key={'a' + item.id} margin={Display.w(40)} onPress={this.select} data={item} />
            </View>
        )
    }

    changeOrderList=(type)=>{
        this.setState({orderBy:type});
        this.orderBy = type;
        this.toTop();
        this.load();
    }

    renderContentView =()=>{
        return (
            <View style={{backgroundColor:"#f6f6f6"}}>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent ={this.footView}
                    ListEmptyComponent={
                        <NomalEmpty noticeString={"努力加载完成，但列表空空如也"}/>
                    }
                    removeClippedSubviews={true}
                    showsVerticalScrollIndicator={false}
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
                </FlatList>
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
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} dividerHeight={0} titleView="推荐企业"/>
                {/*企业*/}
                <View style={[styles.line,styles.middle,{paddingTop:Display.w1(16),paddingBottom:Display.w1(12),paddingLeft:Display.w1(16)}]}>
                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(80),height:Display.w1(28),borderWidth:this.state.orderBy != "distance" ? 1:0,borderColor:"#a0a0a0",borderRadius:16,backgroundColor:this.state.orderBy == "distance" ? "#d5def6":"transparent"}]} onPress={press.onPress(this.changeOrderList,"distance")}>
                    <TextView style={this.state.orderBy == "distance" ? [styles.fontBlue12]:[styles.fontNomal12]}>距离最近</TextView>
                    </TouchableOpacity>
                    <View style={{width:Display.w1(15)}}></View>
                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(80),height:Display.w1(28),borderWidth:this.state.orderBy != "distance" ? 0:1,borderColor:"#a0a0a0",borderRadius:16,backgroundColor:this.state.orderBy != "distance" ? "#d5def6":"transparent"}]}  onPress={press.onPress(this.changeOrderList,"time")}>
                    <TextView style={this.state.orderBy != "distance" ? [styles.fontBlue12]:[styles.fontNomal12]}>最新入驻</TextView>
                    </TouchableOpacity>
                </View>
                <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
                <ToTopButtom ref={listView => this._toTop = listView} callback={this.toTop}></ToTopButtom>
            </View>
        );
    }
}

export default MerchantRecommendList;
