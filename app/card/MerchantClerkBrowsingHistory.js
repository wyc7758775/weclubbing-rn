'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import { View, DeviceEventEmitter, FlatList, RefreshControl, Image, Dimensions } from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import api from "../core/api";
import NavView from '../core/NavView';
import UserView from "../core/UserView";


import MultiView from "../component/multiview/index";
import TextView from "../component/TextView";
import constant from "../core/constant";
import Display from "../core/Display";
import FooterView from "../component/FooterView";
import MerchantClerkBrowsingItem from "./MerchantClerkBrowsingItem"
import server from '../pages/mainClerk/api/browList'


class MerchantClerkBrowsingHistory extends NavView {

    constructor(props) {
        super(props)
        this.state = {
            status: "content",
            city: api.d.city,
            list: [],
            isRefreshing: false,
            showEdit: false,
            editArr: ["编辑", "分享"],
            shareShow: false,
            currentType: props.type,  // '浏览' ｜ ‘访问’
            
            pageIndex: 1,
            pageLimit: 20
            
        }
        this.skip = 0
        this.limit = 20
        this.clerkImgUrl = ""
        this.more = true
        this.isLoadMore = false
    }

    componentDidMount() {
        this.refreshListener = DeviceEventEmitter.addListener('MerchantClerkEdit', this.refresh);
        this.delListener = DeviceEventEmitter.addListener('MerchantClerkDel', this.refresh);
        this.collectListener = DeviceEventEmitter.addListener('cardCollectionSuccess', this.refresh);

        this.setState({ status: "loading" })
        this.load()
    }

    load = () => {
        if (this.state.currentType === '浏览') {
            this.getMinBrowsLoad()
        } else {
            this.getBrowList()
        }
    }

    componentWillUnmount() {
        this.refreshListener.remove();
        this.delListener.remove();
        this.collectListener.remove();
    }

    getBrowList = async () => {
        const data = await server.getClerkCustomerList({index: this.state.pageIndex, limit: this.state.pageLimit})
        // console.log('访问记录：', data)

        this.setState({
            list: this.isLoadMore ? [...this.state.list, ...data.list]: data.list,
            status: "content",
            isRefreshing: false
        })
        if (this.FooterView) {
            this.FooterView.setLoadding(false)
            this.FooterView.setEnd(data.list.length != this.limit)
        }

        this.isLoadMore = false
        this.more = data.list.length == this.state.pageLimit

    }
    

    getMinBrowsLoad = async() => {
        const data = await server.getClerkCommunityList({index: this.state.pageIndex, limit: this.state.pageLimit})
        console.log('浏览数据：', data)

        this.setState({
            list: this.isLoadMore ? [...this.state.list, ...data]: data,
            status: "content",
            isRefreshing: false
        })
      
        if (this.FooterView) {
            this.FooterView.setLoadding(false)
            this.FooterView.setEnd(data.length != this.state.pageLimit)
        }

        this.isLoadMore = false
        this.more = data.length == this.state.pageLimit
    }

    refresh = () => {
        this.skip = 0
        this.setState({
            pageIndex: 0
        }, () => {
            this.load()
        })
    }

    loadMore = () => {
        if (this.isLoadMore || !this.more) {
            return
        }
        this.isLoadMore = true
        if (this.FooterView) {
            this.FooterView.setLoadding(true)
        }
        this.skip = this.skip + 1
        this.setState({
            pageIndex: this.state.pageIndex + 1
        }, () => {
            this.load()
        })
    }

    BrowsingListSuccess = (status, resultCode, message, data) => {
        if (data) {
            let arr = this.isLoadMore? this.state.list.concat(data): data
            this.setState({ list: arr, status: "content", isRefreshing: false })
        } else {
            this.setState({ status: "content", isRefreshing: false })
        }
        if (this.FooterView) {
            this.FooterView.setLoadding(false)
            this.FooterView.setEnd(data.length != this.limit)
        }
        this.isLoadMore = false
        this.more = data.length == this.limit;
    }

