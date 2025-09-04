import React, {Component} from 'react';

import NavView from "../core/NavView";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import {View, DeviceEventEmitter, RefreshControl, Image, TouchableOpacity, FlatList} from "react-native";
import styles from "../core/styles";
import press from "../core/press";
import Divider from "../component/Divider";
import api from "../core/api";
import Toast from "react-native-root-toast";
import Display from "../core/Display";
import util from "../core/util";
import PopupWindow from "../component/PopupWindow";
import FooterView from "../component/FooterView";
import ImageCache from "../component/ImageCache";
import constant from "../core/constant";
import ProductSourceList from "./ProductSourceList";
import ActivityTypeSelect from "../pages/goodsManage/ActivityTypeSelect";
import TitleBar from "../component/TitleBar";
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive";
import HeadRefreshItem from "../noticemessege/HeadRefreshItem";
//import AnalyticsUtil from "../AnalyticsUtil";
import NomalEmpty from "../empty/NomalEmpty";

class GroupGoodsAlreadyEndPage extends NavView {

    constructor(props) {
        super(props);
        //权限判断
        this.permissionCode = null;
        var params = this.props.navigation.state.params;
        if (params && params.permissionCode){
            this.permissionCode = params.permissionCode;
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
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;

        this.state = {
            status:"content",
            list:[],
            showPopup:false,
        };
    }

    componentDidMount() {
        //this.setState({status:'loading'});
        this.load();
        this.loadMerchantInfo();
        this.pastDuePayListener = DeviceEventEmitter.addListener('pastDuePay',this.loadMerchantInfo);
        this.ActivityEditListener = DeviceEventEmitter.addListener('ActivityEditSuccess',this.reload);
        //是否点击该tab监听
        this.listenerTabBarOnPress = DeviceEventEmitter.addListener('GroupGoodsAlreadyEndPageTabBarOnPress', ()=>{
            if (api.d.msgCenter_unread_sellEndCount && this.headRefreshRef) {
                this.headRefreshRef.setRefrshCount(api.d.msgCenter_unread_sellEndCount);
            }
        });
    }

    componentWillUnmount(){
        this.pastDuePayListener.remove();
        this.ActivityEditListener.remove();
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
            var bShow = false;
            if (data.status == 3) {
                bShow = true;
            }
            this.setState({pastDue:bShow, merchantData:data});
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
        this.setState({list:[]});
        this.load();
    }

    load = () => {
        if (api.d.user) {
            if (this.isRefreshing){
                return;
            }
            this.isRefreshing = true;
            this.pageIndex = 0;
            var statuses = [3];
            var params = {};
            params.pageIndex = this.pageIndex;
            params.pageLimit = this.pageLimit;
            params.statuses = JSON.stringify(statuses);
            //params.userId = api.d.user.id;
            params.storeCode = this.storeCode;//权限共用
            api.eventStorePage(params, this.infoSuccess, this.infoError);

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
        var statuses = [3];
        var params = {};
        params.pageIndex = this.pageIndex;
        params.pageLimit = this.pageLimit;
        params.statuses = JSON.stringify(statuses);
        //params.userId = api.d.user.id;
        params.storeCode = this.storeCode;//权限共用
        api.eventStorePage(params, this.infoSuccess, this.infoError);
    };

    infoSuccess = (status, resultCode , message, data) => {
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
    };

    infoError = (status, resultCode , message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    };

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

    showNewSellPopup = () =>{
        this.setState({showPopup:!this.state.showPopup});
    }

    activityTypeSelect = (type, productType) =>{
        if (productType == 'EntityProduct') {
            this.openView('ActivityAndProductNew', {activityType:type, merchantData:this.state.merchantData})
        }else if (productType == 'VirtualProduct') {
            this.openView('ActivityAndProductNewVirtual', {activityType:type, merchantData:this.state.merchantData})
        }
    }

    btnNewProductSell = () => {
        this.openView('ActivityTypeAndProductTypeSelect', {onPress:this.activityTypeSelect,merchantData:this.state.merchantData});
        this.showNewSellPopup();
    }

    btnNewSell = () => {
        if (this.state.pastDue) {
            this.setState({closePastDueTips:false});
            Toast.show('您的企业入驻时间已到期，暂时不能使用该功能', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else{
            this.showNewSellPopup();
            // this.openView('MerchantActivityNew', {merchantData:this.state.merchantData});
        }
    }

    flatListItem=(data)=>{
        var item = data.item;
        return(
            <View key={data.index}>
                <GoodsEndItem merchantData={this.state.merchantData} data={item} onPress={this.load}/>
            </View>
        )
    }

    footView=()=>{
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    _keyExtractor=(item, index)=>{
        if(item.id && item.modifiedTime){
            return "id"+item.id+"time"+item.modifiedTime;
        }else{
            return "index"+index;
        }
    }

    renderContentView = () => {
        var headMessageCount = 0;
        if (api.d.msgCenter_unread_sellEndCount) {
            headMessageCount = api.d.msgCenter_unread_sellEndCount;
        }
        return (
            <View style={[styles.container, {backgroundColor:'#f6f7f8'}]}>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListHeaderComponent ={<HeadRefreshItem ref={(ref)=>{this.headRefreshRef = ref;}} count={headMessageCount}></HeadRefreshItem>}
                    ListFooterComponent ={this.footView}
                    ListEmptyComponent={
                        this.state.status == 'content' ?
                            <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
                            :
                            null
                    }
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                />
                {/*<View style={[styles.right]}>*/}
                    {/*<TouchableOpacity style={[styles.centerView, {backgroundColor:global_mainColor.mainColor, height:Display.w1(48)}]} activeOpacity={1}*/}
                                      {/*onPress={press.onPress(this.btnNewSell)}*/}
                    {/*>*/}
                        {/*<TextView style={{color:'#ffffff', fontSize:16}}>发布自卖商品</TextView>*/}
                    {/*</TouchableOpacity>*/}
                {/*</View>*/}
                {
                    this.state.showPopup ?
                        <PopupWindow visible={this.state.showPopup} mOpacity={1}
                                     backgroundColor="#40404030" onClose={this.showNewSellPopup}>
                            <View style={[styles.absolute, styles.line, {width:constant.WINDOW.width, height:Display.w1(150), bottom:0, backgroundColor:"#f4f4f4", borderTopLeftRadius:3, borderTopRightRadius:3}]}>
                                <TouchableOpacity style={[styles.flex, styles.centerView]} onPress={press.onPress(this.btnNewProductSell)}>
                                    <Image style={{width:Display.w1(30), height:Display.w1(30)}} source={require("../img/merchant/group/SourceGoodsNew.png")}/>
                                    <TextView style={{fontSize:12, marginTop:Display.w1(10), color:"#323232"}}>新增仓储并发布</TextView>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.flex, styles.centerView]} onPress={press.onPress( ()=> { this.openView('ProductSourceList'); this.showNewSellPopup()} )}>
                                    <Image style={{width:Display.w1(30), height:Display.w1(30)}} source={require("../img/merchant/group/SourceGoodsList.png")}/>
                                    <TextView style={{fontSize:12, marginTop:Display.w1(10), color:"#323232"}}>从仓储选择</TextView>
                                </TouchableOpacity>
                            </View>
                        </PopupWindow>
                        :null
                }
            </View>
        )
    }

    render() {
        return (
            <View style={[styles.container]}>
                {
                    this.showTitle ?
                        <TitleBar leftView={this.getBackView()} titleView={"已结束"}/>:null
                }
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        );
    }
}
export default GroupGoodsAlreadyEndPage;

class GoodsEndItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            bShowMore:false,
            data:this.props.data ? this.props.data : null,
            isReaded:this.props.data ? this.props.data.isTimeoutReaded : 0,
        };

        this.sourceTypeName = "";
        if (this.props.data.product.sourceType == 'agent') {
            this.sourceTypeName = "货源";
        }else if (this.props.data.product.sourceType == 'self_sell') {
            this.sourceTypeName = "仓储";
        }
    }

