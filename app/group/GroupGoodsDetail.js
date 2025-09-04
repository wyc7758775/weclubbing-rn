'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';
import {
    View, Image, Linking, TouchableOpacity, ListView, Dimensions, BackHandler, DeviceEventEmitter, Animated, Easing, Text
} from 'react-native';

import PropTypes from 'prop-types';

import Swiper from 'react-native-swiper';
import Carousel, { Pagination } from 'react-native-snap-carousel';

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
import ArrowRight from "../component/ArrowRight";
import Divider from "../component/Divider";
import FitImage from "../FitImage";
import Toast from "react-native-root-toast";
import MediaView from "../component/MediaView";
import AliyunVideo from "../component/AliyunVideo";
import PopupTips from "../component/PopupTips";
import GroupGoodsManagement from "../pages/goodsManage/GroupGoodsManagement";
import UserThirdPathPay from "../UserThirdPathPay";
import GroupApplicationForAgency from "./GroupApplicationForAgency";
//import AnalyticsUtil from "../AnalyticsUtil";
import LinearGradient from "react-native-linear-gradient";
import ShareMerchantProduct from "../ShareMerchantProduct";
//  房地产相关
import LayoutPreList from "../RealEstate/renders/LayoutPreList";
import ProjectDetail from '../RealEstate/pages/GoodDetail/renders/ProjectDetail'
import MapAround from "../RealEstate/renders/MapAround"
import { getSurrounding } from '../core/api/RealEstate'
import CSwiper from "../RealEstate/component/CSwiper";
import {arrayByFillerString, isHasVideo} from "../RealEstate/assets/util";
import MerchantNews from "../MerchantHomePage/MerchantNews";
import StatusBarAndroid from "../component/StatusBarAndroid";
import StatusBar from "../component/StatusBar";
import radar
    from "../component/radar";

const screenW = Dimensions.get('screen').width
const screenH = Dimensions.get('screen').height

// 货源详情
export default class GroupGoodsDetail extends NavView {

