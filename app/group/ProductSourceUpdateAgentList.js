"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';

import {View, TouchableOpacity, DeviceEventEmitter, Image, FlatList, Dimensions, RefreshControl} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import NavView from "../core/NavView";
import util from "../core/util";
import press from "../core/press";
import TextView from "../component/TextView";
import MultiView from "../component/multiview/index";
import ButtonText from "../component/ButtonText";
import ImageCache from "../component/ImageCache";
import TitleBar from "../component/TitleBar";
import constant from "../core/constant";

import MerchantsChannelRelevantOnSale from "../channel/ChannelSourceManagement/MerchantsChannelRelevantOnSale";
import GroupGoodsDetail from "./GroupGoodsDetail";
import NomalEmpty from "../empty/NomalEmpty";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//仓储列表（转货源使用）
class ProductSourceUpdateAgentList extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
            list:[],
            merchantData:null,
        }
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;
    }

    componentDidMount() {
        this.listenerUpgrade = DeviceEventEmitter.addListener('merchantUpgrade',this.load);
        this.listenerProductSourceNew = DeviceEventEmitter.addListener('ProductSourceNew',this.load);
        this.load();
    }
    componentWillUnmount(){
        this.listenerUpgrade.remove();
        this.listenerProductSourceNew.remove();
    }

    load = () => {
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 0;

        if (api.d.user) {
            var params = {
                pageIndex:this.pageIndex,
                pageLimit:this.pageLimit,
                sourceTypes:JSON.stringify(['self_sell']),
                storeCode:api.d.user.merchantCode,
                statuses:JSON.stringify([1]),
            };

            api.productStorePage(params, this.loadSuccess, this.loadError);
            api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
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

        if (api.d.user) {
            var params = {
                pageIndex:this.pageIndex,
                pageLimit:this.pageLimit,
                sourceTypes:JSON.stringify(['self_sell']),
                storeCode:api.d.user.merchantCode,
                statuses:JSON.stringify([1]),
            };

            api.productStorePage(params, this.loadSuccess, this.loadError);
            this.setState({status:'loading'});
        }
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
        Toast.show('获取货源列表失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }
    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({merchantData:data});
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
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
        return "index"+index;
    }

    selectProductOnPress = (data) => {
        this.openView('ProductUpdateSellToAgent', {skuArr:data.skus, productCode:data.code, go_back_key:this.props.navigation.state.key});
    }

    flatListItem=(data)=>{
        if (data) {
            var item = data.item;

            return (
                <View key={data.index}>
                    <ProductItem data={item} onPressSelect={this.selectProductOnPress}/>
                </View>
            );
        }
    }

    renderContentView = () => {

        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : <View style={{height:Display.w1(20)}}/>;

        return (
            <View style={{backgroundColor:'#f4f4f4', flex:1}}>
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
                    ListFooterComponent ={more}
                    ListEmptyComponent={
                        this.state.status == 'content' ?
                            <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
                            :null
                    }
                    onScroll={this._onScroll.bind(this)}
                />
            </View>
        );
    }

    render() {
        return (
            <View style={{flex:1}}>
                <TitleBar leftView={this.getBackView()} titleView={'仓储列表'}/>
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        );
    };
}

export default ProductSourceUpdateAgentList;

class ProductItem extends Component<{}> {
    constructor(props) {
        super(props);

        this.state = {
            data:this.props.data ? this.props.data : null,
        };
    }

    static defaultProps = {
        data:null,
        onPressSelect:null,
    };

    props : {
        data:any,
        onPressSelect:PropTypes.func,
    };

    openDetail = () => {
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'GroupGoodsDetail', options:{data:this.state.data}});
        this.hideShowMore();
    }

    btnSelectProduct = () => {
        if (this.state.data && this.state.data.status == 2) {
            Toast.show('请先上架', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.props.onPressSelect && this.state.data) {
            this.props.onPressSelect(this.state.data);
        }
    }

    openDetatil = () => {
        if (this.state.data) {
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'GroupGoodsDetail', options:{data:this.state.data, productCode:this.state.data.code}});
        }
    }

    getButtomView = () => {
        return (
            <View style={{marginTop:Display.w1(15), marginBottom:Display.w1(15)}}>
                <View style={[styles.line, styles.middle, styles.right]}>
                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(80),height:Display.w1(30),borderRadius:4,borderWidth:1,borderColor:global_mainColor.mainColor,marginRight:Display.w1(20)}]}
                                      onPress={press.onPress(this.btnSelectProduct)}
                    >
                        <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>选择该仓储</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(80),height:Display.w1(30),borderRadius:4,borderWidth:1,borderColor:'#a0a0a0'}]}
                                      onPress={press.onPress(this.openDetatil)}
                    >
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>查看详情</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    render() {
        var data = this.state.data;
        if (!data) {
            return null;
        }

        var strStatusOp = "";
        if (data.status == 1) {
            strStatusOp = "下架";
        }else {
            strStatusOp = "上架";
        }

        var statusStr = "";
        if (data.status == 1) {
            statusStr = "上架";
        }else if (data.status == 2) {
            statusStr = "已下架";
        }else if (data.status === 3) {
            statusStr = "已结束";
        }

        var stockTotalNum = 0;
        var minPrice = 0;
        var maxPrice = 0;
        // var minSuggestedPrice = 0;
        // var maxSuggestedPrice = 0;
        if (data.skus && data.skus.length > 0) {
            minPrice = data.skus[0].price;
            maxPrice = data.skus[0].price;
            // minSuggestedPrice = data.skus[0].suggestedPrice;
            // maxSuggestedPrice = data.skus[0].suggestedPrice;
            for (var i = 0; i < data.skus.length; i++) {
                stockTotalNum += data.skus[i].stock;
                if (data.skus[i].price < minPrice) {
                    minPrice = data.skus[i].price;
                }
                if (data.skus[i].price > maxPrice) {
                    maxPrice = data.skus[i].price;
                }
                // if (data.skus[i].suggestedPrice < minSuggestedPrice) {
                //     minSuggestedPrice = data.skus[i].suggestedPrice;
                // }
                // if (data.skus[i].suggestedPrice > maxSuggestedPrice) {
                //     maxSuggestedPrice = data.skus[i].suggestedPrice;
                // }
            }
        }else {
            stockTotalNum = data.stock;
            minPrice = data.price;
            maxPrice = data.price;
        }

        var stringPrice = util.fen2yuan(minPrice, true);
        if (minPrice !== maxPrice) {
            stringPrice += ' - ' + util.fen2yuan(maxPrice, true);
        }

        // var stringSuggestedPrice = util.fen2yuan(minSuggestedPrice, true);
        // if (minSuggestedPrice !== maxSuggestedPrice) {
        //     stringSuggestedPrice += ' - ' + util.fen2yuan(maxSuggestedPrice, true);
        // }

        // var string1 = '已有' + data.agentNum + '人代理，库存剩余' + stockTotalNum;

        var stringEndTime = util.format(data.endTime, "YYYY年MM月DD日 HH:mm");

        var imageArr = [];
        var fileArrJson = data.fileJson && data.fileJson.length > 0 ? JSON.parse(data.fileJson) : null;
        var fileArr = fileArrJson && fileArrJson.illustration ? fileArrJson.illustration : [];
        for (var i = 0; i < fileArr.length; i++) {
            if (util.isImage(fileArr[i])) {
                imageArr.push(fileArr[i]);
            }else if (util.isVideo(fileArr[i])) {
                imageArr.push(fileArr[i]);
            }
        }

        var imageArrView = [];

        var fileArrLength = fileArr.length <= 3 ? imageArr.length : 3;
        for (var i = 0; i < fileArrLength; i++) {
            var marginL =  i > 0 ? Display.w1(12) : 0;
            imageArrView.push(<View key={i} style={{marginLeft:marginL, width:Display.w1(100), height:Display.w1(90)}}>
                {
                    util.isVideo(imageArr[i]) ?
                        <View>
                            <ImageCache width={Display.w1(100)} height={Display.w1(90)} source={util.videoShotImg(imageArr[i])} borderRadius={4}/>
                            <View style={[styles.center,styles.middle,styles.absolute,{width:Display.w1(100), height:Display.w1(90)}]}>
                                <Image style={{width:Display.w1(30),height:Display.w1(30)}} source={require("../img/merchant/videoDefault.png")}></Image>
                            </View>
                        </View>
                        :
                        <ImageCache width={Display.w1(100)} height={Display.w1(90)} source={api.toSource(util.resizeImg(imageArr[i]))} borderRadius={4}/>
                }
                {
                    data.status === 3 || data.status == 2 ?
                        <View style={[styles.absolute, styles.centerView,{width:'100%', height:'100%', top:0, borderRadius:4, backgroundColor:'#90909070'}]}>
                            <TextView style={{fontSize:16, color:'#ffffff', fontWeight:'600'}}>{statusStr}</TextView>
                        </View>
                        :
                        <View key={i} style={{marginLeft:marginL, width:Display.w1(100), height:Display.w1(90)}}/>
                }
            </View>);
        }
        //onPress={press.onPress(this.selectVideo, {url:item.url, titleStr:item.title})}
        return(
            <TouchableOpacity style={[{width:Display.w1(345), backgroundColor:'#ffffff', paddingLeft:Display.w1(10), paddingRight:Display.w1(10), marginTop:Display.w1(15),marginLeft:Display.w1(15),borderRadius:6}]}
                              activeOpacity={1} onPress={press.onPress(this.openDetail)}
            >
                <View style={[styles.line, {marginTop:Display.w1(10)}]}>
                    {
                        imageArrView
                    }
                </View>
                {/*<View style={[styles.line, styles.middle, {marginTop:Display.w1(10)}]}>*/}
                {/*<TextView style={{fontSize:18, color:'#ea333f'}}>{'¥ '+ stringPrice}</TextView>*/}
                {/*</View>*/}
                <TextView style={{fontSize:14, color:'#323232',marginTop:Display.w1(10), width:Display.w1(322)}} ellipsizeMode={"tail"} numberOfLines={1}>{data.name}</TextView>
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(8)}]}>
                    <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>{'库存数：'+stockTotalNum}</TextView>
                    <View style={styles.flex}/>
                    <TextView style={{fontSize:12, color:'#a0a0a0'}}>{'已关联在售商品：'+data.onshelfNum}</TextView>
                </View>
                <View style={{width:Display.w1(325), height:1, backgroundColor:'#eee', marginTop:Display.w1(10)}}/>
                {
                    this.getButtomView()
                }
            </TouchableOpacity>
        );
    }

}
