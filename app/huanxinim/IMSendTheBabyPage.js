/**
 *
 Sample React Native App
 *

 https://github.com/facebook/react-native
 *
 @flow
 */

import React,{ Component} from 'react';
import PropTypes from 'prop-types';

import {View,FlatList,TouchableOpacity,RefreshControl,Image,Platform,Dimensions,DeviceEventEmitter} from 'react-native';

import press from "../core/press";
import api from "../core/api";
import styles from "../core/styles";
import NavView from '../core/NavView';
import TitleBar from "../component/TitleBar";
import Display from '../core/Display';
import util from "../core/util";

import SearchBar from "../search/SearchBar";
import constant from "../core/constant";
import SendTheBabyItem from "./SendTheBabyItem";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import ButtonText from "../component/ButtonText";
import NomalEmpty from "../empty/NomalEmpty";

//import fs from 'react-native-fs';

class IMSendTheBabyPage extends NavView {

    constructor(props)
    {
        super(props);

        this.typeCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.typeCode)
        {
            this.typeCode = this.props.navigation.state.params.typeCode;
        }

        this.selectDoctorCallBack = null;
        this.merchantCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.selectDoctorCallBack)
        {
            this.selectDoctorCallBack = this.props.navigation.state.params.selectDoctorCallBack;
        }
        if (this.props.navigation.state.params && this.props.navigation.state.params.code)
        {
            this.merchantCode = this.props.navigation.state.params.code;
        }
        this.state = {
            status:'content',
            list:[],
            selectedIndex:0,
            typeCode:this.typeCode ? [this.typeCode]:null,
        };

        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;

        this.more = false;
        this.isLoadMore = false;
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

        var eventParams = {};
        eventParams.pageIndex = this.pageIndex;
        eventParams.pageLimit = this.pageLimit;
        eventParams.keyword = api.d.search;
        eventParams.storeCode = this.merchantCode;
        // eventParams.typeCodes = this.state.typeCode ? JSON.stringify(this.state.typeCode):null;
        api.eventFastPage(eventParams, this.eventPageSuccess, this.eventPageError);
        this.setState({status:'loading'});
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

        var eventParams = {};
        eventParams.pageIndex = this.pageIndex;
        eventParams.pageLimit = this.pageLimit;
        eventParams.keyword = api.d.search;
        eventParams.storeCode = this.merchantCode;
        // eventParams.typeCodes = this.state.typeCode ? JSON.stringify(this.state.typeCode):null;
        api.eventFastPage(eventParams, this.eventPageSuccess, this.eventPageError);
        this.setState({status:'loading'});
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

            for(var i = 0;i<list.length;i++){
                list[i]['index'] = i;
            }

            if(list.length == 0){
                this.setState({list:list, status:'nothing'});
            }else{
                this.setState({list:list, status:'content'});
            }

        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
        }
    };

    eventPageError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    }

    reload=()=>{
        this.load();
    }

    //上拉刷新
    _onRefresh(){
        if(this.state.isRefreshing){
            return;
        }
        this.reload();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.state.isRefreshing || this.isLoadMore){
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
        value = value.trim();
        if(value.length == 0)return;
        let list = api.d.searchRecords;
        if(!list){
            list = [];
        }
        var l = [];
        if(!list.includes(value)){
            l.push(value);
        }
        for(var i = 0; i < 11 && i < list.length; i ++){
            l.push(list[i]);
        }
        api.save('searchRecords',l);
        api.d.search = value;
        api.d.searchCity = this.state.city;
        this.load();
    }

    selectRegion = () =>{
        this.openView('CitySelect',{onSelect:this.selectCity});
    };

    selectCity = (city) => {
        if(city){
            this.setState({city:city});
        }
    };

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }



    selectedOnPress = (data) => {
       // this.load();
        this.setState({selectedIndex:data.index});
    }

    sendOnPress = (data) => {
        if(this.selectDoctorCallBack){
            this.selectDoctorCallBack(data.item);
            this.exitView();
        }else{
            //进入地址详情
        }
    }

    checkOnPress = (data) => {
        if (data && data.item && data.item.product && data.item.product.typeCode && data.item.product.typeCode && data.item.code){
            let externData = data.item.product.typeCode === 'estate'?  {
                eventCode: data.item.code
            }: {}
            let options = Object.assign({data: data.item}, externData )

            if(data.item.merchant){
                util.touchRouterWechat(data.item.merchant.code, 'event', options);
            }else{
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: util.judgeIsEstate(data.item.product.typeCode),
                    options: options
                })
            }

            // DeviceEventEmitter.emit('NavView', {
            //     func: 'navigate',
            //     name: util.judgeIsEstate(data.item.product.typeCode),
            //     options: options
            // })
        }
        // DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantProduct', options:{data:data.item}});
    }


    flatListItem=(data)=>{
        if (data) {
            var item = data.item;
            return (
                <View key={data.index} style={{marginLeft:Display.w1(15),marginTop:data.index == 0 || data.index == 1 ? 10 : 0, marginBottom:Display.w1(20)}}>
                    <SendTheBabyItem data={item} onPress={this.selectedOnPress} sendOnPress={this.sendOnPress} checkOnPress={this.checkOnPress} index={data.index} selectedIndex={this.state.selectedIndex}/>
                </View>
            );
        }
    }

    renderView = () =>{

        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : null;

        return (
            <View style={[styles.container,{backgroundColor:'#f4f4f4'}]}>
                {
                    this.state.status == "nothing" ?
                        <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
                        :
                        <FlatList
                            removeClippedSubviews={true}
                            renderItem={this.flatListItem}
                            data={this.state.list}
                            keyExtractor={this._keyExtractor}
                            ListFooterComponent ={more}
                            scrollEventThrottle={50}
                            numColumns={2}
                            columnWrapperStyle={{}}
                            refreshControl={
                                <RefreshControl
                                    refreshing={this.isRefreshing}
                                    onRefresh={this._onRefresh.bind(this)}
                                />
                            }
                            onScroll={this._onScroll.bind(this)}
                        />
                }
            </View>
        );
    }

    render() {
        var rigthView = <TouchableOpacity onPress={this.exitView} style={[styles.line,styles.middle, {paddingRight:Display.w1(15)}]}>
            <TextView style={[styles.fontNomal14]}>取消</TextView>
        </TouchableOpacity>

        return (
            <View style={[styles.container]}>
                <TitleBar dividerHeight={0}
                          leftView={this.getBackView()}
                          titleView=
                              {
                                  <View style={[styles.padding4, {width:constant.WINDOW.width - 150, height:Display.w1(36)}]}>
                                      <SearchBar search={this.search} autoFocus={false}/>
                                  </View>
                              }
                          rightView={rigthView}
                />
                <MultiView status={this.state.status}  renderContentView={this.renderView} />
            </View>
        );
    }
}
export default IMSendTheBabyPage;