    constructor(props) {
        super(props);

        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        var data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data) {
            data = this.props.navigation.state.params.data;
        }
        //权限传进来就是代申请
        this.permissionCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.permissionCode) {
            this.permissionCode = this.props.navigation.state.params.permissionCode;
        }
        this.merchantCode = null;
        if (api.d.user && api.d.user.merchantCode) {
            this.merchantCode = api.d.user.merchantCode;
        }
        if (this.permissionCode) {
            this.merchantCode = this.permissionCode;
        }

        this.productCode = null
        if (this.props.navigation.state.params && this.props.navigation.state.params.productCode) {
            this.productCode = this.props.navigation.state.params.productCode;
        } else {
            this.productCode = data.code
        }

        this.goBackKey = null
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key) {
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }
        this.state = {
            newsList: [],
            data: data,
            merchantData: null,
            sourceTypeName: '货源',
            productData: null, // 销售数据
            albumBgUrls: [],
            albumUrls: [],
            nowTime: Math.round((new Date()).getTime() / 1000),
            statusBgColor: "#ffffff",
            attendPerson: [],
            shareShow: false,
            shareRewardShow: false,
            showVideo: true,
            showPhone: false,
            status: 'content',
            // 房地产相关参数
            goodInfoData: {},
            estateUnitInfos: {},
            tempSurrounding: null,
            longitude: 1,
            latitude: 1,
            // 分享参数
            menusArray: null,
            panoramicUrl: '',
            videoUrl: '',
            currentSwiperIndex: 1,
            currentStatusIndex: 'VR看房'
        }
        this.screenW = Dimensions.get('window').width
        this.screenH = Dimensions.get('window').height
        this.skuSelectPop = null
    }

    componentDidMount() {
        this.productUpdateAgentListent = DeviceEventEmitter.addListener('productUpdateAgent', this.productUpdateAgent)
        this.info()
        let startTimestamp = new Date().getTime();
        this.radarCollect(startTimestamp);
    }

    radarCollect = (startTimestamp) => {
        if (this.productCode && startTimestamp  && api.d.user && api.d.user.id){
            let userCode = api.d.user && api.d.user.code ? api.d.user.code : '';
            let currentTimestamp = new Date().getTime();
            let params = {};
            params.eventCode = this.state.data && this.state.data.code ? this.state.data.code : 0; //活动code
            params.productCode =  this.productCode; //货源
            params.merchantCode = this.merchantCode;
            params.scene = this.scene != '' ? this.scene + this.merchantCode : 'APP' + this.merchantCode;
            params.sceneDT = '0';
            params.visitor = 'app'+currentTimestamp+'abc', //游客标识：客户端+一串时间戳+随机字符串 例如：app2937489757987abc
            params.pageDescribe = '货源详情';
            params.progress = 100;
            params.higherLevelCode = userCode; //邀请人的userCode
            radar.getOfCurrentRadar('goods', params, startTimestamp);
        }
    }

    productUpdateAgent = () => {
        api.product_info(this.productCode, this.productInfoSuccess, this.productInfoError)
        // this.exitView()
    }

    componentWillUnmount() {
        if (this.goBackKey) {
            this.props.navigation.goBack(this.goBackKey);
        }
        this.productUpdateAgentListent && this.productUpdateAgentListent.remove()
        radar.cancelRadarCollect();
        radar.routingRecordRemove();
    }

    // 状态栏随着滑动变色
    _onScroll = (event) => {
        var y = event.nativeEvent.contentOffset.y;
        var color = "#ffffff";
        var bgColor = "#ffffff";
        var trans = "00";
        var num = 0;
        if (y < this.screenW * 2 / 3) {
            num = parseInt(y / (this.screenW * 2 / 3) * 256);
            if (num > 0) {
                trans = "" + (parseInt(num / 16)).toString(16) + "" + (num % 16).toString(16);
            }
            bgColor = "#ffffff";
        } else {
            trans = "ff";
            bgColor = "#323232";
        }
        color = color + trans;
        this.setState({ titleBgColor: color, statusBgColor: bgColor });

        if (y > this.screenW - Display.w1(70)) {
            if (this.videoRef) {
                this.videoRef.pause();
            }
        }
    }

    selectSku = () => {
        if (this.skuSelectPop) {
            this.skuSelectPop.touchOnPress();
        }
    }

    openMerchant = () => {
        if (this.state.data && this.state.data.store) {
            //操作埋点
            //AnalyticsUtil.eventCount('productDetails_business');

            if (this.videoRef) {
                this.videoRef.pause();
            }
            this.openView("GuideRealEstate", { userId: this.state.data.store.userId, code: this.state.data.store.code, defSelectPageName: 'news' });
        }

    }

    // 支付部分
    checkPinSuccess = (pin) => {
        this.dataIssue(pin)
    }

    showPswErrPopup = () => {
        if (this.passwordErrorPopup) {
            this.passwordErrorPopup.showPopup();
        }
    }

    btnShowVideo = (showVideo) => {
        this.setState({ showVideo: showVideo })
    }

    _onLayout = (e) => {
        let { x, y, width, height } = e.nativeEvent.layout;
        this.screenH = height;
    }

    render() {
        return (
            <MultiView status={this.state.status} emptyImgSource={require("../img/empty/nomalEmpty.png")}
                renderContentView={this.renderContentView} />
        )
    }

    renderContentView = () => {
        var data = this.state.data
        let title = (data && data.name) ? data.name : "货源名称"

        let infoContent = (data && data.description) ? data.description : "货源详情"

        let swiperList = []
        if (data && data.fileJson) {
            let file = null
            try {
                file = JSON.parse(data.fileJson)
                swiperList = file.illustration
            } catch (e) {
            }
        }
        let imageUrl = swiperList && swiperList.length > 0 ? swiperList[0] : null;
        if (this.urlPath) {
            imageUrl = this.urlPath;
        }



        var topView = this.productTopDataView()
        var minView = this.getMinView()
        var imageListView = this.imageListView()


        // 下架view
        let soldOutView = null;
        var underCarriage = false;
        if (data && (data.status == 2 || data.status == 4)) {
            underCarriage = true;
            if (data.status == 4 && api.d.user && data.store.code == this.merchantCode) {
                var currentAuditProductSub = data.currentAuditProductSub;
                soldOutView = <View style={[styles.centerView, {
                    backgroundColor: '#666666',
                    paddingTop: Display.w1(10),
                    paddingBottom: Display.w1(10)
                }]}>
                    <TextView style={{ fontSize: 16, color: '#fff' }}>被下架</TextView>
                    {
                        currentAuditProductSub ?
                            <View>
                                <TextView style={{
                                    fontSize: 10,
                                    color: '#fff'
                                }}>下架原因：{currentAuditProductSub.reasonName}</TextView>
                                <TextView style={{
                                    fontSize: 10,
                                    color: '#fff'
                                }}>整改意见：{currentAuditProductSub.suggestion}</TextView>
                            </View>
                            : null
                    }
                </View>
            } else {
                soldOutView = <View style={[styles.centerView, { height: Display.w1(40), backgroundColor: '#666666' }]}>
                    <TextView style={{ fontSize: 16, color: '#fff' }}>已下架</TextView>
                </View>
            }
        }

        // 失效状态
        let invalid = false
        if (data && data.status == 0) {
            invalid = true
        }
        let hidden = data && data.hidden ? data.hidden : 0 // 是否是私密货源
        const { menusArray, videoUrl, imgSwiperList, panoramicUrl, estatePanoramicUrl, currentSwiperIndex, currentStatusIndex } = this.state
        return (
            <View onLayout={this._onLayout} style={[styles.container]}>
                <ScrollView onScroll={this._onScroll} style={[{ backgroundColor: '#FFFFFF' }]}
                    showsVerticalScrollIndicator={false}
                    removeClippedSubviews={true}>
                    {
                        menusArray ?
                            <CSwiper
                                absoluteTop={(screenW - Display.w1(30))}
                                ref={(c) => { this._carousel = c; }}
                                getVideoRef={(ref) => { this.videoRef = ref }}
                                imageData={imgSwiperList}
                                VideoData={videoUrl}
                                panoramicUrl={panoramicUrl}
                                estatePanoramicUrl={estatePanoramicUrl}
                                currentSwiperIndex={currentSwiperIndex}
                                handleSwitchType={this.handleSwitchType}
                                nav3DHtml={this.nav3DHtml}
                                currentStatusIndex={currentStatusIndex}
                                isShowMask={false}
                                menusArray={menusArray} /> : null
                    }

                    <View style={{ backgroundColor: '#FFFFFF', marginTop: 0, marginBottom: Display.w1(50) }}>
                        {topView}
                        <View style={{ backgroundColor: "#f4f4f4", height: Display.w1(10) }}></View>
                        {minView}
                        <View style={{ backgroundColor: "#f4f4f4", height: Display.w1(10) }}></View>
                        {this.state.data && this.state.data.typeCode === 'estate' ? this.RealEstateView() : null}
                        {this.state.data && this.state.data.typeCode !== 'estate' ? imageListView : null}
                    </View>

                    {
                        hidden === 1 ?
                            <TouchableOpacity onPress={press.onPress(this.btnShare)}
                                style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    position: 'absolute',
                                    top: this.screenW - Display.w1(8),
                                    left: Display.w1(16),
                                    width: Display.w1(40), height: Display.w1(16),
                                }}>
                                <Image style={{ width: Display.w1(40), height: Display.w1(16), }}
                                    source={require('../img/huanxinIM/Live_yinsi.png')} />
                            </TouchableOpacity> : null
                    }

                </ScrollView>
                <View style={[styles.absolute, styles.line, styles.middle, styles.between, {
                    paddingTop: Display.w1(16),
                    height: Display.w1(70),
                    width: '100%',
                    backgroundColor: this.state.titleBgColor,
                    paddingLeft: Display.w1(16),
                    paddingRight: Display.w1(16),
                }]}>
                    <View style={[styles.absolute]}>
                        <StatusBarAndroid isWhite={this.state.titleBgColor == '#ffffff'}/>
                        <StatusBar isWhite={this.state.titleBgColor == '#ffffff'}/>
                    </View>
                    <TouchableOpacity
                        style={[styles.middle, styles.line]}
                        onPress={this.exitView}>
                        <View style={[styles.line, styles.middle, { height: Display.w1(50) }]}>
                            {
                                this.state.statusBgColor == "#323232" ?
                                    <Image style={{ width: Display.w1(10), height: Display.w1(16) }}
                                        source={require("../img/merchant/back.png")}></Image>
                                    : <Image style={{ width: Display.w1(26), height: Display.w1(26) }}
                                        source={require("../img/merchant/backColor.png")}></Image>
                            }
                        </View>
                    </TouchableOpacity>
                    <TextView  ellipsizeMode={"tail"} numberOfLines={1} style={[{
                            maxWidth: Display.w1(220),
                            fontSize: 18,
                            fontWeight: '600',
                            textAlign: 'center',
                            color: this.state.statusBgColor == "#ffffff" ? "#ffffff00" : this.state.statusBgColor,
                        }]}>{title}</TextView>
                    {
                        hidden === 1?
                        <TouchableOpacity
                            onPress={press.onLogin(this.btnShare)}
                            style={[styles.centerView, styles.line, {
                                height: Display.w1(35),
                                width: Display.w1(35),
                                justifyContent: 'flex-end'
                            }]}>
                            {
                                this.state.statusBgColor == "#323232" ?
                                    <Image source={require("../img/merchant/shareBlock.png")}
                                           style={{ width: Display.w1(20), height: Display.w1(20) }} />
                                    : <Image source={require("../img/merchant/shareBlock1.png")}
                                             style={{ width: Display.w1(26), height: Display.w1(26) }} />
                            }
                        </TouchableOpacity>:
                        <View></View>
                    }
                </View>
                {
                    soldOutView
                }
                {/*自己的货源不显示底栏*/}
                {
                    data && data.store && api.d.user && data.store.userId == api.d.user.id || (data && data.sourceType !== 'agent') ?
                        <TouchableOpacity style={[styles.middle, styles.center, {
                            // backgroundColor: invalid || underCarriage ? "#a0a0a0" : "#74c7ff",
                            backgroundColor: '#37424D',
                            height: Display.w1(44),
                        }]} onPress={
                            () => {
                                if (this.state.data && this.state.data.typeCode === 'estate') return
                                if (this.tip) {
                                    this.tip.show("修改货源提示",
                                        "修改出厂价，代理货源的商品将会受到影响，请谨慎操作。",
                                        "取消修改",
                                        "确定",
                                        () => {
                                            this.productEdit(data);
                                        },
                                        () => {
                                            this.tip.close();
                                        });
                                }
                            }
                        }>
                            <TextView
                                style={{ fontSize: 14, color: '#ffffff', fontWeight: "500" }}> {this.state.data && this.state.data.typeCode === 'estate' ? '请到PC端进行编辑' : '编辑货源'}
                            </TextView>
                        </TouchableOpacity>
                        :
                        <View style={[styles.absolute, styles.line, styles.middle, {
                            backgroundColor: "#ffffff",
                            width: constant.WINDOW.width,
                            height: Display.w1(50),
                            bottom: 0
                        }]}>
                            <TouchableOpacity onPress={this.openMerchant}
                                style={[styles.middle, styles.center, { flex: 1 }]}>
                                <Image source={require("../img/icon/cooperative.png")}
                                    style={{ width: Display.w1(20), height: Display.w1(20) }}></Image>
                                <TextView style={[styles.fontLight10]}>企业主页</TextView>
                            </TouchableOpacity>
                            {/*<View style={{width:1,height:Display.w1(38),marginTop:Display.w1(5),backgroundColor:"#eeeeee"}}></View>*/}
                            <TouchableOpacity onPress={this.openMessageChat}
                                style={[styles.middle, styles.center, { flex: 1 }]}>
                                <Image source={require("../img/icon/messegeIm.png")}
                                    style={{
                                        tintColor: "#C0C0C0",
                                        width: Display.w1(20),
                                        height: Display.w1(20)
                                    }}></Image>
                                <TextView style={[styles.fontLight10]}>聊天</TextView>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.middle, styles.center, {
                                marginRight: Display.w1(15),
                                backgroundColor: invalid || underCarriage ? "#a0a0a0" : "#74c7ff",
                                borderRadius: Display.w1(17.5),
                                height: Display.w1(35),
                                width: Display.w1(100)
                            }]} onPress={
                                () => {
                                    // 操作埋点
                                    //AnalyticsUtil.eventCount('productDetails_single');

                                    if (invalid) {
                                        Toast.show('货源已失效', {
                                            duration: Toast.durations.SHORT,
                                            position: Toast.positions.BOTTOM
                                        });
                                    } else if (underCarriage) {
                                        Toast.show('货源已下架', {
                                            duration: Toast.durations.SHORT,
                                            position: Toast.positions.BOTTOM
                                        });
                                    } else {
                                        this.btnProductAgent();
                                    }
                                }
                            }>
                                <TextView
                                    style={{ fontSize: 14, color: '#ffffff', fontWeight: "500" }}>货源代理
                                </TextView>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => {
                                    if (this.state.data && this.state.data.typeCode === 'estate') {
                                        Toast.show('房产项目不支持整店代理', {
                                            duration: Toast.durations.SHORT,
                                            position: Toast.positions.BOTTOM
                                        })
                                        return
                                    }
                                    // 操作埋点
                                    //AnalyticsUtil.eventCount('productDetails_all')
                                    if (invalid) {
                                        Toast.show('货源已失效', {
                                            duration: Toast.durations.SHORT,
                                            position: Toast.positions.BOTTOM
                                        })
                                    } else if (underCarriage) {
                                        Toast.show('货源已下架', {
                                            duration: Toast.durations.SHORT,
                                            position: Toast.positions.BOTTOM
                                        })
                                    } else {
                                        this.btnProductAgentAll()
                                    }
                                }
                            }
                                style={[styles.middle, styles.center, {
                                    marginRight: Display.w1(15),
                                    borderRadius: Display.w1(17.5),
                                    height: Display.w1(35),
                                    width: Display.w1(120),
                                    backgroundColor: invalid || underCarriage || this.state.data && this.state.data.typeCode === 'estate' ? "#a0a0a0" : "#74c7ff"
                                }]}>
                                <TextView
                                    style={{ fontSize: 14, color: '#ffffff', fontWeight: "500" }}>整店货源代理</TextView>
                            </TouchableOpacity>
                        </View>
                }
                <PopupTips ref={(ref) => {
                    this.tipNotice = ref
                }}></PopupTips>
                {/*sku选择*/}
                <View style={[styles.absolute, { width: screenW }]}>
                    <SkuSelectPanelPopup
                        ref={(ref) => {
                            this.skuSelectPop = ref;
                        }}
                        data={this.state.data}
                        productSpecList={this.state.productSpecList}
                        onPressSelect={this.skuSelectSure}
                    />
                </View>
                {
                    // 弹出分享类别
                    this.state.shareShow && this.state.data && this.state.data.code ?
                        <TouchableOpacity style={[styles.absolute, styles.middle, styles.right, {
                            height: '100%',
                            width: '100%',
                            backgroundColor: "#40404070",
                            zIndex: 2
                        }]} mOpacity={1} onPress={() => {
                            this.setState({ shareShow: false })
                        }}>
                            <ShareMerchantProduct
                                sharePath={'supplyDetails'}
                                shareType={[2, 3]}
                                isMerchant={this.isMerchant} isParent={this.isParent}
                                isMineClerk={this.isMineClerk} parentUserId={this.parentUserId}
                                data={this.state.data} isStaff={this.state.isStaff} type="shareBuy"
                                productCode={this.state.data.code}
                                activityType={this.state.data.typeCode}
                                id={this.state.data.store.userId} eventCode={this.state.data.code}
                                userId={this.state.data.store.userId} titleString={title}
                                descriptionString={infoContent} imgUrl={imageUrl}
                                onPress={() => {
                                    this.setState({ shareShow: false })
                                }}
                                onPressShareSuccess={this.eventAttend} />
                            <View style={{ height: Display.w1(12) }} />
                        </TouchableOpacity> : null
                }

                {/*货源修改提示*/}
                <PopupTips ref={(ref) => {
                    this.tip = ref;
                }} />
            </View>
        )
    }
    productTagView = () => {
        const data = this.state.data
        if (!data) {
            return null
        }
        const returnAbleStr = data.returnAble == 1 ? '支持退货' : '不可退货'

        return (
            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: Display.w1(10),
                marginBottom: Display.w1(12)
            }}>
                <View style={{
                    backgroundColor: '#F9F9F9',
                    padding: Display.w1(5),
                    borderRadius: 20,
                    width: Display.w1(70),
                    justifyContent: 'center',
                    alignItems: 'center'
                }}>
                    <TextView style={{ fontSize: 10, color: '#A0A0A0' }}>
                        {returnAbleStr}
                    </TextView>
                </View>
            </View>
        )
    }
    productTopDataView = () => {
        const data = this.state.data
        let stockTotalNum = 0
        let minPrice = 0
        let maxPrice = 0
        let minSuggestedPrice = 0
        let maxSuggestedPrice = 0
        let EarningsArr = [] // 收益
        let minEarnings = 0
        let maxEarnings = 0
        if (data && data.skus && data.skus.length > 0) {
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
                // Earnings = Math.floor(Earnings * 100) / 100;
                Earnings = Math.floor(Earnings);
                if (minEarnings == 0) {
                    minEarnings = Earnings;
                }
                if (Earnings < minEarnings) {
                    minEarnings = Earnings;
                }
                if (Earnings > maxEarnings) {
                    maxEarnings = Earnings;
                }
                EarningsArr.push(Earnings);
            }
        } else if (data) {
            stockTotalNum = data.stock;
            minPrice = data.price;
            maxPrice = data.price;
        }

        let endTime = ''
        if (data && data.endTime) {
            var nowTime = new Date().getTime();
            if (nowTime < data.endTime) {
                var days = Math.floor((data.endTime - nowTime) / (24 * 3600 * 1000));

                //计算出小时数
                var leave1 = (data.endTime - nowTime) % (24 * 3600 * 1000);//计算天数后剩余的毫秒数
                var hours = Math.floor(leave1 / (3600 * 1000));
                //计算相差分钟数
                var leave2 = leave1 % (3600 * 1000);        //计算小时数后剩余的毫秒数
                var minutes = Math.floor(leave2 / (60 * 1000));
                //计算相差秒数
                var leave3 = leave2 % (60 * 1000);      //计算分钟数后剩余的毫秒数
                var seconds = Math.round(leave3 / 1000);

                if (days > 365) {
                    endTime = "长期有效";
                } else {
                    util.format(this.state.endTime, "YYYY-MM-DD HH:mm")
                    endTime = "结束时间：" + util.format(data.endTime, "YYYY年MM月DD日 HH:mm") + ":00";
                }
            }
        }

        let agentStatus = data ? '已有' + data.agentNum + '人代理，库存剩余' + stockTotalNum : ''

        let sourceType = 'agent'
        let typeCodeName = ""
        if (data) {
            typeCodeName = util.getProductTypeCodeName(data.typeCode)
        }
        const tempTagArray = [{ name: typeCodeName }]

        return (
            <View style={[{
                paddingRight: Display.w1(15),
                paddingLeft: Display.w1(15),
                backgroundColor: "#ffffff",
                borderBottomRightRadius: 10,
                borderBottomLeftRadius: 10,
                position: 'relative'
            }]}>
                { /* 第二期⬇️ shareReward */}
                <View style={{ height: Display.w1(80), justifyContent: 'center' }}>
                    <View style={[styles.line, styles.bottom, { alignItems: 'center' }]}>
                        <TextView style={{ fontSize: 14, color: "#FF6F00", fontWeight: '600' }}>¥</TextView>
                        <TextView
                            style={{ fontSize: 18, color: "#FF6F00", fontWeight: '600', marginLeft: Display.w1(5) }}>
                            {util.fen2yuan(minPrice, false)}
                        </TextView>
                        {
                            minSuggestedPrice && this.state.data.typeCode !== 'estate' ?
                                <TextView style={{ fontSize: 12, color: '#a0a0a0', marginLeft: Display.w1(10) }}>
                                    建议零售¥ {util.fen2yuan(minSuggestedPrice, false)}
                                </TextView> : null
                        }
                    </View>
                    <View style={{ marginTop: Display.w1(10) }}>
                        {
                            minEarnings && Number(minEarnings) !== 0 ? <TextView style={{ fontSize: 11, color: '#a0a0a0' }}>
                                预计收益+{minEarnings}%
                            </TextView> : null
                        }
                    </View>
                </View>
                <View>
                    <TextView style={{ fontSize: 16, color: '#37424D', lineHeight: Display.w1(20) }}>
                        {data ? data.name : ''}
                    </TextView>
                </View>
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: Display.w1(10)
                }}>
                    {
                        data ?
                            <View style={[styles.line, styles.middle, {
                                marginTop: Display.w1(5),
                                width: Display.w1(120)
                            }]}>
                                {
                                    tempTagArray.map((item, index) => {
                                        return <View style={[styles.line, styles.middle, { marginRight: Display.w1(8) }]}
                                            key={index}>
                                            <View style={{
                                                borderWidth: 1,
                                                borderStyle: 'solid',
                                                borderColor: '#808080',
                                                width: Display.w1(10),
                                                height: Display.w1(10),
                                                borderRadius: Display.w1(5),
                                                justifyContent: 'center',
                                                marginRight: Display.w1(5),
                                                alignItems: 'center'
                                            }}>
                                                <Image style={{ width: Display.w1(5), height: Display.w1(5) }}
                                                    source={require('../img/ground/productManage/isReaded.png')} />
                                            </View>
                                            <TextView style={{ fontSize: 11, color: '#808080' }}>{item.name}</TextView>
                                        </View>
                                    })
                                }
                            </View>
                            : null
                    }
                    {
                        data && data.sourceType == 'agent' ?
                            <TextView style={{ fontSize: 11, color: '#A0A0A0' }}>{agentStatus}</TextView> : null
                    }
                </View>
                { this.productTagView() }
                { /* 第二期⬆️ */}
                {/*未认证图标*/}
                {
                    this.state.data && this.state.data.store && this.state.data.store.certified == 0 ?
                        <View style={[styles.absolute, { right: Display.w1(120), top: Display.w1(6) }]}>
                            <Image style={{ width: Display.w1(56), height: Display.w1(56) }} source={require('../img/merchant/merchantNotPass.png')} />
                        </View>
                        : null
                }
            </View>
        )
    }
    getMinView = () => {
        let productData = this.state.productData;
        let orderNumDataView = null;
        let receiveTimeDataView = null;
        let agentNumDataView = null;
        if (productData) {
            orderNumDataView = <View>
                <TextView style={{ fontSize: 12, color: '#323232' }}>近30天销售</TextView>
                <View style={[styles.line, styles.bottom, { marginTop: Display.w1(5) }]}>
                    <TextView style={{
                        fontSize: 20,
                        color: '#323232',
                        fontWeight: '600'
                    }}>{productData.orderNum}</TextView>
                    <TextView
                        style={{ fontSize: 12, color: '#323232', marginBottom: 3 }}>份</TextView>
                </View>
            </View>
            receiveTimeDataView = <View>
                <TextView style={{ fontSize: 12, color: '#323232' }}>发货时长</TextView>
                <View style={[styles.line, styles.bottom, { marginTop: Display.w1(5) }]}>
                    <TextView style={{
                        fontSize: 20,
                        color: '#323232',
                        fontWeight: '600'
                    }}>{productData.trackingTime}</TextView>
                    <TextView style={{
                        fontSize: 12,
                        color: '#323232',
                        marginBottom: 3
                    }}>天</TextView>
                </View>
                <TextView style={{
                    fontSize: 12,
                    color: '#a0a0a0',
                    marginTop: Display.w1(5)
                }}>平均{productData.receiveTime}天到货</TextView>
            </View>
            agentNumDataView = <View>
                <TextView style={{ fontSize: 12, color: '#323232' }}>近30天代理</TextView>
                <View style={[styles.line, styles.bottom, { marginTop: Display.w1(5) }]}>
                    <TextView style={{
                        fontSize: 20,
                        color: '#323232',
                        fontWeight: '600'
                    }}>{productData.agentNum}</TextView>
                    <TextView style={{
                        fontSize: 12,
                        color: '#323232',
                        marginBottom: 3
                    }}>人</TextView>
                </View>
            </View>
        }

        const productDataArr = []
        productDataArr.push(orderNumDataView)
        if (this.state.data && this.state.data.typeCode !== 'deposit' && this.state.data.typeCode !== 'estate') {
            productDataArr.push(receiveTimeDataView)
        }
        if (this.state.data && this.state.data.sourceType == 'agent') {
            productDataArr.push(agentNumDataView)
        }

        return (
            <View style={{ borderTopLeftRadius: 10, borderTopRightRadius: 10 }}>
                {
                    productData ?
                        <View>
                            <View style={{
                                paddingLeft: Display.w1(15),
                                paddingRight: Display.w1(15),
                                marginBottom: Display.w1(15)
                            }}>
                                <TextView style={{
                                    marginTop: Display.w1(15),
                                    fontSize: 16,
                                    fontWeight: "500",
                                    color: '#323232'
                                }}>{this.state.sourceTypeName}数据</TextView>
                                <View style={[styles.line, { marginTop: Display.w1(12) }]}>
                                    <View style={[styles.flex]}>
                                        {
                                            productDataArr[0] ? productDataArr[0] : null
                                        }
                                    </View>
                                    <View style={[styles.flex, styles.middle]}>
                                        {
                                            productDataArr[1] ? productDataArr[1] : null
                                        }
                                    </View>
                                    <View style={[styles.flex, styles.bottom]}>
                                        {
                                            productDataArr[2] ? productDataArr[2] : null
                                        }
                                    </View>
                                </View>
                            </View>
                            <Divider backgroundColor={"#f4f4f4"} />
                        </View> : null
                }
                <TouchableOpacity style={[styles.line, styles.middle, {
                    height: Display.w1(45),
                    paddingLeft: Display.w1(15),
                    paddingRight: Display.w1(15)
                }]}
                    onPress={press.onPress(this.selectSku)}
                >
                    <TextView style={{
                        fontSize: 16,
                        fontWeight: "500",
                        color: '#323232'
                    }}>{this.state.sourceTypeName}规格</TextView>
                    <View style={styles.flex} />
                    <ArrowRight stroke={'#c7c7c7'} width={Display.w1(8)} height={Display.w1(12)} />
                </TouchableOpacity>
            </View>
        )
    }
    imageListView = () => {
        var data = this.state.data;
        var description = data && data.description ? data.description : '';
        var images = [];
        var arr = [];

        if (data && data.fileJson) {
            var file = null;
            try {
                file = JSON.parse(data.fileJson)
                if (file) {
                    images = file.longPicture;
                    if (images) {
                        for (var i = 0; i < images.length; i++) {
                            var item = images[i];
                            let index = i;
                            arr.push(
                                <TouchableOpacity key={"img" + i}
                                    onPress={() => {
                                        if (this.videoRef) {
                                            this.videoRef.pause();
                                        }
                                        this.openView("MediaPageView", { list: images, index: index });
                                    }} activeOpacity={1}>
                                    <FitImage source={item} width={Display.w1(345)} index={i} isMediaView={true}
                                        sources={images} />
                                </TouchableOpacity>
                            )
                        }
                    }

                }
            } catch (e) {
            }

        }

        return (
            <View style={{ paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }}>
                <TextView style={{
                    fontSize: 16,
                    color: "#323232",
                    fontWeight: "500",
                    marginTop: Display.w1(15)
                }}>图文详情</TextView>
                <TextView style={{
                    fontSize: 16,
                    color: "#323232",
                    marginTop: Display.w1(5),
                    marginBottom: Display.w1(10),
                    flexWrap: 'wrap',
                    lineHeight: Display.w1(22)
                }}>{description}</TextView>
                {
                    arr
                }

            </View>
        )
    }
    RealEstateView = () => {
        let { goodInfoData, estateUnitInfos, tempSurrounding, longitude, latitude } = this.state
        return (
            <View>
                <ProjectDetail data={goodInfoData} navRouter={this.navProjectDetail} navProjectFullMap={this.navProjectFullMap}/>
                <View style={{ backgroundColor: "#f4f4f4", height: Display.w1(10) }}></View>
                {
                    tempSurrounding && tempSurrounding.length > 0 ?
                        <View style={{ width: Display.w1(343), justifyContent: 'center', marginLeft: Display.w1(20) }}>
                            <MapAround tempSurrounding={tempSurrounding} longitude={longitude} latitude={latitude} />
                        </View> : null
                }

                <View style={{ backgroundColor: "#f4f4f4", height: Display.w1(10) }}></View>
                <LayoutPreList data={estateUnitInfos} onRouter={this.navLayoutDetail} CardWidth={'100%'} />
            </View>
        )
    }
    navProjectFullMap = (location) => {
        let name = location.adress
        this.openView('LocationFullScreen',{location:{lng: location.lng, lat: location.lat, addr: name, name: name}})
    }
    navProjectDetail = () => {
        if (!this.state.data) return
        const { orderRealEstateAttach } = this.state.data
        let options = {
            orderRealEstateAttach: orderRealEstateAttach
        }
        DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'ProjectDetail', options: options })
    }
    navLayoutDetail = (data) => {
        DeviceEventEmitter.emit('NavView', {
            func: 'navigate', name: 'LayoutDetail', options: {
                estateUnitInfo: data,
                isShowRight: false
            }
        })
    }
    // apis
    info = () => {
        if (!this.state.data) {
            api.product_info(this.productCode, this.productInfoSuccess, this.productInfoError);
            this.setState({ status: 'loading' })
        } else {
            this.fitterInfo(this.state.data)
            this.initData()
        }
        if (api.d.user) {
            //api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
            api.merchantInfo(this.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        }
    }
    initData = () => {
        //请求货源销售数据
        var params = {};
        params.productCode = this.state.data.code;
        api.productGetParams(params, this.productGetParamsSuccess, this.productGetParamsError);
        api.productSpecList(this.state.data.code, this.productSpecListSuccess, this.productSpecListError);
        if (this.skuSelectPop) {
            this.skuSelectPop.initData();
        }
    }
    productInfoSuccess = (status, resultCode, message, data) => {
        if (data) {

            let sourceTypeStr = '货源'
            this.fitterInfo(data)
            let tempSurrounding = null
            if (data.orderRealEstateAttach && data.typeCode === 'estate') {
                let estateUnitInfos = data.orderRealEstateAttach.estateUnitInfos? data.orderRealEstateAttach.estateUnitInfos: {}
                let goodInfoData = data.orderRealEstateAttach? data.orderRealEstateAttach: {}
                tempSurrounding = arrayByFillerString(data.orderRealEstateAttach.estateSurroundingInfos[0].title)
                this.setState({
                    tempSurrounding: tempSurrounding,
                    latitude: Number(data.orderRealEstateAttach.lat),
                    longitude: Number(data.orderRealEstateAttach.lng),
                    goodInfoData: goodInfoData,
                    estateUnitInfos: estateUnitInfos,
                })
            }
            this.setState({
                    data: data,
                    sourceTypeName: sourceTypeStr
                },
                this.initData
            )
        }
        this.setState({ status: 'content' });
    }

    fitterInfo = (data) => {
        // return
        // 此处只过滤轮播图
        let resVideOrImgList = isHasVideo(data.fileJson)
        let menusArray = []
        let panoramicUrl =  data.orderRealEstateAttach? data.orderRealEstateAttach.panoramicUrl: null
        let estatePanoramicUrl = data.orderRealEstateAttach? data.orderRealEstateAttach.coverImg: null
        let videoUrl = resVideOrImgList.videoUrl
        let imgSwiperList = resVideOrImgList.imgSwiperList
        if (panoramicUrl) {
            menusArray.push('VR看房')
        }
        if (resVideOrImgList.videoUrl) {
            menusArray.push('视频')
        }
        if (resVideOrImgList.imgSwiperList.length > 0) {
            menusArray.push('图片')
        }
        this.setState({
            videoUrl: videoUrl,
            imgSwiperList: imgSwiperList,
            menusArray: menusArray,
            panoramicUrl: panoramicUrl ? panoramicUrl : '',
            estatePanoramicUrl: estatePanoramicUrl ? estatePanoramicUrl : '',
            currentStatusIndex: menusArray[0]
        })
    }
    // routers
    nav3DHtml = (data) => {
        this.pauseVideo()
        this.openView("HtmlContent", { content: { title: "全景3D", url: this.state.panoramicUrl } })
    }
    handleSwitchType = (item) => {
        this.setState({
            currentStatusIndex: item
        })
    }
    pauseVideo = () => {
        if (this.videoRef) {
            this.videoRef.pause()
        }
    }

    productInfoError = (status, resultCode, message, data) => {
        this.setState({ status: 'content' });
        Toast.show('获取' + this.state.sourceTypeName + '详情失败', {
            duration: Toast.durations.SHORT,
            position: Toast.positions.BOTTOM
        });
    }
    productGetParamsSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({ productData: data });
        }
    }
    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({ merchantData: data });
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    productGetParamsError = (status, resultCode, message, data) => {
    }

    productSpecListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({ productSpecList: data })
        }
    }
    productSpecListError = (status, resultCode, message, data) => {
        Toast.show('获取规格详情失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
    }
    btnProductAgent = () => {
        if (!this.state.merchantData) {
            Toast.show('企业数据获取中', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            return
        }

        if (api.d.user) {
            if (api.d.user.merchantTagCode && util.IsOfficeMerchant(api.d.user.merchantTagCode)) {
                Toast.show('当前角色不适用', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
        }

        if (this.state.data && api.d.user) {
            var merchantStatus = this.state.merchantData.status
            if (merchantStatus !== 1) {
                if (merchantStatus === 3) {
                    Toast.show('您的企业或品牌厂家已过期', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                    return
                } else {
                    Toast.show('您还未入驻企业或品牌厂家', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                    return
                }
            }

            if (this.state.data.status == 2 || this.state.data.status == 4) {
                Toast.show('货源已下架', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return;
            } else if (this.state.data.status == 3) {
                Toast.show('货源已过期', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return;
            }

            if (this.state.data.agented === false) {
                util.AlertDialog('提示', '是否申请代理此货源', this.productAgentSubmit);
            } else if (this.state.data.agented === true) {
                Toast.show('已申请代理', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            }
        }
    }

    productAgentSubmit = () => {
        if (this.state.data && api.d.user) {
            var params = {};
            //params.agentCode = api.d.user.merchantCode;
            params.agentCode = this.merchantCode;
            params.productCode = this.state.data.code;
            params.storeCode = this.state.data.storeCode;
            params.startTime = util.format(new Date(this.state.data.startTime), "YYYY-MM-DD HH:mm") + ":00";
            params.endTime = util.format(new Date(this.state.data.endTime), "YYYY-MM-DD HH:mm") + ":00";

            api.productAgentNew(params, this.productAgentNewSuccess, this.productAgentNewError);
            this.setState({ status: 'loading' });
        }
    }

    productAgentNewSuccess = (status, resultCode, message, data) => {
        this.setState({ status: 'content' });
        if (this.tipNotice) {
            this.tipNotice.show("申请成功", "待品牌厂家审批申请，通过后可查看出厂价并二次编辑开始售卖。", "前往查看", "完成",
                () => {
                    //操作埋点
                    //AnalyticsUtil.eventCount('productDetails_finish');

                    this.exitView();
                }, () => {
                    //操作埋点
                    //AnalyticsUtil.eventCount('productDetails_tocheck');

                    if (this.videoRef) {
                        this.videoRef.pause();
                    }
                    if (this.permissionCode) {
                        this.openView("GroupApplicationForAgency", {
                            permissionCode: this.permissionCode,
                            showTitle: true
                        });
                    } else {
                        this.openView("GroupGoodsManagement", { jumpTabName: 'PageAgentGoods' });
                    }

                    this.tipNotice.close();
                }
            );
        }
    }

    productAgentNewError = (status, resultCode, message, data) => {
        if (resultCode == "agent_level_error") {
            //api.agent_level_info(api.d.user.merchantCode,this.agentLevelSuccess,this.agentLevelError);
            this.failMessage = message;
            api.agent_level_info(this.merchantCode, this.agentLevelSuccess, this.agentLevelError);
        } else {
            this.setState({ status: 'content' });
            Toast.show( message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }
    }

    btnProductAgentAll = () => {
        if (!this.state.merchantData) {
            Toast.show('企业数据获取中', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return;
        }

        if (api.d.user) {
            if (api.d.user.merchantTagCode && util.IsOfficeMerchant(api.d.user.merchantTagCode)) {
                Toast.show('当前角色不适用', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
        }

        var merchantStatus = this.state.merchantData.status;
        if (merchantStatus !== 1) {
            if (merchantStatus == 3) {
                Toast.show('您的企业已过期', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return;
            } else {
                Toast.show('您还未入驻企业或品牌厂家', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return;
            }
        }
        util.AlertDialog('提示', '是否一键申请代理此店货源', this.productAgentSubmitAll)
    }

    productAgentSubmitAll = () => {
        if (this.state.data && api.d.user) {
            var params = {};
            params.storeCode = this.state.data.storeCode;
            params.agentCode = this.merchantCode;
            api.productAgentNewALL(params, this.productAgentNewAllSuccess, this.productAgentNewAllError);
            this.setState({ status: 'loading' });
        }
    }

    productAgentNewAllSuccess = (status, resultCode, message, data) => {
        this.setState({ status: 'content', showTip: true });
        if (data.length > 0) {
            if (this.tipNotice) {
                this.tipNotice.show("申请成功", "待品牌厂家审批申请，通过后可查看出厂价并二次编辑开始售卖。", "前往查看", "完成", () => {
                    this.exitView();
                },
                    () => {
                        if (this.videoRef) {
                            this.videoRef.pause();
                        }
                        if (this.permissionCode) {
                            this.openView("PageAgentGoods", {
                                permissionCode: this.permissionCode,
                                showTitle: true
                            });
                        } else {
                            this.openView("GroupGoodsManagement", { jumpTabName: 'PageAgentGoods' });
                        }
                        this.tipNotice.close();
                    });
            }
        } else {
            Toast.show('当前店铺的货源已经全部代理完成，请勿重复代理', {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM
            })
        }

    }

    productAgentNewAllError = (status, resultCode, message, data) => {
        if (resultCode == "agent_level_error") {
            if (this.permissionCode) {
                Toast.show('已经达到最大代理厂家数量！' + message, {
                    duration: Toast.durations.SHORT,
                    position: Toast.positions.BOTTOM
                });
            } else {
                this.failMessage = message;
                api.agent_level_info(this.merchantCode, this.agentLevelSuccess, this.agentLevelError);
            }

        } else {
            Toast.show( message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            this.setState({ status: 'content' });
        }

    }

    agentLevelSuccess = (status, resultCode, message, data) => {
        if (data) {
            var fee = data.fee ? util.fen2yuan(data.fee) + "元" : "额外金额";
            var num = data.maxAgent ? data.maxAgent : "";
            var merchantStatusStr = '普通企业';
            if (api.d.user) {
                if (api.d.user.merchantType == 'channel') {
                    merchantStatusStr = '品牌厂家'
                }
            }
            if (this.tipNotice) {
                this.tipNotice.show("提示",
                    this.failMessage,
                    "支付增加上限",
                    "立刻升级",
                    () => {
                        if (this.videoRef) {
                            this.videoRef.pause();
                        }
                        //操作埋点
                        //AnalyticsUtil.eventCount('productDetails_toupgrade');
                        util.merchantUpgradePage();
                    },
                    () => {
                        //操作埋点
                        //AnalyticsUtil.eventCount('productDetails_topay');

                        this.tipNotice.close();
                        if (api.d.user && data.fee) {
                            if (this.videoRef) {
                                this.videoRef.pause();
                            }
                            this.openView("UserThirdPathPay", {
                                data: { storeCode: this.merchantCode },
                                payPrice: data.fee ? util.fen2yuan(data.fee) : "",
                                type: "agentLevel",
                                title: "增加代理上限"
                            })
                        }
                    });
            }
        }
        this.setState({ status: 'content', showLevelUp: true });
    }
    agentLevelError = (status, resultCode, message, data) => {
        this.setState({ status: 'content' });
    }


    addRewardSuccess = (status, resultCode, message, data) => {
    }
    addRewardError = (status, resultCode, message, data) => {

    }
    // data active
    btnShare = () => {
        if (this.state.data) {
            if ((this.state.data.status != 1)) {
                let statueValue = util.getSourProductStatusString(this.state.data.status)
                Toast.show(`${statueValue}，暂不支持分享`, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            } else {
                this.setState({ shareShow: true })
            }
        }
    }

    shareReward = () => {
        let user = api.d.user;
        if (user == null) {
            if (this.videoRef) {
                this.videoRef.pause();
            }
            DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "Login", options: null });
            return;
        }
        var bonus = 0;
        if (this.state.data && this.state.data.bonus > 0) {
            bonus = util.fen2yuan(this.state.data.bonus);
        }

        util.AlertDialog("分享佣金", "分享给好友，Ta购买成功后您可获得佣金¥" + bonus,
            () => {
                this.setState({ shareRewardShow: !this.state.shareRewardShow });
                api.rewardEvent_attend(this.state.data.code, this.addRewardSuccess, this.addRewardError);
            });

    }
    // routers
    // 聊天入口
    openMessageChat = (e) => {
        //操作埋点
        //AnalyticsUtil.eventCount('productDetails_im');

        api.HuanXinImUserInfo(this.state.data.store.userId, this.HuanXinImUserInfoSuccess, this.HuanXinImUserInfoError);
    }

    HuanXinImUserInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            if (this.videoRef) {
                this.videoRef.pause();
            }
            this.openView('IMSingleChatPage', { data: data });
        }
    }

    HuanXinImUserInfoError = (status, resultCode, message, data) => {
        Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }
    // 编辑货源详情:
    productEdit = (data) => {
        if (data) {
            if (util.getTypeCodeType(data.typeCode) == 'EntityProduct') {
                this.openView('ProductEdit', { productData: data, sourceType: 'agent', goKey: 'goodDetail' });
            } else if (util.getTypeCodeType(data.typeCode) == 'VirtualProduct') {
                this.openView('ProductEditVirtual', { productData: data, sourceType: 'agent', goKey: 'goodDetail' });
            }
        }
    }

}

const durTime = 200;

class SkuSelectPanelPopup extends Component<{}> {

    constructor(props) {
        super(props);

        this.bHide = true;
        this.refresh = false;
        this.state = {
            bottom: new Animated.Value(0),
            opacity: new Animated.Value(0),
            bShowAnimated: false,
            selectArr: [null, null],
            purchaseQuantity: 1,//购买数量
            skuDataMap: {},
        };
    }

    componentDidUpdate() {
        if (this.bHide == false && this.refresh == true) {
            this.show();
            this.refresh = false;
        }
    }

    static defaultProps = {
        data: null,      //活动data
        onPressSelect: null,
        productSpecList: [],     //规格列表
    };

    props: {
        data: any,
        onPressSelect: PropTypes.func,
        productSpecList: any,
    };

    componentDidMount() {
        BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);
        this.initData();
    }

    componentWillUnmount() {
        BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
    }

    initData = () => {
        if (!this.props.data) {
            return;
        }
        var propsData = this.props.data;

        var map = {};

        for (var i = 0; i < propsData.skus.length; i++) {
            var item = propsData.skus[i];
            var data = {};
            if (map[item.properties]) {
                data = map[item.properties];
                data.stock = item.stock;
                data.price = item.price;
                data.url = item.url;
                data.suggestedPrice = item.suggestedPrice;
            } else {
                data.stock = item.stock;
                data.price = item.price;
                data.url = item.url;
                data.suggestedPrice = item.suggestedPrice;
                map[item.properties] = data;
            }
        }
        this.setState({ skuDataMap: map });
    }

    onBackAndroid = () => {
        if (this.bHide) {
            return false;
        }
        this.hide();
        return true;
    };


    show = () => {
        this.bHide = false;
        Animated.parallel([
            Animated.timing(
                this.state.opacity,
                {
                    easing: Easing.linear,
                    duration: durTime,
                    toValue: 1,
                }
            ),
            Animated.timing(
                this.state.bottom,
                {
                    easing: Easing.linear,
                    duration: durTime,
                    toValue: 1,
                }
            )
        ]).start(() => {
        });
    }

    hide = () => {
        this.bHide = true;
        Animated.parallel([
            Animated.timing(
                this.state.opacity,
                {
                    easing: Easing.linear,
                    duration: durTime,
                    toValue: 0,
                }
            ),
            Animated.timing(
                this.state.bottom,
                {
                    easing: Easing.linear,
                    duration: durTime,
                    toValue: 0,
                }
            ),
        ]).start(() => {
            this._refresh();
        });
    }

    touchOnPress = () => {
        if (this.bHide) {
            this.bHide = false;
            this._refresh();
        } else {
            this.hide();
        }
    }

    _refresh = () => {
        this.refresh = true;
        this.setState({ bShowAnimated: !this.state.bShowAnimated });
    }

    btnSpecSelect = (data) => {
        var selectItem = this.props.productSpecList[data.mIndex].productSpecs[data.sIndex];
        //已选中的index
        var selectIndex = -1;
        for (var i = 0; i < this.state.selectArr.length; i++) {
            if (i == data.mIndex) {
                if (this.state.selectArr[i] && this.state.selectArr[i].code == selectItem.code) {
                    selectIndex = i;
                    break;
                } else {
                    this.state.selectArr[i] = selectItem;
                }
            }
        }

        if (selectIndex >= 0) {
            this.state.selectArr[selectIndex] = null;
        }
        this.setState({ selectArr: this.state.selectArr });
    }

    btnSure = () => {
        var selectLength = 0;
        for (var i = 0; i < this.state.selectArr.length; i++) {
            if (this.state.selectArr[i]) {
                selectLength++;
            }
        }
        if (this.props.productSpecList.length !== selectLength) {
            Toast.show('请选择商品规格', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return;
        }

        if (this.props.onPressSelect) {
            this.props.onPressSelect(this.state.selectArr);
        }

        this.hide();
    }

    getSpecView = () => {
        var arr = [];
        for (var i = 0; i < this.props.productSpecList.length; i++) {
            var item = this.props.productSpecList[i];
            var subArr = [];
            for (var j = 0; j < item.productSpecs.length; j++) {
                var bIsSelect = false;
                for (var k = 0; k < this.state.selectArr.length; k++) {
                    if (this.state.selectArr[k] && this.state.selectArr[k].code == item.productSpecs[j].code) {
                        bIsSelect = true;
                        break;
                    }
                }
                subArr.push(
                    <TouchableOpacity style={[styles.centerView, {
                        borderRadius: 3,
                        backgroundColor: bIsSelect ? global_mainColor.mainColor : "#f4f4f4",
                        marginRight: Display.w1(15),
                        marginTop: Display.w1(10),
                        paddingLeft: Display.w1(12),
                        paddingRight: Display.w1(12),
                        paddingTop: Display.w1(7),
                        paddingBottom: Display.w1(7),
                    }]} key={j}
                        onPress={press.onPress(this.btnSpecSelect, { mIndex: i, sIndex: j })}
                    >
                        <TextView style={{
                            fontSize: 12,
                            color: bIsSelect ? "#ffffff" : '#323232'
                        }}>{item.productSpecs[j].value}</TextView>
                    </TouchableOpacity>
                );
            }
            arr.push(
                <View style={{ marginLeft: Display.w1(15), marginTop: Display.w1(15) }} key={i}>
                    <TextView style={{ fontSize: 16, color: '#323232' }}>{item.name}</TextView>
                    <View style={[styles.line, styles.middle, { flexWrap: 'wrap' }]}>
                        {
                            subArr
                        }
                    </View>
                    <View style={{
                        width: Display.w1(345),
                        height: 1,
                        marginTop: Display.w1(20),
                        backgroundColor: '#eeeeee'
                    }} />
                </View>
            )
        }

        return (
            <View>
                {
                    arr
                }
            </View>
        );
    }

    render() {
        if (this.bHide) {
            return null;
        }

        var selectLength = 0;
        var selectPropertiesArr = [];
        for (var i = 0; i < this.state.selectArr.length; i++) {
            if (this.state.selectArr[i]) {
                selectLength++;
                var str = this.state.selectArr[i].specCode + '=' + this.state.selectArr[i].value;
                selectPropertiesArr.push(str);
            }
        }

        var selectPropertiesStr = "";
        if (this.props.productSpecList.length == selectLength) {
            selectPropertiesArr.sort(function (a, b) {  //自定义函数排序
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
            });

            for (var i = 0; i < selectPropertiesArr.length; i++) {
                selectPropertiesStr += selectPropertiesArr[i];
                if (i + 1 < selectPropertiesArr.length) {
                    selectPropertiesStr += '&';
                }
            }
        }

        var data = this.props.data;

        var imgUrl = null;
        if (data) {
            //sku
            var stockTotalNum = 0;
            var minPrice = 0;
            var maxPrice = 0;
            var minSuggestedPrice = 0;
            var maxSuggestedPrice = 0;
            var minEarnings = 0;
            var maxEarnings = 0;
            var EarningsArr = [];
            for (var i in this.state.skuDataMap) {
                if (minPrice == 0) {
                    minPrice = this.state.skuDataMap[i].price;
                    minSuggestedPrice = this.state.skuDataMap[i].suggestedPrice;
                }
                stockTotalNum += this.state.skuDataMap[i].stock;
                if (this.state.skuDataMap[i].price < minPrice) {
                    minPrice = this.state.skuDataMap[i].price;
                }
                if (this.state.skuDataMap[i].price > maxPrice) {
                    maxPrice = this.state.skuDataMap[i].price;
                }
                if (this.state.skuDataMap[i].suggestedPrice < minSuggestedPrice) {
                    minSuggestedPrice = this.state.skuDataMap[i].suggestedPrice;
                }
                if (this.state.skuDataMap[i].suggestedPrice > maxSuggestedPrice) {
                    maxSuggestedPrice = this.state.skuDataMap[i].suggestedPrice;
                }
                var Earnings = (this.state.skuDataMap[i].suggestedPrice - this.state.skuDataMap[i].price) / this.state.skuDataMap[i].price * 100;
                // Earnings = Math.floor(Earnings * 100) / 100;
                Earnings = Math.floor(Earnings);
                if (minEarnings == 0) {
                    minEarnings = Earnings;
                }
                if (Earnings < minEarnings) {
                    minEarnings = Earnings;
                }
                if (Earnings > maxEarnings) {
                    maxEarnings = Earnings;
                }
                EarningsArr.push(Earnings);
            }

            //选择完sku
            if (this.state.skuDataMap[selectPropertiesStr]) {
                var skuItemData = this.state.skuDataMap[selectPropertiesStr];
                minPrice = skuItemData.price;
                maxPrice = skuItemData.price;
                minSuggestedPrice = skuItemData.suggestedPrice;
                maxSuggestedPrice = skuItemData.suggestedPrice;
                stockTotalNum = skuItemData.stock;
                imgUrl = skuItemData.url;
                var Earnings = (skuItemData.suggestedPrice - skuItemData.price) / skuItemData.price * 100;
                // Earnings = Math.floor(Earnings * 100) / 100;
                Earnings = Math.floor(Earnings);
                minEarnings = Earnings;
                maxEarnings = Earnings;
            }

            var stringPrice = util.fen2yuan(minPrice, true);
            if (minPrice < maxPrice) {
                stringPrice += ' - ' + util.fen2yuan(maxPrice, true);
            }
            var stringSuggestedPrice = util.fen2yuan(minSuggestedPrice, true);
            if (minSuggestedPrice < maxSuggestedPrice) {
                stringSuggestedPrice += ' - ' + util.fen2yuan(maxSuggestedPrice, true);
            }
            var stringEarnings = minEarnings || 0;
            if (minEarnings < maxEarnings) {
                stringEarnings += ' - ' + maxEarnings;
            }

            //取默认图
            if (data.fileJson && !imgUrl) {
                var fileUrls = JSON.parse(data.fileJson).illustration;
                if (fileUrls[0] && util.isImage(fileUrls[0])) {
                    imgUrl = fileUrls[0];
                }
            }
        }

        return (
            <Animated.View style={[styles.right, {
                width: screenW,
                height: screenH,
                backgroundColor: '#00000060',
                opacity: this.state.opacity
            }]}>
                <TouchableOpacity style={styles.flex} onPress={press.onPress(this.hide)} />
                <Animated.View
                    style={{ bottom: this.state.bottom.interpolate({ inputRange: [0, 1], outputRange: [-screenH, 0] }) }}>
                    <View style={{
                        height: Display.w1(440),
                        backgroundColor: '#fff',
                        borderTopLeftRadius: 10,
                        borderTopRightRadius: 10,
                    }}>
                        <View style={[styles.line, styles.middle, {
                            marginTop: Display.w1(10),
                            paddingLeft: Display.w1(15),
                            paddingRight: Display.w1(15)
                        }]}>
                            {
                                imgUrl ?
                                    <Image style={{ width: Display.w1(90), height: Display.w1(90), borderRadius: 6 }}
                                        source={api.toSource(imgUrl)} /> : null
                            }
                            <View style={{ marginLeft: Display.w1(15) }}>
                                <View style={[styles.line, styles.bottom, { width: Display.w1(250), flexWrap: 'wrap' }]}>
                                    {
                                        data.sourceType == 'agent' ?
                                            <View style={[styles.line, styles.bottom, { flexWrap: 'wrap' }]}>
                                                <TextView style={{
                                                    fontSize: 18,
                                                    color: '#ea333f'
                                                }}>¥{stringSuggestedPrice}</TextView>
                                                <TextView style={{
                                                    fontSize: 14,
                                                    color: '#a0a0a0',
                                                    marginLeft: Display.w1(10),
                                                    marginRight: Display.w1(15)
                                                }}>建议零售</TextView>
                                            </View>
                                            : null
                                    }
                                    {
                                        data.sourceType == 'self_sell' ?
                                            <TextView style={{ fontSize: 18, color: '#ea333f', marginRight: Display.w1(15) }}>¥{stringPrice}</TextView>
                                            : null
                                    }
                                    {
                                        data.sourceType == 'agent' && Number(stringEarnings) !== 0 ?
                                            <TextView style={{
                                                fontSize: 14,
                                                color: '#ea333f',
                                            }}>预计收益{stringEarnings}%</TextView>
                                            : null
                                    }
                                </View>
                                <TextView style={{
                                    fontSize: 12,
                                    color: '#a0a0a0',
                                    marginTop: Display.w1(5)
                                }}>库存{stockTotalNum}</TextView>
                                <TextView style={{
                                    fontSize: 14,
                                    color: '#323232',
                                    marginTop: Display.w1(5),
                                    flexWrap: 'wrap'
                                }}>货源规格详情</TextView>
                            </View>
                        </View>
                        <View style={{
                            width: Display.w1(345),
                            height: 1,
                            marginLeft: Display.w1(15),
                            marginTop: Display.w1(20),
                            backgroundColor: '#eeeeee'
                        }} />
                        <ScrollView showsVerticalScrollIndicator={false}>
                            {
                                this.getSpecView()
                            }
                        </ScrollView>
                    </View>
                </Animated.View>
            </Animated.View>
        );

    }
};
