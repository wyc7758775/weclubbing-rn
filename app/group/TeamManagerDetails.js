/**
 *
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import {
    TextInput,
    AppRegistry,
    Text,
    View,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    RefreshControl, DeviceEventEmitter, FlatList, ListView, Platform
} from "react-native";
import NavView from "../core/NavView";
import styles from "../core/styles";
import TextView from "../component/TextView";
import Display from "../core/Display";
import TitleBar from "../component/TitleBar";
import ImageCache from "../component/ImageCache";
import ArrowDown from "../component/ArrowDown";
import api from "../core/api";
import MultiView from "../component/multiview";
import util from "../core/util";
import constant from "../core/constant";
import ShareInvitationStaff from "../ShareInvitationStaff";
import Toast from "react-native-root-toast";
import ArrowRight from "../component/ArrowRight";
import LinearGradient from "react-native-linear-gradient";
import TeamTimeSelect from "./TeamTimeSelect";
import TeamSalesmanDetails from "./TeamSalesmanDetails";
import TeamManagerDtInvite from "./TeamManagerDtInvite";
import ImageRatate from "../card/ImageRatate";
import press from "../core/press";
import { captureRef } from "react-native-view-shot";
import ShareMerchantClerk from "../ShareMerchantClerk";
import NomalEmpty from "../empty/NomalEmpty";
class TeamManagerDetails extends NavView {


    constructor(props) {
        super(props);


        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data) {
            this.data = this.props.navigation.state.params.data;
        }
        this.state = {
            timeIndex: 0,
            data: null,
            status: 'content',
            orderBy: 'day',
            startTime: null,
            endTime: null,
            isRefreshing: false,
            merchantInfo: null,
            list: [],
            shareCustomerShow: false,
            shareShow: false,
        }
        this.orderBy = 'day';
        this.startTime = null;
        this.endTime = null;

        this.wHeight = constant.WINDOW.height;

        this.pageIndex = 0;
        this.pageLimit = 10;
    }

    static defaultProps = {
        height: 1,
        backgroundColor: '#FFFFFF',
        margin: 0,
    };

    props: {
        backgroundColor: any,
        height: PropTypes.number,
        margin: PropTypes.number,
    };

    loadInfo = () => {
        if (this.data && this.data.clerk && this.data.clerk.merchantCode) {
            api.merchantInfo(this.data.clerk.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        }

    }
    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({ merchantInfo: data });
        }
    }
    merchantInfoError = (status, resultCode, message, data) => {
        this.setState({ status: 'content' })
    }

    getInfoSucces = (status, resultCode, message, data) => {
        if (data) {
            this.setState({ data: data });
        }
        this.setState({ status: 'content', isRefreshing: false });
    }
    getInfoError = (status, resultCode, message, data) => {
        this.setState({ status: 'content', isRefreshing: false });
    }

    load = () => {
        var params = {};
        if (this.data && this.data.clerk) {
            params.userCode = this.data.clerk.userCode;
            params.clerkUserId = this.data.clerk.userId;
            params.merchantCode = this.data.clerk.merchantCode;
            params.orderBy = this.orderBy;
            params.startTime = this.startTime;
            params.endTime = this.endTime;
            this.setState({ status: 'loading' });
            api.team_count_get_info(params, this.getInfoSucces, this.getInfoError);
            this.loadProduct();
        }
    }

    productSuccess = (status, resultCode, message, data) => {
        var list = this.state.list;
        if (data) {
            if (this.pageIndex <= 0) {
                list = data;
            } else if (data.length) {
                list = list.concat(data);
            }
        }
        this.more = data.length != this.pageLimit;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({ isRefreshing: false, isLoadMore: false, list: list, status: 'content' });
    }
    productError = (status, resultCode, message, data) => {

    }
    loadProduct = () => {

        if (this.data && this.data.clerk) {
            var params = {};
            this.pageIndex = 0;
            params.userCode = this.data.clerk.userCode;
            params.clerkUserId = this.data.clerk.userId;
            params.merchantCode = this.data.clerk.merchantCode;
            params.role = this.data.clerk.role;
            params.skip = this.pageIndex;
            params.limit = this.pageLimit;
            api.team_count_get_event_info(params, this.productSuccess, this.productError);
        }
    }

    loadMore = () => {
        if (this.more) {
            return;
        }
        if (this.state.isLoadMore) {
            return;
        }
        if (this.data && this.data.clerk) {
            var params = {};
            this.pageIndex = this.pageIndex + 1;
            params.userCode = this.data.clerk.userCode;
            params.clerkUserId = this.data.clerk.userId;
            params.merchantCode = this.data.clerk.merchantCode;
            params.role = this.data.clerk.role;
            params.skip = this.pageIndex * this.pageLimit;
            params.limit = this.pageLimit;
            api.team_count_get_event_info(params, this.productSuccess, this.productError);
        }

    };

    changeTime = (startTime, endTime) => {

        this.startTime = null;
        this.endTime = null;
        var st = null;
        var et = null;
        if (startTime && endTime) {
            st = util.format(startTime);
            et = util.format(endTime);
            this.startTime = util.format(startTime) + " 00:00:00";
            this.endTime = util.format(endTime) + " 23:59:59";
        }
        this.setState({ startTime: st, endTime: et, isRefreshing: true, orderBy: 'time' });
        this.load();
    }

    componentDidMount() {
        //userCode,userId,merchantCode,rol
        this.load();
        this.loadInfo();
    }

    componentWillUnmount() {

    }

    revoke = () => {
        util.AlertDialog("撤销事业合伙人", "此操作无法撤回，是否撤销事业合伙人", this.updateClerkRole)
    }
    //删除名片begin
    delSuccess = (status, resultCode, message, data) => {
        this.setState({ status: "content", showEdit: false });
        Toast.show("删除成功", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        DeviceEventEmitter.emit("updateClerkRole");
        this.exitView();
    }
    delError = (status, resultCode, message, data) => {
        this.setState({ status: "content", showEdit: false });
        Toast.show("删除失败", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }
    comfirmDel = () => {
        if (this.data && this.data.clerk) {
            this.setState({ status: "loading" });
            api.clerk_apply_merchant_del(this.data.clerk.id, this.data.clerk.merchantCode, this.delSuccess, this.delError);
        }
    }
    deleteClerk = () => {
        util.AlertDialog("删除共享合伙人", "此操作无法撤回，是否要删除该共享合伙人", this.comfirmDel);

    }
    updateClerkRole = () => {
        if (this.data && this.data.clerk) {
            var role = this.data.clerk.role == 0 ? 1 : 0;

            var params = {};
            params.merchantCode = this.data.clerk.merchantCode;
            params.hisUserId = this.data.clerk.userId;
            params.clerkId = this.data.clerk.id;
            params.role = role;
            api.updateClerkRole(params, this.updateClerkRoleSuccess, this.updateClerkRoleError);
            this.setState({ status: 'loading' });
        }
    }

    updateClerkRoleSuccess = (status, resultCode, message, data) => {
        this.data.role = this.data.role == 0 ? 1 : 0;
        var str = this.data.role == 1 ? "晋升" : "撤销";
        Toast.show(str + '成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        DeviceEventEmitter.emit("updateClerkRole");
        this.changeView("TeamSalesmanDetails", { data: this.data });
        this.setState({ status: 'content' });
    }

    updateClerkRoleError = (status, resultCode, message, data) => {
        var str = this.data.role == 0 ? "晋升" : "撤销";
        var errorMsg = '';
        if (resultCode == 'updateClerkRole.parent_error.error') {
            errorMsg = message;
        }
        Toast.show(str + '失败，' + errorMsg, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        this.setState({ status: 'content' });
    }

    _onRefresh = (e) => {
        if (this.state.isRefreshing) {
            return;
        }
        this.load();
    }

    /**
     * 滑动的时候
     * @private
     */
    _onScroll = (event) => {
        if (this.dtInvite) {
            this.dtInvite.showHide(false);
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if (this.isLoadMore || this.more) {
            return;
        }
        if (y + height >= contentHeight - 20) {
            this.loadMore();
        }
    }

    onScroollEnd = () => {
        if (this.dtInvite) {
            this.dtInvite.showHide(true);
        }
    }

    manager = () => {
        let data = this.state.data;
        let source = "";
        let name = "名称";
        if (data && data.clerk && data.clerk.name) {
            name = data.clerk.name;
        }
        if (data && data.clerk && data.clerk.headimg) {
            source = api.toSource(data.clerk.headimg);
        }
        let salesNum = 0;
        if (data && data.employees) {
            salesNum = data.employees;
        }
        var isMine = true;
        if (data && data.clerk && data.clerk.userId && api.d.user && api.d.user.id && data.clerk.userId != api.d.user.id) {
            isMine = false;
        }
        return (
            <View style={{ width: Display.w1(345), backgroundColor: '#ffffff', borderRadius: 8, margin: Display.w1(15) }}>
                <View style={{ height: Display.w1(80), flexDirection: 'row', marginLeft: 20 }}>

                    <View style={{ width: Display.w1(45), height: Display.w1(45), borderRadius: 3, marginTop: 15 }}>
                        <ImageCache source={source} borderRadius={3} width={Display.w1(45)} height={Display.w1(45)} />
                    </View>
                    <View style={{ flex: 1, flexDirection: "column", marginLeft: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 18 }}>
                            <View style={[styles.middle, { width: Display.w1(90), flexDirection: 'row', flex: 1 }]}>
                                <Text style={[styles.fontTitle16]}>{name}</Text>
                                <Image source={require("../img/merchant/manager.png")} style={{ tintColor: "#767676", width: Display.w1(12), height: Display.w1(12), marginLeft: 10 }} />
                            </View>
                        </View>
                        <Text style={{ fontSize: 10, color: "#767676", flex: 1, marginTop: 5 }}>事业合伙人</Text>
                        <View style={[styles.absolute, { right: 0, top: Display.w1(16) }]}>
                            <View style={[styles.line]}>
                                <LinearGradient colors={["#37424d", "#37424d"]} start={{ x: 0, y: 0 }} end={{ x: 0.6, y: 0 }}
                                    style={{
                                        borderTopLeftRadius: Display.w1(11),
                                        borderTopRightRadius: 0,
                                        borderBottomLeftRadius: Display.w1(11),
                                        borderBottomRightRadius: 0,
                                        height: Display.w1(22)
                                    }}
                                >
                                    <TouchableOpacity onPress={
                                        () => {
                                            if (data && data.clerk && data.clerk.merchantCode) {
                                                if (isMine) {
                                                    this.openView("GuideRealEstate", { code: data.clerk.merchantCode });
                                                    //util.touchRouterWechat(data.clerk.merchantCode,'home',  { code: data.clerk.merchantCode });

                                                } else {
                                                    this.openView("TeamSalesman", { data: data ? data.clerk : null });
                                                }
                                            }
                                        }
                                    } style={[styles.centerView, { flexDirection: 'row', alignItems: 'center', height: Display.w1(22), borderTopLeftRadius: Display.w1(11), borderBottomLeftRadius: Display.w1(11) }]}>
                                        <Text style={[styles.fontWhite12, { marginRight: 10, marginLeft: 15 }]}>{isMine ? "进入企业" : "旗下共享合伙人"}</Text>
                                        <View style={{ marginRight: 10 }}>
                                            <ArrowRight width={4} height={8} stroke={"#ffffff"} />
                                        </View>
                                    </TouchableOpacity>
                                </LinearGradient>
                            </View>    
                        </View>
                    </View>
                </View>
                <Image source={require("../img/merchant/head.png")} style={[styles.absolute, { top: Display.w1(3), left: Display.w1(8), width: Display.w1(22), height: Display.w1(23) }]} />
                {
                    this.data && this.data.clerk && api.d.user && this.data.clerk.userId == api.d.user.id ?
                        <View style={{ marginBottom: Display.w1(15) }}>
                            <View style={{ width: Display.w1(315), height: 1, backgroundColor: "#f4f4f4", marginLeft: 15 }} />
                            <View style={[styles.line, styles.middle, { marginTop: 12 }]}>
                                <TouchableOpacity onPress={() => { this.openView("TeamSalesman", { data: this.state.data ? this.state.data.clerk : null }) }}
                                    style={[styles.centerView, { flex: 1, height: Display.w1(55), borderRadius: 6, backgroundColor: "#ffffff" }]}>
                                    <View style={[styles.line, styles.middle]}>
                                        <Image source={require("../img/merchant/group/icon_manager.png")} style={{ width: Display.w1(18), height: Display.w1(18) }} />
                                        <View style={{ marginLeft: Display.w1(8) }}>
                                            <Text style={{ fontSize: 14, color: "#37424d", fontWeight: "500" }}>旗下共享合伙人</Text>
                                            <Text style={[styles.fontNomal12, { marginTop: 5 }]}>旗下共享合伙人：{salesNum}人</Text>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                                <View style={{ width: 1, height: Display.w1(20), backgroundColor: "#f4f4f4" }}></View>
                                <TouchableOpacity onPress={() => {
                                    //客户排行，还得传参数
                                    this.openView("TeamUserAgentBank", { data: data });
                                }} style={[styles.centerView, { flex: 1, height: Display.w1(55), borderRadius: 6, backgroundColor: "#ffffff" }]}>
                                    <View style={[styles.line, styles.middle]}>
                                        <Image source={require("../img/merchant/group/icon_client.png")} style={{ width: Display.w1(18), height: Display.w1(18) }} />
                                        <View style={{ marginLeft: Display.w1(8) }}>
                                            <Text style={{ fontSize: 14, color: "#37424d", fontWeight: "500" }}>客户排行</Text>
                                            <Text style={[styles.fontNomal12, { marginTop: 5 }]}>客户排行统计</Text>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            </View>
                        </View> : null
                }
            </View>
        );
    }

    income = () => {

        let data = this.state.data;
        let index = this.state.timeIndex;
        let totalSales = 0;
        let totalEarnings = 0;
        let mineAmountSum = 0;
        let mineBonusSum = 0;
        let mineOrderCount = 0;
        let orderCount = 0;
        let bonusSum = 0;
        let amountSum = 0;
        if (data) {
            totalSales = data.totalSales;
            totalEarnings = data.totalEarnings ? util.fen2yuan(data.totalEarnings) : 0;
            mineAmountSum = data.mineAmountSum ? util.fen2yuan(data.mineAmountSum) : 0;
            mineBonusSum = data.mineBonusSum ? util.fen2yuan(data.mineBonusSum) : 0;
            mineOrderCount = data.mineOrderCount;

            amountSum = data.amountSum ? util.fen2yuan(data.amountSum) : 0;
            bonusSum = data.bonusSum ? util.fen2yuan(data.bonusSum) : 0;
            orderCount = data.orderCount;
        }

        return (
            <View>
                <View style={[styles.line, styles.middle, { marginLeft: Display.w1(16), width: Display.w1(343), height: Display.w1(80), borderRadius: 8, backgroundColor: global_mainColor.mainColor }]}>
                    <View style={[styles.centerView, { flex: 1 }]}>
                        <TextView style={[styles.fontWhiteTitle20]}>{totalSales}</TextView>
                        <TextView style={[styles.fontWhite14]}>累计销售(单)</TextView>
                    </View>
                    <View style={{ width: 1, height: Display.w1(20), backgroundColor: "#ffffff" }}></View>
                    <View style={[styles.centerView, { flex: 1 }]}>
                        <TextView style={[styles.fontWhiteTitle20]}>{totalEarnings}</TextView>
                        <TextView style={[styles.fontWhite14]}>累计收益(元)</TextView>
                    </View>
                </View>
                <View style={{ marginTop: Display.w1(16), width: Display.w1(345), height: Display.w1(220), backgroundColor: "#ffffff", marginLeft: 15, borderRadius: 8 }}>
                    <View style={{ flex: 1 }}>
                        <View style={{ paddingTop: Display.w1(15), paddingLeft: Display.w1(15), paddingRight: Display.w1(15), flexDirection: 'row' }}>

                            <View style={[styles.line, { flex: 1 }]}>
                                <TouchableOpacity onPress={() => {
                                    this.orderBy = "day";
                                    this.setState({ orderBy: "day" });
                                    this.load();
                                }} style={[styles.centerView, { flexDirection: 'column' }]}>
                                    <Text style={[styles.fontDeep12]}>今天</Text>
                                    <View style={{ marginTop: 4, width: Display.w1(16), height: Display.w1(4), borderRadius: 5, backgroundColor: this.state.orderBy == "day" ? global_mainColor.mainColor : "#ffffff" }} />
                                </TouchableOpacity>

                                <TouchableOpacity onPress={() => {
                                    this.orderBy = "yesterday";
                                    this.setState({ orderBy: "yesterday" });
                                    this.load();
                                }} style={[styles.centerView, { flexDirection: 'column', marginLeft: 30, marginRight: 31 }]}>
                                    <Text style={[styles.fontDeep12]}>昨日</Text>
                                    <View style={{ marginTop: 4, width: Display.w1(16), height: Display.w1(4), borderRadius: 5, backgroundColor: this.state.orderBy == "yesterday" ? global_mainColor.mainColor : "#ffffff" }} />
                                </TouchableOpacity>

                                <TouchableOpacity onPress={() => {
                                    this.orderBy = "month";
                                    this.setState({ orderBy: "month" });
                                    this.load();
                                }} style={[styles.centerView, { flexDirection: 'column' }]}>
                                    <Text style={[styles.fontDeep12]}>本月</Text>
                                    <View style={{ marginTop: 4, width: Display.w1(16), height: Display.w1(4), borderRadius: 5, backgroundColor: this.state.orderBy == "month" ? global_mainColor.mainColor : "#ffffff" }} />
                                </TouchableOpacity>
                            </View>
                            <TouchableOpacity style={[styles.centerView]}>
                                <TeamTimeSelect fontSize={12} tiemBack={this.changeTime} startTime={this.state.startTime} endTime={this.state.endTime} />
                                <View style={{ marginTop: 4, width: Display.w1(16), height: Display.w1(4), borderRadius: 5, backgroundColor: this.state.orderBy == "time" ? global_mainColor.mainColor : "#ffffff" }} />

                            </TouchableOpacity>

                        </View>
                        <View style={{ flexDirection: 'row', marginTop: 24 }}>
                            <View style={{ paddingLeft: 15, flexDirection: 'column' }}>
                                <Text style={[styles.fontNomal12]}>总营业额</Text>
                                <View style={[styles.line, { marginTop: 5 }]}>
                                    <Text style={[styles.fontDeep16]}>{mineAmountSum}</Text>
                                    <View style={{ marginLeft: 3 }}>
                                        <View style={{ flex: 1 }}></View>
                                        <Text style={[styles.fontDeep12, { marginBottom: 2 }]}>元</Text>
                                    </View>
                                </View>

                            </View>
                            <View style={{ marginLeft: 36, marginRight: 56 }}>
                                <Text style={[styles.fontNomal12]}>总销售订单</Text>
                                <View style={[styles.line, { marginTop: 5 }]}>
                                    <Text style={[styles.fontDeep16]}>{mineOrderCount}</Text>
                                    <View style={{ marginLeft: 3 }}>
                                        <View style={{ flex: 1 }}></View>
                                        <Text style={[styles.fontDeep12, { marginBottom: 2 }]}>单</Text>
                                    </View>
                                </View>

                            </View>
                            <View>
                                <Text style={[styles.fontNomal12]}>总返佣收益</Text>
                                <View style={[styles.line, { marginTop: 5 }]}>
                                    <Text style={[styles.fontDeep16]}>{mineBonusSum}</Text>
                                    <View style={{ marginLeft: 3 }}>
                                        <View style={{ flex: 1 }}></View>
                                        <Text style={[styles.fontDeep12, { marginBottom: 2 }]}>元</Text>
                                    </View>
                                </View>
                            </View>
                        </View>
                        <View style={[styles.line, { marginTop: 15, marginLeft: 15 }]}>
                            <View style={[styles.centerView, { borderRadius: Display.w1(10), backgroundColor: "#37424d", paddingLeft: Display.w1(4), paddingRight: Display.w1(4), paddingBottom: Display.w1(2), paddingTop: Display.w1(2) }]}>
                                <TextView style={{ fontSize: 12, color: "#ffffff" }}>TA的共享合伙人</TextView>
                            </View>
                        </View>
                        <View style={{ flexDirection: 'row', marginTop: 10 }}>
                            <View style={{ paddingLeft: 15, flexDirection: 'column' }}>
                                <Text style={[styles.fontNomal12]}>总营业额</Text>
                                <View style={[styles.line, { marginTop: 5 }]}>
                                    <Text style={[styles.fontDeep16]}>{amountSum}</Text>
                                    <View style={{ marginLeft: 3 }}>
                                        <View style={{ flex: 1 }}></View>
                                        <Text style={[styles.fontDeep12, { marginBottom: 2 }]}>元</Text>
                                    </View>
                                </View>
                            </View>
                            <View style={{ marginLeft: 36, marginRight: 56 }}>
                                <Text style={[styles.fontNomal12]}>总销售订单</Text>
                                <View style={[styles.line, { marginTop: 5 }]}>
                                    <Text style={[styles.fontDeep16]}>{orderCount}</Text>
                                    <View style={{ marginLeft: 3 }}>
                                        <View style={{ flex: 1 }}></View>
                                        <Text style={[styles.fontDeep12, { marginBottom: 2 }]}>单</Text>
                                    </View>
                                </View>
                            </View>
                            <View>
                                <Text style={[styles.fontNomal12]}>总返佣收益</Text>
                                <View style={[styles.line, { marginTop: 5 }]}>
                                    <Text style={[styles.fontDeep16]}>{bonusSum}</Text>
                                    <View style={{ marginLeft: 3 }}>
                                        <View style={{ flex: 1 }}></View>
                                        <Text style={[styles.fontDeep12, { marginBottom: 2 }]}>元</Text>
                                    </View>
                                </View>
                            </View>
                        </View>
                    </View>
                </View>
            </View>

        );
    }

    score = () => {
        let data = this.state.data;
        let percent = 0;
        let percent1 = 0;
        if (data && data.percentage) {
            percent1 = parseInt(data.percentage);
            percent = percent1 / 100;
        }
        let distance = Display.w1(315) * percent - Display.w1(22) / 2;
        return (
            <View>
                <TextView style={[styles.fontTitle18, { marginLeft: Display.w1(15), marginTop: Display.w1(30) }]}>销售成绩</TextView>
                <View style={{ width: Display.w1(345), backgroundColor: "#ffffff", margin: Display.w1(15), padding: Display.w1(16), paddingBottom: Display.w1(8), borderRadius: 8 }}>
                    <View style={[styles.middle, { marginTop: Display.w1(6), flexDirection: 'row', width: Display.w1(315), height: Display.w1(22) }]}>
                        <View style={{ flex: percent, backgroundColor: global_mainColor.mainColor, height: Display.w1(8), borderRadius: 5 }} />
                        <View style={{ flex: (1 - percent), backgroundColor: "#bcdeff", height: Display.w1(8), borderRadius: 5 }} />
                        <Image source={require("../img/merchant/load.png")} style={[styles.absolute, { left: distance + Display.w1(10) }, { width: Display.w1(22), height: Display.w1(22) }]} />
                    </View>
                    <Text style={{ fontSize: 12, color: "#9fa6ab", marginTop: Display.w1(16), marginBottom: Display.w1(4) }}>带来收入超过了{percent1}%的事业合伙人！</Text>
                </View>
            </View>

        );
    }

    //分享邀请客户截图布局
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
                this.setState({ shareCustomerShow: true });
            }
        ).catch(
            (error) => {
                this.setState({ shareCustomerShow: true });
            }
        );
    }

    shotClerkCard = () => {
        if (!this.data || !this.data.clerk) {
            return null;
        }
        let data = this.data.clerk;
        let mName = "我的名字";
        if (data.name) {
            mName = data.name;
        }
        let role = "职位";
        if (data.role) {
            role = data.role;
        }

        let phone = "电话";
        if (data.phone) {
            phone = data.phone;
        }

        let company = "";
        if (data.merchantName) {
            company = data.merchantName;
        }
        if (mName && company) {
            this.clerkTitleString = company + " " + mName
        }

        let merchantBg = "";
        if (data.merchantBgUrls && data.merchantBgUrls.length > 0) {
            merchantBg = api.toSource(util.resizeImg(data.merchantBgUrls[0], 300, 300));
        } else {
            if (this.state.merchantInfo && this.state.merchantInfo.bgUrls && this.state.merchantInfo.bgUrls.length > 0) {
                merchantBg = api.toSource(util.resizeImg(this.state.merchantInfo.bgUrls[0], 300, 300));
            }
        }
        let img = null;
        if (data.headimg) {
            img = api.toSource(data.headimg);
        }
        return (
            <View style={[styles.centerView, { width: Display.w1(375), height: Display.w1(306), backgroundColor: "#ffffff" }]} ref={(ref) => { this.clerkView = ref; }}>
                <View style={{
                    paddingBottom: Display.w1(15),
                    width: Display.w1(345),
                    borderWidth: 1,
                    borderRadius: 8,
                    borderColor: "#eeeeee",
                    backgroundColor: '#fff',
                    shadowColor: "rgba(0, 0, 0, 0.16)",
                    shadowOffset: {
                        width: 0,
                        height: 1
                    },
                    shadowRadius: 2,
                    shadowOpacity: 1,
                    elevation: 5,
                }}>
                    {
                        this.data && this.data.merchantCode && this.data.merchantCode != "temporary" ?
                            <TouchableOpacity onPress={this.openMerchant} style={{ overflow: 'hidden' }}>
                                <Image style={{ borderTopLeftRadius: 6, borderTopRightRadius: 6, width: Display.w1(345), height: Display.w1(200) }} source={merchantBg}></Image>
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
                        <View style={{ marginLeft: Display.w1(15), width: Display.w1(190) }}>
                            <View style={[styles.line, styles.bottom]}>
                                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{ fontSize: 16, color: '#323232', width: Display.w1(120) }}>{mName}</TextView>
                                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{ fontSize: 12, color: '#a0a0a0', marginLeft: Display.w1(12), width: Display.w1(120) }}>{role}</TextView>
                            </View>
                            <TextView ellipsizeMode={"tail"} numberOfLines={2} style={{ marginTop: Display.w1(10), width: Display.w1(170) }}>{company}</TextView>
                        </View>
                        <View style={{ width: 1, height: Display.w1(50), backgroundColor: '#eee' }} />
                        <TouchableOpacity style={{ marginLeft: Display.w1(20) }}>
                            <Image source={require("../img/clerk/phone.png")} style={{ width: Display.w1(18), height: Display.w1(18) }}></Image>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        )
    }


    renderContainView = () => {
        var manager = this.manager();
        var income = this.income();
        var score = this.score();

        var rightView = null;
        if (this.data && this.data.clerk && api.d.user && this.data.clerk.userId != api.d.user.id) {
            rightView = <TouchableOpacity onPress={this.revoke} style={{ padding: Display.w1(15) }}>
                <TextView style={[styles.fontDeep14]}>撤销合伙人</TextView>
            </TouchableOpacity>
        } else if (this.data && this.data.clerk && api.d.user) {
            rightView = <TouchableOpacity onPress={this.deleteClerk} style={{ padding: Display.w1(15) }}>
                <TextView style={[styles.fontDeep14]}>删除合伙人</TextView>
            </TouchableOpacity>
        }
        var list = this.ds.cloneWithRows(this.state.list);
        return (
            <View style={[styles.container, { backgroundColor: "#f4f4f4" }]}>
                <TitleBar titleView={"事业合伙人详情"} rightView={rightView} leftView={this.getBackView()}></TitleBar>
                <ScrollView
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    onMomentumScrollEnd={this.onScroollEnd}
                    onScrollEndDrag={this.onScroollEnd}
                >
                    <View>
                        {manager}
                        {income}
                        {score}
                    </View>
                    <TextView style={[styles.fontTitle18, { margin: Display.w1(15) }]}>TA的销售详情</TextView>
                    <View style={{ borderRadius: 8, marginLeft: Display.w1(15), marginRight: Display.w1(15), padding: Display.w1(10), backgroundColor: "#ffffff" }}>
                        {
                            this.state.list.length == 0 ?
                                <NomalEmpty noticeString={'TA未有销售记录'} /> :
                                <ListView dataSource={list}
                                    renderRow={(item) => {
                                        if (!item) {
                                            return <View />;
                                        }
                                        var data = item.orderEvent;
                                        var name = data.title;
                                        var content = data.description;
                                        var source = "";
                                        var fileUrls = data.fileJson ? JSON.parse(data.fileJson) : null;
                                        if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
                                            source = api.toSource(fileUrls.illustration[0]);
                                        }
                                        var sold = item.orderCount;
                                        var bonusMin = 0;
                                        var bonusMax = 0;
                                        var bonus = 0;
                                        if (item.typeCode == 'inreward' && item.inRewardEventProduct) {
                                            for (var i = 0; i < item.inRewardEventProduct.length; i++) {
                                                var dd = item.inRewardEventProduct[i];
                                                if (i == 0) {
                                                    bonusMin = dd.bonus;
                                                    bonusMax = dd.bonus;
                                                } else {
                                                    if (bonusMin > dd.bonus) {
                                                        bonusMin = dd.bonus;
                                                    }
                                                    if (bonusMax < dd.bonus) {
                                                        bonusMax = dd.bonus;
                                                    }
                                                }
                                            }
                                            bonusMin = util.fen2yuan(bonusMin);
                                            bonusMax = util.fen2yuan(bonusMax);
                                            if (bonusMin != bonusMax) {
                                                bonus = bonusMin + "-" + bonusMax;
                                            } else {
                                                bonus = bonusMin;
                                            }
                                        }


                                        return (
                                            <View style={{
                                                borderWidth: 1, borderColor: "#eeeeee", backgroundColor: "#ffffff", borderRadius: 3, marginTop: Display.w1(5), marginBottom: Display.w1(10), width: Display.w1(100), height: Display.w1(180), marginRight: Display.w1(10),
                                                padding: Display.w1(8), paddingTop: Display.w1(5)
                                            }}>
                                                <ImageCache source={source} borderRadius={3} width={Display.w1(84)} height={Display.w1(84)}></ImageCache>
                                                <View style={[styles.line, styles.middle, { marginTop: Display.w1(10) }]}>
                                                    <TextView style={[styles.fontDeepMid14]} ellipsizeMode={"tail"} numberOfLines={1}>{name}</TextView>
                                                </View>
                                                {
                                                    bonus != 0 ?
                                                        <View style={{ marginTop: Display.w1(6) }}>
                                                            <TextView style={[styles.fontRed10]} numberOfLines={1}>佣金 ¥{bonus}</TextView>
                                                        </View> : null
                                                }

                                                <View style={[styles.line, styles.middle, { marginTop: Display.w1(6) }]}>
                                                    <View style={{ flex: 1 }}>
                                                        <TextView style={[styles.fontRed10]}>订单总量 {sold}</TextView>
                                                    </View>
                                                </View>
                                            </View>
                                        );
                                    }}
                                    enableEmptySections={true} removeClippedSubviews={false}
                                    contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', width: constant.WINDOW.width }}
                                    scrollEnabled={false}
                                />
                        }
                    </View>
                </ScrollView>
            </View>
        )


    }

    _onLayout = (e) => {
        let { x, y, width, height } = e.nativeEvent.layout;
        this.wHeight = height;
    }

    render() {
        var imageUrl = null;
        var titleString = "诚邀您的加入";
        if (this.data && this.data.clerk && this.data.clerk.merchantBgUrls && this.data.clerk.merchantBgUrls.length > 0) {
            imageUrl = util.resizeImg(this.data.clerk.merchantBgUrls[0], 500, 400);
        } else {
            if (this.state.merchantInfo && this.state.merchantInfo.bgUrls && this.state.merchantInfo.bgUrls.length > 0) {
                imageUrl = util.resizeImg(this.state.merchantInfo.bgUrls[0], 500, 400);
            }
        }
        //切图vie
        let shotClerkCard = this.shotClerkCard();
        return (
            <View onLayout={this._onLayout} style={[styles.container, { backgroundColor: "#f4f4f4" }]}>
                {
                    this.data && this.data.clerk && api.d.user && this.data.clerk.userId == api.d.user.id ?
                        <View style={[styles.absolute, { top: -Display.w1(500) }]}>
                            {shotClerkCard}
                        </View> : null
                }

                <MultiView status={this.state.status} renderContentView={this.renderContainView} />
                {
                    this.data && this.data.clerk && api.d.user && this.data.clerk.userId == api.d.user.id ?
                        <View style={[styles.absolute, { flexWrap: "wrap", right: 0, bottom: Display.w1(100) }]}>
                            <TeamManagerDtInvite ref={(ref) => { this.dtInvite = ref; }} inviteCustomer={() => {
                                this.shareClerkView();
                            }} inviteSaver={() => {
                                this.setState({ shareShow: true });
                            }}></TeamManagerDtInvite>
                        </View> : null
                }

                {
                    this.state.shareShow && this.data && this.data.clerk ?
                        <TouchableOpacity style={[styles.absolute, { height: this.wHeight, width: constant.WINDOW.width, backgroundColor: "#40404070" }]} mOpacity={1} onPress={() => { this.setState({ shareShow: false }) }}>
                            <View style={[styles.absolute, { width: constant.WINDOW.width, bottom: 0 }]}>
                                <ShareInvitationStaff
                                    odeString={this.data.clerk ? this.data.clerk.merchantCode : null}
                                    titleString={titleString}
                                    onPress={() => { this.setState({ shareShow: false }) }}
                                    imgUrl={imageUrl}
                                    role={1}
                                    type="merchant_clerk"
                                    id={this.data.clerk ? this.data.clerk.merchantCode : null}
                                    userId={this.data.clerk ? this.data.clerk.userId : ""} />
                            </View>
                        </TouchableOpacity> : null
                }

                {
                    this.state.shareCustomerShow && this.data && this.data.clerk ?
                        <TouchableOpacity style={[styles.absolute, { height: this.wHeight, width: constant.WINDOW.width, backgroundColor: "#40404070" }]} mOpacity={1} onPress={() => { this.setState({ shareCustomerShow: false }) }}>
                            <View style={[styles.absolute, { width: constant.WINDOW.width, bottom: 0 }]}>
                                <ShareMerchantClerk userCode={this.data.clerk.userCode} data={this.data.clerk} isMine={true} headImg={this.data.clerk.headimg} codeString={this.data.clerk.merchantCode} content={this.clerkTitleString} titleString={this.clerkTitleString} onPress={() => { this.setState({ shareCustomerShow: false }) }} imgUrl={this.clerkImgUrl} type="merchant_clerk" id={this.data.clerk.id} userId={this.data.clerk.userId} />
                            </View>
                        </TouchableOpacity> : null
                }
            </View>
        );
    }
}
export default TeamManagerDetails;

