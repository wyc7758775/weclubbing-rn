'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';

import {
    View, Image, TouchableOpacity, Platform, ListView, Dimensions, RefreshControl, ScrollView,
    DeviceEventEmitter, FlatList} from 'react-native';

import Toast from "react-native-root-toast";
import LinearGradient from 'react-native-linear-gradient';

import styles from "../core/styles";
import NavView from '../core/NavView';
import api from '../core/api';
import Display from "../core/Display";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import ButtonText from "../component/ButtonText";

import * as press from "../core/press";
import MerchantDragonListItem from "../MerchantDragonListItem";
import SearchBar from "../search/SearchBar";

import constant from "../core/constant";
import CommanderSourcePlazaItem from "./CommanderSourcePlazaItem";
import FooterView from "../component/FooterView";
import ImageCache from "../component/ImageCache";
import MultiView from "../component/multiview";
import GroupSourcePlazaSearch from "./GroupSourcePlazaSearch";
import TextInput from "../component/textinput";
import NomalEmpty from "../empty/NomalEmpty";
import CheckinConstant from "../merchantCheckin/CheckinConstant";
import SwitchConstant from "../switch/constant";
import QuickNavigation from "../switch/QuickNavigation";
import QuickButton from "../switch/QuickButton";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//企业货源广场
class GroupCommanderSourcePlaza extends NavView {

    constructor(props) {
        super(props);

        this.permissionCode = null;
        var params = this.props.navigation.state.params;
        if (params && params.permissionCode){
            this.permissionCode = params.permissionCode;
        }

        this.tagCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.tagCode)
        {
            this.tagCode = this.props.navigation.state.params.tagCode;
        }
        this.state = {
            selectTagIndex:0,
            list:[],
            sortType:'time', //time/distance/hot
            tagCodes:[],
            isEmptyList:false,
            isRefreshing:false,
            search:'',
        }
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.initTagList();

    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount() {
    }

    loadTagList = () => {
        var params = {};
        params.rootCode = 'productMerchant';
        //分店只展示总店的货源
        if (api.d.user && api.d.user.merchantType == CheckinConstant.branchStore && api.d.user.mainStoreCode) {
            params.mainStoreCode = api.d.user.mainStoreCode;
        }
        api.taskTagList(params, this.infoTagsSuccess, this.infoTagsError);
    };

    infoTagsSuccess = (status, resultCode, message, data) => {
        if(status == 200 && data){
            var tagList = data.subs ? data.subs : [];
            var list = [];
            list.push({code:'all', name:'全部'});
            var selectTagIndex = 0;
            for (var i = 0; i < tagList.length; i++) {
                if(tagList[i].code != "official"){
                    if (tagList[i].code == this.tagCode) {
                        selectTagIndex = i + 1;
                    }
                    list.push({code:tagList[i].code, name:tagList[i].name});
                }
            }
            this.setState({tagCodes:list, selectTagIndex:selectTagIndex,status: 'content'});
        } else {
            this.setState({status:'content'});
        }
    };

    infoTagsError = (status, resultCode, message, data) => {
        Toast.show("获取分类列表失败！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    };

    initTagList = () => {
        this.loadTagList();
        // this.setState({tagCodes:list, selectTagIndex:selectTagIndex});
    }

    load = () => {
        if (this.state.isRefreshing){
            return;
        }
        this.pageIndex = 0;
        this.loadApi();
    }

    productPageLoadMore = () => {
        if(!this.more){
            return;
        }
        if (this.isLoadMore){
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;

        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }
        this.loadApi();
    };

    loadApi = () => {
        var params = {
            pageIndex:this.pageIndex,
            pageLimit:this.pageLimit,
            sortType:this.state.sortType,
            keyword:this.state.search,
            isChannel:1,
            agentCode:api.d.user?api.d.user.merchantCode:"",
        };
        if (this.state.selectTagIndex > 0) {
            params.tagCodes = JSON.stringify([this.state.tagCodes[this.state.selectTagIndex].code]);
        }
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 0;
        }
        //分店只展示总店的货源
        if (api.d.user && api.d.user.merchantType == CheckinConstant.branchStore && api.d.user.mainStoreCode) {
            params.storeCode = api.d.user.mainStoreCode;
            params.hidden = -1;
        }
        api.productPage(params, this.productPageSuccess, this.productPageError);
        this.setState({isEmptyList:false});
    }

    productPageSuccess =(status, resultCode, message, data)=> {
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
            var isEmptyList = list.length > 0 ? false : true;
            this.setState({list:list, isRefreshing:false,status:'content', isEmptyList:isEmptyList});
            if(this.FooterView){
                this.FooterView.setEnd(!this.more);
            }
        }else{
            this.more = false;
            this.isLoadMore = false;
            this.setState({status:'content',isRefreshing:false,});
            if(this.FooterView){
                this.FooterView.setEnd(!this.more);
            }
        }
    }

