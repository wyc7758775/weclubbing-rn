/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    TextInput,
    TouchableOpacity,
    Text,
    View,
    StyleSheet,
    ScrollView,
    Image,
    FlatList,
    RefreshControl
} from "react-native";
import NavView from "../core/NavView";
import styles from "../core/styles";
import TextView from "../component/TextView";
import Display from "../core/Display";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import api from "../core/api";
import * as util from "../core/util";
import ImageCache from "../component/ImageCache";
import ButtonText from "../component/ButtonText";
import TeamTimeSelect from "./TeamTimeSelect";
import constant from "../core/constant";
import ShareInvitationStaff from "../ShareInvitationStaff";
import Divider from "../component/Divider";
import Toast from "react-native-root-toast";
import NomalEmpty from "../empty/NomalEmpty";

class TeamUserMerchantCuBuy extends NavView {
    constructor(props) {
        super(props);
        this.data = api.d.TeamUserMerchantDetailData;
        this.state={
            status:"content",
            list:[],
            isLoadMore:false,
            isRefreshing:false,
            soldStatus:"count_desc",
            bonusStatus:"price_esc",
            selectType:0,
            startTime:null,
            endTime:null,
            shareShow:false,
        }
        this.pageIndex = 1;
        this.pageLimit = 20;
        this.isLoadMore = false;
        this.selectType = 0;
        this.soldStatus = "count_desc";
        this.bonusStatus = "price_desc";
        this.startTime = null;
        this.endTime =  null;
        this.wHeight = constant.WINDOW.height;
    }

    static defaultProps = {
        height: 1,
        backgroundColor: '#FFFFFF',
        margin: 0,
    };

    props: {
        backgroundColor: any,
        height: PropTypes.number,
        margin: PropTypes.number,
    };

    changeTime =(startTime,endTime)=>{
        this.startTime =null;
        this.endTime =  null;
        var st = null;
        var et = null;
        if(startTime && endTime){
            st = util.format(startTime);
            et = util.format(endTime);
            this.startTime = util.format(startTime) + " 00:00:00";
            this.endTime =  util.format(endTime) + " 23:59:59";
        }
        this.setState({startTime:st,endTime:et,isRefreshing:true});
        this.load();
    }


