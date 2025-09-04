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
    Dimensions,
    RefreshControl,
} from 'react-native';

import styles from "../../core/styles";
import api from "../../core/api";
import Display from "../../core/Display";
import NavView from "../../core/NavView";

import MultiView from "../../component/multiview";
import ButtonText from "../../component/ButtonText";
import TextView from "../../component/TextView";
import ImageCache from "../../component/ImageCache";
import * as util from "../../core/util";
import constant from "../../core/constant";
import {createMaterialTopTabNavigator} from "react-navigation";
import * as press from "../../core/press";
import MerchantsChannelRelevantOnSaleItem from "../MerchantsChannelRelevantOnSaleItem";
import NomalEmpty from "../../empty/NomalEmpty";
import SelfSellingGoodsItem from "../../pages/goodsManage/selfSell/SelfSellingGoodsItem";
import PageCategoryFlatList from "../../group/components/PageCategoryFlatList";
import LinearGradient from 'react-native-linear-gradient';

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;


class RelevantSelfSales extends NavView {

    constructor(props) {
        super(props);

        this.data = api.d.relevantData;
        this.permissionData = null
        this.refMap = {}
        this.storeCode = null;
        if (api.d.user && api.d.user.merchantCode) {
            this.storeCode = api.d.user.merchantCode;
        }

        this.state = {
            status: 'content',
            list: [],
            isRefreshing: false,
            typeCode: null,
            typeList: [],
            categoryCode: null
        }
        this.pageIndex = 1;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.typeCode = null;
        this.refShowMore = null;
    }

    componentDidMount() {
        this.loadEventTypeList()
        this.load()
    }

    componentWillUnmount() {
    }
    //上拉刷新
    _onRefresh() {
        if (this.state.isLoadMore) {
            return;
        }
        this.load();
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll = (event) => {
        if (this.isLoadMore || !this.more || this.state.isRefreshing) {
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if (y + height >= contentHeight - 20) {
            this.loadMore();
        }
    }

    _keyExtractor = (item, index) => {
        return "index" + index;
    }
    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
        );
    }

    topView = () => {
        var data = this.data;
        if (!data) {
            return null;
        }

        var stockTotalNum = 0;
        var imageArr = [];
        var fileArrJson = null;
        if (data.fileJson && data.fileJson.length > 0) {
            try {
                fileArrJson = JSON.parse(data.fileJson);
            } catch (e) {

            }
        }
        var fileArr = fileArrJson && fileArrJson.illustration ? fileArrJson.illustration : [];
        for (var i = 0; i < fileArr.length; i++) {
            if (util.isImage(fileArr[i])) {
                imageArr.push(fileArr[i]);
            }
        }

        var imageArrView = [];

        var fileArrLength = fileArr.length <= 3 ? fileArr.length : 3;
        for (var i = 0; i < fileArrLength; i++) {
            var marginL = i > 0 ? Display.w1(12) : 0;
            imageArrView.push(<TouchableOpacity key={i} style={{
                marginLeft: marginL,
                width: Display.w1(100),
                height: Display.w1(90)
            }}>
                <ImageCache width={Display.w1(100)} height={Display.w1(90)}
                            source={api.toSource(util.resizeImg(imageArr[i]))} borderRadius={4}/>
            </TouchableOpacity>);
        }
        return (
            <View style={[{backgroundColor: "#ffffff"}]}>
                <View style={[{
                    width: Display.w1(345),
                    padding: Display.w1(10),
                    marginTop: Display.w1(10),
                    marginLeft: Display.w1(15),
                    borderRadius: 6
                }]}>
                    <View style={[styles.line, {marginTop: Display.w1(10)}]}>
                        {
                            imageArrView
                        }
                    </View>
                    <TextView
                        style={{fontSize: 14, color: '#323232', marginTop: Display.w1(10), width: Display.w1(322)}}
                        ellipsizeMode={"tail"} numberOfLines={1}>{data.name}</TextView>
                    <View style={[styles.line, styles.middle, {marginTop: Display.w1(8)}]}>
                        <View style={{flex: 1}}>
                            <TextView style={{fontSize: 12, color: global_mainColor.mainColor}}>{'库存数：' + stockTotalNum}</TextView>
                        </View>
                        <TextView style={{fontSize: 12, color: '#a0a0a0'}}>{'已关联在售商品：' + data.onshelfNum}</TextView>
                    </View>
                </View>
                <View style={{width: constant.WINDOW.width, height: Display.w1(10), backgroundColor: "#f4f4f4"}}></View>
            </View>

        );
    }

