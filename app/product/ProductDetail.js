'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {
    View,
    Image,
    Linking,
    TouchableOpacity,
    ListView,
    Dimensions,
    Platform,
    DeviceEventEmitter,
    StatusBar
} from 'react-native';

import Toast from "react-native-root-toast";
import styles from "../core/styles";
import util from "../core/util";
import NavView from '../core/NavView';
import press from "../core/press";
import api from "../core/api"
import ScrollView from "../component/scrollview";
import Display from "../core/Display";
import TextView from "../component/TextView";
import constant from "../core/constant";
import MultiView from "../component/multiview";
import EventOrderConfirm from "../order/EventOrderConfirm";
import PopupTips from "../component/PopupTips";
import ShareProduct from "../ShareProduct";
import PayPasswordPopup from "../component/PayPasswordPopup";
import PayPasswordErrorPopup from "../component/PayPasswordErrorPopup";
import ShopSkuSelectPopup from "../shoppingcart/ShopSkuSelectPopup";
import ProductLogisticsItem from "../logistics/ProductLogisticsItem";
import ProductImageListView from "./ProductImageListView";
import ProductTimeView from "./ProductTimeView";
import ProductTopDataView from "./ProductTopDataView";
import radar from "../component/radar";
import ShareModule from "../component/shareModule";
import {addToMyCollect} from "../pages/myFavorite/assets/apis";
import ProductCarousel from "./ProductCarousel";
import ProductStatusBar from "./ProductStatusBar";
import ProductBottomView from "./ProductBottomView";
import ProductMerchantInfoView from "./ProductMerchantInfoView";
import ProductOrderInputView from "./ProductOrderInputView";
import { connect } from 'react-redux';
import proudctApi from "./api/index";
import InrewardPrice from "./components/InrewardPrice";
import productUtil from "./ProductUtil";
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive";
// import ProductCountDownView from "./ProductCountDownView";
import RedPackageModal from "../message/page/redenvelope/redModal";
import productApi from "./api";
import {changeSku} from "./redux/action/DetailDataAction";

