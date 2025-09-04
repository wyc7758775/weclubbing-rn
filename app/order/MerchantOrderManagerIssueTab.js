import NavView from "../core/NavView";
import TextView from "../component/TextView";
import React from 'react';
import MultiView from "../component/multiview/index";
import { View, DeviceEventEmitter, TouchableOpacity } from "react-native";
import styles from "../core/styles";
import api from "../core/api";
import Toast from "react-native-root-toast";

import Display from "../core/Display";
import util from "../core/util";
import MerchantOrderItem from "./MerchantOrderItem";
//import AnalyticsUtil from "../AnalyticsUtil";
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive";
import OrderLogic from "./tool/OrderLogic";
import OrderTimeSelectBar from "./tool/OrderTimeSelectBar";
import orderApi from "./services/orderApi";
import ListView from "./ListView";
import TitleBar from "../component/TitleBar";

class MerchantOrderManagerIssueTab extends NavView {

    constructor(props) {
        super(props); // jumpTabName
        let params = this.props.navigation.state.params

        this.state = {
            status: "content",
            isShowTitle: params && params.jumpTabName
        };
        this.refItemArr = [];

        this.startTime = null;
        this.endTime = null;
    }

    componentDidMount() {
        console.log(this.props.navigation.state.params)
    }

    componentWillUnmount() {
    }

    loadApi = (data) => {
        if (data) {
            var params = {};
            params.statuses = JSON.stringify([4, 5]);
            params.pageIndex = data.pageIndex;
            params.pageLimit = data.pageLimit;
            if (this.startTime && this.endTime) {
                params.startTime = util.format(this.startTime) + " 00:00:00";
                params.endTime = util.format(this.endTime) + " 23:59:59";
            }

            orderApi.customer_order_store_page(params, data.loadSuccess, data.loadError);
        }
    }

    reLoad = (e) => {
        if (this.ListViewRef) {
            this.ListViewRef.reLoad();
        }
    };

    timeSelected = (startT, endT) => {
        this.startTime = startT;
        this.endTime = endT;
        this.reLoad();
    }

    select = (task, index) => {
        if (task && task.code && api.d.user) {
            if (this.refItemArr[index]) {
                var item = this.refItemArr[index];
                var isChannel = OrderLogic.getIsChannel(task, api.d.user.merchantCode);
                var isOnshelfStore = OrderLogic.getIsOnshelfStore(task, api.d.user.merchantCode);
                if (isChannel) {
                    task.isStoreReaded = 1;
                }
                if (isOnshelfStore) {
                    task.isOnshelfReaded = 1;
                }
                item.setState({
                    isNew: false
                }
                );
            }
        }
    };

    diaLogHide = (data) => {
        //操作埋点
        //AnalyticsUtil.eventCount('m_order_after_sale_del');

        this.currentHideItem = data;
        util.AlertDialog('提示', '是否确认删除订单', this.hideTask);
    }
    hideTask = () => {
        if (this.currentHideItem && api.d.user) {
            var itemData = this.currentHideItem;
            var isChannel = OrderLogic.getIsChannel(itemData, api.d.user.merchantCode);
            var isOnshelfStore = OrderLogic.getIsOnshelfStore(itemData, api.d.user.merchantCode);
            var isReaded = 0;
            if (isChannel) {
                isReaded = itemData.isStoreReaded;
            } else if (isOnshelfStore) {
                isReaded = itemData.isOnshelfReaded;
            }
            if (isReaded == 0) {
                api.store_order_set_read(itemData.code, () => {
                    api.customer_order_hide(itemData.code, this.hideOrderSuccess, this.hideOrderError);
                    MessagePushServiceReceive.messageReq();
                });
            } else {
                api.customer_order_hide(itemData.code, this.hideOrderSuccess, this.hideOrderError);
            }
        }
    }
    hideOrderSuccess = (status, resultCode, message, data) => {
        Toast.show('删除成功！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        this.reLoad();
    }

    hideOrderError = (status, resultCode, message, data) => {
        Toast.show('删除失败！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    takeKefu = () => {
        this.openView("CustomerServicePage");
    }

    flatListItem = (data) => {
        var item = data.item;
        let index = data.index;
        return (
            <View style={{ paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }}>
                <MerchantOrderItem
                    ref={(ref) => { this.refItemArr[index] = ref }}
                    onPress={() => { this.select(item, index); }}
                    AnalyticsTypeIMStr={'m_order_after_sale_im'}
                    data={item} 
                    checkNew={true}
                    hideFunc={this.diaLogHide}
                    kefu={this.takeKefu}
                    isEnd={true} />
            </View>
        )
    }

    _keyExtractor = (item, index) => {
        return "index" + item.id + item.modifiedTime;
    }

    renderContentView = () => {
        var headMessageContent = 0;
        if (api.d.msgCenter_unread_orderMerchantAfterSaleCount) {
            headMessageContent = '更新了' + api.d.msgCenter_unread_orderMerchantAfterSaleCount + '条消息';
        }

        return (
            <View style={{ flex: 1, backgroundColor: "#f4f4f4" }}>
                <OrderTimeSelectBar touchCallback={this.timeSelected} />
                <View style={{ flex: 1 }}>
                    <ListView renderItem={this.flatListItem} loadApiFunc={this.loadApi} ref={ref => this.ListViewRef = ref} keyExtractor={this._keyExtractor} />
                </View>
            </View>

        )
    }

    render() {
        const { isShowTitle } = this.state
        return (
            <View style={[styles.container]}>
                {
                    isShowTitle ? <TitleBar leftView={this.getBackView()} titleView={'订单售后'}></TitleBar> : null
                }

                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/orderEmpty.png")} emptyBtnText={"刷新"} onEmptyPress={this.reLoad} renderContentView={this.renderContentView} />
            </View>
        );
    }
}
export default MerchantOrderManagerIssueTab;