    renderContentView = () => {
        let str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more && this.state.list.length > 0 ?
            <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> :
            <View style={[styles.centerView]}>
                {
                    this.state.list.length > 0 ?
                        <TextView style={[styles.fontNomal14, {padding: Display.w1(15)}]}>没有更多数据了</TextView> : null
                }
            </View>
        return (
            <View style={[styles.container, {backgroundColor: "#F6F6F6"}]}>

                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    // ListHeaderComponent={this.renderHeadrView}
                    keyExtractor={this._keyExtractor}
                    ListEmptyComponent={
                        <TouchableOpacity style={[styles.centerView]}>
                            {
                                !this.state.isRefreshing ?
                                    <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/> : null
                            }
                        </TouchableOpacity>
                    }
                    numColumns={2}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    ListFooterComponent={more}
                    onScroll={this._onScroll.bind(this)}
                />
            </View>
        );
    }
    flatListItem = (data) => {
        if (data) {
            let item = data.item
            let index = data.index
            return (
                <View key={index} style={{marginTop: Display.w1(15)}}>
                    {/*<MerchantsChannelRelevantOnSaleItem data={item}/>*/}
                    <SelfSellingGoodsItem
                        currentGoodStatusIndex={1}
                        permissionData={this.permissionData}
                        data={item}
                        onPress={this.reload}
                        ref={(ref) => {
                            this.refMap[index] = ref;
                        }}
                        onPressShowMore={() => {
                            this.showMore(index);
                        }}
                    />
                </View>
            )
        }
    }
    renderHeadrView = () => {
        return (
            <View style={{
                marginLeft: Display.w1(16),
                marginRight: Display.w1(16),
                marginTop: Display.w1(13),
                marginBottom: Display.w1(12)
            }}>
                <View style={{flexDirection: 'row', alignItems: 'center',}}>
                    {
                        this.renderEventTypeScrollView()
                    }
                    {
                        this.state.typeList.length > 2 ?
                            <TouchableOpacity activeOpacity={1}
                                              onPress={press.onPress(this.openAllTypes)}>
                                <LinearGradient colors={["rgba(255, 255, 255, 0)", "rgba(246, 247, 248, 1)"]}
                                                start={{x: 0, y: 0}} end={{x: 1, y: 0}}
                                                style={[styles.bottom, styles.center, {
                                                    height: Display.w1(28),
                                                    width: Display.w1(36)
                                                }]}>
                                    <Image style={{width: Display.w1(20), height: Display.w1(20)}}
                                           source={require('../../img/icon/allType.png')}/>
                                </LinearGradient>
                            </TouchableOpacity> : null
                    }

                </View>
            </View>

        )
    }
    renderEventTypeScrollView = () => {
        var arr = [];
        arr.push({name: '全部商品', code: null});

        for (let i = 0; i < this.state.typeList.length; i++) {
            let item = this.state.typeList[i];
            arr.push(item)
        }

        arr.push({name: '未分类', code: 0});

        return (
            <View>
                <PageCategoryFlatList
                    onRef={this.onRef}
                    changeEventType={this.changeEventType}
                    data={arr}
                    categoryCode={this.state.categoryCode}
                ></PageCategoryFlatList>
            </View>
        )
    }
    onRef = (ref) => {
        this.child = ref
    }

