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
    TouchableOpacity, Image, ScrollView, ListView
} from 'react-native';
import styles from "../core/styles";
import NavView from '../core/NavView';
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import FooterView from "../component/FooterView";
import MerChantBankListItem from "../MerChantBankListItem";
import TextView from "../component/TextView";
import api from "../core/api";
import * as Display from "../core/Display";

import TagCodeSubsSelectBar from "../MainHome/component/TagCodeSubsSelectBar";
import CitySelectPop from "./component/CitySelectPop";
import * as util from "../core/util";


class MerchantTagList extends NavView {

    constructor(props) {
        super(props);
        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});

        this.tag = null;
        if(this.props.navigation.state.params && this.props.navigation.state.params.tag){
            this.tag = this.props.navigation.state.params.tag;
        }
        this.state = {
            status:'content',
            selectTagIndex:0,
            list:[],
            sortType:'time', //time/distance/hot
            orderBy:'distance',           //orderBy:distance,hot,time 排序方式
            tagCodeParent:this.tag,         //一级分类
            tagCodeSub:null,                //二级分类
        };

        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount(){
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
        if (this.state.tagCodeSub) {
            params.tagCode = this.state.tagCodeSub.code;
        }else if (this.state.tagCodeParent) {
            params.tagCode = this.state.tagCodeParent.code;
        }

        if (type == 'province' && this.cityPopRef) {
            params.provinceId = this.cityPopRef.getProvinceId();
        }else if (type == 'local' && this.cityPopRef) {
            params.merchantCityId = this.cityPopRef.getMerchantCityId();
        }
        api.merchantList(params, this.loadSuccess, this.loadError);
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

    reLoad = () => {
        this.load();
    };

    //上拉刷新
    _onRefresh(){
        if(this.isLoadMore || this.isRefreshing){
            return;
        }
        this.reLoad();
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

    tagSelectOnPress = (tag) => {
        if (tag && tag.code) {
            this.setState({tagCodeSub:tag}, this.load);
        }else {
            this.setState({tagCodeSub:null}, this.load);
        }
    }

    footView = () => {
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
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
            return(
                <View style={{marginTop:data.index == 0 ? Display.w1(12) : Display.w1(8)}}>
                    <MerChantBankListItem key={'a' + item.id} margin={Display.w(40)} onPress={this.select} data={item} />
                </View>
            )
        }
    }

    renderCityView = () => {
        let cityName = api.d.city && api.d.city.name;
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
        var titleStr = "";
        if(this.state.tagCodeParent){
            titleStr = this.state.tagCodeParent.name;
        }

        return (
            <View style={{width:'100%', backgroundColor:'#fff'}}>
                <TitleBar leftView={this.getBackView()} titleView={titleStr}/>
                <TagCodeSubsSelectBar tagCodeParent={this.state.tagCodeParent} tagOnPress={this.tagSelectOnPress}/>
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
                    }]} onPress={()=>{ this.setState({orderBy:'time'}, this.load); }}>
                        <TextView style={{fontSize:11, color:this.state.orderBy == 'time' ? global_mainColor.mainColor : '#D8D8D8'}}>{'最新上架'}</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    renderContentView = () => {
        return (
            <View style={{flex:1, backgroundColor:'#F6F6F6'}}>
                {this.headView()}
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent ={this.footView}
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
                <CitySelectPop onPress={this.selectCity} top={Display.w1(162)}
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

export default MerchantTagList;
