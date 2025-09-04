import React from 'react';

import NavView from "../../core/NavView";
import styles from"../../core/styles";
import {
    View,
    Image,
    RefreshControl,
    DeviceEventEmitter,
    FlatList,
    Platform, TouchableOpacity, Dimensions
} from 'react-native';
import constant from "../../core/constant";
import Display from "../../core/Display";
import api from "../../core/api";
import FooterView from "../../component/FooterView";
import TextView from "../../component/TextView";
import press from "../../core/press";
import MerChantFilter from "../../MerChantFilter";
import MultiView from "../../component/multiview";
import Refresh from "../../Refresh";
import StatusBar from "../../component/StatusBar";
import StatusBarAndroid from "../../component/StatusBarAndroid";
import MainHomeCity from "../../MainHomeCity";
import MainHomeBg from "../../MainHomeBg";
import ShoppingCartEnter from "../../shoppingcart/ShoppingCartEnter";
//import AnalyticsUtil from "../../AnalyticsUtil";
import IndustryConstant from "../IndustryConstant";
import TravelHomeAds from "./TravelHomeAds";
import TravelHomeItem from "./TravelHomeItem";
import TravelRecommend from "./TravelRecommend";
import util from "../../core/util";

class TravelHome extends NavView {
    constructor(props) {
        super(props);
        this.state = {
            list:[],
            isRefreshing: false,
            listRefreshing:false,
            pingbiRefresh:false,
            filterBarVisible:false,
            orderBy:"distance",
            type:'local',
            tagCodes:api.d.tagMerchantList && api.d.tagMerchantList.subs ? api.d.tagMerchantList.subs : [],
            selectTagIndex:0,
        };

        if(api.d.biddingChannelEnable){
            this.bidLoadFinish = true;
        }
        /////
        this.filter = null;
        this.tag = null;
        this.tagIds = [];

        this.more = false;
        this.isLoadMore = false;

        this.distance = null;
        this.score = null;
        this.sex = null;

        this.sortField = null;
        this.sortOrder = null;

        this.listIdMap = {};

        this.type = "local";
        this.tagCode = IndustryConstant.ROOT_TAG;
        this.pageIndex = 0;
        this.pageLimit = 20;
        this.merchantCityId = api.d.city ? api.d.city.id:1;
        //orderBy:distance,hot,time 排序方式
        this.orderBy = "distance";
        this.firstTime = (new Date()).getTime();
        api.load("merchantHomeList",this.loadMerchant);

        this.topViewHeight = constant.WINDOW.height;


    }

    componentDidMount() {
        ///加载结束事件监听
        this.listenerCity = DeviceEventEmitter.addListener('citySelected',this.cityEvent);
        this.locationChange = DeviceEventEmitter.addListener('firstLocationChange',this.locationEvent);
        this.RecommendListToTopListener = DeviceEventEmitter.addListener('MainHomeToTop',this.toTop);
        //默认白色
        if(this.homeBg){
            this.homeBg.changeColor("#ffffff","#ffffff");
        }
        api.taskTagMerchantList(this.infoTagsSuccess,this.infoTagsError);

        this.load();
    }

    componentWillUnmount(){
        // 移除监听
        this.listenerCity.remove();
        this.RecommendListToTopListener.remove();
        this.locationChange.remove();

    }

    infoTagsSuccess = (status, resultCode, message, data) => {
        if(status == 200 && data){
            api.save('tagMerchantList', data);
            this.setState({tagCodes:data.subs});
            this.load();
        }
    };

