'use strict';
/**
 @activeName: 添加
 @description: 添加新的收藏接口
 @author: 吴雨村
 @time: 2020-09-14 10:56:48
 **/
import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';

var WeChat = require('react-native-wechat-lib');

import {
    Animated,
    View,
    Image,
    Linking,
    TouchableOpacity, TouchableWithoutFeedback,
    Dimensions,
    Platform,
    ScrollView,
    RefreshControl,
    FlatList,
    DeviceEventEmitter,
    BackHandler,
    PixelRatio,
    NativeModules,
} from 'react-native';

import Toast from "react-native-root-toast";
import LinearGradient from 'react-native-linear-gradient';
import Carousel, {Pagination} from 'react-native-snap-carousel';

import constant from "../core/constant";
import styles from "../core/styles";
import util from "../core/util";
import NavView from '../core/NavView';
import press from "../core/press";
import api from "../core/api"
import Display from "../core/Display";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";

import NewsUtil from "../merchantNews/NewsUtil";
import storage from "../core/storage";
import ImageCache from "../component/ImageCache";
import PopupWindow from "../component/PopupWindow";
import DropDownMenu from "../component/DropDownMenu";
import MerchantPastDuePopupTips from "../merchantCheckin/MerchantPastDuePopupTips";
import checkinApi from "../merchantCheckin/services/checkinApi";

import ShareMerchantSelected from "../merchant/ShareMerchantSelected";
import radar from "../component/radar";
import ShareModule from "../component/shareModule";
import ZSList from '../component/ZSList'

import FloatTitleView from "./moduleView/FloatTitleView"
import { getMerchantInfo, getMerchantStatus, getMerchantConfig, eventFastHomePageAsync, merchantNewsPageAsync} from './apis/index'

const screenW = Dimensions.get('window').width
const screenH = Dimensions.get('window').height

import {addToMyCollect,cancelCollect} from '../pages/myFavorite/assets/apis'
import RedPackageModal
    from "../message/page/redenvelope/redModal";
import MerchantDragonListItem from "../MerchantDragonListItem";
import MerchantNewsItem from "../merchantNews/MerchantNewsItem";
import MerchantHomeTabView from "./moduleView/MerchantHomeTabView";

import StickyContentView from "./moduleView/StickyContentView";
import CarouselView from "./moduleView/CarouselView";
import BasicInfoView from "./moduleView/BasicInfoView";

const TAB_VIEW_H = Display.w1(40);
const CAROUSEL_VIEW_H = screenW * 3 / 4;
const NEWS_TAB_DEF_NAME = '动态列表';
const EVENT_TAB_DEF_NAME = '商品列表';

class BusinessHomePage extends NavView {

    constructor(props) {
        super(props);
        let navParams = this.props.navigation ? this.props.navigation.state.params : this.props

        // 必传, 商家code
        this.code = null;
        if (navParams.code) {
            this.code = navParams.code;
        }

        this.userCode = ''
        if (navParams.userCode) {
            this.userCode = navParams.userCode;
        }

        // 直播时传过来
        this.isLiveStatus = false;
        if (navParams.isLiveStatus) {
            this.isLiveStatus = navParams.isLiveStatus;
        }

        //默认跳转的页面
        this.defSelectPageName = null;
        if (navParams.defSelectPageName) {
            this.defSelectPageName = navParams.defSelectPageName;
        }

        //从名片跳转过来，使用不同样式
        this.fromClerkStyle = false;
        if (navParams.fromClerkStyle) {
            this.fromClerkStyle = navParams.fromClerkStyle;
        }

        this.liveCallBack = null;
        this.focusClick = 0;
        if (navParams && navParams.liveCallBack) {
            this.liveCallBack = navParams.liveCallBack;
        }

        this.allowUnfollow = false;
        if (navParams && navParams.allowUnfollow) {
            this.allowUnfollow = navParams.allowUnfollow;
        }

        this.returnToTheStudio = null;
        if (navParams && navParams.returnToTheStudio) {
            this.returnToTheStudio = navParams.returnToTheStudio;
        }

        this.scene = '';
        if (navParams && navParams.scene) {
            this.scene = navParams.scene;
        }

        this.sceneDT = '0';
        if (navParams && navParams.sceneDT) {
            this.sceneDT = navParams.sceneDT;
        }

        this.messageData = null;
        if (navParams && navParams.messageData) {
            this.messageData = navParams.messageData;
        }

        let goKye = navParams.goKye
        this.state = {
            mainStoreCode:null,
            data: null,
            errorData: false,        //企业数据是否正常
            role: null,
            isFocus: false,
            shareShow: false,
            shareShowMerchant: false,
            shareData: null,
            shareContent: '',
            shareImage: null,
            isStaff: false,
            coverStatus: 'loading',
            status: 'content',
            showShareType: false,
            merchantStatus: null,
            isCompleteMerchantInfo: false, // 是否已经加载完商家信息
            favoritesCount:0,
            goKye,
            titleHeight:0,
            stickContentShrinkHeight:0,
            /**
             * 判断自己的商家主页是否有商品
             * @modifiedBy 韦斌
             * @modifyTime 2020/8/12 17:23
             */
            isCommodity: false,
            merchantCode: '',

            addCollectParams: {
                contentCode: this.code,
                type: 'company'
            },
            merchantTabConfig:null,         //配置tab页顺序
            bMerchantHaveBuyVip:false,        //商家是否购买会员系统增值服务
            bannerHeight:0,
            numColumns:1,
            itemOfferLeft:0,
            curTabIndex:0,
            tabArr:[{key:'news', name:NEWS_TAB_DEF_NAME, renderItem: this.renderNewsItem, requestNetworkData: this.loadNewsTabData}],
            newsTypeArr:[],
            eventTypeList:[],
            isLoadingContent: true,
        };

        if (this.code) {
            storage.getItem(
                "merchant" + this.code,
                (error, str) => {
                    let data = null;
                    try {
                        if (str) {
                            data = util.jsonParse(str);
                        }
                    } catch (e) {
                    }
                    if (this.loadMerchant) {
                        this.loadMerchant(data);
                    }
                }
            );
        }
        //商品分类
        this.categoryCode = null;
        //动态分类
        this.newsType = null;

        this.phoneList = [];
        this.waittingSetStateData = null;

        this.screenW = Dimensions.get('window').width;
        this.screenH = Dimensions.get('window').height;
    }

