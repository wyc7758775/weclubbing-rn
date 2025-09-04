"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, TouchableOpacity, DeviceEventEmitter, Image, ScrollView, FlatList, Dimensions, RefreshControl} from 'react-native';

import LinearGradient from 'react-native-linear-gradient';
import Toast from "react-native-root-toast";

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import NavView from "../core/NavView";
import util from "../core/util";
import press from "../core/press";
import TextView from "../component/TextView";
import MultiView from "../component/multiview/index";
import ButtonText from "../component/ButtonText";
import ImageCache from "../component/ImageCache";
import TitleBar from "../component/TitleBar";
import ProductSourceItem from "./ProductSourceItem";
import constant from "../core/constant";
import NomalEmpty from "../empty/NomalEmpty";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//仓储列表
class ProductSourceList extends NavView {

    constructor(props) {
        super(props);
        this.permissionCode = null;
        this.merchantData = null;
        var params = this.props.navigation.state.params;
        if (params){
            if(params.permissionCode){
                this.permissionCode = params.permissionCode;
            }
            if(params.merchantData){
                this.merchantData = params.merchantData;
            }
        }


        //用自己的商家code，如果是权限管理则用传进来的code
        this.merchantCode = null;
        if(api.d.user && api.d.user.merchantCode){
            this.merchantCode = api.d.user.merchantCode;
        }
        if(this.permissionCode){
            this.merchantCode = this.permissionCode;
        }

        this.state = {
            status:'content',
            list:[],
            typeList:[],
            categoryCode:null,      //活动分组选择 null:全部，0:未分类
            merchantData:this.merchantData,
        }
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;
    }

    componentDidMount() {
        this.listenerUpgrade = DeviceEventEmitter.addListener('merchantUpgrade',this.reload);
        this.listenerProductSourceNew = DeviceEventEmitter.addListener('ProductSourceNew',this.reload);
        this.load();
        this.loadProductTypeList();
    }
    componentWillUnmount(){
        this.listenerUpgrade.remove();
        this.listenerProductSourceNew.remove();
    }

    reload = () => {
        this.loadProductTypeList();
        this.load();
    }

    //分类列表
    loadProductTypeList = () => {
        if (api.d.user) {
            var params = {};
            params.storeCode = api.d.user.merchantCode;
            params.countProduct = 0;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.typeCodes = JSON.stringify(['logistics','service','deposit','virtual']);
            params.agency = 0;
            api.eventType_productTypeListget(params, this.loadProductTypeListSuccess, this.loadProductTypeListError);
        }
    }

    loadProductTypeListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({typeList:data.typeList});
        }
    }

    loadProductTypeListError = (status, resultCode, message, data) => {
        Toast.show('获取分类失败'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    load = () => {
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 0;

        if (api.d.user) {
            // var params = {
            //     pageIndex:this.pageIndex,
            //     pageLimit:this.pageLimit,
            //     agentCode:api.d.user.merchantCode,
            //     statuses:JSON.stringify([2]),
            //     productStatuses:JSON.stringify([1]),
            //     sourceTypes:JSON.stringify(["self_sell", 'agent']),
            //     self:1,
            // };
            // api.productAgentMyPage(params, this.loadSuccess, this.loadError);
            var params = {
                pageIndex:this.pageIndex,
                pageLimit:this.pageLimit,
                sourceTypes:JSON.stringify(['self_sell', 'agent']),
                storeCode:this.merchantCode,
                statuses:JSON.stringify([1]),
            };
            if (this.state.categoryCode !== null) {
                params.categoryCode = this.state.categoryCode;
            }
            api.productStorePage(params, this.loadSuccess, this.loadError);
            this.setState({status:'loading'});
        }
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

        if (api.d.user) {
            // var params = {
            //     pageIndex:this.pageIndex,
            //     pageLimit:this.pageLimit,
            //     agentCode:api.d.user.merchantCode,
            //     statuses:JSON.stringify([2]),
            //     productStatuses:JSON.stringify([1]),
            //     sourceTypes:JSON.stringify(["self_sell", 'agent']),
            //     self:1,
            // };
            // api.productAgentMyPage(params, this.loadSuccess, this.loadError);
            var params = {
                pageIndex:this.pageIndex,
                pageLimit:this.pageLimit,
                sourceTypes:JSON.stringify(['self_sell', 'agent']),
                storeCode:this.merchantCode,
                statuses:JSON.stringify([1]),
            };
            if (this.state.categoryCode !== null) {
                params.categoryCode = this.state.categoryCode;
            }
            api.productStorePage(params, this.loadSuccess, this.loadError);
            this.setState({status:'loading'});
        }
    }

    loadSuccess =(status, resultCode, message, data)=> {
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
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
        }
    }

    loadError =(status, resultCode, message, data)=> {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
        Toast.show('获取仓储列表失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    changeProductType =(code)=>{
        this.setState({categoryCode:code}, ()=>{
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
            this.load();
        });
    }

    openAllTypes = () => {
        if (api.d.user) {
            var params = {};
            params.storeCode = api.d.user.merchantCode;
            params.countProduct = 1;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.typeCodes = JSON.stringify(['logistics','service','deposit','virtual']);
            params.agency = 0;
            this.openView('MerchantCardCategorySelectPage', {merchantCode:api.d.user.merchantCode, onPressItemFunc:this.changeProductType, bShowAllCategory:true, bShowNoneCategory:true, productTypeParams:params})
        }
    }

    //上拉刷新
    _onRefresh(){
        if(this.state.isLoadMore){
            return;
        }
        this.load();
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
            this.loadMore();
        }
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    flatListItem=(data)=>{
        if (data) {
            var item = data.item;
            let index = data.index;
            return (
                <View style={{marginTop:index > 0 ? Display.w1(12) : 0}} key={data.index}>
                    <ProductSourceItem merchantData={this.merchantData} data={item} itemType={'list'} go_back_key={this.props.navigation.state.key}/>
                </View>
            );
        }
    }

    flatListCategoryItem = (data) =>{
        var item = data.item;

        let bSelect = this.state.categoryCode === item.code;
        return (
            <TouchableOpacity style={[styles.centerView, {height:Display.w1(28), maxWidth: Display.w1(150), minWidth: Display.w1(72), marginRight:Display.w1(12), paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:14,
                backgroundColor:bSelect ? global_mainColor.mainColor : "#ffffff",
            }]} onPress={press.onPress(this.changeProductType, item.code)}>
                <TextView style={{fontSize:12, color: bSelect ? "#ffffff" : "#202020"}} numberOfLines={1}>{item.name}</TextView>
            </TouchableOpacity>
        );
    }

    renderProductTypeScrollView = () => {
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
                    api.d.user && this.state.typeList.length > 0 ?
                        <View style={{marginLeft:Display.w1(16), marginRight:Display.w1(16), marginTop:Display.w1(13), marginBottom:Display.w1(12)}}>
                            {this.renderProductTypeScrollView()}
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

        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : <View style={{height:Display.w1(20)}}/>;

        return (
            <View style={{backgroundColor:'#f4f4f4', flex:1}}>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    ListHeaderComponent={this.renderHeadrView}
                    ListFooterComponent ={more}
                    ListEmptyComponent={
                        this.state.status == 'content' ?
                            <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
                            :null
                    }
                    onScroll={this._onScroll.bind(this)}
                />
            </View>
        );
    }

    render() {
        return (
            <View style={{flex:1}}>
                <TitleBar leftView={this.getBackView()} titleView={'仓储列表'}/>
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        );
    };
}

export default ProductSourceList;