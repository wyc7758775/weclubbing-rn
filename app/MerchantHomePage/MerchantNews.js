'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import PropTypes from 'prop-types';

import {
    View, Image, TouchableOpacity, FlatList, DeviceEventEmitter, Clipboard
} from 'react-native';

import Toast from "react-native-root-toast";
import LinearGradient from "react-native-linear-gradient";

import styles from "../core/styles";
import NavView from '../core/NavView';
import api from "../core/api"
import util from "../core/util"
import press from "../core/press"
import Display from "../core/Display";
import NomalEmpty from "../empty/NomalEmpty";

import FooterView from "../component/FooterView";
import TextView from "../component/TextView";
import ButtonSubmit from "../component/ButtonSubmit";

import MerchantNewsItem from "../merchantNews/MerchantNewsItem";
import ArrowDown from "../component/ArrowDown";
import ArrowUp from "../component/ArrowUp";
import MerchantProductSourcePage from "./MerchantProductSourcePage";
import PartnerCountItem from "./PartnerCountItem";
import CheckinConstant from "../merchantCheckin/CheckinConstant";

//动态 商家主页tab
class MerchantNews extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            showIntro:false,        //收起简介
            list:[],
            selectTypeIndex:0,
            newTypeArr:[],
        };

        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;

        this.bInitData = false;
        this.bShow = this.props.bShow;
        this.refNewsItemMap = {};
    }

    static defaultProps = {
        data:null,
        code:null,
        role:null,
        scene:'',
        sceneDT:'',
        merchantStatus:null,
        bShow:false,
        bShowBottomBtn:false,
        onPressRefresh:null,
        onPressShare:null,
        onPressSetStatus:null,
        onPressChangeTab:null,
        backgroundColor:'transparent',
    };

    props : {
        code:any,
        data:any,
        role:any,
        scene:PropTypes.string,
        sceneDT:PropTypes.string,
        merchantStatus:any,
        bShow:PropTypes.bool,
        bShowBottomBtn:PropTypes.bool,
        onPressRefresh:PropTypes.func,
        onPressShare:PropTypes.func,
        onPressSetStatus:PropTypes.func,
        onPressChangeTab:PropTypes.func,
        backgroundColor:PropTypes.string,
    };

    componentDidMount() {
        this.listenerTypeDel = DeviceEventEmitter.addListener('merchantNewReLoad', this.reLoad);

        this.initData();
    }

    componentWillUnmount() {
        this.listenerTypeDel.remove();
    }

    shouldComponentUpdate(nextProps, nextState) {
        this.bShow = nextProps.bShow;
        if (nextProps.bShow) {
            if (this.bShow && !this.bInitData) {
                this.initData();
            }
        }
        return true;
    }

    _onScrollFunc() {
        for (var key in this.refNewsItemMap) {
            if (this.refNewsItemMap[key] && this.refNewsItemMap[key].IsShowMorePop()) {
                this.refNewsItemMap[key].closeMorePop();
            }
        }
    }

    initData = () => {
        if (!this.bShow) {
            return;
        }
        this.bInitData = true;
        this.load();
        this.loadTypesList();
    }

    reLoad = () => {
        this.load(true);
        this.loadTypesList();
    }

    load = (bReload) => {
        if (!this.bShow) {
            return;
        }
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        if (this.props.onPressRefresh) {
            this.props.onPressRefresh(this.isRefreshing);
        }
        this.pageIndex = 1;

        if (this.props.onPressSetStatus && bReload) {
            this.props.onPressSetStatus('loading');
        }
        this.loadApi();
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

        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }
        this.loadApi();
    };

    loadApi = () => {
        var newParams = {};
        newParams.pageIndex = this.pageIndex;
        newParams.pageLimit = this.pageLimit;
        newParams.scope = 'merchant';
        newParams.includePlatform = true;
        newParams.setMerchant = true;
        newParams.merchantCode = this.props.code;
        newParams.hidden = 1;
        if (this.state.selectTypeIndex > 0 && this.state.newTypeArr[this.state.selectTypeIndex]) {
            newParams.type = this.state.newTypeArr[this.state.selectTypeIndex].type;
        }
        api.bizUserMerchantNewPage(newParams, this.merchantNewSuccess, this.merchantNewError);
    }

    merchantNewSuccess = (status, resultCode, message, data) => {
        if (data) {
            var list = this.state.list;
            if (data && data.list) {
                if(data.index <= 1) {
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
            if(this.FooterView){
                this.FooterView.setEnd(!this.more);
            }
            this.setState({list:list});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            if(this.FooterView){
                this.FooterView.setLoadding(false);
            }
        }
        if (this.props.onPressRefresh) {
            this.props.onPressRefresh(this.isRefreshing);
        }
        if (this.props.onPressSetStatus) {
            this.props.onPressSetStatus('content');
        }
    };

    merchantNewError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
        if (this.props.onPressRefresh) {
            this.props.onPressRefresh(this.isRefreshing);
        }
        if (this.props.onPressSetStatus) {
            this.props.onPressSetStatus('content');
        }
        Toast.show("获取动态列表失败！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    loadTypesList = () => {
        api.bizUserMerchantNewPublishedTypeList({merchantCode:this.props.code, hidden:1}, this.loadTypesSuccess, this.loadTypesError);
    };

    loadTypesSuccess = (status, resultCode, message, data) => {
        var newList = data ? data : [];
        var list = [];
        if (newList.length) {
            list.push({type:'all', typeName:'全部'});
        }
        var selectTypeIndex = this.state.selectTypeIndex;

        for (var i = 0; i < newList.length; i++) {
            if (this.type && this.type == newList[i].type) {
                selectTypeIndex = i + 1;
            }
            list.push({type:newList[i].type, typeName:newList[i].typeName});
        }
        if (!list[selectTypeIndex]) {
            selectTypeIndex = 0;
        }
        this.setState({newTypeArr:list, selectTypeIndex:selectTypeIndex});
    };

    loadTypesError = (status, resultCode, message, data) => {
    };

    copyStr =(str)=>{
        if(str){
            Clipboard.setString(str);
            Toast.show('已复制！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    btnSortType = (index) =>{
        let list = [];
        for (var i = 0; i < this.state.newTypeArr.length; i++) {
            list.push(this.state.newTypeArr[i]);
        }
        this.setState({selectTypeIndex:index, newTypeArr:list}, this.load);

        if (this.tagTopList) {
            var params = {};
            params.animated = true;
            params.index = index;
            params.viewPosition = 0;
            this.tagTopList.scrollToIndex(params);
        }
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    _keyExtractorTop=(item, index)=>{
        return "index"+item.id;
    }

    renderTypeItem=(data)=>{
        if (data) {
            var item = data.item;
            let bSelect = data.index == this.state.selectTypeIndex;
            let index = data.index;
            return <TouchableOpacity style={[styles.centerView, {height:Display.w1(28), width: Display.w1(130), minWidth: Display.w1(72), paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:14,
                marginRight:Display.w1(12), backgroundColor:bSelect ? global_mainColor.mainColor : "#ffffff",
            }]} onPress={press.onPress(this.btnSortType, index)}>
                <TextView style={{fontSize:12, color: bSelect ? "#ffffff" : "#202020"}} numberOfLines={1}>{item.typeName}</TextView>
            </TouchableOpacity>
        }
    }

    renderTypeScrollView = () => {
        return (
            <FlatList
                ref={scrollView => this.tagTopList = scrollView}
                renderItem={this.renderTypeItem}
                keyExtractor={this._keyExtractorTop}
                data={this.state.newTypeArr}
                scrollEventThrottle={50}
                horizontal={true}
                showsHorizontalScrollIndicator={false}
            />
        );
    }

    renderTopView = () => {
        ///距离
        var strDistanceArr = [];
        var addrArr = [];
        if(this.props.data && this.props.data.addr){
            addrArr = util.emojiStringArrayFrom(this.props.data.addr);
            for (var i = 0; i < addrArr.length; i++) {
                strDistanceArr.push(<TextView trim={false} key={'a'+i} style={{fontSize:12, color:"#323232"}}>{addrArr[i]}</TextView>);
            }
        }

        var intro = "暂无简介";
        if(this.props.data && this.props.data.intro){
            intro = this.props.data.intro;
        }

        var introArr = util.emojiStringArrayFrom(intro);
        if (introArr.length > 50) {
            if(!this.state.showIntro){
                intro = introArr.slice(0, 50).join('');
                intro = intro + '...';
            }
        }

        var isMineStore = false;
        if (this.props.data && api.d.user &&  this.props.data.userId == api.d.user.id) {
            isMineStore = true;
        }

        var bShowClertApply = false;
        //非自己的店，没申请过，非公共事务
        if (!isMineStore && this.props.data && this.props.data.tagCode && this.props.role == -1) {
            var isOffice = util.IsOfficeMerchant(this.props.data.tagCode);
            if (!isOffice) {
                bShowClertApply = true;
            }
        }

        return (
            <View>
                {/*信息框*/}
                {
                    this.props.data ?
                        <View style={{backgroundColor:'#fff', borderRadius:12, paddingLeft:Display.w1(12), paddingRight:Display.w1(12), marginTop:Display.w1(16), marginLeft:Display.w1(16), width:Display.w1(343)}}>
                            <View style={[styles.line, styles.middle, {height:Display.w1(68)}]}>
                                <TouchableOpacity style={[styles.line]} onPress={press.onPress( ()=>{ this.openView('LocationFullScreen',{location:{lng:this.props.data.lng, lat:this.props.data.lat, addr:this.props.data.addr, name:this.props.data.name}}); } )}
                                                  onLongPress={()=>{this.copyStr(this.props.data.addr)}}
                                >
                                    <Image source={require("../img/icon/location.png")}  style={{tintColor:"#c1c5cb",marginTop:Display.w1(4),width:Display.w1(16), height:Display.w1(16), marginRight:Display.w1(8)}}/>
                                    <TextView trim={false} style={{fontSize:12, color:"#37424D", width:Display.w1(238)}} numberOfLines={2}>{this.props.data.addr}</TextView>
                                    <View style={{width:1, backgroundColor:"#eeeeee",height:Display.w1(16), marginLeft:Display.w1(16)}}/>
                                    <TextView style={{fontSize:12, color:"#A0A0A0", marginLeft:Display.w1(15)}}>导航</TextView>
                                </TouchableOpacity>
                            </View>
                            <View style={{backgroundColor:"#eeeeee",height:0.5,width:Display.w1(319)}}/>
                            <View style={[styles.center, {minHeight:Display.w1(69), paddingVertical:Display.w1(16), width:'100%'}]}>
                                <View style={[styles.line, {width:'100%'}]}>
                                    <Image source={require("../img/icon/notice.png")}  style={{width:Display.w1(15), height:Display.w1(16), marginRight:Display.w1(8)}}/>
                                    {
                                        introArr.length > 50 ?
                                            <TouchableOpacity style={[styles.editLine, styles.flex]}
                                                              onLongPress={() => {
                                                                  this.copyStr(this.props.data.intro)
                                                              }}
                                                              onPress={() => {
                                                                  this.setState({showIntro: !this.state.showIntro})
                                                              }}
                                            >
                                                <TextView style={{
                                                    fontSize: 12,
                                                    color: "#323232",
                                                    width: Display.w1(240)
                                                }}>{intro}</TextView>
                                                <View style={styles.flex}/>
                                                {
                                                    this.state.showIntro ?
                                                        <ArrowUp width={Display.w1(10)} height={Display.w1(6)}
                                                                 stroke={'#D8D8D8'}/>
                                                        : <ArrowDown width={Display.w1(10)} height={Display.w1(6)}
                                                                     stroke={'#D8D8D8'}/>
                                                }
                                                <View style={{width: Display.w1(15)}}/>
                                            </TouchableOpacity>
                                            :
                                            <TextView onPressLong={() => {
                                                this.copyStr(this.props.data.intro)
                                            }} style={{
                                                fontSize: 12,
                                                color: "#323232",
                                                width: Display.w1(240)
                                            }}>{intro}</TextView>
                                    }
                                </View>
                            </View>
                        </View>
                        :null
                }
                {/*旗下精英*/}
                {
                    this.props.data ?
                        <PartnerCountItem isPartner={this.props.role} data={this.props.data}/>
                        :null
                }
                {/*申请成为合伙人*/}
                {
                    bShowClertApply ?
                        <TouchableOpacity onPress={()=>{
                            if(api.d.user){
                                this.openView("MerchantClertApply",{data:this.props.data});
                            }else{
                                this.openView("Login");
                            }
                        }} style={[styles.line,styles.middle, {width:Display.w1(343),height:Display.w1(36),backgroundColor:"#E4F2FF",borderRadius:8,marginTop:Display.w1(12),marginLeft:Display.w1(16),marginRight:Display.w1(16)}]}>
                            <Image source={require("../img/merchant/clerkApply.png")} style ={{marginLeft:Display.w1(10),width:Display.w1(16),height:Display.w1(16)}}/>
                            <TextView style={{marginLeft:Display.w1(8),fontSize:12,color:global_mainColor.mainColor}}>申请成为合伙人</TextView>
                            <View style={{flex:1}}></View>
                            <Image source={require("../img/merchant/icon_forward.png")} style ={{marginRight:Display.w1(10),width:Display.w1(14),height:Display.w1(14)}}/>
                        </TouchableOpacity>:null
                }
                {/*货源*/}
                {
                    this.props.merchantStatus && this.props.merchantStatus.product && this.props.merchantStatus.productCount ?
                        <TouchableOpacity onPress={() => { this.openView('MerchantProductSourcePage', {merchantCode:this.props.code}) }}
                            style={[styles.editLine, {
                                width: Display.w1(343),
                                height: Display.w1(60),
                                backgroundColor: "#fff",
                                borderRadius: 8,
                                marginTop: Display.w1(12),
                                marginLeft: Display.w1(16),
                                paddingHorizontal: Display.w1(12)
                        }]}>
                            <View>
                                <Image source={require("../img/merchant/channelProduct.png")} style={{height: Display.w1(16), resizeMode:'contain'}}/>
                                <TextView style={{fontSize: 12, color: "#37424D", marginTop:Display.w1(5)}}>{this.props.merchantStatus.productCount}款货源等待代理</TextView>
                            </View>
                            <View style={{flex: 1}}></View>
                            <TextView style={{fontSize: 12, color: "#A0A0A0"}}>查看货源</TextView>
                        </TouchableOpacity> : null
                }
                <TouchableOpacity onPress={() => { this.openView('MerchantNewsList', {merchantCode:this.props.code}) }}
                                  style={[styles.editLine, {
                                      width: Display.w1(343),
                                      height: Display.w1(60),
                                      backgroundColor: "#fff",
                                      borderRadius: 8,
                                      marginTop: Display.w1(12),
                                      marginLeft: Display.w1(16),
                                      paddingHorizontal: Display.w1(12)
                                  }]}>
                    <View>
                        <TextView style={styles.fontBlueMin14}>合伙人动态</TextView>
                        <TextView style={{fontSize: 11, color: "#37424D", marginTop:Display.w1(5)}}>查看当日最热合伙人等</TextView>
                    </View>
                    <View style={{flex: 1}}></View>
                    <TextView style={{fontSize: 12, color: "#A0A0A0"}}>查看动态</TextView>
                </TouchableOpacity>
                <View style={{height:Display.w1(16)}}/>
                <TextView style={[styles.fontTitle16, {marginLeft:Display.w1(16), marginBottom:Display.w1(12)}]}>动态</TextView>
                {/*动态分类*/}
                {
                    this.state.newTypeArr.length > 0 ?
                        <View style={{marginLeft:Display.w1(16), marginRight:Display.w1(16), marginBottom:Display.w1(12)}}>
                            {this.renderTypeScrollView()}
                        </View>
                        :null
                }
            </View>
        );
    }

    footView=()=>{
        if (this.state.list && this.state.list.length == 0 && this.props.bShowBottomBtn) {
            return (
                <View style={[styles.center, styles.middle, { height: Display.w1(120) }]}>
                    <ButtonSubmit  textColor={global_mainColor.mainColor} borderColor={"#F6F6F6"} borderWidth={1} type={'large'}
                                   backgroundColor={"#ffffff"} borderRadius={22} onPress={this.props.onPressChangeTab} label={"点击查看商品"} />
                </View>
            );
        }
        if (!this.more && this.props.bShowBottomBtn) {
            return (
                <View style={[styles.center, styles.middle, { height: Display.w1(120) }]}>
                    <ButtonSubmit  textColor={global_mainColor.mainColor} borderColor={"#F6F6F6"} borderWidth={1} type={'large'}
                                   backgroundColor={"#ffffff"} borderRadius={22} onPress={this.props.onPressChangeTab} label={"点击查看商品"} />
                </View>
            );
        }
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    newsItemShowMore = (id) => {
        for (var key in this.refNewsItemMap) {
            if (key !== id && this.refNewsItemMap[key] && this.refNewsItemMap[key].IsShowMorePop()) {
                this.refNewsItemMap[key].closeMorePop();
            }
        }
    }

    renderItem = (item) => {
        if (item) {
            let id = item.item.id;
            return (
                <View key={'dy'+item.index} style={{marginBottom:Display.w1(12), marginLeft:Display.w1(16)}}>
                    <MerchantNewsItem data={item.item}
                                      bShowBuyButton={true}
                                      code={this.props.code}
                                      scene={this.props.scene}
                                      sceneDT={this.props.sceneDT}
                                      onPressShowMore={() => {
                                          this.newsItemShowMore(id);
                                      }}
                                      ref={(ref)=>{
                                          if (ref && id) {
                                              this.refNewsItemMap[id] = ref;
                                          }
                                      }}
                    />
                </View>
            );
        }
    }

    //列表的key
    _keyExtractor = (item, index) => ("dym"+item.id+ "index"+index);

    render() {
        if (!this.bShow) {
            return null;
        }
        return (
            <View style={{overflow: 'hidden', backgroundColor:this.props.backgroundColor}}>
                <FlatList
                    ListHeaderComponent={this.renderTopView}
                    ListFooterComponent={this.footView}
                    ListEmptyComponent={() => {
                        return (
                            <NomalEmpty noticeString={"努力加载完成，但列表空空如也"}/>
                        )
                    }}
                    renderItem={this.renderItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    showsVerticalScrollIndicator={false}
                    scrollEventThrottle={50}
                />
                <View style={{height:Display.w1(12)}}/>
            </View>
        )
    }

}

export default MerchantNews;
