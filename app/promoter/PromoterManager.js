'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    DeviceEventEmitter,
    ScrollView,
    TouchableOpacity,
    FlatList,
    RefreshControl,
    Image,
    Clipboard,
    Easing,
    ListView,
    Dimensions, WebView,
} from 'react-native';

import Toast from "react-native-root-toast";
import DatePicker from "../component/DatePicker";

import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import util from "../core/util";
import NavView from '../core/NavView';
import UserView from "../core/UserView";

import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import constant from "../core/constant";
import Display from "../core/Display";
import Divider from "../component/Divider";
import FooterView from "../component/FooterView";
import MerChantBankListItemPromoter from "./MerChantBankListItemPromoter";
import Username from "../Username";
import MineAgentInvite from "../MineAgentInvite";
import * as Animatable from 'react-native-animatable';
import ShareInvitationMerchant from "../ShareInvitationMerchant";
import IndustryConstant from "../industry/IndustryConstant";
import NomalEmpty from "../empty/NomalEmpty";
import PromoterEarnings from "./PromoterEarnings";
import MainProduct from "../MainProduct";
import MainMine from "../pages/mainMine/MainMine";
import MainClerk from "../pages/mainClerk/MainClerk";
import MainHome from "../MainHome";

/**
 * 推广管理
 */
class PromoterManager extends NavView {

    constructor(props) {
        super(props);
        //时间
        //var endTime = new Date();
        //var startTime = new Date(endTime.getTime() - 31 * 24 * 60 * 60 * 1000);
        this.ds = new ListView.DataSource({rowHasChanged: (r1, r2) => r1 !== r2});
        var endTime = null;
        var startTime = null;
        this.startTime = startTime;
        this.endTime = endTime;
        var user = api.d.user;
        var as = user.promoter;
        this.cityId = 1;
        if (api.d.city && api.d.city.id) {
            this.cityId = api.d.city.id;
        }

        var bShowPromoterTeamRead = false;
        if (api.d.msgCenter_unread_minePromoterTeamSumIncomeNew && api.d.msgCenter_unread_minePromoterTeamSumIncomeNew !== api.d.msgCenter_unread_minePromoterTeamSumIncomeLocal) {
            bShowPromoterTeamRead = true;
        }

        this.state = {
            status: "content",
            applyStatus: as,
            list: [],
            isRefreshing: false,
            num: 0,
            city: api.d.city,
            mineList: [],
            showCity: false,
            topHeight: 55,
            selectCity: 0,
            selectCityData: {},
            loadState: 0,
            startTime: this.startTime,
            endTime: this.endTime,
            valid: 0,
            isEmptyList: false,
            agentData: null,
            showConditionView: false,
            citySelected: -1,
            tagSelected: -1,
            startSelected: true,
            incomeMerchant: 0,
            showTopSelectView: false,
            promoterTopData: null,
            merchantCount: 0,
            showAgentAD: false,
            shareInvitation: false,
            bShowPromoterTeamRead: bShowPromoterTeamRead,
        };
        this.showAgented = false;
        this.isLoadMore = false;
        this.more = false;
        this.pageLimit = 10;
        this.scrollY = 0;
        this.wHeight = constant.WINDOW.height;
    }

    componentDidMount() {
        this.promoterListner = DeviceEventEmitter.addListener("promoterApply", this.promoterRefresh);
        //合伙人审核通过，如果在当前页就刷新一下
        this.partnerlistener = DeviceEventEmitter.addListener("partnerAgree", this.promoterRefresh);
        this.promoterTipslistener = DeviceEventEmitter.addListener("promoterTips", this.promoterRefresh);

        this.readlistener = DeviceEventEmitter.addListener("msgCenter_unread_minePromoterTeamSumIncomeNew", (e) => {
            if (e !== api.d.msgCenter_unread_minePromoterTeamSumIncomeLocal && e !== null && e !== undefined && api.d.msgCenter_unread_minePromoterTeamSumIncomeNew) {
                this.setState({bShowPromoterTeamRead: true});
            } else {
                this.setState({bShowPromoterTeamRead: false});
            }
        });
        this.loadTopData();
    }

    componentWillUnmount() {
        if (this.timer) {
            clearTimeout(this.timer);
        }
        if (this.promoterListner) {
            this.promoterListner.remove();
        }
        if (this.partnerlistener) {
            this.partnerlistener.remove();
        }
        if (this.promoterTipslistener) {
            this.promoterTipslistener.remove();
        }
        this.readlistener.remove();
    }

    promoterRefresh = (e) => {
        this.loadTopData();
    }

    promoterStatusSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({agentData: data});
            if (data.upgradeAble && !this.showAgented) {
                this.setState({showAgentAD: true});
            }
            api.d.minYearCount = data.minYearCount;

