/**
 *
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Dimensions,
    Easing,
    Animated,
    BackHandler,
    RefreshControl,
    FlatList,
    ScrollView,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    Modal,
    Platform
} from "react-native";

import LinearGradient from "react-native-linear-gradient";

import styles from "../core/styles";
import Display from '../core/Display';;
import constant from "../core/constant";
import api from "../core/api";
import press from "../core/press";

import MediaCardItem from "./MediaCardItem";
import TextView from "../component/TextView";
import NomalEmpty from "../empty/NomalEmpty"
import util from "../core/util";


/**
 * 名片商城列表弹窗
 */
class ClerkProductListPop extends Component<{}> {

    constructor(props) {
        super(props);

        this.state = {
            bShowAnimated: false,
            bHide: true,
            payCode: '',
            errorMessage: '',
            productList: [],
            typeList: [],    //分类list
            categoryCode: null,
            isRefreshing: false,
            isShowEmpty: false
        };

        //页面名字(必传)
        this.sceneRouteName = '';

        this.pageIndex = 1;
        this.pageLimit = 10;
        this.more = false;
        this.isRefreshing = false;
    }

    static defaultProps = {
        clerkData: null,
        callback: null,
        sceneRouteName: '',
    };

    props: {
        clerkData: any,
        callback: any,
        sceneRouteName: PropTypes.string,
    };

    show = () => {
        this.setState({ bHide: false });
        this.loadEventTypeList();
    }

    hide = () => {
        if (this.props.callback) {
            this.props.callback();
        }
    }

    componentDidUpdate() {
    }