    infoTagsError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
    };

    //先加载本地数据
    loadMerchant=()=>{
        var arr = api.d.merchantHomeList;
        if(arr){
            this.setState({list:arr});
        }
    }

    locationEvent = (e) =>{
        if(this.lat == null || this.lat == undefined){
            this.lng =api.d.lng;
            this.lat =api.d.lat;
            this.load();
        }
    }

    load = () => {
        if (this.state.isRefreshing){
            return;
        }
        //this.setState({isRefreshing:true});
        this.type = "local";
        this.merchantCityId = api.d.city ? api.d.city.id:1;
        this.pageIndex = 0;
        this.lng =api.d.lng;
        this.lat =api.d.lat;
        this.firstTime = (new Date()).getTime();

        if(this.state.tagCodes[this.state.selectTagIndex]){
            this.tagCode = this.state.tagCodes[this.state.selectTagIndex].code;
        }
        api.merchantLatLngList(this.type,this.tagCode,this.pageIndex*this.pageLimit,this.pageLimit,this.orderBy,this.merchantCityId,this.lng,this.lat,this.firstTime,this.loadSuccess,this.loadError);

    };

    reLoad = () => {
        if (this.state.isRefreshing){
            return;
        }
        this.setState({isRefreshing:true});
        this.pageIndex = 0;
        this.lng =api.d.lng;
        this.lat =api.d.lat;

        this.firstTime = (new Date()).getTime();
        if(this.state.tagCodes[this.state.selectTagIndex]){
            this.tagCode = this.state.tagCodes[this.state.selectTagIndex].code;
        }
        api.merchantLatLngList(this.type,this.tagCode,this.pageIndex*this.pageLimit,this.pageLimit,this.orderBy,this.merchantCityId,this.lng,this.lat,this.firstTime,this.loadSuccess,this.loadError);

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
        if(this.state.tagCodes[this.state.selectTagIndex]){
            this.tagCode = this.state.tagCodes[this.state.selectTagIndex].code;
        }
        api.merchantLatLngList(this.type,this.tagCode,this.pageIndex*this.pageLimit,this.pageLimit,this.orderBy,this.merchantCityId,this.lng,this.lat,this.firstTime,this.loadMoreSuccess,this.loadError);
    };
    cityEvent=(e)=>{
        this.merchantCityId = api.d.city ? api.d.city.id:1;
        this.type = "local";
        this.toTop();
        this.load();
    }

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
        this.state.isRefreshing = false;

        if(this.orderBy == "distance"){
            this.more =  (data.length == this.pageLimit) || (this.type != "county");
            if(list.length<this.pageLimit){

                if(list.length == 0){
                    if(this.type == "local"){
                        this.type = "province";
                        this.reLoad();
                    }else if(this.type == "province"){
                        this.type = "county";
                        this.reLoad();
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
        this.setState({status:'content', list : list, isRefreshing:false});
        api.save('merchantHomeList', list, (error) => {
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
        // Refresh.location((city) =>{
        //
        // });
        this.load();
        DeviceEventEmitter.emit("merchantHomeReload");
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
        this.type == "local";
        this.load();
    }

    _topViewOnLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.topViewHeight = height;
    }

    topView=()=>{
        return(
            <View onLayout={this._topViewOnLayout}>
                <TravelHomeAds/>
                <View style={[styles.line,{borderRadius:6,backgroundColor:"#ffffff",marginLeft:Display.w1(15),marginTop:Display.w1(15),width:Display.w1(345),height:Display.w1(93)}]}>
                    <TouchableOpacity onPress={()=>{
                            this.openView('MerChantBankTagList',{tag:{code:"190228186142"}});
                    }} style={[styles.centerView,{flex:1,height:Display.w1(93)}]}>
                        <Image source={require("../../img/industry/travel/icon_travel.png")} style={{width:Display.w1(47),height:Display.w1(47)}}></Image>
                        <TextView style={[{fontSize:12,color:"#808080",marginTop:Display.w1(8)}]}>旅游度假</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={()=>{
                        this.openView('MerChantBankTagList',{tag:{code:"190228189862"}});
                    }} style={[styles.centerView,{flex:1,height:Display.w1(93)}]}>
                        <Image source={require("../../img/industry/travel/icon_food.png")} style={{width:Display.w1(47),height:Display.w1(47)}}></Image>
                        <TextView style={[{fontSize:12,color:"#808080",marginTop:Display.w1(8)}]}>餐饮美食</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={()=>{
                        this.openView('MerChantBankTagList',{tag:{code:"190228187768"}});
                    }} style={[styles.centerView,{flex:1,height:Display.w1(93)}]}>
                        <Image source={require("../../img/industry/travel/icon_hotel.png")} style={{width:Display.w1(47),height:Display.w1(47)}}></Image>
                        <TextView style={[{fontSize:12,color:"#808080",marginTop:Display.w1(8)}]}>酒店住宿</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={()=>{
                        this.openView('MerChantBankTagList',{tag:{code:"180720098153"}});
                    }} style={[styles.centerView,{flex:1,height:Display.w1(93)}]}>
                        <Image source={require("../../img/industry/travel/icon_play.png")} style={{width:Display.w1(47),height:Display.w1(47)}}></Image>
                        <TextView style={[{fontSize:12,color:"#808080",marginTop:Display.w1(8)}]}>休闲娱乐</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={()=>{
                        this.openView('MerChantBankTagList',{tag:{code:"190412205726"}});
                    }} style={[styles.centerView,{flex:1,height:Display.w1(93)}]}>
                        <Image source={require("../../img/industry/travel/icon_car.png")} style={{width:Display.w1(47),height:Display.w1(47)}}></Image>
                        <TextView style={[{fontSize:12,color:"#808080",marginTop:Display.w1(8)}]}>车类服务</TextView>
                    </TouchableOpacity>
                </View>

                <View style={[styles.line,{borderRadius:6,backgroundColor:"#ffffff",width:Display.w1(345),marginTop:Display.w1(15),marginLeft:Display.w1(15),height:Display.w1(128)}]}>
                    <TouchableOpacity onPress={()=>{
                        this.openView('MerchantDragonList',{typeCode:"original",typeName:"精选推荐"});
                    }} style={[styles.centerView,{flex:1,height:Display.w1(128)}]}>
                        <Image source={require("../../img/industry/travel/icon_recommend.png")} style={{width:Display.w1(76),height:Display.w1(76)}}></Image>
                        <TextView style={[styles.fontBlue10,{marginTop:Display.w1(6)}]}>精选分类</TextView>
                        <TextView style={[{fontSize:14,color:"#505050",marginTop:Display.w1(2)}]}>精选推荐</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={()=>{
                        this.openView('MerchantDragonList',{typeCode:"universalRebate",typeName:"全民赚佣"});
                    }} style={[styles.centerView,{flex:1,height:Display.w1(128)}]}>
                        <Image source={require("../../img/industry/travel/icon_share.png")} style={{width:Display.w1(76),height:Display.w1(76)}}></Image>
                        <TextView style={[styles.fontBlue10,{marginTop:Display.w1(6)}]}>分享赚佣</TextView>
                        <TextView style={[{fontSize:14,color:"#505050",marginTop:Display.w1(2)}]}>全民赚佣</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={()=>{
                        this.openView('MerchantDragonList',{typeCode:"recommend",typeName:"精品购物"});
                    }} style={[styles.centerView,{flex:1,height:Display.w1(128)}]}>
                        <Image source={require("../../img/industry/travel/icon_shopping.png")} style={{width:Display.w1(76),height:Display.w1(76)}}></Image>
                        <TextView style={[styles.fontBlue10,{marginTop:Display.w1(6)}]}>越买越开心</TextView>
                        <TextView style={[{fontSize:14,color:"#505050",marginTop:Display.w1(2)}]}>精品购物</TextView>
                    </TouchableOpacity>
                </View>
                <TravelRecommend/>
                <View style={[styles.center, {marginTop:Display.w1(15),marginRight:Display.w1(15),marginLeft:Display.w1(15),height:Display.w1(40)}]}>
                    <FlatList
                        ref={scrollView => this.tagTopList = scrollView}
                        renderItem={this.flatTagListItem}
                        data={this.state.tagCodes}
                        keyExtractor={this._keyTagExtractor}
                        removeClippedSubviews={true}
                        scrollEventThrottle={50}
                        horizontal={true}
                        showsHorizontalScrollIndicator={false}
                    />
                </View>

            </View>
        )
    }
    footView=()=>{
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    _keyTagExtractor=(item, index)=>{
        return "tagCode"+item.code;
    }

    _keyExtractor=(item, index)=>{
        return "mainMerchant"+item.code + "index"+index;
    }

    btnSortTag = (index) =>{
        //刷新FlatList
        var list = [];
        //刷新FlatList
        for (var i = 0; i < this.state.tagCodes.length; i++) {
            list.push({code:this.state.tagCodes[i].code, name:this.state.tagCodes[i].name});
        }
        this.setState({selectTagIndex:index, tagCodes:list});
        if (this.tagTopList) {
            var params = {};
            params.animated = true;
            params.index = index;
            params.viewPosition = 0;
            this.tagTopList.scrollToIndex(params);
        }
        this.load();
    }

    flatListItem=(data)=>{
        var item = data.item;
        if(item){
            return(
                <View>
                    <TravelHomeItem margin={Display.w1(15)} onPress={this.select} data={item} />
                </View>
            )
        }
    }

    flatTagListItem=(data)=>{
        var item = data.item;
        var marginLeft = data.index == 0 ? 0 : Display.w1(35);
        if (data.index == this.state.selectTagIndex) {
            return <TouchableOpacity style={[styles.centerView, {marginLeft:marginLeft, height:Display.w1(36)}]} onPress={press.onPress(this.btnSortTag, data.index)}>
                <TextView style={{fontSize:18, color:global_mainColor.mainColor,fontWeight:"500"}}>{item.name}</TextView>
                <View style={[styles.absolute, {bottom:0, width:Display.w1(20), height:Display.w1(3), borderRadius:5, backgroundColor:global_mainColor.mainColor}]}/>
            </TouchableOpacity>
        }else{
            return <TouchableOpacity style={[styles.center, {marginLeft:marginLeft, height:Display.w1(36)}]} onPress={press.onPress(this.btnSortTag, data.index)}>
                <TextView style={{fontSize:16, color:'#040404'}}>{item.name}</TextView>
            </TouchableOpacity>
        }
    }

    select = (item) => {
        if(item){
            //操作埋点
            //AnalyticsUtil.eventCount('business_index');
            //AnalyticsUtil.eventCount('T02_'+item.id);
            //this.openView("GuideRealEstate",{userId:item.userId, code:item.code});
            util.touchRouterWechat(item.code,'home',  {userId:item.userId, code:item.code});

        }
    };

    pingBiCallback=()=>{
        this.setState({pingbiRefresh:!this.state.pingbiRefresh});
    }

    _getItemLayout =(data, index)=> {
        let [length, separator, header] = [(constant.WINDOW.width - 2*Display.w(40))*0.46, Display.w1(10), this.topViewHeight];
        return {length, offset: (length + separator) * index + header, index};
    }

    btnSearch = () => {
        //操作埋点
        //AnalyticsUtil.eventCount('search_home_index');
        this.openView("SearchHistory");
    }

    renderView=()=>{
        return(
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <MainHomeBg ref={homeBg => this.homeBg = homeBg}>
                    <StatusBar/>
                    <StatusBarAndroid isWhite={true}/>
                    <View style={[styles.line,styles.middle,{height:Display.w1(46),marginLeft:Display.w1(15),marginRight:Display.w1(15)}]}>
                        <View style={[styles.line, styles.middle,{marginRight:Display.w1(15)}]}>
                            <MainHomeCity color={global_mainColor.mainColor}/>
                        </View>
                        <View style={[styles.line,styles.middle,{flex:1}]}>
                            <TouchableOpacity activeOpacity={0.6} onPress={this.btnSearch} style={[styles.line,styles.flex, styles.center,styles.middle,{marginRight:Display.w1(15),borderRadius:30,height:Display.w1(28), backgroundColor:'#eeeeeea0'}]}>
                                <View style={{width:Display.w1(15)}}></View>
                                <Image source={require('../../img/merchant/search.png')} style={[{tintColor:"#9d9d9d",width:Display.w1(14),height:Display.w1(14)}]}/>
                                <View style={{width:Display.w1(6)}}></View>
                                <TextView style={{color:"#9d9d9d",fontSize:14}}>搜索...</TextView>
                                <View style={{flex:1}}></View>
                                <TouchableOpacity activeOpacity={0.6} style={[styles.centerView, {
                                    margin: Display.w1(10),
                                    width: Display.w1(28),
                                    height: Display.w1(28)
                                }]}
                                                  onPress={press.onPress(() => {
                                                      //操作埋点
                                                      //AnalyticsUtil.eventCount('scan_home_index');
                                                      DeviceEventEmitter.emit('NavView', {
                                                          func: 'navigate',
                                                          name: "Scan",
                                                          options: {inputType: 1}
                                                      });
                                                  })}>
                                    <Image source={require('../../img/merchant/saoyisao.png')} style={[{
                                        tintColor: "#9d9d9d",
                                        width: Display.w1(14),
                                        height: Display.w1(14)
                                    }]}/>
                                </TouchableOpacity>
                            </TouchableOpacity>
                        </View>
                    </View>
                </MainHomeBg>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    numColumns={2}
                    keyExtractor={this._keyExtractor}
                    ListHeaderComponent={this.topView}
                    ListFooterComponent ={this.footView}
                    removeClippedSubviews={Platform.OS === 'android'}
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
                {
                    this.state.filterBarVisible ?
                        <View style={[styles.absolute,{top:0}]}>
                            <MerChantFilter ref={filterBar => this.filterBar = filterBar}></MerChantFilter>
                        </View>:null
                }
            </View>
        );
    }



    render(){
        return(
            <View style={[styles.container]}>
                <MultiView status={this.state.status} renderContentView={this.renderView} />
                <View style={[styles.absolute,{right:10,bottom:Display.w1(22)}]}>
                    <ShoppingCartEnter></ShoppingCartEnter>
                </View>
            </View>
        );
    }
}
export default TravelHome;
