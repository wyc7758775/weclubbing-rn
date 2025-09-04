/**
    @activeName: add
    @description: add titleView
    @author: 吴雨村
    @time: 2020-09-25 12:12:36
**/
import NavView from "../core/NavView";
import TextView from "../component/TextView";
import React from 'react';
import MultiView from "../component/multiview/index";
import {View, DeviceEventEmitter, TouchableOpacity} from "react-native";
import styles from "../core/styles";
import api from "../core/api";
import Toast from "react-native-root-toast";
import QRCode from 'react-native-qrcode-svg';

import Display from "../core/Display";
import util from "../core/util";
import FooterView from "../component/FooterView";
import CustomerOrderItem from "./CustomerOrderItem";
import constant from "../core/constant";
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive";
import ListView from "./ListView";
import orderApi from "./services/orderApi";
import OrderTimeSelectBar from "./tool/OrderTimeSelectBar";
import TitleBar from "../component/TitleBar";
import { getMemberOrders } from '../pages/OrderManage/apis'


class CustomerOrderManagerIssueTab extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            status: "content",
        };
        this.refItemArr = [];

        this.startTime = null;
        this.endTime = null;
    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    reLoad = () => {
        if (this.ListViewRef) {
            this.ListViewRef.reLoad();
        }
    };

    loadApi = (data) => {
        if (data) {
            let params = {
                mergeOrder: 0 // 用户售后都拆开哦
            }
            params.statuses = JSON.stringify([4, 5]);
            params.pageIndex = data.pageIndex;
            params.pageLimit = data.pageLimit;
            
            if (this.startTime && this.endTime) {
                params.startTime = util.format(this.startTime) + " 00:00:00";
                params.endTime = util.format(this.endTime) + " 23:59:59";
            }

            getMemberOrders(params, data.loadSuccess, data.loadError);
        }
    }

    timeSelected = (startT, endT) => {
        this.startTime = startT;
        this.endTime = endT;
        this.reLoad();
    }

    select = (task, index) => {
        if (task && task.code) {
            if (this.refItemArr[index]) {
                var item = this.refItemArr[index];
                task.isCustomerReaded = 1;
                item.setState({
                        isNew: false
                    }
                );
            }
        }
    };
    ///展示二维码
    showCode = (data) => {
        this.setState({comfirmData: data, showQrcode: true});
    }
    diaLogHide = (data) => {
        this.currentHideItem = data;
        util.AlertDialog('提示', '是否确认删除订单', this.hideTask);
    }
    hideTask = () => {
        if (this.currentHideItem) {
            var itemData = this.currentHideItem;
            api.customer_order_hide(itemData.code, this.hideOrderSuccess, this.hideOrderError);
        }
    }
    hideOrderSuccess = (status, resultCode, message, data) => {
        MessagePushServiceReceive.messageReq();
        Toast.show('删除成功！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.reLoad();
    }

    hideOrderError = (status, resultCode, message, data) => {
        Toast.show('删除失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    //提交物流信息
    submitExpress = (data) => {
        if (data && data.code) {
            // this.openView("SubmitLogisticsNumber",{orderCode:data.code,type:0});
        }
    }

    flatListItem = (data) => {
        var item = data.item;
        let index = data.index;
        return (
            <View style={{paddingLeft: Display.w1(15), paddingRight: Display.w1(15)}}>
                <CustomerOrderItem
                    pageKey={'售后'}
                    key={'da' + item.id} AnalyticsTypeIMStr={'order_aftersale_im'} ref={(ref) => {
                    this.refItemArr[index] = ref
                }} onPress={() => {
                    this.select(item, index);
                }} data={item} showCode={this.showCode} checkNew={true} hideFunc={this.diaLogHide} isEnd={true}/>
            </View>
        )


    }

    footView = () => {
        return (
            <FooterView ref={(ref) => {
                this.FooterView = ref;
            }} callback={this.loadMore}></FooterView>
        )
    }

    _keyExtractor = (item, index) => {
        return "index" + item.id;
    }

    renderContentView = () => {
        return (
            <View style={{flex: 1}}>
                <OrderTimeSelectBar touchCallback={this.timeSelected}/>
                <View style={{flex: 1}}>
                    <ListView renderItem={this.flatListItem} loadApiFunc={this.loadApi}
                              ref={ref => this.ListViewRef = ref} keyExtractor={this._keyExtractor}/>
                </View>
            </View>

        )
    }

    render() {

        return (
            <View style={[styles.container, {backgroundColor: "#f4f4f4"}]}>
                <TitleBar leftView={this.getBackView()} titleView={'售后'}></TitleBar>
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/orderEmpty.png")}
                           emptyBtnText={"刷新"} onErrorPress={this.reLoad} onEmptyPress={this.reLoad}
                           renderContentView={this.renderContentView}/>
                {
                    this.state.showQrcode ?
                        <PopupWindow mOpacity={1} visible={this.state.showQrcode} onClose={this.closeCode}>
                            <TouchableOpacity activeOpacity={1}
                                              style={[styles.center, styles.middle, styles.padding16, {
                                                  backgroundColor: "#ffffff",
                                                  borderRadius: 8
                                              }]}>
                                <View style={[{backgroundColor: "#ffffff"}]}>
                                    <View style={[styles.padding8, styles.center, styles.middle]}>
                                        <TextView style={[{color: "#323232", fontSize: 18}]}>消费二维码</TextView>
                                    </View>
                                    <View
                                        style={[styles.paddingTop8, styles.paddingBottom8, styles.paddingRight16, styles.paddingLeft16]}>
                                        <QRCode
                                            value={this.state.comfirmData ? JSON.stringify(this.state.comfirmData.code) : "00"}
                                            size={constant.WINDOW.width * 0.5}
                                            bgColor={"#000000"}
                                            fgColor={"#ffffff"}
                                            ecl='H'
                                        >
                                        </QRCode>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        </PopupWindow>
                        :
                        null
                }
            </View>
        );
    }
}

export default CustomerOrderManagerIssueTab;
