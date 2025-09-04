import React from 'react';

import NavView from "../../core/NavView";
import styles from "../../core/styles";
import {
    View,
    RefreshControl,
    DeviceEventEmitter,
    FlatList,
    TouchableOpacity,
    Image, Platform,StatusBar
} from 'react-native';

import Display from "../../core/Display";
import api from "../../core/api";
import FooterView from "../../component/FooterView";
import TextView from "../../component/TextView";
import press from "../../core/press";
import util from "../../core/util";
import MerChantFilter from "../../MerChantFilter";
import MultiView from "../../component/multiview";
import constant from "../../core/constant";
import StatusBarIOS from "../../component/StatusBar";
import StatusBarAndroid from "../../component/StatusBarAndroid";
import ButtonText from "../../component/ButtonText";
import ShoppingCartEnter from "../../shoppingcart/ShoppingCartEnter";
//import AnalyticsUtil from "../../AnalyticsUtil";
import IndustryConstant from "../../industry/IndustryConstant";
import storage from "../../core/storage";
import NomalEmpty from "../../empty/NomalEmpty";
import FurnitureProductItem from "./FurnitureProductItem";
import FurniturePlazaAds from "./FurniturePlazaAds";

class FurnitureProduct extends NavView {
    constructor(props) {
        super(props);

        var list = [];
        list.push({code:IndustryConstant.ROOT_TAG, name:'全部商品'});
        let arr = api.d.tagMerchantList && api.d.tagMerchantList.subs ? api.d.tagMerchantList.subs : [];
        let tags = list.concat(arr);
        this.state = {
            list:[],
            isRefreshing: false,
            listRefreshing:false,
            pingbiRefresh:false,
            filterBarVisible:false,
            orderBy:"distance",
            type:'local',
            productTypeCode:null,
            search:'',
            shareShow:false,
            bgColor:"#3e7dd6",
            tagCodes:tags,
            selectTagIndex:0,
        };

        if(api.d.biddingChannelEnable){
            this.bidLoadFinish = true;
        }
        /////
        this.filter = null;
        this.tag = null;
        this.tagIds = [];

        this.pageLimit = 14;
        this.pageIndex = 1;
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
        this.pageLimit = 30;
        this.merchantCityId = api.d.city ? api.d.city.id:1;
        //orderBy:distance,hot,time 排序方式
        this.orderBy = "distance";
        this.productData = null;
        this.screenH = constant.WINDOW.width;

        //加载缓存
        storage.getItem(
            "productHomeList",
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
        ///加载结束事件监听
        this.listenerCity = DeviceEventEmitter.addListener('citySelected',this.cityEvent);
        this.productListToTopListener = DeviceEventEmitter.addListener('MainHomeProductListToTop',this.toTop);
        this.setState({status:'loading'});
        this.load();
    }

    componentWillUnmount(){
        // 移除监听
        this.listenerCity.remove();
        this.productListToTopListener.remove();
        if(this.cartTimer){
            clearTimeout(this.cartTimer)
        }
        this.initTagList();
    }

    initTagList = () => {
        if(!api.d.tagMerchantList){
            this.loadTagList();
            return;
        }
    }

    loadTagList =()=>{
        api.taskTagMerchantList(this.infoTagsSuccess,this.infoTagsError);
    }

    infoTagsSuccess = (status, resultCode, message, data) => {
        if(status == 200 && data){
            api.save('tagMerchantList', data);
            var list = [];
            list.push({code:IndustryConstant.ROOT_TAG, name:'全部商品'});
            let arr = list.concat(data.subs);
            this.setState({tagCodes:arr});
            this.load();
        }
    };

    infoTagsError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
    };

    locationEvent = (e) =>{
        if(this.lat == null || this.lat == undefined){
            this.lng =api.d.lng;
            this.lat =api.d.lat;
            this.load();
        }
    }

