"use strict";

import React, { Component } from 'react';
import {
    View,
    TouchableOpacity,
    Image,
    Dimensions,
    Linking,
    Alert,
    KeyboardAvoidingView, RefreshControl
} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import Display from "../core/Display";
import NavView from "../core/NavView";
import constant from "../core/constant";
import press from "../core/press";
import util from '../core/util';
import MerchantTypePermission from '../core/util/MerchantTypePermission';
import api from "../core/api";

import TextView from "../component/TextView";
import ScrollView from "../component/scrollview";
import TextInput from "../component/textinput";
import Divider from "../component/Divider";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import AlertPopups from "../component/AlertPopups";
import ArrowRight from '../component/ArrowRight';

//import AnalyticsUtil from "../AnalyticsUtil";
import JoinDetailList from "./JoinDetailList";
import SearchList from "./SearchList";
import MarqueeVertical from "./MarqueeVertical";
import FeedbackAddItem from "./FeedbackAddItem";
import ServiceItem from "./ServiceItem";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

import { getDataByRole, getDataByRoleNoLimit } from './ServiceCore/api'

/**
 * action 客服中心
 * author lhf
 * date 2019-12-5
 */
class ServiceCore extends NavView {

    constructor(props) {
        super(props);
        this.type = 0;
        if (this.props.navigation.state.params && this.props.navigation.state.params.type) {
            this.type = this.props.navigation.state.params.type;
        }
        this.state = {
            status: 'content',
            type: this.type,
            typeList: [],
            search: '',
            isRefreshing: false,
            noticelist: [],
            questionList: [],
            isuser: this.type == 0 ? false : true,
            title: this.type == 0 ? "普通用户" : "入驻企业",
            voticestatus: false,
            voticevalues: "",
            initListData: {
                role: this.type,
                userId: api.d.user.id
            },
            firstTypeList: [],
            secondList: [],
            pCode: null,
            switchRoleIng: false
        }
    }

    componentDidMount() {
        this.loadNotice();
        this.loadFirstTypeList();
    }

    componentWillUnmount() {
    }

    // 获取公告
    loadNotice = () => {
        this.setState({ status: 'loading' });
        api.get_announcement(this.loadSuccess, this.loadError);
    }
    loadSuccess = (status, resultCode, message, data) => {
        this.setState({ status: 'content' });
        if (data && data.length > 0) {
            this.setState({ noticelist: data });
        }
    }
    loadError = (status, resultCode, message, data) => {
        this.setState({ status: 'content' });
    }
    // 获取一级问题类型
    loadFirstTypeList = () => {
        this.setState({ status: 'loading' })
        const params = {
            index: 1,
            limit: 20,
            filter: null,
            role: this.state.type,
            classify: 'firstType',
            dataType: null,
            pCode: null,
        }
        console.log('获取帮助中心参数：', params)
        getDataByRole(params, this.loadFirstTypeSuccess, this.loadTypeError)
    }

    loadFirstTypeSuccess = (status, resultCode, message, data) => {
        console.log('帮助中心结果:', data)
        this.setState({ status: 'content' })
        let tempList = Array.from(data.list)
        tempList[0].isYesShow = true
        this.setState({
            firstTypeList: tempList,
            pCode: tempList[0].code,
            switchRoleIng: false
        }, () => {
            this.loadSecondTypeList()
        })
    }
    // 获取二级问题类型
    loadSecondTypeList = () => {
        this.setState({ status: 'loading' })
        const { pCode } = this.state
        const params = {
            index: 1,
            limit: 3,
            filter: null,
            role: this.state.type,
            classify: 'secondType',
            dataType: null,
            pCode: pCode,
        }
        console.log('二级获取帮助中心参数：', params)
        getDataByRole(params, this.loadDataSuccess, this.loadTypeError)
    }
    loadDataSuccess = (status, resultCode, message, data) => {
        console.log('二级数据：', data)
        let tempList = Array.from(data.list)
        this.setState({
            secondList: tempList,
            status: 'content'
        })
    }

    loadTypeError = (status, resultCode, message, data) => {
        this.setState({ status: 'content' })
    }
    // 下拉刷新
    _onRefresh() {
        if (this.state.isRefreshing) {
            return
        }
        this.setState({ isRefreshing: true })
        this.loadNotice()
        this.loadFirstTypeList();
        api.profile(() => {
            this.setState({ isRefreshing: false })
        }, () => { this.setState({ isRefreshing: false }) })
    }

