'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View, Image, TouchableOpacity, ImageBackground, FlatList
} from 'react-native';

import styles from "../core/styles";
import api from "../core/api";
import NavView from '../core/NavView';
import Display from "../core/Display";
import TextView from "../component/TextView";
import util from "../core/util";
import ArrowLeft from "../component/ArrowLeft";
//import AnalyticsUtil from "../AnalyticsUtil";
import NomalEmpty from "../empty/NomalEmpty";
import Username from "../Username";

import MerChantBankListItem from "../MerChantBankListItem";
import MerchantLivesPageItem from "../merchant/MerchantLivesPageItem";
import ShareMerchantProduct from "../ShareMerchantProduct";
import press from "../core/press";
import ImageCache from "../component/ImageCache";
import CustomerOrderDetail from "./CustomerOrderDetail";
import radar from "../component/radar";

class EventOrderPaySuccess extends NavView {

    constructor(props) {
        super(props);

        this.data = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
        }
        this.noDetail = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.noDetail)
        {
            this.noDetail = this.props.navigation.state.params.noDetail;
        }

        this.typeCode = "";
        if (this.props.navigation.state.params && this.props.navigation.state.params.typeCode)
        {
            this.typeCode = this.props.navigation.state.params.typeCode;
        }

        //推荐商家使用
        this.tagCode = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.tagCode)
        {
            this.tagCode = this.props.navigation.state.params.tagCode;
        }

        this.radarScene = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.scene) {
            this.radarScene = this.props.navigation.state.params.scene;
        }

        this.sceneDT = '0';
        if (this.props.navigation.state.params && this.props.navigation.state.params.sceneDT) {
            this.sceneDT = this.props.navigation.state.params.sceneDT;
        }

        this.merchantCode = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantCode) {
            this.merchantCode = this.props.navigation.state.params.merchantCode;
        }
        // this.goBackKey = null;
        // if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
        //     this.goBackKey = this.props.navigation.state.params.go_back_key;
        // }

        this.state = {
            chatRoomList:[],
            merchantList:[],
        };
    }

    componentDidMount() {
        api.guessChatRooms({size:6}, this.guessChatRoomsSuccess, this.guessChatRoomsError);

        var merchantParams = {};
        merchantParams.size = 1;
        if (this.tagCode) {
            merchantParams.tagCodes = JSON.stringify([this.tagCode]);
        }
        api.guessMerchants(merchantParams, this.guessMerchantsSuccess, this.guessMerchantsError);
        // 雷达采集
        this.radarCollect();
    }

    componentWillUnmount() {
        // if (this.goBackKey) {
        //     this.props.navigation.goBack(this.goBackKey);
        // }
    }

    radarCollect = () => {
        if (this.merchantCode && this.merchantCode != '' && api.d.user && api.d.user.id) {
            let orderCode = this.data.code ? this.data.code : this.data;
            let params = {};
            params.merchantCode = this.merchantCode;
            params.userId = api.d.user && api.d.user.id ? api.d.user.id : '';
            params.sceneType = this.radarScene != '' ? this.radarScene : 'APP'; //进入详情的上一页，类别+商家code，例如live202342987472599
            params.sceneDT = this.sceneDT; //进入详情的上一页，具体的id，例如名片id，动态id，商家主页的商家code，直播间的商家code
            params.orderCode = orderCode;
            radar.getOfCurrentRadar('orderType', params);
        }
    }

    guessChatRoomsSuccess =(status, resultCode, message, data)=>{
        if (data) {
            this.setState({chatRoomList:data});
        }
    }

    guessChatRoomsError =(status, resultCode, message, data)=>{
    }

    guessMerchantsSuccess =(status, resultCode, message, data)=>{
        if (data) {
            this.setState({merchantList:data});
        }
    }

    guessMerchantsError =(status, resultCode, message, data)=>{
    }

    openOrder = ()=>{
        if(this.data){

            var orderCode = this.data.code ? this.data.code : this.data;
            this.openView("CustomerOrderDetail",{orderCode:orderCode});
        }
    }

    openLiveRoom = (data) => {
        if (data){
            util.QueryEnterpriseLiveBroadcastList({userId:data.owner, code:data.merchantCode},0);
        }
    }

    selectMerchant = (item) => {
        if(item){
            //this.openView("GuideRealEstate",{userId:item.userId, code:item.code});
            util.touchRouterWechat(item.code,'home',  {userId:item.userId, code:item.code});

        }
    }

    flatListItem=(data)=>{
        if (data) {
            var item = data.item;
            if(!item){
                return null;
            }
            let marginLeft = (data.index + 1) % 2 == 0 ? Display.w1(7) : Display.w1(16);
            let marginTop = data.index < 2 ? Display.w1(16) : Display.w1(8);
            return(
                <View style={{marginTop:marginTop, marginLeft:marginLeft}}>
                    <MerchantLivesPageItem data={item} onPress={this.openLiveRoom}/>
                </View>
            )
        }
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    onPressShare = (data) =>{
        this.productData = data;
        this.setState({shareShow:true});
    }

    render() {
        //分享参数
        var title = this.productData && this.productData.title? this.productData.title :"商品名称";
        var infoContent = this.productData && this.productData.description? this.productData.description :"商品详情";
        var shareImg = '';
        if(this.productData && this.productData.fileJson){
            try{
                var file = JSON.parse(this.productData.fileJson)
                shareImg = file.illustration[0];
            }catch (e) {
            }

        }

        return (
            <View style={styles.container}>
                {/*<TitleBar leftView={this.getBackView()} titleView={"购买成功"}/>*/}
                <ImageBackground style={{width:'100%', height:Display.w1(200)}} source={require('../img/paySuccessBg.png')}>
                    <TouchableOpacity style={[styles.editLine, {paddingHorizontal:Display.w1(16), marginTop:Display.w1(44), height:Display.w1(44)}]} onPress={()=>{
                        this.exitView();
                    }}>
                        <ArrowLeft width={Display.w1(11)} height={Display.w1(19)} stroke={'#fff'}/>
                    </TouchableOpacity>
                    <View style={[styles.centerView, {width:'100%', marginTop:Display.w1(4)}]}>
                        <TextView style={{fontSize:22, color:'#fff', fontWeight:'bold'}}>支付成功</TextView>
                    </View>
                    <View style={[styles.line, styles.centerView, {marginTop:Display.w1(16)}]}>
                        <TouchableOpacity style={[styles.centerView, {width: Display.w1(80), height: Display.w1(28), borderRadius: Display.w1(28), borderColor: "#fff", borderWidth:1}]}
                                          onPress={()=>{
                                              this.popHome();
                                          }}
                        >
                            <TextView style={{fontSize:12, color:'#fff'}}>返回首页</TextView>
                        </TouchableOpacity>
                        {
                            !this.noDetail ?
                                <View style={{width:Display.w1(44)}}/>
                                :null
                        }
                        {
                            !this.noDetail ?
                                <TouchableOpacity style={[styles.centerView, {width: Display.w1(80), height: Display.w1(28), borderRadius: Display.w1(28), borderColor: "#fff", borderWidth:1}]}
                                                  onPress={this.openOrder}
                                >
                                    <TextView style={{fontSize:12, color:'#fff'}}>订单详情</TextView>
                                </TouchableOpacity>
                                :null
                        }
                    </View>


                </ImageBackground>
                {/*推荐企业*/}
                <View style={{flex:1, backgroundColor:'#f6f6f6', marginTop:-Display.w1(12)}}>
                    <View style={{height:Display.w1(156)}}>
                        {
                            this.state.merchantList.length > 0 ?
                                <View style={[styles.absolute, {width:'100%', borderRadius:12}]}>
                                    <TextView style={{marginTop:Display.w1(16), marginLeft:Display.w1(16), fontSize:14, color:'#37424D'}}>推荐企业</TextView>
                                    <View style={{marginVertical:Display.w1(4)}}>
                                        <MerChantBankListItem key={'a0'} rankType={'local'} onPress={this.selectMerchant} data={this.state.merchantList[0]} />
                                    </View>
                                </View>
                                : null
                        }
                        <View style={{height:Display.w1(12)}}/>
                    </View>
                    {/*推荐直播*/}
                    <View style={{flex:1}}>
                        <TextView style={{marginTop:Display.w1(16), marginLeft:Display.w1(16), fontSize:14, color:'#37424D'}}>直播推荐</TextView>
                        <FlatList
                            renderItem={this.flatListItem}
                            data={this.state.chatRoomList}
                            keyExtractor={this._keyExtractor}
                            ListEmptyComponent={
                                <NomalEmpty noticeString={"暂无直播推荐"} height={'100%'}/>
                            }
                            scrollEventThrottle={50}
                            numColumns={2}
                        />
                    </View>
                </View>
                {
                    this.state.shareShow && this.productData && this.productData.merchant?
                        <TouchableOpacity style = {[styles.absolute, styles.middle, styles.right, {height:'100%', width:'100%', backgroundColor:"#40404070", zIndex:2}]}  mOpacity={1} onPress={()=>{this.setState({shareShow:false})}}>
                            <ShareMerchantProduct data={this.productData} type="shareBuy" productCode={this.productData.code} activityType={this.productData.typeCode} id={this.productData.merchant.userId} eventCode={this.productData.code} userId={this.productData.merchant.userId} titleString={title} descriptionString={infoContent} imgUrl={shareImg} onPress={()=>{this.setState({shareShow:false})}}/>
                            <View style={{height:Display.w1(12)}}/>
                        </TouchableOpacity>: null
                }
            </View>
        );
    }

}

export default EventOrderPaySuccess;
