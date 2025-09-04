'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';

import {
    View,
    DeviceEventEmitter,
    TouchableOpacity,
    FlatList,
    RefreshControl,
    Image,
    StatusBar,
    Dimensions,
    Platform,
    Clipboard,
    Linking,
    PanResponder,
    PermissionsAndroid,
    ImageBackground,
} from 'react-native';

import { RadioGroup, RadioButton } from 'react-native-flexi-radio-button';

import Toast from "react-native-root-toast";
import Contacts from 'react-native-contacts';
import LinearGradient from "react-native-linear-gradient";

import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import util from "../core/util";
import NavView from '../core/NavView';

import MultiView from "../component/multiview/index";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import ArrowRight from "../component/ArrowRight";
import constant from "../core/constant";

import ScrollView from "../component/scrollview/index";
import Display from "../core/Display";
import Divider from "../component/Divider";
import ArrowDown from "../component/ArrowDown";
import ArrowUp from "../component/ArrowUp";
import ShareMerchantClerk from "../ShareMerchantClerk";
import { captureRef } from "react-native-view-shot";
import MerchantClertNoteList from "./MerchantClertNoteList";
import TextArea from "../component/TextArea";
import MySwtich from "../component/MySwtich";
import storage from "../core/storage";
import UserView from "../core/UserView";
import MerchantClerkProductItem from "./MerchantClerkProductItem";
import ShareMerchantProduct from "../ShareMerchantProduct";
import ButtonText from "../component/ButtonText";
import MerchantPastDuePopupTips from "../merchantCheckin/MerchantPastDuePopupTips";
import ShareInvitationStaff from "../ShareInvitationStaff";
import ImageRatate from "./ImageRatate";
import * as RequestPermissionAndroid from "../RequestPermissionAndroid";
import MerchantCardCategorySelectPage from "../product_category_manager/MerchantCardCategorySelectPage";
import ShareModule from "../component/shareModule/index";
import radar
    from "../component/radar";

//自己的名片
class MerchantClertDetail extends NavView {

