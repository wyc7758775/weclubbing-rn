'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View, Image, TouchableOpacity, Platform, ListView, Dimensions, BackHandler, ScrollView,
    DeviceEventEmitter, FlatList} from 'react-native';

import LinearGradient from "react-native-linear-gradient";

import styles from "../core/styles";
import NavView from '../core/NavView';
import Display from "../core/Display";
import api from "../core/api";
import press from "../core/press";

import FooterView from "../component/FooterView";
import ButtonSubmit from "../component/ButtonSubmit";

import MerchantDragonListItem from "../MerchantDragonListItem";
import TextView from "../component/TextView";
import NomalEmpty from "../empty/NomalEmpty";
import util from "../core/util";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//企业主页接龙tab
class MerchantEventPage extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            list:[],    //商品list
            typeList:[],    //分类list
            shareShow:false,
            typeCode:null,      //玩法
            categoryCode:null,      //活动分组选择
            isStaff:false,
        }
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.bInitData = false;
        this.bShow = this.props.bShow;

        //额外的筛选条件
        this.sortOrder = 'desc';        //顺序(desc:降序; asc:升序)
        this.sortType = '';             //排序(distance:距离; time:时间; hot:热度; store:商铺; product:产品; price:价格)
        // this.typeCodes='';              //玩法选择
    }
    static defaultProps = {
        code:null,
        onPressRefresh:null,
        onPressShare:null,
        bShow:false,
        bShowBottomBtn:false,
        onPressOpenDetail:null,
        backgroundColor:'transparent',
        onPressChangeTab:null,
        onPressSetStatus:null,
    };

    props : {
        code:any,
        onPressRefresh:PropTypes.func,
        onPressShare:PropTypes.func,
        bShow:PropTypes.bool,
        bShowBottomBtn:PropTypes.bool,
        backgroundColor:PropTypes.string,
        onPressSetStatus:PropTypes.func,
        onPressChangeTab:PropTypes.func,
        onPressOpenDetail:PropTypes.func,
    };

    shouldComponentUpdate (nextProps, nextState) {
        this.bShow = nextProps.bShow;
        if (nextProps.bShow) {
            if (this.bShow && !this.bInitData) {
                this.initData();
            }
        }
        return true;
    }

    componentDidMount() {
        this.initData();
    }

    componentWillUnmount() {
    }

    initData = () => {
        if (!this.bShow) {
            return;
        }
        if (this.props.code) {
            this.bInitData = true;
            //获取是否是该点员工
            if(api.d.user){
                if(api.d.user.merchantCode && api.d.user.merchantCode == this.props.code){
                    this.setState({isStaff:true},()=>{
                        this.loadEventTypeList();
                        this.load();
                    })
                }else{
                    api.clerk_apply_check_status(this.props.code,api.d.user.id, this.clerkStatusSuccess, this.getClerkError);
                }
            }else{
                this.loadEventTypeList();
                this.load();
            }

        }else {
            this.more = false;
        }
    }

    clerkStatusSuccess =(status, resultCode, message, data)=>{
        if(data == 0 || data == 1 || data == 2){
            this.setState({isStaff:true},()=>{
                this.loadEventTypeList();
                this.load();
            })
        }else {
            this.loadEventTypeList();
            this.load();
        }
    }
    getClerkError =(status, resultCode, message, data)=>{
        this.loadEventTypeList();
        this.load();
    }

    //分类列表
    loadEventTypeList = () => {
        if (this.props.code) {
            var params = {};
            params.storeCode = this.props.code;
            params.countEvent = 0;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.productStatuses = JSON.stringify([1]);
            if(this.state.isStaff){
                params.typeCodes = JSON.stringify(['original','inreward','universalRebate']);
            }else{
                params.typeCodes = JSON.stringify(['original','universalRebate']);
            }
            if (this.props.onPressSetStatus) {
                this.props.onPressSetStatus('loading');
            }
            api.eventType_eventTypeListget(params, this.loadEventTypeListSuccess, this.loadEventTypeListError);
        }
    }

    loadEventTypeListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({typeList:data.typeList});
        }
        if (this.props.onPressSetStatus) {
            this.props.onPressSetStatus('content');
        }
    }

    loadEventTypeListError = (status, resultCode, message, data) => {
        if (this.props.onPressSetStatus) {
            this.props.onPressSetStatus('content');
        }
    }

    load = () => {
        if (!this.bShow) {
            return;
        }

        this.sortType = '';
        this.sortOrder = '';
        //商家后台自定义排序 sortType = customize sortOrder = asc
        this.sortType = 'customize';
        this.sortOrder = 'asc';

        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        if (this.props.onPressRefresh) {
            this.props.onPressRefresh(this.isRefreshing);
        }
        this.pageIndex = 0;

        this.loadApi();
    }

    loadMore = () => {
        if (!this.bShow) {
            return;
        }

        if(!this.more){
            return;
        }
        if (this.isLoadMore){
            return;
        }

        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }

        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;
        this.loadApi();
    };

    loadApi = () => {
        var params = {};
        params.pageIndex = this.pageIndex;
        params.pageLimit = this.pageLimit;
        params.merchantCode = this.props.code;
        params.storeCode = this.props.code;
        if (this.sortType) {
            params.sortType = this.sortType;
        }
        if (this.sortOrder) {
            params.sortOrder = this.sortOrder;
        }

        if(this.state.isStaff){
            params.typeCodes = JSON.stringify(['original','inreward','universalRebate']);
        }else{
            params.typeCodes = JSON.stringify(['original','universalRebate']);
        }
        if (this.state.categoryCode !== null) {
            params.categoryCode = this.state.categoryCode;
        }
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedProductTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 1;
        }
        api.eventFastHomePage(params, this.eventPageSuccess, this.eventPageError);
    }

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
            var status = 'content';
            this.setState({list:list, status:status});
            if(this.FooterView){
                this.FooterView.setEnd(!this.more);
            }
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            if(this.FooterView){
                this.FooterView.setEnd(!this.more);
            }
        }

        if (this.props.onPressRefresh) {
            this.props.onPressRefresh(this.isRefreshing);
        }
    };

    eventPageError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setEnd(!this.more);
        }
        if (this.props.onPressRefresh) {
            this.props.onPressRefresh(this.isRefreshing);
        }
    };

    openDetail = (data) =>{
        if(data && data.code){
            //内部活动需要传递code过去
            const { code, typeCode } = data
            let name = util.judgeIsEstate(data.product.typeCode)
            let options = {
                eventCode: data.code,
                scene: 'merchant',
                sceneDT: code,
                typeCode: typeCode
            }
            if (this.state.isStaff && api.d.user && api.d.user.code) {
                options.clerk_code = api.d.user.code
            }

            // let externData = data.product.typeCode === 'estate'?  {
            //     eventCode: code,
            //     typeCode: typeCode
            // }: {}

            if(data.merchant){
                util.touchRouterWechat(data.merchant.code, 'event', options);
            }else{
                if (Platform.OS === 'ios') {
                    if (this.props.onPressOpenDetail) {
                        this.props.onPressOpenDetail(name,Object.assign(options, options));
                    }
                }else {
                    this.openView(name, Object.assign(options, options))
                }
            }

        }
    }

    //刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.isRefreshing){
            return;
        }

        this.loadEventTypeList();
        this.load();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll=()=> {
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    openAllTypes = () => {
        if (this.props.code) {
            var params = {};
            params.storeCode = this.props.code;
            params.countEvent = 1;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.productStatuses = JSON.stringify([1]);
            if(this.state.isStaff){
                params.typeCodes = JSON.stringify(['original','inreward','universalRebate']);
            }else{
                params.typeCodes = JSON.stringify(['original','universalRebate']);
            }
            this.openView('MerchantCardCategorySelectPage', {merchantCode:this.props.code, onPressItemFunc:this.changeEventType, eventTypeParams:params, bShowAllCategory:true})
        }
    }

    changeEventType =(code)=>{
        this.setState({categoryCode:code}, ()=>{
            var index = 0;
            for (var i = 0; i < this.state.typeList.length; i++) {
                if (code == this.state.typeList[i].code) {
                    index = i + 1;
                    break;
                }
            }
            if (this.categoryScrollView) {
                try {
                    var params = {};
                    params.animated = true;
                    params.index = index;
                    params.viewPosition = 0;
                    this.categoryScrollView.scrollToIndex(params);
                }catch (e) {

                }
            }
            this.load();
        });
    }

    flatListCategoryItem = (data) =>{
        var item = data.item;
        if (item.code == null) {
            var bAllSelect = this.state.categoryCode === null;
            return (
                <TouchableOpacity style={[styles.centerView, {height:Display.w1(28), width: Display.w1(130), minWidth: Display.w1(72), marginRight:Display.w1(12), paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:14,
                    backgroundColor:bAllSelect ? global_mainColor.mainColor : "#ffffff",
                }]} onPress={press.onPress(this.changeEventType, null)}>
                    <TextView style={{fontSize:12, color: bAllSelect ? "#ffffff" : "#202020"}} numberOfLines={1}>全部商品</TextView>
                </TouchableOpacity>
            );
        }else {
            let bSelect = this.state.categoryCode == item.code;
            return (
                <TouchableOpacity style={[styles.centerView, {height:Display.w1(28), width: Display.w1(130), minWidth: Display.w1(72), paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:14,
                    marginRight:Display.w1(12), backgroundColor:bSelect ? global_mainColor.mainColor : "#ffffff",
                }]} onPress={press.onPress(this.changeEventType, item.code)}>
                    <TextView style={{fontSize:12, color: bSelect ? "#ffffff" : "#202020"}} numberOfLines={1}>{item.name}</TextView>
                </TouchableOpacity>
            );
        }
    }

    renderTypeScrollView = () => {
        var arr = [];
        arr.push({name:'全部商品', code:null});

        for (var i = 0; i < this.state.typeList.length; i++) {
            let item = this.state.typeList[i];
            arr.push(item)
        }

        return (
            <FlatList horizontal={true} showsHorizontalScrollIndicator={false} style={{marginRight:Display.w1(36)}}
                      renderItem={this.flatListCategoryItem}
                      keyExtractor={ (item, index)=>{
                          return "index"+index + 'code' + item.code;
                      } }
                      data={arr}
                      ref={(ref)=>{
                          if (ref) {
                              this.categoryScrollView = ref
                          }
                      }}
            />
        );
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    getItem = (data) =>{
        let d = data.item;
        let index = data.index;
        return(
            <View style={{overflow: 'hidden', marginLeft:(index + 1) % 2 == 0 ? Display.w1(7) : Display.w1(16), marginTop: index < 2 ? Display.w1(16) : Display.w1(8)}}>
                <MerchantDragonListItem data={d} onPressShare={this.props.onPressShare} openDetail={this.openDetail}/>
            </View>
        )
    }

    footView=()=>{

        if (this.state.list && this.state.list.length == 0) {
            return <View style={[styles.center, styles.middle, { height: Display.w1(120) }]}>
                <ButtonSubmit  textColor={global_mainColor.mainColor} borderColor={"#F6F6F6"} borderWidth={1} type={'large'}
                               backgroundColor={"#ffffff"} borderRadius={22} onPress={this.props.onPressChangeTab} label={"点击查看企业动态"} />
            </View>;
        }
        if (!this.more && this.props.bShowBottomBtn) {
            return (
                <View style={[styles.center, styles.middle, { height: Display.w1(120) }]}>
                    <ButtonSubmit  textColor={global_mainColor.mainColor} borderColor={"#F6F6F6"} borderWidth={1} type={'large'}
                                   backgroundColor={"#ffffff"} borderRadius={22} onPress={this.props.onPressChangeTab} label={"点击查看企业动态"} />
                </View>
            );
        }
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    renderContentView = () => {
        return (
            <FlatList
                removeClippedSubviews={true}
                ListFooterComponent={this.footView}
                ListEmptyComponent={()=>{
                    return(
                        <NomalEmpty noticeString={"努力加载完成，但列表空空如也"}/>
                    )
                }}
                numColumns={2}
                keyExtractor={this._keyExtractor}
                data={this.state.list}
                renderItem={this.getItem}/>
        );
    }

    render() {
        if (!this.bShow) {
            return null;
        }

        return (
            <View style={{overflow: 'hidden',backgroundColor:this.props.backgroundColor}}>
                {
                    this.state.typeList.length > 0 ?
                        <View style={{marginLeft:Display.w1(16), marginRight:Display.w1(16), marginTop:Display.w1(13)}}>
                            {this.renderTypeScrollView()}
                            <TouchableOpacity style={[styles.absolute, {right:0}]} activeOpacity={1}
                                onPress={press.onPress(this.openAllTypes)}
                            >
                                <LinearGradient colors={["rgba(255, 255, 255, 0)", "rgba(246, 247, 248, 1)"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                                style={[styles.bottom, styles.center, {height:Display.w1(28), width:Display.w1(56)}]}
                                >
                                    <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('../img/icon/allType.png')}/>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                        :null
                }
                {this.renderContentView()}
            </View>

        );
    }
}

export default MerchantEventPage;
