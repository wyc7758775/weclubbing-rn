"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    FlatList,
    Platform,
    Dimensions,
    ScrollView,
    RefreshControl,
    BackHandler} from 'react-native';

import LinearGradient from 'react-native-linear-gradient';
import Toast from "react-native-root-toast";

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import press from "../core/press";
import NavView from "../core/NavView";
import util from "../core/util";
import UserView from "../core/UserView";

import constant from "../core/constant";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import ButtonText from "../component/ButtonText";
import ChannelSalesSourceItem from "./ChannelSalesSourceItem";
import ProductSourceNew from "./ChannelSourceManagement/ProductSourceNew";
import PopupTips from "../component/PopupTips";
import PopupWindow from "../component/PopupWindow";
import ProductSourceUpdateAgentList from "../group/ProductSourceUpdateAgentList";
import MerchantPastDuePopupTips from "../merchantCheckin/MerchantPastDuePopupTips";
import HeadRefreshItem from "../noticemessege/HeadRefreshItem";
//import AnalyticsUtil from "../AnalyticsUtil";
import NomalEmpty from "../empty/NomalEmpty";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;


class MerchantsChannelSourceManagement extends NavView {

    constructor(props) {
        super(props);

        var merchantData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantData){
            merchantData = this.props.navigation.state.params.merchantData;
        }
        //权限
        this.permissionCode = null;
        var params = this.props.navigation.state.params;
        if (params && params.permissionCode){
            this.permissionCode = params.permissionCode;
        }

        this.storeCode = null;
        if(api.d.user && api.d.user.merchantCode){
            this.storeCode = api.d.user.merchantCode;
        }
        if(this.permissionCode){
            this.storeCode = this.permissionCode;
        }

        this.state = {
            status:'content',
            list:[],
            typeList:[],
            merchantData:merchantData,
            pastDueChannel:false,//品牌厂家是否过期
            categoryCode:null,      //活动分组选择 null:全部，0:未分类
            showPopup:false,
            bShowTypeCodeSelect:false,
        }
        this.tipsChannelContent = '您的品牌厂家入驻时间已到期，为了不影响您继续使用请及时续费';

        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;

