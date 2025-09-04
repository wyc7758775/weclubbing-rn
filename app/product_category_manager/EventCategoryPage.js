'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';
import {View, DeviceEventEmitter,TouchableOpacity,
    ScrollView,
    RefreshControl,
    Image,
    Dimensions,
    Platform,
} from 'react-native';

import {createMaterialTopTabNavigator} from "react-navigation";

import api from "../core/api";
import Display from "../core/Display";
import NavView from '../core/NavView';
import press from '../core/press';

import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import FooterView from "../component/FooterView";

import constant from "../core/constant";
import styles from "../core/styles";

import MerchantDragonListItem from "../MerchantDragonListItem";
import NomalEmpty from "../empty/NomalEmpty";
import ShareMerchantProduct from "../ShareMerchantProduct";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//单个商品类别页面
class EventCategoryPage extends NavView {
    constructor(props) {
        super(props);
        this.state = {
            status:'content',
            list:[],    //商品list
            sortOrder:'asc',        //顺序(desc:降序; asc:升序)
            sortType:'',            //排序(distance:距离; time:时间; hot:热度; store:商铺; product:产品; price:价格)
            selectTypeIndex:'default',
            typeCodes:'',            //玩法选择
            bShowTypeCodesSelectView:false,
            shareShow:false,
            shareData:null,
        };
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;

        this.categoryCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.categoryCode) {
            this.categoryCode = this.props.navigation.state.params.categoryCode;
        }

