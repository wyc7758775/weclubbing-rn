import React from 'react';

import NavView from "../core/NavView";
import styles from "../core/styles";
import {
    View,
    Image,
    RefreshControl,
    DeviceEventEmitter,
    FlatList,
    InteractionManager, TouchableOpacity
} from 'react-native';
import Divider from "../component/Divider";
import Display from "../core/Display";
import api from "../core/api";
import FooterView from "../component/FooterView";
import TextView from "../component/TextView";
import MerChantHomeBank from "../MerChantHomeBank";
import MerChantHomeTags from "../MerChantHomeTags";
import TitleBar from "../component/TitleBar";
import press from "../core/press";
import MultiView from "../component/multiview";
import MerChantBankListItem from "../MerChantBankListItem";

import NomalEmpty from "../empty/NomalEmpty";
import util from "../core/util";


//关注的店铺
class MyFocusShop extends NavView {
    constructor(props) {
        super(props);
        this.state = {
            list:[],
            distanceTime:0,
            rankingTypeCount:1,
            isRefreshing: false,
            listRefreshing:false,
            pingbiRefresh:false,
            filterBarVisible:false,
            orderBy:"distance",
        };

        if(api.d.biddingChannelEnable){
            this.bidLoadFinish = true;
        }
        /////
        this.filter = null;
        this.tag = null;
        this.tagIds = [];

        this.pageLimit = 20;
        this.pageIndex = 1;
        this.more = false;
        this.isLoadMore = false;

        this.distance = null;
        this.score = null;
        this.sex = null;

        this.sortField = null;
        this.sortOrder = null;

        this.listIdMap = {};

        this.type = "county";
        this.tagCode = null;
        this.merchantCityId = api.d.city ? api.d.city.id:1;
        //orderBy:distance,hot,time 排序方式
        this.orderBy = "distance";

    }

    componentDidMount() {
        this.cancelFocus = DeviceEventEmitter.addListener('cancelFocus',this.receiveCancelFocus);
        this.load();
    }

    componentWillUnmount(){
    }

    receiveCancelFocus  = () => {
        this.load();
    }

    load = () => {
        if (this.state.isRefreshing){
            return;
        }
        this.setState({
            isRefreshing:true
        });
        this.pageIndex = 1;
        // var city = api.d.searchCity ? api.d.searchCity : api.d.city;
        // api.merchantFilterList('country', null, this.pageIndex*this.pageLimit, this.pageLimit, api.d.search, city ? city.id : 1, this.loadSuccess, this.loadError);
        let params = {};
        params.index = this.pageIndex;
        if (this.state.distanceTime == 0) {
            params.lng = api.d.lng;
            params.lat = api.d.lat;
            params.orderBy = 'distanceNearest';// distanceNearest:距离最近
        }else if (this.state.distanceTime == 0) {
            params.locationCityId = api.d.locationCity ? api.d.locationCity.id : null;
            params.orderBy = 'latestTime'; //latestTime:时间最新
        }
        api.getStoreFavoritesList(params,this.loadSuccess, this.loadError);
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

        let params = {};
        params.index = this.pageIndex;
        if (this.state.distanceTime == 0) {
            params.lng = api.d.lng;
            params.lat = api.d.lat;
            params.orderBy = 'distanceNearest';// distanceNearest:距离最近
        }else if (this.state.distanceTime == 0) {
            params.locationCityId = api.d.locationCity ? api.d.locationCity.id : null;
            params.orderBy = 'latestTime'; //latestTime:时间最新
        }
        // params.ranking = 'hotRankCountry';//（hotRankLocal：全市，hotRankProvince：全省，hotRankCountry：全国）
        api.getStoreFavoritesList(params,this.loadMoreSuccess, this.loadError);

        // var city = api.d.searchCity ? api.d.searchCity : api.d.city;
        // api.merchantFilterList('country', null, this.pageIndex*this.pageLimit, this.pageLimit, api.d.search, city ? city.id : 1, this.loadSuccess, this.loadError);
    };

