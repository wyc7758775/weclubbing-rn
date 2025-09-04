"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    FlatList,
    Platform,
    Dimensions,
    ScrollView,
    RefreshControl,
    BackHandler} from 'react-native';

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import press from "../core/press";
import NavView from "../core/NavView";
import util from "../core/util";
import UserView from "../core/UserView";
import ChannelSalesSourceItem from "./ChannelSourceManagement/ChannelSalesSourceItem";

import constant from "../core/constant";
import VideoCache from "../component/VideoCache";
import FitImage from "../FitImage";
import Divider from "../component/Divider";
import ImageCache from "../component/ImageCache";
import TitleBar from "../component/TitleBar";
import ArrowRight from "../component/ArrowRight";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import ButtonText from "../component/ButtonText";
import AgentApplyListIten from "./AgentApplyListIten";
import NomalEmpty from "../empty/NomalEmpty";
import SelfSellingGoodsItem from "../pages/goodsManage/selfSell/SelfSellingGoodsItem";
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//品牌厂商
class MerchantsChannelCooperativeBusiness extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:"content",
            list:[],
            isEmptyList:false,
        };
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
        //控制只有一个更多按钮弹框
        this.refMap = {};
        this.refShowMore = null;
    }

    componentDidMount() {
        //收到监听
        this.listenerTask = DeviceEventEmitter.addListener('GroupForAgency',this.load);
        this.load();
    }
    componentWillUnmount(){
        // 移除监听
        this.listenerTask.remove();
    }

    load = () => {
        //企业正常状态
        if (api.d.user && (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA)) {
            if (this.isRefreshing) {
                return;
            }

            this.isRefreshing = true;
            this.pageIndex = 0;

            var params = {
                pageIndex: this.pageIndex,
                pageLimit: this.pageLimit,
                agentCode: api.d.user.merchantCode,
                statuses: JSON.stringify([2]),
            };

            api.productAgentMyStorePage(params, this.loadSuccess, this.loadError);
            this.setState({status: 'loading', isEmptyList: false});
        }
    }

    loadMore = () => {
        //企业正常状态
        if (api.d.user && (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA)) {
            if (!this.more) {
                return;
            }
            if (this.isLoadMore) {
                return;
            }
            this.pageIndex = this.pageIndex + 1;
            this.isLoadMore = true;

            var params = {
                pageIndex: this.pageIndex,
                pageLimit: this.pageLimit,
                agentCode: api.d.user.merchantCode,
                statuses: JSON.stringify([1, 2]),
            };

            api.productAgentMyStorePage(params, this.loadSuccess, this.loadError);
            this.setState({status: 'loading', isEmptyList: false});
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
            var isEmptyList = list.length > 0 ? false : true;
            this.setState({list:list, status:'content', isEmptyList:isEmptyList});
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
        this.hideAllShowMore();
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

    showMore = (index) => {
        if (this.refShowMore && this.refShowMore.state && this.refShowMore.state.bShowMore) {
            this.refShowMore.hideShowMore();
        }
        this.refShowMore = this.refMap[index];
    }

    hideAllShowMore = () => {
        if (this.refShowMore && this.refShowMore.state && this.refShowMore.state.bShowMore) {
            this.refShowMore.hideShowMore()
        }
    }

    flatListItem=(data)=>{
        var item = data.item;
        let index = data.index;
        return(
            <View key={item.index}>
                <AgentApplyListIten
                    data={item}
                    onPress={this.load}
                    state={'Business'}
                    ref={(ref) => {
                        this.refMap[index] = ref;
                    }}
                    onPressShowMore={() => {
                        this.showMore(index);
                    }}
                />
            </View>
        )
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    renderContentView = () => {
        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more && this.state.list.length > 0 ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : <View style={{height:Display.w1(15)}}/>;

        return (
            <View style={[styles.container,{backgroundColor:global_mainColor.backgroundColor}]}>
                {
                    !this.state.isEmptyList ?
                        <FlatList
                            renderItem={this.flatListItem}
                            data={this.state.list}
                            keyExtractor={this._keyExtractor}
                            ListFooterComponent={more}
                            scrollEventThrottle={50}
                            refreshControl={
                                <RefreshControl
                                    refreshing={this.isRefreshing}
                                    onRefresh={this._onRefresh.bind(this)}
                                />
                            }
                            onScroll={this._onScroll.bind(this)}
                        />
                        :
                        <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
                }
            </View>

        )
    }

    render() {

        return (
            <View style={[styles.container]}>
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/orderEmpty.png")} emptyBtnText={"刷新"} onEmptyPress={this.reLoad}  renderContentView={this.renderContentView} />
            </View>
        );
    }
}
export default MerchantsChannelCooperativeBusiness;