        this.categoryName = "";
        if (this.props.navigation.state.params && this.props.navigation.state.params.categoryName) {
            this.categoryName = this.props.navigation.state.params.categoryName;
        }
        //商家code 必传
        this.merchantCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantCode) {
            this.merchantCode = this.props.navigation.state.params.merchantCode;
        }

        //是否是该店员工，商家主页使用
        this.isStaff = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.isStaff) {
            this.isStaff = this.props.navigation.state.params.isStaff;
        }

        this.titleBarHeight = 0;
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
        var params = {};
        params.pageIndex = this.pageIndex;
        params.pageLimit = this.pageLimit;
        params.storeCode = this.merchantCode;
        if (this.state.selectTypeIndex == 'price') {
            params.sortType = 'price';
            params.sortOrder = this.state.sortOrder;
        }else if (this.state.selectTypeIndex == 'hot') {
            params.sortType = 'hot';
            params.sortOrder = 'desc';
        }
        if(this.isStaff){
            if (this.state.selectTypeIndex == 'typeCode' && (this.state.typeCodes == 'original' || this.state.typeCodes == 'inreward' || this.state.typeCodes == 'universalRebate')) {
                params.typeCodes = JSON.stringify([this.state.typeCodes]);
            }else {
                params.typeCodes = JSON.stringify(['original','inreward','universalRebate']);
            }
        }else{
            if (this.state.selectTypeIndex == 'typeCode' && (this.state.typeCodes == 'original' || this.state.typeCodes == 'universalRebate')) {
                params.typeCodes = JSON.stringify([this.state.typeCodes]);
            }else {
                params.typeCodes = JSON.stringify(['original','universalRebate']);
            }
        }
        if (this.categoryCode) {
            params.categoryCode = this.categoryCode;
        }
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedProductTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 1;
        }
        this.setState({status:'loading'});
        api.eventFastHomePage(params, this.eventPageSuccess, this.eventPageError);
    }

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

        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;
        var params = {};
        params.pageIndex = this.pageIndex;
        params.pageLimit = this.pageLimit;
        // params.merchantCode = this.merchantCode;//临时改 merchantCode 和 storeCode支取一个
        params.storeCode = this.merchantCode;
        if (this.state.selectTypeIndex == 'price') {
            params.sortType = 'price';
            params.sortOrder = this.state.sortOrder;
        }else if (this.state.selectTypeIndex == 'hot') {
            params.sortType = 'hot';
            params.sortOrder = 'desc';
        }
        if(this.isStaff){
            if (this.state.selectTypeIndex == 'typeCode' && (this.state.typeCodes == 'original' || this.state.typeCodes == 'inreward' || this.state.typeCodes == 'universalRebate')) {
                params.typeCodes = JSON.stringify([this.state.typeCodes]);
            }else {
                params.typeCodes = JSON.stringify(['original','inreward','universalRebate']);
            }
        }else{
            if (this.state.selectTypeIndex == 'typeCode' && (this.state.typeCodes == 'original' || this.state.typeCodes == 'universalRebate')) {
                params.typeCodes = JSON.stringify([this.state.typeCodes]);
            }else {
                params.typeCodes = JSON.stringify(['original','universalRebate']);
            }
        }
        if (this.categoryCode) {
            params.categoryCode = this.categoryCode;
        }
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedProductTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 1;
        }
        this.setState({status:'loading'});
        api.eventFastHomePage(params, this.eventPageSuccess, this.eventPageError);
    };

    eventPageSuccess = (status, resultCode, message, data) => {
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
            if(this.FooterView){
                this.FooterView.setEnd(!this.more);
            }
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            if(this.FooterView){
                this.FooterView.setEnd(!this.more);
            }
            this.setState({status:'content'});
        }
    };

    eventPageError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setEnd(!this.more);
        }
        this.setState({status:'content'});
    };

    _onLayoutTitleBar = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.titleBarHeight = height + y;
    }

    selectTypeCode = (typeCode) => {
        this.setState({bShowTypeCodesSelectView:false, typeCodes:typeCode}, ()=>{
            this.load();
        });
    }

    shareProduct = (data) =>{
        this.setState({shareShow:!this.state.shareShow, shareData:data});
    }

    openDetail = (data) =>{
        if(data && data.code){
            //操作埋点
            if (Platform.OS === 'ios') {
                this.props.navigation.push("MerchantProduct",{eventCode:data.code});
            }else {
                this.openView('MerchantProduct',{eventCode:data.code});
            }
        }
    }

    selectSort = (index) => {
        var typeCodes = '';
        var sortOrder = 'asc';
        var sortType = '';
        var bShowPop = false;
        var bShouldReload = true;
        if (index == 'default') {
            if (this.state.selectTypeIndex == index) {
                bShouldReload = false;
            }
        }else if (index == 'price') {
            if (this.state.selectTypeIndex == index) {
                sortOrder = this.state.sortOrder == 'asc' ? 'desc' : 'asc';
            }
        }else if (index == 'typeCode') {
            if (this.state.selectTypeIndex == index) {
                bShowPop = !this.state.bShowTypeCodesSelectView;
            }else {
                bShowPop = true;
            }
            bShouldReload = false;
        }else if (index == 'hot') {
            if (this.state.selectTypeIndex == index) {
                bShouldReload = false;
            }
        }

        this.setState({selectTypeIndex:index, typeCodes:typeCodes, sortOrder:sortOrder, sortType:sortType, bShowTypeCodesSelectView:bShowPop}, ()=>{
            if (bShouldReload) {
                this.load();
            }
        });
    }

    //刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.isRefreshing){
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

    renderContentView = () => {

        var arr = [];
        var arrLine = [];

        for (var i = 0; i < this.state.list.length;) {
            var arrLine = [];
            for (var j = 0; j < 2; j++) {
                if (!this.state.list[i]) {
                    // arrLine.push(<View key={'j'+j} style={{width:Display.w1(170)}}/>);
                    i++;
                    break;
                }
                arrLine.push(
                    <View key={j} style={{marginTop:Display.w1(12)}}>
                        <MerchantDragonListItem data={this.state.list[i]} onPressShare={this.shareProduct} openDetail={this.openDetail}/>
                    </View>

                );
                if (j == 0) {
                    arrLine.push(<View key={'j'+j} style={[styles.flex]}/>);
                }
                i++;
            }
            var lineView =  <View key={i} style={[styles.line, {paddingLeft:Display.w1(16), paddingRight:Display.w1(16)}]}>
                {
                    arrLine
                }
            </View>
            arr.push(lineView);
        }

        var infoContent = this.state.shareData ? this.state.shareData.description :"商品详情";

        var shareImg = '';
        if(this.state.shareData && this.state.shareData.fileJson){
            var file = JSON.parse(this.state.shareData.fileJson)
            shareImg = file.illustration[0];
        }

        return (
            <View style={{flex:1, backgroundColor:'#f6f7f8'}}>
                <View onLayout={this._onLayoutTitleBar}>
                    <TitleBar leftView={this.getBackView()} titleView={this.categoryName} bShowBottomLine={false}/>
                </View>
                <View style={[styles.editLine, {height:Display.w1(36), backgroundColor:'#fff'}]}>
                    <TouchableOpacity style={[styles.flex, styles.centerView, {height:'100%'}]} onPress={press.onPress(this.selectSort, 'default')}>
                        {
                            this.state.selectTypeIndex == 'default' ?
                                <TextView style={{fontSize:14, color:'#37424d'}}>推荐排序</TextView>
                                :
                                <TextView style={{fontSize:12, color:'#808080'}}>推荐排序</TextView>
                        }
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.flex, styles.centerView, {height:'100%'}]} onPress={press.onPress(this.selectSort, 'typeCode')}>
                        {
                            this.state.selectTypeIndex == 'typeCode' ?
                                <View style={[styles.editLine]}>
                                    <TextView style={{fontSize:14, color:'#37424d'}}>玩法选择</TextView>
                                    <Image style={{width:Display.w1(5), height:Display.w1(4), marginLeft:2, tintColor:'#202020', resizeMode:"contain"}} source={require('../img/sortDown.png')}/>
                                </View>
                                :
                                <View style={[styles.editLine]}>
                                    <TextView style={{fontSize:12, color:'#808080'}}>玩法选择</TextView>
                                    <Image style={{width:Display.w1(5), height:Display.w1(4), marginLeft:2, tintColor:'#707070', resizeMode:"contain"}} source={require('../img/sortDown.png')}/>
                                </View>
                        }
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.flex, styles.centerView, {height:'100%'}]} onPress={press.onPress(this.selectSort, 'price')}>
                        {
                            this.state.selectTypeIndex == 'price' ?
                                <View style={[styles.editLine]}>
                                    <TextView style={{fontSize:14, color:'#37424d'}}>价格</TextView>
                                    <View style={{marginLeft:2}}>
                                        <Image style={{width:Display.w1(5), height:Display.w1(4), tintColor:this.state.sortOrder == 'asc' ? '#202020' : '#707070', resizeMode:"contain"}} source={require('../img/sortUp.png')}/>
                                        <Image style={{width:Display.w1(5), height:Display.w1(4), marginTop:2, tintColor:this.state.sortOrder == 'asc' ? '#707070' : '#202020', resizeMode:"contain"}} source={require('../img/sortDown.png')}/>
                                    </View>
                                </View>
                                :
                                <View style={[styles.editLine]}>
                                    <TextView style={{fontSize:12, color:'#808080'}}>价格</TextView>
                                    <View style={{marginLeft:2}}>
                                        <Image style={{width:Display.w1(5), height:Display.w1(4), tintColor:'#707070', resizeMode:"contain"}} source={require('../img/sortUp.png')}/>
                                        <Image style={{width:Display.w1(5), height:Display.w1(4), marginTop:2, tintColor:'#707070', resizeMode:"contain"}} source={require('../img/sortDown.png')}/>
                                    </View>
                                </View>
                        }
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.flex, styles.centerView, {height:'100%'}]} onPress={press.onPress(this.selectSort, 'hot')}>
                        {
                            this.state.selectTypeIndex == 'hot' ?

                                <TextView style={{fontSize:14, color:'#37424d'}}>销量</TextView>
                                :
                                <TextView style={{fontSize:12, color:'#808080'}}>销量</TextView>
                        }
                    </TouchableOpacity>
                </View>
                <ScrollView
                    onScroll={this._onScroll}
                    removeClippedSubviews={true}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                >
                    {
                        arr.length > 0?
                            <View>
                                {
                                    arr
                                }
                                <FooterView ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
                            </View>
                            :
                            <View style={[styles.centerView]}>
                                {
                                    this.state.status == 'content' ?
                                        <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
                                        :null
                                }
                            </View>
                    }
                </ScrollView>
                {/*params.typeCodes = JSON.stringify(['original','inreward','universalRebate']);*/}
                {
                    this.state.bShowTypeCodesSelectView ?
                        <View style={[styles.absolute, {top:this.titleBarHeight + Display.w1(36), width:screenW, height:screenH}]}>
                            <View style={{backgroundColor:'#fff'}}>
                                <TouchableOpacity activeOpacity={1} style={[styles.center, {paddingLeft:Display.w1(16), height:Display.w1(40)}]} onPress={press.onPress(this.selectTypeCode, 'original')}>
                                    <TextView style={{fontSize:12, color: "#202020"}}>原价商品</TextView>
                                </TouchableOpacity>
                                <View style={{height:0.5, width:Display.w1(359), backgroundColor:'#eeeeee', marginLeft:Display.w1(16)}}/>
                                <TouchableOpacity activeOpacity={1} style={[styles.center, {paddingLeft:Display.w1(16), height:Display.w1(40)}]} onPress={press.onPress(this.selectTypeCode, 'universalRebate')}>
                                    <TextView style={{fontSize:12, color: "#202020"}}>全民赚佣</TextView>
                                </TouchableOpacity>
                                {
                                    this.isStaff ?
                                        <View>
                                            <View style={{height:0.5, width:Display.w1(359), backgroundColor:'#eeeeee', marginLeft:Display.w1(16)}}/>
                                            <TouchableOpacity activeOpacity={1} style={[styles.center, {paddingLeft:Display.w1(16), height:Display.w1(40)}]} onPress={press.onPress(this.selectTypeCode, 'inreward')}>
                                                <TextView style={{fontSize:12, color: "#202020"}}>名片商城</TextView>
                                            </TouchableOpacity>
                                        </View>
                                        :
                                        null
                                }
                            </View>
                            <TouchableOpacity style={{flex:1, backgroundColor: "#20202080"}} onPress={press.onPress(this.selectSort, 'typeCode')} activeOpacity={1}/>
                        </View>
                        :null
                }
                {
                    this.state.shareShow && this.state.shareData && this.state.shareData.merchant?
                        <TouchableOpacity style = {[styles.absolute, styles.middle, styles.right, {height:'100%', width:'100%', backgroundColor:"#40404070", zIndex:2}]}  mOpacity={1} onPress={this.shareProduct}>
                            <ShareMerchantProduct data={this.state.shareData} eventCode={this.state.shareData.code} productCode={this.state.shareData.code} activityType={this.state.shareData.typeCode} titleString={this.state.shareData.title} userId={this.state.shareData.merchant.userId} merchantCode={this.state.shareData.merchant.code} codeString={api.d.user ? api.d.user.merchantCode : null} descriptionString={infoContent} imgUrl={shareImg}
                                                  onPress={this.shareProduct} />
                            <View style={{height:Display.w1(12)}}/>
                        </TouchableOpacity>: null
                }
            </View>
        );
    };

    render () {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
}


export default EventCategoryPage;
