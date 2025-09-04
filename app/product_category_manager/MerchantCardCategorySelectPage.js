'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';
import {
    View, DeviceEventEmitter, TouchableOpacity,
    RefreshControl,
    Image,
    ImageBackground,
    ScrollView,
    Dimensions,
    Platform,
} from 'react-native';

import Toast from "react-native-root-toast";

import { createMaterialTopTabNavigator } from "react-navigation";

import api from "../core/api";
import Display from "../core/Display";
import NavView from '../core/NavView';
import press from '../core/press';

import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import ArrowRight from "../component/ArrowRight";
import MultiView from "../component/multiview";
import NomalEmpty from "../empty/NomalEmpty";

import styles from "../core/styles";
import constant from "../core/constant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//商家主页分类选择页面
class MerchantCardCategorySelectPage extends NavView {
    constructor(props) {
        super(props);

        //商家code 必传
        this.merchantCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantCode) {
            this.merchantCode = this.props.navigation.state.params.merchantCode;
        }

        this.onPressItemFunc = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.onPressItemFunc) {
            this.onPressItemFunc = this.props.navigation.state.params.onPressItemFunc;
        }

        this.onPressAllFunc = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.onPressAllFunc) {
            this.onPressAllFunc = this.props.navigation.state.params.onPressAllFunc;
        }

        //已选分类列表
        var categorySelectsList = [];
        try {
            if (this.props.navigation.state.params && this.props.navigation.state.params.categorySelectsList) {
                categorySelectsList = JSON.parse(JSON.stringify(this.props.navigation.state.params.categorySelectsList));
            }
        } catch (e) {

        }


        //是否多选
        this.bSelects = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.bSelects) {
            this.bSelects = this.props.navigation.state.params.bSelects;
        }

        //是否显示全部分类
        this.bShowAllCategory = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.bShowAllCategory) {
            this.bShowAllCategory = this.props.navigation.state.params.bShowAllCategory;
        }
        //是否显示未分类
        this.bShowNoneCategory = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.bShowNoneCategory) {
            this.bShowNoneCategory = this.props.navigation.state.params.bShowNoneCategory;
        }

        //是否多选
        this.bSelects = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.bSelects) {
            this.bSelects = this.props.navigation.state.params.bSelects;
        }

        //分类参数
        this.eventTypeParams = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.eventTypeParams) {
            this.eventTypeParams = this.props.navigation.state.params.eventTypeParams;
        }
        //分类参数
        this.productTypeParams = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.productTypeParams) {
            this.productTypeParams = this.props.navigation.state.params.productTypeParams;
        }

        this.state = {
            typeList: [],
            status: 'content',
            allCount: '',
            otherCount: '',
            selectCategoryList: categorySelectsList,//选择list
        };
        this.isRefreshing = false;
    }

    componentDidMount() {
        this.loadEventTypeList();
    }

    componentWillUnmount() {
    }

    //分类列表
    loadEventTypeList = () => {
        console.log('或许是参数：', this.eventTypeParams)
        if (this.merchantCode) {
            if (this.isRefreshing) {
                return;
            }
            if (this.eventTypeParams) {
                this.isRefreshing = true;
                this.setState({ status: 'loading' });
                if (this.eventTypeParams.awaitStatuses) {
                    let params = {
                        agentCode: this.eventTypeParams.agentCode,
                        statuses: this.eventTypeParams.awaitStatuses,
                        productStatuses: JSON.stringify([1, 2, 4]),
                        self: 0
                    }
                    api.eventType_agentTagListget(params, this.getAgentTagListSuccess, this.getAgentTagListError)
                    return
                }
                api.eventType_eventTypeListget(this.eventTypeParams, this.loadTypeListSuccess, this.loadTypeListError);
            } else if (this.productTypeParams) {
                this.isRefreshing = true;
                this.setState({ status: 'loading' });
                api.eventType_productTypeListget(this.productTypeParams, this.loadTypeListSuccess, this.loadTypeListError);
            }
        }
    }

    loadTypeListSuccess = (status, resultCode, message, data) => {
        console.log('更多商品类别列表：', data)
        if (data) {
            let selectCategoryList = [];
            for (let i = 0; i < this.state.selectCategoryList.length; i++) {
                for (var j = 0; j < data.typeList.length; j++) {
                    if (this.state.selectCategoryList[i].code == data.typeList[j].code) {
                        selectCategoryList.push(data.typeList[j]);
                        continue;
                    }
                }
            }
            // selectCategoryList.unshift({
            //     code: null, name: '全部'
            // }, {
            //     code: 0, name: '其他'
            // })
            let tempTypeList = [
                ...[{ code: null, name: '全部', count: this.sum(data) }],
                ...data.typeList,
                ...[{ code: 0, name: '其他', count: 0 }]
            ]
            this.setState({ typeList: data.typeList, selectCategoryList: selectCategoryList, allCount: data.allCount, otherCount: data.otherCount });
        }
        this.isRefreshing = false;
        this.setState({ status: 'content' });
    }
    sum = (data) => {
        let sumValue = 0
        for (let i = 0; i < data.typeList.length; i++) {
            sumValue += data.typeList[i].count
        }
        return sumValue
    }


    loadTypeListError = (status, resultCode, message, data) => {
        this.isRefreshing = false
        this.setState({ status: 'content' })
        Toast.show("获取分类列表失败" + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
    }
    // 待发布和待审核的列表
    getAgentTagListSuccess = (status, resultCode, message, data) => {
        console.log('代发布的商品类别列表：', data)
        if (data) {
            let selectCategoryList = [];
            for (var i = 0; i < this.state.selectCategoryList.length; i++) {
                for (var j = 0; j < data.length; j++) {
                    if (this.state.selectCategoryList[i].code == data[j].code) {
                        selectCategoryList.push(data[j]);
                        continue;
                    }
                }
            }

            this.setState({ typeList: data, selectCategoryList: selectCategoryList, allCount: data.allCount, otherCount: data.otherCount });
        }
        this.isRefreshing = false;
        this.setState({ status: 'content' });
    }
    getAgentTagListError = (status, resultCode, message, data) => {
        console.log(message)
    }

    btnEdit = () => {
        if (this.state.bIsEdit) {
            for (var i = 0; i < this.state.selectEditList.length; i++) {
                this.state.selectEditList[i] = false;
            }
        }
        this.setState({ bIsEdit: !this.state.bIsEdit });
    }

    btnSelectAll = () => {
        var selectCategoryList = [];
        if (this.state.selectCategoryList.length == this.state.typeList.length) {
            //反选
        } else {
            //全选
            for (var i = 0; i < this.state.typeList.length; i++) {
                selectCategoryList.push(this.state.typeList[i]);
            }
        }

        this.setState({ selectCategoryList: selectCategoryList });
    }

    btnJoin = () => {
        try {
            if (this.onPressAllFunc) {
                var selectList = [{ code: 0, name: '未分类' }];
                if (this.state.selectCategoryList.length > 0) {
                    selectList = JSON.parse(JSON.stringify(this.state.selectCategoryList));
                }
                this.onPressAllFunc(selectList);
            }
            this.exitView();
        } catch (e) {

        }

    }

    onPressSelectItem = (data) => {
        if (!data || !data.code) {
            return;
        }

        var selectCategoryList = [];
        var have = false;
        for (var i = 0; i < this.state.selectCategoryList.length; i++) {
            if (this.state.selectCategoryList[i].code == data.code) {
                have = true;
                continue;
            } else {
                selectCategoryList.push(this.state.selectCategoryList[i]);
            }
        }
        if (!have) {
            selectCategoryList.push(data);
        }
        this.setState({ selectCategoryList: selectCategoryList });
    }

    onPressItem = (data) => {
        if (this.onPressItemFunc && data) {
            this.onPressItemFunc(data.code, data);
        }
        this.exitView();
    }

    getItem = (data) => {
        if (!data) {
            return null;
        }

        return (
            <View style={[styles.editLine, { width: '100%', height: Display.w1(44), borderRadius: 8, backgroundColor: "#ffffff", paddingHorizontal: Display.w1(16) }]}>
                <TextView style={{ fontSize: 16, color: '#37424d' }}>{data.name}</TextView>
                <View style={styles.flex} />
                {
                    data.count > 0 ?
                        <TextView style={{ fontSize: 14, color: '#a0a0a0' }}>{'（' + data.count + '）'}</TextView> : null
                }

                <View style={[{ marginLeft: Display.w1(10) }]}>
                    <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#808080'} strokeWidth={2} />
                </View>
            </View>
        );
    }

    getAllSelectTypeListView = () => {
        var arr = [];

        for (var i = 0; i < this.state.typeList.length; i++) {
            let item = this.state.typeList[i];
            var select = false;
            for (var j = 0; j < this.state.selectCategoryList.length; j++) {
                if (this.state.selectCategoryList[j].code == item.code) {
                    select = true;
                    break;
                }
            }
            arr.push(
                <TouchableOpacity key={'index' + i} style={[styles.editLine, { width: screenW, paddingRight: Display.w1(16), marginTop: arr.length > 0 ? Display.w1(12) : Display.w1(20) }]}
                    onPress={press.onPress(this.onPressSelectItem, item)}>
                    <View style={[styles.centerView, { marginLeft: Display.w1(16), marginRight: Display.w1(8) }]} onPress={press.onPress(this.btnSlectedEdit)}>
                        {
                            select ?
                                <Image source={require('../img/icon/Checkbox.png')} style={{ resizeMode: 'contain', width: Display.w1(20), height: Display.w1(20) }}></Image>
                                :
                                <View style={{ width: Display.w1(20), height: Display.w1(20), borderRadius: 4, borderWidth: 1, borderColor: "#a0a0a0" }} />
                        }
                    </View>
                    <View style={styles.flex}>
                        {
                            this.getItem(item)
                        }
                    </View>
                </TouchableOpacity>
            );
        }
        return (
            <View>
                {arr}
            </View>
        );
    }

    getTypeListView = () => {
        if (this.bSelects) {
            return (this.getAllSelectTypeListView());
        }

        var arr = [];
        if (this.bShowAllCategory) {
            let item = { name: '全部分类', count: this.state.allCount, code: null, itemIndex: 0 };
            arr.push(
                <TouchableOpacity key={'all'} style={{ width: screenW, paddingHorizontal: Display.w1(16), marginTop: arr.length > 0 ? Display.w1(12) : Display.w1(20) }}
                    onPress={press.onPress(this.onPressItem, item)}>
                    {this.getItem(item)}
                </TouchableOpacity>
            );
        }
        for (var i = 0; i < this.state.typeList.length; i++) {
            let item = this.state.typeList[i];
            arr.push(
                <TouchableOpacity key={'index' + i} style={{ width: screenW, paddingHorizontal: Display.w1(16), marginTop: arr.length > 0 ? Display.w1(12) : Display.w1(20) }}
                    onPress={press.onPress(this.onPressItem, Object.assign(item, { itemIndex: i + 1  }))}>
                    {
                        this.getItem(item)
                    }
                </TouchableOpacity>
            );
        }
        if (this.bShowNoneCategory) {
            let item = { name: '其他', count: this.state.otherCount, code: 0, itemIndex: this.state.typeList.length + 1 }
            arr.push(
                <TouchableOpacity key={'none'} style={{ width: screenW, paddingHorizontal: Display.w1(16), marginTop: arr.length > 0 ? Display.w1(12) : Display.w1(20) }}
                    onPress={press.onPress(this.onPressItem, item)}>
                    {this.getItem(item)}
                </TouchableOpacity>
            )
        }
        return (
            <View>
                {arr}
            </View>
        );
    }

    //上拉刷新
    _onRefresh() {
        if (this.isRefreshing) {
            return;
        }
        this.loadEventTypeList();
    }

    render() {
        return (
            <View style={{ flex: 1, backgroundColor: '#f6f7f8' }}>
                <TitleBar leftView={this.getBackView()} titleView={"查看分类"} bShowBottomLine={false} />
                <ScrollView
                    refreshControl={
                        <RefreshControl
                            ref={(ref) => { this.refReshControl = ref; }}
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                >
                    {
                        this.state.typeList.length == 0 && this.state.status == "content" ?
                            <View>
                                {
                                    api.d.user && api.d.user.merchantCode == this.merchantCode ?
                                        <TouchableOpacity style={{ marginLeft: Display.w1(16), marginTop: Display.w1(20) }}>
                                            <ImageBackground style={[styles.center, { width: Display.w1(343), height: Display.w1(60) }]} source={require('../img/merchant/CategoryAddBg.png')}>
                                                <TextView style={{ fontSize: 14, color: '#fff', marginLeft: Display.w1(40) }}>{"创建分类功能请使用PC后台"}</TextView>
                                            </ImageBackground>
                                        </TouchableOpacity>
                                        : null
                                }
                                <NomalEmpty noticeString={"努力加载完成，但列表空空如也"} />
                            </View>
                            :
                            this.getTypeListView()
                    }
                    <View style={{ height: Display.w1(20) }} />
                </ScrollView>
                {
                    this.bSelects ?
                        <View style={[styles.editLine, { height: Display.w1(44), backgroundColor: '#fff', paddingHorizontal: Display.w1(16) }]}>
                            <TouchableOpacity onPress={press.onPress(this.btnSelectAll)}>
                                <TextView style={{ fontSize: 14, color: global_mainColor.mainColor }}>{"全选"}</TextView>
                            </TouchableOpacity>
                            <View style={styles.flex} />
                            <TouchableOpacity style={[styles.centerView, { width: Display.w1(80), height: Display.w1(28), borderRadius: Display.w1(28), backgroundColor: global_mainColor.mainColor }]} onPress={press.onPress(this.btnJoin)}>
                                <TextView style={{ fontSize: 14, color: '#fff' }}>{"选择加入"}</TextView>
                            </TouchableOpacity>
                        </View>
                        : null
                }
            </View>
        );
    };
}


export default MerchantCardCategorySelectPage;
