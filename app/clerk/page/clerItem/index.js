
import React, { Component } from 'react';
import NavView from "../core/NavView";
import press from "../core/press";
import {
    View,
    Dimensions,
    ListView,
    Image,
    TouchableOpacity,
    Linking,
    FlatList,
    Platform,
    RefreshControl,
    DeviceEventEmitter,
    ImageBackground,
    PanResponder,
    Animated,
    ScrollView,
    StyleSheet,
    Text, Clipboard, SafeAreaView
} from "react-native";
import styles from "../core/styles"
import TitleBar from "../component/TitleBar"
import MultiView from "../component/multiview"
import Display from "../core/Display"
import TextView from "../component/TextView"
import Toast from "react-native-root-toast"
import ImageCache from "../component/ImageCache"
import api from "../core/api"
import WorkDetail from "./WorkDetail"
import { captureRef } from "react-native-view-shot"
import constant from "../core/constant"
import ButtonText from "../component/ButtonText"
import MerchantClerkProductItem from "./MerchantClerkProductItem"
import AnimatedTopView from "../component/AnimatedTopView"
import util from "../core/util"
import ImageRatate from "./ImageRatate"
import ArrowUp from "../component/ArrowUp"
import ArrowDown from "../component/ArrowDown"
//import AnalyticsUtil from "../AnalyticsUtil"
import StatusBarTextColor from "../StatusBarTextColor"
import ShareInvitationStaff from "../ShareInvitationStaff"
import ArrowLeft from "../component/ArrowLeft"
import NomalEmpty from "../empty/NomalEmpty"
import color from "../component/multiview/color"
import ShareModule from "../component/shareModule"
import { templateByTypeToBusiness, templateFontColor } from './detail/util'
import ButtonSubmit from "../component/ButtonSubmit";
/**
 * 吴雨村 in 2020/10/27
 */
import CardPop from './edite/components/pop'
import constants from '../component/multiview/constants';
import AnimationAshak from './detail/componet/AnimationAshak'
import { getCountByParentUser, putTopInNews, cancelShowNewInClerk } from './detail/apis/index'
import MerchantNewsItem from '../merchantNews/MerchantNewsItem'
import { createMaterialTopTabNavigator, createAppContainer} from 'react-navigation'
import ProductList from '../clerk/page/clerItem/renders/productList'
import ClerkInfo from '../clerk/page/clerItem/renders/clerkInfo'

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

const subPageNameArrIndex = { 'WorkSequenceDragon': 0, "WorkDetail": 1 }
/**
 * 商务智能名片
 * author lhf
 * date 2019-12-18 11:23:50
 */

class WorkCard extends NavView {

    static defaultProps = {
        stickyHeaderY: -1,
        stickyScrollY: new Animated.Value(0)
    }

