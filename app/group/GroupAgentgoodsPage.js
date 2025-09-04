import React from 'react';
import {View, DeviceEventEmitter, RefreshControl, ScrollView, Dimensions, Image, ImageBackground, TouchableOpacity, FlatList} from "react-native";

import Toast from "react-native-root-toast";
import LinearGradient from 'react-native-linear-gradient';

import Display from "../core/Display";
import util from "../core/util";
import NavView from "../core/NavView";
import styles from "../core/styles";
import api from "../core/api";
import press from "../core/press";

import ButtonText from "../component/ButtonText";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";

import AgentgoodsPageItem from "../pages/goodsManage/agent/AgentgoodsPageItem";
import MerchantPastDuePopupTips from "../merchantCheckin/MerchantPastDuePopupTips";
import HeadRefreshItem from "../noticemessege/HeadRefreshItem";
//import AnalyticsUtil from "../AnalyticsUtil";
import NomalEmpty from "../empty/NomalEmpty";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//代理商品
class GroupAgentgoodsPage extends NavView {

    constructor(props) {
        super(props);
        //权限判断
        this.permissionCode = null;
        var params = this.props.navigation.state.params;
        if (params && params.permissionCode){
            this.permissionCode = params.permissionCode;
        }
        this.permissionData = null;
        var params = this.props.navigation.state.params;
        if (params && params.permissionData){
            this.permissionData = params.permissionData;
        }
        this.storeCode = null;
        if(api.d.user && api.d.user.merchantCode){
            this.storeCode = api.d.user.merchantCode;
        }
        this.showTitle = null;
        if (params && params.showTitle){
            this.showTitle = params.showTitle;
        }
        if(this.permissionCode){
            this.storeCode = this.permissionCode;
        }

        this.state = {
            status:"content",
            list:[],
            merchantData:null,
            pastDueChannel:false,//品牌厂家是否过期
            typeList:[],    //分类list
            categoryCode:null,      //活动分组选择
        };
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;

        //控制只有一个更多按钮弹框
        this.refMap = {};
        this.refShowMore = null;
    }

    componentDidMount() {
        //收到监听
        this.pastDuePayListener = DeviceEventEmitter.addListener('pastDuePay',this.loadMerchantInfo);
        this.ActivityEditListener = DeviceEventEmitter.addListener('ActivityEditSuccess',this.reload);
        this.ActivityNewListener = DeviceEventEmitter.addListener('ActivityNewSuccess',this.reload);
        //是否点击该tab监听
        this.listenerTabBarOnPress = DeviceEventEmitter.addListener('GroupAgentgoodsPageTabBarOnPress', ()=>{
            if (api.d.msgCenter_unread_agentSellPriceChangeCount && this.headRefreshRef) {
                this.headRefreshRef.setRefrshCount(api.d.msgCenter_unread_agentSellPriceChangeCount);
            }
        });

        //this.setState({status:'loading'});
        this.loadEventTypeList();
        this.load();
        this.loadMerchantInfo();
    }

    componentWillUnmount(){
        // 移除监听
        this.pastDuePayListener.remove();
        this.ActivityEditListener.remove();
        this.ActivityNewListener.remove();
        this.listenerTabBarOnPress.remove();
    }

    loadMerchantInfo = () => {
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
            this.setState({pastDueChannel:bShowChannel, merchantData:data});
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
        if (this.errorCount < 3) {
            this.errorCount++;
            this.loadMerchantInfo();
        }else {
            Toast.show('获取企业信息失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    reload = () => {
        this.loadEventTypeList();
        this.load();
    }

    //分类列表
    loadEventTypeList = () => {
        if (this.storeCode) {
            var params = {};
            params.storeCode = this.storeCode;
            params.countEvent = 0;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1, 2, 4]);
            params.sourceType = 'agent';
            api.eventType_eventTypeListget(params, this.loadEventTypeListSuccess, this.loadEventTypeListError);
        }
    }

