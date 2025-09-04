'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';
import {
    View, Image, TouchableOpacity, Platform, ListView, Dimensions, BackHandler, ScrollView, ImageBackground, RefreshControl,
    DeviceEventEmitter, FlatList} from 'react-native';

import Toast from "react-native-root-toast";
import LinearGradient from "react-native-linear-gradient";

import styles from "../core/styles";
import NavView from '../core/NavView';
import Display from "../core/Display";
import api from "../core/api";
import press from "../core/press";

import FooterView from "../component/FooterView";
import ImageCache from "../component/ImageCache";
import util from "../core/util";

import TextView from "../component/TextView";
import NomalEmpty from "../empty/NomalEmpty";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//单独的货源列表页
class MerchantProductSourcePage extends NavView {

    constructor(props) {
        super(props);

        this.merchantCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantCode)
        {
            this.merchantCode = this.props.navigation.state.params.merchantCode;
        }

        this.state = {
            list:[],        //货源list
            typeList:[],    //分类list
            status:'content',
            shareData:null,
            categoryCode:null,
            shareShow:false,
        }
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;
    }

    componentDidMount() {
        this.loadProductTypeList();
        this.load();
    }

    componentWillUnmount() {
    }

    loadProductTypeList = () => {
        if (this.merchantCode) {
            var params = {};
            params.storeCode = this.merchantCode;
            params.countProduct = 0;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.agency = 1;
            api.eventType_productTypeListget(params, this.loadProductTypeListSuccess, this.loadProductTypeListError);
        }
    }

    loadProductTypeListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({typeList:data.typeList});
        }
        this.setState({status:'content'});
    }

    loadProductTypeListError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
    }

    load = () => {
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        if (this.props.onPressRefresh) {
            this.props.onPressRefresh(this.isRefreshing);
        }
        this.pageIndex = 0;

        var params = {
            pageIndex:this.pageIndex,
            pageLimit:this.pageLimit,
            storeCode:this.merchantCode,
            isChannel:1,
            statuses:JSON.stringify([1]),
        };
        if (this.state.categoryCode !== null) {
            params.categoryCode = this.state.categoryCode;
        }
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 0;
        }
        this.setState({status:'content'});
        api.productPage(params, this.productPageSuccess, this.productPageError);
    }

    loadMore = () => {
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
        var params = {
            pageIndex:this.pageIndex,
            pageLimit:this.pageLimit,
            storeCode:this.merchantCode,
            isChannel:1,
            statuses:JSON.stringify([1]),
        };
        if (this.state.categoryCode !== null) {
            params.categoryCode = this.state.categoryCode;
        }
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 0;
        }
        this.setState({status:'content'});
        api.productPage(params, this.productPageSuccess, this.productPageError);
    };

    productPageSuccess = (status, resultCode, message, data) => {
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
            this.setState({list:list});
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
        this.setState({status:'content'});
    };

    productPageError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
        if(this.FooterView){
            this.FooterView.setEnd(!this.more);
        }
    };

    openAllTypes = () => {
        if (this.merchantCode) {
            var params = {};
            params.storeCode = this.merchantCode;
            params.countProduct = 1;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.agency = 1;
            this.openView('MerchantCardCategorySelectPage', {merchantCode:this.merchantCode, onPressItemFunc:this.changeProductType, productTypeParams:params, bShowAllCategory:true})
        }
    }

    changeProductType =(code)=>{
        this.setState({categoryCode:code}, ()=>{
            var index = 0;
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
            this.load();
        });
    }

    openDetail = (data) => {
        if(data) {
            let options = {}
            if (data.typeCode === 'estate') {
                options.productCode = data.code
            } else {
                options.data = data
            }
            DeviceEventEmitter.emit('NavView', {
                func: 'navigate',
                name: 'GroupGoodsDetail',
                options: options
            })
        }
    }

    _onScroll=(event)=>{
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

    //刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.isRefreshing){
            return;
        }

        this.loadProductTypeList();
        this.load();
    }

    flatListCategoryItem = (data) =>{
        var item = data.item;
        if (item.code == null) {
            var bAllSelect = this.state.categoryCode === null;
            return (
                <TouchableOpacity style={[styles.centerView, {height:Display.w1(28), maxWidth: Display.w1(150), minWidth: Display.w1(72), marginRight:Display.w1(12), paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:14,
                    backgroundColor:bAllSelect ? global_mainColor.mainColor : "#ffffff",
                }]} onPress={press.onPress(this.changeProductType, null)}>
                    <TextView style={{fontSize:12, color: bAllSelect ? "#ffffff" : "#202020"}} numberOfLines={1}>全部货源</TextView>
                </TouchableOpacity>
            );
        }else {
            let bSelect = this.state.categoryCode == item.code;
            return (
                <TouchableOpacity style={[styles.centerView, {height:Display.w1(28), maxWidth: Display.w1(150), minWidth: Display.w1(72), paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:14,
                    marginRight:Display.w1(12), backgroundColor:bSelect ? global_mainColor.mainColor : "#ffffff",
                }]} onPress={press.onPress(this.changeProductType, item.code)}>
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

    footView=()=>{
        if (this.state.list && this.state.list.length == 0) {
            return null;
        }

        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    getItem = (data) =>{
        let d = data.item;
        return(
            <View style={{overflow: 'hidden',marginTop:Display.w1(12),marginLeft:Display.w1(16)}}>
                <ProductSourceItem onPress={this.openDetail} data={d}/>
            </View>
        )
    }

    renderView = () => {
        return (
            <View style={{flex:1}}>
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
                <FlatList
                    onScroll={this._onScroll.bind(this)}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    ListFooterComponent ={this.footView}
                    removeClippedSubviews={true}
                    ListEmptyComponent={<NomalEmpty noticeString={"努力加载完成，但列表空空如也"}/>}
                    numColumns={2}
                    keyExtractor={this._keyExtractor}
                    data={this.state.list}
                    renderItem={this.getItem}
                />
            </View>
        );

    }

    render() {
        return (
            <View style={{backgroundColor: '#f6f6f6', flex: 1}}>
                <TitleBar leftView={this.getBackView()} titleView={'品牌货源'}/>
                <MultiView status={this.state.status} renderContentView={this.renderView} />
            </View>
        );
    }
}

export default MerchantProductSourcePage;

//和企业货源广场的item一样
class ProductSourceItem extends PureComponent<{}> {

    constructor(props) {
        super(props);

        this.state = {
        };
    }

    static defaultProps = {
        data:null,
        onPress:null,
    };

    props : {
        data:any,
        onPress:PropTypes.func,
    };

    render() {
        let data = this.props.data;
        if (!data) {
            return null;
        }

        var store = data.store;

        var stockTotalNum = 0;
        var minPrice = 0;
        var maxPrice = 0;
        var minSuggestedPrice = 0;
        var maxSuggestedPrice = 0;
        var EarningsArr = [];   //收益
        var minEarnings = 0;
        var maxEarnings = 0;
        if (data.skus && data.skus.length > 0) {
            minPrice = data.skus[0].price;
            maxPrice = data.skus[0].price;
            minSuggestedPrice = data.skus[0].suggestedPrice;
            maxSuggestedPrice = data.skus[0].suggestedPrice;

            for (var i = 0; i < data.skus.length; i++) {
                stockTotalNum += data.skus[i].stock;
                if (data.skus[i].price < minPrice) {
                    minPrice = data.skus[i].price;
                }
                if (data.skus[i].price > maxPrice) {
                    maxPrice = data.skus[i].price;
                }
                if (data.skus[i].suggestedPrice < minSuggestedPrice) {
                    minSuggestedPrice = data.skus[i].suggestedPrice;
                }
                if (data.skus[i].suggestedPrice > maxSuggestedPrice) {
                    maxSuggestedPrice = data.skus[i].suggestedPrice;
                }

                var Earnings = (data.skus[i].suggestedPrice - data.skus[i].price) / data.skus[i].price * 100;
                Earnings = Math.floor(Earnings * 100) / 100;
                if (Earnings < minEarnings) {
                    minEarnings = Earnings;
                }
                if (Earnings > maxEarnings) {
                    maxEarnings = Earnings;
                }
                EarningsArr.push(Earnings);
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

        var stringSuggestedPrice = util.fen2yuan(minSuggestedPrice, true);
        if (minSuggestedPrice !== maxSuggestedPrice) {
            stringSuggestedPrice += ' - ' + util.fen2yuan(maxSuggestedPrice, true);
        }

        var stringStock = "" + (stockTotalNum > 999 ? '999+':stockTotalNum);
        var stringAgentNum = '已代理' + data.agentNum + '人';

        var stringEarnings = minEarnings + '%';
        if (maxEarnings > minEarnings) {
            stringEarnings += ' - ' + maxEarnings + '%';
        }

        var fileArr = [];
        let bgUrl = '';
        try{
            if(data.fileJson && data.fileJson.length > 0){
                fileArr = JSON.parse(data.fileJson).illustration
            }
            bgUrl = store.bgUrls && store.bgUrls.length && store.bgUrls.length>0 ? api.toSource(store.bgUrls[0]):"";
            if (store.headimg && store.headimg != null && store.headimg != undefined) {
                bgUrl = store.headimg;
            }
        }catch (e) {

        }


        //货源类型view
        var productTypeView = null;
        var logisticsView = <View style={[styles.editLine, { borderColor: "#ff6f00", borderWidth:1, borderRadius: 4}]}>
            <View style={[styles.centerView, {backgroundColor: "#ff6f00", paddingRight:2, paddingLeft:2}]}>
                <TextView style={{fontSize:10, color: "#ffffff"}}>邮</TextView>
            </View>
            <TextView style={{fontSize:10, color: "#ff6f00", marginRight:2, marginLeft:2}}>物流商品</TextView>
        </View>;

        var serviceView = <View style={[styles.editLine, { borderColor: global_mainColor.mainColor, borderWidth:1, borderRadius: 4}]}>
            <View style={[styles.centerView, {backgroundColor: global_mainColor.mainColor, paddingRight:2, paddingLeft:2}]}>
                <TextView style={{fontSize:10, color: "#ffffff"}}>自</TextView>
            </View>
            <TextView style={{fontSize:10, color: global_mainColor.mainColor, marginRight:2, marginLeft:2}}>到店商品</TextView>
        </View>;

        if (data.typeCode == 'virtual') {
            productTypeView = <View style={[styles.editLine, { borderColor: "#FFB74D", borderWidth:1, borderRadius: 4}]}>
                <View style={[styles.centerView, {backgroundColor: "#FFB74D", paddingRight:2, paddingLeft:2}]}>
                    <TextView style={{fontSize:10, color: "#ffffff"}}>虚</TextView>
                </View>
                <TextView style={{fontSize:10, color: "#FFB74D", marginRight:2, marginLeft:2}}>虚拟商品</TextView>
            </View>;

        }else if (data.typeCode == 'deposit') {
            productTypeView = <View style={[styles.editLine, { borderColor: "#FFB74D", borderWidth:1, borderRadius: 4}]}>
                <View style={[styles.centerView, {backgroundColor: "#FFB74D", paddingRight:2, paddingLeft:2}]}>
                    <TextView style={{fontSize:10, color: "#ffffff"}}>订</TextView>
                </View>
                <TextView style={{fontSize:10, color: "#FFB74D", marginRight:2, marginLeft:2}}>定金商品</TextView>
            </View>;
        }else if (data.typeCode == 'logistics') {
            productTypeView = logisticsView;
            if (data.addressType && data.addressType == 'merchant') {
                productTypeView = serviceView;
            }
        }else if (data.typeCode == 'service') {
            productTypeView = serviceView;
        }else if (data.typceCode === 'estate') {
            productTypeView = <View style={[styles.editLine]}>
                <View style={[styles.centerView, {backgroundColor: global_mainColor.mainColor, width: Display.w1(16), height: Display.w1(16), borderRadius: Display.w1(8)}]}>
                    <TextView style={{fontSize:10, color: "#ffffff", textAlign: 'center', lineHeight: Display.w1(16)}}>定</TextView>
                </View>
                <TextView style={{fontSize:10, color: global_mainColor.mainColor, marginRight:2, marginLeft:2}}>定金商品</TextView>
            </View>;
        }

        return(
            <TouchableOpacity style={[{backgroundColor:"#ffffff",width:Display.w1(165),borderRadius:8}]} activeOpacity={1}
                              onPress={press.onPress( ()=>{
                                  if (this.props.onPress) {
                                      this.props.onPress(this.props.data);
                                  }
                              } )}
            >
                <View>
                    {
                        fileArr[0] ?
                            <ImageCache thumbnailRatio={0.6} width={Display.w1(165)} height={Display.w1(155)} style={{resizeMode:'cover'}} source={api.toSource(fileArr[0])}
                                        borderTopLeftRadius={8} borderBottomRightRadius={0} borderBottomLeftRadius={0} borderTopRightRadius={8}/>
                            :
                            <View style={{backgroundColor:"#eeeeee",borderTopLeftRadius:6, borderTopRightRadius:6,width:Display.w1(165),height:Display.w1(155)}}></View>
                    }
                </View>
                <ImageBackground style={{minHeight: Display.w1(135)}} source={require('../RealEstate/images/goodBg.png')}>
                    <View style={{minHeight: Display.w1(135), backgroundColor: data.typeCode === 'estate'? '': '#ffffff'}}>
                        <View style={{marginTop:Display.w1(8), marginLeft:Display.w1(4), marginRight:Display.w1(4)}}>
                            <TextView style={{width:Display.w1(153), fontSize:14, color:'#202020'}} ellipsizeMode={"tail"} numberOfLines={2}>{data.name}</TextView>
                        </View>
                        <View style={[styles.line, styles.middle, {marginTop:Display.w1(5), marginLeft:Display.w1(8)}]}>
                            <View style={[styles.line, styles.bottom, styles.flex]}>
                                <TextView  style={{fontSize:12, color:"#ff6f00"}}>¥</TextView>
                                <TextView style={{fontSize:16, color:"#ff6f00"}}>{stringPrice}</TextView>
                            </View>
                        </View>
                        <TextView style={{fontSize:10, color:'#ff6f00', marginTop:Display.w1(4), marginLeft:Display.w1(8)}}>预计收益 {stringEarnings}</TextView>
                        <View style={[styles.editLine, {marginLeft:Display.w1(8), marginTop:Display.w1(4)}]}>
                            {productTypeView}
                            {
                                data.returnAble == 1 ?
                                    <View style={[styles.centerView, {marginLeft:Display.w1(5), borderWidth: 1, borderColor: "#ff6f00", borderRadius:4, paddingLeft:Display.w1(4), paddingRight:Display.w1(4)}]}>
                                        <TextView style={{fontSize:10, color:"#ff6f00"}}>{"支持退货"}</TextView>
                                    </View>
                                    :
                                    <View style={[styles.centerView, {marginLeft:Display.w1(5), borderWidth: 1, borderColor: "#d8d8d8", borderRadius:4, paddingLeft:Display.w1(4), paddingRight:Display.w1(4)}]}>
                                        <TextView style={{fontSize:10, color:"#d8d8d8"}}>{"无法退换"}</TextView>
                                    </View>
                            }
                        </View>
                        {
                            store ?
                                <View style={[styles.line,styles.middle, {marginTop:Display.w1(10), marginLeft:Display.w1(8)}]}>
                                    <ImageCache width={Display.w1(20)} height={Display.w1(20)} source={api.toSource(util.resizeImg(bgUrl, 100, 100))} borderRadius={Display.w1(10)}/>
                                    <TextView style={{marginLeft:Display.w1(8), fontSize:10, color:'#323232', width:Display.w1(122)}} ellipsizeMode={"tail"} numberOfLines={2}>{store.name}</TextView>
                                </View>
                                :
                                null
                        }
                        <View style={[styles.editLine, {marginLeft:Display.w1(8), marginRight:Display.w1(8), marginTop:Display.w1(10)}]}>
                            <Image style={{width:Display.w1(12), height:Display.w1(12)}} source={require('../img/icon/stock.png')}/>
                            <TextView style={{fontSize:10, color:'#a0a0a0', marginLeft:Display.w1(4)}}>{stringStock}</TextView>
                            <View style={styles.flex}/>
                            <TextView style={{fontSize:10, color:'#a0a0a0'}}>{stringAgentNum}</TextView>
                        </View>
                        <View style={{height:Display.w1(8)}}/>
                    </View>
                </ImageBackground>
            </TouchableOpacity>
        );
    }

}