    loadSuccess = (status, resultCode, message, data) => {
        var list = [];
        if (data) {
            list = data.list;
        }
        this.more = data.list.length;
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
            for(var i= 0;i<data.list.length;i++){
                var item = data.list[i];
                if(this.listIdMap[item.id] == null || this.listIdMap[item.id] == undefined){
                    this.listIdMap[item.id] = item;
                    arr.push(item);
                }
            }
            list = list.concat(arr);
        }

        this.more = data.list.length;
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(!this.more);
        }
        this.setState({status:'content', list : list, isRefreshing:false});
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status:'content', isRefreshing:false});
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
     * @priva
     */
    _onScroll(event) {
        if(this.state.isRefreshing || this.isLoadMore || !this.more){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        if(y<0 && !this.state.filterBarVisible){
            this.setState({filterBarVisible:true});
        }
        if(y>0 && this.state.filterBarVisible){
            this.setState({filterBarVisible:false});
        }
    }

    footView=()=>{
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    _keyExtractor=(item, index)=>{
        return "index"+item.id;
    }

    flatListItem=(data)=>{
        if(data && data.item && data.item.bizUserMerchant){
            var item = data.item.bizUserMerchant;
            return(
                <View style={{marginTop:data.index == 0 ? Display.w1(12) : Display.w1(8)}}>
                    <MerChantBankListItem key={'a' + item.id} margin={Display.w(40)} onPress={this.select} data={item} />
                    <View style={{marginLeft:Display.w(40),marginRight:Display.w(40)}}>
                        <Divider backgroundColor={"#f4f4f4"} key={'d' + item.id} height={Display.w1(10)}/>
                    </View>
                </View>
            )
        }
    }

    select = (item) => {
        if(item){
            this.openView("GuideRealEstate",{userId:item.userId, code:item.code, allowUnfollow:true});
            //util.touchRouterWechat(item.code,'home',  {userId:item.userId, code:item.code, allowUnfollow:true});
        }
    };

    pingBiCallback=()=>{
        this.setState({pingbiRefresh:!this.state.pingbiRefresh});
    }

    clickClosests =()=>{
        this.setState({distanceTime:0},() =>{
            this.load();
        });
    }

    clickTimeLatest =()=>{
        this.setState({distanceTime:1},() =>{
            this.load();
        });
    }

    clickCitywideRankingTwo  =()=>{
        this.setState({rankingTypeCount:1});
    }

    clickProvincialRanking =()=>{
        this.setState({rankingTypeCount:2});
    }

    clickNationalRanking  =()=>{
        this.setState({rankingTypeCount:3});
    }

    renderView=()=>{
        return(
            <View style={[styles.container,{backgroundColor:"#f6f6f6"}]}>
                <View style={[styles.line,styles.middle,{width:'100%',backgroundColor:'#ffffff'}]}>
                    <TouchableOpacity activeOpacity={0.7} onPress={()=>{this.clickClosests()}} style={{marginLeft:Display.w1(20)}}>
                        <View style={[styles.line,styles.centerView,{width:Display.w1(60),height:Display.w1(40)}]}>
                            <TextView style={{color:this.state.distanceTime == 0 ? "#2E6DFF" : "#a0a0a0",fontSize:14}}>距离最近</TextView>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.7} onPress={()=>{this.clickTimeLatest()}} style={{marginLeft:Display.w1(10)}}>
                        <View style={[styles.line,styles.centerView,{width:Display.w1(60),height:Display.w1(40)}]}>
                            <TextView style={{color:this.state.distanceTime == 1 ? "#2E6DFF" : "#a0a0a0",fontSize:14}}>时间最新</TextView>
                        </View>
                    </TouchableOpacity>
                </View>
                <View style={{width:'100%',height:0.5,backgroundColor:'#eeeeee'}}></View>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent ={this.footView}
                    ref={scrollView => this.scrollView = scrollView}
                    removeClippedSubviews={true}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    ListEmptyComponent={
                        <TouchableOpacity style={[styles.centerView]}>
                            {
                                this.isRefreshing != true ?
                                    <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>:null
                            }

                        </TouchableOpacity>
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                >
                </FlatList>
            </View>
        );
    }

    render(){
        return(
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView="我的关注"/>
                <MultiView status={this.state.status} renderContentView={this.renderView} />
            </View>
        );
    }
}
export default MyFocusShop;


