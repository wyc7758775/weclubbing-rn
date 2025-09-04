'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react'
import PropTypes from 'prop-types'
import {
    View, Image, TouchableOpacity, Platform, ListView, Dimensions, BackHandler, ScrollView, StyleSheet, ImageBackground,
    DeviceEventEmitter, FlatList} from 'react-native'

import LinearGradient from "react-native-linear-gradient"
import NavView from '../../core/NavView'
import Display from "../../core/Display"
import api from "../../core/api"
import constant from "../../core/constant"
import styles from "../../core/styles";


import TextView from "../../component/TextView"
import TitleBar from "../../component/TitleBar"
import PageClientFlatList from "../../group/components/PageClientFlatList";
import {comStyle} from "../styles/comStyle"
import MultiView from "../../component/multiview"
import util from "../../core/util";
import press from "../../core/press";
import ImageCache from "../../component/ImageCache";

const screenW = Dimensions.get('window').width
const screenH = Dimensions.get('window').height

export default class ProductListByRealEstate extends NavView {
    constructor(props) {
        super(props)
        const { code } = props.navigation.state.params
        this.state = {
            list: [], // 商品list
            shareShow: false,
            typeCode: null, // 玩法
            categoryCode: null, // 活动分组选择
            isStaff: false,
            isRefreshing: false,
            isShowEmpty: false,
            isSuccessAllData: false,
            isHandleRefresh: false,
            loadingStatus: 'loading',
            code: code,
            pageIndex: 1,
            pageLimit: 10
        }

        // 额外的筛选条件
        this.sortOrder = 'asc' // 顺序(desc:降序; asc:升序)
        this.sortType = '' // 排序(distance:距离; time:时间; hot:热度; store:商铺; product:产品; price:价格)
        this.selectTypeIndex = 'default'
        this.typeCodes = '' // 玩法选择
    }
    static defaultProps = {
        onPressShare: null,
    };

    props: {
        onPressShare: PropTypes.func,
    }
    componentDidMount() {
        this.initData()
    }
    render() {
        return (
            <View style={comStyle.container}>
                <TitleBar leftView={this.getBackView()} titleView={'该企业货源列表'}/>
                <MultiView status={this.state.loadingloadingStatusStatus} renderContentView={this.renderContentView}></MultiView>
            </View>

        );
    }
    renderContentView = () => {
        return (
            <View style={[comStyle.container]}>
                <PageClientFlatList
                    data={this.state.list}
                    isRefreshing={this.state.isRefreshing}
                    isSuccessGetMore={this.state.isSuccessAllData}
                    itemView={this.GoodItemView}
                    clientOnRefresh={this.clientOnRefresh}
                    getMoreClientList={this.getMoreClientList}
                    isShowEmpty={this.state.isShowEmpty}
                    numColumns={2}
                />
            </View>
        );
    }
    GoodItemView = (item, index) => {
        return (
            <View key={index} style={curstyles.ItemCard}>
                <ProductSourceItem data={item} onPressShare={this.props.onPressShare} onPress={this.navProductDetail}/>
            </View>
        )
    }


