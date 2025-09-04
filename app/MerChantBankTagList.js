"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    RefreshControl,
    FlatList,
    TouchableOpacity, Image, ScrollView, ListView
} from 'react-native';
import styles from "./core/styles";
import NavView from './core/NavView';
import Divider from "./component/Divider";
import TitleBar from "./component/TitleBar";
import MultiView from "./component/multiview";
import FooterView from "./component/FooterView";
import ToTopButtom from "./ToTopButtom";
import MerChantBankListItem from "./MerChantBankListItem";
import TextView from "./component/TextView";
import ArrowDown from "./component/ArrowDown";
import press from "./core/press";
import api from "./core/api";
import * as Display from "./core/Display";
import Toast from "react-native-root-toast";
import SearchBar from "./search/SearchBar";
import StatusBarAndroid from "./component/StatusBarAndroid";
import StatusBar from "./component/StatusBar";
import TextInput from './component/textinput';
import constant from "./core/constant";
import ActionView from "./component/ActionView";
import storage from "./core/storage";
import NomalEmpty from "./empty/NomalEmpty";
import * as util from "./core/util";


class MerChantBankTagList extends NavView {

    constructor(props) {
        super(props);
        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});

        this.tag = null;
        if(this.props.navigation.state.params && this.props.navigation.state.params.tag){
            this.tag = this.props.navigation.state.params.tag;
        }
        this.state = {
            list:[],
            isRefreshing: false,
            city:api.d.city,
            type:"local",
            orderBy:"distance",
            status:'content',
            tagCodes:[],
            selectTagIndex:0,
            selectedItem:null,
            search:"",
            showTags:false,
            topHeight:55,
            currentIndex:0,
            showMainSelect:false,
        };
        this.showTop = false;
        this.more = true;
        this.isLoadMore = false;

        //local(本地),county（全国）
        this.type = "local";
        this.tagCode =  null;
        this.pageIndex = 0;
        this.pageLimit = 14;
        this.merchantCityId = api.d.city?api.d.city.id:1;
        //orderBy:distance,hot,time 排序方式
        this.orderBy = "distance";
        this.firstTime = (new Date()).getTime();
        this.listIdMap = {};
        this.topViewHeight = 0;
    }

    componentDidMount() {
        //this.load();
        if(!api.d.tagMerchantList){
            api.load("tagMerchantList",this.load);
        }else{
            this.load();
        }


    }

    componentWillUnmount(){
    }


    static defaultProps = {
        type:null,
    };

    props : {
        type:any,
    };

    load = () => {
        this.pageIndex = 0;
        this.more = true;
        this.type = "local";
        if(!api.d.tagMerchantList){
            this.loadTagList();
        }else{
            if(this.tag){
                if(api.d.tagMerchantList.subs && api.d.tagMerchantList.subs.length>0){
                    var arrTags = api.d.tagMerchantList.subs;
                    for(var i = 0;i<arrTags.length;i++){
                        var item = arrTags[i];
                        if(item.code == this.tag.code){
                            var obj = {};
                            obj.id = item.id;
                            obj.code = item.code;
                            obj.name = item.name;
                            obj.icon = item.icon;
                            obj.selcted = true;
                            var arr = [];
                            arr.push(obj);
                            var a = item.subs;
                            for(var j= 0;j<a.length;j++){
                                var ob = a[j];
                                ob.selcted = false;
                                arr.push(ob);
                            }
                            this.setState({tagCodes:arr,currentIndex:i});
                            this.tagCode = item.code;
                            break;
                        }else{
                            for(var k = 0;k<item.subs.length;k++){
                                if(item.subs[k].code == this.tag.code){
                                    var obj = {};
                                    obj.id = item.id;
                                    obj.code = item.code;
                                    obj.name = item.name;
                                    obj.icon = item.icon;
                                    obj.selcted = false;
                                    var arr = [];
                                    arr.push(obj);
                                    var a = item.subs;
                                    for(var j= 0;j<a.length;j++){
                                        if(j  == k){
                                            var o1 = a[j];
                                            o1.selcted = true;
                                            arr.push(o1);
                                        }else{
                                            var o2 = a[j];
                                            o2.selcted = false;
                                            arr.push(o2);
                                        }

                                    }
                                    this.setState({tagCodes:arr,currentIndex:i,selectTagIndex:k+1});
                                    this.tagCode = item.subs[k].code;
                                    break;
                                }
                            }
                        }
                    }
                }
                this.setState({status:"loading"});
                this.lng =api.d.lng;
                this.lat =api.d.lat;
                this.firstTime = (new Date()).getTime();
                this.type = this.state.type;
                let cityId = this.merchantCityId;
                if(this.state.orderBy == 'distance'){
                    cityId = null;
                }
                api.merchantLatLngSearchList(this.type,this.tagCode,this.pageIndex*this.pageLimit,this.pageLimit,this.orderBy,cityId,this.lng,this.lat,this.firstTime,this.state.search,this.loadSuccess,this.loadError);
                if(this.tagCode){
                    storage.getItem(
                        "merchantTagBankList"+this.tagCode,
                        (error, str) => {
                            let data = null;
                            try{
                                if (str) {
                                    data = JSON.parse(str);
                                    this.setState({list:data});
                                }
                            }catch(e){
                            }
                        }
                    );
                }

            }
       }

    };

    reLoad = () => {
        this.toTop();
        this.setState({isRefreshing:true});
        if (this.FooterView) {
            this.FooterView.setEnd(false);
        }
        this.pageIndex = 0;
        this.lng =api.d.lng;
        this.lat =api.d.lat;
        let cityId = this.merchantCityId;
        if(this.state.orderBy == 'distance'){
            cityId = null;
        }
        this.firstTime = (new Date()).getTime();
        api.merchantLatLngSearchList(this.type,this.tagCode,this.pageIndex*this.pageLimit,this.pageLimit,this.orderBy,cityId,this.lng,this.lat,this.firstTime,this.state.search,this.loadSuccess,this.loadError);
    };

    loadMore = () => {
        if(this.state.isRefreshing || this.isLoadMore){
            return;
        }
        this.pageIndex =  this.pageIndex +1;
        if(this.FooterView){
            this.FooterView.setLoadding(true);
            this.isLoadMore = true;
        }
        let cityId = this.merchantCityId;
        if(this.state.orderBy == 'distance'){
            cityId = null;
        }
        api.merchantLatLngSearchList(this.type,this.tagCode,this.pageIndex*this.pageLimit,this.pageLimit,this.orderBy,cityId,this.lng,this.lat,this.firstTime,this.state.search,this.loadMoreSuccess,this.loadError);
    };

    loadSuccess = (status, resultCode, message, data) => {
        var list = [];
        this.listIdMap = {};
        if (data) {
            list = data;
            for(var i= 0;i<list.length;i++){
                var item = list[i];
                if(this.listIdMap[item.id] == null || this.listIdMap[item.id] == undefined){
                    this.listIdMap[item.id] = item;
                }
            }
            if(this.tagCode){
                storage.setItem(
                    "merchantTagBankList"+this.tagCode,
                    JSON.stringify(list),
                    (error) => {
                    }
                );
            }

        }
        this.setState({status:'content', list : list, isRefreshing:false});

        if(this.orderBy == "distance"){
            this.more =  (data.length == this.pageLimit) || (this.type != "county");
            if(list.length<this.pageLimit){
                if(list.length == 0){
                    if(this.type == "local"){
                        this.type = "province";
                        this.reLoad();
                    }else if(this.type == "province"){
                        this.type = "county";
                        this.reLoad();
                    }else{
                        if(this.FooterView){
                            this.FooterView.setEnd(false);
                            this.setState({status:'content', list : list, isRefreshing:false});
                        }
                    }
                }else{
                    if(this.type == "local"){
                        this.type = "province";
                        this.pageIndex = this.pageIndex -1;
                        this.loadMore();
                    }else if(this.type == "province"){
                        this.type = "county";
                        this.pageIndex = this.pageIndex -1;
                        this.loadMore();
                    }else{
                        if(this.FooterView){
                            this.FooterView.setEnd(!this.more);
                            this.setState({status:'content', list : list, isRefreshing:false});
                        }
                    }
                }
            }
        }else{
            if(list.length>0){
                this.more = data.length == this.pageLimit;
                if(this.FooterView){
                    this.FooterView.setEnd(!this.more);
                }
                this.isLoadMore = false;
                this.setState({status:'content', list : list, isRefreshing:false});
            }else{
                if(this.type == "local"){
                    this.type = "province";
                    this.reLoad();
                }else if(this.type == "province"){
                    this.type = "county";
                    this.reLoad();
                }else{
                    if(data){
                        this.more = data.length == this.pageLimit;
                    }
                    if(this.FooterView){
                        this.FooterView.setEnd(false);
                    }
                    this.isLoadMore = false;
                    this.setState({status:'content', list : list, isRefreshing:false});
                }
            }
        }
    };

    loadMoreSuccess = (status, resultCode, message, data) => {
        var list = this.state.list;
        if(!list){
            list = [];
        }
        if (data) {
            var arr = [];
            for(var i= 0;i<data.length;i++){
                var item = data[i];
                if(this.listIdMap[item.id] == null || this.listIdMap[item.id] == undefined){
                    this.listIdMap[item.id] = item;
                    arr.push(item);
                }
            }
            list = list.concat(arr);
        }

        if(this.orderBy == "distance"){
            this.more = (data.length == this.pageLimit) || (this.type != "county");
            if(data.length<this.pageLimit){
                if(data.length == 0){
                    if(this.type == "local"){
                        this.type = "province";
                        //保持当前页数不变去拿数据
                        this.pageIndex = this.pageIndex -1;
                        this.loadMore();
                    }else if(this.type == "province"){
                        //保持当前页数不变去拿数据
                        this.pageIndex = this.pageIndex -1;
                        this.type = "county";
                        this.loadMore();
                    }else{
                        if(this.FooterView){
                            this.FooterView.setEnd(!this.more);
                        }
                    }
                }else{
                    if(this.type == "local"){
                        this.type = "province";
                        if (this.FooterView) {
                            this.FooterView.setEnd(!this.more);
                        }
                    }else if(this.type == "province"){
                        this.type = "county";
                        if (this.FooterView) {
                            this.FooterView.setEnd(!this.more);
                        }
                    }else{
                        if(this.FooterView){
                            this.FooterView.setEnd(!this.more);
                        }
                    }
                }
            }
        }else{
            this.more = data.length == this.pageLimit;
        }

        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(!this.more);
        }
        this.setState({status:'content', list : list, isRefreshing:false});
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status:'content', isRefreshing:false});
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
    };

    loadTagList = () => {
        this.setState({status:'loading'});
        api.taskTagMerchantList(this.infoSuccess, this.infoError);

    };



    infoSuccess = (status, resultCode, message, data) => {
        if(status == 200 && data){
            api.save('tagMerchantList', data, this.save);
        } else {
            this.setState({status:'content'});
        }
    };

    infoError = (status, resultCode, message, data) => {
        Toast.show("获取分类列表失败！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    };

    save = (error) => {
        this.setState({status:'content'});
        if(!this.tag){
            this.setState({showMainSelect:true});
        }else{
            if(api.d.tagMerchantList.subs && api.d.tagMerchantList.subs.length>0){
                var arrTags = api.d.tagMerchantList.subs;
                for(var i = 0;i<arrTags.length;i++){
                    var item = arrTags[i];
                    if(item.code == this.tag.code){
                        var obj = {};
                        obj.id = item.id;
                        obj.code = item.code;
                        obj.name = item.name;
                        obj.icon = item.icon;
                        obj.selcted = true;
                        var arr = [];
                        arr.push(obj);
                        var a = item.subs;
                        for(var j= 0;j<a.length;j++){
                            arr.push(a[j]);
                        }
                        this.setState({tagCodes:arr,currentIndex:i});
                        this.tagCode = item.code;
                        break;
                    }
                }
            }
            this.setState({status:"loading"});
            this.lng =api.d.lng;
            this.lat =api.d.lat;
            this.pageIndex = 0;
            this.firstTime = (new Date()).getTime();
            this.type = this.state.type;
            api.merchantLatLngSearchList(this.type,this.tagCode,this.pageIndex*this.pageLimit,this.pageLimit,this.orderBy,this.merchantCityId,this.lng,this.lat,this.firstTime,this.state.search,this.loadSuccess,this.loadError);

        }

    };


    select = (item) => {
        if(item){
            //this.openView("GuideRealEstate",{userId:item.userId, code:item.code});
            util.touchRouterWechat(item.code,'home',{userId:item.userId, code:item.code});
        }
    };

    selectTag = (tag) => {

    };


    //上拉刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.state.isRefreshing){
            return;
        }

        this.reLoad();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        if(this.isLoadMore || !this.more){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    toTop =()=>{
        if(this.scrollView){
            this.scrollView.scrollToOffset(
                {
                    y: 0,
                    animated:true,
                }
            );
        }
    }

    _keyExtractor=(item, index)=>{
        return "merchant"+item.code +"index" +index;
    }

    footView=()=>{
        if (this.state.list && this.state.list.length == 0) {
            return null;
        }
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    topView =()=>{
        return(
            <View onLayout={this._topViewOnLayout}>
                {
                   this.state.list.length>0 && this.state.type == "local" && this.type != this.state.type && this.orderBy != "distance" ?
                        <View style={[styles.line,styles.middle,styles.center,{height:Display.w1(36)}]}>
                            <View style={{backgroundColor:"#eeeeee",width:Display.w1(30),height:1}}></View>
                            <View style={{paddingRight:Display.w1(10),paddingLeft:Display.w1(10)}}>
                                <TextView style={[styles.fontNomal14]}>该地区暂无数据，为您推荐</TextView>
                            </View>
                            <View style={{backgroundColor:"#eeeeee",width:Display.w1(30),height:1}}></View>
                        </View>:null
                }
                {
                    this.state.list.length>0 && this.state.type == "province" && this.type != this.state.type && this.orderBy != "distance" ?
                        <View style={[styles.line,styles.middle,styles.center,{height:Display.w1(36)}]}>
                            <View style={{backgroundColor:"#eeeeee",width:Display.w1(30),height:1}}></View>
                            <View style={{paddingRight:Display.w1(10),paddingLeft:Display.w1(10)}}>
                                <TextView style={[styles.fontNomal14]}>该地区暂无数据，为您推荐</TextView>
                            </View>
                            <View style={{backgroundColor:"#eeeeee",width:Display.w1(30),height:1}}></View>
                        </View>:null
                }
            </View>
        )
    }


    _topViewOnLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.topViewHeight = height;
    }

    flatListItem=(data)=>{
        var item = data.item;
        return(
            <View style={{marginTop:data.index == 0 ? Display.w1(12) : Display.w1(8)}}>
                <MerChantBankListItem key={'a' + item.id} rankType={this.state.type} onPress={this.select} data={item} />
            </View>
        )
    }


    selectRegion = () =>{
        this.openView('CitySelect',{onSelect:this.selectCity});
    };

    selectCity = (city) => {
        if(city){
            this.setState({city:city,type:'local',orderBy:"hot"});
            this.merchantCityId = city.id;
            this.type = "local";
            this.orderBy = "hot";
            this.reLoad();
        }
    };

    changeOrderList=(type)=>{
        var t = type;
        if(this.state.type == type){
            t = "local";
        }
        this.type = t;
        this.orderBy = "hot";
        this.setState({type:t,orderBy:"hot"},this.reLoad);
    }

    changeOrderByList=(type)=>{
        var t = type;
        if(this.state.orderBy == type){
            t = "hot";
        }
        this.orderBy = t;
        this.type = this.state.type;
        this.setState({orderBy:t},this.reLoad);
    }

    _getItemLayout =(data, index)=> {
        let [length, separator, header] = [(constant.WINDOW.width - 2*Display.w(40))*0.46, Display.w1(10), this.topViewHeight];
        return {length, offset: (length + separator) * index + header, index};
    }

    renderContentView =()=>{
        return (
            <FlatList
                renderItem={this.flatListItem}
                data={this.state.list}
                keyExtractor={this._keyExtractor}
                ListFooterComponent ={this.footView}
                ListHeaderComponent={this.topView}
                removeClippedSubviews={true}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <NomalEmpty noticeString={"努力加载完成，但列表空空如也"}/>
                }
                ref={scrollView => this.scrollView = scrollView}
                refreshControl={
                    <RefreshControl
                        refreshing={this.state.isRefreshing}
                        onRefresh={this._onRefresh.bind(this)}
                    />
                }
                style={{backgroundColor:"#f4f4f4"}}
                onScroll={this._onScroll.bind(this)}
                scrollEventThrottle={50}
            >
            </FlatList>
        );
    }



    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.setState({topHeight:y});
    }

    //点击选择
    btnSortTag = (index) =>{
        var tags = [];
        for(var i=0;i<this.state.tagCodes.length;i++){
            var item = this.state.tagCodes[i];
            if(index == i){
                item.selcted = true;
            }else{
                item.selcted = false;
            }
            tags.push(item);
        }
        this.setState({tagCodes:tags,selectTagIndex:index,status:"loading"});
        this.tagCode = this.state.tagCodes[index].code;
        this.pageIndex = 0;
        this.type = this.state.type;
        if(this.tagCode){
            this.lng =api.d.lng;
            this.lat =api.d.lat;
            this.firstTime = (new Date()).getTime();
            this.type = this.state.type;
            api.merchantLatLngList(this.type,this.tagCode,this.pageIndex*this.pageLimit,this.pageLimit,this.orderBy,this.merchantCityId,this.lng,this.lat,this.firstTime,this.loadSuccess,this.loadError);
        }

        if(this.tagTopList){
            var params = {};
            params.animated = true;
            params.index = index;
            params.viewPosition = 0;
            this.tagTopList.scrollToIndex(params);
        }
    }

    flatTabsListItem=(data)=>{
        if (data) {
            var item = data.item;
            var source = item.icon ? api.toSource(item.icon):null;
            if (item.selcted){
                return(
                    <TouchableOpacity style={[styles.middle,styles.center, {width:Display.w1(80),height:Display.w1(90)}]} onPress={press.onPress(this.btnSortTag, data.index)}>
                        <View style={[styles.middle,{width:Display.w1(70)}]}>
                            <Image source={source} style={{width:Display.w1(50),height:Display.w1(50)}}></Image>
                        </View>
                        <View style={{height:Display.w1(6)}}></View>
                        <View style={[styles.middle,{width:Display.w1(70)}]}>
                            <TextView numberOfLines={1} style={[styles.fontBlue12]}>{item.name}</TextView>
                        </View>
                    </TouchableOpacity>
                )
            }else{
                return(
                    <TouchableOpacity style={[styles.middle,styles.center, {width:Display.w1(80), height:Display.w1(90)}]} onPress={press.onPress(this.btnSortTag, data.index)}>
                        <View style={[styles.middle,{width:Display.w1(70)}]}>
                            <Image source={source} style={{width:Display.w1(45),height:Display.w1(45)}}></Image>
                        </View>
                        <View style={{height:Display.w1(6)}}></View>
                        <View style={[styles.middle,{width:Display.w1(70)}]}>
                            <TextView numberOfLines={1} style={[styles.fontDeep12]}>{item.name}</TextView>
                        </View>
                    </TouchableOpacity>
                )

            }
        }
    }

    _keyExtractorTag=(item, index)=>{
        return "tags"+item.id+"index"+index;
    }

    btnSortMainTagData =(data)=>{
        this.setState({showMainSelect:false});
        var arr = [];
        if(data && api.d.tagMerchantList.subs && api.d.tagMerchantList.subs.length>0){
            var obj = data;
            obj.selcted = true;
            arr.push(obj);
            var a = data.subs;
            for(var i= 0;i<a.length;i++){
                arr.push(a[i]);
            }
        }
        this.tagCode = data.code;
        var index = 0;
        for(var i = 0;i<api.d.tagMerchantList.subs.length;i++){
            if(data.code == api.d.tagMerchantList.subs[i].code){
                index = i;
                break;
            }
        }
        this.setState({status:"loading",tagCodes:arr,showTags:false,currentIndex:index});
        this.pageIndex = 0;
        this.lng =api.d.lng;
        this.lat =api.d.lat;
        this.firstTime = (new Date()).getTime();
        this.type = this.state.type;
        api.merchantLatLngList(this.type,this.tagCode,this.pageIndex*this.pageLimit,this.pageLimit,this.orderBy,this.merchantCityId,this.lng,this.lat,this.firstTime,this.loadSuccess,this.loadError);
        if(this.tagTopList){
            var params = {};
            params.animated = true;
            params.index = 0;
            params.viewPosition = 0;
            this.tagTopList.scrollToIndex(params);
        }
    }

    btnSortMainTag =(index)=>{
        var arr = [];
        if(api.d.tagMerchantList.subs && api.d.tagMerchantList.subs.length>0){
            var obj = {};
            obj.id = api.d.tagMerchantList.subs[index].id;
            obj.code = api.d.tagMerchantList.subs[index].code;
            obj.name = api.d.tagMerchantList.subs[index].name;
            obj.icon = api.d.tagMerchantList.subs[index].icon;
            obj.selcted = true;
            arr.push(obj);
            var a = api.d.tagMerchantList.subs[index].subs;
            for(var i= 0;i<a.length;i++){
                arr.push(a[i]);
            }
        }
        this.tagCode = api.d.tagMerchantList.subs[index].code;
        this.setState({status:"loading",tagCodes:arr,showTags:false,currentIndex:index});
        this.pageIndex = 0;
        this.lng =api.d.lng;
        this.lat =api.d.lat;
        this.firstTime = (new Date()).getTime();
        this.type = this.state.type;
        api.merchantLatLngList(this.type,this.tagCode,this.pageIndex*this.pageLimit,this.pageLimit,this.orderBy,this.merchantCityId,this.lng,this.lat,this.firstTime,this.loadSuccess,this.loadError);
        if(this.tagTopList){
            var params = {};
            params.animated = true;
            params.index = 0;
            params.viewPosition = 0;
            this.tagTopList.scrollToIndex(params);
        }
    }

    flatMainTabsListItem=(data)=>{
        if (data) {
            var item = data.item;
            if (item.selcted){
                return(
                    <View>
                        <TouchableOpacity activeOpacity={0.9} style={[styles.middle,styles.center, {backgroundColor:"#ffffff",width:Display.w1(90),height:Display.w1(60)}]} onPress={press.onPress(this.btnSortMainTag, data.index)}>
                            <View style={[styles.middle,{width:Display.w1(80),backgroundColor:"#ffffff",}]}>
                                <TextView numberOfLines={1} style={[styles.fontBlue14]}>{item.name}</TextView>
                            </View>
                        </TouchableOpacity>
                        <View style={{height:2,width:Display.w1(90),backgroundColor:"#ffffff"}}></View>
                    </View>

                )
            }else{
                return(
                    <View>
                        <TouchableOpacity activeOpacity={0.9} style={[styles.middle,styles.center, {backgroundColor:"#f4f4f4",width:Display.w1(90), height:Display.w1(60)}]} onPress={press.onPress(this.btnSortMainTag, data.index)}>
                            <View style={[styles.middle,{backgroundColor:"#f4f4f4",width:Display.w1(80)}]}>
                                <TextView numberOfLines={1} style={[styles.fontDeep14]}>{item.name}</TextView>
                            </View>
                        </TouchableOpacity>
                        <View style={{height:2,width:Display.w1(90),backgroundColor:"#ffffff"}}></View>
                    </View>

                )

            }
        }
    }

    _keyExtractorMainTag=(item, index)=>{
        return "main"+item.id+"index"+index;
    }

    search =()=>{

    }

    showTagsList =()=>{
        if(this.tagCode){
            this.setState({showTags:!this.state.showTags});
        }

    }

    titleView = () =>{
        var packup = !this.state.showTags;
        var name = "";
        if(this.state.tagCodes && this.state.tagCodes.length>0){
            name = this.state.tagCodes[0].name;
        }
        var image =packup? require("./img/merchant/packUp.png"):require("./img/merchant/packDown.png");

        return(
            <View>
                <StatusBarAndroid isWhite={true}/>
                <StatusBar backgroundColor={"#FFFFFF"}/>
                <View style={[styles.line,styles.middle]}>
                    <TouchableOpacity onPress={()=>{this.exitView()}} style={[styles.line,styles.middle,{width:Display.w1(50)}]}>
                        <View style={{width:Display.w1(16)}}></View>
                        <Image style={{width:Display.w1(10),height:Display.w1(16)}} source={require("./img/merchant/back.png")}></Image>
                    </TouchableOpacity>
                    {
                        name != ""?
                            <TouchableOpacity onPress={this.showTagsList} style={[styles.line,styles.middle,{paddingBottom:Display.w1(6),paddingTop:Display.w1(6),marginRight:Display.w1(16)}]}>
                                <TextView numberOfLines={1} style={[styles.fontBlueTitle18]}>{name}</TextView>
                                <View style={{width:Display.w1(6)}}></View>
                                <Image source={image} style={[{width:Display.w1(20),height:Display.w1(20)}]}></Image>
                            </TouchableOpacity>:null
                    }
                    <View onPress={()=>{this.openView("SearchMerchantOnly")}} style={[styles.line, styles.flex, styles.center,styles.middle,{marginRight:Display.w1(16),borderRadius:30,height:Display.w1(28), backgroundColor:'#f4f4f4'}]}>
                        <View style={{width:Display.w1(6)}}></View>
                        <Image source={require('./img/search.png')} style={[{width:16,height:16, tintColor:'#323232'}]}/>
                        <View style={{width:Display.w1(6)}}></View>
                        <TextInput
                            onChangeText={(content) => {
                                if(content == "" && this.state.search!=""){
                                    this.setState({search:content},()=>{this.load();});
                                }else{
                                    this.setState({search:content});
                                }
                            }}
                            placeholder="搜索企业..."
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
                                padding:10,
                                flex:1,
                                color:'#323232',}}/>
                        {/*<TextView style={[styles.fontNomal14]}>搜索企业...</TextView>*/}
                        <View style={{flex:1}}></View>
                    </View>
                </View>

            </View>

        )
    }



    render() {
        var title = this.titleView();
        var list = [];
        if(api.d.tagMerchantList && api.d.tagMerchantList.subs){
            for(var i = 0;i<api.d.tagMerchantList.subs.length;i++){
                var item = api.d.tagMerchantList.subs[i];
                if(this.state.currentIndex == i){
                    item.selcted = true;
                }else{
                    item.selcted = false;
                }
                list.push(item);
            }
        }

        var size = 4;
        var w = constant.WINDOW.width / size;
        var iw = Display.w(160);
        var slist = this.ds.cloneWithRows(list);

        return (
            <View style={styles.container}>
                {title}

                <View onLayout={this._onLayout} style={[styles.line,styles.middle,{marginBottom:Display.w1(6),paddingTop:Display.w1(6)}]}>
                    <FlatList
                        ref={scrollView => this.tagTopList = scrollView}
                        renderItem={this.flatTabsListItem}
                        data={this.state.tagCodes}
                        keyExtractor={this._keyExtractorTag}
                        horizontal={true}
                        showsHorizontalScrollIndicator={false}
                    />
                </View>
                <View style={[styles.line,{backgroundColor:"#eeeeee",height:1,width:Display.w1(345),marginRight:Display.w1(15),marginLeft:Display.w1(15)}]}></View>
                <View style={[styles.line,styles.middle,{marginRight:Display.w1(15),marginLeft:Display.w1(15),height:Display.w1(40)}]}>
                    <TouchableOpacity onPress={press.onPress(this.selectRegion)} style={[styles.line,styles.middle,styles.paddingRight16]}>
                        <TextView style={[styles.fontTitle14,styles.paddingRight4]}>{this.state.city ? this.state.city.name : "选择"}</TextView>
                        <ArrowDown stroke={"#323232"}/>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.paddingRight16]} onPress={press.onPress(this.changeOrderList,"local")}>
                        <TextView style={this.state.type == "local" && this.orderBy != "distance" ? [styles.fontTitle14]:[styles.fontNomal14]}>本地</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.paddingRight16]} onPress={press.onPress(this.changeOrderList,"province")}>
                        <TextView style={this.state.type == "province" && this.orderBy != "distance" ? [styles.fontTitle14]:[styles.fontNomal14]}>全省</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.paddingRight16]} onPress={press.onPress(this.changeOrderList,"county")}>
                        <TextView style={this.state.type == "county" && this.orderBy != "distance" ? [styles.fontTitle14]:[styles.fontNomal14]}>全国</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.paddingRight16]} onPress={press.onPress(this.changeOrderByList,"distance")}>
                        <TextView style={this.state.orderBy == "distance" ? [styles.fontTitle14]:[styles.fontNomal14]}>距离最近</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity  onPress={press.onPress(this.changeOrderByList,"time")}>
                        <TextView style={this.state.orderBy == "time" ? [styles.fontTitle14]:[styles.fontNomal14]}>最新上架</TextView>
                    </TouchableOpacity>
                </View>

                <MultiView status={this.state.status} emptyImgSource={require("./img/empty/nomalEmpty.png")} renderContentView={this.renderContentView}/>
                <ToTopButtom ref={listView => this._toTop = listView} callback={this.toTop}></ToTopButtom>
                {
                    this.state.showMainSelect  && list.length >0 ?
                        <View style={[styles.absolute,{top:this.state.topHeight,backgroundColor:"#ffffff"}]}>
                            <View style={[styles.line,styles.middle,{marginLeft:Display.w1(16),marginTop:Display.w1(16)}]}>
                                <TextView style={[styles.fontTitle18]}>请选择行业分类</TextView>
                            </View>
                            <ScrollView style={[styles.line,styles.paddingTop6,styles.paddingBottom6,{overflow:'hidden'}]}>
                                <ListView dataSource={slist}
                                          ref={listView => this._tagsAllListView = listView}
                                          renderRow={(data) => { return (
                                              <ActionView
                                                  width={w} height={w}
                                                  imageWidth={iw}
                                                  imageHeight={iw}
                                                  image={data.id ? api.toSource(data.icon) : require('./img/home/more_firstpage_normal.png')}
                                                  data={data}
                                                  title={data.name}
                                                  fontSize={12}
                                                  onPress={this.btnSortMainTagData}/>
                                          ); }}
                                          enableEmptySections={true}
                                          removeClippedSubviews={false}
                                          contentContainerStyle={{flexDirection:'row', flexWrap:'wrap',alignItems:'flex-start',width:constant.WINDOW.width,}}
                                          scrollEnabled={true}
                                          initialListSize={list.length}
                                />
                            </ScrollView>
                        </View>:null
                }

                {
                    this.state.showTags ?
                        <TouchableOpacity activeOpacity={0.8} onPress={()=>{this.setState({showTags:false})}} style={[styles.absolute,{top:this.state.topHeight,height:constant.WINDOW.height-this.state.topHeight,width:constant.WINDOW.width,backgroundColor:"#00000033",}]}>
                            <View style={{backgroundColor:"#ffffff",height:constant.WINDOW.height-this.state.topHeight,width:Display.w1(90)}}>
                                <FlatList
                                    renderItem={this.flatMainTabsListItem}
                                    data={list}
                                    keyExtractor={this._keyExtractorMainTag}
                                    scrollEventThrottle={50}
                                    showsVerticalScrollIndicator ={false}
                                    style={{backgroundColor:"#ffffff"}}
                                />
                            </View>

                        </TouchableOpacity>:null
                }
            </View>
        );
    }
}

export default MerChantBankTagList;
