import NavView from "../core/NavView";
import TextView from "../component/TextView";
import React from 'react';
import MultiView from "../component/multiview/index";
import { View, DeviceEventEmitter, TouchableOpacity } from "react-native";
import styles from "../core/styles";
import api from "../core/api";
import Toast from "react-native-root-toast";
import Display from "../core/Display";
import press from "../core/press";
import util from "../core/util";
import TextInput from '../component/textinput/index';
import PopupTips from "../component/PopupTips";

import MerchantOrderItem from "./MerchantOrderItem";
import HeadRefreshItem from "../noticemessege/HeadRefreshItem";
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive";
//import AnalyticsUtil from "../AnalyticsUtil";
import OrderLogic from "./tool/OrderLogic";
import OrderTimeSelectBar from "./tool/OrderTimeSelectBar";
import orderApi from "./services/orderApi";
import ListView from "./ListView";

class MerchantOrderManagerDeliverTab extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status: "content",
            bShowExpressVirInput: false,
            submitExpressVirData: null,
            logisticsNumVirtual: '',
        };
        this.refItemArr = [];
        //新消息提示条
        this.orderUserExpressCount = api.d.msgCenter_unread_orderUserExpressCount ? api.d.msgCenter_unread_orderUserExpressCount : 0;

        this.startTime = null;
        this.endTime = null;
    }

    componentDidMount() {
    }

    componentWillUnmount() {
        this.listenerTabBarOnPress.remove();
        this.listener.remove();
    }

    reLoad = (e) => {
        if (this.ListViewRef) {
            this.ListViewRef.reLoad();
        }
    };

    loadApi = (paramsData) => {
        if (paramsData) {
            var params = {};
            params.statuses = JSON.stringify([2]);
            params.typeCodes = JSON.stringify(["logistics"]);
            params.haveVariables = JSON.stringify(["tracking_number"]);
            params.isSigned = 0;
            params.pageIndex = paramsData.pageIndex;
            params.pageLimit = paramsData.pageLimit;
            if (this.startTime && this.endTime) {
                params.startTime = util.format(this.startTime) + " 00:00:00";
                params.endTime = util.format(this.endTime) + " 23:59:59";
            }
            orderApi.customer_order_store_page(params, (status, resultCode, message, data) => { this.loadSuccess(status, resultCode, message, data, paramsData.loadSuccess) }, paramsData.loadError);
        }
    }

    loadSuccess = (status, resultCode, message, data, func) => {
        if (func) {
            func(status, resultCode, message, data);
        }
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

    timeSelected = (startT, endT) => {
        this.startTime = startT;
        this.endTime = endT;
        this.reLoad();
    }

    diaLogHide = (data) => {
        this.currentHideItem = data;
        util.AlertDialog('提示', '是否确认删除订单', this.hideTask);
    }

    hideTask = () => {
        if (this.currentHideItem && api.d.user) {
            var itemData = this.currentHideItem;
            var isChannel = OrderLogic.getIsChannel(itemData, api.d.user.merchantCode);
            var isOnshelfStore = OrderLogic.getIsOnshelfStore(itemData, api.d.user.merchantCode);
            var isReaded = 0
            if (isChannel) {
                isReaded = itemData.isStoreReaded;
            } else if (isOnshelfStore) {
                isReaded = itemData.isOnshelfReaded;
            }
            if (isReaded == 0) {
                api.store_order_set_read(itemData.code, () => {
                    api.customer_order_hide(itemData.code, this.hideOrderSuccess, this.hideOrderError);
                    MessagePushServiceReceive.messageReq();
                })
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

    flatListItem = (data) => {
        var item = data.item;
        let index = data.index;
        return (
            <View style={{ paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }}>
                <MerchantOrderItem
                    ref={(ref) => { this.refItemArr[index] = ref }}
                    onPress={() => { this.select(item, index); }}
                    AnalyticsTypeIMStr={'m_order_receiving_im'}
                    data={item}
                    showUnRead={false}
                    submitCheckJuan={this.submitCheckJuan}
                    submitSignOrder={this.submitSignOrder}
                    submitExpress={this.submitExpress}
                    submitExpressVirtual={this.btnExpressVirtual}
                    checkNew={true}
                    hideFunc={this.diaLogHide}
                    isEnd={true}
                />
            </View>
        )
    }

    _keyExtractor = (item, index) => {
        return "index" + item.id + item.modifiedTime;
    }

    //提交虚拟code
    submitExpressVirtual = (data) => {
        this.setState({ bShowExpressVirInput: false, logisticsNumVirtual: '', submitExpressVirData: null });
        if (this.state.submitExpressVirData && this.state.logisticsNumVirtual.length > 0) {
            this.setState({ status: "loading" });
            api.customer_order_tracking_number(this.state.submitExpressVirData.code, this.state.logisticsNumVirtual, this.trackingSuccess, this.trackingError);
        } else {
            Toast.show('请输入串码', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }
    }

    trackingSuccess = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
        DeviceEventEmitter.emit('taskMerchantManage');
        Toast.show('输入串码成功', { duration: Toast.durations.LONG, position: Toast.positions.BOTTOM });
    }
    trackingError = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
        Toast.show('输入串码失败' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    btnExpressVirtual = (data) => {
        if (data && data.code) {
            if (!this.state.bShowExpressVirInput) {
                this.setState({ bShowExpressVirInput: true, submitExpressVirData: data });
            } else {
                this.setState({ bShowExpressVirInput: false, submitExpressVirData: null });
            }
        }
    }

    // 提交物流信息
    submitExpress = (data) => {
        if (data && data.code) {
            this.openView("SubmitLogisticsNumber", { orderCode: data.code, type: 0 });
        }
    }

    submitSignOrder = (data) => {
        if (data && data.code) {
            if (this.tipRef) {
                this.tipRef.show("提示",
                    "是否确认签收",
                    "取消",
                    "确认",
                    () => {
                        this.setState({ status: 'loading' });
                        api.customer_order_sign(data.code,
                            (status, resultCode, message, data) => {
                                Toast.show('签收成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                                this.setState({ status: 'content' });
                                this.reLoad();
                            },
                            (status, resultCode, message, data) => {
                                this.setState({ status: 'content' });
                                Toast.show('签收失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                            }
                        );
                    },
                    () => {
                        this.tipRef.close();
                    });
            }
        }
    }

    //提交验证券码
    submitCheckJuan = (data) => {
        if (data && data.code) {
            //操作埋点
            //AnalyticsUtil.eventCount('m_order_receiving_swe');

            this.openView("Scan", { orderCode: data.code, type: 1 });
        }
    }

    renderContentView = () => {
        return (
            <View style={{ flex: 1, backgroundColor: "#f4f4f4" }}>
                <OrderTimeSelectBar touchCallback={this.timeSelected} />
                <View style={{ flex: 1 }}>
                    <ListView renderItem={this.flatListItem} loadApiFunc={this.loadApi} ref={ref => this.ListViewRef = ref} keyExtractor={this._keyExtractor}/>
                    {
                        this.state.bShowExpressVirInput ?
                            <TouchableOpacity style={[styles.centerView, styles.absolute, { width: '100%', height: '100%', backgroundColor: '#00000030' }]}
                                onPress={press.onPress(() => {
                                    this.setState({ bShowExpressVirInput: false, logisticsNumVirtual: '', submitExpressVirData: null });
                                })}
                            >
                                <TextInput
                                    onChangeText={
                                        (content) => {
                                            this.setState({ logisticsNumVirtual: content });
                                        }}
                                    keyboardType="numeric"
                                    autoFocus={true}
                                    placeholder={"请输入串码"}
                                    underlineColor="transparent"
                                    value={this.state.logisticsNumVirtual}
                                    style={{ width: Display.w1(345), height: Display.w1(44), backgroundColor: "#ffffff", borderRadius: 3 }} />
                                <TouchableOpacity onPress={press.onPress(this.submitExpressVirtual)} style={[styles.center, styles.middle, { width: Display.w1(345), height: Display.w1(44), marginTop: Display.w1(20), borderRadius: 3, backgroundColor: global_mainColor.mainColor }]}>
                                    {
                                        <TextView style={{ fontSize: 16, color: '#fff' }}>{'确定'}</TextView>
                                    }
                                </TouchableOpacity>
                            </TouchableOpacity>
                            :
                            null
                    }
                    <PopupTips ref={(ref) => { this.tipRef = ref; }} />
                </View>
            </View>

        )
    }

    render() {

        return (
            <View style={[styles.container]}>
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/orderEmpty.png")} emptyBtnText={"刷新"} onEmptyPress={this.reLoad} renderContentView={this.renderContentView} />
            </View>
        );
    }
}
export default MerchantOrderManagerDeliverTab;