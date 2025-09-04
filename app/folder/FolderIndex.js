"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {
    View,
    TouchableOpacity,
    Image,
    Platform,
    RefreshControl,
    FlatList,
    DeviceEventEmitter,
    Dimensions
} from 'react-native';


import styles from "../core/styles";
import Display from "../core/Display";
import NavView from "../core/NavView";
import press from "../core/press";
import TextView from "../component/TextView";
import MultiView from "../component/multiview/index";
import TitleBar from "../component/TitleBar";
import Toast from "react-native-root-toast";
import TextInput from "../component/textinput";
import FooterView from "../component/FooterView";
import FolderListItemMedia from "./FolderListItemMedia";
import FolderListItemMusic from "./FolderListItemMusic";
import FolderListItemPic from "./FolderListItemPic";
import FolderListItemFile from "./FolderListItemFile";
import FolderListItemWhole from "./FolderListItemWhole";
import NomalEmpty from "../empty/NomalEmpty";
import api from "../core/api";
import HtmlContent from "../HtmlContent"
import constant from "../core/constant";
import QuickButton from "../switch/QuickButton";
import SwitchConstant from "../switch/constant";
import QuickNavigation from "../switch/QuickNavigation";
const screenW = constant.WINDOW.width;
const screenH = constant.WINDOW.height;
/**
 * action 资料库首页
 * author lhf
 * date s2020-3-12
 */
class FolderIndex extends NavView {

    constructor(props) {
        super(props);
        let code = null
        if (this.props.navigation && this.props.navigation.state.params) {
            code = this.props.navigation.state.params.code
        }
        this.state = {
            status: 'content',
            allstatus: false, // 显示选择框
            allstatusbl: false, // 全选，全不选
            search: "", // 搜索
            coption: 0, // 选项
            showAdd: false, // 显示添加
            isRefreshing: false, // 下拉刷新
            list: [],
            typeId:0,
            merchantCode: code
        }

        this.pageLimit =20;
        this.pageIndex = 1;
        this.more = false;
        this.isLoadMore = false;
    }

    componentDidMount() {
        this.setState({status:'loading'});
        this.load();
    }

    componentWillUnmount() {

    }

