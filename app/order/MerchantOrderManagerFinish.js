import NavView from "../core/NavView";
import React from 'react';
import MultiView from "../component/multiview/index";
import {View, DeviceEventEmitter, TouchableOpacity} from "react-native";
import styles from "../core/styles";
import api from "../core/api";
import Toast from "react-native-root-toast";
import Display from "../core/Display";
import util from "../core/util";

import MerchantOrderItem from "./MerchantOrderItem";
import TitleBar from "../component/TitleBar";
import orderApi from "./services/orderApi";
import ListView from "./ListView";
import OrderTimeSelectBar from "./tool/OrderTimeSelectBar";
import { getStoreOrders } from '../pages/OrderMerchantManage/apis'


class MerchantOrderManagerFinish extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            status:"content",
        };

        this.startTime = null;
        this.endTime = null;
    }

    componentDidMount() {
    }

    componentWillUnmount(){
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

            // orderApi.customer_order_store_page(params, data.loadSuccess, data.loadError);
            getStoreOrders(params, data.loadSuccess, data.loadError)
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

    diaLogHide = (data) =>{
        this.currentHideItem = data;
        util.AlertDialog('提示', '是否确认删除订单',this.hideTask);
    }
    hideTask = () =>{
        if (this.currentHideItem) {
            var itemData = this.currentHideItem;
            api.customer_order_hide(itemData.code, this.hideOrderSuccess,this.hideOrderError);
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
        let index = data.index;
        return(
            <View style={{paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}}>
                <MerchantOrderItem key={'da' + item.id} data={item} showUnRead={false} checkNew={true} hideFunc = {this.diaLogHide} isEnd={true}/>
            </View>
        )


    }

    _keyExtractor=(item, index)=>{
        return "index"+item.code;
    }

    renderContentView = () => {
        return (
            <View style={{flex:1, backgroundColor:"#f4f4f4"}}>
                <OrderTimeSelectBar touchCallback={this.timeSelected}/>
                <View style={{flex:1}}>
                    <ListView renderItem={this.flatListItem} loadApiFunc={this.loadApi} ref={ref => this.ListViewRef = ref} keyExtractor={this._keyExtractor}/>
                </View>
            </View>

        )
    }

    render() {

        return (
            <View style={[styles.container]}>
                <TitleBar dividerHeight={0} leftView={this.getBackView()} titleView={"完成订单"} />
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/orderEmpty.png")} emptyBtnText={"刷新"} onEmptyPress={this.reLoad} renderContentView={this.renderContentView} />
            </View>
        );
    }
}
export default MerchantOrderManagerFinish;
