"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, DeviceEventEmitter, ScrollView, RefreshControl, FlatList, Dimensions} from 'react-native';

import styles from "../core/styles";
import api from "../core/api";
import util from "../core/util";
import Display from "../core/Display";
import press from "../core/press";
import NavView from "../core/NavView";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview/index";
import Toast from "react-native-root-toast";
import TextView from "../component/TextView";
import FooterView from "../component/FooterView";
import MerchantNewsItem from "./MerchantNewsItem";
import MerchantNewsAdd from "./MerchantNewsAdd";
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";

const screenW = Dimensions.get('window').width;

//企业展示信息（旧版动态列表页）
class MerchantExhibition extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            selectTagIndex:0,
            status:'content',
            certificateList:[],
            newTypeArr:[],
            newsList:[],
        };

        //动态类型列表（接口返回数据）
        this.typeDataArr = null;

        this.code = null;
        //企业 merchantCode
        if (this.props.navigation.state.params.code)
        {
            this.code = this.props.navigation.state.params.code;
        }
        this.type = null;
        if (this.props.navigation.state.params.type)
        {
            this.type = this.props.navigation.state.params.type;
        }

        this.tagCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.tagCode)
        {
            this.tagCode = this.props.navigation.state.params.tagCode;
        }

        this.permissionData = null;
        if (this.props.navigation.state.params.permissionData)
        {
            this.permissionData = this.props.navigation.state.params.permissionData;
        }

        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;

        this.refNewsItemMap = {};
    }

    componentDidMount() {
        if (!this.type) {
            this.load();
        }
        this.loadTags();
        this.listenerExhibition = DeviceEventEmitter.addListener('exhibitionNewEvent',this.loadExhibition);
        this.listener = DeviceEventEmitter.addListener('merchantNewDel', this.newDelEvent);
        this.listenerNewReLoad = DeviceEventEmitter.addListener('merchantNewReLoad', this.load);
    }

    componentWillUnmount(){
        this.listener.remove();
        this.listenerExhibition.remove();
        this.listenerNewReLoad.remove();
    }


    loadTags = () => {
        if(this.code){
            api.merchantTagList(this.code,this.loadSuccess,this.loadError);
        }
    };

    loadSuccess = (status, resultCode, message, data) => {
        if(data){
            if(data.length>0){
                api.bizUserMerchantNewTypeList(this.code, data[0].tagCode, this.newTypeListSuccess, this.newTypeListError);
            }
        }
    };

    loadError = (status, resultCode, message, data) => {
        if (data) {
        }
    };

    newDelEvent = (id) => {
        var delIndex = null;
        for (var i = 0; i < this.state.newsList.length; i++) {
            if (this.state.newsList[i].id == id) {
                delIndex = i;
                break;
            }
        }

        if (delIndex == null) {
            return;
        }

        this.state.newsList.splice(delIndex, 1);
        this.setState({newsList:this.state.newsList});
    }

    newTypeListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.typeDataArr = data;
            this.initNewTypeArr(data);
        }
    }

    newTypeListError = (status, resultCode, message, data) => {
        Toast.show("获取展示类型失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    initNewTypeArr = (data) => {
        var newList = data ? data : [];
        var list = [];
        list.push({type:'all', typeName:'全部', id:null});
        var selectTagIndex = 0;
        for (var i = 0; i < newList.length; i++) {
            if (this.type && this.type == newList[i].type) {
                selectTagIndex = i + 1;
            }
            list.push({type:newList[i].type, typeName:newList[i].typeName, id:newList[i].id});
        }
        this.setState({newTypeArr:list, selectTagIndex:selectTagIndex});
        if (this.type) {
            this.state.newTypeArr = list;
            this.state.selectTagIndex = selectTagIndex;
            this.load();
        }
    }

    load = () =>{
        if (this.code) {
            if (this.isRefreshing){
                return;
            }
            this.isRefreshing = true;
            this.pageIndex = 0;

            this.setState({status:'loading'});
            var type = null;
            if (this.state.selectTagIndex > 0) {
                type = this.state.newTypeArr[this.state.selectTagIndex].type;
            }
            var params = {merchantCode:this.code, type:type, skip:this.pageIndex, limit:this.pageLimit, hidden:1, setMerchant:true, cache:false}
            api.bizUserMerchantNewList(params, this.merchantNewListSuccess, this.merchantNewListError);
        }
    }

    loadMore = () => {
        if(!this.more){
            return;
        }
        if (this.isLoadMore){
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;
        this.setState({status:'loading'});
        var type = null;
        if (this.state.selectTagIndex > 0) {
            type = this.state.newTypeArr[this.state.selectTagIndex].type;
        }
        var params = {merchantCode:this.code, type:type, skip:this.pageIndex * this.pageLimit, limit:this.pageLimit, hidden:1, setMerchant:true, cache:false}
        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }
        api.bizUserMerchantNewList(params, this.loadMoreSuccess, this.merchantNewListError);
    };

    loadMoreSuccess = (status, resultCode, message, data) => {
        var list = this.state.newsList;
        if (data) {
            if(data.length > 0){
                list = list.concat(data);
            }
        }
        this.more = data.length == this.pageLimit;
        this.isRefreshing = false;
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setEnd(data.length != this.pageLimit);
        }
        this.setState({status:'content', newsList:list});
    };

    scrollToIndex = (params) => {
        if (this.tagTopList) {
            this.tagTopList.scrollToIndex(params);
        }
        this.timer && clearTimeout(this.timer);
    }

    merchantNewListSuccess = (status, resultCode, message, data) => {
        if (this.type) {
            for (var i = 0; i < this.state.newTypeArr.length; i++) {
                if (this.state.newTypeArr[i].type == this.type) {
                    if (this.tagTopList) {
                        var params = {};
                        params.animated = true;
                        params.index = i;
                        params.viewPosition = 0;
                        try
                        {
                            this.tagTopList.scrollToIndex(params);
                            // this.timer = setTimeout(()=>{
                            //     this.scrollToIndex(params);
                            // },300);
                        }catch (e) {
                            var aa = e;
                        }
                        this.type = null;
                        break;
                    }
                }
            }
        }

        if (data) {
            this.more = data.length == this.pageLimit;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({newsList:data});
            if(this.FooterView){
                this.FooterView.setEnd(!this.more);
            }
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
        }
        this.setState({status:'content'});
    }
    merchantNewListError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
    }

    loadExhibition  = () =>{

        this.load();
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
        for (var key in this.refNewsItemMap) {
            if (this.refNewsItemMap[key] && this.refNewsItemMap[key].IsShowMorePop()) {
                this.refNewsItemMap[key].closeMorePop();
            }
        }

        if(this.isLoadMore || this.isRefreshing || !this.more){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    btnNewAdd = () => {
        if(this.permissionData){
            if(this.permissionData.status == 1){
                this.openView("MerchantNewsAdd",{permissionCode:this.permissionData.code,tagCode:this.tagCode});
            }
        }else{
            if(api.d.user && api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA && this.code == api.d.user.merchantCode){
                this.openView("MerchantNewsAdd",{tagCode:this.tagCode});
            }
        }
    }

    btnSortType = (index) =>{
        this.state.selectTagIndex = index;

        //刷新FlatList
        var list = [];
        for (var i = 0; i < this.state.newTypeArr.length; i++) {
            list.push({type:this.state.newTypeArr[i].type, typeName:this.state.newTypeArr[i].typeName, id:this.state.newTypeArr[i].id});
        }
        this.setState({selectTagIndex:index, newTypeArr:list});

        if (this.tagTopList) {
            var params = {};
            params.animated = true;
            params.index = index;
            params.viewPosition = 0;
            this.tagTopList.scrollToIndex(params);
        }
        this.load();
    }

    newsItemShowMore = (id) => {
        for (var key in this.refNewsItemMap) {
            if (key !== id && this.refNewsItemMap[key] && this.refNewsItemMap[key].IsShowMorePop()) {
                this.refNewsItemMap[key].closeMorePop();
            }
        }
    }

    _keyExtractorTop=(item, index)=>{
        return "index"+item.id;
    }

    flatListTopItem=(data)=>{
        if (data) {
            var item = data.item;
            if (data.index == this.state.selectTagIndex) {
                return <TouchableOpacity style={[styles.centerView, {marginRight:Display.w1(10), width:Display.w1(80), height:Display.w1(36)}]} onPress={press.onPress(this.btnSortType, data.index)}>
                    <TextView style={{fontSize:14, color:'#323232'}}>{item.typeName}</TextView>
                    <View style={[styles.absolute, {bottom:0, width:Display.w1(20), height:Display.w1(4), borderRadius:5, backgroundColor:global_mainColor.mainColor}]}/>
                </TouchableOpacity>
            }else{
                return <TouchableOpacity style={[styles.centerView, {marginRight:Display.w1(10), width:Display.w1(80), height:Display.w1(36)}]} onPress={press.onPress(this.btnSortType, data.index)}>
                    <TextView style={{fontSize:14, color:'#a0a0a0'}}>{item.typeName}</TextView>
                </TouchableOpacity>
            }
        }
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    flatListItem=(data)=>{
        if (data) {
            var itemData = data.item;
            var itemIndex = data.index;

            return (
                <View style={{marginLeft:Display.w1(16), marginTop:itemIndex == 0 ? 0 : Display.w1(12)}}>
                    <MerchantNewsItem data={itemData}
                                      onPressShowMore={() => {
                                          this.newsItemShowMore(itemData.id)
                                      }}
                                      ref={(ref) => {
                                          if (ref && itemData.id) {
                                              this.refNewsItemMap[itemData.id] = ref;
                                          }
                                      }}
                    />
                </View>
            )
        }
        return null;
    }

    renderContentView = () => {
        var titleView = <TextView style={{fontSize: 18, color: "#323232"}}>企业展示</TextView>;

        var rightView = null;
        if(this.permissionData){
            if(this.permissionData.status == 1){
                rightView = this.getPressView("发布动态", this.btnNewAdd);
            }
        }else{
            if(api.d.user && api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA && this.code == api.d.user.merchantCode){
                rightView = this.getPressView("发布动态", this.btnNewAdd);
            }
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={titleView} rightView={rightView}/>
                <View style={[styles.center, {height:Display.w1(40)}]}>
                    <FlatList
                        ref={scrollView => this.tagTopList = scrollView}
                        renderItem={this.flatListTopItem}
                        data={this.state.newTypeArr}
                        keyExtractor={this._keyExtractorTop}
                        scrollEventThrottle={50}
                        horizontal={true}
                        showsHorizontalScrollIndicator={false}
                    />
                </View>
                {
                    this.state.status == 'content' && this.state.newsList.length == 0 ?
                        <View style={[styles.centerView, {flex: 1}]}>
                            <Image source={require("../img/empty/merchantNomalEmpty.png")}
                                   style={{width: Display.w1(160), height: Display.w1(160)}}></Image>
                            <TextView style={{
                                fontSize: 14,
                                color: '#a0a0a0',
                                marginTop: Display.w1(12)
                            }}>{'动态页空空如也'}</TextView>
                            {
                                api.d.user && api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA && this.code == api.d.user.merchantCode ?
                                    <TouchableOpacity style={[styles.centerView, {
                                        width: Display.w1(160),
                                        height: Display.w1(44),
                                        marginTop: Display.w1(24),
                                        backgroundColor: global_mainColor.mainColor,
                                        borderRadius: 22
                                    }]}
                                                      onPress={press.onPress(this.btnNewAdd)}
                                    >
                                        <TextView style={{fontSize: 14, color: '#FFFFFF'}}>{'发布动态'}</TextView>
                                    </TouchableOpacity>
                                    :null
                            }
                        </View>
                        :
                        <FlatList style={{backgroundColor: '#f6f7f8'}}
                                  ListHeaderComponent={<View style={{height: Display.w1(20)}}/>}
                                  ListFooterComponent={<FooterView ref={(ref) => {
                                      this.FooterView = ref;
                                  }} callback={this.loadMore}></FooterView>}
                                  renderItem={this.flatListItem}
                                  scrollIndicatorInsets={{ right: 1 }}
                                  keyExtractor={this._keyExtractor}
                                  data={this.state.newsList}
                                  scrollEventThrottle={50}
                                  refreshControl={
                                      <RefreshControl
                                          refreshing={this.isRefreshing}
                                          onRefresh={this._onRefresh.bind(this)}
                                      />
                                  }
                                  onScroll={this._onScroll.bind(this)}
                                  scrollRenderAheadDistance={10}
                        />
                }
            </View>
        )
    };

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }
}

export default MerchantExhibition;
