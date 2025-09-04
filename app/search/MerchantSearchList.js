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
import MultiView from "../component/multiview/index";
import MerChantBankListItem from "../MerChantBankListItem";
import util from "../core/util";


//搜索所有商家
class MerchantSearchList extends NavView {
    constructor(props) {
        super(props);
        this.state = {
            list:[],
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

        this.pageLimit = 10;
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
        this.load();
    }

    componentWillUnmount(){
    }

    load = () => {
        if (this.state.isRefreshing){
            return;
        }
        this.setState({
            isRefreshing:true
        });
        this.pageIndex = 0;
        var city = api.d.searchCity ? api.d.searchCity : api.d.city;
        api.merchantFilterList('country', null, this.pageIndex*this.pageLimit, this.pageLimit, api.d.search, city ? city.id : 1, this.loadSuccess, this.loadError);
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
        var city = api.d.searchCity ? api.d.searchCity : api.d.city;
        api.merchantFilterList('country', null, this.pageIndex*this.pageLimit, this.pageLimit, api.d.search, city ? city.id : 1, this.loadMoreSuccess, this.loadError);
    };

    loadSuccess = (status, resultCode, message, data) => {
        var list = [];
        if (data) {
            list = data;
        }
        this.more = data.length == this.pageLimit;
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
            for(var i= 0;i<data.length;i++){
                var item = data[i];
                if(this.listIdMap[item.id] == null || this.listIdMap[item.id] == undefined){
                    this.listIdMap[item.id] = item;
                    arr.push(item);
                }
            }
            list = list.concat(arr);
        }

        this.more = data.length == this.pageLimit;
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(!this.more);
        }
        this.setState({status:'content', list : list, isRefreshing:false});
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status:'error', isRefreshing:false});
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
     * @private
     */
    _onScroll(event) {
        if(this.state.isRefreshing || this.isLoadMore){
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
        var item = data.item;
        if(item){
            return(
                <View style={{marginTop:data.index == 0 ? Display.w1(12) : Display.w1(8)}}>
                    <MerChantBankListItem key={'a' + item.id} margin={Display.w(40)} onPress={this.select} data={item} />
                </View>
            )
        }
    }

    select = (item) => {
        if(item){
            //this.openView("GuideRealEstate",{userId:item.userId, code:item.code});
            util.touchRouterWechat(item.code,'home',  {userId: item.userId, code: item.code});
        }
    };

    pingBiCallback=()=>{
        this.setState({pingbiRefresh:!this.state.pingbiRefresh});
    }

    renderView=()=>{
        return(
            <View style={[styles.container,{backgroundColor:"#f6f6f6"}]}>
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
            <TitleBar leftView={this.getBackView()} titleView="相关企业"/>
                <MultiView status={this.state.status} renderContentView={this.renderView} />
            </View>
        );
    }
}
export default MerchantSearchList;


