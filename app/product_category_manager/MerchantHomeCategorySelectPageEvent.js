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
    Dimensions,
    Platform,
} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import Display from "../core/Display";
import NavView from '../core/NavView';

import TextView from "../component/TextView";
import ArrowRight from "../component/ArrowRight";
import ActionX from "../component/ActionX";
import EventCategoryPage from "./EventCategoryPage";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class MerchantHomeCategorySelectPageEvent extends NavView {
    constructor(props) {
        super(props);
        this.state = {
            typeList:[],
            allCount:0,
            otherCount:0,
        };
    }

    componentDidMount() {
        this.loadEventTypeList();
    }

    //分类列表
    loadEventTypeList = () => {
        if (api.d.CategorySelectPageMerchantCode) {
            var params = {};
            params.storeCode = api.d.CategorySelectPageMerchantCode;
            params.countEvent = 1;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.productStatuses = JSON.stringify([1]);
            if(api.d.CategorySelectPageIsStaff){
                params.typeCodes = JSON.stringify(['original','inreward','universalRebate']);
            }else{
                params.typeCodes = JSON.stringify(['original','universalRebate']);
            }
            api.eventType_eventTypeListget(params, this.loadEventTypeListSuccess, this.loadEventTypeListError);
        }
    }

    loadEventTypeListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({typeList:data.typeList, allCount:data.allCount, otherCount:data.otherCount});
        }
    }

    loadEventTypeListError = (status, resultCode, message, data) => {
        Toast.show("获取分类列表失败"+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    onPressItem = (data) => {
        this.openView('EventCategoryPage', {merchantCode:api.d.CategorySelectPageMerchantCode, categoryCode:data.code, categoryName:data.name, isStaff:api.d.CategorySelectPageIsStaff});
    }

    getItem = (data, index) => {
        if (!data) {
            return null;
        }

        return (
            <TouchableOpacity key={''+index} style={{width:screenW, paddingTop:Display.w1(12), paddingLeft:Display.w1(16)}} onPress={press.onPress(this.onPressItem, data)}>
                <View style={[styles.editLine, {width:Display.w1(343), height:Display.w1(44), borderRadius:8, backgroundColor: "#ffffff",
                    paddingLeft:Display.w1(16), paddingRight:Display.w1(16)}]}>
                    <TextView style={{fontSize:16, color:'#37424d'}}>{data.name}</TextView>
                    <View style={styles.flex}/>
                    <TextView style={{fontSize:14, color:'#a0a0a0'}}>{'（'+data.count+'）'}</TextView>
                    <View style={[{marginLeft:Display.w1(10)}]}>
                        <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#808080'} strokeWidth={2}/>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }

    getTypeListView = () => {
        var arr = [];
        arr.push(this.getItem({name:"全部商品", code:null, count:this.state.allCount}, 0));
        for (var i = 0; i < this.state.typeList.length; i++) {
            let item = this.state.typeList[i];
            arr.push(this.getItem(item, i+1));
        }
        return(
            arr
        );
    }

    render() {
        return (
            <View style={{flex:1, backgroundColor:'#f6f7f8'}}>
                {
                    this.getTypeListView()
                }
            </View>
        );
    };
}

export default MerchantHomeCategorySelectPageEvent;