    // 初始化定义
    constructor(props) {
        super(props)
        const navigationParams = this.props.navigation.state.params
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 })
        this.id = ""
        this.merchantCode = ""
        this.groupId = ""
        this.isMind = true
        let isLoginUserCompany = false
        let isPreLook = false
        let merchantInfo = null
        let userId = ''
        let currentTime = null
        console.log('workCard-你都传的啥啊:', navigationParams)
        if (navigationParams) {
            this.id = navigationParams.id || (navigationParams.data && navigationParams.data.id) || ''
            this.merchantCode = navigationParams.merchantCode || (navigationParams.data && navigationParams.data.merchantCode) || ''
            this.groupId = (navigationParams.data && navigationParams.data.groupId) || navigationParams.groupId || ''
            if (navigationParams.isMinde != null && navigationParams.isMinde != undefined) {
                this.isMinde = navigationParams.isMinde
            }
            isLoginUserCompany = navigationParams.isLoginUserCompany || (navigationParams.data && navigationParams.data.isLoginUserCompany) || false
            isPreLook = !!navigationParams.isPreLook
            merchantInfo = navigationParams.merchantInfo
            userId = navigationParams.userId || (navigationParams.data && navigationParams.data.userId) || (navigationParams.merchantInfo && navigationParams.merchantInfo.userId) || ''
            currentTime = navigationParams.currentTime || ''
        }

        this.state = {
            status: 'init',
            tabnum: 0,
            isRefreshing: false,
            shareShow: false,
            shareData: "",
            istab: true,
            id: this.id,
            userId: userId,
            merchantCode: this.merchantCode ? this.merchantCode : "",
            shareClerkShow: false,
            dataList: [],
            browList: [], // 浏览
            merchantData: [], // 商家信息
            brownum: 0,
            productList: [], // 商品列表
            typeList: [], // 分类list
            categoryCode: null,
            showLine: false, // 编辑删除
            isShowAll: false,
            shareInvitation: false,
            stickyLayoutY: 0, // author: 韦斌
            isLoginUserCompany: isLoginUserCompany, // 判断是否是自己的企业
            isPreLook: isPreLook, // 是否是编辑过来预览的
            isCardPop: false,
            merchantInfo: merchantInfo, // 预览的时候用于保存的
            countParent: '0', // 旗下精英人数
            numColumns: 2,
            isNoMoreProduct: false, // 是否还有更多的商品，true没有更多的商品
            skip: 0, limit: 5,
            news: [],
            isHasPermission: false, // 是否欧权限操作名片
            isHandleRefresh: false, // 是否是下载刷新的
            currentNewId: null, // 当前选择的动态ID
            currentTime: currentTime, // 当前时间
            isFlatList: false
        }
        this.refArr = [];
        for (let index in subPageNameArrIndex) {
            this.refArr.push(index);
        }

        // 加载列表要的参数
        this.pageIndex = 1
        this.pageLimit = 10
        this.more = false
        this.isLoadMore = false
        this.isRefreshing = false
        this.screenW = Dimensions.get('window').width
        this.screenH = Dimensions.get('window').height

        this.bottom = Display.w1(Platform.OS === 'ios' && this.screenH > 700 ? 160 : 130)
        if (api.d.MerchantClertInvateBtnY != null && api.d.MerchantClertInvateBtnY != undefined) {
            this.bottom = api.d.MerchantClertInvateBtnY;
        }
    }
    /**
    * 三个类型功能页面：1、商务名片 2、贺卡 3、视频
    * 有两种可能：1. 查看 2. 预览
    * 功能点：1、都是不可编辑 2、预览多出来一个返回编辑和直接保存的功能
    * 所以说我现在只需要多一家一层判断是从保存点击过来的还是从预览过来的就行来。如果是保存过来的直接就是越来的逻辑。如果是预览过来的就出现我新写的逻辑。
    * 新的逻辑就是两个点：1、商家的信息展示部分 2、商品的信息接口
    * 前者可以通过上一个页面传过来，后者就还是要通过传过来的merchantCode来获取
    */

    componentDidMount() {
        const { isPreLook } = this.state
        this.isPermission() // 判断用户进来的权限哦
        if (isPreLook) {
            this.setState({
                status: 'content',
                dataList: this.props.navigation.state.params.data
            })
            if (this.props.navigation.state.params.data.merchantCode) {
                this.loadEventTypeList()
                this.loadProductEvent()
            }
        } else {
            this.load()

        }
        this.apiGetCountByParentUser()
        // 名片查看次数数据采集
        if (this.state.id) {
            api.setClerkCollect({ targetId: this.state.id });
        }
    }
    componentWillMount() {
        this._panResponder = PanResponder.create({
            // 要求成为响应者,外部封装一层解决手势冲突
            onStartShouldSetPanResponder: (evt, gestureState) => true,
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onMoveShouldSetPanResponder: (evt, gestureState) => true,
            onMoveShouldSetPanResponderCapture: (evt, gestureState) => true,
            onPanResponderTerminate: (evt, gestureState) => {
                if (this.refFlatList) {
                    this.refFlatList.setNativeProps({
                        scrollEnabled: true
                    }
                    );
                }
                if (this.refReshControl && Platform.OS === 'android') {
                    this.refReshControl.setNativeProps({
                        enabled: true
                    }
                    );
                }
                api.save('MerchantClertInvateBtnY', this.bottom);
            },

            onShouldBlockNativeResponder: (evt, gestureState) => {
                return true;
            },
            onPanResponderGrant: (evt, gestureState) => {
                this.lastDy = 0;
                this.touchState = false;
                if (this.refFlatList) {
                    this.refFlatList.setNativeProps({
                        scrollEnabled: false
                    }
                    );
                }
                if (this.refReshControl && Platform.OS === 'android') {
                    this.refReshControl.setNativeProps({
                        enabled: false
                    }
                    );
                }
            },
            onPanResponderMove: (evt, gestureState) => {
                if (this.refInvateBtn) {
                    let titleHeight = Platform.OS === 'ios' ? util.iphoneStatusBarHeight() : Display.w(StatusBarTextColor.BAR_HEIGHT);
                    let newBottom = this.bottom - (gestureState.dy - this.lastDy);
                    //不超出顶部
                    if (this.screenH - newBottom - Display.w1(70) - titleHeight < 0) {
                        return;
                    }
                    //不超出底部
                    if (newBottom < 0) {
                        return;
                    }
                    this.bottom = newBottom;

                    this.refInvateBtn.setNativeProps({
                        style: { bottom: this.bottom }
                    }
                    );
                    this.lastDy = gestureState.dy;
                }
                // 如果累计的移动距离小于5 则表示没移动
                if (gestureState.dy < 5 && gestureState.dy > -5) {
                    this.touchState = false;
                } else {
                    this.touchState = true;
                }
            },
            onPanResponderTerminationRequest: (evt, gestureState) => true,
            onPanResponderRelease: (evt, gestureState) => {
                if (this.refFlatList) {
                    this.refFlatList.setNativeProps({
                        scrollEnabled: true
                    }
                    );
                }
                if (this.refReshControl && Platform.OS === 'android') {
                    this.refReshControl.setNativeProps({
                        enabled: true
                    }
                    );
                }
                //点击操作
                if (!this.touchState) {
                    this.btnInvateSalesMan()
                }
                api.save('MerchantClertInvateBtnY', this.bottom);
            }
        });
    }
    componentWillUnmount() {

    }
    // apis

    // 兼容代码，防止没有传头部高度
    _onLayout = (event) => {
        this.setState({
            stickyLayoutY: event.nativeEvent.layout.y,
        });
    }

    btnInvateSalesMan = () => {
        if (this.state.dataList && this.state.dataList.merchantStatus == 3) {
            if (this.state.dataList.merchantCode && api.d.user.merchantCode && this.state.dataList.merchantCode == api.d.user.merchantCode) {
                DeviceEventEmitter.emit('showPastDuePay');
            } else {
                Toast.show('企业已过期，部分功能暂时无法使用！');
            }
        } else {
            let clerkStatus = util.clerkStatus(this.state.dataList);
            if (!clerkStatus.accept) {
                if (clerkStatus.discript) {
                    Toast.show(clerkStatus.discript + "，不能分享邀请", { duration: Toast.durations.SHORT, position: Toast.positions.CENTER });
                } else {
                    Toast.show("名片状态失效，不能分享邀请", { duration: Toast.durations.SHORT, position: Toast.positions.CENTER });
                }
                return;
            }

            this.setState({ shareInvitation: true });
        }
    }

    // 获取数据
    load = () => {
        if (this.state.id) {
            this.setState({ status: 'loading' });
            api.clerk_info(this.state.id, this.loadSuccess, this.loadError);
        }
    }

    loadSuccess = (status, resultCode, message, data) => {
        console.log('听说我是直接拉取的数据：', data)
        if (data && data != null && data != "-1" && data != undefined) {
            this.setState({ status: 'content', dataList: Object.assign({}, data, { isLoginUserCompany: this.state.isLoginUserCompany }) })
            //this.loadbrow();//获取浏览人数
            if (data.merchantCode != "temporary") {
                this.merchantCode = data.merchantCode;
                this.setState({ merchantCode: data.merchantCode });
            }
            if (data.merchantCode && data.merchantCode != "temporary" && data.status != null && data.status != undefined && data.status != 2) {
                this.loadEventTypeList();
                this.loadProductEvent();

            }
            if (this.state.merchantCode) {
                api.merchantInfo(this.state.merchantCode, this.merchantInfoSuccess, this.loadError);
            } else if (data.merchantCode != "temporary" && data.status != 2) {
                api.merchantInfo(data.merchantCode, this.merchantInfoSuccess, this.loadError);
            }
        } else if (data == "-1") {
            Toast.show("该名片已删除", { duration: Toast.durations.SHORT, position: Toast.positions.CENTER });
            this.exitView()
        }
    }
    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({ merchantData: data });
        }
    }
    loadError = (status, resultCode, message, data) => {
        this.setState({ status: 'content' });
    };
    // 获取浏览数据数据
    loadbrow = () => {
        if (this.state.id) {
            this.setState({ status: 'loading' });
            api.clerk_brow_records(this.state.id, this.browSuccess, this.loadError);
        }

    };
    browSuccess = (status, resultCode, message, data) => {
        this.setState({ status: 'content' });
        if (data && data != null && data != undefined) {
            this.setState({ browList: data, brownum: data.length });
        }
    }

    //拨打电话
    callPhone = (phone) => {
        if (phone) {
            Linking.canOpenURL("tel:" + phone).then(supported => {
                if (supported) {
                    return Linking.openURL("tel:" + phone);
                }
            }).catch((err) => {
            });
        }
    }
    shareProduct = (data) => {
        this.setState({ shareShow: !this.state.shareShow, shareData: data });
    }
    // 点击事件 num== 0 收藏，1 分享，2商品列表，3 名片详情
    onClick = (num) => {
        const { isPreLook } = this.state
        if (num == 0) {
            Toast.show("不能收藏自己的名片哦", { duration: Toast.durations.SHORT, position: Toast.positions.CENTER });
        } else if (num == 1) {

            if (isPreLook) return
            this.shareClerkView()
        } else if (num == 2) {
            this.setState({ tabnum: 0, istab: true, numColumns: 2 })
        } else if (num == 3) {
            this.apiGetMerchantNews() // 获取动态列表
            this.setState({ tabnum: 1, istab: false, numColumns: 1 })
        } else if (num == 4) {
            if (isPreLook) return
            //直播跳转
            let d = this.state.dataList
            if (d && d.merchantUserId && d.merchantCode) {
                util.QueryEnterpriseLiveBroadcastList(d, 1)
            }
        }
    }

    // 分享前截图作为卡片
    shareClerkView = () => {
        let clerkStatus = util.clerkStatus(this.state.dataList);
        if (!clerkStatus.accept) {
            if (clerkStatus.discript) {
                Toast.show(clerkStatus.discript + "，暂不能分享", { duration: Toast.durations.SHORT, position: Toast.positions.CENTER });
            } else {
                Toast.show("名片状态失效，暂不能分享", { duration: Toast.durations.SHORT, position: Toast.positions.CENTER });
            }
            return;
        }
        let name = "";
        if (this.state.dataList) {
            if (this.state.dataList.merchantShortName && this.state.dataList.merchantShortName.length > 0 && this.state.dataList.name) {
                name = this.state.dataList.merchantShortName + " " + this.state.dataList.name;
            } else if (this.state.dataList.merchantName && this.state.dataList.merchantName.length > 0 && this.state.dataList.name) {
                name = this.state.dataList.merchantName + " " + this.state.dataList.name;
            } else if (this.state.dataList.company && this.state.dataList.company.length > 0 && this.state.dataList.name) {
                name = this.state.dataList.company + " " + this.state.dataList.name;
            }
        }
        if (name) {
            this.clerkShareName = name + "的名片，请惠存";
        } else {
            this.clerkShareName = "这是我的名片，请惠存";
        }
        //先默认一张商家图片
        this.clerkImgUrl = this.state.dataList && this.state.dataList.merchantBgUrls && this.state.dataList.merchantBgUrls.length > 0 ? this.state.dataList.merchantBgUrls[0] : "";
        if (this.clerkView) {
            captureRef(this.clerkView, {
                format: "png",
                quality: 0.8,
                result: "tmpfile",
                width: 200,
                height: 160,
                snapshotContentContainer: false,
            }).then(
                (uri) => {
                    if (Platform.OS === 'ios') {
                        this.clerkImgUrl = 'file:///' + uri;
                    } else {
                        this.clerkImgUrl = uri;
                    }
                    if (this.workDetail) {
                        this.workDetail.submitBlessing();
                    } else {
                        this.setState({ shareClerkShow: true });
                    }

                }
            ).catch(
                (error) => {
                    if (this.workDetail) {
                        this.workDetail.submitBlessing();
                    } else {
                        this.setState({ shareClerkShow: true });
                    }
                }
            );
        }
    }
    // 测量高度
    _onLayout = (e) => {
        let { x, y, width, height } = e.nativeEvent.layout;
        this.screenH = height;
        this.width = width
    }
    // 删除名片

    deleteClerk = () => {
        this.setState({ showLine: false });
        util.AlertDialog("提示", "是否要删除该名片", this.confirmDel);
    }
    confirmDel = () => {
        if (this.state.dataList) {
            this.setState({ status: 'loading' })
            // if (this.state.dataList.merchantCode === "temporary") {
            //     // 删除临时名片
            //     if (api.d.user && this.state.dataList.userId == api.d.user.id) {
            //         api.clerk_temporary_delete(this.id, api.d.user.id, this.state.dataList.merchantCode, this.delSuccess, this.delError);
            //     }
            // } else {
            //     api.clerk_apply_merchant_del(this.id, this.state.dataList.merchantCode, this.delSuccess, this.delError);
            // }
            api.clerk_apply_merchant_del(this.id, this.state.dataList.merchantCode, this.delSuccess, (status, resultCode, message, data) => {
                this.setState({ status: 'content' })
                DeviceEventEmitter.emit("MerchantClerkDel")
                this.exitView()
                Toast.show("删除失败，" + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            })
        }
    }
    delSuccess = (status, resultCode, message, data) => {
        this.setState({ status: 'content' })
        Toast.show("删除成功", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        DeviceEventEmitter.emit("MerchantClerkDel")
        this.exitView()
        util.leaveGroupManager(this.groupId)
    }
    delError = (status, resultCode, message, data) => {
    }
    showList = () => {
        const { isPreLook } = this.state
        if (isPreLook) return
        if (this.state.showLine) {
            if (this.animateLineView) {
                this.animateLineView.destory();
            }
            this.setState({ showLine: !this.state.showLine });
        } else {
            this.setState({ showLine: !this.state.showLine });
        }
    }
    editClerk = () => {
        this.setState({ showLine: false })
        // this.changeView("MerchantClertEdit", { data: this.state.dataList });
        this.changeView("SelectCardTemplate", { data: this.state.dataList })
    }
    openQrCode = () => {
        this.setState({ showLine: false });
        DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "MerchantClerkQrcode", options: { data: this.state.dataList } });

    }
    IMCollection = () => {
        this.setState({ showLine: false });
        // 操作埋点
        //AnalyticsUtil.eventCount('card_collection');

        this.openView("MerchantClerkFavorite");
    }
    // 分类列表
    loadEventTypeList = () => {
        if (this.merchantCode) {
            let params = {};
            params.storeCode = this.merchantCode;
            params.countEvent = 0;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.productStatuses = JSON.stringify([1]);
            params.typeCodes = JSON.stringify(['inreward']);
            api.eventType_eventTypeListget(params, this.loadEventTypeListSuccess, this.loadEventTypeListError);
        }
    }

    loadEventTypeListSuccess = (status, resultCode, message, data) => {
        if (data && data.typeList) {
            let categoryCode = null;
            if (data.typeList.length > 0) {
                if (this.state.categoryCode !== null) {
                    for (let i = 0; i < data.typeList.length; i++) {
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
                let index = 0;
            for (let i = 0; i < this.state.typeList.length; i++) {
                if (code == this.state.typeList[i].code) {
                    index = i + 1;
                    break;
                }
            }
            if (this.categoryScrollView) {
                let params = {};
                params.animated = true;
                params.index = index;
                params.viewPosition = 0;
                this.categoryScrollView.scrollToIndex(params);
            }
            this.loadProductEvent();
            } catch (e) {}

        })
    }

    openAllTypes = () => {
        if (this.state.dataList) {
            let params = {};
            params.storeCode = this.state.dataList.merchantCode;
            params.countEvent = 0;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.productStatuses = JSON.stringify([1]);
            params.typeCodes = JSON.stringify(['inreward']);
            this.openView('MerchantCardCategorySelectPage', { merchantCode: this.state.dataList.merchantCode, onPressItemFunc: this.changeEventType, eventTypeParams: params })
        }
    }

    // 商品列表
    loadProductEvent = () => {
        if (this.state.dataList && this.state.dataList.merchantCode != "temporary" && this.state.dataList.status != 2) {
            if (this.isRefreshing) {
                return;
            }
            this.isRefreshing = true;
            this.pageIndex = 1;
            let params = {};
            params.storeCode = this.merchantCode;
            params.pageIndex = this.pageIndex;
            params.pageLimit = this.pageLimit;
            if (this.state.categoryCode !== null) {
                params.categoryCode = this.state.categoryCode;
            }
            if (Platform.OS === "ios" && api.d.event_hidden && api.d.event_hidden == 1) {
                params.excludedProductTypeCodes = JSON.stringify(['virtual']);
                params.hidden = 1;
            }
            api.internalRewardEventPage(params, this.internalRewardEventPageSuccess, this.internalRewardEventPageError);
        }
    }

    loadMoreProductEvent = () => {

        if (this.state.dataList && this.state.dataList.merchantCode != "temporary" && this.state.dataList.status != 2) {
            if (!this.more) {
                return;
            }
            if (this.isLoadMore) {
                return;
            }
            this.pageIndex = this.pageIndex + 1;
            this.isLoadMore = true;

            let params = {};
            params.storeCode = this.merchantCode;
            params.pageIndex = this.pageIndex;
            params.pageLimit = this.pageLimit;
            if (this.state.categoryCode !== null) {
                params.categoryCode = this.state.categoryCode;
            }
            if (Platform.OS === "ios" && api.d.event_hidden && api.d.event_hidden == 1) {
                params.excludedProductTypeCodes = JSON.stringify(['virtual']);
                params.hidden = 1;
            }
            api.internalRewardEventPage(params, this.internalRewardEventPageSuccess, this.internalRewardEventPageError);
        }
    }

    internalRewardEventPageSuccess = (status, resultCode, message, data) => {
        console.log('商品的列表:', data)
        if (data) {
            let list = this.state.productList;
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
            if (list.length == 0) {
                this.setState({ productList: list, istab: false, tabnum: 1, status: 'content', numColumns: 1 });
            } else {
                this.setState({ productList: list, status: 'content' });
            }
            if ((data.list.length === 0) && this.pageIndex > 1) {
                console.log('这里什么情况')
                this.setState({
                    isNoMoreProduct: true
                })
            }
        } else {
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({ status: 'content' });
        }
    }
    internalRewardEventPageError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({ status: 'content' });
    }

    //上拉刷新
    _onRefresh() {
        if (this.isLoadMore) {
            return;
        }
        if (this.state.dataList && this.state.dataList.merchantCode != "temporary" && this.state.dataList.status != 2) {
            this.loadEventTypeList();
            this.loadProductEvent();
        }
    }



    _keyExtractor = (item, index) => {
        return "index" + item.id;
    }
    //跳转到企业
    openMerchant = () => {
        const { isPreLook } = this.state
        if (isPreLook) return
        if (this.state.merchantData && this.state.merchantData.code != "temporary") {
            this.openView("GuideRealEstate", { code: this.state.merchantData.code, defSelectPageName: 'news' });
        }
    }
    //打开图片
    openimage = (data) => {
        if (this.state.dataList && this.state.dataList.headimg) {
            this.openView("MediaPageView", { list: [this.state.dataList.headimg], index: 0 })
        }
    }
    // 1. 商品item
    productItemView = (data) => {
        let item = data.item;
        let isMine = false;
        if (this.state.dataList && api.d.user && this.state.dataList.userId == api.d.user.id) {
            isMine = true;
        }
        let parentUserId = null;
        let isParent = false;
        if (this.state.dataList && this.state.dataList.parentUserId) {
            parentUserId = this.state.dataList.parentUserId;
            if (api.d.user && api.d.user.id == this.state.dataList.parentUserId) {
                isParent = true;
            }
        }
        let clerk_node = '';
        if (this.state.dataList && this.state.dataList.userCode) {
            clerk_node = this.state.dataList.userCode;
        }

        let role = '';
        if (this.state.dataList && this.state.dataList.role) {
            role = this.state.dataList.role;
        }

        if (item) {
            return (
                <View key={data.index}>
                    <MerchantClerkProductItem data={item} clerk_node={clerk_node} isParent={isParent} isMineClerk={isMine} onPressShare={this.shareProduct} parentUserId={parentUserId} role={role} />
                </View>
            )
        }
    }
    // 2. 动态item
    newsItemView = (data) => {
        const { isHasPermission, isLoginUserCompany } = this.state
        return (
            <View key={data.index} style={[styles.centerView, { marginBottom: Display.w1(12) }]}>
                <MerchantNewsItem bInClerkPage={isHasPermission || isLoginUserCompany} data={data.item} newKey={data.index} onPressTop={this.onPressTop} onPressClerkShow={this.onPressClerkShow} />
            </View>
        )
    }

    flatListCategoryItem = (data) => {
        let item = data.item;
        if (item.code == null) {
            let bAllSelect = this.state.categoryCode === null;
            return (
                <TouchableOpacity style={[styles.centerView, {
                    height: Display.w1(28), maxWidth: Display.w1(150), minWidth: Display.w1(72), marginRight: Display.w1(12), paddingLeft: Display.w1(10), paddingRight: Display.w1(10), borderRadius: 14,
                    backgroundColor: bAllSelect ? global_mainColor.mainColor : "#ffffff",
                }]} onPress={press.onPress(this.changeEventType, null)}>
                    <TextView style={{ fontSize: 12, color: bAllSelect ? "#ffffff" : "#202020" }} numberOfLines={1}>全部商品</TextView>
                </TouchableOpacity>
            );
        } else {
            let bSelect = this.state.categoryCode == item.code;
            return (
                <TouchableOpacity style={[styles.centerView, {
                    height: Display.w1(28), maxWidth: Display.w1(150), minWidth: Display.w1(72), paddingLeft: Display.w1(10), paddingRight: Display.w1(10), borderRadius: 14,
                    marginRight: Display.w1(12), backgroundColor: bSelect ? global_mainColor.mainColor : "#ffffff",
                }]} onPress={press.onPress(this.changeEventType, item.code)}>
                    <TextView style={{ fontSize: 12, color: bSelect ? "#ffffff" : "#202020" }} numberOfLines={1}>{item.name}</TextView>
                </TouchableOpacity>
            );
        }
    }

    renderTypeScrollView = () => {
        let arr = []
        arr.push({ name: '全部商品', code: null })

        for (let i = 0; i < this.state.typeList.length; i++) {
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
        )
    }

    headView = () => {
        if (this.state.dataList.length == 0) { return <View /> }
        let dataitem = this.state.dataList;
        // 地址
        let addr = dataitem.merchantAddr || dataitem.addr || (this.state.merchantInfo && this.state.merchantInfo.merchantAddr)
        // 是否在直播中
        let live = 0;
        if (dataitem && dataitem.live) {
            live = dataitem.live;
        }
        // 商家头像
        let merchantHead = null;
        if (this.state.merchantData && this.state.merchantData.headimg) {
            merchantHead = api.toSource(this.state.merchantData.headimg);
        }
        let merchantBg = null;
        if (this.state.merchantData && this.state.merchantData.bgUrls && this.state.merchantData.bgUrls.length > 0) {
            merchantBg = api.toSource(this.state.merchantData.bgUrls[0]);
        }
        let intro = "";
        if (this.state.merchantData && this.state.merchantData.intro) {
            intro = this.state.merchantData.intro;
        }

        let dragonPageIndex = -1;   //接龙页index(内部龙除外)
        let browse = [];
        if (this.state.browList && this.state.browList.length > 0) {
            if (this.state.browList.length > 7) {
                for (let i = 0; i < this.state.browList.length; i++) {
                    if (i != 6) {
                        browse.push(
                            <View key={"it" + i} style={[styles.line, styles.middle, {
                                marginLeft: Display.w1(i == 0 ? 0 : -5),
                                height: Display.w1(30)
                            }]}>
                                <ImageCache source={api.toSource(this.state.browList[i].headimg)}
                                    thumbnailRatio={0.4} borderRadius={Display.w1(14)} width={Display.w1(28)}
                                    height={Display.w1(28)} quality={50} />
                            </View>
                        )
                    } else {
                        browse.push(
                            <View key={"it" + i} style={[styles.line, styles.middle, {
                                marginLeft: Display.w1(-5),
                                height: Display.w1(30)
                            }]}>
                                <Image source={require("../img/icon/messegeIm.png")} thumbnailRatio={0.4}
                                    borderRadius={Display.w1(14)} width={Display.w1(28)} height={Display.w1(28)}
                                    quality={50} />
                            </View>
                        )
                    }
                }
            } else {
                for (let i = 0; i < this.state.browList.length; i++) {
                    browse.push(
                        <View key={"it" + i} style={[styles.line, styles.middle, {
                            marginLeft: Display.w1(i == 0 ? 0 : -5),
                            height: Display.w1(30)
                        }]}>
                            <ImageCache source={api.toSource(this.state.browList[i].headimg)}
                                thumbnailRatio={0.4} borderRadius={Display.w1(14)} width={Display.w1(28)}
                                height={Display.w1(28)} quality={50} />
                        </View>
                    )
                }
            }
        }
        let rightView = null;
        if (this.state.dataList && api.d.user && this.state.dataList.userId && api.d.user.id && this.state.dataList.userId == api.d.user.id && this.isMind) {
            rightView = <TouchableOpacity style={[styles.centerView, { width: Display.w1(60), height: Display.w1(36) }]} onPress={this.showList}>
                {/*<TextView style={[styles.fontWhite14]}>编辑/删除</TextView>*/}
                <Image style={{ width: Display.w1(24), height: Display.w1(24) }} source={require('../img/card/icon_top_more.png')} />
            </TouchableOpacity>
        }
        let leftView = <TouchableOpacity style={{ padding: Display.w1(15), width: Display.w1(80) }}
            onPress={press.onPress(() => {
                this.exitView()
            })}>
            <ArrowLeft width={Display.w1(10)} height={Display.w1(15)} stroke={'#ffffff'} />
        </TouchableOpacity>
        /**
         * @time: 2020/10/22
         * @author: 吴雨村
         */
        let { linkUrl, shareUrl, flagUrl, liveUrl, partnerUrl } = templateByTypeToBusiness({ type: dataitem.styleId })
        const { mainColor, partnerFontColor, copyFont, copyBgColor } = templateFontColor({ type: dataitem.styleId })
        return (
            <View>
                <View style={{ width: screenW }}>
                    {/*top*/}
                    {
                        dataitem.bgskinUrl ?
                            <Image
                                style={[
                                    styles.absolute, {
                                        width: screenW, height: Display.w1(220), zIndex: 0, top: 0, left: 0, backgroundColor: dataitem.bgskinUrl ? 'transparent' : '#37424d'
                                    }]}
                                source={api.toSource(dataitem.bgskinUrl)}></Image>:
                            <View style={[styles.absolute, {
                                width: screenW, height: Display.w1(220), zIndex: 0, top: 0, left: 0, backgroundColor: '#37424d'
                            }]}>
                            </View>
                    }
                    <ImageBackground style={[{ width: screenW }]} >
                        <TitleBar
                            ref={ref => this.navBar = ref}
                            leftView={leftView}
                            titleView={
                                <View style={[styles.middle, styles.center, { paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }]}>
                                    <TextView numberOfLines={1} style={[styles.fontWhite18]}>商务名片</TextView>
                                </View>
                            }
                            rightView={rightView}
                            titleColor={"#ffffff"}
                            backgroundColor={'transparent'}
                        />
                        <View style={{ padding: Display.w1(15), width: constant.WINDOW.width, backgroundColor: "transparent", position: 'relative' }}>
                            <AnimationAshak isStart={dataitem.styleId === 'card_black' || dataitem.styleId === 'card_violet'}>
                                <View style={[styles.centerView,
                                    { width: screenW - Display.w1(30), height: Display.w1(220), backgroundColor: 'transparent' }]}>
                                    <ImageBackground
                                        imageStyle={{ borderRadius: Display.w1(12) }}
                                        style={[{ borderRadius: Display.w1(14), width: Display.w1(343), height: Display.w1(213), padding: Display.w1(20), backgroundColor: 'grey' }]}
                                        source={api.toSource(dataitem.clerkskinUrl)}>
                                        <View style={[{ height: Display.w1(220) }]}>
                                            <View style={[styles.line, { height: Display.w1(70) }]}>
                                                <TouchableOpacity onPress={this.openimage}>
                                                    <View style={[styles.editLine, { width: Display.w1(62), height: Display.w1(62), borderRadius: Display.w1(12), borderStyle: "solid", borderWidth: 2, borderColor: "#ffffff", overflow: 'hidden' }]}>
                                                        <ImageCache source={api.toSource(dataitem.headimg)} width={Display.w1(58)} height={Display.w1(58)} quality={50} />
                                                    </View>
                                                </TouchableOpacity>
                                                <View style={[styles.left, { width: Display.w1(168), height: Display.w1(62), marginLeft: Display.w1(23), paddingTop: Display.w1(5) }]}>
                                                    <TextView
                                                        ellipsizeMode={"tail"}
                                                        numberOfLines={2}
                                                        style={[styles.fontDeep20, styles.flex, { width: Display.w1(158), color: mainColor }]}>
                                                        {dataitem.name}
                                                    </TextView>
                                                    <TextView
                                                        ellipsizeMode={"tail"} numberOfLines={1}
                                                        style={[styles.fontDeep12, styles.flex, { width: Display.w1(168), marginTop: Display.w1(5), color: mainColor }]}>
                                                        {dataitem.position}
                                                    </TextView>
                                                </View>

                                            </View>
                                            <View style={[{ marginTop: Display.w1(10) }]}>
                                                <View style={[styles.line, styles.middle, styles.marginTop12]}>
                                                    <TextView style={[styles.fontDeep12, { color: mainColor }]}>微信：{dataitem.wx || '暂无'}</TextView>
                                                    <TouchableOpacity
                                                        onPress={() => this.handleClipboard(dataitem.wx)}
                                                        style={[{ marginLeft: Display.w1(5), width: 36, height: 20, borderRadius: 18, backgroundColor: copyBgColor }, styles.centerView]}>
                                                        <Text style={{ color: copyFont, fontSize: 10 }}>复制</Text>
                                                    </TouchableOpacity>
                                                </View>
                                                <View style={[styles.line, styles.marginTop12]}>
                                                    <TextView style={[styles.fontDeep12, { color: mainColor }]}>
                                                        公司：
                                                    </TextView>
                                                    <TextView selectable={true} style={[styles.fontDeep12, { color: mainColor, width: Display.w1(240) }]}>
                                                        { dataitem.merchantName || dataitem.company }
                                                    </TextView>
                                                </View>
                                                <View style={[styles.line, styles.marginTop12]}>
                                                    <View style={[styles.line]}>
                                                        <TextView selectable={true} style={[styles.fontDeep12, { color: mainColor }]}>
                                                            地址：
                                                        </TextView>
                                                        <TextView selectable={true} style={[styles.fontDeep12, { color: mainColor, maxWidth: Display.w1(240) }]}>
                                                            { addr }
                                                        </TextView>
                                                    </View>
                                                    <TouchableOpacity
                                                        onPress={press.onPress(() => {
                                                            if (this.state.isPreLook) return
                                                            this.openView('LocationFullScreen',
                                                                { location: { lng: this.state.merchantData.lng, lat: this.state.merchantData.lat, addr: this.state.merchantData.addr, name: this.state.merchantData.name } }
                                                            )
                                                        })}
                                                        style={[{ marginLeft: Display.w1(5), width: 36, height: 20, borderRadius: 18, backgroundColor: copyBgColor }, styles.centerView]}>
                                                        <Text style={{ color: copyFont, fontSize: 10 }}>导航</Text>
                                                    </TouchableOpacity>
                                                </View>
                                            </View>
                                        </View>
                                        <TouchableOpacity
                                            style={[styles.centerView, styles.absolute,
                                            {
                                                top: 0, right: 0, height: Display.w1(34),
                                                marginTop: Display.w1(20), backgroundColor: "#222327",
                                                borderTopWidth: Display.w1(1), borderBottomWidth: Display.w1(1), borderLeftWidth: Display.w1(1), borderColor: '#E6C3A0', borderStyle: 'solid',
                                                borderBottomLeftRadius: Display.w1(16), borderTopLeftRadius: Display.w1(16)
                                            }]}
                                            onPress={this.openMerchant}>
                                            <View style={[styles.centerView, styles.line, { width: Display.w1(82), height: Display.w1(28) }]}>
                                                <Image style={{ width: Display.w1(16), height: Display.w1(16) }} source={require('./detail/images/icon_enterprise.png')} />
                                                <TextView style={{ fontSize: Display.w1(11), color: "#E6C3A0", marginLeft: Display.w1(6) }}>进入企业</TextView>
                                            </View>
                                        </TouchableOpacity>
                                        {/*未认证图标*/}
                                        {
                                            this.state.dataList && this.state.dataList.merchantCertified == 0 ?
                                                <View style={[styles.absolute, { right: Display.w1(16), top: Display.w1(80) }]}>
                                                    <Image style={{ width: Display.w1(56), height: Display.w1(56) }} source={require('../img/merchant/merchantNotPass_w.png')} />
                                                </View>
                                                : null
                                        }
                                    </ImageBackground>
                                </View>
                            </AnimationAshak>
                            <View style={[styles.line, styles.middle, styles.justifyAround, { marginTop: Display.w1(12) }]}>
                                <TouchableOpacity
                                    activeOpacity={0.9} onPress={press.onPress(() => { this.callPhone(dataitem.phone) })}
                                    style={[styles.centerView, styles.line, { width: Display.w1(164), height: Display.w1(48), borderRadius: 12, backgroundColor: "#ffffff" }]} >
                                    <View style={[styles.line, styles.middle]}>
                                        <Image style={{ width: Display.w1(32), height: Display.w1(32) }} source={linkUrl} resizeMode={'cover'}/>
                                        <TextView style={[styles.fontDeepMid14, { marginLeft: Display.w1(10) }]}>联系电话</TextView>
                                    </View>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    activeOpacity={0.9} onPress={press.onPress(() => { this.onClick(1) })}
                                    style={[styles.centerView, styles.line, { width: Display.w1(164), height: Display.w1(48), borderRadius: 12, backgroundColor: "#ffffff" }]} >
                                    <View style={[styles.line, styles.middle]}>
                                        <Image style={{ width: Display.w1(32), height: Display.w1(32) }} source={shareUrl} resizeMode={'cover'} />
                                        <TextView style={[styles.fontDeepMid14, { marginLeft: Display.w1(10) }]}>分享名片</TextView>
                                    </View>
                                </TouchableOpacity>
                            </View>
                        </View>
                        {/*截图专用item*/}
                        {/*Author: 韦斌*/}
                        {/*time: 2020.07.20*/}
                        <View ref={(ref) => { this.clerkView = ref }} style={{ padding: Display.w1(15), width: constant.WINDOW.width, backgroundColor: "#F6F6F6", position: 'absolute', top: Display.w1(-1060), left: 0, zIndex: -2000 }}>
                            <View style={[styles.centerView, { width: screenW - Display.w1(30), height: Display.w1(220), borderTopLeftRadius: Display.w1(12), borderTopRightRadius: Display.w1(12) }]}>
                                <ImageBackground resizeMode={'stretch'} style={[{ width: screenW - Display.w1(30), height: Display.w1(220), padding: Display.w1(20) }]} source={api.toSource(dataitem.clerkskinUrl)}>
                                    {/*<Image style={[styles.absolute,{resizeMode:"stretch",width:screenW-Display.w1(30),height:Display.w1(220)}]} source={api.toSource(dataitem.clerkskinUrl)}/>*/}
                                    <View style={[{ height: Display.w1(220) }]}>
                                        <View style={[styles.line, { height: Display.w1(70) }]}>
                                            <TouchableOpacity onPress={this.openimage}>
                                                <View style={[styles.editLine, { width: Display.w1(62), height: Display.w1(62), borderRadius: Display.w1(12), borderStyle: "solid", borderWidth: 2, borderColor: "#ffffff", overflow: 'hidden' }]}>
                                                    <ImageCache source={api.toSource(dataitem.headimg)} width={Display.w1(58)} height={Display.w1(58)} quality={50} />
                                                </View>
                                            </TouchableOpacity>
                                            <View style={[styles.left, { width: Display.w1(168), height: Display.w1(62), marginLeft: Display.w1(23), paddingTop: Display.w1(5) }]}>
                                                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontWhite20, styles.flex, { width: Display.w1(168) }]}>{dataitem.name}</TextView>
                                                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontWhite12, styles.flex, { width: Display.w1(168), marginTop: Display.w1(5) }]}>{dataitem.position}</TextView>
                                                {/*<TextView style={[styles.fontWhite12,{marginTop:5}]}>电话：{dataitem.phone}</TextView>*/}
                                            </View>

                                        </View>
                                        <View style={[{ marginTop: Display.w1(10) }]}>
                                            <TextView style={[styles.fontWhite12, styles.marginTop12]}>公司：{dataitem.merchantName}</TextView>
                                            <TextView style={[styles.fontWhite12, styles.marginTop12]}>微信：{dataitem.wx}</TextView>
                                            <TextView style={[styles.fontWhite12, styles.marginTop12, { marginRight: Display.w1(15) }]}>地址：{dataitem.merchantAddr}</TextView>
                                        </View>
                                    </View>
                                    <TouchableOpacity style={[styles.centerView, styles.absolute, { top: 0, right: 0, height: Display.w1(28), marginTop: Display.w1(20), backgroundColor: "#001D61", borderBottomLeftRadius: Display.w1(14), borderTopLeftRadius: Display.w1(14) }]} onPress={this.openMerchant}>
                                        <View style={[styles.centerView, styles.line, { width: Display.w1(82), height: Display.w1(28) }]}>
                                            <Image style={{ width: Display.w1(16), height: Display.w1(16) }} source={require('../img/card/icon_enterprise.png')} />
                                            <TextView style={{ fontSize: Display.w1(11), color: "#E6C3A0", marginLeft: Display.w1(6) }}>进入企业</TextView>
                                        </View>
                                    </TouchableOpacity>
                                    {/*未认证图标*/}
                                    {
                                        this.state.dataList && this.state.dataList.merchantCertified == 0 ?
                                            <View style={[styles.absolute, { right: Display.w1(16), top: Display.w1(80) }]}>
                                                <Image style={{ width: Display.w1(56), height: Display.w1(56) }} source={require('../img/merchant/merchantNotPass_w.png')} />
                                            </View>
                                            : null
                                    }
                                </ImageBackground>
                            </View>
                            <View style={[styles.line, styles.middle, styles.justifyAround]}>
                                <TouchableOpacity
                                    activeOpacity={0.9} onPress={press.onPress(() => { this.callPhone(dataitem.phone) })}
                                    style={[styles.centerView, styles.line, { width: Display.w1(164), height: Display.w1(48), borderRadius: 12, backgroundColor: "#ffffff" }]} >
                                    <View style={[styles.line, styles.middle]}>
                                        <Image style={{ width: Display.w1(32), height: Display.w1(34) }} source={linkUrl} />
                                        <TextView style={[styles.fontDeepMid14, { marginLeft: Display.w1(10) }]}>联系电话</TextView>
                                    </View>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    activeOpacity={0.9} onPress={press.onPress(() => { this.onClick(1) })}
                                    style={[styles.centerView, styles.line, { width: Display.w1(164), height: Display.w1(48), borderRadius: 12, backgroundColor: "#ffffff" }]} >
                                    <View style={[styles.line, styles.middle]}>
                                        <Image style={{ width: Display.w1(34), height: Display.w1(32) }} source={shareUrl} />
                                        <TextView style={[styles.fontDeepMid14, { marginLeft: Display.w1(10) }]}>分享名片</TextView>
                                    </View>
                                </TouchableOpacity>
                            </View>
                        </View>
                        {
                            this.state.dataList.role !== 0 ?
                                <View style={[
                                        styles.between, styles.line, styles.middle,
                                        {
                                            backgroundColor: '#ffffff',
                                            marginBottom: live == 1 ? 0 : Display.w1(15),
                                            width: Display.w1(345),
                                            height: Display.w1(48),
                                            marginLeft: Display.w1(15), marginRight: Display.w1(15),
                                            paddingHorizontal: Display.w1(10), borderRadius: 5
                                        }]}>
                                    <View style={[styles.middle, styles.line]}>
                                        <Image style={{ resizeMode: "contain", width: Display.w1(26), height: Display.w1(26), marginRight: Display.w1(15) }} source={flagUrl}></Image>
                                        <TextView style={[fontDeepMid14]}>
                                            旗下精英
                                </TextView>
                                    </View>
                                    <View style={[styles.middle, styles.relative, { minWidth: Display.w1(50), height: Display.w1(22) }]}>
                                        <View style={[styles.line, styles.middle, styles.absolute, { zIndex: 10, top: 0, }]}>
                                            <TextView style={{ color: '#323232', fontSize: 18 }}>{this.state.countParent}</TextView>
                                            <TextView style={{ color: '#323232', fontSize: 10 }}>人</TextView>
                                        </View>
                                        {/* partnerFontColor */}
                                        <View style={[{ backgroundColor: '#F6EBD2', width: Display.w1(30), height: Display.w1(6), bottom: 0, zIndex: 9 }, styles.absolute]}></View>
                                    </View>
                                </View> : null
                        }
                        {
                            live == 1 ?
                                <TouchableOpacity
                                    onPress={press.onLogin(this.onClick, 4)}
                                    style={
                                        [styles.between, styles.line, styles.middle,
                                        {
                                            borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#EEEEEE', borderStyle: 'solid',
                                            paddingHorizontal: Display.w1(10), borderRadius: 5, marginBottom: Display.w1(15),
                                            marginLeft: Display.w1(15), marginRight: Display.w1(15), backgroundColor: "#ffffff",
                                            width: Display.w1(345), height: Display.w1(48)
                                        }]}>
                                    <View style={[styles.middle, styles.line]}>
                                        <ImageRatate width={Display.w1(26)} height={Display.w1(26)} source={merchantHead}></ImageRatate>
                                        <TextView style={[styles.fontWhite14, { marginRight: Display.w1(10), marginLeft: Display.w1(10), color: '#323232' }]}>正在直播中...</TextView>
                                    </View>
                                    <Image style={{ resizeMode: "contain", width: Display.w1(14), height: Display.w1(14) }} source={liveUrl}></Image>
                                </TouchableOpacity> : null
                        }
                    </ImageBackground>
                </View>
                {
                    this.state.dataList && this.state.dataList.merchantCode != "temporary" && this.state.dataList.status != 2 ?
                        <View>
                            <View style={[styles.line, styles.middle, { width: screenW, height: Display.w1(42), backgroundColor: "#ffffff" }]}>
                                <TouchableOpacity style={[styles.centerView, styles.flex, { paddingRight: Display.w1(25), paddingTop: Display.w1(8) }]} onPress={press.onPress(() => { this.onClick(2) })}>
                                    <View>
                                        <View style={[styles.center, styles.middle]}>
                                            <TextView style={[{ fontSize: this.state.tabnum == 0 ? 16 : 14, color: "#37424D", fontWeight: this.state.tabnum == 0 ? 'bold' : 'normal' }]}>商品列表</TextView>
                                            <View style={{ marginTop: 13, height: Display.w1(4), width: Display.w1(20), borderRadius: 5, backgroundColor: this.state.tabnum == 0 ? "#37424D" : "transparent" }} />
                                        </View>
                                    </View>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.centerView, styles.flex, { paddingRight: Display.w1(25), paddingTop: Display.w1(8) }]} onPress={press.onPress(() => { this.onClick(3) })}>
                                    <View>
                                        <View style={[styles.center, styles.middle]}>
                                            <TextView style={[{ fontSize: this.state.tabnum == 1 ? 16 : 14, color: "#37424D", fontWeight: this.state.tabnum == 1 ? 'bold' : 'normal' }]}>企业动态</TextView>
                                            <View style={{ marginTop: 13, height: Display.w1(4), width: Display.w1(20), borderRadius: 5, backgroundColor: this.state.tabnum == 1 ? "#37424D" : "transparent" }} />
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            </View>
                            {
                                this.state.istab && this.state.productList && this.state.productList.length > 0 ?
                                    <View style={{ backgroundColor: '#ffffff' }}>
                                        <View style={{ marginLeft: Display.w1(16), marginRight: Display.w1(16), marginTop: Display.w1(13), paddingBottom: Display.w1(14) }}>
                                            {
                                                this.renderTypeScrollView()
                                            }
                                            <TouchableOpacity style={[styles.absolute, { right: 0 }]} activeOpacity={1}
                                                onPress={press.onPress(this.openAllTypes)}
                                            >
                                                <View style={[styles.bottom, styles.center, { height: Display.w1(28) }]}
                                                >
                                                    <Image style={{ width: Display.w1(20), height: Display.w1(20), tintColor: '#37424D' }} source={require('../img/icon/allType.png')} />
                                                </View>
                                            </TouchableOpacity>
                                        </View>
                                    </View> : null
                            }

                            <View style={[styles.flex]}>
                                <WorkDetail ref={(ref) => { this.workDetail = ref; }} addNoteCallBack={(data) => {
                                    this.noteData = data;
                                    // 私人定制标题
                                    if (data && data.content) {
                                        this.clerkShareName = data.content;
                                    }
                                    this.setState({ shareClerkShow: true });
                                }} bShow={!this.state.istab} data={dataitem} currentTime={this.state.currentTime} userId={this.state.id} intro={intro} merchantBg={merchantBg} />
                            </View>
                        </View> : null
                }
            </View>
        )
    }
    mainView = () => {
        let currentStyles = this.state.isFlatList ? { top: Display.w1(76), left: 0 }: {}
        let tabName = 'ProductList'
        const TabMerchant = createMaterialTopTabNavigator(
            {
                ProductList: {
                    screen: ProductList,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {
                            return <MainTaskTabLabel tintColor={tintColor} message="" label='商品列表' />
                        },
                        tabBarOnPress: this.tabBarOnPress,
                    }
                },
                ClerkInfo: {
                    screen: ClerkInfo,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel: ({tintColor}) => {
                            return <MainTaskTabLabel tintColor={tintColor} message="msgCenter_unread_agentSellPriceChangeCount" label='企业动态' />},
                        tabBarOnPress: this.tabBarOnPress,
                    }
                },
            },
            {
                initialRouteName: tabName,
                tabBarPosition : 'top',
                animationEnabled : true,
                swipeEnabled : true,
                backBehavior: 'none',
                tabBarOptions : {
                    allowFontScaling : false, // IOS屏蔽系统字体大小设置
                    tintColor : '#ffffff',
                    activeTintColor : '#37424D',
                    activeBackgroundColor : '#a0a0a0',
                    inactiveTintColor : '#ffffff',
                    inactiveBackgroundColor : '#a0a0a0',
                    showIcon : false,
                    showLabel : true,
                    indicatorStyle : {height:0},
                    style: {backgroundColor: 'transparent', height:Display.w1(36), justifyContent: 'center',},
                    labelStyle:{padding:0, margin:0, fontSize:14},
                    tabStyle:{padding:0, margin:0, height:Display.w1(36)},
                },
            }
        )
        return (
            <View style={[styles.container, this.state.isFlatList ? styles.absolute: {}, {width: '100%'} ,currentStyles ]}>
                <TabMerchant/>
            </View>
        )
    }
    renderContentView = () => {
        const { isPreLook, tabnum, numColumns } = this.state
        let str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more && tabnum !== 1 ?
            <View style={[styles.center, styles.middle, { margin: Display.w1(16) }]}>
                <ButtonText onPress={this.loadMoreProductEvent} label={'正在加载中.....'} />
            </View> : null

        if (!this.more && tabnum !== 1) {
            more = <View style={[styles.center, styles.middle, { height: Display.w1(150) }]}>
                <ButtonSubmit  textColor={'#5ABDFF'} borderColor={"#F6F6F6"} borderWidth={1} type={'large'}
                    backgroundColor={"#ffffff"} borderRadius={22} onPress={() => this.onClick(3)} label={"下滑/点击查看企业动态..."} />
            </View>
        }
        let clerkValid = false;
        let ckerkStatus = util.clerkStatus(this.state.dataList);
        if (ckerkStatus.accept) {
            clerkValid = true;
        }
        let leftView = <TouchableOpacity style={{ padding: Display.w1(15), width: Display.w1(80) }}
            onPress={press.onPress(() => {
                this.exitView()
            })}>
            <ArrowLeft width={Display.w1(10)} height={Display.w1(15)} stroke={'#000'} />
        </TouchableOpacity>

        let rightView = null;
        if (this.state.dataList && api.d.user && this.state.dataList.userId && api.d.user.id && this.state.dataList.userId == api.d.user.id && this.isMind) {
            rightView = <TouchableOpacity style={[styles.centerView, { width: Display.w1(80), height: Display.w1(36) }]} onPress={this.showList}>
                {/*<TextView style={[styles.fontWhite14]}>编辑/删除</TextView>*/}
                <Image style={{ width: Display.w1(24), height: Display.w1(24), tintColor: '#000' }} source={require('../img/card/icon_top_more.png')} />
            </TouchableOpacity>
        }
        return (
            <View style={[styles.container]} >
                {/*渐隐头部*/}
                {/*Author: 韦斌*/}
                {/*time: 2020.07.20*/}
                <View ref={(e) => this._refHeader = e} style={{ opacity: 0, backgroundColor: "#fff", position: "absolute", left: 0, right: 0, zIndex: 2, width: '100%', height: Display.w1(76) }}>
                    <View style={{ marginTop: Display.w1(26), flexDirection: 'row', justifyContent: "space-between", alignItems: "center", width: '100%', paddingBottom: Display.w1(20) }}>
                        <View>{leftView}</View>
                        <View><Text style={{ fontSize: Display.w1(18) }}>商务名片</Text></View>
                        <View>{rightView}</View>
                    </View>
                </View>
                <ScrollView style={[styles.container]} onScroll={this._onScroll.bind(this)}>
                    { this.headView() }
                    { this.mainView() }
                </ScrollView>

                {/* <View>
                    <FlatList
                        renderItem={this.state.tabnum === 0 ? this.productItemView : this.newsItemView}
                        data={this.state.istab ? this.state.productList : this.state.news}
                        keyExtractor={this._keyExtractor}
                        ListHeaderComponent={this.headView}
                        ListFooterComponent={
                            <View>
                                {
                                    more
                                }
                                <View style={{ height: this.state.productList.length > 0 ? Display.w1(20) : 0 }} />
                            </View>
                        }
                        ListEmptyComponent={
                            this.state.istab ?
                                <NomalEmpty noticeString={'暂未发布名片商城商品~'} /> : null

                        }
                        numColumns={numColumns}
                        refreshControl={
                            <RefreshControl
                                refreshing={this.isRefreshing}
                                onRefresh={this._onRefresh.bind(this)}
                            />
                        }
                        onEndReached={this.onEndReached.bind(this)}
                        onScroll={this._onScroll.bind(this)}
                        scrollIndicatorInsets={{ right: 1 }}
                        key={this.state.tabnum === 0 ? 'products' : 'news'}
                    />
                </View> */}
                {
                    this.state.showLine ?
                        <TouchableOpacity style={[styles.absolute, styles.line, { height: this.screenH, width: constant.WINDOW.width, top: Display.w1(70), paddingRight: Display.w1(15), paddingTop: Display.w1(10), backgroundColor: "#40404070" }]} activeOpacity={1} onPress={() => {
                            if (this.animateView) {
                                this.animateView.destory();
                            }
                        }}>
                            <View style={styles.flex} />
                            <View style={[{ width: Display.w1(164) }]}>
                                <AnimatedTopView callback={() => { this.setState({ showLine: false }) }} ref={(animateView) => { this.animateView = animateView; }} timeCount={100}>
                                    <View style={[{ width: Display.w1(164), backgroundColor: "#ffffff", borderRadius: Display.w1(12) }]}>
                                        <TouchableOpacity onPress={this.openQrCode} style={[styles.middle, styles.line, { height: Display.w1(48) }]}>
                                            <Image style={{ width: Display.w1(18), height: Display.w1(18), marginLeft: Display.w1(24) }} source={require('../img/card/icon_QR.png')} />
                                            <TextView style={[{ paddingRight: 4, paddingLeft: Display.w1(20), fontSize: Display.w1(14), color: "#37424D" }]}>我的二维码</TextView>
                                        </TouchableOpacity>
                                        <View style={{ backgroundColor: "#eeeeee", height: 0.5 }} />
                                        <TouchableOpacity onPress={this.IMCollection} style={[styles.middle, styles.line, { height: Display.w1(48) }]}>
                                            <Image style={{ width: Display.w1(18), height: Display.w1(18), marginLeft: Display.w1(24) }} source={require('../img/card/icon_my_collect.png')} />
                                            <TextView style={[{ paddingRight: 4, paddingLeft: Display.w1(20), fontSize: Display.w1(14), color: "#37424D" }]}>我的收藏</TextView>
                                        </TouchableOpacity>
                                        <View style={{ backgroundColor: "#eeeeee", height: 0.5 }} />
                                        {
                                            clerkValid ?
                                                <TouchableOpacity onPress={this.editClerk} style={[styles.middle, styles.line, { height: Display.w1(48) }]}>
                                                    <Image style={{ width: Display.w1(18), height: Display.w1(18), marginLeft: Display.w1(24) }} source={require('../img/card/icon_edit.png')} />
                                                    <TextView style={[{ paddingRight: 4, paddingLeft: Display.w1(20), fontSize: Display.w1(14), color: "#37424D" }]}>编辑名片</TextView>
                                                </TouchableOpacity> : null
                                        }
                                        <View style={{ backgroundColor: "#eeeeee", height: 0.5 }} />
                                        <TouchableOpacity onPress={this.deleteClerk} style={[styles.middle, styles.line, { height: Display.w1(48) }]}>
                                            <Image style={{ width: Display.w1(18), height: Display.w1(18), marginLeft: Display.w1(24) }} source={require('../img/card/icon_delete.png')} />
                                            <TextView style={[{ paddingRight: 4, paddingLeft: Display.w1(20), fontSize: Display.w1(14), color: "#37424D" }]}>删除名片</TextView>
                                        </TouchableOpacity>

                                    </View>
                                </AnimatedTopView>
                            </View>
                        </TouchableOpacity> : null
                }
            </View>
        );
    }

    render = () => {
        const { isPreLook } = this.state
        if (this.state.dataList.length == 0) { return null };
        let merchantBg = null;
        if (this.state.dataList && this.state.dataList.merchantBgUrls && this.state.dataList.merchantBgUrls.length > 0) {
            merchantBg = util.resizeImg(this.state.dataList.merchantBgUrls[0], 500, 400, 'fill');
        }
        let titleString = '';
        if (this.state.dataList && this.state.dataList.merchantName) {
            titleString = this.state.dataList.merchantName + ",诚邀您的加入！";
        }
        let bottomArray = ['名片商城', '微信', '朋友圈', '链接']
        let exterArray = ['海报']
        if (this.state.productList && this.state.productList.length > 0) {
            bottomArray = [...bottomArray, ...exterArray]
        }
        let { partnerUrl } = templateByTypeToBusiness({ type: this.state.dataList.styleId })
        return (
            <View onLayout={this._onLayout} style={[styles.container, { backgroundColor: '#F6F6F6' }]}>

                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
                {
                    this.state.shareClerkShow && this.state.dataList ?
                        <ShareModule
                            titleString={this.clerkShareName}
                            imgUrl={this.clerkImgUrl}
                            headImg={this.state.dataList && this.state.dataList.headimg ? this.state.dataList.headimg : this.clerkImgUrl}
                            isShow={this.state.shareClerkShow}
                            userId={this.state.dataList.userId}
                            height={this.screenH}
                            type={'clerk'}
                            data={this.state.dataList}
                            extraData={{
                                id: this.state.dataList.id,
                                extendId: this.noteData && this.noteData.noteId ? this.noteData.noteId : null,
                                userCode: this.state.dataList.userCode,
                                cover: this.noteData && this.noteData.switchStatus ? this.noteData.switchStatus : 0,
                                dataList: this.state.dataList,
                                codeString: this.state.dataList.merchantCode ? this.state.dataList.merchantCode : null
                            }}
                            merchantCode={this.state.dataList.merchantCode}
                            bottomArray={bottomArray}
                            cancle={() => this.setState({ shareClerkShow: false })} />
                        : null
                }
                {
                    this.state.dataList && this.state.dataList.status && this.state.dataList.status != 2 && this.state.dataList.role != null && this.state.dataList.role != undefined && (this.state.dataList.role == 1 || this.state.dataList.role == 2) ?
                        <View {...this._panResponder.panHandlers} ref={(ref) => this.refInvateBtn = ref} style={[styles.absolute, styles.centerView, { bottom: this.bottom, right: Display.w1(15), width: Display.w1(50), height: Display.w1(50) }]}>
                            <ImageBackground source={partnerUrl} style={[styles.middle, { width: Display.w1(50), height: Display.w1(50) }]}>
                            </ImageBackground>
                        </View> : null
                }
                {
                    this.state.shareInvitation && this.state.dataList && this.state.dataList.merchantCode && merchantBg && this.state.dataList.role ?
                        <TouchableOpacity style={[styles.absolute, { height: this.screenH, width: this.screenW, backgroundColor: "#40404070" }]} mOpacity={1} onPress={() => { this.setState({ shareInvitation: false }) }}>
                            <View style={[styles.absolute, { width: constant.WINDOW.width, bottom: 0 }]}>
                                <ShareInvitationStaff codeString={this.state.dataList.merchantCode} titleString={titleString} onPress={() => { this.setState({ shareInvitation: false }) }} imgUrl={merchantBg} role={this.state.dataList.role} type="merchant_clerk" id={this.state.dataList.merchantCode} userId={api.d.user.id} />
                            </View>
                        </TouchableOpacity> : null
                }
                {
                    // 返回编辑 - 保存
                    isPreLook ?
                        <View style={[styles.line, styles.justifyAround, styles.middle, styles.absolute, { width: constants.window.width, height: Display.w1(80), bottom: 0, left: 0, }]}>
                            <ButtonSubmit borderColor={"#5ABDFF"} textColor={"#ffffff"} borderWidth={1} type={'small'}
                                backgroundColor={"#5ABDFF"} borderRadius={22} onPress={this.exitView} label={"返回编辑"} />
                            <ButtonSubmit borderColor={global_mainColor.mainColor} textColor={"#ffffff"} borderWidth={1} type={'large'}
                                backgroundColor={global_mainColor.mainColor} borderRadius={22} onPress={this.submit} label={"保存"} />
                        </View> : null
                }
                <CardPop content={this.state.popContent} isShow={this.state.isCardPop} isMine={this.state.isLoginUserCompany} handleUpdate={this.navUpdate} onClick={() => { this.setState({ isCardPop: false }) }} />
            </View>
        )
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll = (event) => {
        let yy = event.nativeEvent.contentOffset.y
        if (yy < 150) {
            this._refHeader.setNativeProps({
                style: {
                    opacity: yy * 0.01,
                }
            })
        } else {
            this._refHeader.setNativeProps({
                style: {
                    opacity: 1,
                }
            })
        }
        if ( yy > 200) {
            this.setState({
                isFlatList: true
            })
            DeviceEventEmitter.emit('isFlatList', true)
        }
        let y = event.nativeEvent.contentOffset.y
        let height = event.nativeEvent.layoutMeasurement.height
        let contentHeight = event.nativeEvent.contentSize.height
        // if (y + height >= contentHeight) {
        //     if (!this.more) {
        //         this.onClick(3)
        //         return
        //     }
        // }
    }
    // 加载更多
    onEndReached = () => {
        const { tabnum, skip, limit } = this.state
        if (tabnum == 1) {
            let tempIndex = skip * 1 + 1
            this.setState({
                skip: tempIndex * limit,
                isHandleRefresh: false
            }, () => {
                this.apiGetMerchantNews()
            })
        } else {
            if (this.state.dataList && this.state.dataList.merchantCode != "temporary" && this.state.dataList.status != 2) {
                if (this.isLoadMore || !this.more || this.isRefreshing) {
                    return
                }
                this.loadMoreProductEvent()
            }
        }
    }
    // 判断自己是否有权限来控制名片的内容
    isPermission = () => {
        const { merchantCode, isLoginUserCompany } = this.state
        let user = api.d.user
        let permission = user && user.merchantPermissions && user.merchantPermissions > 0
        if (!permission && !isLoginUserCompany) return
        api.biz_user_merchant_permission_list(merchantCode, api.d.user.id, (status, resultCode, message, data) => {
            console.log('看看自己对这家企业的操作权限', data)
            if (data) {
                data.map(item => {
                    if (item.permissionStr === '名片管理' && item.status === 1) {

                    } else if (item.permissionStr === '动态管理' && item.status === 1) {
                        this.setState({
                            isHasPermission: true
                        })
                    }
                })
            }
        }, (status, resultCode, message, data) => {
            console.log(message)
        })
    }
    // 预览状态下的保存 - 需要弹框判断是否已经挨卵
    // 判断是否有权限
    isAuthority = (styleId, data) => {
        // 旗舰 - 品牌 - 普通
        if (data.ultimate && data.ultimate === '1') {
            return true
        } else if (data.channel && data.channel == 1) {
            if (styleId === 'card_black' || styleId === 'card_violet') {
                this.setState({
                    popContent: '旗舰'
                })
                return false
            }
            return true
        } else {
            if (styleId === 'card_black' || styleId === 'card_violet' || styleId === 'card_yellow') {
                this.setState({
                    popContent: styleId === 'card_yellow' ? '品牌' : '旗舰'
                })
                return false
            }
            return true
        }
    }
    submit = () => {
        const { styleId } = this.state.dataList
        let isAuth = this.isAuthority(styleId, this.state.merchantInfo)
        if (!isAuth) {
            this.setState({
                isCardPop: true
            })
            return
        }
        api.clerk_mine_info(this.state.dataList, this.submitSuccess, () => {
            this.setState({ status: 'content' })
            this.exitView()
            DeviceEventEmitter.emit('MerchantClerkEdit', null)
            Toast.show("名片编辑失败", { duration: Toast.durations.SHORT, position: Toast.positions.CENTER })
        })
    }
    submitSuccess = (status, resultCode, message, data) => {
        this.setState({ status: 'content' })
        Toast.show("名片编辑成功！", { duration: Toast.durations.SHORT, position: Toast.positions.CENTER })
        this.selectNavAfterSave()
        DeviceEventEmitter.emit('MerchantClerkEdit', null)
    }
    selectNavAfterSave = () => {
        const { styleType, merchantCode, blessingid } = this.state.dataList
        const { id, userId } = this.state.merchantInfo
        this.changeView('WorkCard', { id: id, merchantCode: merchantCode, userId: userId })
    }
    // 复制骚操作
    handleClipboard = (value) => {
        Clipboard.setString(value)
        Toast.show('已复制', { duration: Toast.durations.SHORT, position: Toast.positions.CENTER });
    }
    // router
    navUpdate = () => {
        util.merchantUpgradePage();
    }
    // apis
    // 1、获取该企业的动态
    apiGetMerchantNews = () => {
        const { merchantCode, skip, limit } = this.state
        let params = {
            merchantCode: merchantCode,
            hidden: 1,
            skip: skip,
            limit: limit,
            includePlatform: false,
            setMerchant: true,
            cache: false,
            clerk: 1,
        }
        console.log(params)
        api.bizUserMerchantNewList(params, this.merchantNewListSuccess, () => {});
    }
    merchantNewListSuccess = (status, resultCode, message, data) => {
        console.log(data)
        this.setState({status: 'content'})
        if (data) {
            if (data.length > 0) {
                let tempArr = this.state.isHandleRefresh ? data: [...this.state.news, ...data]
                this.setState({
                    news: tempArr,
                    isHandleRefresh: false
                })
            }
        }
    }
    // 2、动态置顶的操作
    apiPutTopInNews = () => {
        const { currentNewId } = this.state
        if (!currentNewId) return
        let params = {
            id: currentNewId
        }
        putTopInNews(params, (status, resultCode, message, data) => {
            console.log(data)
        }, () => {})
    }
    // 3、动态编辑的问题
    apiCancelShowNewInClerk = () => {
        const { currentNewId } = this.state
        if (!currentNewId) return
        let params = {
            id: currentNewId
        }
        cancelShowNewInClerk(params, (status, resultCode, message, data) => {
            console.log(data)
        }, () => {})
    }
    // 4、获取旗下精英人数
    apiGetCountByParentUser = () => {
        let params = {
            merchantCode: this.state.merchantCode,
            userId: this.state.userId
        }
        console.log(params)
        getCountByParentUser(params, (status, resultCode, message, data) => {
            console.log('旗下精英的人数是啥咧：', data)
            this.setState({
                countParent: data
            })
        })
    }
    // data active
    onPressTop = ({data, newKey}) => {
        console.log(data)
        let tempArray = Array.from(this.state.news)
        let tempNes = data
        tempArray.splice(newKey, 1)
        tempArray.unshift(tempNes)
        this.setState({
            news: tempArray,
            currentNewId: tempNes.id
        }, () => {
            this.apiPutTopInNews()
        })
    }
    onPressClerkShow = ({data, newKey}) => {
        console.log(data)
        let tempArray = Array.from(this.state.news)
        let tempNes = data
        tempArray.splice(newKey, 1)
        this.setState({
            news: tempArray,
            currentNewId: tempNes.id
        }, () => {
            this.apiCancelShowNewInClerk()
        })
    }
    tabBarOnPress = () => {

    }

}
export default WorkCard;


