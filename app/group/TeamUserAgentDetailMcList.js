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

class TeamUserAgentDetailMcList extends NavView {
    constructor(props) {
        super(props);
        this.data = api.d.TeamUserAgentDetailData;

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


    load=()=>{
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 1;

        var newParams = {};
        newParams.pageIndex = this.pageIndex;
        newParams.pageLimit = this.pageLimit;
        newParams.userCode = this.data ? this.data.userCode:"";
        newParams.shareUserId = this.data ? this.data.shareUserId:"";
        this.setState({isLoadMore:true});
        api.rebate_list_relevance_by_user(newParams,this.merchantNewSuccess,this.merchantNewError)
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
        newParams.userCode = this.data ? this.data.userCode:"";
        newParams.shareUserId = this.data ? this.data.shareUserId:"";
        this.setState({isLoadMore:true});
        api.rebate_list_relevance_by_user(newParams, this.merchantNewSuccess, this.merchantNewError);

    };
    merchantNewSuccess = (status, resultCode, message, data) => {
        if (data) {
            let arr = [];
            var list = this.state.list;
            if (data.list) {
                if(data.index <= 1){
                    arr = data.list;
                }else{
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

    getItem = (data) => {
        if(!data){
            return null;
        }
        let item = data.item;
        if(!item){
            return null;
        }
        let source = "";
        if(item.onshelfStoreFileUrl && item.onshelfStoreFileUrl.length>0){
            source = api.toSource(item.onshelfStoreFileUrl[0]);
        }
        let name = item.onshelfStoreName ? item.onshelfStoreName:"";
        let time = item.createdTime ? util.format(item.createdTime):"";
        let num = item.productNum ? item.productNum : "0";
        let isBing = true;
        let soldMoney = item.totalPrice ? util.fen2yuan(item.totalPrice,true):"0";
        let earnMoney = item.bonus ? util.fen2yuan(item.bonus,true):"0";
        return (
            <View style={{backgroundColor:"#ffffff",marginTop:Display.w1(10),paddingLeft:Display.w1(16),paddingRight:Display.w1(16)}}>
                <View style={[styles.line,styles.middle,{paddingTop:Display.w1(16),paddingBottom:Display.w1(16)}]}>
                    <ImageCache source={source} borderRadius={3} width={Display.w1(48)}height={Display.w1(48)}></ImageCache>
                    <View style={{marginLeft:Display.w1(8),width:Display.w1(80),height:Display.w1(48)}}>
                        <TextView numberOfLines={1} style={[styles.fontDeep12,{width:Display.w1(70)}]}>{name}</TextView>
                        <View style={{flex:1}}></View>
                        {
                            isBing ?
                                <TextView style={[styles.fontBlue10]}>已绑定</TextView>:
                                <TextView style={[styles.fontDeep10]}>未绑定</TextView>
                        }
                        <View style={{flex:1}}></View>
                        <TextView style={[styles.fontNomal10]}>{time}</TextView>
                    </View>
                    <View style={[styles.line,styles.middle,{flex:1}]}>
                        <View style={[styles.line,styles.centerView,{flex:1}]}>
                            <TextView style={[styles.fontDeep10]}>{num}</TextView>
                        </View>
                        <View style={{height:Display.w1(10),width:0.8,backgroundColor:"#f4f4f4"}}></View>
                        <View style={[styles.line,styles.centerView,{flex:1}]}>
                            <TextView style={[styles.fontDeep10]}>￥{soldMoney}</TextView>
                        </View>
                        <View style={{height:Display.w1(10),width:0.8,backgroundColor:"#f4f4f4"}}></View>
                        <View style={[styles.line,styles.centerView,{flex:1}]}>
                            <TextView style={[styles.fontDeep10]}>￥{earnMoney}</TextView>
                        </View>
                    </View>
                </View>
                <Divider height={0.6}></Divider>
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
                <View style={[styles.line,styles.middle,{height:Display.w1(30),marginLeft:Display.w1(16),marginRight:Display.w1(16)}]}>
                    <View style={{width:Display.w1(136)}}>
                        <TextView style={[styles.fontNomal12]}>商家名称</TextView>
                    </View>
                    <View style={[styles.line,{flex:1}]}>
                        <View style={[styles.centerView,{flex:1}]}>
                            <TextView style={[styles.fontNomal12]}>商品数量</TextView>
                        </View>
                        <View style={[styles.centerView,{flex:1}]}>
                            <TextView style={[styles.fontNomal12]}>消费总数</TextView>
                        </View>
                        <View style={[styles.centerView,{flex:1}]}>
                            <TextView style={[styles.fontNomal12]}>佣金金额</TextView>
                        </View>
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
                            <View style={[styles.centerView,{width:Display.w1(345),height:Display.w1(200)}]}>
                                <Image source={require("../img/merchant/rankEmpty.png")} style={{width:Display.w1(100),height:Display.w1(100)}}></Image>
                                <TextView style={[styles.fontNomal12,{marginTop:Display.w1(8)}]}>列表空空如也</TextView>
                            </View>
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
export default TeamUserAgentDetailMcList;