    loadEventTypeListSuccess = (status, resultCode, message, data) => {
        if (data && data.typeList) {
            var categoryCode = null;
            if (data.typeList.length > 0) {
                if (this.state.categoryCode !== null) {
                    for (var i = 0; i < data.typeList.length; i++) {
                        if (this.state.categoryCode == data.typeList[i].code) {
                            categoryCode = data.typeList[i].code;
                            break;
                        }
                    }
                }
            }
            this.setState({typeList:data.typeList, categoryCode:categoryCode});
        }
    }

    loadEventTypeListError = (status, resultCode, message, data) => {
    }

    load = () => {
        if (this.isRefreshing){
            return;
        }
        this.hideAllShowMore();

        this.pageIndex = 0;
        this.isRefreshing = true;

        var statuses = [1, 2, 4];
        var params = {};
        params.pageIndex = this.pageIndex;
        params.pageLimit = this.pageLimit;
        params.statuses = JSON.stringify(statuses);
        if(this.permissionData){
            params.userId = this.permissionData.userId;
        }else{
            params.userId = api.d.user.id;
        }
        //params.storeCode = this.storeCode;//权限共用
        params.sortType = 'store';
        params.sourceType = 'agent';
        params.productStoreCodeExc = this.storeCode;//不显示自己的代理产品
        if (this.state.categoryCode !== null) {
            params.categoryCode = this.state.categoryCode;
        }
        this.setState({status:'content'});
        api.eventStorePage(params, this.loadSuccess, this.loadError);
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

        var statuses = [1, 2, 4];
        var params = {};
        params.pageIndex = this.pageIndex;
        params.pageLimit = this.pageLimit;
        params.statuses = JSON.stringify(statuses);
        if(this.permissionData){
            params.userId = this.permissionData.userId;
        }else{
            params.userId = api.d.user.id;
        }
        //params.storeCode = this.storeCode;//权限共用
        params.sortType = 'store';
        params.sourceType = 'agent';
        params.productStoreCodeExc = this.storeCode;//不显示自己的代理产品
        if (this.state.categoryCode !== null) {
            params.categoryCode = this.state.categoryCode;
        }
        this.setState({status:'content'});
        api.eventStorePage(params, this.loadSuccess, this.loadError);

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
    }

