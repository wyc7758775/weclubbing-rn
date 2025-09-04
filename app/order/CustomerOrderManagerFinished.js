import NavView from "../core/NavView";
import React from 'react';
import MultiView from "../component/multiview/index";
import {View, DeviceEventEmitter} from "react-native";
import styles from "../core/styles";
import Toast from "react-native-root-toast";
import Display from "../core/Display";
import util from "../core/util";

import CustomerOrderItem from "./CustomerOrderItem";
import TitleBar from "../component/TitleBar";
import OrderTimeSelectBar from "./tool/OrderTimeSelectBar";

import ListView from "./ListView";
import orderApi from "./services/orderApi";

class CustomerOrderManagerFinished extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            status:"content",
        };

        this.startTime = null;
        this.endTime = null;
    }

    loadApi = (data) => {
        if (data) {
            var params = {};
            params.statuses = JSON.stringify([3]);
            params.pageIndex = data.pageIndex;
            params.pageLimit = data.pageLimit;
            if (this.startTime && this.endTime) {
                params.startTime = util.format(this.startTime) +" 00:00:00";
                params.endTime = util.format(this.endTime) +" 23:59:59";
            }

            orderApi.customer_order_my_page(params, data.loadSuccess, data.loadError);
        }
    }

    reLoad = () => {
        if (this.ListViewRef) {
            this.ListViewRef.reLoad();
        }
    }

    timeSelected = (startT, endT) => {
        this.startTime = startT;
        this.endTime = endT;
        this.reLoad();
    }

    diaLogHide = (data) =>{
        this.currentHideItem = data;
        util.AlertDialog('提示', '是否确认删除订单',this.hideTask);
    }

    hideTask = () =>{
        if (this.currentHideItem) {
            var itemData = this.currentHideItem;
            orderApi.customer_order_hide(itemData.code, this.hideOrderSuccess,this.hideOrderError);
        }
    }

    hideOrderSuccess = (status, resultCode, message, data) =>{
        Toast.show('删除成功！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.reLoad();
    }

    hideOrderError = (status, resultCode, message, data) =>{
        Toast.show('删除失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    flatListItem=(data)=>{
        var item = data.item;
        return(
            <View style={{paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}}>
                <CustomerOrderItem key={'da' + item.id} onPress={this.select} data={item} showUnRead={false} checkNew={true} hideFunc = {this.diaLogHide} isEnd={true}/>
            </View>
        )
    }

    _keyExtractor=(item, index)=>{
        return "index"+item.id;
    }

    renderContentView = () => {
        return (
            <View style={{flex:1}}>
                <OrderTimeSelectBar touchCallback={this.timeSelected}/>
                <View style={{flex:1}}>
                    <ListView renderItem={this.flatListItem} loadApiFunc={this.loadApi} ref={ref => this.ListViewRef = ref} keyExtractor={this._keyExtractor}/>
                </View>
            </View>

        )
    }

    render() {

        return (
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <TitleBar leftView = {this.getBackView()} titleView = {"完成订单"}/>
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/orderEmpty.png")} emptyBtnText={"刷新"} onEmptyPress={this.reLoad} renderContentView={this.renderContentView} />
            </View>
        );
    }
}
export default CustomerOrderManagerFinished;