    initData = () => {
        this.apiGetProductList()
    }
    apiGetProductList = (data) => {
        let { pageIndex, pageLimit, code } = this.state
        let params = {
            pageIndex: pageIndex,
            pageLimit: pageLimit,
            storeCode: code,
            isChannel: 1,
            statuses: JSON.stringify([1])
        }

        if (this.state.categoryCode !== null) {
            params.categoryCode = this.state.categoryCode;
        }
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedProductTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 0;
        }
        api.productPage(params, this.productPageSuccess, this.productPageError);
    }
    productPageSuccess = (status, resultCode, message, data) => {
        this.setState({
            loadingStatus: 'content',
            isRefreshing: false,
        })
        if (data) {
            if (data.list.length > 0) {
                let tempData = this.state.isHandleRefresh ? data.list: [...this.state.list, ...data.list]
                this.setState({
                    list: tempData,
                    isHandleRefresh: false
                })
            } else {
                if (this.state.pageIndex > 1) {
                    this.setState({
                        isSuccessAllData: true
                    })
                } else {
                    this.setState({
                        isShowEmpty: true
                    })
                }
            }
        }

    }
    productPageError = (status, resultCode, message, data) => {
        this.setState({
            loadingStatus: 'content',
            isRefreshing: false,
            isGetMoreIng: false,
            isShowEmpty: true,
            isShowPageEmpty: true
        })
    }
    // data active
    getMoreClientList = () => {
        if (this.state.isRefreshing) return
        let tempIndex = this.state.pageIndex * 1 + 1
        this.setState({
            pageIndex: tempIndex,
            isHandleRefresh: false
        }, () => {
            this.apiGetProductList()
        })
    }
    clientOnRefresh = () => {
        if (this.state.isRefreshing) return
        this.setState({
            pageIndex: 1,
            isHandleRefresh: true
        }, () => {
            this.apiGetProductList()
        })
    }
    // routers
    navProductDetail = (data) => {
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

            // if (Platform.OS === 'ios') {
            //     this.props.navigation.push('GroupGoodsDetail', {data:data})
            // }else {
            //     this.openView('GroupGoodsDetail', {data:data})
            // }
        }
    }


}
const curstyles = StyleSheet.create({
    ItemCard: {
        width:Display.w1(165),
        margin: Display.w1(10)
    }
})

class ProductSourceItem extends Component<{}> {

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

        } else if (data.typeCode == 'deposit') {
            productTypeView = <View style={[styles.editLine, { borderColor: "#FFB74D", borderWidth:1, borderRadius: 4}]}>
                <View style={[styles.centerView, {backgroundColor: "#FFB74D", paddingRight:2, paddingLeft:2}]}>
                    <TextView style={{fontSize:10, color: "#ffffff"}}>订</TextView>
                </View>
                <TextView style={{fontSize:10, color: "#FFB74D", marginRight:2, marginLeft:2}}>定金商品</TextView>
            </View>;
        } else if (data.typeCode == 'logistics') {
            productTypeView = logisticsView;
            if (data.addressType && data.addressType == 'merchant') {
                productTypeView = serviceView;
            }
        } else if (data.typeCode == 'service') {
            productTypeView = serviceView;
        } else if (data.typceCode === 'estate') {
            productTypeView = <View style={[styles.editLine]}>
                <View style={[styles.centerView, {backgroundColor: global_mainColor.mainColor, width: Display.w1(16), height: Display.w1(16), borderRadius: Display.w1(8)}]}>
                    <TextView style={{fontSize:10, color: "#ffffff", textAlign: 'center', lineHeight: Display.w1(16)}}>定</TextView>
                </View>
                <TextView style={{fontSize:10, color: global_mainColor.mainColor, marginRight:2, marginLeft:2}}>定金商品</TextView>
            </View>;
        }

        return(
            <TouchableOpacity style={[{backgroundColor:"#ffffff",width:Display.w1(165),borderRadius: Display.w1(16)}]} activeOpacity={1}
                              onPress={press.onPress( ()=>{
                                  if (this.props.onPress) {
                                      this.props.onPress(this.props.data);
                                  }
                              } )}
            >
                <View>
                    {
                        fileArr[0] ?
                            <ImageCache width={Display.w1(165)} height={Display.w1(155)} style={{resizeMode:'cover'}} source={api.toSource(fileArr[0])}
                                        borderTopLeftRadius={8} borderBottomRightRadius={0} borderBottomLeftRadius={0} borderTopRightRadius={8}/>
                            :
                            <View style={{backgroundColor:"#eeeeee",borderTopLeftRadius:6, borderTopRightRadius:6,width:Display.w1(165),height:Display.w1(155)}}></View>
                    }
                </View>
                <ImageBackground style={{minHeight: Display.w1(135)}} source={require('../images/goodBg.png')}>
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
                            <Image style={{width:Display.w1(12), height:Display.w1(12)}} source={require('../../img/icon/stock.png')}/>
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