    static defaultProps = {
        onPressOpenDetail: null,
    };

    props: {
        onPressOpenDetail: PropTypes.func,
    };

    componentWillMount() {
    }

    componentDidMount() {
        // 群红包
        this.redPackageModalTime && clearTimeout(this.redPackageModalTime);
        this.redPackageModalTime = setTimeout(() => {
            if (this.redPackageModal && this.messageData) {
                this.redPackageModal.openRedView(this.messageData)
            }
            this.redPackageModalTime && clearTimeout(this.redPackageModalTime);
        }, 1000);

        this.listenerExhibition = DeviceEventEmitter.addListener('exhibitionNewEvent', this.load);
        this.merchantNewReLoad = DeviceEventEmitter.addListener('merchantNewReLoad', ()=>{
            if(this.zsLitRed && this.state.tabArr[this.state.curTabIndex].key == 'news'){
                this.zsLitRed.initRequestNetworkData();
            }
        });
        this.pastDuePayListener = DeviceEventEmitter.addListener('pastDuePay', this.load);
        this.focusStore = DeviceEventEmitter.addListener('FocusStore', this.focusStoreLoad);
        this.load();
    }

    componentWillUnmount() {
        this.focusStore.remove();
        this.listenerExhibition.remove();
        this.merchantNewReLoad.remove();
        this.pastDuePayListener.remove();
        radar.cancelRadarCollect();
        radar.routingRecordRemove();
    }

    navMapEchart = (data) => {
        if (this.state.goKye === 'pointsPage') {
            this.exitView()
        } else {
            this.openView('PointsDetail', data)
        }
    }

    radarCollect = (startTimestamp) => {
        if (this.state.data && this.state.data.code && startTimestamp && api.d.user && api.d.user.id) {
            if (RadarJumpRoutingRecord == 'clerk' && RadarJumpRoutingRecordCuId != ''){
                this.scene = RadarJumpRoutingRecord;
                this.sceneDT = RadarJumpRoutingRecordCuId;
            }
            let currentTimestamp = new Date().getTime();
            let params = {};
            params.merchantCode = this.state.data.code;
            params.userId = api.d.user ? api.d.user.id: '',
            params.scene = this.scene != '' ? this.scene + this.state.data.code : 'APP' + this.state.data.code;
            params.sceneDT = this.sceneDT;
            params.pageDescribe = '商家主页';
            params.progress = 100;
            params.visitor = 'app'+currentTimestamp+'abc', //游客标识：客户端+一串时间戳+随机字符串 例如：app2937489757987abc
            params.higherLevelCode = this.userCode; //分享到IM才有
            radar.getOfCurrentRadar('merchant', params, startTimestamp);
        }
    }

    collectData = () => {
        // 雷达埋点，每5秒一次
        let startTimestamp = new Date().getTime();
        this.radarCollect(startTimestamp);
    }

    //先加载本地数据
    loadMerchant = (data) => {
        if (data) {
            this.setState({data: data});
        }
    }

