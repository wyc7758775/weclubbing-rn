
import React, {Component} from 'react';
import {Image, ScrollView, TouchableOpacity, View, Easing, RefreshControl, DeviceEventEmitter, Dimensions} from "react-native";


import NavView from "../core/NavView";
import styles from "../core/styles";
import press from "../core/press";
import util from "../core/util";
import Display from "../core/Display";
import api from "../core/api";

import TextView from "../component/TextView";
import Divider from "../component/Divider";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import ButtonText from "../component/ButtonText";

import Toast from "react-native-root-toast";
import WalletPaymentOfOrdersPayDetail from "./WalletPaymentOfOrdersPayDetail";
import constant from "../core/constant";
import FooterView from "../component/FooterView";
import NomalEmpty from "../empty/NomalEmpty";
import ImageCache from "../component/ImageCache";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class WalletSettlementWaitingBill extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            status:"content",
            data:null,
            selected:0,
            list:[],
        };

        this.isLoadMore = false;
        this.more = true;
        this.isRefreshing = false;
        this.pageIndex = 1;
        this.pageLimit = 20;

        this.mode = 'order';  //模式 order/merchant
        if (this.props.navigation.state.params && this.props.navigation.state.params.mode)
        {
            this.mode = this.props.navigation.state.params.mode;
        }
    }

    componentDidMount() {
        this.setState({status:'loading'});
        this.load();
    }

    componentWillUnmount(){
    }

    load = () => {
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 1;
        this.loadApi();
        this.setState({status:'content'});
    }

    loadMore = () =>{
        if (this.isRefreshing || this.isLoadMore){
            return;
        }

        this.isLoadMore = true;
        this.pageIndex = this.pageIndex + 1;
        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }
        this.loadApi();
    }

    loadApi = () => {
        let params = {};
        params.mode = this.mode;
        params.pendingStatus = true;
        params.index = this.pageIndex;
        params.limit = this.pageLimit;
        api.fastSettlement_UserSettlements(params,this.settleListSuccess,this.settleListError);
    }

    settleListSuccess = (status, resultCode, message, data) => {
        if(data){
            let list = this.state.list;
            if (data.list) {
                if(data.index <= 1){
                    list = data.list;
                } else if(data.list.length){
                    list = list.concat(data.list);
                }
            }

            this.isLoadMore = false;
            this.isRefreshing = false;
            this.more = data.index < data.page;

            if(this.FooterView){
                this.FooterView.setLoadding(false);
                this.FooterView.setEnd(!this.more);
            }

            this.setState({list:list});
        } else{
            this.isLoadMore = false;
            this.isRefreshing = false;
            this.more = false;
            this.setState({list:[]});
            if(this.FooterView){
                this.FooterView.setLoadding(false);
            }
        }
        this.setState({status:'content'});
    };

    settleListError =(status, resultCode, message, data)=>{
        this.isLoadMore = false;
        this.isRefreshing = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
        Toast.show('获取列表失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    }

    _onRefresh(){
        if(this.isRefreshing){
            return;
        }
        this.load();
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.isRefreshing || !this.more || this.isLoadMore){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    onTouch = (data) =>{
        if(data){
            this.openView("WalletPaymentOfOrdersPayDetail",{data:data});
        }
    }

    getItem = (data, index) => {
        if (!data) {
            return null;
        }

        var imageSource = '';
        try{
            if (data.relationType == "relation_type_customer_order") {
                if(data.picture){
                    var imgUrls = JSON.parse(data.picture);
                    if (imgUrls.illustration && imgUrls.illustration.length > 0) {
                        var img = imgUrls.illustration[0];
                        imageSource = api.toSource(img);
                    }
                }

            }else if (data.picture && data.picture.length > 0) {
                imageSource = api.toSource(data.picture);
            }
        }catch (e) {

        }


        var timeStr = '';
        if(data && data.tradingTime){
            timeStr = util.format(data.tradingTime, 'YYYY年MM月DD日');
        }

        return (
            <TouchableOpacity onPress={press.onPress(this.onTouch,data)} style={[{width:screenW}]} key={index}>
                <View style={[styles.line, styles.middle, {paddingLeft:Display.w1(15), paddingRight:Display.w1(15), height:Display.w1(80)}]}>
                    <ImageCache width={Display.w1(40)} height={Display.w1(40)} borderRadius={Display.w1(20)} source={imageSource}/>
                    <View style={[styles.flex,{marginLeft:Display.w1(15)}]}>
                        <View style={[styles.line,styles.middle]}>
                            <View style={{flex:1}}>
                                <TextView numberOfLines={2} style={[styles.fontDeep14]}>{data.summary}</TextView>
                            </View>
                            <TextView style={{fontSize:20, color:"#323232",fontWeight:'200',marginLeft:Display.w1(10)}}>{'¥'+util.fen2yuan(data.amount)}</TextView>
                        </View>
                        <View style={[styles.line,styles.middle]}>
                            <TextView style={{fontSize:10,color:"#a0a0a0"}}>{timeStr}</TextView>
                            <View style={styles.flex}/>
                            <TextView style={{fontSize:12,color:global_mainColor.mainColor}}>{'未审核金额'}</TextView>
                        </View>
                    </View>
                </View>
                <View style={{paddingLeft:Display.w1(15)}}>
                    <Divider height={1} backgroundColor={"#eee"}/>
                </View>
            </TouchableOpacity>
        );
    }

    footView=()=>{
        if (this.state.list && this.state.list.length == 0) {
            return null;
        }

        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    makeZoomInTranslation = (translationType, pivotPoint)=> {
        const modifier = Math.min(1, Math.max(-1, pivotPoint));
        return {
            easing: Easing.bezier(0.175, 0.885, 0.32, 1),
            0: {
                opacity: 0,
                scaleY:0,
                [translationType]: modifier*1000,
            },
            0.4: {
                opacity: 0,
                scaleY:0.8,
                [translationType]: pivotPoint,
            },
            1: {
                opacity: 1,
                scaleY:1,
                [translationType]: 0,
            },
        };
    }

    renderContentView = () => {
        var views = [];
        for(var i = 0;i < this.state.list.length; i++){
            var item = this.getItem(this.state.list[i], i);
            views.push(item)
        }

        //var str = this.more ? "没有更多数据" : "点击加载更多"
        //let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : null;
        var footView = this.footView();

        return (
            <View style={[styles.container]}>
                <ScrollView
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                >
                    {
                        this.state.list && this.state.list.length == 0 && this.state.status == 'content' ?
                            <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>:null
                    }
                    {
                        views
                    }
                    {
                        footView
                    }
                </ScrollView>
            </View>
        )
    }


    render() {

        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"未审核金额"}/>
                <MultiView status={this.state.status}   renderContentView={this.renderContentView}/>
            </View>
        );
    }
}
export default WalletSettlementWaitingBill;