    btnNew = () => {
        //操作埋点
        //AnalyticsUtil.eventCount('agent_plaza');

        if (!this.state.merchantData) {
            Toast.show('企业数据获取中', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.merchantData && this.state.merchantData.status == 3) {
            Toast.show('您的企业入驻时间已到期，暂时不能使用该功能', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else{
            this.openView('GroupCommanderSourcePlaza',{permissionCode:this.permissionCode});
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

    showMore = (index) => {
        if (this.refShowMore && this.refShowMore.state && this.refShowMore.state.bShowMore) {
            this.refShowMore.hideShowMore();
        }
        this.refShowMore = this.refMap[index];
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

    changeEventType =(code)=>{
        this.setState({categoryCode:code}, ()=>{
            try {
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
            } catch (e) {}
        });
    }

    openAllTypes = () => {
        if (this.storeCode) {
            var params = {};
            params.storeCode = this.storeCode;
            params.countEvent = 0;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1, 2, 4]);
            params.sourceType = 'agent';
            this.openView('MerchantCardCategorySelectPage', {merchantCode:this.storeCode, onPressItemFunc:this.changeEventType, eventTypeParams:params})
        }
    }

    flatListItem=(data)=>{
        var item = data.item;
        var index = data.index;
        var bHead = false;
        var bFoot = false;
        if (this.state.list[index - 1]) {
            if (this.state.list[index - 1].product.storeCode == item.product.storeCode) {
                bHead = true;
            }
        }
        if (this.state.list[index + 1]) {
            if (this.state.list[index + 1].product.storeCode == item.product.storeCode) {
                bFoot = true;
            }
        }
        return(
            <View key={index} style={{marginTop:!bHead && index > 0 ? Display.w1(12) : 0}}>
                <AgentgoodsPageItem merchantData={this.permissionData} data={item} bHaveHead={bHead} bHaveFoot={bFoot} onPress={this.load}
                                    ref={(ref)=>{this.refMap[index]=ref;}}
                                    onPressShowMore={()=>{
                                        this.showMore(index);
                                    }}
                />
            </View>
        )
    }

    _keyExtractor=(item, index)=>{
        if(item && item.id && item.modifiedTime){
            return "id"+item.id+"time"+item.modifiedTime;
        }else{
            return "index"+index;
        }
    }

    flatListCategoryItem = (data) =>{
        var item = data.item;

        let bSelect = this.state.categoryCode === item.code;
        return (
            <TouchableOpacity style={[styles.centerView, {height:Display.w1(28), maxWidth: Display.w1(150), minWidth: Display.w1(72), marginRight:Display.w1(12), paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:14,
                backgroundColor:bSelect ? global_mainColor.mainColor : "#ffffff",
            }]} onPress={press.onPress(this.changeEventType, item.code)}>
                <TextView style={{fontSize:12, color: bSelect ? "#ffffff" : "#202020"}} numberOfLines={1}>{item.name}</TextView>
            </TouchableOpacity>
        );
    }

    renderEventTypeScrollView = () => {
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

    renderHeadrView = () => {
        var headMessageCount = 0;
        if (api.d.msgCenter_unread_agentSellPriceChangeCount) {
            headMessageCount = api.d.msgCenter_unread_agentSellPriceChangeCount;
        }

        return (
            <View>
                <HeadRefreshItem ref={(ref)=>{this.headRefreshRef = ref;}} count={headMessageCount}></HeadRefreshItem>
                {
                    this.state.typeList.length > 0 ?
                        <View style={{marginLeft:Display.w1(16), marginRight:Display.w1(16), marginTop:Display.w1(13), marginBottom:Display.w1(12)}}>
                            {/*<ScrollView horizontal={true} showsHorizontalScrollIndicator={false} style={{marginRight:Display.w1(36)}}>*/}
                                {/*{this.renderEventTypeScrollView()}*/}
                                {/*<View style={{width:Display.w1(10)}}/>*/}
                            {/*</ScrollView>*/}
                            {this.renderEventTypeScrollView()}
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
        let more = this.more && this.state.list.length > 0 ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : <View style={{height:Display.w1(88)}}/>;

        return (
            <View style={{flex:1, backgroundColor:'#f6f7f8'}}>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent={more}
                    ListHeaderComponent ={this.renderHeadrView}
                    ListEmptyComponent={
                        this.state.status == 'content' ?
                            <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
                            :
                            null
                    }
                    scrollEventThrottle={50}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                />
                {/*/!*企业过期提示*!/*/}
                {/*<MerchantPastDuePopupTips merchantData={this.state.merchantData}/>*/}
                <View style={[styles.absolute, {bottom:0}]}>
                    <ImageBackground style={[styles.middle, styles.right, {height:Display.w1(88), width:screenW}]} source={require('../img/merchant/group/LinearGradient.png')}
                    >
                        <TouchableOpacity style={[styles.centerView, {backgroundColor:global_mainColor.mainColor, borderRadius:Display.w1(44), marginBottom:Display.w1(12), width:Display.w1(343), height:Display.w1(44)}]} activeOpacity={1}
                                          onPress={press.onPress(this.btnNew)}
                        >
                            <TextView style={{color:'#ffffff', fontSize:16}}>前往企业货源广场</TextView>
                        </TouchableOpacity>
                    </ImageBackground>
                </View>
            </View>
        )
    }

    render() {

        return (
            <View style={[styles.container]}>
                {
                    this.showTitle ?
                        <TitleBar leftView={this.getBackView()} titleView={"代理商品"}/>:null
                }
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/orderEmpty.png")} emptyBtnText={"刷新"} onEmptyPress={this.reLoad}  renderContentView={this.renderContentView} />
            </View>
        );
    }
}
export default GroupAgentgoodsPage;