class MainTaskTabLabel extends Component<{}> {

    constructor(props) {
        super(props);
        var count = 0;
        if (this.props.message && this.props.message.length > 0) {
            count = api.d[this.props.message];
        }
        this.state = {
            count:count,
        };
    }

    static defaultProps = {
        message:'',
        tintColor:null,
        label:null,
    };

    props : {
        message:PropTypes.string,
        tintColor:any,
        label:any,
    };

    listenerEvent = (e) => {
        try{
            this.setState({count:e});
        } catch(e){
        }
    };

    componentDidMount() {
        this.listener = DeviceEventEmitter.addListener(this.props.message, this.listenerEvent);
    }

    componentWillUnmount() {
        this.listener.remove();
    }

    render() {
        var isActive = false;
        if (this.props.tintColor !="#ffffff") {
            isActive = true;
        }

        return (
            <View style={[styles.line, styles.middle, styles.center, {width:screenW/2, height:Display.w1(36)}]}>
                {
                    <View style={[styles.centerView, {width:'100%', height:'100%'}]}>
                        <View style={[styles.centerView, {height:Display.w1(36)}]}>
                            <TextView style={{fontSize:isActive ? 16 : 14, color: isActive ? global_mainColor.mainColor : "#202020"}}>{this.props.label}</TextView>
                            <View style={[styles.absolute, {bottom:0, height:Display.w1(2),width:Display.w1(16),backgroundColor:isActive ? global_mainColor.mainColor : "#ffffff",borderRadius:6}]}></View>
                            <View style={[{
                                width:6,
                                height:6,
                                top:0,
                                right:0,
                                position:'absolute',
                                borderRadius:3,
                                borderWidth:this.state.count > 0 ? 1 : 0,
                                borderColor:this.state.count > 0 ? '#FF0000' : '#00000000',
                                backgroundColor:this.state.count > 0 ? '#FF0000' : '#00000000',}]}/>
                        </View>
                    </View>
                }

            </View>
        );
    }
}