    load = () => {
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 0;
        this.setState({isEmptyList:false});
        var params = {};
        params.pageIndex = this.pageIndex;
        params.pageLimit = this.pageLimit;

        params.productTypeCode = this.state.productTypeCode;

        if(this.state.productTypeCode == 'logistics'){
            params.addressType = 'user';
        }

        if(this.state.productTypeCode == 'service'){
            params.sortType = "distance";
            params.sortOrder = 'asc';
        }else{
            params.sortType = "time";
            params.sortOrder = 'desc';
        }
        var code = this.tagCode;
        var tagCodes = [code];
        params.tagCodes = code ? JSON.stringify(tagCodes) : null;
        params.lng = api.d.lng;
        params.lat = api.d.lat;
        params.keyword = this.state.search;
        params.typeCodes = JSON.stringify(["original","universalRebate"]);
        params.locationCityId = api.d.locationCity ? api.d.locationCity.id : null;
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedProductTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 1;
        }
        api.eventFastPage(params, this.eventPageSuccess, this.eventPageError);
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
        var params = {};
        params.pageIndex = this.pageIndex;
        params.pageLimit = this.pageLimit;
        params.productTypeCode = this.state.productTypeCode;

        if(this.state.productTypeCode == 'logistics'){
            params.addressType = 'user';
        }

        if(this.state.productTypeCode == 'service'){
            params.sortType = "distance";
            params.sortOrder = 'asc';
        }else{
            params.sortType = "time";
            params.sortOrder = 'desc';
        }
        var code = this.tagCode;
        var tagCodes = [code];
        params.tagCodes = code ? JSON.stringify(tagCodes) : null;

