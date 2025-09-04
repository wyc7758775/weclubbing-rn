'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';

import {
    View, Image, TouchableOpacity, Platform, ListView, Dimensions, RefreshControl, ScrollView,
    DeviceEventEmitter, FlatList
} from 'react-native';
import styles from "./core/styles";
import NavView from './core/NavView';
import api from './core/api';
import Display from "./core/Display";
import TextView from "./component/TextView";
import ButtonText from "./component/ButtonText";
import * as press from "./core/press";
import MerchantDragonListItem from "./MerchantDragonListItem";
import Toast from "react-native-root-toast";
import constant from "./core/constant";
import StatusBar from "./component/StatusBar";
import StatusBarAndroid from "./component/StatusBarAndroid";
import TextInput from "./component/textinput";
import ShareMerchantProduct from "./ShareMerchantProduct";
import IndustryConstant from "./industry/IndustryConstant";
import storage from "./core/storage";
import NomalEmpty from "./empty/NomalEmpty";
import ShareModule from "./component/shareModule";
import Banner from './pages/merchantDragonList/renders/banner'
import LinearGradient from 'react-native-linear-gradient'
import { getRemendCode } from './pages/merchantDragonList/apis'


const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//企业接龙列表
class MerchantDragonList extends NavView {

    constructor(props) {
        super(props)

        this.typeCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.typeCode) {
            this.typeCode = this.props.navigation.state.params.typeCode;
        }
        this.tagCode = IndustryConstant.ROOT_TAG;
        if (this.props.navigation.state.params && this.props.navigation.state.params.tagCode) {
            this.tagCode = this.props.navigation.state.params.tagCode;
        }
        this.search = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.search) {
            this.search = this.props.navigation.state.params.search;
        }
        this.typeName = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.typeName) {
            this.typeName = this.props.navigation.state.params.typeName;
        }
        this.apple_event_hidden = 1;
        if (this.props.navigation.state.params && this.props.navigation.state.params.apple_event_hidden) {
            this.apple_event_hidden = this.props.navigation.state.params.apple_event_hidden;
        }

        // 推荐类型
        this.recommendType = 'default'
        this.recommendTitle = IndustryConstant.APP_SHORT_NAME + '推荐'
        if (this.props.navigation.state.params && this.props.navigation.state.params.recommendData) {
            let data = this.props.navigation.state.params.recommendData;
            try {
                let d = JSON.parse(data);
                if (d.title) {
                    this.recommendTitle = d.title;
                }
                if (d.recommend) {
                    this.recommendType = d.recommend;
                }
            } catch (e) {
            }
        }
        var typeCode = null;
        if (this.typeCode) {
            typeCode = [this.typeCode]
        }
        if (this.search) {
            typeCode = this.typeCode;
        }

        this.state = {
            selectTagIndex: 0,
            list: [],
            sortType: 'time', //distance/time
            productTypeCode: null,
            productTypeTag: 0,
            tagCodes: [],
            typeCode: typeCode ? typeCode : null,
            isEmptyList: false,
            topHeight: Display.w1(150),
            search: this.search ? this.search : '',
            bannerHeight: Display.w1(152),
            currentMerchantCode: '', // 长疮CODE
            categoryCode: null,
            isShowHeadHeightDiv: false
        }
        this.pageIndex = 1;
        this.pageLimit = 30;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.initTagList();
        this.screenH = constant.WINDOW.height;
        // api.load("merchantDragonList",this.loadLocalDragonList);
        // this.topHeight = Display.w1(150);

        // 加载缓存，按分类加载
        storage.getItem(
            "productList",
            (error, str) => {
                let data = null
                try {
                    if (str) {
                        data = JSON.parse(str)
                        this.setState({ list: data })
                    }
                } catch (e) {
                }
            }
        );

    }

    componentDidMount() {
        if (this.typeCode !== 'recommend') {
            this.load()
        }
    }

    componentWillUnmount() {
    }


    // 先拿本地数据
    loadLocalDragonList = () => {
        var arr = api.d.merchantDragonList;
        if (arr) {
            this.setState({ list: arr });
        }
    }
    // 菜单列表数据
    loadTagList = () => {
        api.taskTagMerchantList(this.infoTagsSuccess, this.infoTagsError);

    };

    save = (error) => {
        var tagList = api.d.tagMerchantList && api.d.tagMerchantList.subs ? api.d.tagMerchantList.subs : [];
        var list = [];
        list.push({ code: IndustryConstant.ROOT_TAG, name: '全部' });

        var selectTagIndex = 0;
        for (var i = 0; i < tagList.length; i++) {
            if (tagList[i].code != "official") {
                if (tagList[i].code == this.tagCode) {
                    selectTagIndex = i + 1;
                }
                list.push({ code: tagList[i].code, name: tagList[i].name });
            }
        }
        this.setState({ tagCodes: list, selectTagIndex: selectTagIndex, status: 'content' });
    }

    infoTagsSuccess = (status, resultCode, message, data) => {
        if (status == 200 && data) {
            api.save('tagMerchantList', data, this.save);
        } else {
            this.setState({ status: 'content' });
        }
    };

    infoTagsError = (status, resultCode, message, data) => {
        Toast.show("获取分类列表失败！", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        this.setState({ status: 'content' });
    };

    initTagList = () => {
        if (this.typeCode === 'recommend') {
            this.apiGetMerchantCode()
        } else {
            if (!api.d.tagMerchantList) {
                this.loadTagList()
                return
            }
            var tagList = api.d.tagMerchantList && api.d.tagMerchantList.subs ? api.d.tagMerchantList.subs : [];
            var list = [];
            list.push({ code: IndustryConstant.ROOT_TAG, name: '全部' });
            var selectTagIndex = 0;
            for (var i = 0; i < tagList.length; i++) {
                if (tagList[i].code != "official") {
                    if (tagList[i].code == this.tagCode) {
                        selectTagIndex = i + 1;
                    }
                    list.push({ code: tagList[i].code, name: tagList[i].name });
                }
            }
            this.state.tagCodes = list;
            this.state.selectTagIndex = selectTagIndex;
        }
    }
    apiGetMerchantCode = () => {
        getRemendCode({ variable: 'recommend.merchant.code' }, (status, resultCode, message, data) => {
            if (data) {
                this.setState({
                    currentMerchantCode: data
                })
                api.eventType_eventTypeListget({
                    countEvent: 0,
                    excludeEmpty: 1,
                    statuses: "[1]",
                    storeCode: data,
                    typeCodes: JSON.stringify(['original', 'universalRebate', 'inreward']),
                }, (status, resultCode, message, data) => {
                    if (data) {
                        // let tagList = api.d.tagMerchantList && api.d.tagMerchantList.subs ? api.d.tagMerchantList.subs : []
                        let list = [];
                        list.push({ code: IndustryConstant.ROOT_TAG, name: '全部' });
                        let selectTagIndex = 0;
                        for (let i = 0; i < data.typeList.length; i++) {
                            if (data.typeList[i].code != "official") {
                                if (data.typeList[i].code == this.tagCode) {
                                    selectTagIndex = i + 1;
                                }
                                list.push({ code: data.typeList[i].code, name: data.typeList[i].name });
                            }
                        }
                        this.setState({ tagCodes: list, selectTagIndex: selectTagIndex, status: 'content' }, () => {
                            this.apiGetSelfGoodList()
                        })
                    }
                })
            }
        })
    }

    apiGetSelfGoodList = () => {
        let params = {
            pageIndex: this.pageIndex,
            pageLimit: this.pageLimit,
            merchantCode: this.state.currentMerchantCode,
            storeCode: this.state.currentMerchantCode,
            typeCodes: JSON.stringify(['original', 'universalRebate', 'inreward']),
            categoryCode: this.state.categoryCode
        }

        if (this.state.productTypeCode == 'logistics') {
            params.addressType = 'user'
            params.productTypeCode = 'logistics'
        } else if (this.state.productTypeCode == 'service') {
            params.addressType = 'merchant'
            params.productTypeCodes = JSON.stringify(['logistics', 'service'])
        }
        params.excludedProductTypeCodes = JSON.stringify(['estate']);
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedProductTypeCodes = JSON.stringify(['virtual', 'estate']);
            params.hidden = 0;
        }
        console.log('获取商品列表参数:', params)
        api.eventFastHomePage(params, this.eventPageSuccess, this.eventPageError);
    }

    load = () => {
        if (this.isRefreshing) {
            return
        }
        this.isRefreshing = true
        this.pageIndex = 1
        this.setState({ status: 'loading', isEmptyList: false })
        let code = IndustryConstant.ROOT_TAG
        if (this.state.tagCodes[this.state.selectTagIndex] && this.state.selectTagIndex > 0) {
            code = this.state.tagCodes[this.state.selectTagIndex].code
        }
        var tagCodes = [code]
        var params = {}
        params.pageIndex = this.pageIndex
        params.pageLimit = this.pageLimit
        params.sortType = this.state.sortType
        if (this.state.productTypeCode == 'logistics') {
            params.addressType = 'user'
            params.productTypeCode = 'logistics'
        } else if (this.state.productTypeCode == 'service') {
            params.addressType = 'merchant'
            params.productTypeCodes = JSON.stringify(['logistics', 'service'])
        }

        if (this.state.sortType && this.state.sortType == 'time') {
            params.sortOrder = 'desc'
        }
        if (this.state.sortType && this.state.sortType == 'distance') {
            params.sortOrder = 'asc'
        }

        params.tagCodes = code ? JSON.stringify(tagCodes) : null
        params.lng = api.d.lng
        params.lat = api.d.lat
        params.keyword = this.state.search
        params.locationCityId = api.d.locationCity ? api.d.locationCity.id : null
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedProductTypeCodes = JSON.stringify(['virtual'])
            params.hidden = 1
        }
        console.log(params)
        if (this.typeCode && this.typeCode == "recommend") {
            params.recommendType = this.recommendType
            api.recommend_event_page(params, this.eventPageSuccess, this.eventPageError)
        } else {
            params.typeCodes = this.state.typeCode ? JSON.stringify(this.state.typeCode) : null
            api.eventFastPage(params, this.eventPageSuccess, this.eventPageError)
        }
    }

    loadMore = () => {
        if (!this.more) {
            return
        }
        if (this.isLoadMore) {
            return
        }
        this.pageIndex = this.pageIndex + 1
        this.isLoadMore = true
        let code = IndustryConstant.ROOT_TAG
        if (this.state.tagCodes[this.state.selectTagIndex] && this.state.selectTagIndex > 0) {
            code = this.state.tagCodes[this.state.selectTagIndex].code
        }
        let tagCodes = [code]
        let params = {
            pageIndex: this.pageIndex,
            pageLimit: this.pageLimit,
            sortType: this.state.sortType,
            tagCodes: code ? JSON.stringify(tagCodes) : null,
            lng: api.d.lng,
            lat: api.d.lat,
            keyword: this.state.search,
            locationCityId: api.d.city ? api.d.city.id : null
        }
        if (this.state.productTypeCode == 'logistics') {
            params.addressType = 'user'
            params.productTypeCode = this.state.productTypeCode;
        } else if (this.state.productTypeCode == 'service') {
            params.addressType = 'merchant'
            params.productTypeCodes = JSON.stringify(['logistics', 'service'])
        }

        if (this.state.sortType && this.state.sortType == 'time') {
            params.sortOrder = 'desc'
        }
        if (this.state.sortType && this.state.sortType == 'distance') {
            params.sortOrder = 'asc'
        }
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedProductTypeCodes = JSON.stringify(['virtual'])
            params.hidden = 1
        }
        if (this.typeCode && this.typeCode == "recommend") {
            params.recommendType = this.recommendType
            // params.recommendType = "default"
            api.recommend_event_page(params, this.eventPageSuccess, this.eventPageError)
        } else {
            params.typeCodes = this.state.typeCode ? JSON.stringify(this.state.typeCode) : null
            api.eventFastPage(params, this.eventPageSuccess, this.eventPageError)
        }
        this.setState({ status: 'loading', isEmptyList: false })
    }
    eventPageSuccess = (status, resultCode, message, data) => {
        console.log(data)
        if (this.tagCode) {
            for (var i = 0; i < this.state.tagCodes.length; i++) {
                if (this.state.tagCodes[i].code == this.tagCode) {
                    if (this.tagTopList) {
                        var params = {};
                        params.animated = true;
                        params.index = i;
                        params.viewPosition = 0;
                        this.tagTopList.scrollToIndex(params);
                        this.tagCode = null;
                    }
                }
            }
        }
        if (data) {
            let arrList = [];
            var list = this.state.list;
            if (data && data.list) {
                if (data.index <= 1) {
                    arrList = data.list;
                    //保存本地数据
                    storage.setItem(
                        "productList",
                        JSON.stringify(list),
                        (error) => {
                        }
                    );
                } else if (data.list.length) {
                    arrList = list.concat(data.list);
                }
            }
            this.pageIndex = data.index;
            //this.pageLimit = data.limit;
            this.more = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;
            var isEmptyList = arrList.length > 0 ? false : true;
            this.setState({ list: arrList, status: 'content', isEmptyList: isEmptyList });

            if (data.index < 1) {
                api.save('merchantDragonList', arrList, (error) => {
                });
            }

        } else {
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({ status: 'content' });
        }
    }
    eventPageError = (status, resultCode, message, data) => {
        console.log(message)
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({ status: 'content' });
    }
    // 刷新
    _onRefresh = () => {
        if (this.isLoadMore || this.isRefreshing) {
            return;
        }
        this.load();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll = (event) => {
        let y = event.nativeEvent.contentOffset.y
        if (y > 30) {
            this.titleHeadRef && this.titleHeadRef.setNativeProps({ backgroundColor: global_mainColor.mainColor })
        } else if (y > 2) {
            let color = global_mainColor.mainColor;
            let final = 255 / 30 * y;
            let tensix = final.toString(16);
            let transparent = color + tensix;
            this.titleHeadRef && this.titleHeadRef.setNativeProps({ backgroundColor: transparent })
        } else {
            this.titleHeadRef && this.titleHeadRef.setNativeProps({ backgroundColor: 'transparent' });
        }
        // 判断是否添加虚拟DIV的高度
        if (y >= (this.bannerHeight - this.HeadHeight)) {
            this.setState({
                isShowHeadHeightDiv: true
            })
            // if (this.headHeightDiv < this.HeadHeight ) {
            //     this.headHeightDiv = Display.w1(y - (this.bannerHeight - this.HeadHeight))
            // }
        } else {
            this.setState({
                isShowHeadHeightDiv: false
            })
        }
        if (this.isLoadMore || !this.more || this.isRefreshing) {
            return;
        }

        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if (y + height >= contentHeight - 20) {
            this.loadMore();
        }
    }

    btnSortType = (typeStr) => {
        this.state.sortType = typeStr;
        this.setState({ sortType: typeStr });
        this.load();
        if (this.flatListList) {
            this.flatListList.scrollToOffset({ y: 0, animated: true });
        }
    }
    dwSortType = (typeStr) => {
        if (this.state.productTypeCode == null && this.state.productTypeTag == 0) {
            this.setState({ productTypeCode: typeStr }, () => {
                this.typeCode === 'recommend' ? this.apiGetSelfGoodList() : this.load()
            })
            this.state.productTypeTag = 1;
        } else if (this.state.productTypeCode == typeStr && this.state.productTypeTag == 1) {
            this.setState({ productTypeCode: null }, () => {
                this.typeCode === 'recommend' ? this.apiGetSelfGoodList() : this.load()
            });
            this.state.productTypeTag = 0;
        } else if (this.state.productTypeCode != typeStr) {
            this.setState({ productTypeCode: typeStr }, () => {
                this.typeCode === 'recommend' ? this.apiGetSelfGoodList() : this.load()
            })
            this.state.productTypeTag = 1;
        }
        if (this.flatListList) {
            this.flatListList.scrollToOffset({ y: 0, animated: true });
        }
    }
    btnSortTag = (index) => {
        // 立即更新selectTagIndex
        this.state.selectTagIndex = index
        let list = []
        // 刷新FlatList
        for (let i = 0; i < this.state.tagCodes.length; i++) {
            list.push({ code: this.state.tagCodes[i].code, name: this.state.tagCodes[i].name, categoryCode: this.state.tagCodes[i].code })
        }
        this.setState({ selectTagIndex: index, tagCodes: list });

        if (this.tagTopList) {
            let params = {}
            params.animated = true
            params.index = index
            params.viewPosition = 0
            this.tagTopList.scrollToIndex(params)
        }
        if (this.typeCode === 'recommend') {
            this.setState({
                categoryCode: this.state.tagCodes[index].code
            }, () => {
                this.apiGetSelfGoodList()
            })
        } else {
            this.load()
        }
    }
    openDetail = (data) => {
        if (data) {
            this.openView('MerchantProduct', { data: data });
        }
    }
    _keyExtractor = (item, index) => {
        if (item && item.code) {
            return 'code' + item.code + "index" + index;
        } else {
            return "index" + index;
        }

    }

    onPressShare = (data) => {
        this.productData = data;
        this.setState({ shareShow: true });
    }

    _onLayout = (e) => {
        let { x, y, width, height } = e.nativeEvent.layout;
        //this.topHeight = height;
        this.setState({ topHeight: height });
    }
    _onContainLayout = (e) => {
        let { x, y, width, height } = e.nativeEvent.layout;
        this.screenH = height;
        //this.setState({topHeight:height});
    }
    // 1.分类列表
    flatListItem = (data) => {
        if (data) {
            var item = data.item;
            var marginLeft = data.index == 0 ? Display.w1(15) : Display.w1(20);
            if (data.index == this.state.selectTagIndex) {
                return <TouchableOpacity style={[styles.centerView, { marginLeft: marginLeft, height: Display.w1(36) }]}
                    onPress={press.onPress(this.btnSortTag, data.index)}>
                    <TextView style={{ fontSize: 14, color: global_mainColor.mainColor }}>{item.name}</TextView>
                    <View style={[styles.absolute, {
                        bottom: 0,
                        width: Display.w1(20),
                        height: Display.w1(4),
                        borderRadius: 5,
                        backgroundColor: global_mainColor.mainColor
                    }]} />
                </TouchableOpacity>
            } else {
                return <TouchableOpacity style={[styles.center, { marginLeft: marginLeft, height: Display.w1(36) }]}
                    onPress={press.onPress(this.btnSortTag, data.index)}>
                    <TextView style={{ fontSize: 14, color: '#37424D' }}>{item.name}</TextView>
                </TouchableOpacity>
            }
        }
    }
    // 2. 商品列表
    flatListItem1 = (data) => {
        if (data && data.item.isTop) {
            return this.cataryView()
        } else if (data && data.item.isShow) {
            return <View></View>
        }
        else if (data) {
            var item = data.item;
            return (
                <View key={data.index} style={{ marginTop: Display.w1(15), marginLeft: Display.w1(15) }}>
                    <MerchantDragonListItem data={item} onPressShare={this.onPressShare}
                        apple_event_hidden={this.apple_event_hidden} />
                </View>
            )
        }
    }
    _onHeadLayout = (e) => {
        let { x, y, width, height } = e.nativeEvent.layout;
        this.HeadHeight = height
    }
    _onBannerLayout = (e) => {
        let { x, y, width, height } = e.nativeEvent.layout;
        this.bannerHeight = height
    }
    headView = () => {
        var titleName = "精品购物";
        var typeColor = "#e18600";
        if (this.search) {
            var titleName = "搜索商品";
        } else if (this.typeCode) {
            if (this.typeCode == "universalRebate") {
                titleName = "全民赚佣";
                if (this.apple_event_hidden == 1 && Platform.OS === "ios") {
                    titleName = "精选好货";
                }
                typeColor = "#0058b1";
            } else if (this.typeCode == "recommend") {
                titleName = this.recommendTitle;
                typeColor = "#67047e";
            }
        }
        if (this.typeName) {
            titleName = this.typeName;
        }
        return (
            <View
                onLayout={this._onHeadLayout}
                ref={(ref) => {
                    this.titleHeadRef = ref
                }} style={[styles.absolute, { top: 0, width: '100%', zIndex: 1 }]}>
                <StatusBar />
                <StatusBarAndroid isWhite={true} />
                <View style={[styles.line, styles.middle, { height: Display.w1(46), marginRight: Display.w1(16) }]}>
                    <TouchableOpacity
                        onPress={() => {
                            this.exitView()
                        }}
                        style={[styles.line, styles.middle, {
                            paddingLeft: Display.w1(15),
                            paddingRight: Display.w1(20),
                            height: 44,
                        }]}>
                        <Image style={{ tintColor: "#ffffff", width: Display.w1(10), height: Display.w1(16) }}
                            source={require("./img/merchant/back.png")}></Image>
                    </TouchableOpacity>
                    <TextView style={[styles.fontWhiteTitle20]}>{titleName}</TextView>
                    <View
                        style={[styles.line, styles.centerView, {
                            marginLeft: Display.w1(20),
                            borderRadius: 30,
                            flex: 1,
                            height: Display.w1(28),
                            backgroundColor: "#f4f4f4a0"
                        }]}>
                        <Image source={require('./img/search.png')}
                            style={[{ marginLeft: Display.w1(15), width: 16, height: 16, tintColor: '#ffffff' }]} />
                        <View style={{ width: Display.w1(6) }}></View>
                        <TextInput
                            onChangeText={(content) => {
                                if (content == "" && this.state.search != "") {
                                    this.setState({ search: content }, () => {
                                        this.load();
                                    });
                                } else {
                                    this.setState({ search: content });
                                }
                            }}
                            placeholder="搜索商品..."
                            placeholderTextColor={"#ffffff"}
                            underlineColor="transparent"
                            value={this.state.search}
                            returnKeyType='search'
                            onSubmitEditing={(event) => {
                                this.load();
                            }}
                            style={{
                                height: 40,
                                fontSize: 14,
                                padding: 10,
                                flex: 1,
                                color: '#ffffff',
                            }} />
                    </View>
                </View>
            </View>
        )
    }
    BannerView = () => {
        return (
            <View onLayout={this._onBannerLayout}>
                <View style={[styles.absolute, { top: 0, left: 0, zIndex: -1, backgroundColor: 'pink', width: constant.WINDOW.width, height: Display.w1(250) }]}></View>
                <View style={[{ marginTop: Display.w1(70) }]}>
                    <Banner height={this.state.bannerHeight} />
                </View>
            </View>

        )
    }
    cataryView = () => {
        let typeColor = "#808080";
        return (
            <View onLayout={this._onLayout}>
                <View style={{height: this.state.isShowHeadHeightDiv? this.HeadHeight: 0}}></View>
                <View style={[styles.centerView, styles.line, { height: Display.w1(40), backgroundColor: 'white', width: constant.WINDOW.width, }]}>
                    <FlatList
                        ref={scrollView => this.tagTopList = scrollView}
                        renderItem={this.flatListItem}
                        data={this.state.tagCodes}
                        keyExtractor={this._keyExtractor}
                        removeClippedSubviews={true}
                        scrollEventThrottle={50}
                        horizontal={true}
                        showsHorizontalScrollIndicator={false}
                    />
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={press.onPress(this.openAllTypes)}>
                        <Image style={{ width: Display.w1(13), height: Display.w1(13), marginRight: Display.w1(16), marginLeft: Display.w1(16), tintColor: '#37424D' }}
                            source={require('./img/icon/allType.png')} />
                    </TouchableOpacity>
                </View>
                <View
                    style={[styles.line, styles.middle, {
                        paddingLeft: Display.w1(15),
                        marginBottom: Display.w1(10),
                        paddingTop: Display.w1(16),
                        paddingBottom: Display.w1(12),
                        backgroundColor: '#f4f4f4'
                    }]}>
                    <TouchableOpacity
                        onPress={press.onPress(this.btnSortType, 'time')}>
                        <TextView style={{
                            fontSize: this.state.sortType == 'time' ? 12 : 11,
                            color: this.state.sortType == 'time' ? '#000000' : typeColor
                        }}>时间最新</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={press.onPress(this.dwSortType, 'service')}>
                        <TextView style={{
                            marginLeft: Display.w1(30),
                            fontSize: this.state.productTypeCode == 'service' ? 12 : 11,
                            color: this.state.productTypeCode == 'service' ? '#000000' : typeColor
                        }}>到店商品</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ marginLeft: Display.w1(30) }}
                        onPress={press.onPress(this.dwSortType, 'logistics')}>
                        <TextView style={{
                            fontSize: this.state.productTypeCode == 'logistics' ? 12 : 11,
                            color: this.state.productTypeCode == 'logistics' ? '#000000' : typeColor
                        }}>物流商品</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        )
    }
    render() {
        let str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more && this.state.list.length > 0 ?
            <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore}
                label={str} /></View> : null;
        // 分享参数
        let title = this.productData && this.productData.title ? this.productData.title : "商品名称"
        let infoContent = this.productData && this.productData.description ? this.productData.description : "商品详情"
        let shareImg = '';
        if (this.productData && this.productData.fileJson) {
            try {
                let file = JSON.parse(this.productData.fileJson)
                shareImg = file.illustration[0]
            } catch (e) {
            }
        }
        let noData = <View style={[styles.centerView, { width: constant.WINDOW.width, padding: Display.w1(16) }]}>
            <TextView style={[styles.fontNomal14]}>没有更多数据了</TextView>
        </View>
        let tempList = this.state.list
        if (tempList[0] && tempList[0].isTop === undefined) {
            tempList = [...[{ isTop: true }, { isShow: true }], ...this.state.list]
        }
        return (
            <View onLayout={this._onContainLayout} style={[styles.container, { backgroundColor: "#f4f4f4" }]}>
                { this.headView()}
                <FlatList
                    ref={ref => this.flatListList = ref}
                    renderItem={this.flatListItem1}
                    data={tempList}
                    windowSize={15}
                    keyExtractor={this._keyExtractor}
                    ListHeaderComponent={this.BannerView}
                    ListFooterComponent={
                        !more && this.state.list.length > 0 ?
                            <View>{noData}</View> : <View>{more}</View>
                    }
                    ListEmptyComponent={
                        <TouchableOpacity style={[styles.centerView]}>
                            {
                                this.isRefreshing != true ?
                                    <NomalEmpty noticeString={"努力加载完成，但列表空空如也"} /> : null
                            }
                        </TouchableOpacity>
                    }
                    scrollEventThrottle={50}
                    stickyHeaderIndices={[1]}
                    numColumns={2}
                    columnWrapperStyle={{}}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                />
                {
                    this.state.shareShow && this.productData && this.productData.merchant ?
                        <ShareModule
                            titleString={title}
                            descriptionString={infoContent}
                            imgUrl={shareImg}
                            isShow={this.state.shareShow}
                            type={'shopProduct'}
                            data={this.productData}
                            bottomArray={['海报', '微信', '朋友圈', '链接']}
                            eventCode={this.productData.code}
                            activityType={this.productData.typeCode}
                            userId={this.productData.merchant.userId}
                            merchantCode={this.productData.merchant.code}
                            cancle={() => this.setState({ shareShow: false })} /> : null
                }
            </View>
        )
    }
    openAllTypes = () => {
        getRemendCode({ variable: 'recommend.merchant.code' }, (status, resultCode, message, data) => {
            console.log(data)
            if (data) {
                this.navCategorySelect(data)
            }
        })

    }
    navCategorySelect = (code) => {
        let params = {
            storeCode: code,
            countEvent: 0,
            excludeEmpty: 1,
            statuses: JSON.stringify([1]),
            // sourceType: 'self_sell'
        }
        this.openView('MerchantCardCategorySelectPage',
            {
                merchantCode: code,
                onPressItemFunc: this.changeEventType,
                eventTypeParams: params
            })
    }

    changeEventType = (e, data) => {
        console.log(data)
        console.log(this.state.tagCodes)
        // 立即更新selectTagIndex
        this.state.selectTagIndex = data.itemIndex + 1
        let list = []
        // 刷新FlatList
        for (let i = 0; i < this.state.tagCodes.length; i++) {
            list.push({ code: this.state.tagCodes[i].code, name: this.state.tagCodes[i].name })
        }
        this.setState({ selectTagIndex: data.itemIndex + 1, tagCodes: list, categoryCode: e }, () => {
            this.apiGetSelfGoodList()
        })

        if (this.tagTopList) {
            let params = {}
            params.animated = true
            params.index = data.itemIndex + 1
            params.viewPosition = 0
            this.tagTopList.scrollToIndex(params)
        }

    }
}

export default MerchantDragonList;
