import NavView from "../core/NavView";
import TextView from "../component/TextView";
import React from 'react';
import MultiView from "../component/multiview/index";
import { View, DeviceEventEmitter, RefreshControl, Image, TouchableOpacity, FlatList } from "react-native";
import styles from "../core/styles";
import api from "../core/api";
import press from "../core/press";
import Toast from "react-native-root-toast";
import Display from "../core/Display";
import util from "../core/util";
import FooterView from "../component/FooterView";
import PopupTips from "../component/PopupTips";
import TextInput from '../component/textinput/index';
import MerchantOrderItem from "./MerchantOrderItem";
import constant from "../core/constant";
//import AnalyticsUtil from "../AnalyticsUtil";
import MerchantOrderDetail from "./MerchantOrderDetail";
import orderApi from "./services/orderApi";
import ListView from "./ListView";

// 商家待处理订单
class MerchantOrderManagerNewTab extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status: "content",
            bShowExpressVirInput: false,
            submitExpressVirData: null,
            logisticsNumVirtual: '',
        };
    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    loadApi = (data) => {
        if (data) {
            var params = {};
            params.merchantCode = api.d.user.merchantCode;
            params.pageIndex = data.pageIndex;
            params.pageLimit = data.pageLimit;
            orderApi.customer_order_storetask_page(params, data.loadSuccess, data.loadError);
        }
    }

    reLoad = (e) => {
        if (this.ListViewRef) {
            this.ListViewRef.reLoad();
        }
    };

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
        Toast.show('删除成功！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        this.reLoad();
    }

    hideOrderError = (status, resultCode, message, data) => {
        Toast.show('删除失败！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }


    flatListItem = (data) => {
        var item = data.item;
        return (
            <View style={{ paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }}>
                <MerchantOrderItem key={'da' + item.id} AnalyticsTypeIMStr={'business_push_sendim'} showUnRead={false} data={item} submitCheckJuan={this.submitCheckJuan} submitSignOrder={this.submitSignOrder} submitExpressVirtual={this.btnExpressVirtual} submitExpress={this.submitExpress} checkNew={true} hideFunc={this.diaLogHide} isEnd={true} />
            </View>
        )


    }

    _keyExtractor = (item, index) => {
        return "index" + item.id;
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

    //提交物流信息
    submitExpress = (data) => {
        if (data && data.code) {
            //操作埋点
            //AnalyticsUtil.eventCount('business_push_sendgoods');

            this.openView("SubmitLogisticsNumber", { orderCode: data.code, type: 0 });
        }
    }

    //提交验证券码
    submitCheckJuan = (data) => {
        if (data && data.code) {
            this.openView("Scan", { orderCode: data.code, type: 1 });
        }
    }

    renderContentView = () => {
        return (
            <View style={[styles.container, { backgroundColor: "#f4f4f4" }]}>
                <ListView renderItem={this.flatListItem} loadApiFunc={this.loadApi} ref={ref => this.ListViewRef = ref} keyExtractor={this._keyExtractor} />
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
export default MerchantOrderManagerNewTab;