            if(data.promoter != null && data.promoter != undefined && data.promoter == 0){
                //刷新用户数据
                api.profile();
                //提示并退出
                util.AlertDialogNotice('提示',"您已经不是推广员身份，点击确定退出",this.exitView)
            }
        }
    }

    promoterStatusError = (status, resultCode, message, data) => {
    }


    loadSuccess = (status, resultCode, message, data) => {
        var list = [];
        var count = 0;
        if (data) {
            list = data;
            count = data.length;
        }
        this.more = data.length == this.limit;
        this.isLoadMore = false;
        // if(this.FooterView){
        //     this.FooterView.setEnd(!this.more);
        // }
        if (count == 0) {
            this.setState({status: 'content', isEmptyList: true, list: list, isRefreshing: false});
        } else {
            this.setState({status: 'content', isEmptyList: false, list: list, isRefreshing: false});
        }

    };

    loadMoreSuccess = (status, resultCode, message, data) => {
        var list = this.state.list;
        if (!list) {
            list = [];
        }
        if (data) {
            list = list.concat(data);
        }
        this.more = data.length == this.limit;
        this.isLoadMore = false;
        if (this.FooterView) {
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(!this.more);
        }
        this.setState({status: 'content', isEmptyList: false, list: list, isRefreshing: false});
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status: 'content', isRefreshing: false});
        this.isLoadMore = false;
        if (this.FooterView) {
            this.FooterView.setLoadding(false);
        }
    };

    loadMerchant = (userId) => {
        this.setState({isRefreshing: true});
        this.more = true;
        var id = userId;
        if (!id) {
            id = api.d.user.id;
        }
        this.skip = 0;
        this.limit = 20;
        this.isLoadMore = true;
        var startTime = null;
        if (this.state.startTime) {
            startTime = util.format(this.state.startTime, "YYYYMMDD")
        }
        var endTime = null;
        if (this.state.endTime) {
            endTime = util.format(this.state.endTime, "YYYYMMDD")
        }
        var cityId = null;
        if (this.state.promoterCityList && this.state.citySelected >= 0 && this.state.promoterCityList[this.state.citySelected]) {
            cityId = this.state.promoterCityList[this.state.citySelected].id;
        }
        var tagCode = null;
        if (this.state.promoterTagList && this.state.tagSelected >= 0 && this.state.promoterTagList[this.state.tagSelected]) {
            tagCode = this.state.promoterTagList[this.state.tagSelected].code;
        }
        api.biz_promoter_relation_user_merchant_list(id, this.skip * this.limit, this.limit, startTime, endTime, cityId, tagCode, this.loadSuccess,
            this.loadError);
    }
    loadMoreMerchant = (userId) => {
        var id = userId;
        if (!id) {
            id = api.d.user.id;
        }

        this.skip = this.skip + 1;
        this.limit = 20;
        this.isLoadMore = true;
        var startTime = null;
        if (this.state.startTime) {
            startTime = util.format(this.state.startTime, "YYYYMMDD")
        }
        var endTime = null;
        if (this.state.endTime) {
            endTime = util.format(this.state.endTime, "YYYYMMDD")
        }
        var cityId = null;
        if (this.state.promoterCityList && this.state.citySelected >= 0 && this.state.promoterCityList[this.state.citySelected]) {
            cityId = this.state.promoterCityList[this.state.citySelected].id;
        }
        var tagCode = null;
        if (this.state.promoterTagList && this.state.tagSelected >= 0 && this.state.promoterTagList[this.state.tagSelected]) {
            tagCode = this.state.promoterTagList[this.state.tagSelected].code;
        }

        if (this.FooterView) {
            this.FooterView.setLoadding(true);
        }

        api.biz_promoter_relation_user_merchant_list(id, this.skip * this.limit, this.limit, startTime, endTime, cityId, tagCode, this.loadMoreSuccess,
            this.loadError);
    }
    flatListItem = (data) => {
        var item = data.item;
        if (item) {
            return (
                <View>
                    <MerChantBankListItemPromoter key={'a' + item.id} margin={Display.w(40)} onPress={this.select}
                                                  data={item}/>
                </View>
            )
        }
    }

    select = (item) => {
        if (item) {
            //this.openView("GuideRealEstate", {userId: item.userId, code: item.code});
            util.touchRouterWechat(item.code,'home',  {userId: item.userId, code: item.code});
        }
    };

    gotoPromoterEarnings = () => {
        this.openView("PromoterEarnings");
    }

    footView = () => {
        return (
            <FooterView ref={(ref) => {
                this.FooterView = ref;
            }} callback={this.loadMore}></FooterView>
        )
    }
    _keyExtractor = (item, index) => {
        return "item" + item.id + "index" + index;
    }

    //上拉刷新
    _onRefresh() {
        if (this.state.isRefreshing || this.isLoadMore) {
            return;
        }

        this.loadTopData();
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;

        this.scrollY = y;
        if (y > this.selectionHeight - this.titleHeight - Display.w1(45)) {
            this.setState({showTopSelectView: true});
        } else {
            this.setState({showTopSelectView: false});
        }

        //滑动时候隐藏
        this.setState({showConditionView: false});
        if (this.state.isRefreshing || this.isLoadMore || !this.more) {
            return;
        }
        if (y + height >= contentHeight - 20) {
            this.loadMoreMerchant();
        }
    }


    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.setState({topHeight: y});
    }

    timeSelected = () => {
        this.openView("TimeSelectView", {callback: this.timeCallbackShow});
    }

    timeCallbackShow = (startT, endT) => {
        if (startT) {
            this.startTime = startT;
        }
        if (endT) {
            this.endTime = endT;
            this.setState({startTime: startT, endTime: endT});
        }
        this.loadMerchant();

    }

    copy = () => {
        if (api.d.user && api.d.user.promoterCode) {
            Clipboard.setString(api.d.user.promoterCode);
            Toast.show('已复制推广码！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    makeZoomInTranslation = (translationType, pivotPoint) => {
        const modifier = Math.min(1, Math.max(-1, pivotPoint));
        return {
            easing: Easing.bezier(0.175, 0.885, 0.32, 1),
            0: {
                opacity: 0,
                scaleY: 0,
                [translationType]: modifier * 1000,
            },
            0.4: {
                opacity: 0,
                scaleY: 0.8,
                [translationType]: pivotPoint,
            },
            1: {
                opacity: 1,
                scaleY: 1,
                [translationType]: 0,
            },
        };
    }

    topIncomAndMerchant = () => {
        var selected = this.state.incomeMerchant;
        var iTotal = "0.00";
        var iYear = "0.00";
        var iQuarter = "0.00";

        var iTotalMine = "0.00";
        var iYearMine = "0.00";
        var iQuarterMine = "0.00";
        if (this.state.promoterTopData && this.state.promoterTopData.income) {
            iTotal = this.state.promoterTopData.income.sum ? util.fen2yuan(this.state.promoterTopData.income.sum) : "0.00";
            iYear = this.state.promoterTopData.income.sumYear ? util.fen2yuan(this.state.promoterTopData.income.sumYear) : "0.00";
            iQuarter = this.state.promoterTopData.income.sumQuarter ? util.fen2yuan(this.state.promoterTopData.income.sumQuarter) : "0.00";

            iTotalMine = this.state.promoterTopData.income.sumMine ? util.fen2yuan(this.state.promoterTopData.income.sumMine) : "0.00";
            iYearMine = this.state.promoterTopData.income.sumYearMine ? util.fen2yuan(this.state.promoterTopData.income.sumYearMine) : "0.00";
            iQuarterMine = this.state.promoterTopData.income.sumQuarterMine ? util.fen2yuan(this.state.promoterTopData.income.sumQuarterMine) : "0.00";
        }
        var mTotal = 0;
        var mYear = 0;
        var mQuarter = 0;
        var mTotalMine = 0;
        var mYearMine = 0;
        var mQuarterMine = 0;
        if (this.state.promoterTopData && this.state.promoterTopData.merchant) {
            mTotal = this.state.promoterTopData.merchant.count ? this.state.promoterTopData.merchant.count : 0;
            mYear = this.state.promoterTopData.merchant.countYear ? this.state.promoterTopData.merchant.countYear : 0;
            mQuarter = this.state.promoterTopData.merchant.countQuarter ? this.state.promoterTopData.merchant.countQuarter : 0;

            mTotalMine = this.state.promoterTopData.merchant.countMine ? this.state.promoterTopData.merchant.countMine : 0;
            mYearMine = this.state.promoterTopData.merchant.countYearMine ? this.state.promoterTopData.merchant.countYearMine : 0;
            mQuarterMine = this.state.promoterTopData.merchant.countQuarterMine ? this.state.promoterTopData.merchant.countQuarterMine : 0;
        }
        var textsty1 = selected == 0 ? styles.fontTitle14 : styles.fontNomal14;
        var textsty2 = selected == 0 ? styles.fontNomal14 : styles.fontTitle14;
        return (
            <View style={{width: Display.w1(345)}}>
                <View style={[styles.line]}>
                    <TouchableOpacity onPress={
                        () => {
                            this.setState({incomeMerchant: 0})
                        }
                    } style={[styles.centerView]}>
                        <TextView style={[textsty1]}>收入</TextView>
                        <View style={[{
                            marginTop: 4,
                            backgroundColor: selected == 0 ? global_mainColor.mainColor : "#ffffff",
                            borderRadius: 4,
                            height: Display.w1(4),
                            width: Display.w1(20)
                        }]}></View>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={
                        () => {
                            this.setState({incomeMerchant: 1})
                        }
                    } style={[styles.centerView, {marginLeft: Display.w1(30)}]}>
                        <TextView style={[textsty2]}>企业数</TextView>
                        <View style={[{
                            marginTop: 4,
                            backgroundColor: selected != 0 ? global_mainColor.mainColor : "#ffffff",
                            borderRadius: 4,
                            height: Display.w1(4),
                            width: Display.w1(20)
                        }]}></View>
                    </TouchableOpacity>
                </View>
                {
                    selected == 0 ?
                        <View style={[{marginTop: Display.w1(15)}]}>
                            {
                                this.state.agentData && this.state.agentData.status == 1 ?
                                    <View>
                                        <View style={[styles.line]}>
                                            <TextView style={[styles.fontTitle16]}>所有总收益</TextView>
                                            <View style={{marginLeft: Display.w1(10)}}>
                                                <View style={{flex: 1}}></View>
                                                <View style={{height: 16}}>
                                                    <TextView style={[styles.fontBlue10]}>包含旗下推广员带来的收益</TextView>
                                                </View>
                                            </View>
                                        </View>
                                        <View
                                            style={[styles.line, {width: Display.w1(345), marginTop: Display.w1(10)}]}>
                                            <View style={[{flex: 1}]}>
                                                <TextView style={[styles.fontNomal12]}>总收益</TextView>
                                                <View style={[styles.line, styles.middle]}>
                                                    <TextView style={[styles.fontTitle18]}>{iTotal}</TextView>
                                                    <TextView
                                                        style={[styles.fontNomal12, {paddingLeft: 4}]}>元</TextView>
                                                </View>

                                            </View>
                                            <View style={[{flex: 1}]}>
                                                <TextView style={[styles.fontNomal12]}>总年费收益</TextView>
                                                <View style={[styles.line, styles.middle]}>
                                                    <TextView style={[styles.fontTitle18]}>{iYear}</TextView>
                                                    <TextView
                                                        style={[styles.fontNomal12, {paddingLeft: 4}]}>元</TextView>
                                                </View>
                                            </View>
                                            {/*<View style={[{flex:1}]}>*/}
                                            {/*    <TextView style={[styles.fontNomal12]}>总季费收益</TextView>*/}
                                            {/*    <View style={[styles.line,styles.middle]}>*/}
                                            {/*        <TextView style={[styles.fontTitle18]}>{iQuarter}</TextView>*/}
                                            {/*        <TextView style={[styles.fontNomal12,{paddingLeft:4}]}>元</TextView>*/}
                                            {/*    </View>*/}
                                            {/*</View>*/}
                                        </View>
                                        <View style={[styles.line, {
                                            marginTop: Display.w1(10),
                                            marginBottom: Display.w1(10)
                                        }]}>
                                            <TextView style={[styles.fontTitle16]}>我推广的收益</TextView>
                                        </View>
                                    </View> : null

                            }
                            <View style={[styles.line, {width: Display.w1(345)}]}>
                                <View style={[{flex: 1}]}>
                                    <TextView style={[styles.fontNomal12]}>我推广的总收益</TextView>
                                    <View style={[styles.line, styles.middle]}>
                                        <TextView style={[styles.fontTitle18]}>{iTotalMine}</TextView>
                                        <TextView style={[styles.fontNomal12, {paddingLeft: 4}]}>元</TextView>
                                    </View>

                                </View>
                                <View style={[{flex: 1}]}>
                                    <TextView style={[styles.fontNomal12]}>我推广的年费</TextView>
                                    <View style={[styles.line, styles.middle]}>
                                        <TextView style={[styles.fontTitle18]}>{iYearMine}</TextView>
                                        <TextView style={[styles.fontNomal12, {paddingLeft: 4}]}>元</TextView>
                                    </View>
                                </View>
                                {/*<View style={[{flex:1}]}>*/}
                                {/*    <TextView style={[styles.fontNomal12]}>我推广的季费</TextView>*/}
                                {/*    <View style={[styles.line,styles.middle]}>*/}
                                {/*        <TextView style={[styles.fontTitle18]}>{iQuarterMine}</TextView>*/}
                                {/*        <TextView style={[styles.fontNomal12,{paddingLeft:4}]}>元</TextView>*/}
                                {/*    </View>*/}
                                {/*</View>*/}
                            </View>

                        </View>
                        :
                        <View style={{marginTop: Display.w1(15), width: Display.w1(345)}}>
                            {
                                this.state.agentData && this.state.agentData.status == 1 ?
                                    <View>
                                        <View style={[styles.line]}>
                                            <TextView style={[styles.fontTitle16]}>所有总入驻</TextView>
                                            <View style={{marginLeft: Display.w1(10)}}>
                                                <View style={{flex: 1}}></View>
                                                <View style={{height: 16}}>
                                                    <TextView style={[styles.fontBlue10]}>包含旗下推广员带来的入驻</TextView>
                                                </View>
                                            </View>
                                        </View>
                                        <View
                                            style={[styles.line, {width: Display.w1(345), marginTop: Display.w1(10)}]}>
                                            <View style={[{flex: 1}]}>
                                                <TextView style={[styles.fontNomal12]}>总入驻</TextView>
                                                <View style={[styles.line, styles.middle]}>
                                                    <TextView style={[styles.fontTitle18]}>{mTotal}</TextView>
                                                    <TextView
                                                        style={[styles.fontNomal12, {paddingLeft: 4}]}>家</TextView>
                                                </View>

                                            </View>
                                            <View style={[{flex: 1}]}>
                                                <TextView style={[styles.fontNomal12]}>总年费入驻</TextView>
                                                <View style={[styles.line, styles.middle]}>
                                                    <TextView style={[styles.fontTitle18]}>{mYear}</TextView>
                                                    <TextView
                                                        style={[styles.fontNomal12, {paddingLeft: 4}]}>家</TextView>
                                                </View>
                                            </View>
                                            {/*<View style={[{flex:1}]}>*/}
                                            {/*    <TextView style={[styles.fontNomal12]}>总季费入驻</TextView>*/}
                                            {/*    <View style={[styles.line,styles.middle]}>*/}
                                            {/*        <TextView style={[styles.fontTitle18]}>{mQuarter}</TextView>*/}
                                            {/*        <TextView style={[styles.fontNomal12,{paddingLeft:4}]}>家</TextView>*/}
                                            {/*    </View>*/}
                                            {/*</View>*/}
                                        </View>
                                        <View style={[styles.line, {
                                            marginTop: Display.w1(10),
                                            marginBottom: Display.w1(10)
                                        }]}>
                                            <TextView style={[styles.fontTitle16]}>我自己的入驻</TextView>
                                        </View>
                                    </View> : null

                            }
                            <View style={[styles.line]}>
                                <View style={[{flex: 1}]}>
                                    <TextView style={[styles.fontNomal12]}>我推广的总入驻</TextView>
                                    <View style={[styles.line, styles.middle]}>
                                        <TextView style={[styles.fontTitle18]}>{mTotalMine}</TextView>
                                        <TextView style={[styles.fontNomal12, {paddingLeft: 4}]}>家</TextView>
                                    </View>

                                </View>
                                <View style={[{flex: 1}]}>
                                    <TextView style={[styles.fontNomal12]}>总年费入驻</TextView>
                                    <View style={[styles.line, styles.middle]}>
                                        <TextView style={[styles.fontTitle18]}>{mYearMine}</TextView>
                                        <TextView style={[styles.fontNomal12, {paddingLeft: 4}]}>家</TextView>
                                    </View>

                                </View>
                                {/*<View style={[{flex:1}]}>*/}
                                {/*    <TextView style={[styles.fontNomal12]}>总季费入驻</TextView>*/}
                                {/*    <View style={[styles.line,styles.middle]}>*/}
                                {/*        <TextView style={[styles.fontTitle18]}>{mQuarterMine}</TextView>*/}
                                {/*        <TextView style={[styles.fontNomal12,{paddingLeft:4}]}>家</TextView>*/}
                                {/*    </View>*/}
                                {/*</View>*/}
                            </View>
                        </View>

                }
            </View>
        )
    }

    //////////////////////请求收入和企业数begin
    loadTopData = (userId) => {
        var id = userId;
        if (!id) {
            id = api.d.user.id;
        }
        //获取推广员代理人状态  -1是无效状态，0是可申请，1是已成为代理人，2为审核中
        api.biz_user_agent_partner_mine_status(this.promoterStatusSuccess, this.promoterStatusError);
        api.biz_promoter_relation_user_city_list(id, this.promoterCityListSuccess, this.promoterCityListError);
        api.biz_promoter_relation_user_info(id, this.promoterTopDataSuccess, this.promoterTopDataError);
        api.biz_promoter_relation_user_tag_list(id, this.promoterTagListSuccess, this.promoterTagListError);
        api.biz_promoter_relation_user_merchant_count(id, this.merchantCountSuccess, this.merchantCounttError)
        this.loadMerchant();
    }

    promoterTopDataSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({promoterTopData: data});
        }
    }
    promoterTopDataError = (status, resultCode, message, data) => {

    }

    merchantCountSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({merchantCount: data})
        }
    }
    merchantCounttError = (status, resultCode, message, data) => {

    }

    promoterTagListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({promoterTagList: data})
        }
    }
    promoterTagListError = (status, resultCode, message, data) => {

    }
    promoterCityListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({promoterCityList: data})
        }
    }
    promoterCityListError = (status, resultCode, message, data) => {

    }

    //////////////////////请求收入和企业数end
    topView = () => {
        var promoterNum = "";
        if (api.d.user && api.d.user.promoterCode) {
            promoterNum = api.d.user.promoterCode;
        }
        var yearCount = 0;
        var minYearCount = 0;
        var isUpgrate = false;
        var percent = 0;
        var promoterStatus = -1;
        var promoterStart = 0;
        var agentSettleAble = false;
        if (this.state.agentData) {
            if (this.state.agentData.status != undefined && this.state.agentData.status != null) {
                promoterStatus = this.state.agentData.status;
            }

            if (this.state.agentData.yearCount != null && this.state.agentData.yearCount != undefined) {
                yearCount = this.state.agentData.yearCount;
            }

            if (this.state.agentData.minYearCount != null && this.state.agentData.minYearCount != undefined) {
                minYearCount = this.state.agentData.minYearCount;
            }

            if(minYearCount){
                percent = yearCount / minYearCount;
            }

            // if(promoterStatus != 1 && yearCount >= minYearCount){
            //     isUpgrate = true;
            // }
            //新的交钱才能升级，不是按数量了
            isUpgrate = this.state.agentData.upgradeAble;

            //代理号，显示的是掌胜之星升级
            if (promoterStatus >= 0) {

                yearCount = 0;
                minYearCount = 0;
                if (this.state.agentData.countStarPartner != null && this.state.agentData.countStarPartner != undefined) {
                    yearCount = this.state.agentData.countStarPartner;
                }

                if (this.state.agentData.minCountStarPartner != null && this.state.agentData.minCountStarPartner != undefined) {
                    minYearCount = this.state.agentData.minCountStarPartner;
                }
                if (minYearCount) {
                    percent = yearCount / minYearCount;
                }

                agentSettleAble = this.state.agentData.settleAble;
            }

            if (this.state.agentData.star != undefined && this.state.agentData.star != null) {
                promoterStart = this.state.agentData.star;
            }
        }
        var topIncomAndMerchant = this.topIncomAndMerchant();
        var codeName = "推广号";
        if (promoterStatus >= 0) {
            codeName = "代理号";
            //升级代理人后才会成为掌创之星
            if (promoterStart == 1) {
                codeName = IndustryConstant.APP_SHORT_NAME + "之星";
            }
        }
        ///四种状态，黄金，可升级钻石，钻石，掌尚之星

        //是否能邀请推广员
        var relationAble = false;
        if (this.state.agentData && this.state.agentData.relationAble != null && this.state.agentData.relationAble != undefined) {
            relationAble = this.state.agentData.relationAble;
        }




        return (
            <View>
                <View style={[{
                    borderRadius: 6,
                    backgroundColor: "#ffffff",
                    paddingRight: Display.w1(24),
                    paddingLeft: Display.w1(24),
                    paddingTop: Display.w1(16),
                    paddingBottom: Display.w1(16),
                    marginTop: Display.w1(16),
                    marginLeft: Display.w1(16),
                    marginRight: Display.w1(16)
                }]}>
                    <View style={[styles.line, styles.middle, {height: Display.w1(46)}]}>
                        <View>
                            {
                                api.d.user && api.d.user.headimg ?
                                    <Image style={{borderRadius: 4, width: Display.w1(45), height: Display.w1(45)}}
                                           source={api.toSource(api.d.user.headimg)}></Image> :
                                    <View style={{
                                        backgroundColor: "#eeeeee",
                                        borderRadius: 4,
                                        width: Display.w1(45),
                                        height: Display.w1(45)
                                    }}></View>
                            }
                        </View>
                        <View style={[{marginLeft: Display.w1(10)}]}>
                            <TextView style={[{
                                marginTop: 1,
                                fontSize: 16,
                                fontWeight: "500",
                                color: "#37424d",
                                width: Display.w1(150)
                            }]} ellipsizeMode={"tail"} numberOfLines={1}>{Username.name(api.d.user)}</TextView>
                            <View style={{flex: 1}}></View>
                            <TouchableOpacity onLongPress={press.onPress(this.copy)}>
                                <TextView style={[{
                                    marginBottom: 1,
                                    fontSize: 12,
                                    color: "#767676"
                                }]}>{codeName}:{promoterNum}</TextView>
                            </TouchableOpacity>
                            {
                                promoterStart == 1 ?
                                    <Image style={[{
                                        tintColor: "#febf3c",
                                        resizeMode: "contain",
                                        width: Display.w1(12),
                                        height: Display.w1(12)
                                    }]} source={require("../img/promoter/promoter_start.png")}></Image> : null
                            }
                        </View>

                        <View style={[styles.absolute, {top: Display.w1(6), right: -Display.w1(24)}]}>
                            <View style={[{
                                backgroundColor: "#37424d",
                                borderTopLeftRadius: 16,
                                borderBottomLeftRadius: 16,
                                paddingLeft: 10,
                                paddingRight: 6
                            }]}>
                                {
                                    promoterStatus == 1 ?
                                        null :
                                        <View style={[styles.line, styles.middle, {flex: 1}]}>
                                            {
                                                isUpgrate ?
                                                    <View style={[styles.line, styles.middle, {flex: 1}]}>
                                                        <TouchableOpacity onPress={

                                                            () => {
                                                                if (this.state.agentData.status == 0) {
                                                                    this.openView("MineAgentGuideIn", {data: this.state.agentData});
                                                                } else {
                                                                    this.openView("MineAgent", {data: this.state.agentData});
                                                                }

                                                            }
                                                        }
                                                                          style={[styles.centerView, styles.line, {height: Display.w1(20)}]}>
                                                            <Image style={[{
                                                                resizeMode: "contain",
                                                                width: Display.w1(14),
                                                                height: Display.w1(14)
                                                            }]}
                                                                   source={require("../img/promoter/promoter_invite.png")}></Image>
                                                            <TextView style={[styles.fontWhite10, {
                                                                fontWeight: "500",
                                                                paddingLeft: Display.w1(6)
                                                            }]}>升为代理人</TextView>
                                                        </TouchableOpacity>
                                                    </View> :
                                                    null
                                            }
                                        </View>
                                }
                            </View>
                        </View>
                    </View>


                    {
                        minYearCount > 0 && promoterStatus < 0 && promoterStart != 1 ?
                            <View style={{marginTop: Display.w1(40)}}>
                                <View style={[styles.line, styles.middle]}>
                                    <Image source={require("../img/promoter/icon_manager.png")} style={{
                                        resizeMode: "contain",
                                        width: Display.w1(17),
                                        height: Display.w1(17)
                                    }}></Image>
                                    <TextView style={{
                                        marginLeft: Display.w1(6),
                                        color: "#767676",
                                        fontSize: 12
                                    }}>{"推广员"}</TextView>

                                </View>
                                <View style={[styles.line, styles.middle, {marginTop: Display.w1(16), flex: 1}]}>
                                    <TextView style={[{marginRight: 4, color: "#9fa6ab", fontSize: 12}]}>0</TextView>
                                    <View style={{flex: 1}}></View>
                                    <View style={{
                                        backgroundColor: "#9fa6ab",
                                        borderRadius: Display.w1(2),
                                        width: Display.w1(240),
                                        height: Display.w1(4)
                                    }}>
                                        <View style={{
                                            borderRadius: Display.w1(2),
                                            width: Display.w1(percent * 240),
                                            height: Display.w1(4),
                                            backgroundColor: global_mainColor.mainColor
                                        }}></View>
                                    </View>
                                    <View style={{flex: 1}}></View>
                                    <TextView style={[{
                                        marginLeft: 4,
                                        color: "#9fa6ab",
                                        fontSize: 12
                                    }]}>{yearCount}/{minYearCount}</TextView>
                                </View>
                            </View> : null
                    }

                    {
                        minYearCount > 0 && promoterStatus >= 0 && promoterStart != 1 ?
                            <View style={{marginTop: Display.w1(40)}}>
                                <View style={[styles.line, styles.middle]}>
                                    <Image source={require("../img/promoter/icon_manager.png")} style={{
                                        resizeMode: "contain",
                                        width: Display.w1(17),
                                        height: Display.w1(17)
                                    }}></Image>
                                    <TextView style={{
                                        marginLeft: Display.w1(6),
                                        color: "#767676",
                                        fontSize: 12
                                    }}>{"代理人"}</TextView>

                                    <View style={[styles.centerView, {
                                        opacity: 0.8,
                                        margin: Display.w1(10),
                                        backgroundColor: global_mainColor.mainColor,
                                        paddingLeft: Display.w1(8),
                                        paddingRight: Display.w1(8),
                                        height: Display.w1(16),
                                        borderRadius: Display.w1(10)
                                    }]}>
                                        <TextView style={[styles.fontWhite10]}>{agentSettleAble ? "正式":"临时"}</TextView>
                                    </View>
                                    {/*{*/}
                                    {/*    this.state.agentData && this.state.agentData.yearCount != null && this.state.agentData.yearCount != undefined && this.state.agentData.minYearCountModel && this.state.agentData.minYearCountModel > 0 ?*/}
                                    {/*        <TextView style={{*/}
                                    {/*            marginLeft: Display.w1(16),*/}
                                    {/*            color: "#767676",*/}
                                    {/*            fontSize: 12*/}
                                    {/*        }}>{ "企业数："+ this.state.agentData.yearCount}</TextView>:null*/}

                                    {/*}*/}
                                    {/*{*/}
                                    {/*    this.state.agentData && this.state.agentData.feeSum != null && this.state.agentData.feeSum != undefined && this.state.agentData.minFeeSum && this.state.agentData.minFeeSum > 0 ?*/}
                                    {/*        <TextView style={{*/}
                                    {/*            marginLeft: Display.w1(16),*/}
                                    {/*            color: "#767676",*/}
                                    {/*            fontSize: 12*/}
                                    {/*        }}>{ "销售业绩："+ util.fen2yuan(this.state.agentData.feeSum)}</TextView>:null*/}

                                    {/*}*/}
                                </View>
                                <View style={[styles.line, styles.middle, {marginTop: Display.w1(16), flex: 1}]}>
                                    <TextView style={[{marginRight: 4, color: "#9fa6ab", fontSize: 12}]}>0</TextView>
                                    <View style={{flex: 1}}></View>
                                    <View style={{
                                        backgroundColor: "#9fa6ab",
                                        borderRadius: Display.w1(2),
                                        width: Display.w1(240),
                                        height: Display.w1(4)
                                    }}>
                                        <View style={{
                                            borderRadius: Display.w1(2),
                                            width: Display.w1(percent * 240),
                                            height: Display.w1(4),
                                            backgroundColor: global_mainColor.mainColor
                                        }}></View>
                                    </View>
                                    <View style={{flex: 1}}></View>
                                    <TextView style={[{
                                        marginLeft: 4,
                                        color: "#9fa6ab",
                                        fontSize: 12
                                    }]}>{yearCount}/{minYearCount}</TextView>
                                </View>
                            </View> : null
                    }

                </View>

                <View style={[{
                    borderRadius: 6,
                    backgroundColor: "#ffffff",
                    paddingRight: Display.w1(16),
                    paddingLeft: Display.w1(16),
                    paddingTop: Display.w1(14),
                    paddingBottom: Display.w1(26),
                    marginTop: Display.w1(16),
                    marginLeft: Display.w1(16),
                    marginRight: Display.w1(16)
                }]}>
                    {topIncomAndMerchant}
                </View>

                <View style={[{
                    borderRadius: 6,
                    backgroundColor: "#ffffff",
                    paddingRight: Display.w1(16),
                    paddingLeft: Display.w1(16),
                    paddingTop: Display.w1(6),
                    paddingBottom: Display.w1(6),
                    margin: Display.w1(16)
                }]}>
                    {
                        relationAble ?
                            <View>
                                <TouchableOpacity onPress={
                                    () => {
                                        this.openView('MinePromoterTeam', {userId: api.d.user ? api.d.user.id : null});
                                    }
                                } style={[styles.line, styles.middle, {height: Display.w1(45)}]}>
                                    <TextView style={[{color: "#525558", fontSize: 14}]}>代理团队</TextView>
                                    <View style={{
                                        marginLeft: Display.w1(15),
                                        borderRadius: 3,
                                        paddingLeft: 4,
                                        paddingRight: 4,
                                        backgroundColor: "#fe2130"
                                    }}>
                                        <TextView style={[styles.fontWhite10]}>新功能</TextView>
                                    </View>
                                    <View style={{flex: 1}}></View>
                                    {
                                        this.state.bShowPromoterTeamRead ?
                                            <View style={{
                                                width: 8,
                                                height: 8,
                                                borderRadius: 4,
                                                backgroundColor: '#FF0000',
                                                marginRight: 5
                                            }}/>
                                            : null
                                    }
                                    <Image
                                        style={{width: Display.w1(16), height: Display.w1(16), resizeMode: 'contain'}}
                                        source={require("./images/icon_forward.png")}/>
                                </TouchableOpacity>
                                <View>
                                    <Divider height={0.4} backgroundColor={"#eeeeee"}/>
                                </View>
                            </View> : null
                    }
                    <TouchableOpacity onPress={() => {
                        this.openView('MinePromoterOverdue')
                    }} style={[styles.line, styles.middle, {height: Display.w1(45)}]}>
                        <TextView style={[{color: "#525558", fontSize: 14}]}>过期企业管理</TextView>
                        <View style={{flex: 1}}></View>
                        <Image style={{width: Display.w1(16), height: Display.w1(16), resizeMode: 'contain'}}
                               source={require("./images/icon_forward.png")}/>
                    </TouchableOpacity>
                </View>

            </View>
        )
    }

    bottomView = () => {
        //筛选
        var num = 0
        if (this.state.merchantCount) {
            num = this.state.merchantCount;
        }
        var selectionView = this.selectionView();
        return (
            <View style={[{backgroundColor: "#f4f4f4"}]}>
                {
                    <View>
                        {selectionView}
                    </View>
                }
                <View>
                    <View style={[styles.centerView,]}>
                        <View style={[styles.centerView, {
                            opacity: 0.6,
                            margin: Display.w1(10),
                            backgroundColor: global_mainColor.mainColor,
                            paddingLeft: Display.w1(10),
                            paddingRight: Display.w1(10),
                            height: Display.w1(20),
                            borderRadius: Display.w1(10)
                        }]}>
                            <TextView style={[styles.fontWhite12]}>入驻 {num} 家</TextView>
                        </View>
                    </View>
                </View>
            </View>
        )
    }

    //时间和条件选择view
    selectionView = () => {
        var custom = this.state.tagSelected < 0 && this.state.citySelected < 0 && this.state.startTime == null && this.state.endTime == null;
        var statT = this.state.startTime ? util.format(this.state.startTime, 'YYYY-MM-DD') : '起始日期';
        var endT = this.state.endTime ? util.format(this.state.endTime, 'YYYY-MM-DD') : '结束日期';
        return (
            <TouchableOpacity onPress={
                () => {
                    this.setState({showConditionView: !this.state.showConditionView});
                }
            } style={[styles.line, styles.middle, {
                height: Display.w1(45),
                paddingLeft: Display.w1(15),
                paddingRight: Display.w1(15),
                backgroundColor: "#ffffff"
            }]}>
                <View style={[styles.line, styles.centerView, {
                    backgroundColor: "#37424d",
                    width: Display.w1(48),
                    height: Display.w1(20),
                    borderRadius: Display.w1(10)
                }]}>
                    <TextView
                        style={[styles.fontWhite12, {marginRight: Display.w1(4)}]}>{custom ? "总览" : "自定"}</TextView>
                    <Image style={{tintColor: "#ffffff", width: Display.w1(6), height: Display.w1(6)}}
                           source={require("../img/sortDown.png")}></Image>
                </View>
                <View style={{marginLeft: Display.w1(15)}}>
                    <TextView style={[styles.fontNomal12]}>{statT} 至 {endT}</TextView>
                </View>
                <View style={{flex: 1}}></View>
                <View style={[styles.line, styles.middle]}>
                    <Image style={{marginRight: Display.w1(6), width: Display.w1(12), height: Display.w1(12)}}
                           source={require("../img/filtrate.png")}></Image>
                    <TextView style={[styles.fontNomal14]}>筛选</TextView>
                </View>
            </TouchableOpacity>
        )
    }

    //城市数据结构view
    cityItemView = (data) => {
        if (!data) {
            return <View/>;
        }
        var selected = data.selected;
        var name = data.name;
        var textStyle = selected ? styles.fontBlue14 : styles.fontDeep14;
        return (
            <TouchableOpacity onPress={
                () => {
                    this.setState({citySelected: data.index})
                }
            } style={[styles.centerView, {
                backgroundColor: selected ? "#bbdbfb" : "#eeeeee",
                marginBottom: Display.w1(10),
                marginRight: Display.w1(8),
                borderRadius: 4,
                height: Display.w1(28),
                width: Display.w1(80)
            }]}>
                <TextView style={[textStyle]}>{name}</TextView>
            </TouchableOpacity>
        )
    }

    tagsItemView = (data) => {
        if (!data) {
            return <View/>;
        }
        var selected = data.selected;
        var name = data.name;
        var textStyle = selected ? styles.fontBlue14 : styles.fontDeep14;
        return (
            <TouchableOpacity onPress={
                () => {
                    this.setState({tagSelected: data.index})
                }
            } style={[styles.centerView, {
                backgroundColor: selected ? "#bbdbfb" : "#eeeeee",
                marginBottom: Display.w1(10),
                marginRight: Display.w1(8),
                borderRadius: 4,
                height: Display.w1(28),
                width: Display.w1(80)
            }]}>
                <TextView style={[textStyle]}>{name}</TextView>
            </TouchableOpacity>
        )
    }

    startSelectTime = (d) => {
        if (this.state.endTime && d.getTime() > this.state.endTime.getTime()) {
            this.setState({startTime: this.state.endTime, endTime: d});
        } else {
            this.setState({startTime: d});
        }
    }

    endSelectTime = (d) => {
        if (this.state.startTime && d.getTime() < this.state.startTime.getTime()) {
            this.setState({startTime: d, endTime: this.state.startTime});
        } else {
            this.setState({endTime: d});
        }
    }

    //筛选的框
    conditionView = () => {

        var height = Dimensions.get('window').height - this.selectionHeight + this.scrollY - Display.w1(45);
        if (height > Dimensions.get('window').height - this.titleHeight - Display.w1(45)) {
            height = Dimensions.get('window').height - this.titleHeight - Display.w1(90);
        }

        var arrc = this.state.promoterCityList ? this.state.promoterCityList : [];
        var arrt = this.state.promoterTagList ? this.state.promoterTagList : [];
        for (var i = 0; i < arrc.length; i++) {
            let index = i;
            arrc[i].index = index;
            if (i == this.state.citySelected) {
                arrc[i].selected = true;
            } else {
                arrc[i].selected = false;
            }
        }
        for (var i = 0; i < arrt.length; i++) {
            let index = i;
            arrt[i].index = index;
            if (i == this.state.tagSelected) {
                arrt[i].selected = true;
            } else {
                arrt[i].selected = false;
            }
        }
        var arrCities = this.ds.cloneWithRows(arrc);
        var arrTags = this.ds.cloneWithRows(arrt);

        var statT = this.state.startTime ? util.format(this.state.startTime, 'YYYY-MM-DD') : '起始日期';
        var endT = this.state.endTime ? util.format(this.state.endTime, 'YYYY-MM-DD') : '结束日期';

        var top = this.selectionHeight - this.scrollY;
        if (top < this.titleHeight + Display.w1(45)) {
            top = this.titleHeight + Display.w1(45);
        }

        return (
            <Animatable.View animation={this.makeZoomInTranslation('translateY', -60)}
                             style={[styles.absolute, {top: top, height: height}]}>
                <ScrollView style={[{height: height - Display.w1(44), backgroundColor: "#ffffff"}]}>
                    <TouchableOpacity style={{paddingLeft: Display.w1(15), paddingRight: Display.w1(15)}}>
                        <View style={[styles.line, styles.middle, {height: Display.w1(36)}]}>
                            <TextView style={[styles.fontNomal14]}>时间</TextView>
                        </View>
                        <View
                            style={[styles.line, styles.middle, styles.center, styles.padding8, {width: constant.WINDOW.width}]}>
                            <View style={[styles.center, {width: constant.WINDOW.width / 3}]}>
                                <View
                                    style={[styles.line, styles.center, styles.middle, styles.padding8, {width: constant.WINDOW.width / 3}]}>
                                    <DatePicker ref={(ref) => {
                                        this.startT = ref;
                                    }} initText={statT} touchCallback={() => {
                                        this.setState({startSelected: true})
                                    }} time={this.state.startTime}
                                                color={this.state.startSelected ? global_mainColor.mainColor : '#323232'}
                                                fontSize={16} onSelect={this.startSelectTime}/>
                                </View>
                                <Divider
                                    backgroundColor={this.state.startSelected ? global_mainColor.mainColor : '#f4f4f4'}/>
                            </View>
                            <TextView>至</TextView>
                            <View style={[styles.center, {width: constant.WINDOW.width / 3}]}>
                                <View
                                    style={[styles.line, styles.center, styles.middle, styles.padding8, {width: constant.WINDOW.width / 3}]}>
                                    <DatePicker ref={(ref) => {
                                        this.endT = ref;
                                    }} initText={endT} touchCallback={() => {
                                        this.setState({startSelected: false})
                                    }} time={this.state.endTime}
                                                color={this.state.startSelected ? '#323232' : global_mainColor.mainColor}
                                                fontSize={16} onSelect={this.endSelectTime}/>
                                </View>
                                <Divider
                                    backgroundColor={this.state.startSelected ? '#f4f4f4' : global_mainColor.mainColor}/>
                            </View>
                        </View>

                        <View style={[styles.line, styles.middle, {height: Display.w1(36)}]}>
                            <TextView style={[styles.fontNomal14]}>推广的城市</TextView>
                        </View>
                        {
                            arrc.length > 0 ?
                                <ListView dataSource={arrCities}
                                          renderRow={(data) => {
                                              return (this.cityItemView(data))
                                          }}
                                          enableEmptySections={true} removeClippedSubviews={false}
                                          contentContainerStyle={{
                                              flexDirection: 'row',
                                              flexWrap: 'wrap',
                                              alignItems: 'flex-start',
                                              width: constant.WINDOW.width
                                          }}
                                          scrollEnabled={false}
                                          initialListSize={arrc.length}
                                /> :
                                <View style={{margin: Display.w1(10)}}>
                                    <TextView style={[styles.fontNomal14]}>暂未有可选城市</TextView>
                                </View>
                        }
                        <View style={[styles.line, styles.middle, {height: Display.w1(36)}]}>
                            <TextView style={[styles.fontNomal14]}>推广的分类</TextView>
                        </View>
                        {
                            arrt.length > 0 ?
                                <ListView dataSource={arrTags}
                                          renderRow={(data) => {
                                              return (this.tagsItemView(data));
                                          }}
                                          enableEmptySections={true} removeClippedSubviews={false}
                                          contentContainerStyle={{
                                              flexDirection: 'row',
                                              flexWrap: 'wrap',
                                              alignItems: 'flex-start',
                                              width: constant.WINDOW.width
                                          }}
                                          scrollEnabled={false}
                                          initialListSize={arrt.length}
                                /> :
                                <View style={{margin: Display.w1(10)}}>
                                    <TextView style={[styles.fontNomal14]}>暂未有可选分类</TextView>
                                </View>
                        }

                    </TouchableOpacity>
                </ScrollView>
                <Divider/>
                <View style={[styles.line, {height: Display.w1(44)}]}>
                    <TouchableOpacity onPress={
                        () => {
                            this.setState({tagSelected: -1, citySelected: -1, startTime: null, endTime: null});
                            // if(this.timer){
                            //     clearTimeout(this.timer);
                            //     this.timer = setTimeout(this.loadMerchant,100);
                            // }else{
                            //     this.timer = setTimeout(this.loadMerchant,100)
                            // }

                        }
                    } style={[styles.centerView, {flex: 1, height: Display.w1(44), backgroundColor: "#ffffff"}]}>
                        <TextView style={[styles.fontDeep16]}>重置</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={
                        () => {
                            this.setState({showConditionView: false})
                            this.loadMerchant();
                        }
                    } style={[styles.centerView, {
                        flex: 1,
                        height: Display.w1(44),
                        backgroundColor: global_mainColor.mainColor
                    }]}>
                        <TextView style={[styles.fontWhite16]}>完成</TextView>
                    </TouchableOpacity>
                </View>
                <Divider/>
            </Animatable.View>
        )
    }

    //测量高度
    selectLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.selectionHeight = y + Display.w1(45) + this.titleHeight;
    }

    titleLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.titleHeight = height;
    }
    mainLyout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.wHeight = height;
    }

    renderContentView = () => {
        var title = "推广管理";
        var rightView = <TouchableOpacity style={[styles.middle, styles.line]} onPress={press.onPress(() => {
            this.openView('HtmlContent', {content: {title: '推广说明', url: IndustryConstant.link_promoterIntroduce}})
        })}>
            <Image style={{
                resizeMode: "contain",
                tintColor: global_mainColor.mainColor,
                width: Display.w1(14),
                height: Display.w1(14),
                marginRight: Display.w1(4)
            }} source={require("../img/icon/help.png")}></Image>
            <TextView style={[styles.fontNomal14, {
                color: global_mainColor.mainColor,
                marginRight: Display.w1(15)
            }]}>推广说明</TextView>
        </TouchableOpacity>
        var topView = this.topView();
        var bottomView = this.bottomView();
        var conditionView = this.conditionView();
        var selectionView = this.selectionView();

        //是否能邀请推广员
        var relationAble = true;
        if (this.state.agentData && this.state.agentData.relationAble != null && this.state.agentData.relationAble != undefined) {
            relationAble = this.state.agentData.relationAble;
        }
        var promoterNum = "";
        if (api.d.user && api.d.user.promoterCode) {
            promoterNum = api.d.user.promoterCode;
        }
        return (
            <View onLayout={this.mainLyout} style={[styles.container, {backgroundColor: "#f4f4f4"}]}>
                <View onLayout={this.titleLayout}>
                    <TitleBar dividerHeight={0} leftView={this.getBackView()} titleView={title} rightView={rightView}/>
                </View>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListHeaderComponent={
                        <View>
                            <View>
                                {topView}
                            </View>
                            <View onLayout={this.selectLayout}>
                                {bottomView}
                            </View>
                        </View>
                    }
                    ListFooterComponent={this.footView}
                    ListEmptyComponent={
                        this.state.isEmptyList ?
                            <NomalEmpty noticeString={"没有该条件的结果噢"}/> : null
                    }
                    ref={scrollView => this.scrollView = scrollView}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                >
                </FlatList>

                {
                    relationAble ?
                        <TouchableOpacity onPress={
                            () => {
                                this.openView("MineAgentInvite", {data: promoterNum});
                            }
                        } style={[styles.absolute, {right: Display.w1(16), bottom: Display.w1(150)}]}>
                            <Image style={[{resizeMode: "contain", width: Display.w1(54), height: Display.w1(54)}]}
                                   source={require("./images/invite_promoter.png")}></Image>
                        </TouchableOpacity> : null
                }


                {
                    this.state.showConditionView ?
                        <TouchableOpacity onPress={() => {
                            this.setState({showConditionView: false});
                        }} style={[styles.absolute, {width: '100%', height: '100%', backgroundColor: 'transparent'}]}>
                            {conditionView}
                        </TouchableOpacity> : null
                }
                {
                    this.state.showTopSelectView ?
                        <View style={[styles.absolute, {
                            backgroundColor: "#ffffff",
                            width: constant.WINDOW.width,
                            top: this.titleHeight
                        }]}>
                            {selectionView}
                        </View> : null
                }

                {
                    this.state.showAgentAD ?
                        <View activeOpacity={1} style={[styles.absolute, styles.centerView, {
                            borderRadius: 6,
                            padding: 3,
                            backgroundColor: "#40404070",
                            width: constant.WINDOW.width,
                            height: constant.WINDOW.height
                        }]}>
                            <View style={{
                                width: Display.w1(320), height: constant.WINDOW.height - Display.w1(200),
                            }}>

                                <View style={{
                                    borderRadius: 6,
                                    width: Display.w1(320),
                                    height: constant.WINDOW.height - Display.w1(200)
                                }}>
                                    <WebView style={[{
                                        borderRadius: 6,
                                        width: Display.w1(320),
                                        height: constant.WINDOW.height - Display.w1(200) - Display.w1(320) * 2 / 3 * 0.26
                                    }]}
                                             source={{uri: IndustryConstant.link_promoterGuide}} renderError={(e) => {
                                        if (e === 'WebKitErrorDomain') {
                                            return;
                                        }
                                    }
                                    } originWhitelist={['*']}/>
                                    <TouchableOpacity onPress={
                                        () => {
                                            this.setState({showAgentAD: false});
                                            this.showAgented = true;
                                            this.openView("MineAgent", {data: this.state.agentData})
                                        }
                                    } style={[styles.centerView, {width: Display.w1(320)}]}>
                                        <View style={[styles.centerView, {
                                            width: Display.w1(320) * 2 / 3,
                                            height: Display.w1(320) * 2 / 3 * 0.26
                                        }]}>
                                            <Image source={require("../img/merchant/agentGuideBt.png")}
                                                   style={[styles.absolute, {
                                                       width: Display.w1(320) * 2 / 3,
                                                       height: Display.w1(320) * 2 / 3 * 0.26
                                                   }]}></Image>
                                            <TextView style={{fontSize: 16, color: "#9f7509"}}>申请为代理人</TextView>
                                        </View>
                                    </TouchableOpacity>

                                </View>
                                <TouchableOpacity onPress={
                                    () => {
                                        this.showAgented = true;
                                        this.setState({showAgentAD: false});
                                    }
                                } style={[styles.absolute, styles.centerView, {
                                    width: Display.w1(30),
                                    height: Display.w1(30),
                                    right: 6,
                                    top: 6
                                }]}>
                                    <View style={[styles.centerView]}>
                                        <Image source={require("../img/icon_close.png")} style={[{
                                            resizeMode: "contain",
                                            width: Display.w1(30),
                                            height: Display.w1(30)
                                        }]}></Image>
                                    </View>
                                </TouchableOpacity>
                            </View>
                        </View> : null
                }
                {
                    this.state.shareInvitation && api.d.user ?
                        <TouchableOpacity style={[styles.absolute, styles.middle, styles.right, {
                            height: '100%',
                            width: '100%',
                            backgroundColor: "#40404070",
                            zIndex: 2
                        }]} mOpacity={1} onPress={() => {
                            this.setState({shareInvitation: false})
                        }}>
                            <ShareInvitationMerchant recommender={api.d.user.promoterCode} onPress={() => {
                                this.setState({shareInvitation: false})
                            }}/>
                            <View style={{height: Display.w1(12)}}/>
                        </TouchableOpacity> : null
                }
            </View>
        );
    };

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
        );
    };

    render() {
        return (
            <UserView view={this.renderView}/>
        );
    }

}


export default PromoterManager;
