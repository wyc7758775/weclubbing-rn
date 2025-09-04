"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import { View, DeviceEventEmitter, RefreshControl, FlatList, TouchableOpacity, Image } from 'react-native';

import Toast from "react-native-root-toast";

import NavView from '../core/NavView';

import api from "../core/api";
import styles from "../core/styles";
import press from "../core/press";

import MultiView from "../component/multiview/index";
import util from "../core/util";

import * as Display from "../core/Display";
import constant from "../core/constant";
import TextView from "../component/TextView";
import ImageCache from "../component/ImageCache";
import FlatMainTabsListItem from "../huanxinim/components/FlatMainTabsListItem";

class MerchantClerkFavoriteCompany extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            status: 'content',
            currentIndex: 0,
            selectSortIndex: 0,
            list: [],
            codeList: [],
            bIsEmpty: false,
            orderByTypeToName: 'desc', // desc - asc
            orderByTypeToTime: 'desc',
            orderByType: 'desc'
        };

        this.isRefreshing = false;

        this.tagCode = null;
        this.orderByArr = ['name', 'distance', 'time'];//distance,time,name

        this.bIsOnlyOther = false;
    }

    componentDidMount() {
        this.reloadEventl = DeviceEventEmitter.addListener('cardCollectionSuccess', this.load);
        this.load();
    }
    componentWillUnmount() {
        // 移除监听
        this.reloadEventl.remove();
    }

    load = () => {
        this.setState({ status: 'loading', bIsEmpty: false });
        
        this.bIsOnlyOther = false;
        api.getClerkFavoriteTagList(null, this.getCodeSuccess, this.getCodeError);
    };

    getCodeSuccess = (status, resultCode, message, data) => {
        console.log('收藏列表：', data)
        if (data) {
            this.setState({ codeList: data, status: "content" });
            if (data.length > 0) {
                this.tagCode = data[0].code;
                this.reLoad();
            }

            //只有一个分类 其它
            if (data.length == 1 && data[0].code == 'other') {
                this.bIsOnlyOther = true;
            }
        } else {
            this.setState({ status: "content" });
        }
    }

    getCodeError = (status, resultCode, message, data) => {
        console.log('咋鳄梨出现：', message)
        this.setState({ status: "content" });
    }

    reLoad = () => {
        this.setState({ status: 'loading', bIsEmpty: false });

        var params = {};
        params.userId = api.d.user.id;
        params.orderBy = this.orderByArr[this.state.selectSortIndex];
        params.orderByType = this.state.orderByType
        params.tagCode = this.tagCode;
        params.lng = api.d.lng;
        params.lat = api.d.lat;
        api.getClerkFavoriteList(params, this.loadSuccess, this.loadError);
    };

    loadSuccess = (status, resultCode, message, data) => {
        console.log(data)
        console.log(message)
        if (data) {
            let isEmpty = false;
            if (this.bIsOnlyOther && data.length == 0) {
                isEmpty = true;
            }
            let arr = [];
            for (let i = 0; i < data.length; i++) {
                // 过滤脏数据
                if (data[i].clerk) {
                    arr.push(data[i]);
                }
            }
            this.setState({ list: arr, bIsEmpty: isEmpty });
        }
        this.setState({ status: 'content' });
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({ status: 'content' });
        Toast.show('获取关注列表失败！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    };

    //上拉刷新
    _onRefresh = () => {
        if (this.isRefreshing) {
            return;
        }
        this.reLoad();
    }

    select = (data) => {
        if (data) {
            if (data.clerk && api.d.user && data.clerk.userId == api.d.user.id) {
                var obj = data.clerk;
                if (data.merchant && data.merchant.bgUrls && data.merchant.bgUrls.length > 0) {
                    obj.merchantBgUrls = data.merchant.bgUrls;
                }
                //util.onPressMerchantCardDetails(obj);
                util.touchRouterWechat(obj.merchantCode,'clerk',obj);
            } else if (data.clerk) {
                var obj = data.clerk;
                //util.onPressMerchantCardDetails(obj);
                util.touchRouterWechat(obj.merchantCode,'clerk',{ id: obj.id, merchantCode: obj.merchantCode, allowUnfollow: true, isMind: false });
            }
        }

    }

    btnSortMainTag = (index) => {
        this.setState({ currentIndex: index });

        var item = this.state.codeList[index];
        if (item && item.code) {
            this.tagCode = item.code;
            this.reLoad();
        }
    }

    flatMainTabsListItem = (data) => {
        return (
            <FlatMainTabsListItem data={data} btnSortMainTag={this.btnSortMainTag} />
        )
    }

    _keyExtractorMainTag = (item, index) => {
        return "main" + item.id + "index" + index;
    }

    _keyExtractorTag = (item, index) => {
        return "company" + item.id + "index" + index;
    }

    btnSortType = (index) => {
        this.state.selectSortIndex = index;
        let orderByType = 'desc'
        if (index === 0) {
            orderByType = this.state.orderByTypeToName === 'desc' ? 'asc' : 'desc'
            this.setState({
                orderByTypeToName: orderByType
            }, () => {
                console.log(orderByType)
            })
        } else {
            orderByType = this.state.orderByTypeToTime === 'desc' ? 'asc' : 'desc'
            this.setState({
                orderByTypeToTime: orderByType
            })
        }
        this.setState({
            orderByType: orderByType
        }, () => {
            this.reLoad();
        })
    }

    topView = () => {
        return (
            <View style={[styles.middle, styles.line, styles.centerView, { height: Display.w1(40), backgroundColor: 'white', justifyContent: 'space-around' }]}>
                <TouchableOpacity style={{
                    marginLeft: Display.w1(15),
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                }} onPress={press.onPress(this.btnSortType, 0)}>
                    <TextView style={{ fontSize: this.state.selectSortIndex == 0 ? 16 : 14, color: this.state.selectSortIndex == 0 ? '#37424D' : '#a0a0a0' }}>名称排序</TextView>
                    {
                        this.state.selectSortIndex == 2 ? this.noAcitveIconView() : this.state.orderByTypeToName === 'desc' ? this.upIconView() : this.bottomIconView()
                    }
                </TouchableOpacity>
                <TouchableOpacity style={{
                    marginLeft: Display.w1(25), flexDirection: 'row',
                    alignContent: 'center',
                    alignItems: 'center',
                    justifyContent: 'center',
                }} onPress={press.onPress(this.btnSortType, 2)}>
                    <TextView style={{ fontSize: this.state.selectSortIndex == 2 ? 16 : 14, color: this.state.selectSortIndex == 2 ? '#37424D' : '#a0a0a0' }}>收藏时间</TextView>
                    {
                        this.state.selectSortIndex == 0 ? this.noAcitveIconView() : this.state.orderByTypeToTime === 'desc' ? this.upIconView() : this.bottomIconView()
                    }

                </TouchableOpacity>
            </View>
        );
    }
    // 未激活
    noAcitveIconView = () => {
        return (
            <View>
                <Image style={{
                    width: Display.w1(12),
                    height: Display.w1(12),
                }} source={require('../img/ground/orderdefaul.png')}></Image>
            </View>
        )
    }

    // 第一次点击，上升
    upIconView = () => {
        return (
            <View>
                <Image style={{
                    width: Display.w1(12),
                    height: Display.w1(12),
                }} source={require('../img/ground/orderUp.png')}></Image>
            </View>
        )
    }

    // 下降
    bottomIconView = () => {
        return (
            <View>
                <Image style={{
                    width: Display.w1(12),
                    height: Display.w1(12)
                }} source={require('../img/ground/orderBottom.png')}></Image>
            </View>
        )
    }

    flatCompanyListItem = (data) => {
        if (data && data.item) {
            var item = data.item;
            var headimg = null;
            if (item.clerk && item.clerk.headimg) {
                headimg = item.clerk.headimg;
            }
            var phone = "";
            if (item.clerk && item.clerk.phone) {
                phone = item.clerk.phone;
            }
            var name = "";
            if (item.clerk && item.clerk.name) {
                name = item.clerk.name;
            }

            var merchantName = "";
            if (item.clerk && item.clerk.merchantName) {
                merchantName = item.clerk.merchantName;
                if (item.clerk.merchantShortName) {
                    merchantName = item.clerk.merchantShortName;
                }
            }
            var tagName = "";
            if (item.merchant && item.merchant.tagName) {
                tagName = item.merchant.tagName;
            }
            const roleName = item.clerk.role === 0 ? '共享合伙人' : '事业合伙人'
            const merchantCount = item.clerk.memberCount || 0
            
            return (
                <TouchableOpacity onPress={() => this.select(data.item)} style={[styles.line, styles.middle, {
                    borderRadius: Display.w1(6),
                    width: Display.w1(265),
                    marginBottom: Display.w1(12),
                    marginRight: Display.w1(10), 
                    marginLeft: Display.w1(10),
                    shadowColor: "rgba(0, 0, 0, 0.16)",
                    shadowOffset: {
                        width: 0,
                        height: 1
                    },
                    shadowRadius: 2,
                    shadowOpacity: 1,
                    elevation: 5,
                    paddingVertical: Display.w1(8),
                    paddingHorizontal: Display.w1(5),
                    backgroundColor: '#fff'
                }]}>
                    <Image style={[{width: Display.w1(50), height: Display.w1(50), borderRadius: Display.w1(4)}]} source={api.toSource(headimg)}></Image>

                    <View style={[{ marginLeft: Display.w1(10) }]}>
                        <View style={[styles.line, styles.middle, styles.between]}>
                            <TextView style={{ fontSize: 16, color: '#323232', width: Display.w1(90) }} ellipsizeMode={"tail"} numberOfLines={1}>{name}</TextView>
                            <TextView style={{ fontSize: 12, color: '#323232' }}>{phone}</TextView>
                        </View>

                        <TextView style={{ width: Display.w1(80), fontSize: 12, color: '#a0a0a0' }} ellipsizeMode={"tail"} numberOfLines={1}>{tagName}</TextView>
                        <TextView style={{ width: Display.w1(180), fontSize: 12, color: '#a0a0a0' }} ellipsizeMode={"tail"} numberOfLines={2}>{merchantName}</TextView>

                        <View style={[styles.line, styles.around, {marginTop: Display.w1(4)}]}>
                            <View style={{borderRadius: 6, backgroundColor: '#f6f6f6', paddingHorizontal: 4, paddingVertical: 2}}>
                                <TextView style={{ fontSize: 12, color: '#a0a0a0' }} ellipsizeMode={"tail"} numberOfLines={2}>{roleName}</TextView>
                            </View>
                            <View style={{borderRadius: 6, backgroundColor: '#f6f6f6', paddingHorizontal: 4, paddingVertical: 2}}>
                                <TextView style={{ fontSize: 12, color: '#a0a0a0' }} ellipsizeMode={"tail"} numberOfLines={2}>团队人数：{merchantCount}</TextView>
                            </View>
                        </View>
                    </View>
                </TouchableOpacity>
            )
        }

        return null;
    }
    topViewHeader = () => {
        return (
            <View style={{ backgroundColor: '#efefef', height: Display.w1(12), width: Display.w1(75) }}></View>
        )
    }
    renderContentView = () => {
        var list = [];
        if (this.state.codeList) {
            for (var i = 0; i < this.state.codeList.length; i++) {
                var item = this.state.codeList[i];
                if (this.state.currentIndex == i) {
                    item.selcted = true;
                } else {
                    item.selcted = false;
                }
                list.push(item);
            }
        }

        return (
            <View style={[styles.container, { backgroundColor: '#efefef' }]}>
                { this.topView()}
                {
                    this.state.bIsEmpty ?
                        <View style={[styles.middle, styles.center, { height: constant.WINDOW.width, width: constant.WINDOW.width }]}>
                            <Image source={require("../img/empty/clerkEmpty.png")} style={{ width: Display.w1(110), height: Display.w1(110) }}></Image>
                            <View style={[{ margin: Display.w1(16) }]}>
                                <TextView style={[styles.fontNomal14]}>您的名片收藏空空如也</TextView>
                            </View>
                        </View>
                        :
                        <View style={[styles.line, { flex: 1 }]}>
                            <View style={{ backgroundColor: 'rgba(1, 1, 1, 0)' }}>
                                <FlatList
                                    ListHeaderComponent={this.topViewHeader}
                                    renderItem={this.flatMainTabsListItem}
                                    data={list}
                                    keyExtractor={this._keyExtractorMainTag}
                                    scrollEventThrottle={50}
                                    showsVerticalScrollIndicator={false} />
                            </View>
                            <View>
                                <FlatList
                                    ListHeaderComponent={this.topViewHeader}
                                    // ListFooterComponent ={this.footView}
                                    renderItem={this.flatCompanyListItem}
                                    data={this.state.list}
                                    keyExtractor={this._keyExtractorTag}
                                    scrollEventThrottle={50}
                                    showsVerticalScrollIndicator={false}
                                    removeClippedSubviews={true}
                                    refreshControl={
                                        <RefreshControl
                                            refreshing={this.isRefreshing}
                                            onRefresh={this._onRefresh.bind(this)}
                                        />
                                    }
                                />
                            </View>
                        </View>
                }
            </View>
        );
    };

    render() {
        return (
            <MultiView status={this.state.status} emptyImgSource={require("../img/empty/fensiEmpty.png")} renderContentView={this.renderContentView} />
        );
    }
}

export default MerchantClerkFavoriteCompany;