    // 搜索
    search = (content) => {
        //Toast.show(content, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        if (content) {
            this.openView("SearchList", { content: content, role: this.state.type })
            this.setState({ search: "" });
        }
    }
    // 选择问题类型
    changeFirstType = (data) => {
        const { firstTypeList } = this.state
        if (data) {
            let tempArray = Array.from(firstTypeList)
            tempArray.forEach((item, index) => {
                item.isYesShow = false
                if (data.id === item.id) {
                    item.isYesShow = true
                }
            })
            this.setState({ firstTypeList: tempArray, pCode: data.code, secondList: [] }, () => {
                this.loadSecondTypeList()
            })
        }
    }
    selectItem = (data) => {
        const { pCode } = this.state
        if (data) {
            this.openView("JoinDetailList",
                {
                    item: data.id,
                    role: this.state.type,
                    title: data.typeName,
                    code: data.code
                })
        }
    }
    //400-003-2229
    //拨打电话
    callPhone = (phone) => {
        if (phone) {
            Linking.canOpenURL("tel:" + phone).then(supported => {
                if (supported) {
                    return Linking.openURL("tel:" + phone)
                }
            }).catch((err) => {
            })
        }
    }
    ckMoreItem = () => {
        this.openView("JoinList", { firstTypeId: this.state.firstTypeId, role: this.state.type })

    }
    ckuser = () => {
        let title = ""
        if (this.state.type == 0) {
            title = "入驻企业"
        } else {
            title = "普通用户"
        }
        this.setState({ type: this.state.type == 0 ? 1 : 0, isuser: !this.state.isuser, title: title, switchRoleIng: true, secondList: [] }, this.loadFirstTypeList);
    }

    //发票 安全
    ckshoping = (num) => {
        if (num > 0) {
            Toast.show("正在开发中", { duration: Toast.durations.SHORT, position: Toast.positions.CENTER });
        } else {
            if (this.state.type == 0) {

                this.openView('CustomerOrderManagerIssueTab', { tabName: "CustomerOrderManagerIssueTab" });
                //操作埋点
                //AnalyticsUtil.eventCount('user_menu_my_task');
                //this.openView("OrderHandle");
                //Toast.show("在 首页-订单 可直接查询", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            } else {
                if (api.d.user && !MerchantTypePermission.isMerchantCheckIn()) {
                    util.merchantCheckInPage();
                } else {
                    this.openView("MerchantOrderManager", { jumpTabName: "MerchantOrderManagerIssueTab" });
                }
            }

        }

    }
    renderContentView = () => {
        let nlist = [];
        if (this.state.noticelist.length > 0) {
            for (let i = 0; i < this.state.noticelist.length; i++) {
                let data = this.state.noticelist[i];
                let item = {};
                item.label = data.id;
                item.value = data.content;
                nlist.push(item);
            }

        }

        return (
            <View style={styles.container}>
                <ScrollView style={[{ backgroundColor: '#f4f4f4', marginBottom: Display.w1(61) }]} showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }>

                    {
                        nlist.length > 0 ?
                            <View style={[styles.line, styles.centerView, {
                                width: screenW - Display.w1(30),
                                height: Display.w1(68),
                                borderRadius: Display.w1(6),
                                backgroundColor: '#ffffff',
                                right: Display.w1(15),
                                left: Display.w1(15),
                                marginTop: Display.w1(10),
                            }]}>
                                <TouchableOpacity style={[styles.line, styles.middle, styles.flex, {
                                    marginLeft: Display.w1(15),
                                    marginRight: Display.w1(15)
                                }]}>
                                    <View style={[styles.line, styles.middle]}>
                                        <Image style={[{
                                            width: Display.w1(30),
                                            height: Display.w1(14),
                                            marginRight: Display.w1(5)
                                        }]} source={require('../img/aftersale/notice.png')} />
                                        <MarqueeVertical
                                            width={screenW - Display.w1(120)}
                                            textList={nlist}
                                            height={Display.w1(45)}
                                            direction={'up'}
                                            numberOfLines={1}
                                            bgContainerStyle={{ backgroundColor: '#ffffff' }}
                                            onTextClick={(item) => {
                                                Alert.alert('公告', item.value, [
                                                    {
                                                        text: '取消',
                                                        onPress: () => { }
                                                    },
                                                ], {
                                                    cancelable: true,
                                                    onDismiss: () => { }
                                                })
                                            }}
                                        />

                                    </View>
                                </TouchableOpacity>
                            </View> : null
                    }
                    <View style={[styles.centerView, {
                        marginTop: Display.w1(10),
                        width: screenW,
                        height: Display.w1(120)
                    }]}>
                        <View style={[styles.line, styles.container, styles.absolute, {
                            height: Display.w1(120),
                            borderRadius: Display.w1(6),
                            backgroundColor: '#ffffff',
                            right: Display.w1(15), left: Display.w1(15),
                        }]}>
                            <TextView style={[styles.fontTitle16, styles.padding12]}>自助服务</TextView>
                            <View style={[styles.line, {
                                marginLeft: Display.w1(15),
                                marginRight: Display.w1(15),
                                flexWrap: 'wrap'
                            }]}>
                                <View style={[styles.centerView, { width: Display.w1(60) }]}>
                                    <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(() => { this.ckshoping(0) })}>
                                        <Image style={{ width: Display.w1(30), height: Display.w1(30) }}
                                            source={require("../img/aftersale/return.png")} />
                                        <TextView
                                            style={{ fontSize: Display.w1(12), marginTop: Display.w1(8), color: '#323232' }}>退款售后</TextView>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1 }} />
                                <View style={[styles.centerView, { width: Display.w1(60) }]}>

                                    <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(() => { this.ckshoping(1) })}>
                                        <Image style={{ width: Display.w1(30), height: Display.w1(30) }}
                                            source={require("../img/aftersale/invoice.png")} />
                                        <TextView
                                            style={{ fontSize: Display.w1(12), marginTop: Display.w1(8), color: '#323232' }}>发票服务</TextView>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flex: 1 }} />
                                <View style={[styles.centerView, { width: Display.w1(60) }]}>

                                    <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(() => { this.ckshoping(2) })}>
                                        <Image style={{ width: Display.w1(30), height: Display.w1(30) }}
                                            source={require("../img/aftersale/security.png")} />
                                        <TextView
                                            style={{ fontSize: Display.w1(12), marginTop: Display.w1(8), color: '#323232' }}>账户安全</TextView>
                                    </TouchableOpacity>
                                </View>

                                <View style={{ flex: 1 }} />
                                <View style={[styles.centerView, { width: Display.w1(60) }]}>
                                    <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(() => {
                                        this.openView("FeedbackAdd", { type: this.state.type })
                                    })}>
                                        <Image style={{ width: Display.w1(30), height: Display.w1(30) }}
                                            source={require("../img/aftersale/feedback.png")} />
                                        <TextView
                                            style={{ fontSize: Display.w1(12), marginTop: Display.w1(8), color: '#323232' }}>意见反馈</TextView>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </View>
                    <View style={[styles.container, {
                                marginTop: Display.w1(10),
                                marginBottom: Display.w1(20),
                                width: screenW - Display.w1(30),
                                marginLeft: Display.w1(15),
                                backgroundColor: '#f4f4f4'
                            }]}>
                                <View style={[styles.container, {
                                    borderRadius: Display.w1(6),
                                    backgroundColor: '#ffffff',
                                    paddingLeft: Display.w1(15),
                                    paddingRight: Display.w1(15),
                                }]}>
                                    <KeyboardAvoidingView style={[{ backgroundColor: 'white', justifyContent: 'center' }]} behavior="padding">
                                        <View style={styles.line}>
                                            <TextView style={[styles.fontTitle16, { marginTop: Display.w1(10) }]}>帮助中心</TextView>
                                            <View style={[styles.line, styles.middle, {
                                                flex: 1,
                                                marginTop: Display.w1(8),
                                                marginLeft: Display.w1(30),
                                                borderRadius: Display.w1(30),
                                                height: Display.w1(28),
                                                backgroundColor: "#eeeeee"
                                            }]}>
                                                <Image source={require('../img/search.png')} style={[{
                                                    marginLeft: Display.w1(15),
                                                    width: Display.w1(16),
                                                    height: Display.w1(16),
                                                    tintColor: '#808080'
                                                }]} />
                                                <View style={{ width: Display.w1(6) }}></View>

                                                <TextInput
                                                    onChangeText={(content) => {
                                                        if (content == "" && this.state.search != "") {
                                                            this.setState({ search: content }, () => {
                                                                this.search();
                                                            });
                                                        } else {
                                                            this.setState({ search: content });
                                                        }
                                                    }}
                                                    placeholder="请输入搜索问题"
                                                    placeholderTextColor={"#808080"}
                                                    value={this.state.search}
                                                    returnKeyType='search'
                                                    onSubmitEditing={(event) => {
                                                        this.search(this.state.search);
                                                    }}
                                                    style={{
                                                        height: Display.w1(40),
                                                        fontSize: Display.w1(14),
                                                        padding: Display.w1(10),
                                                        flex: 1,
                                                        color: '#808080',
                                                    }} />
                                            </View>
                                        </View>
                                    </KeyboardAvoidingView>
                                    <View style={[styles.line, styles.middle, styles.top10, styles.bottom10, { flexDirection: "row", display: 'flex', justifyContent: 'flex-start', alignItems: 'flex-start', flexWrap: 'wrap' }]}>
                                        {
                                            this.state.firstTypeList.map((item, index) => {
                                                return <FeedbackAddItem onPress={this.changeFirstType} data={item} key={"item" + index} />
                                            })
                                        }
                                    </View>
                                    <View style={[styles.marginTop20]}>
                                        {
                                            this.state.secondList.map((item, index) => {
                                                return <ServiceItem onPress={this.selectItem} data={item} key={"qitem" + index} />
                                            })
                                        }
                                        <View style={{ backgroundColor: "#eeeeee", height: Display.w1(1), margin: Display.w1(5) }} />
                                    </View>
                                    { this.navMoreQuestView() }
                                </View>
                            </View>

                </ScrollView>

                <Divider style={[styles.absolute, styles.bottom, { marginBottom: Display.w1(61) }]} />
                <View style={[styles.absolute, styles.line, styles.center, {
                    backgroundColor: '#ffffff',
                    width: constant.WINDOW.width,
                    bottom: 0,
                    height: Display.w1(60)
                }]}>
                    <View style={[styles.line, styles.centerView, styles.flex, { width: constant.WINDOW / 2 }]}>
                        <View style={[styles.centerView, { width: Display.w1(60), height: Display.w1(60) }]}>
                            <TouchableOpacity style={[styles.centerView]} onPress={() => press.onPress(this.callPhone("4000032229"))}>
                                <Image style={{ width: Display.w1(23), height: Display.w1(23), marginBottom: Display.w1(2) }}
                                    source={require("../img/aftersale/telservice.png")} />
                                <TextView style={styles.fontBlue10}>电话客服</TextView>
                            </TouchableOpacity>
                        </View>
                    </View>
                    <View style={[styles.line, styles.centerView, styles.flex, { width: constant.WINDOW / 2 }]}>
                        <View style={[styles.centerView, { width: Display.w1(60), height: Display.w1(60) }]}>
                            <TouchableOpacity style={[styles.centerView]} onPress={() => { util.getCustomerMessage(); }}>
                                <Image style={{ width: Display.w1(23), height: Display.w1(23), marginBottom: Display.w1(2) }}
                                    source={require("../img/aftersale/ingservice.png")} />
                                <TextView style={styles.fontBlue10}>在线客服</TextView>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        )
    }
    navMoreQuestView = () => {
        return (
            <View style={[styles.centerView, { marginTop: Display.w1(15), marginBottom: Display.w1(15) }]}>
                <TouchableOpacity style={[styles.centerView, styles.line]} onPress={press.onPress(() => { this.ckMoreItem() })}>
                    <TextView style={[{marginRight: 4}, styles.fontBlueMin16]}>更多同类问题</TextView>
                    <ArrowRight stroke={rgb(47, 149, 251)} />
                </TouchableOpacity>
            </View>
        )
    }
    render() {
        let rightView = <View>
            <TouchableOpacity onPress={press.onPress(() => { this.ckuser() })}
                style={[styles.middle, styles.line, { paddingLeft: Display.w1(5), width: Display.w1(80) }]}>
                <TextView style={styles.fontBlue14}>切换身份</TextView>
            </TouchableOpacity>
        </View>
        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={this.state.title} rightView={rightView} />
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        );
    };
}

export default ServiceCore