    // 5、获取企业动态的name
    apiGetMerchantInfoConfig = async () => {
        var paramsMerchantInfo = {merchantCode: this.code};
        if (api.d.user) {
            paramsMerchantInfo.userId = api.d.user.id;
        }
        let pMerchantInfo = await getMerchantInfo(paramsMerchantInfo)
        if (pMerchantInfo) {
            const {status, resultCode, message, data, success} = pMerchantInfo;
            if (success) {
                this.merchantInfoSuccess(status, resultCode, message, data);
            }else {
                this.merchantInfoError(status, resultCode, message, data);
            }
        }

        var paramsMerchantStatus = {merchantCode: this.code};
        let pMerchantStatus = await getMerchantStatus(paramsMerchantStatus)
        if (pMerchantStatus) {
            const {status, resultCode, message, data, success} = pMerchantStatus;
            if (success) {
                this.merchantStatusSuccess(status, resultCode, message, data);
            }else {
                this.merchantStatusError(status, resultCode, message, data);
            }
        }

        var paramsMerchantConfig = {merchantCode: this.code};
        let pMerchantConfig = await getMerchantConfig(paramsMerchantConfig)
        if (pMerchantConfig) {
            const {status, resultCode, message, data, success} = pMerchantConfig;
            if (success) {
                this.merchantConfigSuccess(status, resultCode, message, data);
            }else {
                this.merchantConfigError(status, resultCode, message, data);
            }
        }
    }

    load = () => {
        if (this.code) {
            this.setState({status:'loading'});
            api.merchantFavoriteCount({merchantCode:this.code}, (status, resultCode, message, data) => {
                if (data) {
                    this.setState({favoritesCount: data.count});
                }
            });

            this.apiGetMerchantInfoConfig()

            api.bizUserMerchantVisit(this.code);

            /**
             * 请求商家列表商品
             * @modifiedBy 韦斌
             * @modifyTime 2020/8/12 17:17
             */
            let params = {};
            this.setState({merchantCode: this.code});
            params.storeCode = this.code;
            params.merchantCode = this.code;
            params.index = 1;
            params.limit = 1;
            if (api.d.user && this.code && api.d.user.merchantCode === this.code) {
                api.eventFastHomePage(params, this.getSuccess, this.getError);
            } else {
                this.setState({isCommodity: true});
            }

            checkinApi.merchantHavePayServiceList({merchantCode:this.code},
                (status, resultCode, message, data)=>{
                    let isBuy = false;
                    if (data && data.length) {
                        for (let i = 0; i < data.length; i++) {
                            if (data[i].serviceCode == 'merchant.vip.system') {
                                isBuy = true;
                            }
                        }
                    }
                    this.setState({bMerchantHaveBuyVip:isBuy});
                });
        }
    }

    onPressEventType = (categoryCode) => {
        this.categoryCode = categoryCode;
        if (this.zsLitRed) {
            this.zsLitRed.initRequestNetworkData();
        }
    }

    onPressNewsType = (type) => {
        this.newsType = type;
        if (this.zsLitRed) {
            this.zsLitRed.initRequestNetworkData();
        }
    }

    /**
     * 处理成功请求回来的数据
     * @modifiedBy 韦斌
     * @modifyTime 2020/8/12 17:22
     */
    getSuccess = (status, resultCode, message, data) => {
        if (data && data.count) {
            this.setState({isCommodity: true});
        }
    }

    /**
     * 处理失败的情况
     * @modifiedBy 韦斌
     * @modifyTime 2020/8/12 17:22
     */
    getError = (status, resultCode, message, data) => {
    }

    merchantStatusSuccess = (status, resultCode, message, data) => {
        console.log(JSON.stringify(data))
        this.setState({merchantStatus: data});
    }

    merchantStatusError = (status, resultCode, message, data) => {
    }