    static defaultProps = {
        data:null,
        onPressShowMore:null,
        merchantData:null,
    };

    props : {
        data:any,
        onPressShowMore:PropTypes.func,
        merchantData:any,
    };

    componentDidMount() {
    }

    openDetail = () => {
        if (this.state.data) {
            //设置已读
            this.setState({isReaded:1});
            api.eventUpdateTimeOutReaded(this.state.data.code,
                (status, resultCode , message, data)=>{
                    MessagePushServiceReceive.messageReq();
                },
                (status, resultCode , message, data)=>{
                }
            );

            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantProduct', options:{data:this.state.data}});
        }
        this.hideShowMore();
    }

    hideShowMore = () => {
        this.setState({bShowMore:false});
    }

    btnShowMore = () => {
        if (!this.state.bShowMore && this.props.onPressShowMore) {
            this.props.onPressShowMore();
        }
        this.setState({bShowMore:!this.state.bShowMore});
    }

    btnEdit = () => {
        // if(this.state.data.status == 1){
        //     Toast.show('需要下架商品才能进行编辑', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     return;
        // }
        if (this.state.data.product.status == 2) {
            Toast.show('该商品的'+this.sourceTypeName+'已下架', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        } else if (this.state.data.product.status == 3) {
            Toast.show('该商品的'+this.sourceTypeName+'已过期', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        } else{
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'ActivityEdit', options:{data:this.state.data}});
        }
        this.hideShowMore();
    }

