import React, {Component} from 'react';
import PropTypes from 'prop-types';

import NavView from "../core/NavView";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import {View, DeviceEventEmitter, RefreshControl, Image, TouchableOpacity, FlatList, ScrollView, Text} from "react-native";
import styles from "../core/styles";
import press from "../core/press";
import TitleBar from "../component/TitleBar";
import api from "../core/api";
import Toast from "react-native-root-toast";
import Display from "../core/Display";
import util from "../core/util";
import ActionX from "../component/ActionX";
import FooterView from "../component/FooterView";
import ImageCache from "../component/ImageCache";

import ActivityEdit from "../pages/goodsManage/ActivityEdit";
import NomalEmpty from "../empty/NomalEmpty";

class ActivityProductAgentChangeList extends NavView {

    constructor(props) {
        super(props);

        this.pageIndex = 0;
        this.pageLimit = 20;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;

        this.state = {
            status:"content",
            list:[],
            changeItemData:null,
            bShowPriceChange:false,
            skuLogList:[],
        };
    }

    componentDidMount() {
        this.load();
        this.loadMerchantInfo();
        this.pastDuePayListener = DeviceEventEmitter.addListener('pastDuePay',this.loadMerchantInfo);
        this.ActivityEditListener = DeviceEventEmitter.addListener('ActivityEditSuccess',this.reload);

    }

