'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';

import {
    View, Image, TouchableOpacity, Platform, ListView, Dimensions, RefreshControl, ScrollView,
    DeviceEventEmitter, FlatList
} from 'react-native';
import styles from "../../core/styles"
import NavView from '../../core/NavView'
import api from '../../core/api'
import Display from "../../core/Display"
import TextView from "../../component/TextView"
import ButtonText from "../../component/ButtonText"
import * as press from "../../core/press"
import MerchantDragonListItem from "../../MerchantDragonListItem"
import Toast from "react-native-root-toast"
import constant from "../../core/constant"
import StatusBar from "../../component/StatusBar"
import StatusBarAndroid from "../../component/StatusBarAndroid"
import TextInput from "../../component/textinput"
import IndustryConstant from "../../industry/IndustryConstant"
import storage from "../../core/storage"
import NomalEmpty from "../../empty/NomalEmpty"
import ShareModule from "../../component/shareModule"

const screenW = Dimensions.get('window').width
const screenH = Dimensions.get('window').height

// 企业接龙列表
class DragonList extends NavView {

    constructor(props) {
        super(props);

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

        //推荐类型
        this.recommendType = 'default';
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
            productTypeCode: null,
            productTypeTag: 0,
            tagCodes: [],
            typeCode: typeCode ? typeCode : null,
            isEmptyList: false,
            topHeight: Display.w1(150),
            search: this.search ? this.search : '',
        }
        this.pageIndex = 1;
        this.pageLimit = 30;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.initTagList();
        this.screenH = constant.WINDOW.height;
        //api.load("merchantDragonList",this.loadLocalDragonList);

        //this.topHeight = Display.w1(150);


        //加载缓存，按分类加载
        storage.getItem(
            "productList",
            (error, str) => {
                let data = null;
                try {
                    if (str) {
                        data = JSON.parse(str);
                        this.setState({list: data});
                    }
                } catch (e) {
                }
            }
        );

    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount() {
    }


    //先拿本地数据
    loadLocalDragonList = () => {
        var arr = api.d.merchantDragonList;
        if (arr) {
            this.setState({list: arr});
        }
    }

    loadTagList = () => {
        api.taskTagMerchantList(this.infoTagsSuccess, this.infoTagsError);
    };

    save = (error) => {
        var tagList = api.d.tagMerchantList && api.d.tagMerchantList.subs ? api.d.tagMerchantList.subs : [];
        var list = [];
        list.push({code: IndustryConstant.ROOT_TAG, name: '全部'});

        var selectTagIndex = 0;
        for (var i = 0; i < tagList.length; i++) {
            if (tagList[i].code != "official") {
                if (tagList[i].code == this.tagCode) {
                    selectTagIndex = i + 1;
                }
                list.push({code: tagList[i].code, name: tagList[i].name});
            }
        }
        this.setState({tagCodes: list, selectTagIndex: selectTagIndex, status: 'content'});
    }

    infoTagsSuccess = (status, resultCode, message, data) => {
        if (status == 200 && data) {
            api.save('tagMerchantList', data, this.save);
        } else {
            this.setState({status: 'content'});
        }
    };