    constructor(props) {
        super(props);
        this.data = null;
        this.groupId = "";
        this.userCode = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.data) {
            this.data = this.props.navigation.state.params.data;
            if (this.data && this.data.groupId) {
                this.groupId = this.data.groupId;
            }
            if (this.data && this.data.userCode) {
                this.userCode = this.data.userCode;
            }
        }
        this.isMine = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.isMine) {
            this.isMine = this.props.navigation.state.params.isMine;
        }

        if (this.data && api.d.user && this.data.userId == api.d.user.id) {
            this.isMine = true;
        }

        this.isMineMerchant = false;
        if (this.data && this.data.merchantCode && api.d.user && api.d.user.merchantCode && this.data.merchantCode == api.d.user.merchantCode) {
            this.isMineMerchant = true;
        }

        this.radarScene = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.radarScene) {
            this.radarScene = this.props.navigation.state.params.radarScene;
        }

        this.clerkImgUrl = this.data.merchantBgUrls && this.data.merchantBgUrls[0] ? this.data.merchantBgUrls[0] : "";

        var company = ""
        if (this.data && this.data.merchantName) {
            company = this.data.merchantName;
        } else if (this.data && this.data.company) {
            company = this.data.company;
        }

        this.state = {
            status: "content",
            city: api.d.city,
            productList: [], //产品列表
            typeList: [],    //分类list
            categoryCode: null,      //活动分组选择
            name: this.data ? this.data.name : "",
            company: company,
            role: this.data ? this.data.position : "",
            phone: this.data ? this.data.phone : "",
            email: this.data ? this.data.email : "--",
            addr: this.data ? this.data.addr : "",
            headimg: this.data ? this.data.headimg : "",
            wx: this.data ? this.data.wx : "--",
            qq: this.data ? this.data.qq : "--",
            isShowAll: false,
            shareShow: false,
            content: "",
            merchantData: {},
            switchStatus: 0,
            records: [],
            closePastDueTips: false,
            shareProductShow: false,
            shareProductData: null,
            allContact: [],
            isContact: false,
            hasPermission: false,

        };
        this.bottom = Display.w1(Platform.OS === 'ios' && this.screenH > 700 ? 160 : 130);
        if (api.d.MerchantClertInvateBtnY != null && api.d.MerchantClertInvateBtnY != undefined) {
            this.bottom = api.d.MerchantClertInvateBtnY;
        }
        this.noteData = null;
        this.shareId = null;

        this.screenW = Dimensions.get('window').width;
        this.screenH = Dimensions.get('window').height;

        if (this.data && this.data.id) {
            storage.getItem(
                "cover" + this.data.id,
                (error, str) => {
                    let data = null;
                    try {
                        data = JSON.parse(str);
                    } catch (e) {
                    }
                    this.loadCover(data);
                }
            );
        }

        this.pageIndex = 1;
        this.pageLimit = 10;
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;

    }

    loadCover = (data) => {
        if (data != null && data != undefined) {
            this.setState({ switchStatus: data });
        }
    }

    saveCover = (data) => {
        if (this.data && this.data.id) {
            storage.setItem(
                "cover" + this.data.id,
                JSON.stringify(data),
                (error) => {
                }
            );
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
                    let titleHeight = Platform.OS === 'ios' ? util.iphoneStatusBarHeight() : StatusBar.currentHeight;
                    var newBottom = this.bottom - (gestureState.dy - this.lastDy);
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
                    this.btnInvateSalesMan();
                }
                api.save('MerchantClertInvateBtnY', this.bottom);
            }
        });
    }

    componentDidMount() {
        this.refreshListener = DeviceEventEmitter.addListener('MerchantClerkEdit', this.refresh);
        this.refresh();
        if (this.data) {
            api.merchantInfo(this.data.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
            api.clerk_brow_records(this.data.id, this.browRecordsSuccess, this.browRecordsError);
            //名片查看次数数据采集
            if (this.data.id) {
                api.setClerkCollect({ targetId: this.data.id });

                //重新请求数据
                api.clerk_info(this.data.id, this.clerkSuccess, this.promoterError);
            }
        }
        if (this.data && this.data.merchantCode != "temporary" && this.data.status != 2) {
            this.loadEventTypeList();
            this.loadProductEvent();
        }
        radar.routingRecord('clerk', this.data.id);
        // 雷达埋点，每5秒一次
        let startTimestamp = new Date().getTime();
        this.radarCollect(startTimestamp);
    }
    componentWillUnmount() {
        this.refreshListener.remove();
        radar.cancelRadarCollect();
    }
    radarCollect = (startTimestamp) => {
        if (this.data.merchantCode && this.data.merchantCode != '' && this.data.id && this.data.id != '' && startTimestamp && api.d.user && api.d.user.id) {
            let currentTimestamp = new Date().getTime();
            let params = {};
            params.merchantCode = this.data.merchantCode;
            params.userId = api.d.user && api.d.user.id ? api.d.user.id : '';
            params.clerkId = this.data.id;
            params.visitor = 'app'+currentTimestamp+'abc', //游客标识：客户端+一串时间戳+随机字符串 例如：app2937489757987abc
            params.scene = this.radarScene != '' ? this.radarScene + this.data.merchantCode : 'APP' + this.data.merchantCode; //进入详情的上一页，类别+商家code，例如live202342987472599
            params.sceneDT = '0'; //进入详情的上一页，具体的id，例如名片id，动态id，商家主页的商家code，直播间的商家code
            params.progress = 100; //当前页面浏览进度，页面深度，传1，20，30，100等整数
            params.pageDescribe = '名片详情'; //页面中文描述
            params.higherLevelCode = this.userCode; //分享到IM才有
            radar.getOfCurrentRadar('clerk', params, startTimestamp);
        }
    }
    btnInvateSalesMan = () => {

        if (this.data && this.data.merchantStatus == 3) {
            if (this.data && this.data.merchantCode && api.d.user && api.d.user.merchantCode && this.data.merchantCode == api.d.user.merchantCode) {
                DeviceEventEmitter.emit('showPastDuePay');
            } else {
                Toast.show('企业已过期，部分功能暂时无法使用！');
            }
        } else {
            var clerkStatus = util.clerkStatus(this.data);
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

    browRecordsSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({ records: data });
        }
    }
    browRecordsError = (status, resultCode, message, data) => {

    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({ merchantData: data });
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    loadProductEvent = () => {
        if (this.data) {
            if (this.isRefreshing) {
                return;
            }
            this.isRefreshing = true;
            this.pageIndex = 1;
            var params = {};
            params.storeCode = this.data.merchantCode;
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
            this.setState({ status: 'loading' });
        }
    }

    loadMoreProductEvent = () => {
        if (this.data) {
            if (!this.more) {
                return;
            }
            if (this.isLoadMore) {
                return;
            }
            this.pageIndex = this.pageIndex + 1;
            this.isLoadMore = true;

            var params = {};
            params.storeCode = this.data.merchantCode;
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
            this.setState({ status: 'loading' });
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
            this.setState({ productList: list, status: 'content' });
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

    //分类列表
    loadEventTypeList = () => {
        if (this.data) {
            var params = {};
            params.storeCode = this.data.merchantCode;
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
                this.loadProductEvent();
            } catch (e) { }

        });
    }

    openAllTypes = () => {
        if (this.data) {
            var params = {};
            params.storeCode = this.data.merchantCode;
            params.countEvent = 0;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.productStatuses = JSON.stringify([1]);
            params.typeCodes = JSON.stringify(['inreward']);
            this.openView('MerchantCardCategorySelectPage', { merchantCode: this.data.merchantCode, onPressItemFunc: this.changeEventType, eventTypeParams: params })
        }
    }

    //上拉刷新
    _onRefresh() {
        if (this.isLoadMore) {
            return;
        }
        if (this.data && this.data.merchantCode != "temporary" && this.data.status != 2) {
            this.loadEventTypeList();
            this.loadProductEvent();
        }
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
            if (this.data && this.data.merchantCode != "temporary" && this.data.status != 2) {
                this.loadMoreProductEvent();
            }
        }
    }

    refresh = (e) => {
        if (this.data) {
            api.clerk_info(this.data.id, this.clerkSuccess, this.promoterError);
        }
    }

    clerkSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.data = data;
            this.setState({
                data: data,
                name: this.data ? this.data.name : "",
                company: this.data ? this.data.merchantName : "",
                role: this.data ? this.data.position : "",
                phone: this.data ? this.data.phone : "",
                email: this.data ? this.data.email : "--",
                addr: this.data ? this.data.merchantAddr : "",
                headimg: this.data ? this.data.headimg : "",
                wx: this.data ? this.data.wx : "--",
                qq: this.data ? this.data.qq : "--", status: 'content'
            });
        }
    };

    promoterError = (status, resultCode, message, data) => {
    };

    submit = () => {
    };

    shareClerk = () => {
        this.setState({ shareShow: false });
    }

    share = () => {
    };

    ///删除名片
    delSuccess = (status, resultCode, message, data) => {
        this.setState({ status: "content", showEdit: false });
        Toast.show("删除成功", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        if (this.groupId && this.groupId != "") {
            util.leaveGroupManager(this.groupId);
        }
        DeviceEventEmitter.emit("MerchantClerkDel");
        this.exitView();
    }

    delError = (status, resultCode, message, data) => {
        this.setState({ status: "content", showEdit: false });
        Toast.show("删除失败，" + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    deleteClerk = () => {
        util.AlertDialog("提示", "是否要删除该名片", this.comfirmDel);
    }
    comfirmDel = () => {
        if (this.data) {
            this.setState({ status: "loading" });
            if (this.data.merchantCode === "temporary") {
                //删除临时名片
                if (api.d.user && this.data.userId == api.d.user.id) {
                    api.clerk_temporary_delete(this.data.id, api.d.user.id, this.data.merchantCode, this.delSuccess, this.delError);
                }
            } else {
                api.clerk_apply_merchant_del(this.data.id, this.data.merchantCode, this.delSuccess, this.delError);
            }
        }
    }

    //编辑名片
    editClerk = () => {
        if (this.isMine) {
            this.changeView("SelectCardTemplate", { data: this.data });
        }
    }

    copy = (string) => {
        if (string) {
            Clipboard.setString(string);
            Toast.show('已复制', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }
    }

    shareNotePrepare = () => {
        if (!this.data || this.data.status == 2) {
            Toast.show("名片审核中，暂不能分享", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return;
        }
        if (this.state.content != undefined && this.state.content != null && this.state.content != "") {
            this.submitClerkShare();
        } else {
            this.shareClerkView();
        }
    }

    shareClerkView = () => {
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
                this.setState({ shareShow: true, status: "content" });
            }
        ).catch(
            (error) => {
                this.setState({ shareShow: true, status: "content" });
            }
        );
    }

    editSave = (key, data) => {
        var s = {};
        s[key] = data;
        this.setState(s);
    };

    submitClerkShare = () => {
        var params = {};
        if (!this.data && this.data.id) {
            Toast.show("未绑定名片，请退出后再试", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return;
        }
        this.shareId = null;
        params.content = this.state.content;
        params.title = "名片留言";
        this.setState({ status: "loading" });
        api.clerk_share_mine_add(params, this.submitShareSuccess, this.submitNoteError);

    }

    submitShareSuccess = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
        if (data) {
            this.shareId = data;
            this.shareClerkView();
        }
    }

    submitClerkNote = () => {
        var params = {};
        if (!this.data && this.data.id) {
            Toast.show("未绑定名片，请退出后再试", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return;
        }

        if (this.state.content == "" || this.state.content == null || this.state.content == undefined) {
            Toast.show("请填写留言信息，再保存模板", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return false;
        }
        params.content = this.state.content;
        params.title = "名片留言";
        params.clerkId = this.data.id;
        this.setState({ status: "loading" });
        api.clerk_template_add(params, this.submitNoteSuccess, this.submitNoteError);

    }

    submitNoteSuccess = (status, resultCode, message, data) => {
        if (data) {
            api.clerk_template_get(data, this.clerkNoteSuccess, this.submitNoteError);
        }
        this.setState({ status: "content" });
        Toast.show("存入模板成功", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    clerkNoteSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.noteData = data;
        }
    }
    submitNoteError = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
        Toast.show("添加失败，" + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    selectNodeModel = (data) => {
        this.noteData = data;
        if (this.WordLimitTextArea) {
            this.WordLimitTextArea.setContentArea(data.content);
        }
        this.setState({ content: data.content });
    }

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
    //直播
    openLive = () => {
        //打开直播间
        if (this.data && this.data.merchantUserId && this.data.merchantCode) {
            util.QueryEnterpriseLiveBroadcastList(this.data, 1);

        }
    }

    shareProduct = (data) => {
        this.setState({ shareProductShow: !this.state.shareProductShow, shareProductData: data });
    }

    openMerchant = () => {
        if (this.data && this.data.merchantCode && this.data.merchantCode != "temporary") {
            this.openView("GuideRealEstate", { code: this.data.merchantCode, defSelectPageName: 'news', fromClerkStyle: true });
            util.touchRouterWechat(this.data.merchantCode,'home', { code: this.data.merchantCode, defSelectPageName: 'news', fromClerkStyle: true });

        }
    }

    btnDeposit = () => {
        if (!this.data) {
            return;
        }
        //displayName
        var email = this.state.email ? this.state.email : '--';
        var phone = this.data.phone ? this.state.phone : '--';
        var company = this.state.company ? this.state.company : '--';
        var newPerson = {
            displayName: this.data.name,
            company: company,
            familyName: Platform.OS == "ios" ? this.data.name : '--',
            phoneNumbers: [{
                label: "mobile",
                number: phone,
            }],
            emailAddresses: [{
                label: "work",
                email: email,
            }],
        }
        if (Platform.OS == "android") {
            //判断是否获取了权限
            PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
                {
                    'title': 'Contacts',
                    'message': '保存通讯录需要权限该权限.'
                }
            ).then(() => {
                this.checkReadContactPermission(
                    () => {
                        Contacts.openContactForm(newPerson, (err, contact) => {
                            if (err) throw err;
                            // contact has been saved
                            this.getAllContact();
                        })
                    }
                )
            })
        } else if (Platform.OS == "ios") {
            Contacts.openContactForm(newPerson, (err) => {
                // if (err) throw err;
                if (err == 'denied') {
                    Toast.show("您已拒绝打开通讯录权限，请在设置权限中打开", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    return;
                }
                this.getAllContact();
            })
        }
    }

    //判断是否已经保存了通讯录
    haveContact = () => {
        try {
            //查看是否已经有了
            var notPhone = true;
            var noPerson = true;
            for (var i = 0; i < this.state.allContact.length; i++) {
                var f = this.state.allContact[i].familyName ? this.state.allContact[i].familyName : "";
                var m = this.state.allContact[i].middleName ? this.state.allContact[i].middleName : "";
                var g = this.state.allContact[i].givenName ? this.state.allContact[i].givenName : "";
                var name = f + m + g;
                if (name == this.data.name || name.indexOf(this.data.name) >= 0) {
                    noPerson = false;
                    var p = this.state.allContact[i].phoneNumbers;
                    for (var k = 0; k < p.length; k++) {
                        if (p[k].number.replace(/ /g, '') == this.state.phone) {
                            notPhone = false;
                            break;
                        }
                    }
                }
            }
            var no = noPerson;
            var not = notPhone;
            var isContact = !no && !not;
            this.setState({ isContact: isContact });
        } catch (e) {

        }
    }

    addContact = () => {
        if (!this.data) {
            return;
        }
        try {
            //displayName
            var email = this.state.email ? this.state.email : '--';
            var phone = this.data.phone ? this.state.phone : '--';
            var company = this.state.company ? this.state.company : '--';
            var newPerson = {
                familyName: this.data.name,
                givenName: "",
                middleName: "",
                company: company,
                phoneNumbers: [{
                    label: "mobile",
                    number: phone,
                }],
                emailAddresses: [{
                    label: "work",
                    email: email,
                }],
            }

            //查看是否已经有了
            var notPhone = true;
            var noPerson = true;
            for (var i = 0; i < this.state.allContact.length; i++) {
                var f = this.state.allContact[i].familyName ? this.state.allContact[i].familyName : "";
                var m = this.state.allContact[i].middleName ? this.state.allContact[i].middleName : "";
                var g = this.state.allContact[i].givenName ? this.state.allContact[i].givenName : "";
                var name = f + m + g;
                if (name == this.data.name) {
                    noPerson = false;
                    var p = this.state.allContact[i].phoneNumbers;
                    for (var k = 0; k < p.length; k++) {
                        if (p[k].number.replace(/ /g, '') == phone) {
                            notPhone = false;
                            break;
                        }
                    }
                    newPerson = this.state.allContact[i];
                }
            }
            //判断是更新还是新增
            if (noPerson) {
                //添加联系方式
                if (Platform.OS == "android") {
                    //判断是否获取了权限
                    PermissionsAndroid.request(
                        PermissionsAndroid.PERMISSIONS.WRITE_CONTACTS,
                        {
                            'title': 'Contacts',
                            'message': '保存通讯录需要权限该权限.'
                        }
                    ).then(() => {
                        this.checkReadContactPermission(
                            () => {
                                Contacts.addContact(newPerson, (err, contact) => {
                                    if (err) {
                                        throw err;
                                    }
                                    // contact has been saved
                                    Toast.show("通讯录已保存！", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                                    this.getAllContact();
                                })
                            }
                        )
                    })
                } else if (Platform.OS == "ios") {
                    Contacts.addContact(newPerson, (err) => {
                        if (err == 'denied') {
                            Toast.show("您已拒绝打开通讯录权限，请在设置权限中打开", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                            return;
                        }
                        Toast.show("通讯录已保存！", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                        this.getAllContact();
                    })
                }
            } else {
                //更新联系方式
                if (notPhone) {
                    let someRecord = newPerson;
                    someRecord.phoneNumbers.push({
                        "label": "mobile",
                        "number": phone,
                    })
                    if (Platform.OS == "android") {
                        //判断是否获取了权限
                        PermissionsAndroid.request(
                            PermissionsAndroid.PERMISSIONS.WRITE_CONTACTS,
                            {
                                'title': 'Contacts',
                                'message': '保存通讯录需要权限该权限.'
                            }
                        ).then(() => {
                            this.checkReadContactPermission(
                                () => {
                                    Contacts.updateContact(someRecord, (err) => {
                                        if (err) throw err;
                                        // record updated
                                        Toast.show("通讯录已保存！", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                                        this.getAllContact();
                                    })
                                }
                            );

                        })
                    } else if (Platform.OS == "ios") {
                        Contacts.updateContact(someRecord, (err) => {
                            if (err == 'denied') {
                                Toast.show("您已拒绝打开通讯录权限，请在设置权限中打开", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                                return;
                            }
                            Toast.show("通讯录已保存！", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                            this.getAllContact();
                        })
                    }
                }
            }
        } catch (e) {

        }

    }

    getAllContact = () => {
        if (Platform.OS == "android") {
            //判断是否获取了权限
            PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
                {
                    'title': 'Contacts',
                    'message': '保存通讯录需要权限该权限.'
                }
            ).then(() => {
                this.checkReadContactPermission(() => {
                    Contacts.getAll(
                        (err, contacts) => {
                            if (err) {
                                throw err;
                            } else {
                                // contact has been saved
                                if (contacts) {
                                    this.setState({ allContact: contacts });
                                    this.haveContact();
                                }
                            }
                        })
                });

            })
        } else if (Platform.OS == "ios") {
            Contacts.getAll((err, contacts) => {
                if (err) throw err;
                if (contacts) {
                    this.setState({ allContact: contacts });
                    this.haveContact();
                }
            })
        }
    }

    checkReadContactPermission = async (callback) => {
        let result = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_CONTACTS);
        if (result) {
            this.setState({
                hasPermission: true,
            });
            if (callback) {
                callback();
            }
        } else {
            this.setState({
                hasPermission: false,
            });
            if (Platform.OS === 'android') {
                RequestPermissionAndroid.checkContactsPermissions();
            }
        }
    }

    _keyExtractor = (item, index) => {
        return "index" + item.id;
    }
    flatListItem = (data) => {
        var item = data.item;
        var isMine = false;
        if (this.data && api.d.user && this.data.userId == api.d.user.id) {
            isMine = true;
        }
        var parentUserId = null;
        var isParent = false;
        if (this.data && this.data.parentUserId) {
            parentUserId = this.data.parentUserId;
            if (api.d.user && api.d.user.id == this.data.parentUserId) {
                isParent = true;
            }
        }
        var clerk_node = '';
        if (this.data && this.data.userCode) {
            clerk_node = this.data.userCode;
        }


        if (item) {
            return (
                <MerchantClerkProductItem data={item} clerk_node={clerk_node} isParent={isParent} isMineClerk={isMine} ShareMerchantClerk={this.shareProduct} parentUserId={parentUserId} role={this.data.role} />
            )
        }
    }

    flatListCategoryItem = (data) => {
        var item = data.item;
        if (item.code == null) {
            var bAllSelect = this.state.categoryCode === null;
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
        var arr = [];
        arr.push({ name: '全部商品', code: null });

        for (var i = 0; i < this.state.typeList.length; i++) {
            let item = this.state.typeList[i];
            arr.push(item)
        }

        return (
            <FlatList horizontal={true} showsHorizontalScrollIndicator={false} style={{ marginRight: Display.w1(36) }}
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

    renderHeadView = () => {

        let mName = "我的名字";
        if (this.state.name && this.state.name != "") {
            mName = this.state.name;
        }
        var role = "职位";
        if (this.state.role && this.state.role != "") {
            role = this.state.role;
        }

        var phone = "电话";
        if (this.state.phone && this.state.phone != "") {
            phone = this.state.phone;
        }

        var company = "";
        if (this.state.company && this.state.company != "") {
            company = this.state.company;
        }

        var addr = "";
        if (this.state.addr && this.state.addr != "") {
            addr = this.state.addr;
        }

        if (this.data && this.data.merchantAddr) {
            addr = this.data.merchantAddr;
        }

        var merchantBg = require("../img/sharePageBg.jpg");
        if (this.data && this.data.merchantBgUrls && this.data.merchantBgUrls.length > 0) {
            merchantBg = api.toSource(util.resizeImg(this.data.merchantBgUrls[0], 300, 300));
        }

        var img = null;
        if (this.state.headimg && this.state.headimg != "") {
            img = api.toSource(this.state.headimg);
        }

        var wx = "--";
        if (this.data && this.state.wx) {
            wx = this.state.wx;
        }

        var qq = "--";
        if (this.data && this.state.qq) {
            qq = this.state.qq;
        }

        var email = "--";
        if (this.data && this.state.email) {
            email = this.state.email;
        }

        var merchantIntro = '';
        if (this.state.merchantData && this.state.merchantData.intro) {
            merchantIntro = this.state.merchantData.intro;
        }

        var isMine = false;
        if (api.d.user && api.d.user.id == this.data.userId) {
            isMine = true;
        }

        var hot = 0;
        if (this.data && this.data.hot) {
            hot = this.data.hot;
        }
        var shares = 0;
        if (this.data && this.data.shares) {
            shares = this.data.shares;
        }

        //是否在直播中
        var live = 0;
        if (this.data && this.data.live) {
            live = this.data.live;
        }

        var merchantHead = null;
        if (this.state.merchantData && this.state.merchantData.headimg) {
            merchantHead = api.toSource(this.state.merchantData.headimg);
        }

        var headImgs = [];
        for (var i = 0; i < this.state.records.length; i++) {
            if (this.state.records[i] && this.state.records[i].headimg) {
                headImgs.push(
                    <View key={"head" + i} style={[styles.absolute, { left: Display.w1(24 * i) }]}>
                        <Image source={api.toSource(this.state.records[i].headimg)} style={{ width: Display.w1(26), height: Display.w1(26), borderRadius: Display.w1(13) }}></Image>
                    </View>
                )
            }
            if (i > 6) {
                break;
            }
        }
        return (
            <View style={{ backgroundColor: "#ffffff" }}>
                <View style={[styles.centerView, { width: Display.w1(375), height: Display.w1(306), backgroundColor: "#ffffff" }]} ref={(ref) => { this.clerkView = ref; }}>
                    <View style={{
                        paddingBottom: Display.w1(16),
                        width: Display.w1(345),
                        borderRadius: 6,
                        backgroundColor: '#fff',
                        shadowColor: "rgba(0, 0, 0, 0.05)",
                        shadowOffset: {
                            width: 0,
                            height: 2
                        },
                        shadowRadius: 3,
                        shadowOpacity: 1,
                        elevation: 3,
                    }}>
                        {
                            this.data && this.data.merchantCode && this.data.merchantCode != "temporary" ?
                                <TouchableOpacity onPress={this.openMerchant} style={{ overflow: 'hidden' }}>
                                    <Image style={{ borderTopLeftRadius: 6, borderTopRightRadius: 6, width: Display.w1(345), height: Display.w1(200) }} source={merchantBg}></Image>
                                    <View style={[styles.absolute, styles.centerView, { right: Display.w1(13), top: Display.w1(13) }]}>
                                        <ImageBackground style={[styles.center, { width: Display.w1(77), height: Display.w1(29) }]} source={require('../img/icon/cooperativeBg.png')}>
                                            <TextView style={{ fontSize: 11, color: "#ffffff", marginLeft: Display.w1(26) }}>进入企业</TextView>
                                        </ImageBackground>
                                    </View>
                                    {
                                        live == 1 ?
                                            <TouchableOpacity onPress={press.onLogin(this.openLive)} style={[styles.absolute, styles.middle, styles.line, { backgroundColor: "#00000040", bottom: 0, width: Display.w1(345), height: Display.w1(46) }]}>
                                                <View style={{ marginLeft: Display.w1(16) }}>
                                                    <ImageRatate width={Display.w1(26)} height={Display.w1(26)} source={merchantHead}></ImageRatate>
                                                </View>
                                                <TextView style={[styles.fontWhite12, { marginRight: Display.w1(10), marginLeft: Display.w1(10) }]}>正在直播中...</TextView>
                                                <Image style={{ resizeMode: "contain", width: Display.w1(14), height: Display.w1(14) }} source={require("../img/huanxinIM/card_icon_live.png")}></Image>
                                            </TouchableOpacity> : null
                                    }
                                </TouchableOpacity>
                                :
                                <View>
                                    <Image style={{ borderTopLeftRadius: 6, borderTopRightRadius: 6, width: Display.w1(345), height: Display.w1(200) }} source={merchantBg}></Image>
                                </View>
                        }
                        <View style={[styles.line, styles.middle, { marginLeft: Display.w1(15), marginTop: Display.w1(18) }]}>
                            {
                                img ?
                                    <Image style={{ borderRadius: 4, width: Display.w1(56), height: Display.w1(56) }} source={img} />
                                    :
                                    null
                            }
                            <View style={{ marginLeft: Display.w1(15), width: Display.w1(208) }}>
                                <View style={[styles.line, styles.bottom, { width: Display.w1(190) }]}>
                                    <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{ fontSize: 16, color: '#37424d', maxWidth: Display.w1(100) }}>{mName}</TextView>
                                    <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{ fontSize: 12, color: '#a0a0a0', marginLeft: Display.w1(15), maxWidth: Display.w1(90) }}>{role}</TextView>
                                </View>
                                <TextView ellipsizeMode={"tail"} numberOfLines={2} style={{ fontSize: 12, color: '#37424d', marginTop: Display.w1(8), width: Display.w1(170) }}>{company}</TextView>
                            </View>
                            <View style={{ width: 1, height: Display.w1(50), backgroundColor: '#eee' }} />
                            <TouchableOpacity style={{ marginLeft: Display.w1(20) }} onPress={press.onPress(this.callPhone, phone)}>
                                <Image source={require("../img/clerk/phone.png")} style={{ width: Display.w1(18), height: Display.w1(18) }}></Image>
                            </TouchableOpacity>
                        </View>
                        {/*未认证图标*/}
                        {
                            this.data && this.data.merchantCertified == 0 ?
                                <View style={[styles.absolute, { right: Display.w1(16), top: Display.w1(80) }]}>
                                    <Image style={{ width: Display.w1(56), height: Display.w1(56) }} source={require('../img/merchant/merchantNotPass.png')} />
                                </View>
                                : null
                        }
                    </View>
                </View>
                <TouchableOpacity onPress={() => { this.setState({ isShowAll: !this.state.isShowAll }) }} style={[styles.line, styles.middle, styles.center]}>
                    {
                        this.state.isShowAll ?
                            <View style={[styles.line, styles.middle]}>
                                <TextView style={{ fontSize: 14, color: "#cdcdcd" }}>收起全部名片信息</TextView>
                                <View style={{ width: Display.w1(10) }}></View>
                                <ArrowUp stroke={'#cdcdcd'} />
                            </View> :
                            <View style={[styles.line, styles.middle]}>
                                <TextView style={{ fontSize: 14, color: "#cdcdcd" }}>查看全部名片信息</TextView>
                                <View style={{ width: Display.w1(10) }}></View>
                                <ArrowDown stroke={'#cdcdcd'} />
                            </View>
                    }
                </TouchableOpacity>
                {
                    this.state.isShowAll ?
                        <View style={{ marginTop: Display.w1(16), marginLeft: Display.w1(15), width: Display.w1(345), borderRadius: 6, borderWidth: 1, borderColor: "#f4f4f4" }}>
                            <View style={[styles.line, { margin: Display.w1(15) }]}>
                                <TextView style={{ fontSize: 12, color: '#a0a0a0', width: Display.w1(25) }}>公司</TextView>
                                <TextView style={{ fontSize: 12, color: '#37424d', marginLeft: Display.w1(20), width: Display.w1(215) }} ellipsizeMode={"tail"} numberOfLines={1}>{company}</TextView>
                                <TouchableOpacity style={[styles.centerView, { width: Display.w1(34), height: Display.w1(20), borderWidth: 1, borderRadius: 2, borderColor: "#a0a0a0", marginLeft: Display.w1(12) }]}
                                    onPress={press.onPress(this.copy, company)}
                                >
                                    <TextView style={{ fontSize: 12, color: "#a0a0a0" }}>复制</TextView>
                                </TouchableOpacity>
                            </View>
                            <View style={{ width: Display.w1(304), marginLeft: Display.w1(15), height: 1, backgroundColor: '#eeeeee' }} />
                            <View style={[styles.line, { margin: Display.w1(15) }]}>
                                <TextView style={{ fontSize: 12, color: '#a0a0a0', width: Display.w1(25) }}>电话</TextView>
                                <TextView style={{ fontSize: 12, color: '#37424d', marginLeft: Display.w1(20), width: Display.w1(215) }} ellipsizeMode={"tail"} numberOfLines={1}>{phone}</TextView>
                                <TouchableOpacity style={[styles.centerView, { width: Display.w1(34), height: Display.w1(20), borderWidth: 1, borderRadius: 2, borderColor: "#a0a0a0", marginLeft: Display.w1(12) }]}
                                    onPress={press.onLogin(this.btnDeposit)}
                                >
                                    <TextView style={{ fontSize: 12, borderRadius: 2, color: "#a0a0a0" }}>保存</TextView>
                                </TouchableOpacity>
                            </View>
                            <View style={{ width: Display.w1(304), marginLeft: Display.w1(15), height: 1, backgroundColor: '#eeeeee' }} />
                            <View style={[styles.line, { margin: Display.w1(15) }]}>
                                <TextView style={{ fontSize: 12, color: '#a0a0a0', width: Display.w1(25) }}>地址</TextView>
                                <TextView style={{ fontSize: 12, color: '#37424d', marginLeft: Display.w1(20), width: Display.w1(215) }} ellipsizeMode={"tail"} numberOfLines={1}>{addr}</TextView>
                                <TouchableOpacity style={[styles.centerView, { width: Display.w1(34), height: Display.w1(20), borderWidth: 1, borderRadius: 2, borderColor: "#a0a0a0", marginLeft: Display.w1(12) }]}
                                    onPress={press.onPress(() => { this.openView('LocationFullScreen', { location: { lng: this.state.merchantData.lng, lat: this.state.merchantData.lat, addr: this.state.merchantData.addr, name: this.state.merchantData.name } }); })}
                                >
                                    <TextView style={{ fontSize: 12, borderRadius: 2, color: "#a0a0a0" }}>导航</TextView>
                                </TouchableOpacity>
                            </View>
                            <View style={{ width: Display.w1(304), marginLeft: Display.w1(15), height: 1, backgroundColor: '#eeeeee' }} />
                            <View style={[styles.line, { margin: Display.w1(15) }]}>
                                <TextView style={{ fontSize: 12, color: '#a0a0a0', width: Display.w1(25) }}>微信</TextView>
                                <TextView style={{ fontSize: 12, color: '#37424d', marginLeft: Display.w1(20), width: Display.w1(215) }} ellipsizeMode={"tail"} numberOfLines={1}>{wx}</TextView>
                                <TouchableOpacity style={[styles.centerView, { width: Display.w1(34), height: Display.w1(20), borderWidth: 1, borderRadius: 2, borderColor: "#a0a0a0", marginLeft: Display.w1(12) }]}
                                    onPress={press.onPress(this.copy, wx)}
                                >
                                    <TextView style={{ fontSize: 12, borderRadius: 2, color: "#a0a0a0" }}>复制</TextView>
                                </TouchableOpacity>
                            </View>
                            <View style={{ width: Display.w1(304), marginLeft: Display.w1(15), height: 1, backgroundColor: '#f4f4f4' }} />
                            <View style={[styles.line, { margin: Display.w1(15), width: Display.w1(304) }]}>
                                <TextView style={{ fontSize: 12, color: '#a0a0a0' }}>名片二维码</TextView>
                                <View style={styles.flex} />
                                <TouchableOpacity style={[styles.centerView, { width: Display.w1(34), height: Display.w1(20), borderWidth: 1, borderRadius: 2, borderColor: "#a0a0a0", marginLeft: Display.w1(12) }]}
                                    onPress={() => {
                                        if (this.data && this.data.merchantStatus == 3) {
                                            if (this.data.merchantCode && api.d.user.merchantCode && this.data.merchantCode == api.d.user.merchantCode) {
                                                //this.setState({closePastDueTips:false});
                                                DeviceEventEmitter.emit('showPastDuePay');
                                            } else {
                                                Toast.show('该企业已过期，部分功能暂时无法使用！');
                                            }

                                        } else {
                                            this.openView("MerchantClerkQrcode", { data: this.data });
                                        }

                                    }}
                                >
                                    <TextView style={{ fontSize: 12, borderRadius: 2, color: "#a0a0a0" }}>查看</TextView>
                                </TouchableOpacity>
                            </View>
                            <View style={{ width: Display.w1(304), marginLeft: Display.w1(15), height: 1, backgroundColor: '#f4f4f4' }} />
                            <View style={[styles.line, { margin: Display.w1(15) }]}>
                                <TextView style={{ fontSize: 12, color: '#a0a0a0', width: Display.w1(25) }}>简介</TextView>
                                <TextView style={{ fontSize: 12, color: '#37424d', marginLeft: Display.w1(20), width: Display.w1(260) }} ellipsizeMode={"tail"} numberOfLines={2}>{merchantIntro}</TextView>
                            </View>
                        </View> : null
                }

                {
                    this.data && this.data.merchantCode != "temporary" && this.data.status != 2 && this.isMine == true ?
                        <View>
                            <View style={[{ borderRadius: 6, borderWidth: 1, borderColor: "#eeeeee", marginTop: Display.w1(20), width: Display.w1(345), marginRight: Display.w1(15), marginLeft: Display.w1(15) }]}>
                                <View style={{ marginLeft: Display.w1(9), marginRight: Display.w1(9) }}>
                                    <View style={[styles.line, styles.middle, { height: Display.w1(46) }]}>
                                        <Image source={require("../img/merchant/note.png")} style={{ width: Display.w1(15), height: Display.w1(15) }}></Image>
                                        <View style={{ width: Display.w1(10) }}></View>
                                        <TextView style={[styles.fontTitle16]}>私人订制</TextView>
                                        <View style={{ flex: 1 }}></View>
                                        <TouchableOpacity onPress={this.submitClerkNote} style={{ paddingLeft: Display.w1(13), paddingTop: Display.w1(10), paddingBottom: Display.w1(10) }}>
                                            <TextView style={[styles.fontTitle16]}>存入模板</TextView>
                                        </TouchableOpacity>
                                    </View>
                                    <View style={{ marginBottom: Display.w1(20) }}>
                                        <TextArea
                                            onChangeText={
                                                (text) => {
                                                    this.setState({ content: text });
                                                }}
                                            placeholder={"请文明填写留言，勿含任何涉及政治、暴力、色情、侮辱等信息"}
                                            maxLength={80}
                                            value={this.state.content}
                                            borderWidth={0}
                                            style={{
                                                flex: 1,
                                                height: 40,
                                                fontSize: 16,
                                                color: '#37424d',
                                            }}
                                        />
                                    </View>
                                </View>
                            </View>
                            <View style={[styles.line, styles.middle, { marginLeft: Display.w1(15), marginTop: Display.w1(8) }]}>
                                <TextView style={[styles.fontNomal12]}>*分享名片同时填写留言或者选择留言模板即可附带留言哦！</TextView>
                            </View>

                            <TouchableOpacity onPress={() => { this.openView("MerchantClertNoteList", { callback: this.selectNodeModel, clerkId: this.data.id }) }} style={[styles.line, styles.middle, { padding: Display.w1(15) }]}>
                                <View style={{ flex: 1 }}></View>
                                <TextView style={[styles.fontNomal16]}>模板选择</TextView>
                                <View style={{ width: Display.w1(10) }}></View>
                                <ArrowRight />
                            </TouchableOpacity>
                        </View> : null
                }
                {/*
                {
                    this.data && this.data.merchantCode !="temporary" && this.data.status != 2 && this.isMine == true ?
                        <View>
                            <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                            <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                                <TextView style={{fontSize:14, color:'#37424d'}}>关联个人联系方式</TextView>
                                <View style={styles.flex}/>
                                <MySwtich
                                    checkedColor={global_mainColor.mainColor}
                                    unCheckColor={'#c7c7c7'}
                                    buttonWidth={Display.w1(48)}
                                    buttonHeight={Display.w1(14)*2}
                                    borderRadius={Display.w1(14)}
                                    borderWidth={0}
                                    marginLeft={0}
                                    state={this.state.switchStatus}
                                    onCheckChangeListener={(isCheck)=>{
                                        if (isCheck){
                                            this.setState({switchStatus:1});
                                            this.saveCover(1);
                                        }else{
                                            this.setState({switchStatus:0});
                                            this.saveCover(0);
                                        }
                                    }}
                                />
                            </View>
                        </View>:null
                } */}
                {/*<View style={{height:Display.w1(60)}}></View>*/}
                {
                    this.state.typeList.length > 0 && this.data && this.data.merchantCode != "temporary" ?
                        <View style={{ backgroundColor: '#f6f7f8' }}>
                            <View style={{ marginLeft: Display.w1(16), marginRight: Display.w1(16), marginTop: Display.w1(13) }}>
                                {this.renderTypeScrollView()}
                                <TouchableOpacity style={[styles.absolute, { right: 0 }]} activeOpacity={1}
                                    onPress={press.onPress(this.openAllTypes)}
                                >
                                    <LinearGradient colors={["rgba(255, 255, 255, 0)", "rgba(246, 247, 248, 1)"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                        style={[styles.bottom, styles.center, { height: Display.w1(28), width: Display.w1(56) }]}
                                    >
                                        <Image style={{ width: Display.w1(20), height: Display.w1(20) }} source={require('../img/icon/allType.png')} />
                                    </LinearGradient>
                                </TouchableOpacity>
                            </View>
                        </View>
                        : null
                }
            </View>
        );
    };

    renderContentView = () => {
        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMoreProductEvent} label={str} /></View> : null;

        return (
            <View style={{ paddingBottom: Display.w1(60) }}>
                <FlatList style={{ backgroundColor: '#f6f7f8' }} ref={(ref) => { this.refFlatList = ref; }}
                    renderItem={this.flatListItem}
                    data={this.state.productList}
                    keyExtractor={this._keyExtractor}
                    ListHeaderComponent={this.renderHeadView}
                    ListFooterComponent={
                        <View>
                            {
                                more
                            }
                            <View style={{ height: this.state.productList.length > 0 ? Display.w1(20) : 0 }} />
                        </View>
                    }
                    numColumns={2}
                    refreshControl={
                        <RefreshControl
                            ref={(ref) => { this.refReshControl = ref; }}
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                />

            </View>
        )
    };

    _onLayout = (e) => {
        let { x, y, width, height } = e.nativeEvent.layout;
        this.screenH = height;
    }

    renderView = () => {
        var rightView =
            <View>
                <TouchableOpacity
                    onPress={this.deleteClerk}
                    style={{ paddingRight: Display.w1(16) }}
                >
                    <TextView style={[styles.fontDeep16]}>删除名片</TextView>
                </TouchableOpacity>
            </View>

        if (this.data && this.data.merchantStatus && this.data.merchantStatus !== '1') {
            return (
                <View style={[styles.container]}>
                    <TitleBar leftView={this.getBackView()} titleView={"名片"} rightView={rightView} />
                    <View style={[styles.centerView, { width: constant.WINDOW.width, height: constant.WINDOW.width }]}>
                        <TextView style={[styles.fontNomal16]}>该名片所属企业已失效，名片无法使用</TextView>
                    </View>
                </View>
            )
        }

        var name = "";
        if (this.data) {
            if (this.data.merchantShortName && this.data.merchantShortName.length > 0 && this.data.name) {
                name = this.data.merchantShortName + " " + this.data.name;
            } else if (this.data.merchantName && this.data.merchantName.length > 0 && this.data.name) {
                name = this.data.merchantName + " " + this.data.name;
            } else if (this.data.company && this.data.company.length > 0 && this.data.name) {
                name = this.data.company + " " + this.data.name;
            }
        }

        if (this.state.content && this.state.content.length) {
            name = this.state.content;
        }
        var content = this.state.content;
        if (!this.state.content) {
            if (this.data && this.data.name) {
                content = this.data.name + "的名片，请惠存";
            }
        }

        //分享参数
        var title = this.state.shareProductData ? this.state.shareProductData.title : "商品名称";
        var infoContent = this.state.shareProductData ? this.state.shareProductData.description : "商品详情";
        var shareImg = '';
        if (this.state.shareProductData && this.state.shareProductData.fileJson) {
            try {
                var file = JSON.parse(this.state.shareProductData.fileJson)
                shareImg = file.illustration[0];
            } catch (e) {
            }

        }


        var merchantBg = null;
        if (this.data && this.data.merchantBgUrls && this.data.merchantBgUrls.length > 0) {
            merchantBg = util.resizeImg(this.data.merchantBgUrls[0], 500, 400, 'fill');
        }
        var titleString = '';
        if (this.data && this.data.merchantName) {
            titleString = this.data.merchantName + ",诚邀您的加入！";
        }
        let bottomArray = ['名片商城', '微信', '朋友圈', '链接']
        let exterArray = ['海报']
        if (this.state.productList && this.state.productList.length > 0) {
            bottomArray = [...bottomArray, ...exterArray]
        }
        return (
            <View onLayout={this._onLayout} style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"名片"} rightView={rightView} />
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
                <View style={[styles.absolute, styles.line, styles.centerView, { width: '100%', paddingRight: Display.w1(15), paddingLeft: Display.w1(15), backgroundColor: "#ffffff", bottom: 0, height: Display.w1(60) }]}>
                    {
                        this.data && this.data.merchantCode != "temporary" && this.data.status != 2 && this.isMine == false ?
                            <TouchableOpacity onPress={this.shareNotePrepare} style={[styles.line, styles.middle, styles.center, { width: Display.w1(300), height: Display.w1(44), borderWidth: 1, borderColor: global_mainColor.mainColor, borderRadius: 4 }]}>
                                <TextView style={[styles.fontBlue18]}>分享名片</TextView>
                            </TouchableOpacity> : null
                    }

                    {
                        this.data && this.data.merchantCode != "temporary" && this.data.status != 2 && this.isMine == true ?
                            <View style={[styles.line, styles.middle]}>
                                <TouchableOpacity onPress={
                                    () => {
                                        if (this.data && this.data.merchantStatus == 3) {
                                            if (this.data.merchantCode && api.d.user.merchantCode && this.data.merchantCode == api.d.user.merchantCode) {
                                                //this.setState({closePastDueTips:false})
                                                DeviceEventEmitter.emit('showPastDuePay');
                                            } else {
                                                Toast.show('企业已过期，部分功能暂时无法使用！');
                                            }
                                        } else {
                                            this.editClerk();
                                        }
                                    }

                                } style={[styles.line, styles.middle, styles.center, { width: Display.w1(150), height: Display.w1(44), borderWidth: 1, borderColor: this.data && this.data.merchantStatus == 3 ? "#a0a0a0" : global_mainColor.mainColor, borderRadius: 4 }]}>
                                    <TextView style={[this.data && this.data.merchantStatus == 3 ? styles.fontNomal18 : styles.fontBlue18]}>编辑名片</TextView>
                                </TouchableOpacity>
                                <View style={{ flex: 1 }}></View>
                                <TouchableOpacity onPress={
                                    () => {
                                        if (this.data && this.data.merchantStatus == 3) {
                                            if (this.data.merchantCode && api.d.user.merchantCode && this.data.merchantCode == api.d.user.merchantCode) {
                                                //this.setState({closePastDueTips:false});
                                                DeviceEventEmitter.emit('showPastDuePay');
                                            } else {
                                                Toast.show('企业已过期，部分功能暂时无法使用！');
                                            }
                                        } else {
                                            this.shareNotePrepare();
                                        }
                                    }

                                } style={[styles.line, styles.middle, styles.center, { width: Display.w1(150), height: Display.w1(44), backgroundColor: this.data && this.data.merchantStatus == 3 ? "#a0a0a0" : global_mainColor.mainColor, borderRadius: 4 }]}>
                                    <TextView style={[styles.fontWhite18]}>分享名片</TextView>
                                </TouchableOpacity>
                            </View> : null
                    }

                    {
                        this.data && this.data.merchantCode == "temporary" && this.data.status != 2 && this.isMine == true ?
                            <TouchableOpacity onPress={this.deleteClerk} style={[styles.line, styles.middle, styles.center, { width: Display.w1(320), height: Display.w1(44), borderWidth: 1, borderColor: global_mainColor.mainColor, borderRadius: 4 }]}>
                                <TextView style={[styles.fontBlue18]}>删除名片</TextView>
                            </TouchableOpacity>
                            : null
                    }
                </View>
                {
                    this.data && this.data.status && this.data.status != 2 && this.data.role != null && this.data.role != undefined && (this.data.role == 1 || this.data.role == 2) ?
                        <View {...this._panResponder.panHandlers} ref={(ref) => this.refInvateBtn = ref} style={[styles.absolute, styles.centerView, { bottom: this.bottom, right: Display.w1(15), width: Display.w1(70), height: Display.w1(70) }]}>
                            <ImageBackground source={require("../img/merchant/invateSalesMan.png")} style={[styles.middle, { width: Display.w1(70), height: Display.w1(70) }]}>
                                <TextView style={{ fontSize: 8, color: '#fff', marginTop: Display.w1(37) }}>邀请合伙人</TextView>
                            </ImageBackground>
                        </View> : null
                }
                {
                    this.state.shareInvitation && this.data && this.data.merchantCode && merchantBg && this.data.role ?
                        <TouchableOpacity style={[styles.absolute, { height: this.screenH, width: this.screenW, backgroundColor: "#40404070" }]} mOpacity={1} onPress={() => { this.setState({ shareInvitation: false }) }}>
                            <View style={[styles.absolute, { width: constant.WINDOW.width, bottom: 0 }]}>
                                <ShareInvitationStaff codeString={this.data.merchantCode} titleString={titleString} onPress={() => { this.setState({ shareInvitation: false }) }} imgUrl={merchantBg} role={this.data.role} type="merchant_clerk" id={this.data.merchantCode} userId={api.d.user.id} />
                            </View>
                        </TouchableOpacity> : null
                }

                {
                    this.state.shareShow && this.data ?
                        <ShareModule
                            titleString={name}
                            imgUrl={this.clerkImgUrl}
                            isShow={this.state.shareShow}
                            userId={this.data.userId}
                            height={this.screenH}
                            data={this.data}
                            type={'clerk'}
                            headImg={this.data.headimg}
                            extraData={{
                                id: this.data.id,
                                extendId: this.shareId,
                                userCode: this.data.userCode,
                                cover: this.state.switchStatus,
                                dataList: this.state.dataList,
                                codeString: this.data.merchantCode ? this.data.merchantCode : null
                            }}
                            merchantCode={this.data.merchantCode}
                            bottomArray={bottomArray}
                            cancle={() => this.setState({ shareShow: false })} /> : null
                    // <TouchableOpacity style = {[styles.absolute,{height:this.screenH, width:this.screenW, backgroundColor:"#40404070"}]}  mOpacity={1} onPress={press.onPress(this.shareClerk)}>
                    //     <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>
                    //         <ShareMerchantClerk
                    //             titleString={name}
                    //             imgUrl={this.clerkImgUrl}
                    //             userId={this.data.userId}
                    //             codeString={this.data.merchantCode ? this.data.merchantCode : null}
                    //             userCode={this.data.userCode}
                    //             data={this.data}
                    //             productList={this.state.productList.length>0}
                    //             cover={this.state.switchStatus}
                    //             extendId={this.shareId}
                    //             id={this.data.id}
                    //             headImg = {this.data.headimg}
                    //             isMine = {true}
                    //
                    //             content={content}
                    //
                    //             onPress={this.shareClerk}
                    //             type="merchant_clerk"
                    //             />
                    //     </View>
                    // </TouchableOpacity>: null
                }
                {
                    this.state.shareProductShow && this.state.shareProductData ?
                        <TouchableOpacity style={[styles.absolute, styles.middle, styles.right, { height: '100%', width: '100%', backgroundColor: "#40404070", zIndex: 2 }]} mOpacity={1} onPress={this.shareProduct}>
                            <ShareMerchantProduct data={this.state.shareProductData} eventCode={this.state.shareProductData.code} productCode={this.state.shareProductData.code} activityType={this.state.shareProductData.typeCode} titleString={title} codeString={api.d.user ? api.d.user.merchantCode : null} descriptionString={infoContent} imgUrl={shareImg}
                                onPress={this.shareProduct} userId={this.state.shareProductData.merchant.userId} merchantCode={this.state.shareProductData.merchant.code} />
                            <View style={{ height: Display.w1(12) }} />
                        </TouchableOpacity> : null
                }
                {/*企业过期提示*/}
                <MerchantPastDuePopupTips merchantData={this.state.merchantData} />
            </View>

        );
    };

    render() {
        return (
            <UserView view={this.renderView} />
        );
    }

}


export default MerchantClertDetail;