    componentDidMount() {
        this.loadEventTypeList();
        this.loadData();
        BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);
    }
    componentWillUnmount() {
        BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
    }

    //分类列表
    loadEventTypeList = () => {
        if (this.props.clerkData) {
            var params = {};
            params.storeCode = this.props.clerkData.merchantCode;
            params.countEvent = 0;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.typeCodes = JSON.stringify(['inreward']);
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
            this.setState({ typeList: data.typeList, categoryCode: categoryCode });
        }
    }

    loadEventTypeListError = (status, resultCode, message, data) => {
    }

    changeEventType = (code) => {
       
        this.setState({ categoryCode: code }, () => {
            try {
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
                this.loadData();
            } catch (e) {}
        })
    }

    openAllTypes = () => {
        if (this.props.clerkData) {
            var params = {};
            params.storeCode = this.props.clerkData.merchantCode;
            params.countEvent = 0;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.productStatuses = JSON.stringify([1]);
            params.typeCodes = JSON.stringify(['inreward']);
            DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "MerchantCardCategorySelectPage", options: { merchantCode: this.props.clerkData.merchantCode, onPressItemFunc: this.changeEventType, eventTypeParams: params } });
        }
    }

    loadData = () => {
        if (this.props.clerkData) {
            if (this.isRefreshing) {
                return;
            }
            this.pageIndex = 1;
            var params = {};
            params.storeCode = this.props.clerkData.merchantCode;
            params.pageIndex = this.pageIndex;
            params.pageLimit = this.pageLimit;
            params.sortType = 'customize';
            params.sortOrder = 'asc';
            this.isRefreshing = true;
            if (this.state.categoryCode !== null) {
                params.categoryCode = this.state.categoryCode;
            }
            if (Platform.OS === "ios" && api.d.event_hidden == 1) {
                params.excludedProductTypeCodes = JSON.stringify(['virtual']);
                params.hidden = 1;
            }
            api.internalRewardEventPage(params, this.internalRewardEventPageSuccess, this.internalRewardEventPageError);
        }
    }

    loadMoreData = () => {
        if (this.props.clerkData) {
            if (!this.more) {
                return;
            }
            if (this.isLoadMore) {
                return;
            }
            this.pageIndex = this.pageIndex + 1;
            this.isLoadMore = true;

            var params = {};
            params.storeCode = this.props.clerkData.merchantCode;
            params.pageIndex = this.pageIndex;
            params.pageLimit = this.pageLimit;
            params.sortType = 'customize';
            params.sortOrder = 'asc';
            if (this.state.categoryCode !== null) {
                params.categoryCode = this.state.categoryCode;
            }
            if (Platform.OS === "ios" && api.d.event_hidden == 1) {
                params.excludedProductTypeCodes = JSON.stringify(['virtual']);
                params.hidden = 1;
            }
            api.internalRewardEventPage(params, this.internalRewardEventPageSuccess, this.internalRewardEventPageError);
        }
    }

    internalRewardEventPageSuccess = (status, resultCode, message, data) => {
        if (data) {
            var list = this.state.productList;
            if (data && data.list) {
                if (data.index <= 1) {
                    list = data.list;
                } else if (data.list.length) {
                    list = list.concat(data.list);
                }
            }
            this.pageIndex = data.index;
            this.pageLimit = data.limit;
            this.more = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({ productList: list });
        } else {
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
        }
        // 判断商品是否为空
        if (data && data.list.length === 0 && this.pageIndex <= 1) {
            this.setState({
                isShowEmpty: true
            })
        }
    } 
    internalRewardEventPageError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
    }

    onBackAndroid = () => {
        var scenes = api.d.scenes;
        if (scenes && scenes.length > 0) {
            if (scenes[scenes.length - 1].route.routeName == this.props.sceneRouteName) {
                this.hide();
            } else {
                return false;
            }
        }
        return true;
    };

    checkPinSuccess = (status, resultCode, pin, message, data) => {
    }
    checkPinError = (status, resultCode, message, data) => {
    }

    _keyExtractor = (item, index) => {
        return "index" + item.id
    }

    // 上拉刷新
    _onRefresh() {
        if (this.isLoadMore) {
            return
        }
        if (this.props.clerkData && this.props.clerkData.merchantCode != "temporary" && this.props.clerkData.status != 2) {
            this.loadEventTypeList()
            this.loadData()
        }

    }

    /**
     * scrollView滑动的时候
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
            if (this.props.clerkData && this.props.clerkData.merchantCode != "temporary" && this.props.clerkData.status != 2) {
                this.loadMoreData();
            }
        }
    }

    flatListItem = (data) => {

        var item = data.item;
        var isMine = false;
        if (this.props.clerkData && api.d.user && this.props.clerkData.userId == api.d.user.id) {
            isMine = true;
        }
        var parentUserId = null;
        var isParent = false;
        if (this.props.clerkData && this.props.clerkData.parentUserId) {
            parentUserId = this.props.clerkData.parentUserId;
            if (api.d.user && api.d.user.id == this.props.clerkData.parentUserId) {
                isParent = true;
            }
        }
        var clerk_node = '';
        if (this.props.clerkData && this.props.clerkData.userCode) {
            clerk_node = this.props.clerkData.userCode;
        }
        var role = 0;
        if (this.props.clerkData && this.props.clerkData.role) {
            role = this.props.clerkData.role;
        }

        if (item) {
            return (
                <MediaCardItem onPress={this.props.callback} data={item} clerk_node={clerk_node} isParent={isParent} isMineClerk={isMine} parentUserId={parentUserId} role={role} />
            )
        }
    }

    flatListCategoryItem = (data) => {
        var item = data.item
        if (item.code == null) {
            var bAllSelect = this.state.categoryCode === null
            return (
                <View style={[styles.center, { height: '100%' }]}>
                    <TouchableOpacity style={[styles.centerView, {
                        height: Display.w1(28), maxWidth: Display.w1(150), minWidth: Display.w1(72), marginRight: Display.w1(12), paddingLeft: Display.w1(10), paddingRight: Display.w1(10), borderRadius: 14,
                        backgroundColor: bAllSelect ? global_mainColor.mainColor : "#f4f4f4",
                    }]} onPress={press.onPress(this.changeEventType, null)}>
                        <TextView style={{ fontSize: 12, color: bAllSelect ? "#ffffff" : "#202020" }} numberOfLines={1}>全部商品</TextView>
                    </TouchableOpacity>
                </View>
            )
        } else {
            let bSelect = this.state.categoryCode == item.code
            return (
                <View style={[styles.center, { height: '100%' }]}>
                    <TouchableOpacity style={[styles.centerView, {
                        height: Display.w1(28), maxWidth: Display.w1(150), minWidth: Display.w1(72), paddingLeft: Display.w1(10), paddingRight: Display.w1(10), borderRadius: 14,
                        marginRight: Display.w1(12), backgroundColor: bSelect ? global_mainColor.mainColor : "#f4f4f4",
                    }]} onPress={press.onPress(this.changeEventType, item.code)}>
                        <TextView style={{ fontSize: 12, color: bSelect ? "#ffffff" : "#202020" }} numberOfLines={1}>{item.name}</TextView>
                    </TouchableOpacity>
                </View>
            )
        }
    }

    renderTypeScrollView = () => {
        var arr = [];
        arr.push({ name: '全部商品', code: null });

        for (var i = 0; i < this.state.typeList.length; i++) {
            let item = this.state.typeList[i];
            arr.push(item)
        }

        return (
            <FlatList
                horizontal={true} showsHorizontalScrollIndicator={false} style={{ marginRight: Display.w1(36) }}
                renderItem={this.flatListCategoryItem}
                keyExtractor={(item, index) => {
                    return "index" + index + 'code' + item.code;
                }}
                data={arr}
                ref={(ref) => {
                    if (ref) {
                        this.categoryScrollView = ref
                    }
                }}
            />
        );
    }

    topView = () => {
        let merchantName = this.props.clerkData && this.props.clerkData.merchantName ? this.props.clerkData.merchantName : "企业名称";
        return (
            <View style={{ width: constant.WINDOW.width - Display.w1(20) }}>
                <View style={[styles.line, { marginTop: Display.w1(15), marginLeft: Display.w1(15), backgroundColor: "#ffffff", height: Display.w1(48) }]}>
                    {/*<View style={[styles.line]}>*/}
                    {/*    <Image source={require("../img/card/qy.png")} style={{width:Display.w1(19),height:Display.w1(19)}}></Image>*/}
                    {/*</View>*/}
                    <View style={[styles.line, { marginLeft: Display.w1(5) }]}>
                        <TextView numberOfLines={1} style={[styles.fontBlueMin16, { width: Display.w1(120) }]}>{merchantName}</TextView>
                    </View>
                    <View style={[styles.flex]} />
                    <TouchableOpacity onPress={() => {
                        DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "GuideRealEstate", options: { code: this.props.clerkData.merchantCode, fromClerkStyle: true } });
                       // util.touchRouterWechat(this.props.clerkData.merchantCode,'home', { code: this.props.clerkData.merchantCode, fromClerkStyle: true });
                        if (this.props.callback) {
                            this.props.callback();
                        }
                    }}>
                        <View style={[styles.middle]}>
                            <Image source={require("../img/card/qyd.png")} style={{ width: Display.w1(76), height: Display.w1(28) }}></Image>
                        </View>
                    </TouchableOpacity>
                </View>
                {
                    this.state.typeList.length > 0 && this.props.clerkData && this.props.clerkData.merchantCode != "temporary" ?
                        <View style={[{ marginLeft: Display.w1(16), marginRight: Display.w1(16), height: Display.w1(57) }]}>
                            {this.renderTypeScrollView()}
                            <TouchableOpacity style={[styles.absolute, styles.center, { right: 0, height: Display.w1(57) }]} activeOpacity={1}
                                onPress={press.onPress(this.openAllTypes)}
                            >
                                <LinearGradient colors={["#ffffff00", "#ffffff"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                    style={[styles.bottom, styles.center, { height: Display.w1(28), width: Display.w1(56) }]}
                                >
                                    <Image style={{ width: Display.w1(20), height: Display.w1(20) }} source={require('../img/icon/allType.png')} />
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                        : null
                }
            </View>
        )

    }

    render() {
        const { isShowEmpty } = this.state
        let topView = this.topView();
        return (
            <View style={[styles.container, styles.middle,
            {
                borderTopLeftRadius: 6,
                borderTopRightRadius: 6, width: constant.WINDOW.width - Display.w1(20), paddingBottom: Display.w1(50), backgroundColor: '#ffffff', height: constant.WINDOW.height * 5 / 7
            }]}>
                {topView}
                <FlatList
                    style={{ backgroundColor: '#ffffff', flex: 1 }}
                    renderItem={this.flatListItem}
                    data={this.state.productList}
                    keyExtractor={this._keyExtractor}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    ListEmptyComponent={
                        <TouchableOpacity style={[styles.centerView]}>
                            {
                                isShowEmpty ?
                                    <NomalEmpty noticeString={'努力加载完成，但列表空空如也'} /> : null
                            }
                        </TouchableOpacity>
                    }
                />
            </View>
        );
    }
}
export default ClerkProductListPop;
