import NavView from "../core/NavView";
import TextView from "../component/TextView";
import React from 'react';
import MultiView from "../component/multiview/index";
import {View, DeviceEventEmitter, TouchableOpacity} from "react-native";
import styles from "../core/styles";
import orderApi from "./services/orderApi";
import Toast from "react-native-root-toast";
import Display from "../core/Display";
import util from "../core/util";
import CustomerOrderItem from "./CustomerOrderItem";
import FooterView from "../component/FooterView";
import constant from "../core/constant";
import PopupWindow from "../component/PopupWindow";
import QRCode from 'react-native-qrcode-svg';
import ListView from "./ListView";
import OrderTimeSelectBar from "./tool/OrderTimeSelectBar";

class CustomerOrderManagerUnUsedTab extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            status:"content",
            showQrcode:false,
            comfirmData:null,
        };

        this.startTime = null;
        this.endTime = null;
    }

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    reLoad = (e) => {
        if (this.ListViewRef) {
            this.ListViewRef.reLoad();
        }
    };

    loadApi = (data) => {
        if (data) {
            var params = {};
            params.statuses = JSON.stringify([2]);
            params.typeCodes = JSON.stringify(["service", "logistics", "deposit", 'estate']);
            params.addressTypes = JSON.stringify(["merchant", "none"]);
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

    ///确认收货
    takeComfirmExpress = (data) =>{
        if(data && data.code){
            this.comfirmData = data;
            util.AlertDialog("提示","确认收货后将会自动完成订单。",this.takeComfirmExpressM);
        }
    }
    takeComfirmExpressM =()=>{
        if(this.comfirmData && this.comfirmData.code){
            this.setState({status:"loading"});
            orderApi.customer_order_finish(this.comfirmData.code,this.orderSuccess,this.orderError);
        }
    }

    orderSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        //DeviceEventEmitter.emit("taskMerchantManage");
        Toast.show('确认收货成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.reLoad();
    }

    orderError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show('确认收货失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    flatListItem=(data)=>{
        var item = data.item;
        return(
            <View style={{paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}}>
                <CustomerOrderItem key={'da' + item.id} AnalyticsTypeIMStr={'order_tobeused_im'} data={item} showUnRead={false} submitExpress={this.takeComfirmExpress} showCode={this.showCode} checkNew={true} isEnd={true}/>
            </View>
        )


    }

    footView=()=>{
        return(
            <FooterView ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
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
                                            ecl='H'
                                            backgroundColor="#ffffff"
                                        >
                                        </QRCode>
                                    </View>
                                    <View style={[styles.padding8,styles.center,styles.middle]}>
                                        <TextView style={[styles.fontDeep16]}>{this.state.comfirmData ? this.state.comfirmData.code:""}</TextView>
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
export default CustomerOrderManagerUnUsedTab;