    //搜索
    search = (search) => {
        const { merchantCode } = this.state
        if (this.isRefreshing) {
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 1;
        var params = {};
        params.index = this.pageIndex;
        params.limit = this.pageLimit;
        params.title = search;
        params.typeId = this.state.typeId;
        if (merchantCode) {
            params.merchantCode = merchantCode
        }
        this.setState({list: [],search:search});
        api.getFolderSearch(params, this.loadSuccess, this.eventPageError);
    }

    //添加
    create = () => {
        this.setState({showAdd: !this.state.showAdd});
    }
    //取消
    cancel = () => {
        var datalist = [];
        for (var i = 0; i < this.state.list.length; i++) {
            var item = this.state.list[i];
            item.selector = false;
            datalist.push(item)
        }
        this.setState({list: datalist, allstatus: !this.state.allstatus, allstatusbl: false});
    }
    //全选 全不选
    election = () => {
        var datalist = [];
        //全不选
        if (this.state.allstatusbl) {
            for (var i = 0; i < this.state.list.length; i++) {
                var item = this.state.list[i];
                item.selector = false;
                datalist.push(item)
            }
        } else {
            //全选
            for (var i = 0; i < this.state.list.length; i++) {
                var item = this.state.list[i];
                item.selector = true;
                datalist.push(item)
            }
        }
        this.setState({list: datalist, allstatusbl: !this.state.allstatusbl});
    }

    //选项 0 全部，1文档，2图片，3视频，4音频
    ckoption = (num) => {
        this.pageIndex=1;
        if (num != this.state.coption) {
            //this.init(num);
            if(num==0){
                this.load();
            }else{
                if(num==1) this.loadType(3);
                else if(num==2)  this.loadType(2);
                else if(num==3)  this.loadType(1);
                else if(num==4)  this.loadType(4);
            }
            this.setState({coption: num, allstatusbl: false, allstatus: false,search:""});
        }

    }
    //上传 新建 传输
    ckoptionitem = (item) => {
        if (item == "add") {
            Toast.show("新建", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        } else if (item == "up") {
            // this.choosePic();
            Toast.show("上传", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        } else if (item == "list") {
            this.openView("FolderDownload");
        } else if (item == "spread") {
            Toast.show("发送", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        } else if (item == "move") {
            Toast.show("移动", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        } else if (item == "client") {
            Toast.show("权限", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        } else if (item == "delete") {
            Toast.show("删除", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        } else if (item == "more") {
            Toast.show("更多", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        }
        this.setState({showAdd: false});
    }

    //选中状态
    selector = (data) => {
        if (data) {
            var datalist = [];
            for (var i = 0; i < this.state.list.length; i++) {
                var item = this.state.list[i];
                if (data.index == item.index) {
                    item.selector = !item.selector;
                }
                datalist.push(item)
            }
            this.setState({list: datalist});
        }
    }
    oLongPress = (data) => {
        this.setState({allstatus: !this.state.allstatus});
        // Toast.show(data.title, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    }
    openDetail = (data) => {
        if(data&&data.url){
            switch (data.typeId) {
                case "1"://视频类型
                    this.openView('AliyunPlayView',{url:data.url});
                    //this.openView('PlayVideoView', {source:{uri:data.url}, titleStr:data.title});
                    break;
                case "2"://图片类型
                    this.openView("MediaPageView",{list:[data.url], index:0});
                    break;
                case "3"://文档类型
                    if(data.url.startsWith("https")){
                        this.openView("HtmlContent",{content:{title:data.title,url:"https://vip.ow365.cn/?i=20952&ssl=1&furl="+data.url}})
                    }else{
                        this.openView("HtmlContent",{content:{title:data.title,url:"http://vip.ow365.cn/?i=20952&furl="+data.url}});
                    }
                    break;
                case "4"://音乐类型
                    this.openView("HtmlContent",{content:{title:data.title,url:data.url}});
                    break;
                case "5"://3d类型
                    if(data.url){
                        this.openView("HtmlContent",{content:{title:data.title,url:data.url}});
                    }else{

                        if(data && data.address && data.lng && data.lat){
                            let address=data.address.replace(/\s/g,"");
                            let lng=parseFloat(data.lng);
                            let lat=parseFloat(data.lat);
                            this.openView("LocationFullScreen",{location:{lng:lng, lat:lat, addr:address, name:"定位导航"}});
                            //DeviceEventEmitter.emit('NavView',{func:'navigate', name:"LocationFullScreen",options:{location:{lng:lng, lat:lat, addr:address, name:"定位导航"}}});
                        }
                    }

                    break;
                default:
                    this.openView("HtmlContent",{content:{title:data.title,url:data.url}});
                    break;
            }

        }else if(data&&data.url==null){
            if(data.typeId=="5"){
                if(data && data.address && data.lng && data.lat){
                    let address=data.address.replace(/\s/g,"");
                    let lng=parseFloat(data.lng);
                    let lat=parseFloat(data.lat);
                    this.openView("LocationFullScreen",{location:{lng:lng, lat:lat, addr:address, name:"定位导航"}});
                }
            }
        }
    }

    //选择上传按钮点击
    choosePic() {
        switch (this.state.coption) {
            case 0:
                break;
            case 1:
                break;
            case 2:
                break;
            case 3:
                break;
            case 4:
                break;
            case 5:
                break;
            default:
                break;
        }

    }
    //取数据
    load = () => {
        const { merchantCode } = this.state
        if (this.isRefreshing) {
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 1;
        var params = {};
        params.index = this.pageIndex;
        params.limit = this.pageLimit;
        if (merchantCode) {
            params.merchantCode = merchantCode
        }
        this.setState({list: []});
        api.getFolderAppDir(params, this.loadSuccess, this.eventPageError);
    }
    //取数据
    loadType = (typeId) => {
        if (this.isRefreshing) {
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 1;

        var params = {};
        params.index = this.pageIndex;
        params.limit = this.pageLimit;
        params.typeId = typeId;
        this.setState({list: [],typeId:typeId});
        api.getFolderByType(params, this.loadTypeSuccess, this.eventPageError);
    }

    //上拉刷新
    loadMore = () => {
        const { merchantCode } = this.state
        if (!this.more) {
            return;
        }
        if (this.isLoadMore) {
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;
        var params = {};
        params.index = this.pageIndex;
        params.limit = this.pageLimit;
        if (merchantCode) {
            params.merchantCode = merchantCode
        }
        api.getFolderAppDir(params, this.loadMoreSuccess, this.eventPageError);
    };
    //上拉刷新
    loadMoreType = () => {
        const { merchantCode } = this.state
        if (!this.more) {
            return;
        }
        if (this.isLoadMore) {
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;
        var params = {};
        params.index = this.pageIndex;
        params.limit = this.pageLimit;
        params.typeId = this.state.typeId;
        if (merchantCode) {
            params.merchantCode = merchantCode
        }
        api.getFolderByType(params, this.loadTypeMoreSuccess, this.eventPageError);
    };

    //搜索上拉刷新
    loadMoreSearch = () => {
        const { merchantCode } = this.state
        if (!this.more) {
            return;
        }
        if (this.isLoadMore) {
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;
        var params = {};
        params.index = this.pageIndex;
        params.limit = this.pageLimit;
        params.title = this.state.search;
        params.typeId = this.state.typeId;
        if (merchantCode) {
            params.merchantCode = merchantCode
        }
        api.getFolderSearch(params, this.loadTypeMoreSuccess, this.eventPageError);
    };
    loadSuccess = (status, resultCode, message, data) => {
        var datafilelist=[];
        if(data&&data.length>0){
            this.more = this.pageLimit == data.length;
            this.isRefreshing = false;
            this.isLoadMore = false;
            for(var i=0;i<data.length;i++){
                if (data[i].typeId != "-1") {
                    datafilelist.push(data[i]);
                }
                // var item=data[i].files;
                // if(item&&item.length>0){
                //     for(var z=0;z<item.length;z++){
                //         datafilelist.push(item[z]);
                //     }
                // }
            }

        }else {
            this.more = false;
        }
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({isRefreshing:false,list:datafilelist, status:'content'});
    }
    eventPageError= (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({isRefreshing:false,status:'content'});
    }
    loadTypeSuccess = (status, resultCode, message, data) => {
        var datafilelist=[];
        if(data&&data.length>0){
            this.more = this.pageLimit == data.length;
            for(var i=0;i<data.length;i++){
                datafilelist.push(data[i]);
            }
        }else {
            this.more = false;
        }
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({isRefreshing:false,list:datafilelist, status:'content'});
    }
    loadTypeMoreSuccess = (status, resultCode, message, data) => {
        var datafilelist=this.state.list;
        this.isRefreshing = false;
        this.isLoadMore = false;

        if(data&&data.length>0){
            this.more = this.pageLimit == data.length;
            var items=[];
            for(var i=0;i<data.length;i++){
                items.push(data[i]);
            }
            datafilelist=datafilelist.concat(items);
        }else {
            this.more = false;
        }
        this.setState({isRefreshing:false,isLoadMore:false,list:datafilelist, status:'content'});
    }
    //上拉
    loadMoreSuccess = (status, resultCode, message, data) => {
        var datafilelist=this.state.list;
        this.isRefreshing = false;
        this.isLoadMore = false;
        if(data&&data.length>0){
            this.more = this.pageLimit == data.length;
            var item=[];
            for(var i=0;i<data.length;i++){
                if(data[i].typeId!="-1"){
                    item.push(data[i]);
                }

            }
            datafilelist=datafilelist.concat(item);
        }else {
            this.more = false;
        }
        this.setState({isRefreshing:false,list:datafilelist,isLoadMore:false, status:'content'});
    }
    //下拉刷新
    _onRefresh() {
        if(this.isLoadMore || this.isRefreshing){
            return;
        }
        this.setState({isRefreshing:true,search:""});
        if(this.state.coption==0){
            this.load();
        }else{
            this.loadType(this.state.typeId);
        }

    }
    //上拉
    _onScroll(event) {
        if (this.state.isRefreshing) {
            return;
        }
        let y = event.nativeEvent.contentOffset.y;

        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if (y + height >= contentHeight - 20) {
            if(this.state.search!=""){
                this.loadMoreSearch();
            }else{
                if(this.state.coption==0){
                    this.loadMore();
                }else{
                    this.loadMoreType();
                }
            }
        }
    }

    onScroollBegin = () => {
        // if(this.shopCart){
        //     this.shopCart.hideCard();
        // }
    }

    onScroollEnd = () => {
        // if(this.shopCart){
        //     this.shopCart.showCard();
        // }
    }
    footView = () => {
        return (
            <FooterView ref={(ref) => {
                this.FooterView = ref;
            }} callback={this.loadMore}></FooterView>
        )
    }
    _keyExtractor = (item, index) => {
        return "folder" + index;
    }


    flatListItem = (data) => {
        if (data) {
            var item = data.item;
            if (this.state.coption == 0) {
                return (
                    <View key={"Whole" + item.id} style={{width:((screenW-Display.w1(15))/4-Display.w1(15)),marginLeft: Display.w1(15),marginBottom: Display.w1(20)}}>
                        <FolderListItemWhole data={item} allstatus={this.state.allstatus}
                                             onPress={this.openDetail} selector={this.selector}
                                             onLongPress={this.oLongPress}/>
                    </View>
                );
            } else if (this.state.coption == 1) {
                return (
                    <View key={"File" + item.id} style={{width:((screenW-Display.w1(15))/3-Display.w1(15)),marginLeft: Display.w1(15), marginBottom: Display.w1(20)}}>
                        <FolderListItemFile data={item} allstatus={this.state.allstatus}
                                            onPress={this.openDetail} selector={this.selector}
                                            onLongPress={this.oLongPress}/>
                    </View>
                );
            } else if (this.state.coption == 2) {
                return (
                    <View key={"Pic" + item.id} style={{width:((screenW-Display.w1(15))/3-Display.w1(15)),marginLeft: Display.w1(15), marginBottom: Display.w1(20)}}>
                        <FolderListItemPic data={item} allstatus={this.state.allstatus} onPress={this.openDetail}
                                           selector={this.selector} onLongPress={this.oLongPress}/>
                    </View>
                );
            } else if (this.state.coption == 3) {
                return (
                    <View key={"Media" + item.id} style={{width:((screenW-Display.w1(15))/3-Display.w1(15)),marginLeft: Display.w1(15), marginBottom: Display.w1(20)}}>
                        <FolderListItemMedia data={item} allstatus={this.state.allstatus}
                                             onPress={this.openDetail} selector={this.selector}
                                             onLongPress={this.oLongPress}/>
                    </View>
                );
            } else if (this.state.coption == 4) {
                return (
                    <View key={"Music" + item.id} style={{width:((screenW-Display.w1(15))/3-Display.w1(15)),marginLeft: Display.w1(15), marginBottom: Display.w1(20)}}>
                        <FolderListItemMusic data={item} allstatus={this.state.allstatus}
                                             onPress={this.openDetail} selector={this.selector}
                                             onLongPress={this.oLongPress}/>
                    </View>
                );
            }

        }
    }
    renderContentView = () => {
        var coption = this.state.coption;

        var numColumns = 0;
        if (coption == 0 ) {
            numColumns = 4;
        } else {
            numColumns = 3;
        }
        return (
            <View style={[styles.flex, {backgroundColor: global_mainColor.backgroundColor}]}>
                <TitleBar leftView={this.getBackView()} titleView={'资料库'} rightView={
                    <QuickButton callBack={()=>{
                        if(this.quickNRef){
                            this.quickNRef.showQuick();
                        }
                    }}/>
                }/>
                <View style={[styles.line, styles.middle, styles.center, {
                    marginTop: Display.w1(18),
                    marginBottom: Display.w1(8),
                    marginLeft: Display.w1(16),
                    marginRight: Display.w1(16),
                    borderRadius: Display.w1(30),
                    height: Display.w1(32),
                    backgroundColor: "#ffffff"
                }]}>
                    <Image source={require('../img/search.png')} style={[{
                        marginLeft: Display.w1(15),
                        width: Display.w1(16),
                        height: Display.w1(16),
                        tintColor: '#9fa6ab'
                    }]}/>
                    <TextInput
                        onChangeText={(content) => {
                            this.setState({search: content});
                        }}
                        placeholder="搜索文件"
                        placeholderTextColor={"#9fa6ab"}
                        value={this.state.search}
                        returnKeyType='search'
                        height={Display.w1(32)}
                        onSubmitEditing={(event) => {
                            this.setState({isRefreshing: true}, () => {
                                this.search(this.state.search);
                            });
                        }}
                        style={[styles.flex, {
                            height: Display.w1(40), fontSize: Display.w1(14), padding: Display.w1(10), color: '#9fa6ab',
                        }]}/>
                </View>
                <View style={[styles.line, {
                    marginLeft: Display.w1(16),
                    marginRight: Display.w1(16),
                    marginBottom: Display.w1(20)
                }]}>
                    <TouchableOpacity onPress={press.onPress(() => {
                        this.ckoption(0)
                    })} style={[styles.centerView, styles.flex, {
                        padding: Display.w1(5),
                        height: Display.w1(28),
                        marginTop: Display.w1(8),
                        borderRadius: Display.w1(14),
                        backgroundColor: coption == 0 ? global_mainColor.mainColorOpacityBg : null
                    }]}>
                        <TextView style={[coption == 0 ? styles.fontBlue14 : styles.fontDeep14]}>全部</TextView>
                    </TouchableOpacity>
                    {/*<TouchableOpacity onPress={press.onPress(() => {*/}
                    {/*    this.ckoption(1)*/}
                    {/*})} style={[styles.centerView, styles.flex, {*/}
                    {/*    padding: Display.w1(5),*/}
                    {/*    height: Display.w1(28),*/}
                    {/*    marginTop: Display.w1(8),*/}
                    {/*    borderRadius: Display.w1(14),*/}
                    {/*    backgroundColor: coption == 1 ? global_mainColor.mainColorOpacityBg : null*/}
                    {/*}]}>*/}
                    {/*    <TextView style={[coption == 1 ? styles.fontBlue14 : styles.fontDeep14]}>文件夹</TextView>*/}
                    {/*</TouchableOpacity>*/}
                    <TouchableOpacity onPress={press.onPress(() => {
                        this.ckoption(1)
                    })} style={[styles.centerView, styles.flex, {
                        padding: Display.w1(5),
                        height: Display.w1(28),
                        marginTop: Display.w1(8),
                        borderRadius: Display.w1(14),
                        backgroundColor: coption == 1 ? global_mainColor.mainColorOpacityBg : null
                    }]}>
                        <TextView style={[coption == 1 ? styles.fontBlue14 : styles.fontDeep14]}>文档</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={press.onPress(() => {
                        this.ckoption(2)
                    })} style={[styles.centerView, styles.flex, {
                        padding: Display.w1(5),
                        height: Display.w1(28),
                        marginTop: Display.w1(8),
                        borderRadius: Display.w1(14),
                        backgroundColor: coption == 2 ? global_mainColor.mainColorOpacityBg : null
                    }]}>
                        <TextView style={[coption == 2 ? styles.fontBlue14 : styles.fontDeep14]}>图片</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={press.onPress(() => {
                        this.ckoption(3)
                    })} style={[styles.centerView, styles.flex, {
                        padding: Display.w1(5),
                        height: Display.w1(28),
                        marginTop: Display.w1(8),
                        borderRadius: Display.w1(14),
                        backgroundColor: coption == 3 ? global_mainColor.mainColorOpacityBg : null
                    }]}>
                        <TextView style={[coption == 3 ? styles.fontBlue14 : styles.fontDeep14]}>视频</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={press.onPress(() => {
                        this.ckoption(4)
                    })} style={[styles.centerView, styles.flex, {
                        padding: Display.w1(5),
                        height: Display.w1(28),
                        marginTop: Display.w1(8),
                        borderRadius: Display.w1(14),
                        backgroundColor: coption == 4 ? global_mainColor.mainColorOpacityBg : null
                    }]}>
                        <TextView style={[coption == 4 ? styles.fontBlue14 : styles.fontDeep14]}>音频</TextView>
                    </TouchableOpacity>
                </View>
                {/* 列表*/}
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    key={coption}
                    ListEmptyComponent={
                        <TouchableOpacity style={[styles.centerView]}>
                            {
                                !this.isRefreshing ?
                                    <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/> : null
                            }

                        </TouchableOpacity>
                    }
                    ListFooterComponent={this.footView}
                    removeClippedSubviews={Platform.OS === 'android'}
                    showsVerticalScrollIndicator={false}
                    numColumns={numColumns}
                    ref={scrollView => this.scrollView = scrollView}
                    onMomentumScrollEnd={this.onScroollEnd}
                    //onScrollEndDrag = {this.onScroollEnd}
                    onMomentumScrollBegin={this.onScroollBegin}
                    //onScrollBeginDrag = {this.onScroollBegin}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}

                />

                {/*右上角选项* 废弃不用/}
                {/*{*/}
                {/*    this.state.showAdd ? <TouchableOpacity onPress={press.onPress(() => {*/}
                {/*        this.setState({showAdd: false})*/}
                {/*    })} style={[styles.absolute, {*/}
                {/*        width: '100%',*/}
                {/*        height: '100%',*/}
                {/*        backgroundColor: '#ffffff',*/}
                {/*        opacity: 0.1,*/}
                {/*        marginTop: 0*/}
                {/*    }]}></TouchableOpacity> : null*/}
                {/*}*/}
                {/*{*/}
                {/*    this.state.showAdd ?*/}
                {/*        <TouchableOpacity style={[styles.absolute, styles.bottom, styles.center, {*/}
                {/*            width: constant.WINDOW.width,*/}
                {/*            height: Display.w1(140),*/}
                {/*            marginTop: 0*/}
                {/*        }]}>*/}
                {/*            <View style={[styles.middle, {*/}
                {/*                width: Display.w1(140),*/}
                {/*                height: Display.w1(140),*/}
                {/*                marginRight: 5,*/}
                {/*                borderRadius: Display.w1(6),*/}
                {/*                backgroundColor: '#ffffff',*/}
                {/*            }]}>*/}
                {/*                <TouchableOpacity onPress={press.onPress(() => {*/}
                {/*                    this.ckoptionitem("up")*/}
                {/*                })} style={[styles.left, styles.middle, styles.left20, styles.line, {*/}
                {/*                    width: Display.w1(140),*/}
                {/*                    height: Display.w1(140) / 3*/}
                {/*                }]}>*/}
                {/*                    <Image source={require("../img/folder/icon_version.png")} style={{*/}
                {/*                        width: Display.w1(18),*/}
                {/*                        height: Display.w1(18),*/}
                {/*                        marginRight: Display.w1(14)*/}
                {/*                    }}/>*/}
                {/*                    <TextView style={styles.fontDeep14}>上传文件</TextView>*/}
                {/*                </TouchableOpacity>*/}
                {/*                <View style={{width: Display.w1(100), height: 0.5, backgroundColor: '#eeeeee'}}></View>*/}
                {/*                <TouchableOpacity onPress={press.onPress(() => {*/}
                {/*                    this.ckoptionitem("add")*/}
                {/*                })} style={[styles.left, styles.middle, styles.left20, styles.line, {*/}
                {/*                    width: Display.w1(140),*/}
                {/*                    height: Display.w1(140) / 3*/}
                {/*                }]}>*/}
                {/*                    <Image source={require("../img/folder/icon_paper.png")} style={{*/}
                {/*                        width: Display.w1(18),*/}
                {/*                        height: Display.w1(18),*/}
                {/*                        marginRight: Display.w1(14)*/}
                {/*                    }}/>*/}
                {/*                    <TextView style={styles.fontDeep14}>新建文件夹</TextView>*/}
                {/*                </TouchableOpacity>*/}
                {/*                <View style={{width: Display.w1(100), height: 0.5, backgroundColor: '#eeeeee'}}></View>*/}
                {/*                <TouchableOpacity onPress={press.onPress(() => {*/}
                {/*                    this.ckoptionitem("list")*/}
                {/*                })} style={[styles.left, styles.middle, styles.left20, styles.line, {*/}
                {/*                    width: Display.w1(140),*/}
                {/*                    height: Display.w1(140) / 3*/}
                {/*                }]}>*/}
                {/*                    <Image source={require("../img/folder/icon_turn.png")} style={{*/}
                {/*                        width: Display.w1(18),*/}
                {/*                        height: Display.w1(18),*/}
                {/*                        marginRight: Display.w1(14)*/}
                {/*                    }}/>*/}
                {/*                    <TextView style={styles.fontDeep14}>传输列表</TextView>*/}
                {/*                </TouchableOpacity>*/}
                {/*            </View>*/}
                {/*        </TouchableOpacity> : null*/}
                {/*}*/}
                {/*{*/}
                {/*    this.state.allstatus ? <View style={[styles.absolute, styles.line, {*/}
                {/*        width: constant.WINDOW.width,*/}
                {/*        bottom: 0,*/}
                {/*        height: Display.w1(56),*/}
                {/*        backgroundColor: "#ffffff",*/}
                {/*        paddingLeft: Display.w1(20),*/}
                {/*        paddingRight: Display.w1(20)*/}
                {/*    }]}>*/}
                {/*        <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(() => {*/}
                {/*            this.ckoptionitem("spread")*/}
                {/*        })}>*/}
                {/*                <Image width={Display.w1(17)} height={Display.w1(17)}*/}
                {/*                       source={require("../img/folder/icon_spread.png")}/>*/}
                {/*                <TextView style={styles.fontDeep12}>发送</TextView>*/}
                {/*        </TouchableOpacity>*/}
                {/*        <View style={styles.flex}/>*/}
                {/*        <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(() => {*/}
                {/*            this.ckoptionitem("delete")*/}
                {/*        })}>*/}
                {/*                <Image width={Display.w1(17)} height={Display.w1(17)}*/}
                {/*                       source={require("../img/folder/icon_delete.png")}/>*/}
                {/*                <TextView style={styles.fontDeep12}>删除</TextView>*/}
                {/*        </TouchableOpacity>*/}
                {/*        <View style={styles.flex}/>*/}
                {/*        <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(() => {*/}
                {/*            this.ckoptionitem("move")*/}
                {/*        })}>*/}
                {/*                <Image width={Display.w1(17)} height={Display.w1(17)}*/}
                {/*                       source={require("../img/folder/icon_move.png")}/>*/}
                {/*                <TextView style={styles.fontDeep12}>下载</TextView>*/}
                {/*        </TouchableOpacity>*/}
                {/*        <View style={styles.flex}/>*/}
                {/*        <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(() => {*/}
                {/*            this.ckoptionitem("client")*/}
                {/*        })}>*/}
                {/*                <Image width={Display.w1(17)} height={Display.w1(17)}*/}
                {/*                       source={require("../img/folder/icon_client.png")}/>*/}
                {/*                <TextView style={styles.fontDeep12}>私密</TextView>*/}
                {/*        </TouchableOpacity>*/}
                {/*        <View style={styles.flex}/>*/}
                {/*        <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(() => {*/}
                {/*            this.ckoptionitem("more")*/}
                {/*        })}>*/}
                {/*            <Image width={Display.w1(17)} height={Display.w1(17)}*/}
                {/*                   source={require("../img/folder/icon_more.png")}/>*/}
                {/*            <TextView style={styles.fontDeep12}>重命名</TextView>*/}
                {/*        </TouchableOpacity>*/}
                {/*        <View style={styles.flex}/>*/}
                {/*        <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(() => {*/}
                {/*            this.ckoptionitem("more")*/}
                {/*        })}>*/}
                {/*            <Image width={Display.w1(17)} height={Display.w1(17)}*/}
                {/*                   source={require("../img/folder/icon_more.png")}/>*/}
                {/*            <TextView style={styles.fontDeep12}>直播间可见</TextView>*/}
                {/*        </TouchableOpacity>*/}
                {/*    </View> : null*/}
                {/*}*/}
                <QuickNavigation
                    ref={(ref)=>{
                        this.quickNRef = ref;
                    }}
                    routerType={SwitchConstant.FILE_LIBRARY}
                    navigation={this.props.navigation}/>
            </View>
        );
    }

    render() {
        // {/*废弃不用*/}
        // var rightView = null;
        // rightView = this.state.allstatus ?
        //     <View style={[styles.line, styles.middle]}><TouchableOpacity onPress={press.onPress(() => {
        //         this.cancel()
        //     })}
        //                                                                  style={[styles.line, {
        //                                                                      paddingLeft: Display.w1(5),
        //                                                                      width: Display.w1(40)
        //                                                                  }]}>
        //         <TextView style={styles.fontDeep12}>取消</TextView>
        //     </TouchableOpacity><TouchableOpacity onPress={press.onPress(() => {
        //         this.election()
        //     })}
        //                                          style={[styles.line, {
        //                                              paddingLeft: Display.w1(10),
        //                                              width: Display.w1(60)
        //                                          }]}>
        //         <TextView style={styles.fontDeep12}>{this.state.allstatusbl ? "全不选" : "全选"}</TextView>
        //     </TouchableOpacity></View> : <TouchableOpacity onPress={press.onPress(() => {
        //         this.create()
        //     })}
        //                                                    style={[styles.middle, styles.line, {
        //                                                        paddingLeft: Display.w1(5),
        //                                                        width: Display.w1(40)
        //                                                    }]}>
        //         <Image style={{width: Display.w1(20), height: Display.w1(19)}}
        //                source={require('../img/folder/create.png')}/>
        //     </TouchableOpacity>;
        return (
            <View style={styles.container}>
                <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
            </View>
        );
    };
}

export default FolderIndex;
