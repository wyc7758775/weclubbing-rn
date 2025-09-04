import React from 'react';

import NavView from "./core/NavView";
import styles from "./core/styles";
import {
    View,
    Image,
    RefreshControl,
    DeviceEventEmitter,
    FlatList,
    InteractionManager, TouchableOpacity
} from 'react-native';
import Divider from "./component/Divider";
import constant from "./core/constant";
import Display from "./core/Display";
import api from "./core/api";
import FooterView from "./component/FooterView";
import TextView from "./component/TextView";
import MerChantHomeBank from "./MerChantHomeBank";
import MerChantHomeTags from "./MerChantHomeTags";
import TitleBar from "./component/TitleBar";
import press from "./core/press";
import MultiView from "./component/multiview";
import MerChantBankListItem from "./MerChantBankListItem";
import MerChantHomeActivity from "./MainHome/component/MerChantHomeActivity";
import * as util from "./core/util";

class MainRelatedbusinesses extends NavView {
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
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.merchantCityId = api.d.city ? api.d.city.id:1;
        //orderBy:distance,hot,time 排序方式
        this.orderBy = "distance";

    }

    componentDidMount() {
        ///加载结束事件监听
        this.listenerCity = DeviceEventEmitter.addListener('citySelected',this.cityEvent);
        this.RecommendListToTopListener = DeviceEventEmitter.addListener('MainHomeMerchantListToTop',this.toTop);
        this.load();
    }

    componentWillUnmount(){
        // 移除监听
        this.listenerCity.remove();
        this.RecommendListToTopListener.remove();
    }
    load = () => {
        if (this.state.isRefreshing){
            return;
        }
        this.setState({
            isRefreshing:true
        });
        this.pageIndex = 0;
        this.lng =api.d.lng;
        this.lat =api.d.lat;
       // api.taskSupplyShelfFilterPage(this.tagIds, this.distance,this.score,this.sex,this.lng,this.lat,this.sortField,this.sortOrder, this.pageIndex, this.pageLimit, this.loadSuccess, this.loadError);
       // api.merchantLatLngList(this.type,this.tagCode,this.pageIndex*this.pageLimit,this.pageLimit,this.orderBy,this.merchantCityId,this.lng,this.lat,this.loadSuccess,this.loadError);
        api.merchantFilterList('country', null, 0, 5, api.d.search,this.merchantCityId, this.loadSuccess, this.loadError);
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
        this.lng =api.d.lng;
        this.lat =api.d.lat;
        this.pageIndex = this.pageIndex + 1;
        api.merchantLatLngList(this.type,this.tagCode,this.pageIndex*this.pageLimit,this.pageLimit,this.orderBy,this.merchantCityId,this.lng,this.lat,this.loadMoreSuccess,this.loadError);

        // InteractionManager.runAfterInteractions(()=>{
        //     api.taskSupplyShelfFilterPage(this.tagIds, this.distance,this.score,this.sex,this.lng,this.lat,this.sortField,this.sortOrder, this.pageIndex, this.pageLimit, this.loadSuccess, this.loadError);
        // });
    };
    cityEvent=(e)=>{
        this.merchantCityId = api.d.city ? api.d.city.id:1;
        this.toTop();
        this.load();
    }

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

    };

    loadMoreSuccess = (status, resultCode, message, data) => {
        var list = this.state.list;
        if(!list){
            list = [];
        }
        if (data) {
            list = list.concat(data);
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
        this.adLoadFinish = false;
        this.taskLoadFinish = false;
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
        if(this.state.isRefreshing){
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

    changeOrderList =(type)=>{
        this.setState({orderBy:type});
        this.orderBy = type;
        this.load();

    }

    tagSelect=(data)=>{
        if (data) {
            this.openView('MerChantBankTagList', {tag: data});
        }
    }


    topView=()=>{
        return(
            <View>
                {/*<MainHomeAdvert/>*/}
                <MerChantHomeBank ref={listHot => this._listHot = listHot}/>
                <MerChantHomeTags focus={false} onPress={(tag) =>{ if(tag.id){this.openView('MerChantBankTagList',{tag:tag});} else {this.openView('MerChantBankTagList', {select:this.tagSelect})} }}/>
                <MerChantHomeActivity/>
                <View style={[styles.line,styles.middle,{paddingLeft:Display.w(40)}]}>
                    <TextView style={[styles.fontTitle18]}>推荐企业</TextView>
                </View>
                <View style={[styles.line,styles.middle,{paddingTop:Display.w1(10),paddingBottom:Display.w1(15),paddingLeft:Display.w(40)}]}>
                    <TouchableOpacity onPress={press.onPress(this.changeOrderList,"distance")}>
                        <TextView style={this.state.orderBy == "distance" ? [styles.fontTitle16]:[styles.fontNomal16]}>距离最近</TextView>
                    </TouchableOpacity>
                    <View style={{width:Display.w1(20)}}></View>
                    <TouchableOpacity onPress={press.onPress(this.changeOrderList,"time")}>
                        <TextView style={this.state.orderBy != "distance" ? [styles.fontTitle16]:[styles.fontNomal16]}>最新上架</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        )
    }

    footView=()=>{
        if (this.state.list && this.state.list.length == 0) {
            return null;
        }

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
                    <MerChantBankListItem key={'a' + item.id} onPress={this.select} data={item} />
                </View>
            )
        }
    }

    select = (item) => {
        if(item){
            //this.openView("GuideRealEstate",{userId:item.userId, code:item.code});
            util.touchRouterWechat(item.code,'home',{userId:item.userId, code:item.code});
        }
    };

    pingBiCallback=()=>{
        this.setState({pingbiRefresh:!this.state.pingbiRefresh});
    }

    renderView=()=>{
        return(
            <View style={[styles.container, {backgroundColor:'#f6f6f6'}]}>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    // ListHeaderComponent={this.topView}
                    ListFooterComponent ={this.footView}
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
                {/* {
                    this.state.filterBarVisible ?
                        <View style={[styles.absolute,{top:0}]}>
                            <MerChantFilter ref={filterBar => this.filterBar = filterBar}></MerChantFilter>
                        </View>:null
                } */}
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
export default MainRelatedbusinesses;


