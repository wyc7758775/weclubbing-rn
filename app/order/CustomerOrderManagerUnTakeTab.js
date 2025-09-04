import NavView from "../core/NavView";
import TextView from "../component/TextView";
import React from 'react';
import MultiView from "../component/multiview/index";
import {View, DeviceEventEmitter, TouchableOpacity} from "react-native";
import styles from "../core/styles";
import api from "../core/api";
import Toast from "react-native-root-toast";
import Display from "../core/Display";
import util from "../core/util";

import CustomerOrderItem from "./CustomerOrderItem";
import constant from "../core/constant";
import PopupWindow from "../component/PopupWindow";
import QRCode from 'react-native-qrcode-svg';
//import AnalyticsUtil from "../AnalyticsUtil";
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive";
import ListView from "./ListView";
import orderApi from "./services/orderApi";
import OrderTimeSelectBar from "./tool/OrderTimeSelectBar";

class CustomerOrderManagerUnTakeTab extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            status:"content",
            showQrcode:false,
            comfirmData:null,
        };
        this.refItemArr = [];

        this.startTime = null;
        this.endTime = null;
    }

    componentDidMount() {
        //收到监听
        this.taskReload = DeviceEventEmitter.addListener('logistics', this.reLoad);
    }

    componentWillUnmount(){
        // 移除监听
        this.taskReload.remove();
    }

    loadApi = (data) => {
        if (data) {
            var params = {};
            params.statuses = JSON.stringify([2]);
            params.typeCodes = JSON.stringify(["logistics"]);
            params.addressType = "user";
            params.haveVariables = JSON.stringify(["tracking_number"]);
            params.pageIndex = data.pageIndex;
            params.pageLimit = data.pageLimit;
            if (this.startTime && this.endTime) {
                params.startTime = util.format(this.startTime) +" 00:00:00";
                params.endTime = util.format(this.endTime) +" 23:59:59";
            }

            orderApi.customer_order_my_page(params, data.loadSuccess, data.loadError);
        }
    }

    timeSelected = (startT, endT) => {
        this.startTime = startT;
        this.endTime = endT;
        this.reLoad();
    }

    select = (task, index) => {
        if(task && task.code){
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

    reLoad = () => {
        if (this.ListViewRef) {
            this.ListViewRef.reLoad();
        }
    };
    
    diaLogHide = (data) =>{
        this.currentHideItem = data;
        util.AlertDialog('提示', '是否确认删除订单',this.hideTask);
    }

    hideTask = () =>{
        if (this.currentHideItem) {
            var itemData = this.currentHideItem;
            if (itemData.isCustomerReaded == 0) {
                api.customer_order_set_read(itemData.code, ()=>{
                    MessagePushServiceReceive.messageReq();
                    orderApi.customer_order_hide(itemData.code, this.hideOrderSuccess,this.hideOrderError);
                });
            }else {
                orderApi.customer_order_hide(itemData.code, this.hideOrderSuccess,this.hideOrderError);
            };
        }
    }

    hideOrderSuccess = (status, resultCode, message, data) =>{
        Toast.show('删除成功！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.reLoad();
    }

    hideOrderError = (status, resultCode, message, data) =>{
        Toast.show('删除失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    ///确认收货
    takeComfirmExpress = (data) =>{
        if(data && data.code){
            //操作埋点
            //AnalyticsUtil.eventCount('order_toberec_rec');
            this.comfirmData = data;
            util.AlertDialog("提示","确认收货后将会自动完成订单。",this.takeComfirmExpressM);
        }
    }

    takeComfirmExpressM =()=>{
        if(this.comfirmData && this.comfirmData.code){
            this.setState({status:"loading"});
            api.customer_order_finish(this.comfirmData.code,this.orderSuccess,this.orderError);
        }
    }

    orderSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        DeviceEventEmitter.emit("taskMerchantManage");
        Toast.show('确认收货成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.reLoad();
    }

    orderError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show('确认收货失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    flatListItem=(data)=>{
        var item = data.item;
        let index = data.index;
        return(
            <View style={{paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}}>
                <CustomerOrderItem 
                    key={'da' + item.id} 
                    AnalyticsTypeIMStr={'order_toberec_im'} 
                    ref={(ref)=>{this.refItemArr[index] = ref}} 
                    onPress={()=>{this.select(item, index);}} 
                    data={item} 
                    submitExpress={this.takeComfirmExpress} 
                    showCode={this.showCode} 
                    checkNew={true} hideFunc = {this.diaLogHide} isEnd={true}/>
            </View>
        )
    }

    _keyExtractor=(item, index)=>{
        return "index"+item.id;
    }
    ///展示二维码
    showCode=(data)=>{
        this.setState({comfirmData:data,showQrcode:true});
    }

    closeCode=()=>{
        this.setState({showQrcode:false});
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
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/orderEmpty.png")} emptyBtnText={"刷新"} onErrorPress={this.reLoad} onEmptyPress={this.reLoad} renderContentView={this.renderContentView} />
                {
                    this.state.showQrcode ?
                        <PopupWindow mOpacity={1} visible={this.state.showQrcode} onClose={this.closeCode}>
                            <TouchableOpacity activeOpacity={1} style={[styles.center,styles.middle,styles.padding16,{backgroundColor:"#ffffff",borderRadius:8}]}>
                                <View style={[{backgroundColor:"#ffffff"}]}>
                                    <View style={[styles.padding8,styles.center,styles.middle]}>
                                        <TextView style={[{color:"#323232",fontSize:18}]}>消费二维码</TextView>
                                    </View>
                                    <View style={[styles.paddingTop8,styles.paddingBottom8,styles.paddingRight16,styles.paddingLeft16]}>
                                        <QRCode
                                            value={this.state.comfirmData ? JSON.stringify(this.state.comfirmData.code):"00"}
                                            size={constant.WINDOW.width*0.5}
                                            color="#000000"
                                            backgroundColor="#ffffff"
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
export default CustomerOrderManagerUnTakeTab;