    focusStoreLoad = () => {
        if (this.code) {
            api.merchantInfoEvent({merchantCode: this.code}, this.merchantInfoSuccess, this.merchantInfoError);
        }
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data && data.merchant) {
            var merchantData = data.merchant;

            // 是否关注
            let isFavorites = false;
            if (merchantData.isFavorites && merchantData.isFavorites == 0) {
                isFavorites = false;
            }
            if (merchantData.isFavorites && merchantData.isFavorites == 1) {
                isFavorites = true;
            }

            this.setState({data: merchantData, isFocus: isFavorites, role: data.role, isCompleteMerchantInfo: true},()=>{
                this.collectData();
            });
            if (merchantData.phone && merchantData.phone.length > 0) {
                this.phoneList = [];
                var arr = merchantData.phone.split(',');
                for (var i = 0; i < arr.length; i++) {
                    var item = arr[i];
                    if (item.length > 0) {
                        this.phoneList.push(item);
                    }
                }
            }
            //保存本地数据
            if (merchantData.code) {
                storage.setItem(
                    'merchant' + merchantData.code,
                    JSON.stringify(merchantData),
                    (error) => {
                    }
                );
            }
            //检测是否是自己的企业或者是旗下精英
            if (api.d.user) {
                if (data.role == '0' || data.role == '1' || data.role == '2') {
                    this.setState({isStaff: true});
                    this.state.isStaff = true;
                }
            }
        } else {
            this.setState({errorData: true});
        }
        if (data && data.mainStoreCode) {
            this.setState({mainStoreCode: data.mainStoreCode});
        }
        this.setState({coverStatus: "finish"});
    }

    merchantInfoError = (status, resultCode, message, data) => {
        this.setState({coverStatus: "finish"});
    }

    merchantConfigSuccess = (status, resultCode, message, data) => {
        if (data) {
            let newsTabName = NEWS_TAB_DEF_NAME;
            let eventTabName = EVENT_TAB_DEF_NAME;
            let tabArrConfig = [];
            let defTabIndex = 0;
            for (let i = 0; i < data.length; i++) {
                if (data[i].type == 'clerkNewsName') {
                    newsTabName = data[i].value;
                }else if (data[i].type == 'clerkProductName') {
                    eventTabName = data[i].value;
                }else if (data[i].type == 'merchantIndexCard') {
                    let bShowEventPage = false;
                    if (this.state.isStaff) {
                        //判断状态插入子页 并且是默认样式
                        if (this.state.merchantStatus && (this.state.merchantStatus.event || this.state.merchantStatus.alltypesEvent) && !this.fromClerkStyle) {
                            bShowEventPage = true;
                        }
                    }else {
                        //判断状态插入子页 并且是默认样式
                        if (this.state.merchantStatus && this.state.merchantStatus.event && !this.fromClerkStyle) {
                            bShowEventPage = true;
                        }
                    }

                    //0（商品列表在前，企业动态在后），1（企业动态在前，商品列表在后）
                    if (bShowEventPage) {
                        if (data[i] && data[i].value == "1") {
                            tabArrConfig = [
                                {key:'news', name:newsTabName, renderItem: this.renderNewsItem, requestNetworkData: this.loadNewsTabData},
                                {key:'event', name:eventTabName, renderItem: this.renderEventItem, requestNetworkData: this.loadEventTabData},
                            ]
                        }else {
                            tabArrConfig = [
                                {key:'event', name:eventTabName, renderItem: this.renderEventItem, requestNetworkData: this.loadEventTabData},
                                {key:'news', name:newsTabName, renderItem: this.renderNewsItem, requestNetworkData: this.loadNewsTabData},
                            ]
                        }
                    }else {
                        tabArrConfig = [
                            {key:'news', name:newsTabName, renderItem: this.renderNewsItem, requestNetworkData: this.loadNewsTabData},
                        ]
                    }
                    //设置默认跳转tab页面 换上zsList后有bug，无法跳转，
                    // if (this.homeTabRef && this.defSelectPageName && tabArrConfig.length) {
                    //     for (let i = 0; i < tabArrConfig.length; i++) {
                    //         if (tabArrConfig[i].key == this.defSelectPageName) {
                    //             this.defSelectPageName = null;
                    //             defTabIndex = i;
                    //             this.homeTabRef.setDefTab(i);
                    //             break;
                    //         }
                    //     }
                    // }
                }
            }
            this.initConfigTabArr(tabArrConfig, defTabIndex);
            this.loadEventTypeList();
            this.loadNewsTypeList();
        }
    }

    merchantConfigError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
    }

    initConfigTabArr = (tabArrConfig, defTabIndex) => {
        let numColumns = 1;
        let itemOfferLeft = 0;
        if (tabArrConfig[defTabIndex] && tabArrConfig[defTabIndex].key == 'event') {
            numColumns = 2;
            itemOfferLeft = Display.w1(12);
        }
        if (this.zsLitRed && this.zsLitRed.getIsRequestNetworkData()) {
            this.waittingSetStateData = {tabArr: tabArrConfig, numColumns:numColumns, curTabIndex:defTabIndex, itemOfferLeft:itemOfferLeft, status:'content'};
        }else {
            this.setState({tabArr: tabArrConfig, numColumns:numColumns, curTabIndex:defTabIndex, itemOfferLeft:itemOfferLeft, status:'content'});
        }
    }

    loadEventTabData = async (pageIndex) => {
        const pageSize = 20;
        try {
            var params = {};
            params.pageIndex = pageIndex;
            params.pageLimit = pageSize;
            params.merchantCode = this.code;
            params.storeCode = this.code;
            params.sortType = 'customize';
            params.sortOrder = 'asc';

            if(this.state.isStaff){
                params.typeCodes = JSON.stringify(['original','inreward','universalRebate']);
            }else{
                params.typeCodes = JSON.stringify(['original','universalRebate']);
            }
            if (this.categoryCode !== null) {
                params.categoryCode = this.categoryCode;
            }
            if (Platform.OS === "ios" && api.d.event_hidden == 1) {
                params.excludedProductTypeCodes = JSON.stringify(['virtual']);
                params.hidden = 1;
            }
            const resoult = await eventFastHomePageAsync(params);
            if (resoult) {
                const {status, resultCode, message, data, success} = resoult;
                this.setState({isLoadingContent: false});
                if (success) {
                    let list = data.list;
                    return new Promise((resole, reject) => {
                        for (let i = 0; i < list.length; i++) {
                            list[i].height = util.getDragonListItemHeight(list[i], true) + Display.w1(10);
                        }
                        resole(list)
                    })
                }else {
                    Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    this.zsLitRed && this.zsLitRed.endRefresh();
                }
            }
        } catch (e) {
            this.zsLitRed && this.zsLitRed.endRefresh();
        }
    }

    loadNewsTabData = async (pageIndex) => {
        const pageSize = 20;
        try {
            var params = {};
            params.pageIndex = pageIndex;
            params.pageLimit = pageSize;
            params.scope = 'merchant';
            params.includePlatform = true;
            params.setMerchant = true;
            params.merchantCode = this.code;
            params.hidden = 1;
            params.useCache = "no";
            if (this.newsType) {
                params.type = this.newsType;
            }
            const resoult = await merchantNewsPageAsync(params);
            if (resoult) {
                const {status, resultCode, message, data, success} = resoult;
                this.setState({isLoadingContent: false});
                if (success) {
                    let list = data.list;
                    return new Promise((resole, reject) => {
                        for (let i = 0; i < list.length; i++) {
                            let item = list[i];
                            item.height = NewsUtil.getNewsItemViewHeight(item) + Display.w1(10);
                        }
                        resole(list)
                    })
                }else {
                    this.zsLitRed && this.zsLitRed.endRefresh();
                    Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            }
        } catch (e) {
            this.zsLitRed && this.zsLitRed.endRefresh();
        }
    }

    loadNewsTypeList = () => {
        api.bizUserMerchantNewPublishedTypeList({merchantCode:this.code, hidden:1}, this.loadNewsTypesSuccess);
    };

    loadNewsTypesSuccess = (status, resultCode, message, data) => {
        var newList = data ? data : [];
        this.setState({newsTypeArr:newList});
    };

    //分类列表
    loadEventTypeList = () => {
        if (this.code) {
            var params = {};
            params.storeCode = this.code;
            params.countEvent = 0;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.productStatuses = JSON.stringify([1]);
            if(this.state.isStaff){
                params.typeCodes = JSON.stringify(['original','inreward','universalRebate']);
            }else{
                params.typeCodes = JSON.stringify(['original','universalRebate']);
            }
            api.eventType_eventTypeListget(params, this.loadEventTypeListSuccess);
        }
    }

    loadEventTypeListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({eventTypeList:data.typeList});
        }
    }

    //上拉刷新
    _onRefresh = () => {
        var params = {merchantCode: this.code};
        if (api.d.user) {
            params.userId = api.d.user.id;
        }
        api.merchantInfoEvent(params, this.merchantInfoSuccess, this.merchantInfoError)
    }

    //状态栏随着滑动变色
    _onScroll = (event) => {
        //加载更多
        let y = event.nativeEvent.contentOffset.y;
        let color = "#ffffff";
        let trans = "00";
        let num = 0;
        let titleTextColor = 'white'
        if (y < screenW * 2 / 3) {
            if (y < Display.w1(105)) {
                titleTextColor = "white";
            }else {
                titleTextColor = "black";
            }
            num = parseInt(y / (screenW * 2 / 3) * 256);
            if (num > 0) {
                trans = "" + (parseInt(num / 16)).toString(16) + "" + (num % 16).toString(16);
            }
        } else {
            trans = "ff";
            titleTextColor = "black";
        }
        color = color + trans;

        if (this.floatTitleRef && this.floatTitleRef.getShopCardRef() && titleTextColor == "black") {
            this.floatTitleRef.getShopCardRef().setImage(<Image source={require('../img/merchant/cartNomal.png')} style={{width: Display.w1(26), height: Display.w1(26)}}/>);
        } else if (this.floatTitleRef && this.floatTitleRef.getShopCardRef()) {
            this.floatTitleRef.getShopCardRef().setImage(<Image source={require('../img/merchant/cartImage.png')} style={{width: Display.w1(26), height: Display.w1(26)}}/>);
        }
        if (this.floatTitleRef) {
            this.floatTitleRef.setState({titleBgColor: color, statusBgColor:titleTextColor});
        }
    }

    apiAddToMyCollect = () => {
        const {addCollectParams} = this.state
        addToMyCollect(addCollectParams, (status, resultCode, message, data) => {
            this.setState({isFocus: true})
            Toast.show('收藏成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        })
    }

    cancelCollection = () => {
        const {addCollectParams} = this.state
        cancelCollect(addCollectParams, (status, resultCode, message, data) => {
            this.setState({isFocus: false})
            Toast.show('取消成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        })
    }

    clickOnTheFocus = () => {
        // if (this.state.isFocus) {
        //     Toast.show('已收藏', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        //     return
        // }
        let focus = !this.state.isFocus;
        if (focus) {
            this.apiAddToMyCollect();
        }else {
            this.cancelCollection();
        }
    }

    _onLayoutHeadView = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.setState({bannerHeight: height});
    }

    _stickyLayout = e => {
        let { height } = e.nativeEvent.layout;
        this.setState({
            stickContentShrinkHeight: height
        })
    }

    btnShare = (shareImage) => {
        const { isCompleteMerchantInfo } = this.state
        if (!isCompleteMerchantInfo) {
            Toast.show('请稍后再试！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
        if (this.state.data) {
            if (!shareImage || (shareImage && shareImage.length == 0)) {
                Toast.show('没有可分享的图片', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }

            if (this.state.data.status && this.state.data.status == 1 && this.state.data.hidden !== 1) {
                this.shareProductMerchant();
            }else {
                Toast.show('企业状态异常，无法分享', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
        }
    }

    shareProduct = (data) => {
        this.setState({shareShow: !this.state.shareShow, shareData: data});
    }

    shareProductMerchant = () => {
        // if(this.state.isOffice){
        //     this.simpleShare = false;
        //     this.setState({shareShowMerchant:true});
        // }else{
        //     this.setState({showShareType:true});
        // }
        //不显示选择了，暂时只分享精简版
        if (this.state.data && this.state.data.status && this.state.data.status == 1) {
            this.setState({shareShowMerchant: true});
        } else {
            let statusString = util.getMerchantStatusString(this.state.data);
            if (statusString) {
                Toast.show(statusString + '，暂不支持分享', {
                    duration: Toast.durations.SHORT,
                    position: Toast.positions.BOTTOM
                });
            }
        }

    };

    ///打电话
    showLine = () => {
        this.setState({showLine: true});
    }
    showLineOff = (line) => {
        this.setState({showLine: false});
        if (this.phoneList.length > 0 && this.phoneList[line]) {
            this.callPhone(this.phoneList[line]);
        }
    }

    btnCallPhone = () => {
        if (this.phoneList.length == 1) {
            this.callPhone(this.phoneList[0]);
        } else if (this.phoneList.length > 0) {
            this.showLine();
        }
    }

    callPhone = (phone) => {
        Linking.canOpenURL("tel:" + phone).then(supported => {
            if (supported) {
                return Linking.openURL("tel:" + phone);
            }
        }).catch((err) => {
        });
    }

    _keyExtractor = (item, index) => {
        return "index" + index;
    }

    renderEventItem = (item, index) => {
        return (
            <View style={{marginTop:Display.w1(8)}}>
                <MerchantDragonListItem data={item} isWaterfallList={true}/>
            </View>
        );
    }

    renderNewsItem = (item, index) => {
        return (
            <View style={{marginTop:Display.w1(8)}}>
                <MerchantNewsItem data={item}
                                  bShowBuyButton={true}
                                  code={this.code}
                                  scene={this.scene}
                                  sceneDT={this.sceneDT}
                />
            </View>
        )
    }

    changeTab = (index) => {
        if (this.zsLitRed) {
            this.zsLitRed.switchTags(index);
        }

        if (this.state.tabArr[index] && this.state.tabArr[index].key == 'event') {
            this.setState({numColumns:2, itemOfferLeft:Display.w1(12), curTabIndex:index});
            this.loadEventTypeList();
        }else {
            this.loadNewsTypeList();
            this.setState({numColumns:1, itemOfferLeft:0, curTabIndex:index});
        }
    }

    openAllEventTypes = () => {
        if (this.code) {
            var params = {};
            params.storeCode = this.code;
            params.countEvent = 1;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.productStatuses = JSON.stringify([1]);
            if(this.state.isStaff){
                params.typeCodes = JSON.stringify(['original','inreward','universalRebate']);
            }else{
                params.typeCodes = JSON.stringify(['original','universalRebate']);
            }
            this.openView('MerchantCardCategorySelectPage', {
                merchantCode: this.code,
                eventTypeParams: params,
                bShowAllCategory: true,
                onPressItemFunc: (code) => {
                    if (this._stickyContentRef) {
                        this._stickyContentRef.changeEventType(code);
                    }
                }
            })
        }
    }

    renderInitLoadingView = () => {
        if (this.state.coverStatus == "loading") {
            return (
                <Image style={[styles.absolute, {width: constant.WINDOW.width, height: constant.WINDOW.height}]}
                       source={require("../img/empty/merchantEmpty.png")}/>
            )
        }

        return null;
    }

    stickyContentView = () => {
        if (this.state.tabArr[this.state.curTabIndex]) {
            return (
                <StickyContentView
                    ref={(ref) => {
                        this._stickyContentRef = ref;
                    }}
                    data={this.state.data}
                    merchantCode={this.code}
                    onLayoutStickyHeightFunc={this._stickyLayout}
                    newsTypeArr={this.state.newsTypeArr}
                    eventTypeList={this.state.eventTypeList}
                    role={this.state.role}
                    merchantStatus={this.state.merchantStatus}
                    tabKey={this.state.tabArr[this.state.curTabIndex].key}
                    onPressEventType={this.onPressEventType}
                    onPressNewsType={this.onPressNewsType}
                    onPressAllEventType={this.openAllEventTypes}
                />
            );
        }
    }

    //滚动图
    renderCarouselView = () => {
        return(<CarouselView data={this.state.data} height={CAROUSEL_VIEW_H}/>)
    }

    //企业基本信息框
    renderMerchantBasicInfoView = () => {
        return (
            <BasicInfoView data={this.state.data} fromClerkStyle={this.fromClerkStyle} merchantCode={this.code} phoneList={this.phoneList}
                           favoritesCount={this.state.favoritesCount} isFocus={this.state.isFocus} bMerchantHaveBuyVip={this.state.bMerchantHaveBuyVip}
                           mainStoreCode={this.state.mainStoreCode} onPressMap={this.navMapEchart} onPressFocus={this.clickOnTheFocus} onPressPhone={this.btnCallPhone}
                           merchantStatus={this.state.merchantStatus} isLiveStatus={this.isLiveStatus} returnToTheStudio={this.returnToTheStudio}
            />
        );
    }

    _onLayout = (e) => {
        if (e && e.nativeEvent &&e.nativeEvent.layout) {
            let {x, y, width, height} = e.nativeEvent.layout;
            this.screenH = height;
        }
    }

    renderTopView = () => {
        return (
            <React.Fragment>
                <View onLayout={this._onLayoutHeadView}>
                    {/*滚动图*/}
                    {this.renderCarouselView()}
                    {this.renderMerchantBasicInfoView()}
                    <View style={{height:Display.w1(12)}}/>
                </View>
                {/*tab列表栏*/}
                {
                    !this.fromClerkStyle ?
                        <MerchantHomeTabView onPressChangeTab={this.changeTab} height={TAB_VIEW_H} tabArr={this.state.tabArr}
                                             ref={(ref) => this.homeTabRef = ref}
                        />
                        :null
                }
            </React.Fragment>
        )
    }

    renderSkeletonEvent = () => {
        return (
            <View style={{
                width: screenW / 2 - Display.w1(12),
                marginHorizontal: Display.w1(8),
                height: Display.w1(304),
                borderRadius: Display.w1(12),
                marginBottom: Display.w1(8),
                backgroundColor: '#eeeeee',
                overflow: 'hidden'
            }}>
                <View style={{
                    position: 'absolute',
                    width: '100%',
                    height: Display.w1(120),
                    backgroundColor: '#ffffff',
                    bottom: 0,
                    left: 0
                }}/>
            </View>
        );
    }

    renderSkeletonNews = () => {
        return (
            <View style={{
                width: screenW - Display.w1(32),
                paddingHorizontal:Display.w1(16),
                height: Display.w1(400),
                borderRadius: Display.w1(12),
                marginLeft: Display.w1(16),
                backgroundColor: '#ffffff',
                overflow: 'hidden'
            }}>
                <View style={[styles.editLine, {height:Display.w1(60)}]}>
                    <View style={{width: Display.w1(36), height: Display.w1(36), backgroundColor: '#eee', borderRadius:8}}/>
                    <View style={{width:Display.w1(150), height: Display.w1(10), backgroundColor: '#eee', borderRadius:Display.w1(10), marginLeft:8}}/>
                </View>
                <View style={{width:Display.w1(310), height: Display.w1(10), backgroundColor: '#eee', borderRadius:Display.w1(10)}}/>
                <View style={{flex: 1, backgroundColor: '#eee', marginVertical:Display.w1(12), borderRadius:8}}/>
            </View>
        );
    }

    renderContentView = () => {
        let { isLoadingContent } = this.state
        var swiperList = this.state.data && this.state.data.albumBg ? this.state.data.albumBg : [];

        //分享卡片
        var shareImage = util.getMerchantInfoHeadimg(this.state.data);
        if (shareImage == "") {
            if (swiperList && swiperList.length > 0) {
                shareImage = swiperList[0];
            }
        }
        var title = this.state.shareData ? this.state.shareData.title : "商品名称";
        var merchantName = this.state.data ? this.state.data.name : "企业名称";
        var merchantInro = this.state.data ? this.state.data.intro : "企业详情";

        var infoContent = this.state.shareData ? this.state.shareData.description : "商品详情";

        var shareImg = '';
        if (this.state.shareData && this.state.shareData.fileJson) {
            try {
                var file = util.jsonParse(this.state.shareData.fileJson)
                shareImg = file.illustration[0];
            } catch (e) {
            }

        }

        let skeletons = []
        let currentUrl = this.loadNewsTabData;
        for (let i = 0; i < this.state.tabArr.length; i++) {
            if (this.state.tabArr[i].key == 'event') {
                skeletons.push(this.renderSkeletonEvent);
            }else if (this.state.tabArr[i].key == 'news') {
                skeletons.push(this.renderSkeletonNews)
            }
        }
        if (this.state.tabArr.length) {
            currentUrl = this.state.tabArr[0].requestNetworkData;
        }

        return (
            <View onLayout={this._onLayout} style={{backgroundColor: 'transparent', flex: 1}}>
                {this.renderInitLoadingView()}
                <ZSList
                    wrapStyles={{minHeight: 500}}
                    ref={(ref) => this.zsLitRed = ref}
                    type={'waterfallList'}
                    renderItem={this.renderEventItem}
                    renderHeader={this.renderTopView}
                    shrinkHeight={Math.abs(this.state.bannerHeight - this.state.titleHeight)}
                    stickyContent={this.stickyContentView}
                    stickContentShrinkHeight={Math.abs(this.state.stickContentShrinkHeight)}
                    onScroll={this._onScroll}
                    itemOfferLeft={this.state.itemOfferLeft}
                    numColumns={this.state.numColumns}
                    onRefreshCallBackFunction={this._onRefresh}
                    waterfallItemStyles={{
                        justifyContent: 'center',
                        backgroundColor: global_mainColor.backgroundColor
                    }}
                    isLoadingContent={isLoadingContent}
                    callbackRequestNetworkVoid={()=>{
                        if (this.waittingSetStateData) {
                            this.setState(this.waittingSetStateData);
                            this.waittingSetStateData = null;
                        }
                    }}
                    requestNetworkData={currentUrl}
                    children={this.state.tabArr}
                    skeletons={skeletons}
                />
                {/*浮动标题栏*/}
                <FloatTitleView ref={ref => this.floatTitleRef = ref} data={this.state.data} onPressShare={this.btnShare}
                                onLayout={(height) => {
                                    if (this.state.titleHeight === 0) {
                                        this.setState({titleHeight:height});
                                    }
                                }}
                />
                {/*企业过期提示*/}
                {
                    this.state.data && this.state.data.status !== undefined && this.state.data.status !== null && api.d.user && api.d.user.merchantCode == this.code ?
                        <MerchantPastDuePopupTips merchantData={this.state.data}/>
                        : null
                }
                {
                    this.state.shareShow && this.state.shareData && this.state.shareData.merchant ?
                        <ShareModule
                            titleString={title}
                            descriptionString={infoContent}
                            imgUrl={shareImg}
                            isShow={this.state.shareShow}
                            height={this.screenH}
                            type={'shopProduct'}
                            goBackKey={'BusinessHomePage'}
                            data={this.state.shareData}
                            bottomArray={['海报', '微信', '朋友圈', '链接']}
                            isStaff={this.state.isStaff}
                            eventCode={this.state.shareData.code}
                            activityType={this.state.shareData.typeCode}
                            userId={this.state.shareData.merchant.userId}
                            merchantCode={this.state.shareData.merchant.code}
                            cancle={() => this.setState({shareShow: false})}/> : null
                }
                {
                    this.state.shareShowMerchant && this.code ?
                        <ShareModule
                            titleString={merchantName}
                            descriptionString={merchantInro}
                            merchantCode={this.code}
                            imgUrl={shareImage}
                            isShow={this.state.shareShowMerchant}
                            userId={this.userId}
                            height={this.screenH}
                            type={'merchant'}
                            goBackKey={'BusinessHomePage'}
                            data={this.state.data}
                            bottomArray={this.state.merchantStatus && this.state.merchantStatus.event && this.state.isCommodity ? ['微信', '朋友圈', '链接', '短信', '海报'] : ['微信', '朋友圈', '链接', '短信']}
                            cancle={() => this.setState({shareShowMerchant: false})}/> : null
                }
                {
                    this.state.showLine ?
                        <PopupWindow visible={this.state.showLine} mOpacity={1}
                                     backgroundColor="#40404030">
                            <View style={[styles.absolute, {width: constant.WINDOW.width, bottom: 0}]}>
                                <DropDownMenu callback={this.showLineOff} mText={this.phoneList} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        : null
                }
                {
                    this.state.showShareType ?
                        <TouchableOpacity
                            style={[styles.absolute, {height: '100%', width: screenW, backgroundColor: "transparent"}]}
                            mOpacity={1} onPress={() => {
                            this.setState({showShareType: false})
                        }}>
                            <ShareMerchantSelected
                                onSimple={() => {
                                    this.simpleShare = true;
                                    this.setState({shareShowMerchant: true, showShareType: false})
                                }}
                                onNomal={() => {
                                    this.simpleShare = false;
                                    this.setState({shareShowMerchant: true, showShareType: false})
                                }}
                                right={Display.w1(12)} top={this.state.titleHeight}/>
                        </TouchableOpacity> : null
                }
                {
                    this.messageData ?
                        <TouchableOpacity
                            style={[styles.absolute, {bottom: Display.w1(104), right:12, zIndex: 10}]}
                            mOpacity={1}
                            onPress={()=>{
                                if (this.redPackageModal && this.messageData) {
                                    this.redPackageModal.openRedView(this.messageData)
                                }
                            }}
                        >
                            <Image source={require("../message/image/attachmentRedbg.png")} style ={{width:Display.w1(70),height:Display.w1(70)}}/>
                        </TouchableOpacity> : null
                }
                <RedPackageModal ref={(ref) => {this.redPackageModal = ref;}} redPackageScreenH={this.screenH} openRedPackageCallback={(data)=>{
                    DeviceEventEmitter.emit('RedPackageStatusPush',data);
                }} />
            </View>
        );
    }

    render = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
        );
    };

}

export default BusinessHomePage;