    productPageError =(status, resultCode, message, data)=> {
        this.more = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
        if(this.FooterView){
            this.FooterView.setEnd(!this.more);
        }
    }

    search = (value) => {
        if(value == null)return;
        value = value.trim();
        if(value.length == 0)return;
        api.d.search = value;
    }

    //刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.state.isRefreshing){
            return;
        }
        this.load();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        if(this.isLoadMore || !this.more || this.state.isRefreshing){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.productPageLoadMore();
        }
    }

    btnSortType = (typeStr) =>{
        this.state.sortType = typeStr;
        this.setState({sortType:typeStr});
        this.load();
    }

    openAllTypes = () => {
        let tagParams = {rootCode:"productMerchant"}
        //分店只展示总店的货源
        if (api.d.user && api.d.user.merchantType == CheckinConstant.branchStore && api.d.user.mainStoreCode) {
            tagParams.mainStoreCode = api.d.user.mainStoreCode;
        }
        this.openView('MerChantBankTagListSelect', {
            tagParams:tagParams,
            onPress:(tag)=>{
                if (tag) {
                    for (var i = 0; i < this.state.tagCodes.length; i++) {
                        if (tag.code == this.state.tagCodes[i].code) {
                            this.btnSortTag(i);
                            return;
                        }
                    }
                }
            }});
    }

    btnSortTag = (index) =>{
        //立即更新selectTagIndex
        this.state.selectTagIndex = index;
        var list = [];
        //刷新FlatList
        for (var i = 0; i < this.state.tagCodes.length; i++) {
            list.push({code:this.state.tagCodes[i].code, name:this.state.tagCodes[i].name});
        }
        this.setState({selectTagIndex:index, tagCodes:list});

        if (this.tagTopList) {
            var params = {};
            params.animated = true;
            params.index = index;
            params.viewPosition = 0;
            this.tagTopList.scrollToIndex(params);
        }
        this.load();
    }

    openDetail = (data) =>{
        if(data){
            this.openView('MerchantProduct',{data:data});
        }
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    flatListItem=(data)=>{
        if (data) {
            var item = data.item;
            if (data.index == this.state.selectTagIndex) {
                return <TouchableOpacity style={[styles.centerView, {marginRight:Display.w1(20), height:'100%'}]} onPress={press.onPress(this.btnSortTag, data.index)}>
                    <TextView style={{fontSize:14,fontWeight:"500", color:global_mainColor.mainColor}}>{item.name}</TextView>
                    <View style={[styles.absolute, styles.centerView, {bottom:0, width:'100%'}]}>
                        <View style={[{borderRadius:1,backgroundColor:global_mainColor.mainColor,width:Display.w1(16),height:Display.w1(2)}]}/>
                    </View>
                </TouchableOpacity>
            }else{
                return <TouchableOpacity style={[styles.center, {marginRight:Display.w1(20), height:'100%'}]} onPress={press.onPress(this.btnSortTag, data.index)}>
                    <TextView style={{fontSize:14 , color:'#000000'}}>{item.name}</TextView>
                </TouchableOpacity>
            }
        }
    }

    flatListItem1=(data)=>{
        if (data) {
            var item = data.item;
            let index = data.index;
            return (
                <View key={data.index} style={{marginLeft:(index + 1) % 2 == 0 ? Display.w1(7) : Display.w1(16), marginTop: index < 2 ? Display.w1(16) : Display.w1(8)}}>
                    <CommanderSourcePlazaItem data={item} permissionCode = {this.permissionCode}/>
                </View>
            );
        }
    }

    getHeadView = () => {
        return (
            <View>
                <View style={{backgroundColor:"#ffffff"}}>
                    <View style={[styles.centerView,{width:constant.WINDOW.width,marginTop:Display.w1(6)}]}>
                        <View style={[styles.editLine, {borderRadius:16,width:Display.w1(343),height:Display.w1(32),backgroundColor:"#F6F6F6"}]}>
                            <View style={{ width: Display.w1(15) }}></View>
                            <Image source={require('../img/search.png')} style={{width:Display.w1(12),height:Display.w1(12), tintColor:'#A0A0A0'}}/>
                            <View style={{width:Display.w1(8)}}></View>
                            <TextInput
                                onChangeText={(content) => {
                                    if(content == "" && this.state.search!=""){
                                        this.setState({search:content},()=>{
                                            this.load();
                                        });
                                    }else{
                                        this.setState({search:content});
                                    }
                                }}
                                placeholder="搜索想找货源..."
                                placeholderTextColor={"#a0a0a0"}
                                underlineColor="transparent"
                                value={this.state.search}
                                returnKeyType='search'
                                onSubmitEditing={(event)=>{
                                    this.load();
                                }}
                                style={{
                                    height: 40,
                                    fontSize: 14,
                                    width:Display.w1(300),
                                    color:'#A0A0A0',}}/>
                        </View>
                    </View>
                    <TouchableOpacity style={{marginTop:Display.w1(18), marginLeft: Display.w1(16)}} onPress={()=>{ this.openView('GroupSourcePlazaExample') }}>
                        <Image style={{width:Display.w1(343), height:Display.w1(86)}} source={require('../img/ground/plaza_banner.png')}/>
                    </TouchableOpacity>
                    <Image style={{width:Display.w1(375), height:Display.w1(16), marginTop:Display.w1(12)}} source={require('../img/ground/plaza_text.png')}/>
                </View>
                <View style={[styles.center, {height:Display.w1(36), paddingLeft:Display.w1(20), paddingRight:Display.w1(36), backgroundColor:'#ffffff'}]}>
                    <FlatList
                        ref={scrollView => this.tagTopList = scrollView}
                        renderItem={this.flatListItem}
                        data={this.state.tagCodes}
                        keyExtractor={this._keyExtractor}
                        scrollEventThrottle={50}
                        horizontal={true}
                        showsHorizontalScrollIndicator={false}
                    />
                    {
                        this.state.tagCodes && this.state.tagCodes.length ?
                            <TouchableOpacity style={[styles.absolute, styles.centerView, {right:0, height:Display.w1(36), width:Display.w1(36)}]} activeOpacity={1}
                                          onPress={press.onPress(this.openAllTypes)}
                            >
                                <Image style={{width:Display.w1(13), height:Display.w1(13)}} source={require('../img/icon/allType.png')}/>
                            </TouchableOpacity>
                            :null
                    }
                </View>
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(16), paddingLeft:Display.w1(16), backgroundColor:'#F6F6F6'}]}>
                    <TouchableOpacity onPress={press.onPress(this.btnSortType, 'time')}>
                        <TextView style={{fontSize:12, color:this.state.sortType == 'time' ? '#000000' : '#808080'}}>时间最新</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity style={{marginLeft:Display.w1(16)}}  onPress={press.onPress(this.btnSortType, 'hot')}>
                        <TextView style={{fontSize:12, color:this.state.sortType == 'hot' ? '#000000' : '#808080'}}>热度排序</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }
    navGooupGoodSDetail = (item) => {
        let options = { permissionCode: this.props.permissionCode }
        if (item.typeCode === 'estate') {
            options.productCode = item.code
        } else {
            options.data = item
        }
        // DeviceEventEmitter.emit('NavView', {
        //     func: 'navigate',
        //     name: 'GroupGoodsDetail',
        //     options: options
        // })
        this.openView('GroupGoodsDetail', options)
    }

    footView = () => {
        if (this.state.list && this.state.list.length == 0) {
            return null;
        }
        
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.productPageLoadMore}></FooterView>
        )
    }

    renderContentView =()=> {
        var arr1 = [];
        var arr2 = [];
        var tag = true;
        for (var i = 0; i < this.state.list.length; i++) {
            if (tag) {
                arr1.push(
                    <View key={i} style={{marginBottom:Display.w1(20)}}>
                        <MerchantDragonListItem  data={this.state.list[i]}/>
                    </View>
                );
            }else{
                arr2.push(
                    <View key={i} style={{marginBottom:Display.w1(20)}}>
                        <MerchantDragonListItem data={this.state.list[i]}/>
                    </View>
                );
            }
            tag = !tag;
        }

        return (
            <View style={[styles.container,{backgroundColor: global_mainColor.backgroundColor}]}>
                <TitleBar  dividerHeight={0} leftView={this.getBackView()} titleView={'企业货源广场'}
                           rightView = {
                               <QuickButton callBack={()=>{
                                   if(this.quickNRef){
                                       this.quickNRef.showQuick();
                                   }
                               }}/>
                           }
                />
                    <FlatList
                        renderItem={this.flatListItem1}
                        data={this.state.list}
                        keyExtractor={this._keyExtractor}
                        ListHeaderComponent={this.getHeadView()}
                        ListEmptyComponent={
                            <View>
                                {
                                    this.state.isEmptyList ?
                                        <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>:null
                                }
                            </View>

                        }
                        ListFooterComponent={this.footView}
                        scrollEventThrottle={50}
                        numColumns={2}
                        refreshControl={
                            <RefreshControl
                                refreshing={this.state.isRefreshing}
                                onRefresh={this._onRefresh.bind(this)}
                            />
                        }
                        onScroll={this._onScroll.bind(this)}
                    />
                <QuickNavigation
                    ref={(ref)=>{
                        this.quickNRef = ref;
                    }}
                    routerType={SwitchConstant.SOURCE_SQUARE}
                    navigation={this.props.navigation}/>
            </View>
        );
    }
    render() {
        return (
            <MultiView status={this.state.status}
                       renderContentView={this.renderContentView}/>
        );
    }
}

export default GroupCommanderSourcePlaza;