    BrowsingListError = (status, resultCode, message, data) => {
        if (this.FooterView) {
            this.FooterView.setLoadding(false)
        }
        this.isLoadMore = false
        this.setState({ status: "content" })
        Toast.show("获取记录失败", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
    }

    navClerkDetail = (data) => {
        if (!data) return
        const isMind = (data.userId == api.d.user.id)
        const obj = data    
        let navParams = Object.assign({ isMind: isMind, id: data.clerkId, merchantCode: data.merchantCode, keyRouter: 'MerchantClerkBrowsingHisroty', userId: data.userId, groupId: data.groupId })

        if (obj.styleType && obj.styleType == "business") {
            this.openView("WorkCard", navParams)
        } else if (obj.styleType && obj.styleType == "video") {
            this.openView("MediaCard", navParams)
        } else if (obj.styleType && obj.styleType == "festival") {
            this.openView("GreetingCard", navParams)
        } else if (obj.styleType && obj.styleType == "placard") {
            this.openView("PosterCard", navParams)
        } else {
            this.openView("MerchantCardHolderDetails", { data: data, allowUnfollow: true })
        }
    }

    footView = () => {
        if (this.state.list && this.state.list.length == 0) {
            return null;
        }
        return (
            <FooterView ref={(ref) => { this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }
    _keyExtractor = (item, index) => {
        return "brow" + item.merchantCode + "index" + index;
    }

    flatListItem = (data) => {
        var item = data.item;
        return (
            <View style={[styles.middle, styles.center, { marginBottom: Display.w1(12), marginTop: data.index === 0 ? Display.w1(12) : 0 }]}>
                <MerchantClerkBrowsingItem type={this.state.currentType} key={'a' + item.id} onPress={this.navClerkDetail} data={item} />
            </View>
        )
    }

    _onRefresh() {
        if (this.state.isRefreshing) {
            return
        }
        this.more = true
        this.setState({
            isRefreshing: true
        })
        this.skip = 0
        this.setState({
            pageIndex: 0
        }, this.load)
    }

    _onScroll(event) {
        if (this.state.isRefreshing || !this.more) {
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if (y + height >= contentHeight - 20) {
            this.loadMore();
        }
    }

    getIsEmptyText = () => {
        let text = this.state.currentType === '浏览'
            ? '您还未浏览过任何名片' : '还没有人浏览过您的名片'

        return text
    }

    renderContentView = () => {
        return (
            <React.Fragment>
                <View style={[{ backgroundColor: '#f8f8f8' }, styles.flex]}>
                    {
                        this.state.list.length > 0 ?
                            <FlatList
                                scrollIndicatorInsets={{ right: 1 }}
                                renderItem={this.flatListItem}
                                data={this.state.list}
                                keyExtractor={this._keyExtractor}
                                ListFooterComponent={this.footView}
                                removeClippedSubviews={true}
                                ref={scrollView => this.scrollView = scrollView}
                                refreshControl={
                                    <RefreshControl
                                        refreshing={this.state.isRefreshing}
                                        onRefresh={this._onRefresh.bind(this)}
                                    />
                                }
                                onScroll={this._onScroll.bind(this)}
                                scrollEventThrottle={50}
                            />
                            :
                            this.state.status == 'loading' ?
                                null
                                :
                                <View>
                                    <View style={[styles.middle, { marginTop: Display.w1(99), width: constant.WINDOW.width }]}>
                                        <Image style={{ width: Display.w1(160), height: Display.w1(160) }} source={require("../img/empty/clerkEmpty.png")}></Image>
                                        <View style={{ marginTop: Display.w1(30) }}>
                                            <TextView style={[styles.fontNomal16]}>{this.getIsEmptyText()}</TextView>
                                        </View>
                                    </View>
                                </View>
                    }
                </View>
            </React.Fragment>
        )
    }

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView view={this.renderView} />
        );
    }

}


export default MerchantClerkBrowsingHistory;