        params.lng = api.d.lng;
        params.lat = api.d.lat;
        params.keyword = this.state.search;
        params.typeCodes = JSON.stringify(["original","universalRebate"]);
        params.locationCityId = api.d.locationCity ? api.d.locationCity.id : null;
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedProductTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 1;
        }
        api.eventFastPage(params, this.eventPageSuccess, this.eventPageError);
        this.setState({isEmptyList:false});
    };

    eventPageSuccess = (status, resultCode, message, data) => {
        if (data) {
            var list = this.state.list;
            if (data && data.list) {
                if(data.index <= 1){
                    list = data.list;
                    //保存本地数据
                    storage.setItem(
                        "productHomeList",
                        JSON.stringify(list),
                        (error) => {
                        }
                    );

                } else if(data.list.length){
                    list = list.concat(data.list);
                }
            }
            this.pageIndex = data.index;
            this.pageLimit = data.limit;
            this.more = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;
            var isEmptyList = list.length > 0 ? false : true;
            this.setState({list:list, status:'content',isRefreshing:false, isEmptyList:isEmptyList});

        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
        }
    };

    eventPageError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content',isRefreshing:false,});
    };

    cityEvent=(e)=>{
        this.toTop();
        this.load();
    }

    reload=()=>{
        this.load();
        DeviceEventEmitter.emit("mainProductReload");
    }


    btnSortTag = (index) =>{
        //刷新FlatList
        var list = [];
        //刷新FlatList
        for (var i = 0; i < this.state.tagCodes.length; i++) {
            list.push({code:this.state.tagCodes[i].code, name:this.state.tagCodes[i].name});
        }
        if( this.state.tagCodes[index] &&  this.state.tagCodes[index].code){
            this.tagCode = this.state.tagCodes[index].code;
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

    dwSortType = (typeStr) =>{
        if (typeStr == 'logistics') {
            //操作埋点
            //AnalyticsUtil.eventCount('produce_logistics');
        }else if (typeStr == 'service') {
            //操作埋点
            //AnalyticsUtil.eventCount('produce_shop');
        }

        this.state.productTypeCode = typeStr;
        this.setState({productTypeCode:typeStr,isRefreshing:true});
        this.load();
    }

    //上拉刷新
    _onRefresh(){
        if(this.state.isRefreshing){
            return;
        }

        this.reload();
    }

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
    onScroollBegin =()=>{
        if(this.shopCart){
            this.shopCart.hideCard();
        }
    }

    onScroollEnd =()=>{
        if(this.shopCart){
            this.shopCart.showCard();
        }
    }

    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;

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
        if(this.cartTimer){
            clearTimeout(this.cartTimer)
        }
        this.cartTimer = setTimeout(()=>{
            if(this.shopCart){
                this.shopCart.showCard();
            }
        },1400)

    }

    changeColor =(color)=>{
        this.setState({bgColor:color});
    }


    _topViewOnLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.topViewHeight = height;
    }

    topView=()=>{
        return(
            <View onLayout={this._topViewOnLayout}>
                <View style={[styles.line,styles.middle,{paddingTop:Display.w1(10),paddingLeft:Display.w1(15)}]}>
                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(72),height:Display.w1(28),borderRadius:14,backgroundColor:this.state.productTypeCode == null ? global_mainColor.mainColor:"#eeeeee"}]} onPress={press.onPress(this.dwSortType,null)}>
                        <TextView style={this.state.productTypeCode == null ? [styles.fontWhite14]:[styles.fontNomal14]}>全部</TextView>
                    </TouchableOpacity>
                    <View style={{width:Display.w1(15)}}></View>
                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(72),height:Display.w1(28),borderRadius:14,backgroundColor:this.state.productTypeCode == "service" ? global_mainColor.mainColor:"#eeeeee"}]}  onPress={press.onPress(this.dwSortType,"service")}>
                        <TextView style={this.state.productTypeCode == 'service' ? [styles.fontWhite14]:[styles.fontNomal14]}>到店商品</TextView>
                    </TouchableOpacity>
                    <View style={{width:Display.w1(15)}}></View>
                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(72),height:Display.w1(28),borderRadius:14,backgroundColor:this.state.productTypeCode == "logistics" ? global_mainColor.mainColor:"#eeeeee"}]}  onPress={press.onPress(this.dwSortType,"logistics")}>
                        <TextView style={this.state.productTypeCode == 'logistics' ? [styles.fontWhite14]:[styles.fontNomal14]}>物流商品</TextView>
                    </TouchableOpacity>
                </View>
                <TouchableOpacity style={{marginTop:Display.w1(16),marginBottom:Display.w1(16),marginLeft:Display.w1(16)}} onPress={()=>{
                    var d = api.d.user;
                    if(d){
                        util.jumpProductPlazaPage();
                    }else{
                        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"Login"});
                    }
                }}>
                    <Image source={require('../../img/industry/furniture/banner.png')} style={[{width:Display.w1(255),height:Display.w1(60)}]}/>
                </TouchableOpacity>
                {/*<FurniturePlazaAds></FurniturePlazaAds>*/}
                {/*<SourcePLazaHomeAds></SourcePLazaHomeAds>*/}
            </View>
        )
    }
    footView=()=>{
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }
    _keyExtractor=(item, index)=>{
        return "mainProduct"+index;
    }

    _keyTagExtractor=(item, index)=>{
        return "tagCode"+item.code;
    }

    onPressShare =(data)=>{
        this.productData = data;
        this.setState({shareShow:true});
    }

    flatListItem=(data)=>{
        if (data) {
            var item = data.item;
            return (
                <View key={data.index} style={{marginLeft:Display.w1(15),marginBottom:Display.w1(20)}}>
                    <FurnitureProductItem AnalyticsTypeStr={'produce_selected'} data={item} onPressShare={this.onPressShare}/>
                </View>
            );
        }
    }

    flatTagListItem=(data)=>{
        var item = data.item;
        if (data.index == this.state.selectTagIndex) {
            return <TouchableOpacity style={[styles.centerView, {width:Display.w1(88),height:Display.w1(48)}]} onPress={press.onPress(this.btnSortTag, data.index)}>
                <TextView style={{fontSize:18, color:global_mainColor.mainColor,fontWeight:"400"}}>{item.name}</TextView>
            </TouchableOpacity>
        }else{
            return <TouchableOpacity style={[styles.centerView, {backgroundColor:"#f6f6f6",width:Display.w1(88),height:Display.w1(48)}]} onPress={press.onPress(this.btnSortTag, data.index)}>
                <TextView style={{fontSize:16, color:'#040404'}}>{item.name}</TextView>
            </TouchableOpacity>
        }
    }

    select = (item) => {
        if(item){
            //this.openView("GuideRealEstate",{userId:item.userId, code:item.code});
            util.touchRouterWechat(item.code,'home',  {userId:item.userId, code:item.code});

        }
    };

    _onContainLayout =(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.screenH = height;
    }
    renderView=()=>{
        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more && this.state.list.length > 0 ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : null;
        //分享参数
        var title = this.productData ? this.productData.title :"商品名称";
        var infoContent = this.productData? this.productData.description :"商品详情";
        var shareImg = '';
        if(this.productData && this.productData.fileJson){
            var file = JSON.parse(this.productData.fileJson)
            shareImg = file.illustration[0];
        }
        let topView = this.topView();
        return(
            <View onLayout={this._onContainLayout} style={[styles.container,{backgroundColor:"#ffffff"}]}>
                <View style={{backgroundColor:"#ffffff",width:constant.WINDOW.width}}>
                    <StatusBarIOS/>
                    <StatusBarAndroid isWhite={true}/>
                    <View style={[styles.line,styles.centerView,{height:Display.w1(45),marginLeft:Display.w1(15),marginRight:Display.w1(15)}]}>
                        <TextView style={[{fontSize:20,color:"#323232",fontWeight:'400'}]}>商品</TextView>
                        <TouchableOpacity activeOpacity={0.6} style={[styles.absolute,{right:Display.w1(16),width:Display.w1(22),height:Display.w1(22)}]} onPress={press.onPress(()=>{
                            if(api.d.user){
                                DeviceEventEmitter.emit('NavView',{func:'navigate', name:"ShoppingCartList"});
                            }else{
                                DeviceEventEmitter.emit('NavView',{func:'navigate', name:"Login"});
                            }
                        })}>
                            <Image source={require('../../img/industry/furniture/shopping_car.png')} style={[{width:Display.w1(20),height:Display.w1(20)}]}/>
                        </TouchableOpacity>
                    </View>

                </View>
                <View style={[styles.line,{flex:1}]}>
                    <View style={{width:Display.w1(88)}}>
                        <FlatList
                            ref={scrollView => this.tagTopList = scrollView}
                            renderItem={this.flatTagListItem}
                            data={this.state.tagCodes}
                            keyExtractor={this._keyTagExtractor}
                            removeClippedSubviews={true}
                            scrollEventThrottle={50}
                            showsVerticalScrollIndicator={false}
                        />
                    </View>
                    <View style={{width:Display.w1(287),height:"100%"}}>
                        {topView}
                        <FlatList
                            renderItem={this.flatListItem}
                            data={this.state.list}
                            keyExtractor={this._keyExtractor}
                            ListEmptyComponent={
                                <TouchableOpacity style={[styles.centerView]}>
                                    {
                                        !this.isRefreshing ?
                                            <NomalEmpty noticeString={"努力加载完成，但列表空空如也"}/>:null
                                    }

                                </TouchableOpacity>
                            }
                            ListFooterComponent ={more}
                            removeClippedSubviews={Platform.OS === 'android'}
                            showsVerticalScrollIndicator={false}
                            ref={scrollView => this.scrollView = scrollView}
                            onMomentumScrollEnd = {this.onScroollEnd}
                            onMomentumScrollBegin = {this.onScroollBegin}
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
                </View>


                {/*{*/}
                {/*    this.state.filterBarVisible ?*/}
                {/*        <View style={[styles.absolute,{top:0}]}>*/}
                {/*            <MerChantFilter ref={filterBar => this.filterBar = filterBar}></MerChantFilter>*/}
                {/*        </View>:null*/}
                {/*}*/}
            </View>
        );
    }



    render(){
        return(
            <View style={[styles.container]}>
                <MultiView status={this.state.status} renderContentView={this.renderView} />
                {/*<View style={[styles.absolute,{right:0,bottom:Display.w1(22)}]}>*/}
                {/*    <ShoppingCartEnter  ref={(ref)=>{this.shopCart = ref;}}></ShoppingCartEnter>*/}
                {/*</View>*/}
            </View>
        );
    }
}
export default FurnitureProduct;
