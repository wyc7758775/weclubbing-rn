'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View,
    FlatList,
    TouchableOpacity,
    Image,
    NativeModules,
    DeviceEventEmitter,
    RefreshControl
} from 'react-native';

import api from "../core/api";
import styles from "../core/styles";
import NavView from '../core/NavView';
import Display from '../core/Display';


import MultiView from "../component/multiview";
import ButtonText from "../component/ButtonText";
import TitleBar from "../component/TitleBar";

import constant from "../core/constant";
import TextView from "../component/TextView";
import * as press from "../core/press";
import Toast from "react-native-root-toast";
import * as util from "../core/util";
import ImageCache from "../component/ImageCache";
import LinearGradient from "react-native-linear-gradient";
import TeamRecruitDynamicDetail from "./TeamRecruitDynamicDetail";
import TextInput from '../component/textinput';
import NomalEmpty from "../empty/NomalEmpty";
import TeamRecruitSquareExample from "./TeamRecruitSquareExample";
import ActionAdd from "../component/ActionAdd";
import IndustryConstant from "../industry/IndustryConstant";

class TeamRecruitSquare extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
            shareShowExhibition:false,
            list:[],
            shareId:null,
            shareTitleStr:'',
            ShareDescription:'',
            ShareImage:null,
            tagCodes:[],//分类数组
            selectTagIndex:0,//分类index
            scrollToItemIndex:0,//当前滑动到的item
            isRefreshing:false,
            soldStatus:"desc",
            search:'',
            bSelectMoreIndex:-1,
        }
        this.pageIndex = 0;
        this.pageLimit = 20;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.tagCodeBig = null;
        this.itemHeightArr = [];
        this.soldStatus = "desc";
    }

    componentDidMount() {
        this.listenerSearch = DeviceEventEmitter.addListener('search',this.searchEvent);
        this.listenerDel = DeviceEventEmitter.addListener('merchantNewDel', this.newDelEvent);
        this.listenerLoad = DeviceEventEmitter.addListener('merchantNewReLoad', this.reLoad);
        this.setState({status:'loading'});
        this.load();
        this.loadTagList();
    }
    componentWillUnmount(){
        // 移除监听
        this.listenerSearch.remove();
        this.listenerDel.remove();
        this.listenerLoad.remove();
    }

    loadTagList = () => {
        var params = {};
        params.rootCode = 'staffingMerchant';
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


    reLoad=()=>{
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 0;

        var newParams = {};
        newParams.skip = this.pageIndex*this.pageLimit;
        newParams.limit = this.pageLimit;
        newParams.filter = this.state.search;
        newParams.orderByType = this.soldStatus;
        newParams.orderby = "count_desc";
        if (this.state.selectTagIndex > 0) {
            newParams.tagCode = this.state.tagCodes[this.state.selectTagIndex].code;
        }
        api.biz_merchant_staffing_page_list(newParams, this.merchantNewSuccess, this.merchantNewError);
        this.setState({isRefreshing:true,list:[]});
    }

    load=()=>{
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 0;

        var newParams = {};
        newParams.skip = this.pageIndex*this.pageLimit;
        newParams.limit = this.pageLimit;
        newParams.filter = this.state.search;
        if (this.state.selectTagIndex > 0) {
            newParams.tagCode = this.state.tagCodes[this.state.selectTagIndex].code;
        }
        newParams.orderByType = this.soldStatus;
        newParams.orderBy = "count_desc";
        api.biz_merchant_staffing_page_list(newParams, this.merchantNewSuccess, this.merchantNewError);

    }
    loadMore = () => {
        if(!this.more){
            return;
        }
        if (this.isLoadMore){
            return;
        }

        this.isLoadMore = true;

        var newParams = {};
        newParams.skip = this.pageIndex*this.pageLimit;
        newParams.limit = this.pageLimit;
        newParams.filter = this.state.search;
        if (this.state.selectTagIndex > 0) {
            newParams.tagCode = this.state.tagCodes[this.state.selectTagIndex].code;
        }
        newParams.orderByType = this.soldStatus;
        newParams.orderBy = this.soldStatus == "desc" ? "count_desc" : "";

        api.biz_merchant_staffing_page_list(newParams, this.merchantNewSuccess, this.merchantNewError);
        //this.setState({status:'loading'});
    };
    merchantNewSuccess = (status, resultCode, message, data) => {
        if (data) {
            var list = this.state.list;
            if(this.pageIndex == 0){
                list = data;
            }else{
                list = list.concat(data);
            }
            this.pageIndex = this.pageIndex + 1;
            this.more = data.length == this.pageLimit;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({isRefreshing:false,list:list, status:'content'});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({isRefreshing:false,status:'content'});
        }
    };

    merchantNewError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({isRefreshing:false,status:'content'});
    }

    newDelEvent = (id) => {
        var delIndex = null;
        for (var i = 0; i < this.state.list.length; i++) {
            if (this.state.list[i].id == id) {
                delIndex = i;
                break;
            }
        }

        if (delIndex == null) {
            return;
        }

        this.state.list.splice(delIndex, 1);
        this.setState({list:this.state.list});
    }

    searchEvent = (e) => {
        this.load();
    };

    _onLayout = (index, e) =>{
        // let {x, y, width, height} = e.nativeEvent.layout;
        NativeModules.UIManager.measure(e.target, (x, y, width, height, pageX, pageY)=>{
            // todo
            if (this.itemHeightArr[index] !== undefined || this.itemHeightArr[index] !== null) {
                var titleHeight = this.titleBarRef ? this.titleBarRef.getHeight() : 0;
                //减去分类的栏目，和titlebar
                this.itemHeightArr[index].y = pageY - Display.w1(40) - titleHeight;
            }
        })
    }

    openAllTypes = () => {
        let tagParams = {rootCode:"staffingMerchant"}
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

    //刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.isRefreshing){
            return;
        }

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

    selectMore = (index) => {
        if (this.state.bSelectMoreIndex == index) {
            this.setState({bSelectMoreIndex:-1});
        }else {
            this.setState({bSelectMoreIndex:index});
        }
    }

    renderItem = (item) => {
        let data = item.item;
        let index = item.index;
        return (
            <View style={{marginTop:Display.w1(7), marginLeft:(index + 1) % 2 == 0 ? Display.w1(7) : Display.w1(16)}}>
                <TeamRecruitSquareItem data={data} bSelect={this.state.bSelectMoreIndex == index} onPressSelect={()=>{this.selectMore(index);}}/>
            </View>
        )
    }

    //列表的key
    _keyExtractor = (item, index) => ("item"+index);

    //分类选择请求
    btnSortTag = (index) =>{
        //立即更新selectTagIndex
        this.state.selectTagIndex = index;
        var list = [];
        //刷新FlatList
        for (var i = 0; i < this.state.tagCodes.length; i++) {
            list.push({code:this.state.tagCodes[i].code, name:this.state.tagCodes[i].name});
        }
        this.setState({selectTagIndex:index, tagCodes:list});
        this.tagCodeBig = this.state.tagCodes[index].code;
        if (this.tagTopList) {
            var params = {};
            params.animated = true;
            params.index = index;
            params.viewPosition = 0;
            this.tagTopList.scrollToIndex(params);
        }
        this.load();
    }

    tagFlatListItem=(data)=>{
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

    //分类的key
    _tagKeyExtractor= (item, index) => ("item"+item.id + "index"+index);

    renderHeadView = () => {
        return (
            <View style={{backgroundColor:"#ffffff"}}>
                <View style={[styles.centerView,{width:constant.WINDOW.width}]}>
                    <TouchableOpacity style={[styles.editLine, {borderRadius:30,width:Display.w1(343),height:Display.w1(30), backgroundColor:'#F6F6F6'}]}>
                        <View style={{ width: Display.w1(15) }}></View>
                        <Image source={require('../img/merchant/search.png')} style={[{ tintColor: "#A0A0A0", width: Display.w1(15), height: Display.w1(15) }]} />
                        <View style={{ width: Display.w1(8) }}></View>
                        <TextInput
                            onChangeText={(content) => {
                                if(content == "" && this.state.search!=""){
                                    this.setState({search:content});
                                    this.state.search = ""
                                    this.load();
                                }else{
                                    this.setState({search:content});
                                }
                            }}
                            placeholder="搜索企业名称..."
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
                    </TouchableOpacity>
                </View>
                <TouchableOpacity style={{marginTop:Display.w1(16), marginLeft:Display.w1(16)}} onPress={()=>{ this.openView('TeamRecruitSquareExample', {go_back_key: this.props.navigation.state.key}) }}>
                    <Image style={{width:Display.w1(343), height:Display.w1(86), borderRadius:12}} source={require('../img/mainhome/team_banner.png')}/>
                </TouchableOpacity>
                {/*动态类型*/}
                <View style={[styles.center, {height:Display.w1(36), paddingLeft:Display.w1(20), paddingRight:Display.w1(36), backgroundColor:'#ffffff'}]}>
                    <FlatList
                        ref={ref => this.tagTopList = ref}
                        renderItem={this.tagFlatListItem}
                        data={this.state.tagCodes}
                        keyExtractor={this._tagKeyExtractor}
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
                <View style={[styles.line,{paddingLeft:Display.w1(16),backgroundColor:"#F6F6F6",height:Display.w1(40),width:constant.WINDOW.width}]}>
                    <TouchableOpacity onPress={
                        ()=>{
                            if(this.state.soldStatus == "desc"){
                                this.setState({soldStatus:"asc",isRefreshing:true});
                                this.soldStatus = "asc";
                            }else{
                                this.setState({soldStatus:"desc",isRefreshing:true});
                                this.soldStatus = "desc";
                            }
                            this.load();
                        }
                    } style={[styles.line,styles.middle]}>
                        {
                            this.state.soldStatus == "desc"?
                                <TextView style={[styles.fontDeepMid14]}>销售量</TextView>:
                                <TextView style={[styles.fontDeep14]}>销售量</TextView>
                        }
                        <View style={{marginLeft:Display.w1(6)}}>
                            {
                                this.state.soldStatus == "desc"?
                                    <View>
                                        <Image source={require("../img/mainhome/triangle_pullup.png")} style={{width:Display.w1(8),height:Display.w1(8)}}></Image>
                                        <Image source={require("../img/mainhome/triangle_pulldown_black.png")} style={{width:Display.w1(8),height:Display.w1(8)}}></Image>
                                    </View>
                                    :
                                    <View>
                                        <Image source={require("../img/mainhome/triangle_pullup.png")} style={{width:Display.w1(8),height:Display.w1(8), tintColor:'#37424D'}}></Image>
                                        <Image source={require("../img/mainhome/triangle_pulldown_black.png")} style={{width:Display.w1(8),height:Display.w1(8), tintColor:'#D8D8D8'}}></Image>
                                    </View>
                            }
                        </View>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    renderView = () =>{
        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more && this.state.list.length>0? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : null;

        var headView = this.renderHeadView();

        let noData = <View style={[styles.centerView,{width:constant.WINDOW.width,padding:8}]}>
            <TextView style={[styles.fontNomal14]}>没有更多数据了</TextView>
        </View>

        return (
            <View style={{backgroundColor:'#F6F6F6', flex:1}}>
                <FlatList
                    ListHeaderComponent={headView}
                    ListFooterComponent ={
                        !this.more && this.state.list.length>0?
                            <View>{noData}</View>:<View>{more}</View>
                    }
                    ListEmptyComponent={
                        <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>

                    }

                    renderItem={this.renderItem}
                    data={this.state.list}
                    removeClippedSubviews={true}
                    keyExtractor={this._keyExtractor}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    numColumns={2}
                    scrollEventThrottle={50}
                />
            </View>
        );
    }
    render() {
        var title = "事业合伙人招聘广场";

        return (
            <View style={[styles.container,{backgroundColor:"#ffffff"}]}>
                <TitleBar leftView={this.getBackView()} titleView={title} ref={ref => this.titleBarRef = ref} bShowBottomLine={false}/>
                <MultiView status={this.state.status} renderContentView={this.renderView} />
            </View>
        );
    }
}

export default TeamRecruitSquare;

class TeamRecruitSquareItem extends NavView {
    constructor(props) {
        super(props);

        this.state = {
            bSelect:false,
        }
    }

    static defaultProps = {
        data: null,
        bSelect: false,
        onPressSelect:null,
    };

    props: {
        data: any,
        bSelect: PropTypes.bool,
        onPressSelect: PropTypes.func,
    };

    render () {
        if(!this.props.data){
            return null;
        }
        var source="";
        if(this.props.data.jsonUrl){
            var jsonUrl = JSON.parse(this.props.data.jsonUrl);
            if(jsonUrl.length>0){
                for(var i =0 ;i<jsonUrl.length;i++){
                    if(jsonUrl[i].type == "image"){
                        source = api.toSource(jsonUrl[i].value);
                        break;
                    }
                }
            }
        }
        var storeImg="";
        if(this.props.data.merchant && this.props.data.merchant.bgUrls && this.props.data.merchant.bgUrls.length>0){
            storeImg = api.toSource(this.props.data.merchant.bgUrls[0]);
        }

        var name = this.props.data.merchantName;
        var content = this.props.data.description;
        var sold = this.props.data.orderSum;

        var merchant = null;
        if(this.props.data && this.props.data.merchant){
            merchant = this.props.data.merchant;
        }

        return (
            <TouchableOpacity style={{backgroundColor:"#ffffff", overflow:'hidden', width:Display.w1(168), height:Display.w1(207), borderRadius:12 }}
                              onPress={()=>{this.openView("TeamRecruitDynamicDetail",{data:this.props.data})}}
            >
                <ImageCache source={source} borderRadius={0} width={Display.w1(168)}height={Display.w1(112)}></ImageCache>
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(8), paddingHorizontal:Display.w1(8)}]}>
                    <ImageCache width={Display.w1(20)} height={Display.w1(20)} source={storeImg} borderRadius={Display.w1(10)}/>
                    <TextView style={[styles.fontDeepMid12,{marginLeft:Display.w1(8), width:Display.w1(120)}]} ellipsizeMode={"tail"} numberOfLines={1}>{name}</TextView>
                </View>
                <View style={{marginTop:Display.w1(5), paddingHorizontal:Display.w1(8)}}>
                    <TextView style={[styles.fontDeep12]} ellipsizeMode={"tail"} numberOfLines={2}>{content}</TextView>
                </View>
                <View style={{flex:1}}/>
                <View style={[styles.line,styles.middle,{marginBottom:Display.w1(12), paddingHorizontal:Display.w1(8)}]}>
                    <TextView style={[styles.fontBlue10]}>总销售{sold}单</TextView>
                    <View style={{flex:1}}/>
                    <TouchableOpacity onPress={this.props.onPressSelect}>
                        <Image style={{width:Display.w1(16), height:Display.w1(16)}} source={require('../img/mainhome/icon_more_point.png')}/>
                    </TouchableOpacity>
                </View>
                {
                    this.props.bSelect ?
                        <TouchableOpacity style={[styles.absolute, styles.centerView, {backgroundColor:"#00000060", width:'100%', height:'100%'}]} onPress={this.props.onPressSelect}>
                            <TouchableOpacity onPress={press.onLogin(()=>{
                                if(merchant){
                                    this.openView("MerchantClertApply", {data:merchant});
                                }
                            })} style={[styles.line, styles.centerView, {backgroundColor:"#fff", borderRadius:18, width:Display.w1(120), height:Display.w1(28)}]}>
                                <ActionAdd stroke={'#37424D'} strokeWidth={2} width={Display.w1(10)} height={Display.w1(10)}/>
                                <TextView style={{fontSize:12, color:"#37424D", marginLeft:Display.w1(5)}}>事业合伙人</TextView>
                            </TouchableOpacity>
                        </TouchableOpacity>
                        :null
                }
            </TouchableOpacity>
        );
    }
}