class ProductDetail extends NavView {
    constructor(props) {
        super(props);
        this.ds = new ListView.DataSource({rowHasChanged: (r1, r2) => r1 !== r2});
        this.phoneList = [];
        this.messageData = null;
        //data 和 eventCode二选一传一个
        var data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data) {
            data = this.props.navigation.state.params.data;
            if (data && data.messageData) {
                this.messageData = data.messageData;
            }
        }
        this.allowCancelCollection = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.allowCancelCollection) {
            this.allowCancelCollection = this.props.navigation.state.params.allowCancelCollection;
        }

        this.eventCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.eventCode) {
            this.eventCode = this.props.navigation.state.params.eventCode;
        }
        //内部活动必传
        this.clerk_code = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.clerk_node) {
            this.clerk_code = this.props.navigation.state.params.clerk_node;
        }

        this.typeCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.typeCode) {
            this.typeCode = this.props.navigation.state.params.typeCode;
        }

        this.parentUserId = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.parentUserId) {
            this.parentUserId = this.props.navigation.state.params.parentUserId;
        }

        //是否是自己名片，是否是下级名片
        this.isMineClerk = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.isMineClerk) {
            this.isMineClerk = this.props.navigation.state.params.isMineClerk;
        }
        this.isMerchant = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.isMerchant) {
            this.isMerchant = this.props.navigation.state.params.isMerchant;
        }

        this.screenW = Dimensions.get('window').width;
        this.screenH = Dimensions.get('window').height;

        if (this.props.navigation.state.params && this.props.navigation.state.params.liveWH) {
            this.screenW = this.props.navigation.state.params.liveWH.winWidth;
            this.screenH = this.props.navigation.state.params.liveWH.winHeight;
        }

        this.voiceControlCallback = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.voiceControlCallback){
            this.voiceControlCallback = this.props.navigation.state.params.voiceControlCallback;
        }

        if (!this.eventCode && data) {
            this.eventCode = data.code;
        }

        if (!this.typeCode && data) {
            this.typeCode = data.typeCode;
        }

        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key) {
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }

        //是否自动加入购物车
        this.addShoppingCarAuto = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.addShoppingCarAuto) {
            this.addShoppingCarAuto = this.props.navigation.state.params.addShoppingCarAuto;
        }

        this.scene = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.scene) {
            this.scene = this.props.navigation.state.params.scene;
        }

        this.sceneDT = '0';
        if (this.props.navigation.state.params && this.props.navigation.state.params.sceneDT) {
            this.sceneDT = this.props.navigation.state.params.sceneDT;
        }

        if (this.props.navigation.state.params && this.props.navigation.state.params.clerkId && this.props.navigation.state.params.merchantCode) {
            this.scene = 'clerk';
            this.sceneDT = this.props.navigation.state.params.clerkId;
        }
        // this.eventCode = '1635727052014103167'

        this.state = {
            data: data,
            productSpecList: [],
            attendPerson: {},
            shareShow: false,
            shareRewardShow: false,
            showVideo: true,
            status: 'content',
            PCityArea: "",
            areaArr: [],
            areaArrId: [],
            memo: "",    //备注
            apple_event_hidden: 1,
            coverStatus: 'loading',
            addCollectParams: {
                contentCode: this.eventCode,
                type: 'event'
            }
        };

        this.fillOrderY = 0;
        this.fillOrderHeight = 0;
        this.titleBarHeight = Display.w1(70);
        //内部商城 共享合伙人提成，事业合伙人提成
        this.maxBonus = 0;
        this.maxManagerBonus = 0;

        //输入完密码后重新获取优惠券
        this.reloadCouponAfterPsw = false;
    }

    componentWillMount() {

    }

    componentDidMount() {
        //监听是否登录
        this.refreshProduct = DeviceEventEmitter.addListener("refreshProduct", this.info);
        this.redPackageModalTime && clearTimeout(this.redPackageModalTime);
        this.redPackageModalTime = setTimeout(() => {
            if (this.redPackageModal && this.messageData) {
                this.redPackageModal.openRedView(this.messageData)
            }
            this.redPackageModalTime && clearTimeout(this.redPackageModalTime);
        }, 1000);

        this.info();
    }

    componentWillUnmount() {

        if (this.goBackKey) {
            this.props.navigation.goBack(this.goBackKey);
        }
        if (this.interval) {
            clearInterval(this.interval);
        }
        this.scrollTimer && clearTimeout(this.scrollTimer);
        this.refreshProduct && this.refreshProduct.remove();
        this.loginListener && this.loginListener.remove();
        if (this.voiceControlCallback){
            this.voiceControlCallback();
        }
        radar.cancelRadarCollect();
        radar.routingRecordRemove();
    }

    collectData = () => {
        let startTimestamp = new Date().getTime();
        this.radarCollect(startTimestamp);
    }

    radarCollect = (startTimestamp) => {
        let { dataArray } = this.props;
        let data = dataArray ? dataArray[this.eventCode] : null;
        if (data && data.code && startTimestamp && api.d.user && api.d.user.id) {
            if (RadarJumpRoutingRecord == 'clerk' && RadarJumpRoutingRecordCuId != ''){
                this.scene = RadarJumpRoutingRecord;
                this.sceneDT = RadarJumpRoutingRecordCuId;
            }
            let currentTimestamp = new Date().getTime();
            let merchantCode = data && data.merchant && data.merchant.code ? data.merchant.code : '';
            let params = {};
            params.eventCode = data.code;

            params.productCode = data && data.productCode ? data.productCode:''; //货源
            params.merchantCode = merchantCode;
            params.scene = this.scene != '' ? this.scene + merchantCode : 'APP' + merchantCode;
            params.sceneDT = this.sceneDT;
            params.visitor = 'app'+currentTimestamp+'abc', //游客标识：客户端+一串时间戳+随机字符串 例如：app2937489757987abc
            params.pageDescribe = '商品详情';
            params.progress = 1;
            params.higherLevelCode = this.state.data && this.state.data.userCode ? this.state.data.userCode : ''; //邀请人的userCode

            radar.getOfCurrentRadar('goods', params, startTimestamp);
        }
    }

    info = () => {
        let data  = this.data;
        if (this.eventCode) {
            const { dispatch } = this.props;
            proudctApi.getEventInfo({eventCode:this.eventCode},dispatch,
                (eventData)=>{
                //统一在这里获取完所有数据，然后子组件从reducer那里获取数据，后续再独立一个函数
                //职位信息
                if (api.d.user && eventData.merchant && eventData.merchant.code) {
                    let params = {};
                    params.merchantCode = eventData.merchant.code;
                    params.userId = api.d.user.id;
                    proudctApi.clerk_apply_check_status(params,dispatch);
                }
                //sku数组数据
                if(eventData && eventData.productCode){
                    proudctApi.productSpecList({productCode:eventData.productCode},dispatch)
                }

                let params = {};
                params.catalog = eventData.tagCode;
                params.catalogName = eventData.tagName;
                params.title = eventData.title;
                params.eventCode = eventData.code;
                api.addStoreBrowRecord(params);
                this.collectData();

                this.initSukMapData(eventData);
                this.getAddrAndPayData();
            });
        } else {
            //刷新一下数据
            if (data && data.code) {
                const { dispatch } = this.props;
                proudctApi.getEventInfo({eventCode:data.code},dispatch,(eventData)=>{
                    if (api.d.user && eventData.merchant && eventData.merchant.code) {
                        let params = {};
                        params.merchantCode = eventData.merchant.code;
                        params.userId = api.d.user.id;
                        proudctApi.clerk_apply_check_status(params,dispatch)
                    }
                    //sku数组数据
                    if(eventData && eventData.productCode){
                        proudctApi.productSpecList({productCode:eventData.productCode},dispatch)
                    }

                    let params = {};
                    params.catalog = eventData.tagCode;
                    params.catalogName = eventData.tagName;
                    params.title = eventData.title;
                    params.eventCode = eventData.code;
                    api.addStoreBrowRecord(params);
                    this.collectData();
                    this.initSukMapData(eventData);
                    this.getAddrAndPayData();
                });

            }
        }
        api.configVars(this.configVarsSuccess, this.configVarsError);
    }

    configVarsSuccess = (status, resultCode, message, data) => {
        if (data && data.apple_event_hidden) {
            let event_hidden = parseInt(data.apple_event_hidden);
            this.setState({apple_event_hidden: event_hidden})
        }
    }
    configVarsError = (status, resultCode, message, data) => {
    };

    initData = () => {
        let { dataArray } = this.props;
        let data = dataArray ? dataArray[this.eventCode] : null;
        this.typeCode = data ? data.typeCode : null;
        if (data && data.merchant && data.merchant.phone) {
            if (data.merchant.phone.length > 0) {
                this.phoneList = [];
                var arr = data.merchant.phone.split(',');
                for (var i = 0; i < arr.length; i++) {
                    var item = arr[i];
                    if (item.length > 0) {
                        this.phoneList.push(item);
                    }
                }
            }
        }

        if (data && data.code && data.attendNum > 0) {
            this.loadPerson();
        }
        //获取物流信息和支付信息
        // 收集雷达数据
    }

    sort = (a, b) => {  //自定义函数排序
        var minLength = a.length;
        if (minLength > b.length) {
            minLength = b.length;
        }
        for (var i = 0; i < minLength; i++) {
            if (a.charCodeAt(i) !== b.charCodeAt(i)) {
                var q = a.charCodeAt(i);
                var w = b.charCodeAt(i);
                var aa = a.charCodeAt(i) - b.charCodeAt(i)
                return aa;
            }
        }
        if (a.length < b.length) {
            return -1;
        } else {
            return 1;
        }
    }

    //状态栏随着滑动变色
    _onScroll = (event) => {
        var y = event.nativeEvent.contentOffset.y;
        var contentSizeHeight = event.nativeEvent.contentSize.height; //scrollView contentSize高度
        var oriageScrollHeight = event.nativeEvent.layoutMeasurement.height; //scrollView高度

        var color = "#ffffff";
        var bgColor = "#ffffff";
        var trans = "00";
        var num = 0;
        let opacity = 0;
        if (y < this.screenW * 2 / 3) {
            num = parseInt(y / (this.screenW * 2 / 3) * 256);
            opacity = num / 255;
            if (num > 0) {
                trans = "" + (parseInt(num / 16)).toString(16) + "" + (num % 16).toString(16);
            }
            bgColor = "#ffffff";
            if (Platform.OS === 'android') {
                //初始化颜色
                //StatusBar.setBarStyle("light-content"); //状态栏文字颜色
            }
        } else {
            trans = "ff";
            opacity = 1;
            bgColor = "#323232";
            if (Platform.OS === 'android') {
                //StatusBar.setBarStyle("dark-content"); //状态栏文字颜色
            }
        }
        color = color + trans;
        var showBottom = true;
        if (y > this.fillOrderY - this.fillOrderHeight / 2) {
            showBottom = false;
        }

        // console.warn('contentSizeHeight====='+contentSizeHeight,'yyyyyyy===='+y)
        if (y > constant.WINDOW.height) {
            this.pauseVideo();
        }

        //暂停视频播放
        if (y > this.screenW - Display.w1(70)) {
            if (this.videoRef) {
                this.videoRef.pause();
            }
        }

        //计算位置，
        let index = 0;
        if (y >= this.layoutDetailiY) {
            index = 1;
            if (y > this.layoutOrderY) {
                index = 2;
            }
        }
        if (y + oriageScrollHeight >= contentSizeHeight - 50) {
            index = 2;
        }
        if (index == 2) {
            showBottom = false;
        }

        if(this.productStatusBar){
            this.productStatusBar.setColor(opacity,bgColor,color,index);
        }

        if(this.refBottom && this.refBottom.showBottomView){
            this.refBottom.showBottomView(showBottom);
        }

    }

    btnShare = () => {
        let { dataArray, isStaffArray} = this.props;
        let data = dataArray ? dataArray[this.eventCode] : null;

        let merchantCode = data.merchant.code;
        let isStaff = -1;
        if(isStaffArray && merchantCode && api.d.user && api.d.user.id){
            isStaff = isStaffArray[merchantCode+""+api.d.user.id];
        }
        let skuDataMap = productUtil.skuDataMap(data);

        if(!data || !skuDataMap){
            return;
        }
        if (this.videoRef) {
            this.videoRef.pause();
        }
        let user = api.d.user;
        if (user == null) {
            DeviceEventEmitter.emit('NavView', {func: 'navigate', name: "Login", options: null});
            return;
        }
        //内部商城 共享合伙人提成，事业合伙人提成
        let maxBonus = 0;
        let maxManagerBonus = 0;

        if (data && data.typeCode == 'inreward') {
            let map = skuDataMap;
            for (var i in map) {
                if (map[i].bonus > maxBonus) {
                    maxBonus = map[i].bonus;
                }
                if (map[i].managerBonus > maxManagerBonus) {
                    maxManagerBonus = map[i].managerBonus;
                }
            }
        }

        var bonus = 0;
        if (isStaff == 0 && maxBonus > 0) {
            bonus = maxBonus;
        } else if (isStaff == 1 && maxManagerBonus > 0) {
            if(maxBonus > 0){
                bonus = maxManagerBonus + maxBonus;
            }else{
                bonus = maxManagerBonus;
            }

        }
        //等于0不提示
        if (bonus > 0) {
            bonus = util.fen2yuan(bonus);
            util.AlertDialog("分享佣金", "分享给好友，Ta购买成功后您最多可获得佣金¥" + bonus,
                () => {
                    this.setState({shareRewardShow: !this.state.shareRewardShow});
                    api.rewardEvent_attend(data.code, this.addRewardSuccess, this.addRewardError);
                });
        } else {
            this.setState({shareRewardShow: !this.state.shareRewardShow});
            api.rewardEvent_attend(data.code, this.addRewardSuccess, this.addRewardError);
        }
    }

    eventAttend = () => {
        let { dataArray } = this.props;
        let data = dataArray ? dataArray[this.eventCode] : null;
        //刷新优惠券
        DeviceEventEmitter.emit('shareCoupons')
        console.log('我这里分析得不出东西么???********************')
        //要分活动拿优惠券
        if (data && data.code) {
            if (data.typeCode == "universalRebate") {
                api.rebateEvent_attend(data.code, this.addDiscountSuccess, this.addDiscountError);
            } else if (data.typeCode == "original") {
                api.originalEvent_attend(data.code, this.addDiscountSuccess, this.addDiscountError);
            } else if (data.typeCode == "inreward") {
                api.inRewardEvent_attend(data.code, this.addDiscountSuccess, this.addDiscountError);
            }
        }

    }

    addRewardSuccess = (status, resultCode, message, data) => {
    }
    addRewardError = (status, resultCode, message, data) => {

    }
    addDiscountSuccess = (status, resultCode, message, data) => {
        if (data) {
            if (this.videoRef) {
                this.videoRef.pause();
            }
            //获取优惠券
            if (api.d.user) {
                this.getCoupon();
            }
        }
    }

    addDiscountError = (status, resultCode, message, d) => {
        let { dataArray } = this.props;
        let data = dataArray ? dataArray[this.eventCode] : null;

        if (resultCode == "duplicate_error") {
            if (this.videoRef) {
                this.videoRef.pause();
            }
            this.openView("EventOrderConfirm", {data: data, go_back_key: this.props.navigation.state.key});
        }
    }

    //支付部分
    checkPinSuccess = (pin) => {
        this.dataIssue(pin);
    }

    showPswErrPopup = () => {
        // console.warn('sssss')
        if (this.passwordErrorPopup) {
            this.passwordErrorPopup.showPopup();
        }
    }

    pauseVideo = () => {
        if (this.videoRef) {
            this.videoRef.pause();
        }
    }

    openMerchant = () => {
        let { dataArray } = this.props;
        let data = dataArray ? dataArray[this.eventCode] : null;
        if (data) {
            if(this.videoRef){
                this.videoRef.pause();
            }

            util.touchRouterWechat(data.merchant.code, 'home',  {
                userId: data.merchant.userId,
                code: data.merchant.code,
                scene:'order',
                sceneDT:data.id ? data.id : '0',
            });
        }
    }

    openMapAddr = () => {
        let { dataArray } = this.props;
        let data = dataArray ? dataArray[this.eventCode] : null;

        let addr = '';
        let lat = '';
        let lng = '';
        let name = '';

        //定位地址,统一用store
        if (data && data.product && data.product.store && data.product.store.lng && data.product.store.lat) {
            addr = data.product.store.addr;
            lat =  data.product.store.lat;
            lng = data.product.store.lng;
            name = data.product.store.name;
        }

        // 如果是物流到店就用代理的地址
        if (data && data.product && data.product.typeCode == "logistics" && data.addressType && data.addressType == 'merchant') {
            if (data.merchant && data.merchant.addr) {
                addr = data.merchant.addr;
            }
            if (data.merchant) {
                lat = data.merchant.lat;
                lng = data.merchant.lng;
                name = data.merchant.name;
            }
        }

        if (this.videoRef) {
            this.videoRef.pause();
        }
        this.openView('LocationFullScreen', {
            location: {
                lng: lng,
                lat: lat,
                addr: addr,
                name: name
            }
        });
    }

    serviceAdrr = () => {
        let { dataArray } = this.props;
        let data = dataArray ? dataArray[this.eventCode] : null;
        if (data && data.product && data.product.typeCode) {
            if (util.getTypeCodeType(data.product.typeCode) !== 'EntityProduct') {
                return null;
            }
            if (data.addressType == 'user') {
                return null;
            }
        } else {
            return null;
        }

        var maddr = "";
        var dis = "";

        if (data && data.address && data.lng && data.lat) {
            maddr = data.address;
            dis = util.distance(data.lng, data.lat, api.d.lng, api.d.lat);
        }


        //定位地址,统一用store
        if (data && data.product && data.product.store && data.product.store.lng && data.product.store.lat) {
            maddr = data.product.store.addr;
            dis = util.distance(data.product.store.lng, data.product.store.lat, api.d.lng, api.d.lat);
        }

        // 如果是物流到店就用代理的地址
        if (data && data.product && data.product.typeCode == "logistics" && data.addressType && data.addressType == 'merchant') {
            if (data.merchant && data.merchant.addr) {
                maddr = data.merchant.addr;
            }
            if (data.merchant) {
                dis = util.distance(data.merchant.lng, data.merchant.lat, api.d.lng, api.d.lat);
            }
        }

        return (
            <View style={{paddingRight: Display.w1(15), paddingLeft: Display.w1(15), backgroundColor: '#fff'}}>
                <View style={[styles.line, styles.middle, {height: Display.w1(30)}]}>
                    <TextView style={[styles.fontDeepMid16]}>导航</TextView>
                    <View style={{flex: 1}}></View>
                    <View onPress={this.showMap} style={[styles.line, styles.middle]}>
                        <View style={[styles.line, styles.middle]}>
                            <TextView style={[styles.fontNomal12]}>距离你</TextView>
                            <View style={{width: 4}}></View>
                            <TextView style={[styles.fontNomal12]}>{dis}</TextView>
                        </View>
                    </View>
                </View>
                <TouchableOpacity onPress={press.onPress(this.openMapAddr)}
                                  style={[styles.line, styles.middle, {paddingVertical: Display.w1(12)}]}>
                    <Image style={{tintColor: "#A0A0A0", width: 16, height: 16}}
                           source={require("../img/home/locationIcon.png")}></Image>
                    <View style={{width: Display.w1(16)}}></View>
                    <View style={[styles.line, styles.middle, {width: Display.w1(240)}]}>
                        <TextView ellipsizeMode={"tail"} numberOfLines={2}
                                  style={[styles.fontNomal14]}>{maddr}</TextView>
                    </View>
                </TouchableOpacity>
            </View>

        )
    }


    loadPerson = () => {
        let { dataArray } = this.props;
        let data = dataArray ? dataArray[this.eventCode] : null;
        if (data && data.code && data.typeCode !== "inreward") {
            api.brows_record_activity(data.code, this.loadPersonSuccess, this.loadPersonError);
        }
    }

    loadPersonSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({attendPerson: data});
        }
    }
    loadPersonError = (status, resultCode, message, data) => {
    }

    //选中sku的PropertiesStr
    getSelectPropertiesStr = () => {
        let { dataArray,specListArray,changeSkuMapReducer } = this.props;
        let data = dataArray[this.eventCode];
        let specList = specListArray[data.productCode]
        let mapData = changeSkuMapReducer[data.productCode]
        let skuDataMap = productUtil.skuDataMap(data);
        if(!data || !specList || !skuDataMap || !mapData){
            return ;
        }
        var selectLength = 0;
        var selectPropertiesArr = [];
        for (var i = 0; i < mapData.selectMap.length; i++) {
            if (mapData.selectMap[i]) {
                selectLength++;
                var str = mapData.selectMap[i].specCode + '=' + mapData.selectMap[i].value;
                selectPropertiesArr.push(str);
            }
        }
        var selectPropertiesStr = '';
        if (specList.length == selectLength) {
            selectPropertiesArr.sort(this.sort);

            for (var i = 0; i < selectPropertiesArr.length; i++) {
                selectPropertiesStr += selectPropertiesArr[i];
                if (i + 1 < selectPropertiesArr.length) {
                    selectPropertiesStr += '&';
                }
            }
            //假设排序后还不能匹配，则尝试所有组合匹配
            if (!(selectPropertiesStr && skuDataMap[selectPropertiesStr])) {
                if (selectPropertiesArr.length >= 2) {
                    var tempPropertiesStr = '';
                    var bFind = false;
                    for (var i = 0; i < selectPropertiesArr.length; i++) {
                        for (var j = 0; j < selectPropertiesArr.length; j++) {
                            if (i == j) {
                                continue;
                            } else {
                                tempPropertiesStr = selectPropertiesArr[i] + '&' + selectPropertiesArr[j];
                                if (tempPropertiesStr && skuDataMap[tempPropertiesStr]) {
                                    bFind = true;
                                    break;
                                }
                            }
                        }
                        if (bFind) {
                            selectPropertiesStr = tempPropertiesStr;
                            break;
                        }
                    }
                }
            }
        }
        return selectPropertiesStr;
    }

    getSelectPropertiesStrInit = (specArray , selectArray) => {
        let { dataArray, specListArray,changeSkuMapReducer } = this.props;
        //所有规格列表
        let data = dataArray[this.eventCode];
        let specList = specArray ? specArray : specListArray[data.productCode];
        let mapData =  changeSkuMapReducer[data.productCode];
        if((!specList || !mapData) && (!specArray || !selectArray) ){
            return '';
        }
        //选中的sku数组
        let selectArr = selectArray ? selectArray : mapData.selectMap;
        let skuDataMap = productUtil.skuDataMap(data);

        var selectLength = 0;
        var selectPropertiesArr = [];
        //按规则拼接选中的sku str，并存到selectPropertiesArr里面
        for (var i = 0; i < selectArr.length; i++) {
            if (selectArr[i]) {
                selectLength++;
                var str = selectArr[i].specCode + '=' + selectArr[i].value;
                selectPropertiesArr.push(str);
            }
        }

        var selectPropertiesStr = '';
        if (specList.length == selectLength) {
            //对selectPropertiesArr进行排序
            selectPropertiesArr.sort(this.sort);
            for (var i = 0; i < selectPropertiesArr.length; i++) {
                selectPropertiesStr += selectPropertiesArr[i];
                if (i + 1 < selectPropertiesArr.length) {
                    selectPropertiesStr += '&';
                }
            }

            //假设排序后还不能匹配,不匹配的原因可能是后台和我们的排序规则不一样，则尝试所有组合匹配
            if (!(selectPropertiesStr && skuDataMap[selectPropertiesStr])) {
                if (selectPropertiesArr.length >= 2) {
                    var tempPropertiesStr = '';
                    var bFind = false;
                    for (var i = 0; i < selectPropertiesArr.length; i++) {
                        for (var j = 0; j < selectPropertiesArr.length; j++) {
                            if (i == j) {
                                continue;
                            } else {
                                tempPropertiesStr = selectPropertiesArr[i] + '&' + selectPropertiesArr[j];
                                if (tempPropertiesStr && skuDataMap[tempPropertiesStr]) {
                                    bFind = true;
                                    break;
                                }
                            }
                        }
                        if (bFind) {
                            selectPropertiesStr = tempPropertiesStr;
                            break;
                        }
                    }
                }
            }
        }

        return selectPropertiesStr;
    }

    imageListView = () => {
        let { dataArray } = this.props;
        let data = dataArray ? dataArray[this.eventCode] : null;
        var text = data ? data.description : "";
        var images = [];
        if (data && data.fileJson) {
            var file = null;
            try {
                file = JSON.parse(data.fileJson)
                if (file) {
                    images = file.longPicture;
                }
            } catch (e) {
            }
        }
        return (
            <View style={[{marginTop:Display.w1(12),paddingTop: Display.w1(15), backgroundColor: 'white'}]}
                  onLayout={event => {
                      this.layoutDetailiY = event.nativeEvent.layout.y
                  }}
            >
                <View style={{paddingHorizontal:Display.w1(12)}}>
                    <TextView style={{fontSize:util.displayFontSizeLock(17), color:global_mainColor.textBlack, fontWeight:'500'}}>商品详情</TextView>
                    <View style={{marginTop: Display.w1(5)}}>
                        <TextView style={{
                            fontSize: util.displayFontSizeLock(16),
                            lineHeight: 22,
                            color: global_mainColor.textBlack,
                            width: Display.w1(351),
                            flexWrap: 'wrap'
                        }}>{text}</TextView>
                    </View>
                </View>
                <ProductImageListView sources={images} onPress={() => {
                    if (this.videoRef) {
                        this.videoRef.pause();
                    }
                }}/>
            </View>
        )
    }


    getAddressError = (status, resultCode, message, data) => {
        this.setState({status: "content"});
    }

    //获取优惠券
    getCoupon = () => {
        let { dataArray,dispatch } = this.props;
        let data = dataArray ? dataArray[this.eventCode] : null;
        var selectPropertiesStr = this.getSelectPropertiesStr();
        if (api.d.user && data && data.onshelfCode && selectPropertiesStr && selectPropertiesStr.length > 0) {
            proudctApi.couPonList(data.onshelfCode, selectPropertiesStr, dispatch, (data) => {
                //加载会员劵
                // if(this.orderSubmitView){
                //     this.orderSubmitView.loadVipCoupon({properties:selectPropertiesStr, discountsData:data});
                // }
            });
        }
    }

    //提交购物车
    setLoadStatus = (status) => {
        if (status) {
            this.setState({status: status});
        }
    }

    _onLayoutOrder = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.fillOrderHeight = height;
        this.fillOrderY = y;
    }

    btnShoppingCar = () => {
        let { dataArray, changeSkuMapReducer } = this.props;
        let data = dataArray ? dataArray[this.eventCode] : null;
        if(!data){
            return;
        }
        let mapData =  changeSkuMapReducer[data.productCode];
        var underCarriage = false;
        if (data && data.status != 1) {
            underCarriage = true;
        }
        if (!mapData.selectStockNum) {
            Toast.show('库存不足', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
            return
        }

        if (data.typeCode === 'estate') {
            Toast.show('房地产项目不支持加入购物车', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
            return
        }
        if (underCarriage) {
            Toast.show('该商品已失效，暂不支持购买', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        } else {
            this.selectSku();
        }
    }

    selectSku = () => {
        let user = api.d.user;
        if (user == null) {
            if (this.videoRef) {
                this.videoRef.pause();
            }
            DeviceEventEmitter.emit('NavView', {func: 'navigate', name: "Login", options: null});
            return;
        }
        if (this.skuSelectPop) {
            this.skuSelectPop.touchOnPress();
            this.skuSelectPop.initData();
        }
    }
    //判断用户是否需要填地址
    bUserInputAddress = () => {
        let { dataArray } = this.props;
        let data = dataArray ? dataArray[this.eventCode] : null;

        if (data && data.product && data.product.typeCode == "logistics") {
            if (data.addressType == 'user') {
                return true;
            } else if (data.addressType === null) {
                //问题数据，暂时按user处理
                return true;
            }
        }
        return false;
    }

    // 获取收货地址

    //监听登录
    loginDeal = (e) => {
        if (api.d.user && this.bUserInputAddress()) {
            api.customer_address_default(this.getAddressSuccess, this.getAddressError);
        }

    }
    //订单数据请求
    getAddrAndPayData = () => {
        //请求默认地址，或者收货地址
        let { dataArray } = this.props;
        let data = dataArray ? dataArray[this.eventCode] : null;

        if (api.d.user && data && data.product && this.bUserInputAddress()) {
            api.customer_address_default(this.getAddressSuccess, this.getAddressError);
        }
    }

    getAddressSuccess = (status, resultCode, message, data) => {
        if (data) {
            if (data && data.provinceCode) {
                this.checkLogisticsInfo(data.provinceCode)
            }
        } else {

        }
    }
    getAddressError = (status, resultCode, message, data) => {
    }

    //判断当前地址的配送情况
    checkLogisticsInfo = (provinceCodes) => {
        let { dataArray } = this.props;
        let data = dataArray ? dataArray[this.eventCode] : null;

        //产品code是否存在
        if (data && data.product && data.product.code && provinceCodes) {
            var codes = JSON.stringify([provinceCodes]);
            api.logisics_temple_info(data.product.code, codes, (status, resultCode, message, logisticsData)=>{
                if( this.logisticsItem){
                    this.logisticsItem.setProvinceCode(provinceCodes,logisticsData);
                }
            }, this.checkLogisticsInfoError);
        }

    }

    _onLayout = (e) => {
        if (e && e.nativeEvent &&e.nativeEvent.layout) {
            let {x, y, width, height} = e.nativeEvent.layout;
            this.screenH = height;
        }
    }

    _onLayoutTitle = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.titleBarHeight = height;
    }

    renderContentView = () => {
        let { dataArray, specListArray, isStaffArray, changeSkuMapReducer } = this.props;
        let data = dataArray ? dataArray[this.eventCode] : null;
        let addressData = null;
        if(!data){
            return null;
        }
        let specList = specListArray[data.productCode];
        let merchantCode = data.merchant ? data.merchant.code : null;
        let merchantName = data.merchant && data.merchant.name ? data.merchant.name : '';
        let isStaff = -1;
        if(isStaffArray && merchantCode && api.d.user && api.d.user.id){
            isStaff = isStaffArray[merchantCode+""+api.d.user.id];
        }
        let mapData = null;
        if(data){
            mapData =  changeSkuMapReducer[data.productCode];
        }
        var title = "商品名称";
        if (data && data.title) {
            title = data.title;
        }
        var infoContent = "商品详情";
        if (data && data.description) {
            infoContent = data.description;
        }
        var swiperList = [];
        if (data && data.fileJson) {
            var file = null;
            try {
                file = JSON.parse(data.fileJson)
                swiperList = file.illustration;
            } catch (e) {
            }
        }
        var minView = null;
        var imageListView = this.imageListView();
        var addrView = this.serviceAdrr();
        var imageUrl = swiperList && swiperList.length > 0 ? swiperList[0] : null;
        if (this.urlPath) {
            imageUrl = this.urlPath;
        }

        var selectPropertiesStr = this.getSelectPropertiesStr();
        var showLogisticsItem = this.bUserInputAddress() && data && data.product && data.product.orderLogisticsTemple;

        let iphoneXBottom = util.iphoneBottomHeight();
        return (
            <View onLayout={this._onLayout} style={[styles.container, {marginBottom: iphoneXBottom}]}>
                <ScrollView
                    onScroll={this._onScroll} style={[{backgroundColor: '#F6F6F6'}]}
                    removeClippedSubviews={true}
                    enableResetScrollToCoords={false}
                    showsVerticalScrollIndicator={false}
                    ref={(scrollView) => {
                        this.scrollView = scrollView;
                    }}>
                    <React.Fragment>
                        <View style={{height: this.screenW}}/>
                        <View style={[styles.absolute, {top: 0}]}>
                            <ProductCarousel
                                ref={ref => {
                                    this.videoRef = ref;
                                    //最顶层路由不是此页面
                                    var scenes = api.d.scenes;
                                    if(scenes && scenes.length > 0 && this.videoRef) {
                                        if (scenes[scenes.length - 1].route.routeName !== "MerchantProduct") {
                                            this.videoRef.pause();
                                        }
                                    }
                                }}
                                data={data}/>
                        </View>
                        {/*<ProductCountDownView/>*/}
                        {/*价格显示区*/}
                        <ProductTimeView data={data} />
                        <ProductTopDataView
                            data={data}
                            apple_event_hidden={this.state.apple_event_hidden}
                            parentUserId={this.parentUserId}
                            isStaff={isStaff}
                            isMineClerk={this.isMineClerk}
                            onPressShare={this.btnShare}
                        />
                        {/*未认证图标*/}
                        {
                            data && data.merchant && data.merchant.certified == 0 ?
                                <View style={[styles.absolute, {right: Display.w1(120), top:this.screenW + Display.w1(6)}]}>
                                    <Image style={{width: Display.w1(56), height: Display.w1(56)}}
                                           source={require('../img/merchant/merchantNotPass.png')}/>
                                </View>
                                : null
                        }
                        {
                            minView != null ?
                                <View style={{backgroundColor: "#f4f4f4", height: Display.w1(10)}}/> : null
                        }
                        {minView}
                        <View>
                            {addrView}
                            {
                                showLogisticsItem ?
                                    <View style={{backgroundColor: '#fff'}}>
                                        <ProductLogisticsItem
                                            ref={(ref)=>{
                                                this.logisticsItem = ref;
                                            }}
                                            pauseVideo={this.pauseVideo}
                                                              skuProperties={selectPropertiesStr} data={data}
                                                              provinceCode={addressData ? addressData.provinceCode:''}
                                                              buyNum={mapData ? mapData.buyNum:1} logistics={addressData ? addressData.logistics:''}/>
                                    </View>
                                    : null
                            }

                        </View>

                        <InrewardPrice data={data}/>
                        <ProductMerchantInfoView data={data} openMerchantOnPress={this.openMerchant}/>
                        {imageListView}
                        <View onLayout={event => {
                            this.layoutOrderY = event.nativeEvent.layout.y
                        }} style={{backgroundColor: "#f6f6f6", height: Display.w1(12)}}/>
                        <View style={{paddingBottom:Display.w1(50)}} onLayout={this._onLayoutOrder}>
                            {/*<ProductOrderInputView*/}
                            {/*    submit={this.submit}*/}
                            {/*    checkOrderSuccess={this.checkOrderSuccess}*/}
                            {/*    checkOrderError={this.checkOrderError}*/}
                            {/*    setLoadStatus={this.setLoadStatus}*/}
                            {/*    onRef={(submitView)=>{this.orderSubmitView = submitView}}*/}
                            {/*    data={data}/>*/}
                        </View>
                    </React.Fragment>
                </ScrollView>
                <View onLayout={this._onLayoutTitle} style={[styles.absolute, {
                    width: constant.WINDOW.width,
                    backgroundColor: this.state.titleBgColor
                }]}>
                    <ProductStatusBar
                        scrollTo={(x,y)=>{
                            if(this.scrollView){
                                if (Platform.OS === 'android') {
                                    this.scrollView.scrollTo({x: x, y: y, animated: true});
                                } else {
                                    this.scrollView.scrollToPosition(x, y);
                                }
                            }
                        }}
                        ref={ref => {
                            this.productStatusBar = ref;
                        }}
                        layoutDetailiY = {this.layoutDetailiY}
                        layoutOrderY = {this.layoutOrderY}
                        exitView={this.exitView}
                        btnShare={this.btnShare}
                        videoRefPause={()=>{
                            if(this.videoRef){
                                this.videoRef.pause();
                            }
                        }}
                    />
                </View>
                <ProductBottomView
                    scrollToEnd={()=>{
                        if(this.scrollView){
                            this.scrollView.scrollToEnd({animated: true});
                        }
                    }}
                    skuSelectPopCall={()=>{
                        if(this.skuSelectPop){
                            this.skuSelectPop.touchOnPress();
                            this.skuSelectPop.initData();
                        }
                    }}
                    videoRefPause={()=>{
                        if(this.videoRef){
                            this.videoRef.pause();
                        }
                    }}
                    data={data}
                    onRef={(ref)=>{
                        this.refBottom = ref;
                    }}/>

                {
                    data && data.code && data.status == 1 && data.merchant ?
                        <View style={[styles.absolute]}>
                            <ShareProduct ref={(ref) => {
                                this.shareBuyView = ref;
                            }} data={data} isStaff={isStaff} type="shareBuy" onProcess={
                                (status) => {
                                    this.setState({status: status})
                                }
                            } productCode={data.code} activityType={data.typeCode}
                                          id={data.merchant.userId} eventCode={data.code}
                                          userId={data.merchant.userId} titleString={title}
                                          codeString={api.d.user ? api.d.user.merchantCode : null}
                                          descriptionString={infoContent} imgUrl={imageUrl}
                                          onPressShareSuccess={this.eventAttend}/>
                        </View>
                        :
                        null
                }

                <View style={[styles.absolute, {width: constant.WINDOW.width}]}>
                    <PayPasswordPopup
                        ref={(ref) => {
                            this.passwordPopup = ref;
                        }}
                        onPressSetState={(state) => {
                            this.setState({status: state})
                        }}
                        cancelInputFunc={()=>{
                            if (this.reloadCouponAfterPsw) {
                                this.reloadCouponAfterPsw = false;
                                //重新获取优惠券
                                this.getCoupon();
                            }
                        }}
                        onPressCheckPinSuccess={this.submitPay}
                        onPressPswErr={this.showPswErrPopup}
                        payType={'向掌创人生平台'+ merchantName +'商家购买支付'}
                        scenesRouteName={'ProductDetail'}
                    />
                </View>
                <View style={[styles.absolute, {width: constant.WINDOW.width}]}>
                    <PayPasswordErrorPopup
                        ref={(ref) => {
                            this.passwordErrorPopup = ref;
                        }}
                        onPressAngain={() => {
                            this.showPswErrPopup();
                            this.passwordPopup.touchOnPress();
                        }}
                        onPressReset={() => {
                            this.showPswErrPopup();
                            if (this.videoRef) {
                                this.videoRef.pause();
                            }
                            this.openView("MineResetPayPassword");
                        }}
                    />
                </View>
                {
                    this.state.shareRewardShow && data && data.code ?
                        <ShareModule
                            titleString={title}
                            descriptionString={infoContent}
                            imgUrl={imageUrl}
                            isShow={this.state.shareRewardShow}
                            type={'shopProduct'}
                            data={data}
                            bottomArray={['海报', '微信', '朋友圈', '链接']}
                            isMineClerk={this.isMineClerk}
                            parentUserId={this.parentUserId}
                            isStaff={isStaff}
                            eventCode={data.code}
                            activityType={data.typeCode}
                            userId={data.merchant.userId}
                            merchantCode={data.merchant.code}
                            goBackKey={'MerchantProduct'}
                            onPressShareSuccess={this.eventAttend}
                            cancle={() => this.setState({shareRewardShow: false})}/> : null
                }

                <PopupTips ref={(ref) => {
                    this.noticeTip = ref
                }}></PopupTips>
                {/*sku选择*/}
                <View style={[styles.absolute, {width: constant.WINDOW.width}]}>
                    <ShopSkuSelectPopup
                        onRef={(ref) => {
                            if (!this.skuSelectPop && ref) {
                                this.skuSelectPop = ref;
                            }
                            //自动拉起购物车
                            if (this.addShoppingCarAuto && data && specList && specList.length > 0) {
                                this.addShoppingCarAuto = false;
                                this.btnShoppingCar();
                            }
                        }}
                        data={data}
                        screenH={this.screenH}
                        setLoadStatus={this.setLoadStatus}
                        discountsCallBack={this.eventAttend}
                        logistics={addressData ? addressData.logistics:''}
                        clerk_code={this.clerk_code}
                        shareFriend={
                            () => {
                                if (this.shareBuyView) {
                                    this.shareBuyView.shareProductView();
                                }
                            }
                        }
                        sharePYQ={() => {
                            if (this.shareBuyView) {
                                this.shareBuyView.getShareUrlInfoPYQ();
                            }
                        }}
                    />
                </View>
                {
                    this.messageData ?
                        <TouchableOpacity
                            style={[styles.absolute, {bottom: Display.w1(104), right:12}]}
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

    render() {
        let { dataArray } = this.props;
        let data = dataArray ? dataArray[this.eventCode] : null;
        return (
            <React.Fragment>
                {
                    !data ?
                        <Image style={[styles.absolute, {
                            resizeMode: "stretch",
                            width: constant.WINDOW.width,
                            height: constant.WINDOW.height
                        }]} source={require("../img/empty/productEmpty.png")}></Image> :
                        <MultiView status={this.state.status} emptyImgSource={require("../img/empty/nomalEmpty.png")}
                                   renderContentView={this.renderContentView}/>
                }
            </React.Fragment>

        );
    }

    //初始化skumap
    initSukMapData = (eventData) => {
        if (!eventData) {
            return;
        }
        var propsData = eventData;
        var discountPrice = 0;
        var map = {};
        if (propsData.product && propsData.product.skus) {
            for (var i = 0; i < propsData.product.skus.length; i++) {
                var item = propsData.product.skus[i];
                var data = {};
                if (map[item.properties]) {
                    data = map[item.properties];
                    data.stock = item.stock;
                    data.damagePrice = item.damagePrice;
                    if(item.price !== undefined && item.price !== null){
                        data.price = item.price;
                    }
                    data.suggestedPriceYuan = item.suggestedPriceYuan;
                } else {
                    data.stock = item.stock;
                    data.damagePrice = item.damagePrice;
                    if(item.price !== undefined && item.price !== null){
                        data.price = item.price;
                    }
                    data.suggestedPriceYuan = item.suggestedPriceYuan;
                    map[item.properties] = data;
                }
            }
        }

        if (propsData.onshelf && propsData.onshelf.onshelfSkus) {
            for (var i = 0; i < propsData.onshelf.onshelfSkus.length; i++) {
                var item = propsData.onshelf.onshelfSkus[i];
                var data = {};
                if (map[item.properties]) {
                    data = map[item.properties];
                    if(item.price !== undefined && item.price !== null){
                        data.price = item.price;
                    }
                    data.url = item.url;
                    if (item.referencePrice !== undefined && item.referencePrice !== null) {
                        data.referencePrice = item.referencePrice;
                    }
                } else {
                    if(item.price !== undefined && item.price !== null){
                        data.price = item.price;
                    }
                    data.url = item.url;
                    if (item.referencePrice !== undefined && item.referencePrice !== null) {
                        data.referencePrice = item.referencePrice;
                    }
                    map[item.properties] = data;
                }
            }
        }

        if (propsData.typeCode == 'universalRebate' && propsData.rebateEventProducts) {
            for (var i = 0; i < propsData.rebateEventProducts.length; i++) {
                var item = propsData.rebateEventProducts[i];
                var data = {};
                if (map[item.skuProperties]) {
                    data = map[item.skuProperties];
                    data.discountPrice = item.discountPrice;
                    data.bonus = item.bonus;
                    if(item.price !== undefined && item.price !== null){
                        data.price = item.price;
                    }
                    discountPrice = item.discountPrice;
                    if (item.referencePrice !== undefined && item.referencePrice !== null) {
                        data.referencePrice = item.referencePrice;
                    }
                } else {
                    data.discountPrice = item.discountPrice;
                    discountPrice = item.discountPrice;
                    data.bonus = item.bonus;
                    if(item.price !== undefined && item.price !== null){
                        data.price = item.price;
                    }
                    map[item.skuProperties] = data;
                    if (item.referencePrice !== undefined && item.referencePrice !== null) {
                        data.referencePrice = item.referencePrice;
                    }
                }
            }
        } else if (propsData.typeCode == 'inreward' && propsData.inRewardEventProduct) {
            for (var i = 0; i < propsData.inRewardEventProduct.length; i++) {
                var item = propsData.inRewardEventProduct[i];
                var data = {};
                if (map[item.skuProperties]) {
                    data = map[item.skuProperties];
                    data.discountPrice = item.discountPrice;
                    discountPrice = item.discountPrice;
                    data.bonus = item.bonus;
                    data.managerBonus = item.managerBonus;
                    if(item.price !== undefined && item.price !== null){
                        data.price = item.price;
                    }
                    if (item.referencePrice !== undefined && item.referencePrice !== null) {
                        data.referencePrice = item.referencePrice;
                    }
                } else {
                    data.discountPrice = item.discountPrice;
                    discountPrice = item.discountPrice;
                    data.bonus = item.bonus;
                    data.managerBonus = item.managerBonus;
                    if(item.price !== undefined && item.price !== null){
                        data.price = item.price;
                    }
                    if (item.referencePrice !== undefined && item.referencePrice !== null) {
                        data.referencePrice = item.referencePrice;
                    }
                    map[item.skuProperties] = data;
                }
            }
        } else if (propsData.typeCode == 'original' && propsData.originalEventProducts) {
            for (var i = 0; i < propsData.originalEventProducts.length; i++) {
                var item = propsData.originalEventProducts[i];
                var data = {};
                if (map[item.skuProperties]) {
                    data = map[item.skuProperties];
                    data.discountPrice = item.discountPrice;
                    discountPrice = item.discountPrice;
                    if(item.price !== undefined && item.price !== null){
                        data.price = item.price;
                    }
                    if (item.referencePrice !== undefined && item.referencePrice !== null) {
                        data.referencePrice = item.referencePrice;
                    }
                } else {
                    data.discountPrice = item.discountPrice;
                    discountPrice = item.discountPrice;
                    if(item.price !== undefined && item.price !== null){
                        data.price = item.price;
                    }
                    if (item.referencePrice !== undefined && item.referencePrice !== null) {
                        data.referencePrice = item.referencePrice;
                    }
                    map[item.skuProperties] = data;
                }
            }
        }

        //价格区间
        //库存总数
        this.stockTotalNum = 0;
        //折后价
        this.priceDis = 0;
        //全民赚佣金额
        this.rebateeventBonus = 0;
        //价格区间
        this.minPrice = 0;
        this.maxPrice = 0;
        //内部商城 共享合伙人提成，事业合伙人提成
        this.minBonus = 0;
        this.maxBonus = 0;
        this.minManagerBonus = 0;
        this.maxManagerBonus = 0;
        for (var i in map) {
            if (this.minPrice == 0) {
                this.minPrice = map[i].price;
                if (map[i].discountPrice) {
                    this.priceDis = this.minPrice - map[i].discountPrice;
                }
                if (propsData.typeCode == 'inreward') {
                    this.minBonus = map[i].bonus;
                    this.minManagerBonus = map[i].managerBonus;
                }
                if (propsData.typeCode == 'universalRebate') {
                    this.rebateeventBonus = map[i].bonus;
                }
            }
            //价格区间
            if (map[i].price < this.minPrice) {
                this.minPrice = map[i].price;
            }
            if (map[i].price > this.maxPrice) {
                this.maxPrice = map[i].price;
            }
            //minBonus
            if (propsData.typeCode == 'inreward') {
                if (map[i].bonus < this.minBonus) {
                    this.minBonus = map[i].bonus;
                }
                if (map[i].managerBonus < this.minManagerBonus) {
                    this.minManagerBonus = map[i].managerBonus;
                }
                if (map[i].bonus > this.maxBonus) {
                    this.maxBonus = map[i].bonus;
                }
                if (map[i].managerBonus > this.maxManagerBonus) {
                    this.maxManagerBonus = map[i].managerBonus;
                }
            }
            if (propsData.typeCode == 'universalRebate') {
                this.rebateeventBonus = map[i].bonus;
            }
            this.stockTotalNum += map[i].stock;
        }
        let otherSelectMap = productUtil.otherSku(propsData);

        let { dispatch } = this.props;
        if (propsData && propsData.productCode) {
            let params = {};
            params.productCode = propsData.productCode;
            productApi.productSpecList(params,dispatch,(skuList)=>{
                var selectArr = [null, null]
                for (var i = 0; i < skuList.length; i++) {
                    let defaultSelectItem = skuList[i].productSpecs[0];
                    selectArr[i] = defaultSelectItem;
                }
                var selectPropertiesStr = this.getSelectPropertiesStrInit(skuList,selectArr);
                let selectStockNum = this.stockTotalNum;
                if (map[selectPropertiesStr]) {
                    selectStockNum = map[selectPropertiesStr].stock;
                }
                let params = {};
                params.buyNum = 1;
                params.otherSelectMap = otherSelectMap;
                params.discountPrice = discountPrice;
                params.selectStockNum = selectStockNum;
                params.selectMap = selectArr;
                params.code = propsData.productCode;
                params.selectPropertiesStr = selectPropertiesStr;
                params.rebateeventBonus = this.rebateeventBonus;
                params.minBonus = this.minBonus;
                params.maxBonus =  this.maxBonus;
                params.minManagerBonus = this.minManagerBonus;
                params.maxManagerBonus = this.maxManagerBonus;
                dispatch(changeSku(params));

                this.getCoupon();
            })
        }
    }


}
//ProductDetailDataReducer返回的是数组，需要按code去获取，因为可能会同时打开多个页面
const mapStateToProps = (state) => {
    const { ProductDetailDataReducer, ChangeSkuMapReducer,StaffReducer, SpecListReducer, CouPonListReducer, CouponCountReducer,UseBalanceReducer } = state
    return {
        dataArray: ProductDetailDataReducer,
        changeSkuMapReducer: ChangeSkuMapReducer,
        isStaffArray:StaffReducer,
        specListArray:SpecListReducer,
        couPonArray:CouPonListReducer,
        couponCountReducer:CouponCountReducer,
        useBalanceReducer:UseBalanceReducer,
    }
}

export default connect(mapStateToProps)(ProductDetail);
