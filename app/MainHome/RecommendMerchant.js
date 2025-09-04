'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';

import {
    View, Image, TouchableOpacity, Platform, ListView, Dimensions, RefreshControl, ScrollView,
    DeviceEventEmitter, FlatList} from 'react-native';

import Toast from "react-native-root-toast";
import Refresh from "../Refresh";
import styles from "../core/styles";
import NavView from '../core/NavView';
import api from '../core/api';
import Display from "../core/Display";
import NomalEmpty from "../empty/NomalEmpty";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import FooterView from "../component/FooterView";
import ArrowLeft from "../component/ArrowLeft";
import TextInput from "../component/textinput";

import StatusBarAndroid from "../component/StatusBarAndroid";
import StatusBar from "../component/StatusBar";
import CitySelectPop from "./component/CitySelectPop";

import * as press from "../core/press";

import MerChantBankListItem from "../MerChantBankListItem";
import TagCodeSelectBar from "../MainHome/component/TagCodeSelectBar";
import RecommendMerchantExample from "./RecommendMerchantExample";
import {connect} from "react-redux";
import * as util from "../core/util";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//标杆企业
class RecommendMerchant extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
            selectTagIndex:0,
            list:[],
            sortType:'time', //time/distance/hot
            search:'',
            orderBy:'distance',           //orderBy:distance,hot,time 排序方式
        }
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;

        this.tagCode = null;
    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount() {
    }

    load = () => {
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 0;

        this.loadApi();
    };

    loadMore = () => {
        if(!this.more){
            return;
        }
        if (this.isLoadMore){
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;
        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }

        this.loadApi();
    };

    loadApi = () => {
        let type = 'local';
        if (this.cityPopRef) {
            type = this.cityPopRef.getType();
        }
        var params = {};
        params.type = type;
        params.skip = this.pageIndex*this.pageLimit;
        params.limit = this.pageLimit;
        params.orderBy = this.state.orderBy;
        params.filter = this.state.search;
        params.recommendType = "benchmarking";
        if (this.tagCode) {
            params.tagCode = this.tagCode;
        }

        if (type == 'province' && this.cityPopRef) {
            params.provinceId = this.cityPopRef.getProvinceId();
        }else if (type == 'local' && this.cityPopRef) {
            params.merchantCityId = this.cityPopRef.getMerchantCityId();
        }

        api.biz_recommend_merchant_list_filter(params, this.loadSuccess, this.loadError);
    }

    loadSuccess = (status, resultCode, message, data) => {
        if (data) {
            var list = this.state.list;
            if (this.pageIndex == 0) {
                list = data;
            } else {
                if (data.length) {
                    list = list.concat(data);
                }
            }
            if (this.FooterView) {
                this.FooterView.setEnd(data.length != this.pageLimit);
            }

            this.more = data.length == this.pageLimit;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({list: list});
        }else {
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            if(this.FooterView){
                this.FooterView.setLoadding(false);
            }
        }
        this.setState({status:'content'});
    };

    loadError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
    };

    reload=()=>{
        this.load();
    }

    //上拉刷新
    _onRefresh(){
        if(this.isLoadMore || this.isRefreshing){
            return;
        }
        this.reload();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.isRefreshing || this.isLoadMore){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    search = (value) => {
        if(value == null)return;
        let tempStr = value.trim();
        if (value !== tempStr)
        {
            return;
        }
        this.load();
    }

    tagSelectOnPress = (tag) => {
        if (tag && tag.code) {
            this.tagCode = tag.code;
            this.load();
        }else {
            this.tagCode = null;
            this.load();
        }
    }

    footView = () => {
        if (this.state.list && this.state.list.length == 0) {
            return null;
        }

        return(
            <FooterView ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    select = (item) => {
        if(item){
            //this.openView("GuideRealEstate",{userId:item.userId, code:item.code});
            util.touchRouterWechat(item.code,'home',{userId:item.userId, code:item.code});
        }
    };

    selectRegion = () =>{
        this.cityPopRef && this.cityPopRef.show();
    };

    selectCity = (city, type) => {
        this.setState({status:'content'});
        this.load();
    };

    _keyExtractor=(item, index)=>{
        return "index"+item.id;
    }

    flatListItem=(data)=>{
        var item = data.item;
        if(item){
            if (typeof item == 'string') {
                //公共事务不展示这个入口
                let { MerchantInfoReducer } = this.props;
                if(MerchantInfoReducer && MerchantInfoReducer.official && MerchantInfoReducer.official == 1){
                    return null;
                }
                return(
                    <View>
                        {
                            Platform.OS === "ios" && api.d.event_hidden == 1 ? null :
                                <TouchableOpacity style={{marginTop:Display.w1(16), marginBottom:Display.w1(8), marginLeft:Display.w1(16)}} onPress={
                                    ()=>{
                                        this.openView('RecommendMerchantExample')
                                    }}>
                                    <Image style={{width:Display.w1(343), height:Display.w1(64)}} source={require('../img/mainhome/recommend_merchant_ad.png')}/>
                                </TouchableOpacity>
                        }
                    </View>
                )
            }else {
                return(
                    <View style={{marginTop:data.index == 0 ? Display.w1(12) : Display.w1(8)}}>
                        <MerChantBankListItem key={'a' + item.id} margin={Display.w(40)} onPress={this.select} data={item} />
                    </View>
                )
            }
        }
    }

    renderCityView = () => {
        let cityName = '';
        if (this.cityPopRef && this.cityPopRef.getName()) {
            cityName = this.cityPopRef.getName();
        }

        return (
            <TouchableOpacity onPress={this.selectRegion} style={[styles.editLine]}>
                <TextView style={{fontSize:14, color:"#37424D", marginRight:Display.w1(4)}}>{cityName}</TextView>
                <Image style={{width:Display.w1(8), height:Display.w1(8), tintColor:'#37424D'}} source={require('../img/mainhome/down.png')}/>
            </TouchableOpacity>
        );
    }

    headView = () => {
        return (
            <View style={{width:screenW, backgroundColor:'#fff'}}>
                <StatusBar/>
                <StatusBarAndroid/>
                <View style={[styles.editLine, {height:Display.w1(44)}]}>
                    <TouchableOpacity style={[styles.centerView, {height:'100%', paddingHorizontal:Display.w1(16)}]} onPress={this.exitView}>
                        <Image style={{width: Display.w1(10), height: Display.w1(16), resizeMode: "contain", tintColor:'#37424D'}} source={require("../pages/myFavorite/images/icon_back.png")}/>
                        {/*<ArrowLeft stroke={'#37424D'}/>*/}
                    </TouchableOpacity>
                    <TextView style={{fontSize:16, color:'#37424D', fontWeight:'500'}}>标杆商家展示</TextView>
                    <View style={styles.flex}/>
                    <View style={[styles.editLine, {height:Display.w1(32), width:Display.w1(203), borderRadius:16, marginRight:Display.w1(16), backgroundColor:'#F6F6F6', paddingHorizontal:Display.w1(8)}]}>
                        <Image style={{width:Display.w1(12), height:Display.w1(12), tintColor:'#808080'}} source={require('../img/icon/search.png')}/>
                        <TextInput
                            onChangeText={(content) => {
                                this.setState({search:content},()=>{
                                    if (content == ''){
                                        this.search(content);
                                    }
                                });
                            }}
                            placeholder={'搜索标杆商家'}
                            underlineColor="transparent"
                            value={this.state.search}
                            returnKeyType='search'
                            onSubmitEditing={(event)=>this.search(event.nativeEvent.text)}
                            style={[{fontSize:12, flex:1, color:'#a0a0a0', paddingLeft:Display.w1(16), height:Display.w1(40), paddingRight:Display.w1(16)}]}/>
                    </View>
                </View>
                <TagCodeSelectBar tagOnPress={this.tagSelectOnPress} rootCode={'benchmarkingMerchant'}/>
                <View style={{height:1, width:'100%', backgroundColor:'#EEEEEE'}}/>
                <View style={[styles.editLine, {height: Display.w1(44), paddingHorizontal:Display.w1(16)}]}>
                    {this.renderCityView()}
                    <View style={styles.flex}/>
                    <TouchableOpacity style={[styles.centerView, {
                        marginLeft: Display.w1(16),
                        minWidth: this.state.orderBy == 'distance' ? Display.w1(58) + 2 : Display.w1(58),
                        height: this.state.orderBy == 'distance' ? Display.w1(22) + 2 : Display.w1(22),
                        borderRadius: 12,
                        backgroundColor: this.state.orderBy == 'distance' ? global_mainColor.mainColorOpacityBg : 'transparent',
                        borderWidth: 1,
                        borderColor: this.state.orderBy == 'distance' ? 'transparent' : '#D8D8D8'
                    }]} onPress={()=>{ this.setState({orderBy:'distance'}, this.load); }}>
                        <TextView style={{fontSize:11, color:this.state.orderBy == 'distance' ? global_mainColor.mainColor : '#D8D8D8'}}>{'距离最近'}</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.centerView, {
                        marginLeft: Display.w1(16),
                        minWidth: this.state.orderBy == 'time' ? Display.w1(58) + 2 : Display.w1(58),
                        height: this.state.orderBy == 'time' ? Display.w1(22) + 2 : Display.w1(22),
                        borderRadius: 12,
                        backgroundColor: this.state.orderBy == 'time' ? global_mainColor.mainColorOpacityBg : 'transparent',
                        borderWidth: 1,
                        borderColor: this.state.orderBy == 'time' ? 'transparent' : '#D8D8D8'
                    }]} onPress={()=>{
                        ///开启定位
                        if(api.d.lng && api.d.lat){
                            this.setState({orderBy:'time'},
                                this.load);
                        }else{
                            Refresh.location((city) => {
                                this.setState({orderBy:'time'},
                                    this.load);
                            });
                        }
                        }}>
                        <TextView style={{fontSize:11, color:this.state.orderBy == 'time' ? global_mainColor.mainColor : '#D8D8D8'}}>{'最新上架'}</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }


    renderContentView =()=> {
        let list = [];
        for (let i = 0; i < this.state.list.length; i++) {
            list.push(this.state.list[i])
        }
        if (list.length >= 3) {
            list.splice(3, 0, 'ad');
        }else {
            list.push('ad');
        }

        return (
            <View style={[styles.container,{backgroundColor: '#f6f6f6'}]}>
                {this.headView()}
                <FlatList
                    renderItem={this.flatListItem}
                    data={list}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent ={this.footView}
                    ListEmptyComponent ={<NomalEmpty noticeString={"努力加载完成，但列表空空如也"} />}
                    removeClippedSubviews={true}
                    ref={scrollView => this.scrollView = scrollView}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                />
                <CitySelectPop onPress={this.selectCity} top={Display.w1(152)}
                               ref={
                                   (ref) => {
                                       if (ref) {
                                           this.cityPopRef = ref;
                                       }
                                   }
                               }
                />
            </View>
        );
    }
    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
        );
    }
}

const mapStateToProps = (state) => {
    const { MerchantInfoReducer } = state
    return {
        MerchantInfoReducer:MerchantInfoReducer,
    }

}

export default connect(mapStateToProps)(RecommendMerchant);