        //控制只有一个更多按钮弹框
        this.refMap = {};
        this.refShowMore = null;
    }

    componentDidMount() {
        if (!this.state.merchantData) {
            this.info();
        }
        //this.setState({status:'loading'});
        this.loadProductTypeList();
        this.load();
        this.listener = DeviceEventEmitter.addListener('ProductSourceNew',this.reload);
        this.listenerProductUpdateAgent = DeviceEventEmitter.addListener('productUpdateAgent',this.reload);
    }
    componentWillUnmount(){
        this.listener.remove();
        this.listenerProductUpdateAgent.remove();
    }

    reload = () => {
        this.loadProductTypeList();
        this.load();
    }

    btnNewProductEntity = () => {
        this.openView('ProductSourceNew', {sourceTypes:'agent', merchantData:this.state.merchantData,permissionCode:this.permissionCode});
    }

    btnNewProductVirtual = () => {
        this.openView('ProductSourceNewVirtual', {sourceTypes:'agent', merchantData:this.state.merchantData,permissionCode:this.permissionCode});
    }

    btnNewDragon = () => {
        // if (this.state.showPopup) {
        //     this.showNewProductPopup();
        // }
        if (this.state.pastDueChannel) {
            Toast.show('您的品牌厂家入驻时间已到期，暂时无法使用此功能', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else {
            this.setState({bShowTypeCodeSelect:true});
            // this.openView('ProductSourceNew', {sourceTypes:'agent',merchantData:this.state.merchantData,permissionCode:this.permissionCode});
        }
    }

    info = () => {
        if (api.d.user) {
            //api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
            api.merchantInfo(this.storeCode, this.merchantInfoSuccess, this.merchantInfoError);
        }
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            //企业过期
            var bShowChannel = false;

            var statusData = util.getMerchantStatus(data);
            if (statusData) {
                if (statusData.isChannel && statusData.status == 3) {
                    bShowChannel = true;
                }
            }

            this.setState({merchantData:data, pastDueChannel:bShowChannel});
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
        Toast.show('获取企业信息失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    loadProductTypeListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({typeList:data.typeList});
        }
    }

    loadProductTypeListError = (status, resultCode, message, data) => {
        Toast.show('获取分类失败'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    //分类列表
    loadProductTypeList = () => {
        if (api.d.user) {
            var params = {};
            params.storeCode = api.d.user.merchantCode;
            params.countProduct = 0;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1, 2, 4]);
            params.typeCodes = JSON.stringify(['logistics','service','deposit','virtual']);
            params.agency = 1;
            api.eventType_productTypeListget(params, this.loadProductTypeListSuccess, this.loadProductTypeListError);
        }
    }

    load = () => {
        if (this.isRefreshing || !api.d.user){
            return;
        }
        this.isRefreshing = true;

        this.pageIndex = 0;

        var params = {
            pageIndex:this.pageIndex,
            pageLimit:this.pageLimit,
            statuses:JSON.stringify([1, 2, 4]),
            storeCode:this.storeCode,
            sourceTypes:JSON.stringify(['agent']),
        };
        if (this.state.categoryCode !== null) {
            params.categoryCode = this.state.categoryCode;
        }
        api.productStorePage(params, this.loadSuccess, this.loadError);
        this.hideAllShowMore();
    }

    loadMore = () => {
        if(!this.more || this.isLoadMore || !api.d.user){
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;

        var params = {
            pageIndex:this.pageIndex,
            pageLimit:this.pageLimit,
            statuses:JSON.stringify([1, 2, 4]),
            storeCode:this.storeCode,
            sourceTypes:JSON.stringify(['agent']),
        };
        if (this.state.categoryCode !== null) {
            params.categoryCode = this.state.categoryCode;
        }
        api.productStorePage(params, this.loadSuccess, this.loadError);
    }

    loadSuccess =(status, resultCode, message, data)=> {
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
            this.setState({list:list, status:'content'});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
        }
    }

    loadError =(status, resultCode, message, data)=> {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
        Toast.show('获取列表失败'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    showMore = (index) => {
        if (this.refShowMore && this.refShowMore.state && this.refShowMore.state.bShowMore) {
            this.refShowMore.hideShowMore();
        }
        this.refShowMore = this.refMap[index];
    }

    showNewProductPopup = () =>{
        if (!this.state.showPopup) {
            //操作埋点
            //AnalyticsUtil.eventCount('productSMgr_send');
        }else {
            this.setState({bShowTypeCodeSelect:false});
        }

        this.setState({showPopup:!this.state.showPopup});
    }

    hideAllShowMore = () => {
        if (this.refShowMore && this.refShowMore.state && this.refShowMore.state.bShowMore) {
            this.refShowMore.hideShowMore();
        }
        // for(var key in this.refMap) {
        //     if (this.refMap[key] && this.refMap[key].state && this.refMap[key].state.bShowMore) {
        //         this.refMap[key].hideShowMore();
        //     }
        // }
    }

    productAgentToSelfOnPress = (product) => {
        if (product) {
            this.tip.show("提示",
                "结束货源，代理货源的商品将会受到影响，请谨慎操作。",
                "取消",
                "确定",
                () => {
                    this.updateProductAgentToSelf(product.code);
                },
                ()=>{
                    this.tip.close();
                });
        }
    }

    updateProductAgentToSelf = (productCode) => {
        this.setState({status:'loading'});
        api.updateProductAgentToSelf(productCode,
            (status, resultCode , message, data)=>{
                this.setState({status:'content'});
                Toast.show('成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                this.load();
            },
            (status, resultCode , message, data)=>{
                Toast.show('失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                this.setState({status:'content'});
            },
        );
    }

    productSetStatusOnPress = (productCode, productStatus) => {
        if (productStatus == 1) {
            this.setProductStatus(productCode, productStatus);
        }else if(this.tip && productStatus == 2){
            this.tip.show("下架货源提示",
                "下架货源，代理货源的商品将会受到影响，请谨慎操作。",
                "取消",
                "确定",
                () => {
                    this.setProductStatus(productCode, productStatus);
                },
                ()=>{
                    this.tip.close();
                });
        }
    }

    setProductStatus = (productCode, productStatus) => {
        this.setState({status:'loading'});
        var params = {
            productCode:productCode,
            status:productStatus,
        };
        api.setProductStatus(params,
            (status, resultCode , message, data)=>{
                this.setProductStatusSuccess(status, resultCode , message, data, productStatus);
            },
            (status, resultCode , message, data)=>{
                this.setProductStatusError(status, resultCode , message, data, productStatus);
            },
        );
    }

    setProductStatusSuccess = (status, resultCode , message, data, productStatus) => {
        if(productStatus == 2){
            Toast.show('下架成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else {
            Toast.show('上架成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
        this.setState({status:'content'});
        this.load();
    };

    setProductStatusError = (status, resultCode , message, data, productStatus) => {
        if (productStatus == 2) {
            Toast.show('下架失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        } else {
            Toast.show('上架失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
        this.setState({status:'content'});
    }

    delProductOnPress = (productCode) => {
        if(this.tip){
            this.tip.show("删除货源提示",
                "代理货源的商品将会受到影响，请谨慎操作。",
                "取消",
                "确定",
                () => {
                    this.delProduct(productCode);
                },
                ()=>{
                    this.tip.close();
                });
        }
    }

    delProduct = (productCode) => {
        this.setState({status:'loading'});
        api.productCancel(productCode, this.delProductSuccess, this.delProductError);
    }

    delProductSuccess = (status, resultCode, message, data) => {
        Toast.show('删除货源成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
        this.load();
    }

    delProductError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show('删除货源失败 '+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    changeProductType =(code)=>{
        this.setState({categoryCode:code}, ()=>{
            var index = 0;
            if (code === 0) {
                if (this.categoryScrollView) {
                    this.categoryScrollView.scrollToEnd();
                }
            }else {
                for (var i = 0; i < this.state.typeList.length; i++) {
                    if (code == this.state.typeList[i].code) {
                        index = i + 1;
                        break;
                    }
                }
                if (this.categoryScrollView) {
                    var params = {};
                    params.animated = true;
                    params.index = index;
                    params.viewPosition = 0;
                    this.categoryScrollView.scrollToIndex(params);
                }
            }
            this.load();
        });
    }

    openAllTypes = () => {
        if (api.d.user) {
            var params = {};
            params.storeCode = api.d.user.merchantCode;
            params.countProduct = 0;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1, 2, 4]);
            params.typeCodes = JSON.stringify(['logistics','service','deposit','virtual']);
            params.agency = 1;
            this.openView('MerchantCardCategorySelectPage', {merchantCode:api.d.user.merchantCode, onPressItemFunc:this.changeProductType, productTypeParams:params})
        }
    }

    //上拉刷新
    _onRefresh(){
        if(this.state.isLoadMore){
            return;
        }
        this.load();
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        this.hideAllShowMore();
        if(this.isLoadMore || !this.more || this.isRefreshing){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    _keyExtractor=(item, index)=>{
        if(item.id && item.modifiedTime){
            return "id"+item.id+"time"+item.modifiedTime;
        }else{
            return "index"+index;
        }
    }

    productEditOnPress = (data) => {
        if(this.tip){
            this.tip.show("修改货源提示",
                "修改出厂价，代理货源的商品将会受到影响，请谨慎操作。",
                "取消修改",
                "确定",
                () => {
                    this.productEdit(data);
                },
                ()=>{
                    this.tip.close();
                });
        }
    }

    productEdit = (data) => {
        if (data) {
            if (util.getTypeCodeType(data.typeCode) == 'EntityProduct') {
                this.openView('ProductEdit', {productData:data, sourceType:'agent'});
            }else if (util.getTypeCodeType(data.typeCode) == 'VirtualProduct') {
                this.openView('ProductEditVirtual', {productData:data, sourceType:'agent'});
            }
        }
    }

    flatListCategoryItem = (data) =>{
        var item = data.item;

        let bSelect = this.state.categoryCode === item.code;
        return (
            <TouchableOpacity style={[styles.centerView, {height:Display.w1(28), maxWidth: Display.w1(150), minWidth: Display.w1(72), marginRight:Display.w1(12), paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:14,
                backgroundColor:bSelect ? global_mainColor.mainColor : "#ffffff",
            }]} onPress={press.onPress(this.changeProductType, item.code)}>
                <TextView style={{fontSize:12, color: bSelect ? "#ffffff" : "#202020"}} numberOfLines={1}>{item.name}</TextView>
            </TouchableOpacity>
        );
    }

    renderProductTypeScrollView = () => {
        var arr = [];
        arr.push({name:'全部商品', code:null});

        for (var i = 0; i < this.state.typeList.length; i++) {
            let item = this.state.typeList[i];
            arr.push(item)
        }

        arr.push({name:'未分类', code:0});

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

    flatListItem=(data)=>{
        if (data) {
            var item = data.item;
            let index = data.index;
            return (
                <View style={{marginTop:index > 0 ? Display.w1(12) : 0}}>
                    <ChannelSalesSourceItem permissionCode={this.permissionCode} data={item} onPressDel={this.delProductOnPress} onPressStatus={this.productSetStatusOnPress} onPressEdit={this.productEditOnPress}
                                            onPressAgentToSelf={this.productAgentToSelfOnPress}
                                            ref={(ref)=>{this.refMap[index]=ref;}}
                                            onPressShowMore={()=>{
                                                this.showMore(index);
                                            }}
                    />
                </View>
            );
        }
    }

    renderHeadrView = () => {
        var headMessageCount1 = 0;
        if (api.d.msgCenter_unread_agentProductCount) {
            headMessageCount1 = api.d.msgCenter_unread_agentProductCount;
        }
        var headMessageCount2 = 0;
        if (api.d.msgCenter_unread_agentCount) {
            headMessageCount2 = api.d.msgCenter_unread_agentCount;
        }

        var headContent = '';
        if (headMessageCount1 > 0 && headMessageCount2 > 0) {
            headContent = '您有' + headMessageCount1 + '条货源' + headMessageCount2 + '个商家申请代理';
        }

        return (
            <View>
                <HeadRefreshItem count={headMessageCount1} content={headContent}></HeadRefreshItem>
                {
                    api.d.user && this.state.typeList.length > 0 ?
                        <View style={{marginLeft:Display.w1(16), marginRight:Display.w1(16), marginTop:Display.w1(13), marginBottom:Display.w1(12)}}>
                            {this.renderProductTypeScrollView()}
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
                        :<View style={{height:Display.w1(12)}}/>
                }
            </View>

        )
    }

    renderContentView = () => {
        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : <View style={{height:Display.w1(20)}}/>;

        return (
            <View style={{flex:1, backgroundColor:'#f4f4f4'}}>
                <TitleBar leftView={this.getBackView()} titleView={'货源管理'}/>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    ListHeaderComponent={this.renderHeadrView}
                    ListEmptyComponent={
                        <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
                    }
                    ListFooterComponent ={more}
                    onScroll={this._onScroll.bind(this)}
                />
                <TouchableOpacity onPress={press.onPress(this.showNewProductPopup)} style={[styles.centerView, {backgroundColor: global_mainColor.mainColor , height:Display.w1(48)}]}>
                    <TextView style={{color:'#ffffff', fontSize:16}}>发布货源</TextView>
                </TouchableOpacity>
                {/*企业过期提示*/}
                <MerchantPastDuePopupTips merchantData={this.state.merchantData}/>
                {
                    this.state.showPopup ?
                        <PopupWindow visible={this.state.showPopup} mOpacity={1}
                                     backgroundColor="#40404030" onClose={this.showNewProductPopup}>
                            {
                                this.state.bShowTypeCodeSelect ?
                                    <View style={[styles.absolute, styles.line, {width:constant.WINDOW.width, height:Display.w1(150), bottom:0, backgroundColor:"#f4f4f4", borderTopLeftRadius:3, borderTopRightRadius:3}]}>
                                        <View style={[styles.flex, styles.centerView]}>
                                            <TouchableOpacity style={[styles.centerView]} onPress={press.onPress( ()=>{
                                                this.btnNewProductEntity();
                                                this.showNewProductPopup();
                                            } )}>
                                                <Image style={{width:Display.w1(44), height:Display.w1(44)}} source={require('../img/merchant/group/productNewE.png')}/>
                                                <TextView style={{fontSize:12, color:'#323232', marginTop:Display.w1(10)}}>实体货源</TextView>
                                            </TouchableOpacity>
                                        </View>
                                        <View style={[styles.flex, styles.centerView]}>
                                            <TouchableOpacity style={[styles.centerView]} onPress={press.onPress( ()=>{
                                                this.btnNewProductVirtual();
                                                this.showNewProductPopup();
                                            } )}>
                                                <Image style={{width:Display.w1(44),height:Display.w1(44)}} source={require('../img/merchant/group/productNewV.png')}/>
                                                <TextView style={{fontSize:12, color:'#323232', marginTop:Display.w1(10)}}>虚拟货源</TextView>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                    :
                                    <View style={[styles.absolute, styles.line, {width:constant.WINDOW.width, height:Display.w1(150), bottom:0, backgroundColor:"#f4f4f4", borderTopLeftRadius:3, borderTopRightRadius:3}]}>
                                        <TouchableOpacity style={[styles.flex, styles.centerView]} onPress={press.onPress(this.btnNewDragon)}>
                                            <Image style={{width:Display.w1(30), height:Display.w1(30)}} source={require("../img/merchant/group/SourceGoodsNew.png")}/>
                                            <TextView style={{fontSize:12, marginTop:Display.w1(10), color:"#323232"}}>新增货源</TextView>
                                        </TouchableOpacity>
                                        {
                                            !this.permissionCode ?
                                                <TouchableOpacity style={[styles.flex, styles.centerView]} onPress={press.onPress( ()=> { this.openView('ProductSourceUpdateAgentList'); this.showNewProductPopup()} )}>
                                                    <Image style={{width:Display.w1(30), height:Display.w1(30)}} source={require("../img/merchant/group/SourceGoodsList.png")}/>
                                                    <TextView style={{fontSize:12, marginTop:Display.w1(10), color:"#323232"}}>从仓储选择</TextView>
                                                </TouchableOpacity>:null
                                        }
                                    </View>
                            }

                        </PopupWindow>
                        :null
                }
                {/*货源修改提示*/}
                <PopupTips ref={(ref)=>{this.tip=ref;}}/>
            </View>
        );
    }

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView view={this.renderView} />
        );
    }
}
export default MerchantsChannelSourceManagement;