    infoTagsError = (status, resultCode, message, data) => {
        Toast.show("获取分类列表失败！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status: 'content'});
    };

    initTagList = () => {
        if (!api.d.tagMerchantList) {
            this.loadTagList();
            return;
        }
        var tagList = api.d.tagMerchantList && api.d.tagMerchantList.subs ? api.d.tagMerchantList.subs : [];
        var list = [];
        list.push({code: IndustryConstant.ROOT_TAG, name: '全部'});
        var selectTagIndex = 0;
        for (var i = 0; i < tagList.length; i++) {
            if (tagList[i].code != "official") {
                if (tagList[i].code == this.tagCode) {
                    selectTagIndex = i + 1;
                }
                list.push({code: tagList[i].code, name: tagList[i].name});
            }
        }
        this.state.tagCodes = list;
        this.state.selectTagIndex = selectTagIndex;
        // this.setState({tagCodes:list, selectTagIndex:selectTagIndex});
    }

    load = () => {
        if (this.isRefreshing) {
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 1;
        this.setState({status: 'loading', isEmptyList: false});
        var code = IndustryConstant.ROOT_TAG;
        if (this.state.tagCodes[this.state.selectTagIndex] && this.state.selectTagIndex > 0) {
            code = this.state.tagCodes[this.state.selectTagIndex].code;
        }
        var tagCodes = [code];
        var params = {};
        params.pageIndex = this.pageIndex;
        params.pageLimit = this.pageLimit;
        if (this.state.productTypeCode == 'logistics') {
            params.addressType = 'user';
            params.productTypeCode = 'logistics';
        } else if (this.state.productTypeCode == 'service') {
            params.addressType = 'merchant';
            params.productTypeCodes = JSON.stringify(['logistics', 'service']);
        }

        params.sortType = "weight";
        params.sortOrder = 'desc';

        params.tagCodes = code ? JSON.stringify(tagCodes) : null;
        params.lng = api.d.lng;
        params.lat = api.d.lat;
        params.keyword = this.state.search;
        params.locationCityId = api.d.locationCity ? api.d.locationCity.id : null;
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedProductTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 1;
        }
        if (this.typeCode && this.typeCode == "recommend") {
            params.recommendType = this.recommendType;
            api.recommend_event_page(params, this.eventPageSuccess, this.eventPageError);
        } else {
            params.typeCodes = this.state.typeCode ? JSON.stringify(this.state.typeCode) : null;
            api.eventFastPage(params, this.eventPageSuccess, this.eventPageError);
        }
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
        var code = IndustryConstant.ROOT_TAG;
        if (this.state.tagCodes[this.state.selectTagIndex] && this.state.selectTagIndex > 0) {
            code = this.state.tagCodes[this.state.selectTagIndex].code;
        }
        var tagCodes = [code];
        var params = {};
        params.pageIndex = this.pageIndex;
        params.pageLimit = this.pageLimit;
        if (this.state.productTypeCode == 'logistics') {
            params.addressType = 'user';
            params.productTypeCode = this.state.productTypeCode;
        } else if (this.state.productTypeCode == 'service') {
            params.addressType = 'merchant';
            params.productTypeCodes = JSON.stringify(['logistics', 'service']);
        }
        params.tagCodes = code ? JSON.stringify(tagCodes) : null;
        params.lng = api.d.lng;
        params.lat = api.d.lat;
        params.keyword = this.state.search;
        params.locationCityId = api.d.city ? api.d.city.id : null;

        params.sortType = "weight";
        params.sortOrder = 'desc';

        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedProductTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 1;
        }
        if (this.typeCode && this.typeCode == "recommend") {
            params.recommendType = this.recommendType;
            // params.recommendType = "default";
            api.recommend_event_page(params, this.eventPageSuccess, this.eventPageError);
        } else {
            params.typeCodes = this.state.typeCode ? JSON.stringify(this.state.typeCode) : null;
            api.eventFastPage(params, this.eventPageSuccess, this.eventPageError);
        }
        this.setState({status: 'loading', isEmptyList: false});
    };