    // apis
    reload = () => {
        this.loadEventTypeList()
        this.load()
    }
    load = () => {
        if (!this.data) {
            return;
        }
        if (this.state.isRefreshing) {
            return;
        }
        this.setState({isRefreshing: true});
        this.pageIndex = 1;
        var merchantCode = null;
        if (api.d.user && api.d.user.merchantCode) {
            merchantCode = api.d.user.merchantCode;
        }
        if (this.data.permissionCode) {
            merchantCode = this.data.permissionCode
        }
        let params = {
            pageIndex: this.pageIndex,
            pageLimit: this.pageLimit,
            productCode: this.data.code,
            //sourceType:'self_sell',
            storeCode: merchantCode,
            statuses: JSON.stringify([1]),
            typeCodes: this.typeCode ? JSON.stringify([this.typeCode]) : null,
            // categoryCode: this.state.categoryCode
        };
        api.eventStorePage(params, this.loadSuccess, this.loadError);
    }

    loadMore = () => {
        if (!this.more) {
            return;
        }
        if (this.isLoadMore) {
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;
        var merchantCode = null;
        if (api.d.user && api.d.user.merchantCode) {
            merchantCode = api.d.user.merchantCode;
        }
        if (this.data.permissionCode) {
            merchantCode = this.data.permissionCode
        }
        var params = {
            pageIndex: this.pageIndex,
            pageLimit: this.pageLimit,
            productCode: this.data.code,
            //sourceType:'self_sell',
            statuses: JSON.stringify([1]),
            storeCode: merchantCode,
            typeCodes: this.typeCode ? JSON.stringify([this.typeCode]) : null,
            categoryCode: this.state.categoryCode
        }
        api.eventStorePage(params, this.loadSuccess, this.loadError);
    }

    loadSuccess = (status, resultCode, message, data) => {
        if (data) {
            var list = this.state.list;
            if (data && data.list) {
                if (data.index <= 1) {
                    list = data.list
                } else if (data.list.length) {
                    list = list.concat(data.list)
                }
            }

            this.pageIndex = data.index
            this.pageLimit = data.limit
            this.more = data.index < data.page
            this.isLoadMore = false;
            this.setState({list: list, isRefreshing: false})
        } else {
            this.more = false
            this.isLoadMore = false
            this.setState({isRefreshing: false})
        }
    }

    loadError = (status, resultCode, message, data) => {
        this.more = false;
        this.isLoadMore = false;
        this.setState({isRefreshing: false});
    }
    loadEventTypeList = () => {
        if (this.storeCode) {
            let params = {
                storeCode: this.storeCode,
                countEvent: 1,
                excludeEmpty: 0,
                statuses: JSON.stringify([1]),
                // sourceType: 'self_sell',
                productCode: this.data.code,
                typeCodes: null,
            }
            console.log(params)
            api.eventType_eventTypeListget(params, this.loadEventTypeListSuccess, this.loadEventTypeListError)
        }
    }

    loadEventTypeListSuccess = (status, resultCode, message, data) => {
        console.log('分类:', data)
        if (data && data.typeList) {
            let categoryCode = null
            if (data.typeList.length > 0) {
                if (this.state.categoryCode !== null) {
                    for (var i = 0; i < data.typeList.length; i++) {
                        if (this.state.categoryCode == data.typeList[i].code) {
                            categoryCode = data.typeList[i].code;
                            break
                        }
                    }
                }
            }
            this.setState({typeList: data.typeList, categoryCode: categoryCode});
        }
    }

    loadEventTypeListError = (status, resultCode, message, data) => {
    }
    // data active
    changeEventType = (code) => {
        this.setState({
            categoryCode: code
        }, () => {
            this.load()
        })
    }
    openAllTypes = () => {
        if (this.storeCode) {
            var params = {}
            params.storeCode = this.storeCode
            params.countEvent = 0
            params.excludeEmpty = 1
            params.statuses = JSON.stringify(this.state.statuses)
            params.sourceType = 'self_sell'
            this.openView('MerchantCardCategorySelectPage',
                {
                    merchantCode: this.storeCode,
                    onPressItemFunc: this.child.changeEventType,
                    eventTypeParams: params
                })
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
            this.refShowMore.hideShowMore()
        }
    }
}

export default RelevantSelfSales;
