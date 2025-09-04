import React from 'react';
import NavView from "../core/NavView";
import { View, ListView, Image, RefreshControl, FlatList, TouchableOpacity, Platform } from "react-native";
import styles from "../core/styles";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";

import Display from "../core/Display";
import api from "../core/api";
import FooterView from "../component/FooterView";
import ServiceItem from "./ServiceItem";
import NomalEmpty from "../empty/NomalEmpty";
import { getDataByRole } from './ServiceCore/api'
import FeedbackAddItem from "./FeedbackAddItem"
import Calgary from './ServiceCore/renders/catagry'

class JoinList extends NavView {
    constructor(props) {
        super(props);
        const navProps = this.props.navigation.state.params
        const role = navProps.role || 0
        this.state = {
            status: 'init',
            role: role,
            firstTypeList: [],
            secondList: [],
        }
        this.isLoadMore = false
        this.more = true
        this.isRefreshing = false
    }

    componentDidMount() {
        this.load();
    }

    load = () => {
        if (this.isRefreshing) {
            return;
        }
        this.loadFirstTypeList()
    }

    loadFirstTypeList = () => {
        this.setState({ status: 'loading' })
        const params = {
            index: 1,
            limit: 20,
            filter: null,
            role: this.state.role,
            classify: 'firstType',
            dataType: null,
            pCode: null,
        }
        console.log('获取帮助中心参数：', params)
        getDataByRole(params, this.loadFirstTypeSuccess)
    }

    _onRefresh() {
        if (this.isLoadMore || this.isRefreshing) {
            return
        }
        this.load()
    }
    // 获取数据成功
    loadFirstTypeSuccess = (status, resultCode, message, data) => {
        console.log('帮助中心结果:', data)
        this.setState({ status: 'content' })
        let tempList = Array.from(data.list)
        tempList[0].isYesShow = true
        this.setState({
            firstTypeList: tempList,
            pCode: tempList[0].code,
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
            limit: 300,
            filter: null,
            role: this.state.role,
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

    selectItem = (data) => {
        this.openView("JoinDetailList",
            {
                item: data.id,
                role: this.state.role,
                title: data.typeName,
                code: data.code
            })

    }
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
            this.setState({ firstTypeList: tempArray, pCode: data.code }, () => {
                this.loadSecondTypeList()
            })
        }
    }

    footView = () => {
        return (
            <FooterView ref={(ref) => { this.FooterView = ref; }}></FooterView>
        )
    }

    _keyExtractor = (item, index) => {
        return "index" + item.id;
    }

    flatListItem = (data) => {
        if (data) {
            var item = data.item;
            return (
                <View>
                    <ServiceItem onPress={this.selectItem} data={item} />
                </View>
            )
        }
    }

    FeedbackAddItemView = (item, index) => {
        return <View style={[{width: '25%'}, styles.centerView]}>
            <FeedbackAddItem onPress={this.changeFirstType} data={item} key={"item" + index} />
        </View>
    }
    renderContentView = () => {
        return (
            <View style={[styles.container, { paddingLeft: Display.w1(24), paddingRight: Display.w1(24) }]}>
                <FlatList
                    renderItem={this.flatListItem}
                    ListFooterComponent={this.footView}
                    data={this.state.secondList}
                    keyExtractor={this._keyExtractor}
                    ListEmptyComponent={
                        <TouchableOpacity style={[styles.centerView]}>
                            {
                                !this.isRefreshing ?
                                    <NomalEmpty noticeString={'努力加载完成，但列表空空如也'} /> : null
                            }
                        </TouchableOpacity>
                    }
                    removeClippedSubviews={Platform.OS === 'android'}
                    showsVerticalScrollIndicator={false}
                    numColumns={1}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    scrollEventThrottle={50}
                />
            </View>
        )
    }

    render = () => {
        const { status } = this.state
        const headerTitle = '问题总汇'
        const emptyImg = require("../img/empty/nomalEmpty.png")
        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={headerTitle} />
                <Calgary children={this.FeedbackAddItemView} List={this.state.firstTypeList} />
                <MultiView status={status} emptyImgSource={emptyImg} renderContentView={this.renderContentView} />
            </View>
        );
    }
}
export default JoinList;