    eventPageSuccess = (status, resultCode, message, data) => {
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
            this.setState({list: arrList, status: 'content', isEmptyList: isEmptyList});

            if (data.index < 1) {
                api.save('merchantDragonList', arrList, (error) => {
                });
            }

        } else {
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status: 'content'});
        }
    };

    eventPageError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status: 'content'});
    };

    //刷新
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
        if (this.isLoadMore || !this.more || this.isRefreshing) {
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if (y + height >= contentHeight - 20) {
            this.loadMore();
        }
    }

    dwSortType = (typeStr) => {
        if (this.state.productTypeCode == null && this.state.productTypeTag == 0) {
            //this.state.productTypeCode = typeStr;
            this.setState({productTypeCode: typeStr}, this.load);
            this.state.productTypeTag = 1;
        } else if (this.state.productTypeCode == typeStr && this.state.productTypeTag == 1) {
            //this.state.productTypeCode = null;
            this.setState({productTypeCode: null}, this.load);
            this.state.productTypeTag = 0;
        } else if (this.state.productTypeCode != typeStr) {
            //this.state.productTypeCode = typeStr;
            this.setState({productTypeCode: typeStr}, this.load);
            this.state.productTypeTag = 1;
        }
        if (this.flatListList) {
            this.flatListList.scrollToOffset({y: 0, animated: true});
        }
    }

    btnSortTag = (index) => {
        //立即更新selectTagIndex
        this.state.selectTagIndex = index;
        var list = [];
        //刷新FlatList
        for (var i = 0; i < this.state.tagCodes.length; i++) {
            list.push({code: this.state.tagCodes[i].code, name: this.state.tagCodes[i].name});
        }
        this.setState({selectTagIndex: index, tagCodes: list});

        if (this.tagTopList) {
            var params = {};
            params.animated = true;
            params.index = index;
            params.viewPosition = 0;
            this.tagTopList.scrollToIndex(params);
        }
        this.load();
    }

    openDetail = (data) => {
        if (data) {
            this.openView('MerchantProduct', {data: data});
        }
    }

    _keyExtractor = (item, index) => {
        if (item && item.code) {
            return 'code' + item.code + "index" + index;
        } else {
            return "index" + index;
        }

    }

    flatListItem = (data) => {
        if (data) {
            var item = data.item;
            var marginLeft = data.index == 0 ? Display.w1(15) : Display.w1(35);
            if (data.index == this.state.selectTagIndex) {
                return <TouchableOpacity style={[styles.centerView, {marginLeft: marginLeft, height: Display.w1(36)}]}
                                         onPress={press.onPress(this.btnSortTag, data.index)}>
                    <TextView style={{fontSize: 14, color: '#ffffff'}}>{item.name}</TextView>
                    <View style={[styles.absolute, {
                        bottom: 0,
                        width: Display.w1(20),
                        height: Display.w1(4),
                        borderRadius: 5,
                        backgroundColor: "#ffffff"
                    }]}/>
                </TouchableOpacity>
            } else {
                return <TouchableOpacity style={[styles.center, {marginLeft: marginLeft, height: Display.w1(36)}]}
                                         onPress={press.onPress(this.btnSortTag, data.index)}>
                    <TextView style={{fontSize: 14, color: '#ffffff'}}>{item.name}</TextView>
                </TouchableOpacity>
            }
        }
    }

    onPressShare = (data) => {
        this.productData = data;
        this.setState({shareShow: true});
    }

    flatListItem1 = (data) => {
        if (data) {
            var item = data.item;
            return (
                <View key={data.index} style={{marginTop: Display.w1(15), marginLeft: Display.w1(15)}}>
                    <MerchantDragonListItem data={item} onPressShare={this.onPressShare}
                                            apple_event_hidden={this.apple_event_hidden}/>
                </View>
            );
        }
    }

    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        //this.topHeight = height;
        this.setState({topHeight: height});
    }


    _onContainLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.screenH = height;
        //this.setState({topHeight:height});
    }


    render() {
        var titleName = "精品购物";
        var source = require('../../img/merchant/boutique.png');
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
                source = require('../../img/merchant/wholeNation.png');
            } else if (this.typeCode == "recommend") {
                titleName = this.recommendTitle;
                source = require('../../img/merchant/weclubbing.png');
                typeColor = "#67047e";
            }
        }

        if (this.typeName) {
            titleName = this.typeName;
        }

        var arr1 = [];
        var arr2 = [];
        var tag = true;
        for (var i = 0; i < this.state.list.length; i++) {
            if (tag) {
                arr1.push(
                    <View key={i} style={{marginBottom: Display.w1(20)}}>
                        <MerchantDragonListItem data={this.state.list[i]}/>
                    </View>
                );
            } else {
                arr2.push(
                    <View key={i} style={{marginBottom: Display.w1(20)}}>
                        <MerchantDragonListItem data={this.state.list[i]}/>
                    </View>
                );
            }
            tag = !tag;
        }

        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more && this.state.list.length > 0 ?
            <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore}
                                                                     label={str}/></View> : null;

        //分享参数
        var title = this.productData && this.productData.title ? this.productData.title : "商品名称";
        var infoContent = this.productData && this.productData.description ? this.productData.description : "商品详情";
        var shareImg = '';
        if (this.productData && this.productData.fileJson) {
            try {
                var file = JSON.parse(this.productData.fileJson)
                shareImg = file.illustration[0];
            } catch (e) {
            }
        }

        let noData = <View style={[styles.centerView, {width: constant.WINDOW.width, padding: 8}]}>
            <TextView style={[styles.fontNomal14]}>没有更多数据了</TextView>
        </View>


        return (
            <View onLayout={this._onContainLayout} style={[styles.container, {backgroundColor: "#f4f4f4"}]}>
                <View onLayout={this._onLayout}>
                    <View style={[styles.absolute]}>
                        <Image source={source} style={[{width: constant.WINDOW.width, height: this.state.topHeight}]}/>
                    </View>
                    <StatusBar/>
                    <StatusBarAndroid isWhite={true}/>
                    <View style={[styles.line, styles.middle, {height: Display.w1(45), marginRight: Display.w1(15)}]}>
                        <TouchableOpacity onPress={() => {
                            this.exitView()
                        }} style={[styles.line, styles.middle, {
                            paddingLeft: Display.w1(15),
                            paddingRight: Display.w1(20),
                            height: 44,
                        }]}>
                            <Image style={{tintColor: "#ffffff", width: Display.w1(10), height: Display.w1(16)}}
                                   source={require("../../img/merchant/back.png")}></Image>
                        </TouchableOpacity>
                        <TextView style={[styles.fontWhiteTitle20]}>{titleName}</TextView>
                        <View style={[styles.line, styles.centerView, {
                            marginLeft: Display.w1(20),
                            borderRadius: 30,
                            flex: 1,
                            height: Display.w1(28),
                            backgroundColor: "#f4f4f4a0"
                        }]}>
                            <Image source={require('../../img/search.png')}
                                   style={[{marginLeft: Display.w1(15), width: 16, height: 16, tintColor: '#ffffff'}]}/>
                            <View style={{width: Display.w1(6)}}></View>
                            <TextInput
                                onChangeText={(content) => {
                                    if (content == "" && this.state.search != "") {
                                        this.setState({search: content}, () => {
                                            this.load();
                                        });
                                    } else {
                                        this.setState({search: content});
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
                                }}/>
                        </View>

                    </View>
                    {/*<TitleBar backgroundColor={"transparent"} dividerHeight={0} rightView={rightView} leftView={this.getBackView()} titleView={titleName}/>*/}
                    <View style={[styles.center, {height: Display.w1(40)}]}>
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
                    </View>
                    <View style={[styles.line, styles.middle, {
                        height: Display.w1(30),
                        paddingLeft: Display.w1(15),
                        marginBottom: Display.w1(10)
                    }]}>
                        <TouchableOpacity onPress={press.onPress(this.dwSortType, 'service')}>
                            <TextView style={{
                                fontSize: 14,
                                color: this.state.productTypeCode == 'service' ? typeColor : '#ffffff'
                            }}>到店商品</TextView>
                        </TouchableOpacity>
                        <TouchableOpacity style={{marginLeft: Display.w1(30)}}
                                          onPress={press.onPress(this.dwSortType, 'logistics')}>
                            <TextView style={{
                                fontSize: 14,
                                color: this.state.productTypeCode == 'logistics' ? typeColor : '#ffffff'
                            }}>物流商品</TextView>
                        </TouchableOpacity>
                    </View>
                </View>
                <FlatList
                    ref={ref => this.flatListList = ref}
                    renderItem={this.flatListItem1}
                    data={this.state.list}
                    windowSize={15}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent={
                        !more && this.state.list.length > 0 ?
                            <View>{noData}</View> : <View>{more}</View>

                    }
                    ListEmptyComponent={
                        <TouchableOpacity style={[styles.centerView]}>
                            {
                                this.isRefreshing != true ?
                                    <NomalEmpty noticeString={"努力加载完成，但列表空空如也"}/> : null
                            }

                        </TouchableOpacity>
                    }
                    scrollEventThrottle={50}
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
                            cancle={() => this.setState({shareShow: false})}/>: null
                }


            </View>
        );
    }

}

export default DragonList;