    updateShareSuccess =(status, resultCode, message, data)=>{
        Toast.show('绑定成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.load();
    }
    updateShareError =(status, resultCode, message, data)=>{
        Toast.show('绑定失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }
    updateShareRelation = (userCode) =>{
        if(userCode && this.data && this.data.userCode){
            let params = {};
            params.targetUserCode = JSON.stringify([this.data.userCode]);
            params.shareUserCode = userCode;
            params.storeCode =api.d.user? api.d.user.merchantCode:"";
            api.user_upadte_share(params,this.updateShareSuccess,this.updateShareError);
        }else{
            Toast.show('操作失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }

    }


    load=()=>{
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 1;
        var newParams = {};
        newParams.pageIndex = this.pageIndex;
        newParams.pageLimit = this.pageLimit;
        newParams.storeCode = api.d.user ? api.d.user.merchantCode:"";
        newParams.beginTime = this.startTime;
        newParams.userCode = this.data ? this.data.userCode:"";
        this.setState({isLoadMore:true});
        api.rebate_list_customer_buy_store(newParams, this.merchantNewSuccess, this.merchantNewError);
    }
    loadMore = () => {
        if(this.more){
            return;
        }
        if (this.state.isLoadMore){
            return;
        }
        this.isLoadMore = true;
        var newParams = {};
        newParams.pageIndex = this.pageIndex;
        newParams.pageLimit = this.pageLimit;
        newParams.storeCode = api.d.user ? api.d.user.merchantCode:"";
        newParams.beginTime = this.startTime;
        newParams.userCode = this.data ? this.data.userCode:"";
        this.setState({isLoadMore:true});
        api.rebate_list_customer_buy_store(newParams, this.merchantNewSuccess, this.merchantNewError);

    };
    merchantNewSuccess = (status, resultCode, message, data) => {
        if (data) {
            let arr = [];
            var list = this.state.list;
            if (data.list) {
                if(data.index <= 1){
                    arr = data.list;
                } else{
                    arr = list.concat(data.list);
                }
            }
            this.more = data.list.length != data.limit;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.pageIndex = this.pageIndex + 1;
            this.setState({isRefreshing:false,isLoadMore:false,list:arr, status:'content'});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({isRefreshing:false,isLoadMore:false,status:'content'});
        }
    };

    merchantNewError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({isRefreshing:false,isLoadMore:false,status:'content'});
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({merchantData:data});
        }
    }
    merchantInfoError = (status, resultCode, message, data) => {
        this.setState({status:'content'})
    }
    //刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.isRefreshing){
            return;
        }
        this.setState({isRefreshing:true});
        this.load();
    }
    /**
     * 滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(this.isLoadMore || !this.more){
            return;
        }
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }
    //列表的key
    _keyExtractor = (item, index) => ("item"+index);


    componentDidMount() {
        //this.setState({status:'loading'});
        this.load();

    }
    componentWillUnmount(){

    }

    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.wHeight = height;
    }

    //订单销售item
    orderAgentItem = (data) =>{
        if(!data){
            return null;
        }
        let source = data.headimg ? api.toSource(data.headimg) : "";
        let name = data.name ? data.name : "销售名称";
        let orderNum = data.orderNum ? data.orderNum : "0";
        let time = "";
        if(data.createdTime && data.createdTime.length>0){
            let d = data.createdTime.trim().split(/\s+/);
            time = d.length>0 ? d[0]:"";
        }
        let typeString = "APP";
        let isBing = data.isBound && data.isBound == 1;

        return (
            <View style={[styles.line,styles.middle,{paddingTop:Display.w1(16),paddingBottom:Display.w1(16)}]}>
                <ImageCache source={source} borderRadius={3} width={Display.w1(32)}height={Display.w1(32)}></ImageCache>
                <View style={[styles.center,{width:Display.w1(130),height:Display.w1(32),marginLeft:Display.w1(8)}]}>
                    <View style={[styles.line,styles.middle,{width:Display.w1(130)}]}>
                        <TextView numberOfLines={1} style={[styles.fontDeep12,{width:Display.w1(110)}]}>{name}</TextView>
                        <View style={{flex:1}}></View>
                        <View style={[styles.line,styles.middle]}>
                            <TextView style={[styles.fontDeep10]}>{orderNum}</TextView>
                            <View style={{padding:2,marginLeft:Display.w1(8),borderRadius:3,borderWidth:1,borderColor: "#5fa4e9"}}>
                                <TextView style={[styles.fontBlue8]}>订单</TextView>
                            </View>
                        </View>
                    </View>
                    <TextView style={[styles.fontNomal10]}>{isBing ? "绑定时间":"关联时间"}：{time}</TextView>
                </View>

                <View style={{flex:1}}></View>
                <View style={[styles.centerView,{backgroundColor:"#f1f2f5",width:Display.w1(40),height:Display.w1(16),borderRadius:Display.w1(8)}]}>
                    <TextView style={[styles.fontBlue10]}>{typeString}</TextView>
                </View>

                <TouchableOpacity onPress={()=>{
                    if(!isBing){
                        this.updateShareRelation(data.userCode);
                    }
                }} style={[styles.centerView,{marginLeft:Display.w1(24),backgroundColor: isBing ?"#f1f2f5":global_mainColor.mainColor,width:Display.w1(68),height:Display.w1(26),borderRadius:Display.w1(13)}]}>
                    {
                        isBing ?
                            <TextView style={{fontSize:14,color:"#bbbec1"}}>已绑定</TextView>:
                            <TextView style={{fontSize:14,color:"#ffffff"}}>绑定</TextView>
                    }
                </TouchableOpacity>
            </View>
        )
    }

    getItem = (data) => {
        if(!data){
            return null;
        }
        let item = data.item;
        let index = data.index;
        if(!item){
            return null;
        }
        let productSource = "";
        try{
            if(item.productImg && item.productImg.length>0){
                let json = JSON.parse(item.productImg);
                if(json.illustration && json.illustration.length>0){
                    productSource = api.toSource(json.illustration[0]);
                }
            }
        }catch (e) {

        }

        let productName = item.productName ? item.productName : "商品名称";
        let productOrder = item.orderNum ? item.orderNum : "0";
        let productMomey = item.orderAmount ? util.fen2yuan(item.orderAmount,true) : "0";
        let orderAgents = [];
        let bound = item.boundUser? item.boundUser : null;
        if(bound){
            orderAgents.push(bound);
        }
        if(item.relevanceUsers && item.relevanceUsers.length>0){
            for(let i = 0;i<item.relevanceUsers.length;i++){
                orderAgents.push(item.relevanceUsers[i]);
            }
        }
        let agentViews = [];
        for(var i = 0;i<orderAgents.length;i++){
            let index = i;
            agentViews.push(
                <View key={"agent"+index}>
                    {this.orderAgentItem(orderAgents[index])}
                    <Divider height={0.6}></Divider>
                </View>
            )
        }

        return (
            <View style={{backgroundColor:"#ffffff",marginTop:Display.w1(10),paddingLeft:Display.w1(16),paddingRight:Display.w1(16)}}>
                {/*商品item*/}
                <View style={[styles.line,styles.middle]}>
                    <ImageCache source={productSource} borderRadius={3} width={Display.w1(48)}height={Display.w1(48)}></ImageCache>
                    <TextView numberOfLines={1} style={[styles.fontDeep14,{marginLeft:Display.w1(8),width:Display.w1(120)}]}>{productName}</TextView>
                    <View style={{flex:1}}></View>
                    <View style={[styles.line,styles.middle]}>
                        <TextView style={[styles.fontDeep10]}>{productOrder}</TextView>
                        <TextView style={[styles.fontWhite10,{marginLeft:Display.w1(8),padding:4,borderRadius:3,backgroundColor: "#5fa4e9"}]}>订单</TextView>
                    </View>
                    <View style={[styles.line,styles.middle,{marginLeft:Display.w1(24)}]}>
                        <TextView style={[styles.fontDeep10]}>￥{productMomey}</TextView>
                        <TextView style={[styles.fontWhite10,{marginLeft:Display.w1(8),padding:4,borderRadius:3,backgroundColor: "#f9ba2c"}]}>金额</TextView>
                    </View>
                </View>
                <View>
                    {agentViews}
                </View>
            </View>
        );
    }

    render () {
        var str = this.state.isLoadMore ? "正在加载" : "查看更多";
        let more = !this.more && this.state.list.length>0 ? <View style={[styles.center, styles.middle,{marginTop:Display.w1(10)}]}><ButtonText onPress={this.loadMore} label={str}/></View> :
            <View style={[styles.centerView,{paddingTop:Display.w1(10)}]}>
                {
                    this.state.list.length>0 ?
                        <TextView style={[styles.fontNomal14,{padding:4}]}>没有更多数据了</TextView>:null
                }
            </View>;
        return (
            <View style={[styles.container,{backgroundColor:"#ffffff"}]}>
                <Divider height={0.5}></Divider>
                <View style={[styles.line,styles.middle,{height:Display.w1(26),backgroundColor:"#ffffff"}]}>
                    <View style={{marginLeft:Display.w1(15)}}>
                        <TeamTimeSelect fontSize={12} tintColor={"#9fa6ab"} tiemBack={this.changeTime} startTime={this.state.startTime} endTime={this.state.endTime}/>
                    </View>
                </View>
                <FlatList
                    ListFooterComponent ={more}
                    renderItem={this.getItem}
                    data={this.state.list}
                    removeClippedSubviews={true}
                    ListEmptyComponent={
                        <TouchableOpacity style={[styles.centerView]} onPress={()=>{
                            this.setState({shareShow:true});
                        }}>
                            <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
                        </TouchableOpacity>
                    }
                    keyExtractor={this._keyExtractor}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                />
            </View>
        );
    }

}
export default TeamUserMerchantCuBuy;

