"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    FlatList,
    ScrollView,
    Dimensions,
    Platform
} from 'react-native';
import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import press from "../core/press";
import NavView from "../core/NavView";
import util from "../core/util";
import TextView from "../component/TextView";
import constant from "../core/constant";
import VideoCache from "../component/VideoCache";

import FitImage from "../FitImage";

import StatusBarTextColor from "../StatusBarTextColor";
import Toast from "react-native-root-toast";
import TitleBar from "../component/TitleBar";
import ImageCache from "../component/ImageCache";
import MerchantClertApply from "../card/MerchantClertApply";
import TeamRecruitShare from "./TeamRecruitShare";
import ShareTeamRecruit from "../ShareTeamRecruit";
import NomalEmpty from "../empty/NomalEmpty";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class TeamRecruitDynamicDetail extends NavView {

    constructor(props) {
        super(props);
        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
        }
        this.state = {
            status:'',//为了刷新界面用的字段
            // title:this.listData[this.curDynamicIndex].typeName,
            list:[],
            showProduct:false,
            shareInvitation:false,
        }

        this.pageIndex = 1;
        this.pageLimit = 20;
        this.wHeight = constant.WINDOW.height;
    }

    componentDidMount() {
        //收到监听
        if(this.data && this.data.merchant && this.data.merchant.code){
            this.merchantCode = this.data.merchant.code;
            this.load();
        }
    }

    componentWillUnmount() {
    }

    load =()=>{
        var params = {};
        this.pageIndex = 1;
        params.storeCode = this.merchantCode;
        params.pageIndex = this.pageIndex;
        params.pageLimit = this.pageLimit;
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedProductTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 1;
        }
        api.internalRewardEventPage(params, this.internalRewardEventPageSuccess, this.internalRewardEventPageError);
    }

    loadMore =()=>{
        var params = {};
        this.pageIndex = this.pageIndex+ 1;
        params.storeCode = this.merchantCode;
        params.pageIndex = this.pageIndex;
        params.pageLimit = this.pageLimit;
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedProductTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 1;
        }
        api.internalRewardEventPage(params, this.internalRewardEventPageSuccess, this.internalRewardEventPageError);
    }


    internalRewardEventPageSuccess =(status, resultCode, message, data)=>{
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
            this.isLoadMore = false;
            this.setState({list:list,isRefreshing:false});
        }else{
            this.more = false;
            this.isLoadMore = false;
            this.setState({status:'content',isRefreshing:false});
        }
    }
    internalRewardEventPageError =(status, resultCode, message, data)=>{
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    }



    getItem = (data, index) => {
        if(!data){
            return null;
        }
        var name = data.title;
        var content = data.description;
        var source = "";
        var fileUrls = data.fileJson ? JSON.parse(data.fileJson) : null;
        if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
            source = api.toSource(fileUrls.illustration[0]);
        }
        var sold = 0;
        if(data.onshelf && data.onshelf.onshelfSkus && data.onshelf.onshelfSkus.length>0){
            var skus = data.onshelf.onshelfSkus;
            for(var i = 0 ;i<skus.length;i++){
                var price = skus[i].price;
                if(i == 0){
                    sold = price ;
                }else{
                    if(sold > price){
                        sold = price;
                    }
                }
            }
            sold = util.fen2yuan(sold);
        }else if (data.minPriceYuan) {
            sold = data.minPriceYuan;
        }

        return (
            <View style={{borderWidth:1,borderColor:"#eeeeee",backgroundColor:"#ffffff",borderRadius:3,marginTop:Display.w1(5),marginBottom:Display.w1(10),width:Display.w1(106),marginLeft:Display.w1(15),
                padding:Display.w1(8),paddingTop:Display.w1(5)}}>
                <ImageCache source={source} borderRadius={3} width={Display.w1(90)}height={Display.w1(90)}></ImageCache>
                <View style={[styles.line,styles.middle, {marginTop:Display.w1(10)}]}>
                    <TextView style={[styles.fontDeepMid14]} ellipsizeMode={"tail"} numberOfLines={1}>{name}</TextView>
                </View>
                <View style={{marginTop:Display.w1(6)}}>
                    <TextView style={[styles.fontDeep10]} ellipsizeMode={"tail"} numberOfLines={2}>{content}</TextView>
                </View>
                <View style={[styles.line,styles.middle,{marginTop:Display.w1(6)}]}>
                    <View style={{flex:1}}>
                        <TextView style={[styles.fontRed10]}>售价 ¥{sold}</TextView>
                    </View>
                </View>
            </View>
        );
    }


    renderItem = (item) => {
        return this.getItem(item.item, item.index);
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    /**
     * 滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        let x = event.nativeEvent.contentOffset.x;
        let width = event.nativeEvent.layoutMeasurement.width;
        let contentWidth = event.nativeEvent.contentSize.width;

        if(this.isLoadMore || !this.more){
            return;
        }
        if(x+width>=contentWidth-20){
            this.loadMore();
        }
    }

    mainLyout =(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.wHeight = height;
    }

    render() {

        var productList = this.state.list;
        var description = this.data? this.data.description:"";
        var jsonUrl = null;
        var images = [];
        var caches = [];
        var merchant = null;
        if(this.data && this.data.merchant){
            merchant = this.data.merchant;
        }
        if(this.data && this.data.jsonUrl){
            jsonUrl = JSON.parse(this.data.jsonUrl);
            if(jsonUrl.length>0){
                for(var i =0 ;i<jsonUrl.length;i++){
                    if(jsonUrl[i].type == "image"){
                        images.push(
                            jsonUrl[i].value
                        )
                    }
                }
            }

            for(var j = 0;j<images.length;j++){
                let index = j;
                let item = images[j];
                caches.push(
                    <TouchableOpacity key={"img"+i}
                                      onPress={ ()=> {
                                          this.openView("MediaPageView",{list:images, index:index});
                                      }} activeOpacity={1}>
                        <FitImage source={item} width={Display.w1(345)} index={index} isMediaView={true} sources={images}/>
                    </TouchableOpacity>
                )
            }
        }

        return (
            <View onLayout={this.mainLyout} style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"招聘详情"}/>
                <ScrollView>
                    <View style={{marginLeft:Display.w1(15),marginRight:Display.w1(15),marginBottom:Display.w1(50)}}>
                        {caches}
                        <TextView style={[styles.fontDeep14,{marginTop:Display.w1(15), marginBottom:Display.w1(121)}]}>{description}</TextView>
                    </View>

                </ScrollView>
                {
                    this.state.showProduct ?
                        <View style = {[styles.absolute,{bottom:Display.w1(50),height:this.wHeight-Display.w1(50), width:constant.WINDOW.width,  backgroundColor:"#40404070"}]}>
                            <TouchableOpacity style = {{flex:1, width:constant.WINDOW.width}} onPress={()=>{this.setState({showProduct:false})}}/>
                            <View>
                                <View style={{width:constant.WINDOW.width,height:1,backgroundColor:"#eeeeee"}}></View>
                                <View style={[{backgroundColor:"#ffffff"}]}>
                                    <FlatList
                                        renderItem={this.renderItem}
                                        ListEmptyComponent={
                                            <NomalEmpty width={Display.w1(375)} height={Display.w1(150)} noticeString={'努力加载完成，但列表空空如也'}/>
                                        }
                                        data={productList}
                                        keyExtractor={this._keyExtractor}
                                        scrollEventThrottle={50}
                                        horizontal={true}
                                        showsHorizontalScrollIndicator={false}
                                        onScroll={this._onScroll.bind(this)}
                                    />
                                </View>
                            </View>
                        </View>
                        :null
                }

                <View style={[styles.absolute,{bottom:0,width:constant.WINDOW.width,height:Display.w1(52),backgroundColor:"#ffffff"}]}>
                    <View style={{width:constant.WINDOW.width,height:1,backgroundColor:"#eeeeee"}}></View>
                    <View style={[styles.line,styles.middle, {paddingLeft:Display.w1(20), paddingRight:Display.w1(16), flex:1}]}>

                        <TouchableOpacity onPress={()=>{
                            this.openView("GuideRealEstate",{code:this.merchantCode});
                            //util.touchRouterWechat(this.merchantCode,'home',  {code:this.merchantCode});

                        }} style={[styles.centerView,{flex:1}]}>
                            <Image source={require('../img/icon/cooperative.png')} style={{tintColor:"#37424D",width:Display.w1(20),height:Display.w1(20)}}></Image>
                            <TextView style={[{fontSize:10,color:'#37424D'}]}>企业</TextView>
                        </TouchableOpacity>
                        <View style={{flex:1}}/>
                        <TouchableOpacity onPress={()=>{this.setState({showProduct:!this.state.showProduct})}} style={[styles.centerView]}>
                            <Image source={require('../img/icon/icon_goods.png')} style={{tintColor:"#37424D",width:Display.w1(20),height:Display.w1(20)}}></Image>
                            <TextView style={[{fontSize:10,color:"#37424D"}]}>商品</TextView>
                        </TouchableOpacity>
                        <View style={{flex:1}}/>
                        <TouchableOpacity onPress={()=>{
                            this.setState({shareInvitation:true});
                        }} style={[styles.centerView]}>
                            <Image source={require('../img/icon/icon_share.png')} style={{tintColor:"#37424D",width:Display.w1(20),height:Display.w1(20)}}></Image>
                            <TextView style={[{fontSize:10,color:"#37424D"}]}>分享</TextView>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={press.onLogin(()=>{
                            if(merchant){
                                this.openView("MerchantClertApply",{data:merchant});
                            }
                        })} style={[styles.centerView,{backgroundColor:global_mainColor.mainColor, marginLeft:Display.w1(40), borderRadius:18, width:Display.w1(184), height:Display.w1(36)}]}>
                            <TextView style={[styles.fontWhiteTitle14]}>立即成为事业合伙人</TextView>
                        </TouchableOpacity>
                    </View>
                </View>

                {
                    this.state.shareInvitation && images.length>0?
                        <TouchableOpacity style = {[styles.absolute,{height:this.wHeight, width:constant.WINDOW.width,  backgroundColor:"#40404070"}]}  mOpacity={1} onPress={()=>{this.setState({shareInvitation:false})}}>
                            <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>
                                <ShareTeamRecruit data={this.data} imgUrl={images[0]} onPress={()=>{this.setState({shareInvitation:false})}}/>
                            </View>
                        </TouchableOpacity>: null
                }
            </View>
        );

    }

}

export default TeamRecruitDynamicDetail;
