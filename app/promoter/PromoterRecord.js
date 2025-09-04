'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View,  RefreshControl, Image,TouchableOpacity} from 'react-native';

import util from "../core/util";
import styles from "../core/styles";
import api from "../core/api";
import press from "../core/press";
import NavView from '../core/NavView';
import UserView from "../core/UserView";

import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import Toast from "react-native-root-toast";
import ButtonText from "../component/ButtonText";
import Divider from "../component/Divider";
import TextView from "../component/TextView";
import ScrollView from "../component/scrollview";
import Display from "../core/Display";
import constant from "../core/constant";
import TimeSelectBar from "../component/TimeSelectBar";
import NomalEmpty from "../empty/NomalEmpty";

/**
 * 推广记录
 */
class PromoterRecord extends NavView {

    constructor(props) {
        super(props);

        //var endTime = new Date();
        //var startTime = new Date(endTime.getTime() - 31 * 24 * 60 * 60 * 1000);
        var endTime = null;
        var startTime = null;
        this.startTime = startTime;
        this.endTime = endTime;

        this.state = {
            status:'content',
            startTime:startTime,
            endTime:endTime,
            pageIndex:0,
            pageLimit:10,
            list:[],
            more:true,
            isRefreshing: false,
            isLoadMore:false,
            isShowTools:false,
        };
        this.hideTradeIds = [];
        this.allSelect = false;
        this.TradingType = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.type){
            this.TradingType = this.props.navigation.state.params.type;
        }
    }

    load = () => {
        if (this.state.isRefreshing){
            return;
        }
        this.setState({
            isRefreshing:true
        });

        var pageIndex = 0;
        this.setState({ pageIndex:pageIndex});
        var startTime = util.format(this.startTime,"YYYYMMDD");
        var endTime = util.format(this.endTime,"YYYYMMDD");
        api.promoter_pay_count_detail_mine( pageIndex, this.state.pageLimit,startTime, endTime, this.loadSuccess, this.loadError);
    };

    loadMore = () => {
        if (this.state.isLoadMore){
            return;
        }
        this.setState({
            isLoadMore:true
        });

        var pageIndex = this.state.pageIndex + 1;
        this.setState({pageIndex:pageIndex});
        var startTime = util.format(this.startTime,"YYYYMMDD");
        var endTime = util.format(this.endTime,"YYYYMMDD");
        api.promoter_pay_count_detail_mine( pageIndex, this.state.pageLimit, startTime, endTime, this.loadSuccess, this.loadError);
    };

    loadSuccess = (status, resultCode , message, data) => {
        var list = this.state.list;
        if (data && data.list) {
            if(data.index <= 1){
                list = data.list;
            } else if(data.list.length){
                list = list.concat(data.list);
            }
        }

        for(var i=0;i<list.length;i++){
            list[i].isSelect=false;
        }
        this.allSelect = false;


        if(list.length>0){
            this.setState({status:'content', pageIndex: data.index, pageLimit: data.limit, list : list, more:data.index < data.page, isLoadMore:false, isRefreshing:false,isShowTools:false});
        }else{
            this.setState({status:'noData', pageIndex: data.index, pageLimit: data.limit, list : list, more:data.index < data.page, isLoadMore:false, isRefreshing:false,isShowTools:false});
        }
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status:'error'});
        Toast.show('获取交易记录失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM, isLoadMore:false, isRefreshing:false});
    };

    //上拉刷新
    _onRefresh(){
        if(this.state.isLoadMore || this.state.isRefreshing || this.state.isShowTools){
            return;
        }
        this.load();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.state.isLoadMore || !this.state.more || this.state.isShowTools){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    componentDidMount() {
        this.load();
    }

    deleteAllItems=()=>{
        var arr = this.state.list;
        this.hideTradeIds = [];
        for(var i = 0 ;i<arr.length;i++){
            if(arr[i].isSelect == true){
                this.hideTradeIds.push(arr[i].id);
            }
        }
        if(this.hideTradeIds.length>0){
            util.AlertDialog('提示','是否确认删除记录',this.hideTrades);
        }else{
            Toast.show('请选择需要删除的记录！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    cancelSelect=()=>{
        this.allSelect = false;
        var arr = this.state.list;
        for(var i = 0 ;i<arr.length;i++){
            arr[i].isSelect = false;
        }
        this.setState({list:arr,isShowTools:false});
    }

    selectAllItems =()=> {
        this.allSelect = !this.allSelect;
        var arr = this.state.list;
        for(var i = 0 ;i<arr.length;i++){
            arr[i].isSelect = this.allSelect;
        }
        this.setState({list:arr});
    }



    hideTrades = () =>{
        api.personalWalletHideTradings(this.hideTradeIds,this.hideSuccess,this.hideError);
    }
    hideSuccess = (status, resultCode , message, data) =>{
        Toast.show('删除记录成功！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.load();
    }

    hideError = (status, resultCode , message, data) =>{
        Toast.show('删除记录失败！'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});

    }

    startTime = (d) =>{
        if(d.getTime() > this.state.endTime.getTime()){
            this.setState({startTime: this.state.endTime, endTime:d, list:[]});
        } else {
            this.setState({startTime: d, list:[]});
        }
        this.load();
    }

    endTime = (d) =>{
        if(d.getTime() < this.state.startTime.getTime()){
            this.setState({startTime: d, endTime:this.state.startTime, list:[]});
        } else {
            this.setState({endTime: d, list:[]});
        }
        this.load();
    }

    timeSelected=()=>{
        this.openView("TimeSelectView",{callback:this.timeCallbackShow});
    }

    timeCallbackShow = (startT,endT) =>{
        if(startT){
            this.startTime = startT;
        }
        if(endT){
            this.endTime = endT;
            this.setState({startTime:startT,endTime:endT});
        }
        this.load();

    }

    renderContentView = () => {
        var arr = [];
        var length = this.state.list ? this.state.list.length : 0;

        for (var i = 0; i < length; i++) {
            let item = this.state.list[i];
            let type = "";
            if(item.type == "month"){
                type = "月";
            }else if(item.type == "quarter"){
                type = "季度";
            }else if(item.type == "year"){
                type = "年";
            }
            arr.push(
                <View key={'a' + item.id} style={[{marginLeft:Display.w1(15),marginRight:Display.w1(15),height:Display.w1(60)}]}>
                    <View style={{marginTop:Display.w1(6)}}>
                        <TextView style={[styles.fontRed18]}>{util.fen2yuan(item.promoterIncome)}(元)</TextView>
                    </View>
                    <View style={[styles.line,styles.middle,{marginTop:Display.w1(6)}]}>
                        <TextView style={[styles.fontNomal16]}>类型：{item.payTypeName}</TextView>
                        <View style={{width:Display.w1(10)}}></View>
                        <TextView style={[styles.fontNomal14]}>按({type})</TextView>
                    </View>
                </View>);
            arr.push(
                <View key={'b' + item.id} style={{marginLeft:Display.w1(15),marginRight:Display.w1(15),}}>
                    <Divider backgroundColor={"#eeeeee"}/>
                </View>
            )
        }
        var str = this.state.isLoadMore ? "正在加载" : "点击加载更多";
        let more = this.state.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} labelStyle={{color:"#A0A0A0",fontSize:14}} label={str}/></View> :
            <View style={[styles.center, styles.middle,{height:Display.w1(20)}]}>
                <TextView style={[styles.fontNomal14]}>没有更多数据</TextView>
            </View>;
        return (
            <ScrollView style={[styles.container,{marginBottom:this.state.isShowTools ? Display.w(220):0}]}
                        refreshControl={
                            <RefreshControl
                                refreshing={this.state.isRefreshing}
                                onRefresh={this._onRefresh.bind(this)}
                            />
                        }
                        onScroll={this._onScroll.bind(this)}
                        scrollEventThrottle={50}
            >
                {
                    this.state.status != "noData" ?
                        <View>
                            {arr}
                            {more}
                        </View>:
                        <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
                }

            </ScrollView>
        );
    };

    renderView = () => {

        var statT =this.state.startTime ? util.format(this.state.startTime, 'YYYY-MM-DD'):'起始日期';
        var endT =this.state.endTime ? util.format(this.state.endTime, 'YYYY-MM-DD'):'结束日期';
        var titleStr = "推广账单";
        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={titleStr}/>
                <TimeSelectBar statT={statT} endT={endT} touchCallback={this.timeSelected}></TimeSelectBar>
                <Divider/>

                <MultiView status={this.state.status}  renderContentView={this.renderContentView} />

                {
                    this.state.isShowTools ?
                        <View style={[styles.absolute,{bottom:0}]}>
                            <View style={{width:constant.WINDOW.width,backgroundColor:'#ffffff',height:Display.w(220)}}>
                                <Divider backgroundColor={"#f4f4f4"}/>
                                <View style={[styles.line,styles.middle,styles.center,{width:constant.WINDOW.width,height:Display.w(216)}]}>
                                    <TouchableOpacity onPress={press.onPress(this.selectAllItems)} style={[styles.padding8,styles.center]}>
                                        <Image style={{tintColor:'#A0A0A0',width:Display.w(60),height:Display.w(60),margin:4}} source={require('../img/mine/allSelected.png')} />
                                        <TextView style={[{fontSize:12}]}>全选</TextView>
                                    </TouchableOpacity>
                                    <View style={{width:26}}></View>
                                    <TouchableOpacity onPress={press.onPress(this.deleteAllItems)} style={[styles.padding8,styles.center]}>
                                        <Image style={{width:Display.w(60),height:Display.w(60),margin:4}} source={require('../img/search/empty_seach_normal.png')} />
                                        <TextView style={[{fontSize:12}]}>删除</TextView>
                                    </TouchableOpacity>
                                    <View style={{width:26}}></View>
                                    <TouchableOpacity onPress={press.onPress(this.cancelSelect)} style={[styles.padding8,styles.center]}>
                                        <Image style={{tintColor:'#A0A0A0',width:Display.w(60),height:Display.w(60),margin:4}} source={require('../img/mine/cancel.png')} />
                                        <TextView style={[{fontSize:12}]}>取消</TextView>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>:null
                }

            </View>
        );
    };

    render() {
        return (
            <UserView  view={this.renderView} />
        );
    }

}

export default PromoterRecord;