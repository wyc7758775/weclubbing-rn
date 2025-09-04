import React from 'react';
import {View, DeviceEventEmitter, RefreshControl, Image, TouchableOpacity, FlatList, ScrollView} from "react-native";

import LinearGradient from 'react-native-linear-gradient';
import Toast from "react-native-root-toast";

import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import Display from "../core/Display";
import constant from "../core/constant";
import util from "../core/util";
import NavView from "../core/NavView";

import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import PopupWindow from "../component/PopupWindow";
import FooterView from "../component/FooterView";

import NomalEmpty from "../empty/NomalEmpty";

//import AnalyticsUtil from "../AnalyticsUtil";
import SelfSellingGoodsItem from "./SelfSellingGoodsItem";
import ProductSourceList from "./ProductSourceList";
import MerchantPastDuePopupTips from "../merchantCheckin/MerchantPastDuePopupTips";
import ActivityAndProductNewVirtual from "../pages/goodsManage/selfSell/ActivityAndProductNewVirtual";
import ActivityAndProductNew from "../pages/goodsManage/selfSell/ActivityAndProductNew";

class GroupSelfSellingGoods extends NavView {

    constructor(props) {
        super(props);

        //权限判断
        this.permissionCode = null;
        var params = this.props.navigation.state.params;
        if (params && params.permissionCode){
            this.permissionCode = params.permissionCode;
        }


        this.permissionData = null;
        if (params && params.permissionData){
            this.permissionData = params.permissionData;
        }


        this.showTitle = null;
        if (params && params.showTitle){
            this.showTitle = params.showTitle;
        }

        this.storeCode = null;
        if(api.d.user && api.d.user.merchantCode){
            this.storeCode = api.d.user.merchantCode;
        }

        if(this.permissionCode){
            this.storeCode = this.permissionCode;
        }


        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;

        this.state = {
            status:"content",
            list:[],
            showPopup:false,
            merchantData:null,
            pastDue:false,//企业是否过期
            typeList:[],    //分类list
            categoryCode:null,      //活动分组选择
        };
        //控制只有一个更多按钮弹框
        this.refMap = {};
        this.refShowMore = null;
    }

    componentDidMount() {
        //this.setState({status:'loading'});
        this.load();
        this.loadEventTypeList();
        this.loadMerchantInfo();
        this.pastDuePayListener = DeviceEventEmitter.addListener('pastDuePay',this.loadMerchantInfo);
        this.ActivityEditListener = DeviceEventEmitter.addListener('ActivityEditSuccess',this.reload);
        this.ActivityNewListener = DeviceEventEmitter.addListener('ActivityNewSuccess',this.reload);
    }

    componentWillUnmount(){
        this.pastDuePayListener.remove();
        this.ActivityEditListener.remove();
        this.ActivityNewListener.remove();
    }