    componentWillUnmount(){
        //设置已读
        api.save('updateProductPriceNotRead', false);

        var onshelfCodes=[];
        for (var i = 0; i < this.state.list.length; i++) {
            onshelfCodes.push(this.state.list[i].onshelfCode);
        }
        if (onshelfCodes.length > 0) {
            var params = {};
            params.onshelfCodes = JSON.stringify(onshelfCodes);
            api.setPriceChangedReaded(params);
        }
        this.pastDuePayListener.remove();
        this.ActivityEditListener.remove();
    }
    loadMerchantInfo = () => {
        if (api.d.user) {
            api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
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
            var statuses = [1,2];
            var params = {};
            params.pageIndex = this.pageIndex;
            params.pageLimit = this.pageLimit;
            params.statuses = JSON.stringify(statuses);
            params.userId = api.d.user.id;
            params.priceChanged = 1;
            params.stockChanged = 1;
            api.eventStorePage(params, this.infoSuccess, this.infoError);
            this.setState({status:'loading'});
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
        var statuses = [1,2];
        var params = {};
        params.pageIndex = this.pageIndex;
        params.pageLimit = this.pageLimit;
        params.statuses = JSON.stringify(statuses);
        params.userId = api.d.user.id;
        params.priceChanged = 1;
        params.stockChanged = 1;
        api.eventStorePage(params, this.infoSuccess, this.infoError);
        this.setState({status:'loading'});
    };

    infoSuccess = (status, resultCode , message, data) => {
        console.log(data)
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

    btnEnterChange = () => {
        if (this.state.changeItemData) {
            this.openView('ActivityEdit', {data:this.state.changeItemData});
            this.showPriceChange();
        }
    }

    showPriceChange = () =>{
        this.setState({bShowPriceChange:!this.state.bShowPriceChange});
    }

    setPriceChangedReadedSuccess = (status, resultCode , message, data) => {
    }
    setPriceChangedReadedError = (status, resultCode , message, data) => {
    }

    getSkulogOnshelfListSuccess = (status, resultCode , message, data) => {
        if (data) {
            var skuLogMap = {};
            //把对于同一个sku的关于价格和库存的修改合并成同一条， 并且记录改之前的价格（oldPriceData）和最新更改的价格（newPriceData）
            for (var i = 0; i < data.length; i++) {
                var key = data[i].productCode + data[i].properties;
                if (skuLogMap[key]) {
                    var item = skuLogMap[key];
                    item.name = data[i].productSku.name;
                    if (data[i].fieldName == "price") {
                        if (item.oldPriceData && item.newPriceData) {
                            if (item.newPriceData && item.newPriceData.createdTime && item.newPriceData.createdTime < data[i].createdTime) {
                                item.newPriceData = {createdTime:data[i].createdTime, valueTo:data[i].valueTo, valueFrom:data[i].valueFrom};
                            }
                        }else {
                            item.oldPriceData = {createdTime:data[i].createdTime, valueTo:data[i].valueTo, valueFrom:data[i].valueFrom};
                            item.newPriceData = {createdTime:data[i].createdTime, valueTo:data[i].valueTo, valueFrom:data[i].valueFrom};
                        }
                    }
                    if (data[i].fieldName == "stock") {
                        if (item.oldStockData && item.newStockData) {
                            if (item.newStockData && item.newStockData.createdTime && item.newStockData.createdTime < data[i].createdTime) {
                                item.newStockData = {createdTime:data[i].createdTime, valueTo:data[i].valueTo, valueFrom:data[i].valueFrom};
                            }
                        }else {
                            item.oldStockData = {createdTime:data[i].createdTime, valueTo:data[i].valueTo, valueFrom:data[i].valueFrom};
                            item.newStockData = {createdTime:data[i].createdTime, valueTo:data[i].valueTo, valueFrom:data[i].valueFrom};
                        }
                    }
                }else {
                    var item = {};
                    item.name = data[i].productSku.name;
                    if (data[i].fieldName == "price") {
                        item.oldPriceData = {createdTime:data[i].createdTime, valueTo:data[i].valueTo, valueFrom:data[i].valueFrom};
                        item.newPriceData = {createdTime:data[i].createdTime, valueTo:data[i].valueTo, valueFrom:data[i].valueFrom};
                    }
                    if (data[i].fieldName == "stock") {
                        item.oldStockData = {createdTime:data[i].createdTime, valueTo:data[i].valueTo, valueFrom:data[i].valueFrom};
                        item.newStockData = {createdTime:data[i].createdTime, valueTo:data[i].valueTo, valueFrom:data[i].valueFrom};
                    }
                    skuLogMap[key] = item;
                }
            }
            var skuLogList = [];
            for(var key in skuLogMap) {
                skuLogList.push(skuLogMap[key]);
            }
            this.setState({skuLogList:skuLogList, bShowPriceChange:!this.state.bShowPriceChange}, ()=>{
                // if (this.state.bShowPriceChange && this.state.changeItemData) {
                //     var params = {};
                //     params.onshelfCode = this.state.changeItemData.onshelfCode;
                //     api.setPriceChangedReaded(params, this.setPriceChangedReadedSuccess, this.setPriceChangedReadedError);
                // }
            });
        }
        this.setState({status:'content'});
    };

    getSkulogOnshelfListError = (status, resultCode , message, data) => {
        Toast.show('获取价格变动记录失败 ' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content', changeItemData:null});
    };

    getPriceChangeList = (data) => {
        if (api.d.user) {
            var params = {};
            params.storeCode = api.d.user.merchantCode;
            params.priceChanged = 1;
            params.stockChanged = 1;
            params.productCode = data.productCode;
            api.getSkulogOnshelfList(params, this.getSkulogOnshelfListSuccess, this.getSkulogOnshelfListError);
            this.setState({status:'loading', changeItemData:data});
        }
    }

    flatListItem=(data)=>{
        var item = data.item;
        return(
            <View key={data.index}>
                <ActivityItem data={item} onPress={this.load} onPressChangePrice={this.getPriceChangeList}/>
            </View>
        )
    }

    footView=()=>{
        return(
            <FooterView ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    _keyExtractor=(item, index)=>{
        return "index"+item.id;
    }

    getSkuLogListItem = (data, index) => {
        if (!data) {
            return null;
        }
        var prcieChangeTextView = null;
        if (data.oldPriceData && data.newPriceData) {
            var valueFrom = parseFloat(data.oldPriceData.valueFrom);
            var valueTo = parseFloat(data.newPriceData.valueTo);
            if (valueFrom <= valueTo) {
                prcieChangeTextView = <TextView style={{fontSize:12, color:'#ff6767'}}>出厂价：由¥{util.fen2yuan(valueFrom, true)}提升->¥{util.fen2yuan(valueTo, true)}（加价¥{util.fen2yuan(valueTo - valueFrom, true)}）</TextView>
            }else {
                prcieChangeTextView = <TextView style={{fontSize:12, color:'#5edf81'}}>出厂价：由¥{util.fen2yuan(valueFrom, true)}下降->¥{util.fen2yuan(valueTo, true)}（减价¥{util.fen2yuan(valueFrom - valueTo, true)}）</TextView>
            }
        }

        var stockChangeTextView = null;
        if (data.oldStockData && data.newStockData) {
            var valueFrom = parseFloat(data.oldStockData.valueFrom);
            var valueTo = parseFloat(data.newStockData.valueTo);
            if (valueFrom <= valueTo) {
                stockChangeTextView = <TextView style={{fontSize:12, color:'#ff6767'}}>库存：由{valueFrom}增加->{valueTo}（增加{valueTo - valueFrom}）</TextView>
            }else {
                stockChangeTextView = <TextView style={{fontSize:12, color:'#5edf81'}}>库存：由{valueFrom}减少->{valueTo}（减少{valueFrom - valueTo}）</TextView>
            }
        }

        return (
            <View style={{marginTop:Display.w1(10), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}} key={index}>
                <TextView style={{fontSize:12, color:'#a0a0a0'}}>{data.name}</TextView>
                <View style={{marginTop:Display.w1(10)}}>
                    {
                        data.oldPriceData ?
                            prcieChangeTextView
                            :null
                    }
                    {
                        data.oldStockData ?
                            stockChangeTextView
                            :null
                    }
                </View>
            </View>
        );
    }

    renderContentView = () => {
        var skuLogArr = [];
        for (var i = 0; i < this.state.skuLogList.length; i++) {
            var item = this.getSkuLogListItem(this.state.skuLogList[i], i);
            skuLogArr.push(item);
        }

        return (
            <View style={[styles.container, {backgroundColor:'#f4f4f4'}]}>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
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
                {
                    this.state.bShowPriceChange ?
                        <View style={[styles.absolute, styles.centerView, {width:'100%', height:'100%', backgroundColor:'#8F8F8F70'}]} activeOpacity={1}>
                            <View style={[{width:Display.w1(280), borderRadius:3, backgroundColor:'#fff'}]}>
                                <View style={[styles.line, styles.centerView, {height:Display.w1(50)}]}>
                                    <TextView style={{fontSize:16, color:'#323232'}}>货源调整详情</TextView>
                                    <TouchableOpacity style={[styles.absolute, styles.centerView, {right:0, width:Display.w1(40), height:'100%'}]} onPress={press.onPress(this.showPriceChange)}>
                                        <ActionX stroke={'#808080'} width={Display.w1(10)} height={Display.w1(10)} onPress={this.showPriceChange}/>
                                    </TouchableOpacity>
                                </View>
                                <ScrollView style={{height:Display.w1(200)}}>
                                    {
                                        skuLogArr
                                    }
                                </ScrollView>
                                <View style={{height:1, backgroundColor:'#eee', marginTop:Display.w1(10)}}/>
                                <View style={[styles.line, styles.centerView, {height:Display.w1(40)}]}>
                                    {/*<TouchableOpacity style={[styles.centerView, styles.flex]} onPress={this.btnEnterChange}>*/}
                                        {/*<TextView style={{color:'#a0a0a0', fontSize:16}}>进入详情编辑</TextView>*/}
                                    {/*</TouchableOpacity>*/}
                                    {/*<View style={{width:1, height:Display.w1(15), backgroundColor:'#a0a0a0'}}/>*/}
                                    <TouchableOpacity style={[styles.centerView, styles.flex]} onPress={this.btnEnterChange}>
                                        <TextView style={{color:global_mainColor.mainColor, fontSize:16}}>编辑商品</TextView>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                        :null
                }
            </View>
        )
    }

    render() {
        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={'代理价格变化商品'}/>
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        );
    }
}
export default ActivityProductAgentChangeList;

class ActivityItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            bShowMore:false,
            data:this.props.data ? this.props.data : null,
        };
    }

    static defaultProps = {
        data:null,
        onPressChangePrice:null,
    };

    props : {
        data:any,
        onPressChangePrice:PropTypes.func,
    };


    componentDidMount() {
    }

    openDetail = () => {
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantProduct', options:{data:this.state.data}});
        // this.openView('MerchantProduct', {data:this.state.data});
    }

    btnShowMore = () => {
        this.setState({bShowMore:!this.state.bShowMore});
    }

    btnPriceEdit = () => {
        if (this.props.onPressChangePrice) {
            this.props.onPressChangePrice(this.state.data);
        }
    }

    btnEdit = () => {
        // if(this.state.data.status == 1){
        //     Toast.show('需要下架商品才能进行编辑', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     return;
        // }
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'ActivityEdit', options:{data:this.state.data}});
    }

    btnStatus = () => {
        if (this.state.data) {
            var status = this.state.data.status == 1 ? 2 : 1;
            api.eventUpdateStatus(this.state.data.code, status, this.eventCodeStatusSuccess, this.eventCodeStatusError);
            this.btnShowMore();
        }
    };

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
        util.AlertDialog('提示','是否删除此活动', ()=>{this.deldete(data)});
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

    render() {
        var data = this.state.data;
        if (!data) {
            return null;
        }

        var merchant = data.merchant;

        var title = "产品标题描述";
        if(data.title){
            title = data.title;
        }

        var description = "商品详细特色说明或规格说商品详细特色说明或规…";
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
        }

        var strStatusOp = "";
        if (data.status == 1) {
            strStatusOp = "下架";
        }else {
            strStatusOp = "上架";
        }

        var minPrice = data.minPrice
        var maxPrice = data.maxPrice
        var stockTotal = data.stock? data.stock: 0

        var stringPrice = util.fen2yuan(minPrice, true);
        if (minPrice !== maxPrice) {
            stringPrice += ' - ' + util.fen2yuan(maxPrice, true);
        }

        return (
            <TouchableOpacity onPress={press.onPress(this.openDetail)} activeOpacity={0.9} style={[{width:Display.w1(345), backgroundColor:"#ffffff",
                marginLeft:Display.w1(15),marginTop:Display.w1(15),marginRight:Display.w1(15), paddingLeft:Display.w1(15), paddingRight:Display.w1(15), paddingBottom:Display.w1(15), borderRadius:10
            }]}
                              onPress={press.onPress(this.openDetail)}
            >
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(10)}]}>
                    {
                        merchant.bgUrls && merchant.bgUrls.length > 0 ?
                            <ImageCache width={Display.w1(20)} height={Display.w1(20)} borderRadius={Display.w1(10)} source={merchant.bgUrls[0]} />
                            :null
                    }
                    <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(15)}}>{merchant.name}</TextView>
                    <View style={styles.flex}/>
                    {
                        data.typeCode == 'inreward' ?
                            <TextView style={{fontSize:12, color:'#a0a0a0'}}>{'购买人数：'+data.total}</TextView>
                            :
                            <TextView style={{fontSize:12, color:'#a0a0a0'}}>{'参与人数：'+data.totalNum}</TextView>
                    }
                </View>
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(15)}]}>
                    <View>
                        {
                            image ?
                                <ImageCache width={Display.w1(90)} height={Display.w1(90)} borderRadius={2} source={image} />
                                :
                                <View style={{width:Display.w1(90),height:Display.w1(90),borderRadius:2,backgroundColor:"#eeeeee"}}/>
                        }
                        <View style={[styles.centerView, styles.absolute, {backgroundColor:'#00000040', width:Display.w1(90), height:Display.w1(90)}]}>
                            <TextView style={{fontSize:16, color:'#fff'}}>货源变化</TextView>
                        </View>
                    </View>
                    <View style={{marginLeft:Display.w1(10)}}>
                        <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontTitle16, {width:Display.w1(215)}]}>{title}</TextView>
                        <TextView ellipsizeMode={"tail"} numberOfLines={2} style={{fontSize:14, color:'#323232', marginTop:Display.w1(5), width:Display.w1(215)}}>{description}</TextView>
                        <View style={[styles.line, styles.middle, {flexWrap:'wrap'}]}>
                            <TextView style={{fontSize:14, color:'#f60b15'}}>¥{stringPrice}</TextView>
                        </View>
                        <TextView style={{fontSize:14, color:'#f60b15'}}>库存：{stockTotal}</TextView>
                        {/*<View style={[styles.line,styles.middle]}>*/}
                            {/*<TextView style={{fontSize:12, color:'#a0a0a0'}}>{strEndTime}</TextView>*/}
                        {/*</View>*/}
                    </View>
                </View>
                <View style={{width:Display.w1(315), height:1, backgroundColor:"#eeeeee", marginTop:Display.w1(15)}}></View>
                <View style={[styles.line, styles.middle, styles.right, {marginTop:Display.w1(15)}]}>
                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(90), height:Display.w1(30), marginRight:Display.w1(15), borderColor:global_mainColor.mainColor, borderWidth:1, borderRadius: Display.w1(15)}]} onPress={press.onPress(this.btnShowMore)}
                        onPress={press.onPress(this.btnPriceEdit)}
                    >
                        <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>查看调整详情</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(80), height:Display.w1(30), borderColor:'#a0a0a0', borderWidth:1, borderRadius: Display.w1(15)}]} onPress={press.onPress(this.btnShowMore)}
                                      onPress={press.onPress(this.btnEdit)}
                    >
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>编辑</TextView>
                    </TouchableOpacity>
                    {/*<ButtonSubmitTask onPress={press.onPress(this.btnEdit)} data={this.state.data} tWidth={Display.w1(80)} backgroundColor={"#a0a0a0"} borderColor={"#a0a0a0"} colorType={true} other={true} label={"编辑商品"}/>*/}
                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(40),height:Display.w1(30),marginLeft:Display.w1(20)}]} onPress={press.onPress(this.btnShowMore)}>
                        <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontTitle12,{color:'#323232'}]}>更多</TextView>
                    </TouchableOpacity>
                </View>
                {
                    this.state.bShowMore ?
                        <View style={[styles.absolute, {right:0, bottom:Display.w1(40), padding:5}]}>
                            <View style={[{width:Display.w1(75), height:Display.w1(70), backgroundColor:'#a0a0a0', borderRadius:3,
                                shadowColor: "#000000",
                                shadowOffset: { width: 2, height: 2},
                                shadowOpacity: 1,
                                shadowRadius: 3,
                                elevation: 2,
                            }]}>
                                <TouchableOpacity style={[styles.centerView, styles.flex]}
                                                  onPress={press.onPress(this.btnStatus)}
                                >
                                    <TextView style={{fontSize:12, color:'#fff'}}>{strStatusOp}</TextView>
                                </TouchableOpacity>
                                <View style={{height:1, backgroundColor:'#fff', marginLeft:Display.w1(7), marginRight:Display.w1(7)}}/>
                                <TouchableOpacity style={[styles.centerView, styles.flex]}
                                                  onPress={press.onPress(this.btnDel, {typeCode:data.typeCode, eventCode:data.code})}
                                >
                                    <TextView style={{fontSize:12, color:'#fff'}}>{'删除商品'}</TextView>
                                </TouchableOpacity>
                            </View>
                        </View>
                        :null
                }
            </TouchableOpacity>
        );
    }
}
