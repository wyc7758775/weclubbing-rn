"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter
} from 'react-native'

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import press from "../core/press";
import NavView from "../core/NavView";
import AgentApplyListIten from "./AgentApplyListIten";

import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import ButtonText from "../component/ButtonText";
import PageClientFlatList from "../group/components/PageClientFlatList"
import Toast from "react-native-root-toast"

// 代理商
class MerchantsChannelCooperativeAgent extends NavView {

    constructor(props) {
        super(props);

        //权限
        this.merchantData = null;
        let params = this.props.navigation.state.params;
        if (params && params.merchantData){
            this.merchantData = params.merchantData;
        }

        let storeCode = null;
        if(api.d.user && api.d.user.merchantCode){
            storeCode = api.d.user.merchantCode;
        }
        if(this.merchantData && this.merchantData.code){
            storeCode = this.merchantData.code;
        }

        this.state = {
            status: "content",
            list: [],
            merchantData: null,
            isEmptyList:false,
            pageIndex: 1,
            pageLimit: 10,
            isRefreshing: false, // 下拉刷新的骚操作
            loadingStatus: 'loading', // 加载的状态
            isSuccessAllData: false,
            isHandleRefresh: false,
            isShowEmpty: false,
            storeCode: storeCode
        }
    }

    componentDidMount() {
        //收到监听
        this.listenerTask = DeviceEventEmitter.addListener('GroupForAgency', this.initData)
        this.apiGetPoductAgentList()
    }
    componentWillUnmount(){
        this.listenerTask.remove();
    }

    render() {

        return (
            <View style={[styles.container]}>
                {
                    this.merchantData?
                    <TitleBar leftView={this.getBackView()} titleView={'代理管理'} />:null
                }
                <MultiView status={this.state.loadingStatus} renderContentView={this.renderContentView} />
            </View>
        );
    }
    renderContentView = () => {
        return (
            <View style={[styles.container, {backgroundColor:global_mainColor.backgroundColor}]}>
                <PageClientFlatList
                    data={this.state.list}
                    isRefreshing={this.state.isRefreshing}
                    isSuccessGetMore={this.state.isSuccessAllData}
                    itemView={this.flatListItem}
                    clientOnRefresh={this.clientOnRefresh}
                    getMoreClientList={this.getMoreClientList}
                    isShowEmpty={this.state.isShowEmpty}
                />
            </View>

        )
    }
    flatListItem = (item, index) => {
        return(
            <View key={index}>
                <AgentApplyListIten data={item} merchantData={this.merchantData} onPress={this.apiGetPoductAgentList} state={'Agent'}/>
            </View>
        )
    }
    initData = () => {
        this.setState({
            isHandleRefresh: true
        }, () => {
            this.apiGetPoductAgentList()
        })
    }
    // apis
    apiGetPoductAgentList = () => {
        const { pageIndex, pageLimit, storeCode, isHandleRefresh } = this.state
        let params = {
            pageIndex: pageIndex,
            pageLimit: pageLimit,
            storeCode: storeCode,
            statuses: JSON.stringify([2])
        }
        console.log('参数', params)
        api.productAgentStorePage(params, (status, resultCode, message, data) => {
            console.log('商品列表：', data)
            this.setState({
                loadingStatus: 'content',
                isRefreshing: false,
            })
            if (data) {
                if (data.list.length > 0) {
                    let tempArr = isHandleRefresh ? data.list: [...this.state.list, ...data.list]
                    this.setState({
                        list: tempArr,
                        isHandleRefresh: false
                    })

                } else {
                    if (this.state.pageIndex > 1) {
                        this.setState({
                            isSuccessAllData: true
                        })
                    } else {
                        this.setState({
                            isShowEmpty: true
                        })
                    }
                }
            }
        }, (status, resultCode, message, data) => {
            Toast.show("获取分类列表失败！", {
                duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM
            })
            this.setState({
                loadingStatus: false,
                isHandleRefresh: false,
                isSuccessAllData: true,
                isRefreshing: false,
            })
        })
    }

    // 2.active data
    clientOnRefresh = () => {
        if (this.state.isRefreshing) return
        this.setState({
            pageIndex: 1,
            isHandleRefresh: true
        }, () => {
            this.apiGetPoductAgentList()
        })

    }
    getMoreClientList = () => {
        if (this.state.isRefreshing) return
        let tempIndex = this.state.pageIndex * 1 + 1
        this.setState({
            pageIndex: tempIndex,
            isHandleRefresh: false
        }, () => {
            this.apiGetPoductAgentList()
        })

    }
}
export default MerchantsChannelCooperativeAgent;