    btnStatus = () => {
        if (this.state.data) {
            var status = this.state.data.status == 1 ? 2 : 1;
            api.eventUpdateStatus(this.state.data.code, status, this.eventCodeStatusSuccess, this.eventCodeStatusError);
            this.btnShowMore();
        }
    };

    btnCopyProductNew = () => {
        if (this.state.data) {
            //操作埋点
            //AnalyticsUtil.eventCount('agent_finish_copy');

            if (this.state.data.product.status == 2) {
                Toast.show('该商品的'+this.sourceTypeName+'已下架', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            } else if (this.state.data.product.status == 3) {
                Toast.show('该商品的'+this.sourceTypeName+'已过期', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }else {
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: 'ActivityTypeSelect',
                    options: {onPress: this.activityTypeSelectOnPress}
                });
                this.btnShowMore();
            }
        }
    };

    activityTypeSelectOnPress = (type) => {
        if (this.state.data) {
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'ProductActivityNew', options:{merchantData:this.props.merchantData,activityType:type, productData:this.props.data.product}});
        }
    }

    eventCodeStatusSuccess = (status, resultCode , message, data) => {
        if(this.state.data.status == 1){
            Toast.show('下架成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            var data = this.state.data;
            data.status = 2;
            this.setState({data:data});
        }else {
            var data = this.state.data;
            data.status = 1;
            this.setState({data:data});
            Toast.show('上架成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    };
    eventCodeStatusError = (status, resultCode , message, data) => {
        if (this.state.data.status == 1) {
            Toast.show('下架失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        } else {
            Toast.show('上架失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    btnDel = (data) => {
        //操作埋点
        //AnalyticsUtil.eventCount('agent_finish_del');

        util.AlertDialog('提示','是否删除此商品', ()=>{this.deldete(data)});
    }

    deldete = (data) => {
        if (data.typeCode == 'original') {
            api.originalEventCancel(data.eventCode, this.eventCancelSuccess, this.eventCancelError);
        }else if (data.typeCode == 'inreward') {
            api.inrewardEventCancel(data.eventCode, this.eventCancelSuccess, this.eventCancelError);
        }else if (data.typeCode == 'universalRebate') {
            api.rebateEventCancel(data.eventCode, this.eventCancelSuccess, this.eventCancelError);
        }else if (data.typeCode == 'reward') {
            //删除旧版活动
            api.rewardEventCancel(data.eventCode, this.eventCancelSuccess, this.eventCancelError);
        }else if (data.typeCode == 'discount') {
            //删除旧版活动
            api.discountEventCancel(data.eventCode, this.eventCancelSuccess, this.eventCancelError);
        }
        this.btnShowMore();
    }

    eventCancelSuccess = (status, resultCode , message, data) => {
        if (this.props.onPress){
            this.props.onPress();
        }
        Toast.show('删除成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    eventCancelError = (status, resultCode , message, data) => {
        Toast.show('删除失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    getProductTypeView = (data) => {
        if (!data || !data.product) {
            return null;
        }

        //货源类型view
        var productTypeView = null;
        var logisticsView = <View style={[styles.editLine, { borderColor: "#ff6f00", borderWidth:1, borderRadius: 4}]}>
            <View style={[styles.centerView, {backgroundColor: "#ff6f00", paddingHorizontal:2}]}>
                <TextView style={{fontSize:10, color: "#ffffff"}}>邮</TextView>
            </View>
            <TextView style={{fontSize:10, color: "#ff6f00", marginRight:4, marginLeft:2}}>物流商品</TextView>
        </View>;

        var serviceView = <View style={[styles.editLine, { borderColor: global_mainColor.mainColor, borderWidth:1, borderRadius: 4}]}>
            <View style={[styles.centerView, {backgroundColor: global_mainColor.mainColor, paddingHorizontal:2}]}>
                <TextView style={{fontSize:10, color: "#ffffff"}}>自</TextView>
            </View>
            <TextView style={{fontSize:10, color: global_mainColor.mainColor, marginRight:4, marginLeft:2}}>到店商品</TextView>
        </View>;

        if (data.product.typeCode == 'virtual') {
            productTypeView = <View style={[styles.editLine, { borderColor: "#FFB74D", borderWidth:1, borderRadius: 4}]}>
                <View style={[styles.centerView, {backgroundColor: "#FFB74D", paddingHorizontal:2}]}>
                    <TextView style={{fontSize:10, color: "#ffffff"}}>虚</TextView>
                </View>
                <TextView style={{fontSize:10, color: "#FFB74D", marginRight:4, marginLeft:2}}>虚拟商品</TextView>
            </View>;

        }else if (data.product.typeCode == 'deposit') {
            productTypeView = <View style={[styles.editLine, { borderColor: "#FFB74D", borderWidth:1, borderRadius: 4}]}>
                <View style={[styles.centerView, {backgroundColor: "#FFB74D", paddingHorizontal:2}]}>
                    <TextView style={{fontSize:10, color: "#ffffff"}}>订</TextView>
                </View>
                <TextView style={{fontSize:10, color: "#FFB74D", marginRight:4, marginLeft:2}}>定金商品</TextView>
            </View>;
        }else if (data.product.typeCode == 'logistics') {
            productTypeView = logisticsView;
            if (data.addressType && data.addressType == 'merchant') {
                productTypeView = serviceView;
            }
        }else if (data.product.typeCode == 'service') {
            productTypeView = serviceView;
        }

        return productTypeView;
    }

    render() {
        var data = this.state.data;
        if (!data) {
            return null;
        }

        var title = "";
        if(data.title){
            title = data.title;
        }

        var description = "";
        if(data.description){
            description = data.description;
        }

        var price = 0;
        if(data && data.price){
            price = util.fen2yuan(data.price);
        }

        var image = null;
        if(data.fileJson && data.fileJson.length > 0){
            var file = JSON.parse(data.fileJson);
            if (file.illustration && file.illustration[0]) {
                image = api.toSource(file.illustration[0]);
            }
        }

        var nowTime = new Date().getTime();
        var strEndTime = "";
        if(data.endTime){
            if (nowTime < data.endTime) {
                var days=Math.floor((data.endTime - nowTime)/(24*3600*1000));

                //计算出小时数
                var leave1=(data.endTime - nowTime)%(24*3600*1000);//计算天数后剩余的毫秒数
                var hours=Math.floor(leave1/(3600*1000));
                //计算相差分钟数
                var leave2=leave1%(3600*1000);        //计算小时数后剩余的毫秒数
                var minutes=Math.floor(leave2/(60*1000));
                //计算相差秒数
                var leave3=leave2%(60*1000);      //计算分钟数后剩余的毫秒数
                var seconds=Math.round(leave3/1000);
                var dayStr = days > 0 ? days+'天 ' : '';
                var hourStr = hours < 10 ? '0'+hours : hours;
                var minStr = minutes < 10 ? '0'+minutes : minutes;
                var secStr = seconds < 10 ? '0'+seconds : seconds;

                strEndTime = dayStr+hourStr+" : "+minStr+" : "+secStr+'后结束';
            }else {
                strEndTime = util.format(data.endTime, 'YYYY.MM.DD')+'结束';
            }
        }

        var strStatusOp = "";
        if (data.status == 1) {
            strStatusOp = "下架";
        }else {
            strStatusOp = "上架";
        }

        var strStatus = "";
        if (data.status == 1) {
            strStatus = "已上架";
        }else if (data.status == 2) {
            strStatus = "已下架";
        }else if (data.status == 3) {
            strStatus = "已过期";
        }
        var productState = data.product.status;
        if (productState == 1) {
            strStatus = "";
        }else if (productState == 2) {
            strStatus = this.sourceTypeName + "已下架";
        }else if (productState == 3) {
            strStatus = this.sourceTypeName + "已过期";
        }

        var minPrice = 0;
        var maxPrice = 0;
        //遍历sku 撸
        if (data.onshelf && data.onshelf.onshelfSkus) {
            for (var i = 0; i < data.onshelf.onshelfSkus.length; i++) {
                var item = data.onshelf.onshelfSkus[i];
                if (minPrice == 0) {
                    minPrice = item.price;
                }
                if (item.price < minPrice) {
                    minPrice = item.price;
                }
                if (item.price > maxPrice) {
                    maxPrice = item.price;
                }
            }
        }

        var stringPrice = util.fen2yuan(minPrice, true);
        if (minPrice !== maxPrice) {
            stringPrice += ' - ' + util.fen2yuan(maxPrice, true);
        }

        var productTypeView = this.getProductTypeView(data);

        return (
            <TouchableOpacity onPress={press.onPress(this.openDetail)} activeOpacity={0.9} style={[{width:Display.w1(343), backgroundColor:"#ffffff",
                marginHorizontal:Display.w1(16),marginTop:Display.w1(12), paddingHorizontal:Display.w1(12), paddingVertical:Display.w1(12), borderRadius:10
            }]}
                              onPress={press.onPress(this.openDetail)}
            >
                <View style={[styles.line, styles.middle]}>
                    <View>
                        {
                            image ?
                                <ImageCache width={Display.w1(90)} height={Display.w1(90)} borderRadius={4} source={image} />
                                :
                                <View style={{width:Display.w1(90),height:Display.w1(90),borderRadius:4,backgroundColor:"#eeeeee"}}/>
                        }
                        {
                            data.status == 2 || data.status == 3 || productState == 2 || productState == 3?
                                <View style={[styles.centerView, styles.absolute, {backgroundColor:'#00000040', width:Display.w1(90), borderRadius:4, height:Display.w1(90)}]}>
                                    <TextView style={{fontSize:16, color:'#fff'}}>{strStatus}</TextView>
                                </View>
                                :null
                        }
                    </View>
                    <View style={{marginLeft:Display.w1(12)}}>
                        <View style={[styles.line, styles.middle]}>
                            <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontTitle16, {width:Display.w1(215)}]}>{title}</TextView>
                            {
                                this.state.isReaded == 0 ?
                                    <View style={{width:6, height:6, borderRadius:3, backgroundColor:'#FF0000'}}/>
                                    :null
                            }
                        </View>
                        {
                            description && description.length > 0 ?
                                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{fontSize:12, color:'#a0a0a0', width:Display.w1(215), marginTop:Display.w1(4)}}>{description}</TextView>
                                :<View style={{flex:1}}/>
                        }
                        <View style={[styles.line, styles.bottom, {marginTop:Display.w1(8)}]}>
                            <TextView style={{fontSize:12, color:'#ff6f00'}}>¥</TextView>
                            <TextView style={{fontSize:16, color:'#ff6f00', marginLeft:2}}>{stringPrice}</TextView>
                        </View>
                        <View style={[styles.line,styles.middle, {marginTop:Display.w1(4)}]}>
                            <TextView style={{fontSize:12, color:'#a0a0a0'}}>{strEndTime}</TextView>
                            <View style={{flex:1}}></View>
                            {productTypeView}
                            <View style={[styles.centerView,{borderRadius: 4, borderWidth:1, borderColor:'#ff6f00', marginLeft:Display.w1(4), paddingHorizontal:Display.w1(4)}]}>
                                <TextView style={{fontSize:10, color:'#ff6f00'}}>{data.typeCodeName}</TextView>
                            </View>
                        </View>
                    </View>
                </View>
                <View style={{width:Display.w1(315), height:1, backgroundColor:"#eeeeee", marginTop:Display.w1(15)}}></View>
                <View style={[styles.line, styles.middle, styles.right, {marginTop:Display.w1(10)}]}>
                    {
                        data.typeCode == 'inreward' ?
                            <TextView style={{fontSize:12, color:'#a0a0a0'}}>{'购买人数：'+data.total}</TextView>
                            :
                            <TextView style={{fontSize:12, color:'#a0a0a0'}}>{'参与人数：'+data.attendNum}</TextView>
                    }
                    <View style={{flex:1}}/>
                    <TouchableOpacity style={[styles.centerView, {width:Display.w1(80), height:Display.w1(28), marginLeft:Display.w1(20), borderRadius:14, borderWidth:1, borderColor:global_mainColor.mainColor}]}
                                      onPress={press.onPress(this.btnCopyProductNew)}
                    >
                        <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>复制再发布</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.centerView, {width:Display.w1(80), height:Display.w1(28), marginLeft:Display.w1(20), borderRadius:14, borderWidth:1, borderColor:"#a0a0a0"}]}
                                      onPress={press.onPress(this.btnDel, {typeCode:data.typeCode, eventCode:data.code})}
                    >
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>删除记录</TextView>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    }
}