    loadMerchantInfo = () => {
        if (api.d.user) {
            //api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
            api.merchantInfo(this.storeCode, this.merchantInfoSuccess, this.merchantInfoError);
        }
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({merchantData:data});
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
        Toast.show('获取企业信息失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    reload = () => {
        this.loadEventTypeList();
        this.load();
    }

    //分类列表
    loadEventTypeList = () => {
        if (this.storeCode) {
            var params = {};
            params.storeCode = this.storeCode;
            params.countEvent = 0;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1, 2, 4]);
            params.sourceType = 'self_sell';
            api.eventType_eventTypeListget(params, this.loadEventTypeListSuccess, this.loadEventTypeListError);
        }
    }

    loadEventTypeListSuccess = (status, resultCode, message, data) => {
        if (data && data.typeList) {
            var categoryCode = null;
            if (data.typeList.length > 0) {
                if (this.state.categoryCode !== null) {
                    for (var i = 0; i < data.typeList.length; i++) {
                        if (this.state.categoryCode == data.typeList[i].code) {
                            categoryCode = data.typeList[i].code;
                            break;
                        }
                    }
                }
            }
            this.setState({typeList:data.typeList, categoryCode:categoryCode});
        }
    }

    loadEventTypeListError = (status, resultCode, message, data) => {
    }

    load = () => {
        if (api.d.user) {
            if (this.isRefreshing){
                return;
            }
            this.isRefreshing = true;

            this.pageIndex = 0;
            var statuses = [1, 2, 4];
            var params = {};
            params.pageIndex = this.pageIndex;
            params.pageLimit = this.pageLimit;
            params.statuses = JSON.stringify(statuses);
            params.storeCode = this.storeCode;//权限共用
            // params.sourceType = 'self_sell';
            params.productStoreCode = this.storeCode;//显示自己的代理产品（有这个就不传sourceType：self_sell）
            if (this.state.categoryCode !== null) {
                params.categoryCode = this.state.categoryCode;
            }
            this.setState({status:'content'});
            api.eventStorePage(params, this.infoSuccess, this.infoError);
        }
        this.hideAllShowMore();
    }

    loadMore = () => {
        if (api.d.user) {
            if (!this.more) {
                return;
            }
            if (this.isLoadMore) {
                return;
            }
            this.pageIndex = this.pageIndex + 1;
            this.isLoadMore = true;
            var statuses = [1, 2, 4];
            var params = {};
            params.pageIndex = this.pageIndex;
            params.pageLimit = this.pageLimit;
            params.statuses = JSON.stringify(statuses);
            params.storeCode = this.storeCode;//权限共用
            // params.sourceType = 'self_sell';
            params.productStoreCode = this.storeCode;//显示自己的代理产品（有这个就不传sourceType：self_sell）
            if (this.state.categoryCode !== null) {
                params.categoryCode = this.state.categoryCode;
            }
            this.setState({status:'content'});
            api.eventStorePage(params, this.infoSuccess, this.infoError);
        }
    };

    infoSuccess = (status, resultCode , message, data) => {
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
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({list:list, status:'content'});
            // for (var i = 0; i < list.length; i++) {
            //     console.warn(list[i].code);
            // }
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
        }
    };

    infoError = (status, resultCode , message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    };

    //刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.isRefreshing){
            return;
        }
        this.load();
        this.loadEventTypeList();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        this.hideAllShowMore();
        if(this.isLoadMore || !this.more){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    showMore = (index) => {
        if (this.refShowMore && this.refShowMore.state && this.refShowMore.state.bShowMore) {
            this.refShowMore.hideShowMore();
        }
        this.refShowMore = this.refMap[index];
    }

    hideAllShowMore = () => {
        if (this.refShowMore && this.refShowMore.state && this.refShowMore.state.bShowMore) {
            this.refShowMore.hideShowMore();
        }
        // for(var key in this.refMap) {
        //     if (this.refMap[key] && this.refMap[key].state && this.refMap[key].state.bShowMore) {
        //         this.refMap[key].hideShowMore();
        //     }
        // }
    }

    showNewSellPopup = () =>{
        this.setState({showPopup:!this.state.showPopup});
    }

    activityTypeSelect = (type, productType, goBackKey) =>{
        if (productType == 'VirtualProduct') {
            this.openView('ActivityAndProductNewVirtual', {activityType:type, merchantData:this.state.merchantData, go_back_key:goBackKey})
        }else if (productType == 'EntityProduct') {
            this.openView('ActivityAndProductNew', {activityType:type, merchantData:this.state.merchantData, go_back_key:goBackKey})
        }
    }

    btnNewProductSell = () => {
        //操作埋点
        //AnalyticsUtil.eventCount('self_selling_newstorage');
        this.openView('ActivityTypeAndProductTypeSelect', {onPress:this.activityTypeSelect});
        this.showNewSellPopup();
    }

    btnNewSell = () => {
        if (!this.state.merchantData) {
            Toast.show('企业数据获取中', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.merchantData && this.state.merchantData.status == 3) {
            Toast.show('您的企业入驻时间已到期，暂时不能使用该功能', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else{
            this.showNewSellPopup();
            // this.openView('MerchantActivityNew', {merchantData:this.state.merchantData});
        }
    }

    changeEventType =(code)=>{
        this.setState({categoryCode:code}, ()=>{
            try {
                var index = 0;
                if (code === 0) {
                    if (this.categoryScrollView) {
                        this.categoryScrollView.scrollToEnd();
                    }
                }else {
                    for (var i = 0; i < this.state.typeList.length; i++) {
                        if (code == this.state.typeList[i].code) {
                            index = i + 1;
                            break;
                        }
                    }
                    if (this.categoryScrollView) {
                        var params = {};
                        params.animated = true;
                        params.index = index;
                        params.viewPosition = 0;
                        this.categoryScrollView.scrollToIndex(params);
                    }
                }
                this.load()
            } catch (e) {

            }

        });
    }

    openAllTypes = () => {
        if (this.storeCode) {
            var params = {};
            params.storeCode = this.storeCode;
            params.countEvent = 0;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1, 2, 4]);
            params.sourceType = 'self_sell';
            this.openView('MerchantCardCategorySelectPage', {merchantCode:this.storeCode, onPressItemFunc:this.changeEventType, eventTypeParams:params})
        }
    }

    flatListItem=(data)=>{
        var item = data.item;
        let index = data.index;
        return(
            <View key={index} style={{marginTop:index > 0 ? Display.w1(12) : 0}}>
                <SelfSellingGoodsItem permissionData={this.permissionData} data={item} onPress={this.reload}
                                      ref={(ref)=>{this.refMap[index]=ref;}}
                                      onPressShowMore={()=>{
                                          this.showMore(index);
                                      }}
                />
            </View>
        )
    }

    footView=()=>{
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    _keyExtractor=(item, index)=>{
        if(item && item.id && item.modifiedTime){
            return "id"+item.id+"time"+item.modifiedTime;
        }else{
            return "index"+index;
        }
    }

    flatListCategoryItem = (data) =>{
        var item = data.item;

        let bSelect = this.state.categoryCode === item.code;
        return (
            <TouchableOpacity style={[styles.centerView, {height:Display.w1(28), maxWidth: Display.w1(150), minWidth: Display.w1(72), marginRight:Display.w1(12), paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:14,
                backgroundColor:bSelect ? global_mainColor.mainColor : "#ffffff",
            }]} onPress={press.onPress(this.changeEventType, item.code)}>
                <TextView style={{fontSize:12, color: bSelect ? "#ffffff" : "#202020"}} numberOfLines={1}>{item.name}</TextView>
            </TouchableOpacity>
        );
    }

    renderEventTypeScrollView = () => {
        var arr = [];
        arr.push({name:'全部商品', code:null});

        for (var i = 0; i < this.state.typeList.length; i++) {
            let item = this.state.typeList[i];
            arr.push(item)
        }

        arr.push({name:'未分类', code:0});

        return (
            <FlatList horizontal={true} showsHorizontalScrollIndicator={false} style={{marginRight:Display.w1(36)}}
                      renderItem={this.flatListCategoryItem}
                      keyExtractor={ (item, index)=>{
                          return "index"+index + 'code' + item.code;
                      } }
                      data={arr}
                      ref={(ref)=>{
                          if (ref) {
                              this.categoryScrollView = ref
                          }
                      }}
            />
        );
    }

    renderHeadrView = () => {
        return (
            <View>
                {
                    this.state.typeList.length > 0 ?
                        <View style={{marginLeft:Display.w1(16), marginRight:Display.w1(16), marginTop:Display.w1(13), marginBottom:Display.w1(12)}}>
                            {/*<ScrollView horizontal={true} showsHorizontalScrollIndicator={false} style={{marginRight:Display.w1(36)}}>*/}
                                {/*{this.renderEventTypeScrollView()}*/}
                                {/*<View style={{width:Display.w1(10)}}/>*/}
                            {/*</ScrollView>*/}
                            {this.renderEventTypeScrollView()}
                            <TouchableOpacity style={[styles.absolute, {right:0}]} activeOpacity={1}
                                              onPress={press.onPress(this.openAllTypes)}
                            >
                                <LinearGradient colors={["rgba(255, 255, 255, 0)", "rgba(246, 247, 248, 1)"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                                style={[styles.bottom, styles.center, {height:Display.w1(28), width:Display.w1(56)}]}
                                >
                                    <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('../img/icon/allType.png')}/>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                        :<View style={{height:Display.w1(12)}}/>
                }
            </View>

        )
    }

    renderContentView = () => {
        return (
            <View style={[styles.container, {backgroundColor:'#f6f7f8'}]}>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListHeaderComponent ={this.renderHeadrView}
                    ListFooterComponent ={this.footView}
                    ListEmptyComponent={
                        this.state.status == 'content' ?
                            <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
                            :
                            null
                    }
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                />
                {/*/!*企业过期提示*!/*/}
                {/*<MerchantPastDuePopupTips merchantData={this.state.merchantData}/>*/}
                <View style={[styles.right]}>
                    <TouchableOpacity style={[styles.centerView, {backgroundColor:global_mainColor.mainColor, height:Display.w1(48)}]} activeOpacity={1}
                                      onPress={press.onPress(this.btnNewSell)}
                    >
                        <TextView style={{color:'#ffffff', fontSize:16}}>发布自卖商品</TextView>
                    </TouchableOpacity>
                </View>
                {
                    this.state.showPopup ?
                        <PopupWindow visible={this.state.showPopup} mOpacity={1}
                                     backgroundColor="#40404030" onClose={this.showNewSellPopup}>
                            <View style={[styles.absolute, styles.line, {width:constant.WINDOW.width, height:Display.w1(150), bottom:0, backgroundColor:"#f4f4f4", borderTopLeftRadius:3, borderTopRightRadius:3}]}>
                                <TouchableOpacity style={[styles.flex, styles.centerView]} onPress={press.onPress(this.btnNewProductSell)}>
                                    <Image style={{width:Display.w1(30), height:Display.w1(30)}} source={require("../img/merchant/group/SourceGoodsNew.png")}/>
                                    <TextView style={{fontSize:12, marginTop:Display.w1(10), color:"#323232"}}>新增仓储并发布</TextView>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.flex, styles.centerView]} onPress={press.onPress( ()=> {
                                    this.openView('ProductSourceList',{permissionCode:this.permissionCode,merchantData:this.permissionData});
                                    this.showNewSellPopup();
                                    //操作埋点
                                    //AnalyticsUtil.eventCount('self_selling_selectstorage');
                                } )}>
                                    <Image style={{width:Display.w1(30), height:Display.w1(30)}} source={require("../img/merchant/group/SourceGoodsList.png")}/>
                                    <TextView style={{fontSize:12, marginTop:Display.w1(10), color:"#323232"}}>从仓储选择</TextView>
                                </TouchableOpacity>
                            </View>
                        </PopupWindow>
                        :null
                }
            </View>
        )
    }

    render() {

        return (
            <View style={[styles.container]}>
                {
                    this.showTitle ?
                        <TitleBar leftView={this.getBackView()} titleView={"自卖商品"}/>:null
                }
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        );
    }
}
export default GroupSelfSellingGoods;
