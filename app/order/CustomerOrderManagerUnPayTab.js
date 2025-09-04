import React from 'react';

import {View, DeviceEventEmitter, TouchableOpacity} from "react-native";
import styles from "../core/styles";
import Toast from "react-native-root-toast";
import Display from "../core/Display";
import util from "../core/util";
import NavView from "../core/NavView";
import MultiView from "../component/multiview/index";
import CustomerOrderItem from "./CustomerOrderItem";
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive";
import orderApi from "./services/orderApi";
import OrderTimeSelectBar from "./tool/OrderTimeSelectBar";
import ListView from "./ListView";

class CustomerOrderManagerUnPayTab extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status: "content",
        };

        this.startTime = null;
        this.endTime = null;
    }

    componentDidMount() {
        //收到监听
        this.taskNewReload = DeviceEventEmitter.addListener('merchantTaskNew', () => {
            MessagePushServiceReceive.messageReq();
            this.reLoad();
        });
    }

    componentWillUnmount() {
        // 移除监听
        this.taskNewReload.remove();
        // this.listenerTask.remove();
    }

    loadApi = (data) => {
        if (data) {
            var params = {};
            params.statuses = JSON.stringify([1]);
            params.pageIndex = data.pageIndex;
            params.pageLimit = data.pageLimit;
            if (this.startTime && this.endTime) {
                params.startTime = util.format(this.startTime) + " 00:00:00";
                params.endTime = util.format(this.endTime) + " 23:59:59";
            }

            orderApi.customer_order_my_page(params, data.loadSuccess, data.loadError);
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

    submit =(data) =>{
        if(data){
            this.openView("WalletPaymentOfOrders",{oderData:data, go_back_key:this.props.navigation.state.key});
        }
    }

    cancelOrder = (data) => {
        if (data) {
            this.cancelData = data;
            util.AlertDialog("提示", "是否取消该订单？", this.cancelComfirm)
        }
    }

    cancelComfirm = () => {
        if (this.cancelData) {
            this.setState({status: "loading"});
            orderApi.customer_order_cancel(this.cancelData.code, this.cancelSuccess, this.cancelError)
        }
    }

    cancelSuccess = (status, resultCode, message, data) => {
        Toast.show('取消成功！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});

        var arr = [];
        if (this.ListViewRef) {
            arr = this.ListViewRef.getData();
        }
        for (var i = 0; i < arr.length; i++) {
            if (arr[i].code == this.cancelData.code) {
                arr.splice(i, 1);
                break;
            }
        }
        MessagePushServiceReceive.messageReq();
        if (this.ListViewRef) {
            this.ListViewRef.setListData(arr);
        }
        this.setState({status: "content"});
    }

    cancelError = (status, resultCode, message, data) => {
        this.setState({status: "content"});
        if (resultCode == 'status_error') {
            this.reLoad();
            Toast.show('取消失败，订单状态已改变', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        } else {
            Toast.show('取消失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    flatListItem = (data) => {
        var item = data.item;
        return (
            <View style={{paddingLeft: Display.w1(15), paddingRight: Display.w1(15)}}>
                <CustomerOrderItem data={item} showUnRead={false} checkNew={true} buyFunc={this.submit}
                                   canCel={this.cancelOrder} isEnd={true}/>
            </View>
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
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/orderEmpty.png")}
                           emptyBtnText={"刷新"} onEmptyPress={this.reLoad} renderContentView={this.renderContentView}/>
            </View>
        );
    }
}

export default CustomerOrderManagerUnPayTab;
