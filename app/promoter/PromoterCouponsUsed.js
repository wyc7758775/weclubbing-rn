'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    Clipboard,
    FlatList,
    RefreshControl,
    TouchableOpacity,
    View,
    Image
} from 'react-native';
import NavView from '../core/NavView';
import UserView from "../core/UserView";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import * as Display from "../core/Display";
import styles from "../core/styles";
import NomalEmpty from "../empty/NomalEmpty";
import ButtonText from "../component/ButtonText";
import constant from "../core/constant";
import TextView from "../component/TextView";
import api from "./api/api";
import Toast from "react-native-root-toast";
import util from "../core/util";
import press from "../core/press";
import PromoterCouponsItem from "./PromoterCouponsItem";

/**
 * 已使用优惠券
 */
class PromoterCouponsUsed extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            status: 'content',
            list: [],
            isRefreshing: false,
        }
        this.pageIndex = 1;
        this.pageLimit = 20;

    }

    componentDidMount() {
        this.load();

    }

    componentWillUnmount() {
    }

    load = () => {
        let params = {};
        this.pageIndex = 1;
        params.pageIndex = 1;
        params.pageLimit = this.pageLimit;
        params.status = 2;
        this.setState({isRefreshing: true});
        api.getPromoterCoupons(params, this.getCouponsSuccess, this.getCouponsError)
    }

    loadMore = () => {
        let params = {};
        params.pageIndex = this.pageIndex;
        params.pageLimit = this.pageLimit;
        this.isLoadMore = true;
        params.status = 2;
        api.getPromoterCoupons(params, this.getCouponsSuccess, this.getCouponsError)
    }

    getCouponsSuccess = (status, resultCode, message, data) => {
        this.isLoadMore = false;
        if (data && data.list) {
            let arr = this.state.list;
            if (this.pageIndex <= 1) {
                arr = data.list
            } else {
                arr = arr.concat(data.list);
            }
            //没有更多数据了
            if (data.count <= arr.length) {
                this.more = false;
            } else {
                this.more = true;
                this.pageIndex = data.index + 1;
            }
            this.setState({list: arr, isRefreshing: false});
        }

    }

    getCouponsError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.isLoadMore = false;
        this.setState({isRefreshing: false})
    }

    copy = (str) => {
        Toast.show('已复制', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        Clipboard.setString(str);
    }


    getItem = (data) => {
        //
        let item = data.item;
        if (!item) {
            return null;
        }
        return (
            <PromoterCouponsItem data={item}/>
        )
    }
    // 刷新
    _onRefresh = () => {
        if (this.isLoadMore || this.state.isRefreshing) {
            return;
        }
        this.load();
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll = (event) => {
        let y = event.nativeEvent.contentOffset.y

        if (this.isLoadMore || !this.more || this.isRefreshing) {
            return;
        }
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if (y + height >= contentHeight - 20) {
            this.loadMore();
        }
    }


    _keyExtractor = (item, index) => {
        if (item && item.code) {
            return 'code' + item.code + "index" + index;
        } else {
            return "index" + index;
        }

    }

    renderContentView = () => {
        let str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more && this.state.list.length > 0 ?
            <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore}
                                                                     label={str}/></View> : null;
        let noData = <View style={[styles.centerView, {width: constant.WINDOW.width, padding: Display.w1(16)}]}>
            <TextView style={[styles.fontNomal14]}>没有更多数据了</TextView>
        </View>

        return (
            <View style={{backgroundColor: '#f6f6f6', flex: 1}}>
                <FlatList
                    renderItem={this.getItem}
                    data={this.state.list}
                    windowSize={15}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent={
                        !more && this.state.list.length > 0 ?
                            <View>{noData}</View> : null
                    }
                    ListEmptyComponent={
                        <NomalEmpty/>
                    }
                    numColumns={1}
                    scrollEventThrottle={50}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                />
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

export default PromoterCouponsUsed;
