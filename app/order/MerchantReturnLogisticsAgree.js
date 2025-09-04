"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {DeviceEventEmitter, Image, TouchableOpacity, View,} from 'react-native';

import api from "../core/api";
import Toast from "react-native-root-toast";
import TitleBar from "../component/TitleBar";
import styles from "../core/styles";
import TextView from "../component/TextView";
import * as Display from "../core/Display";
import MultiView from "../component/multiview";
import constant from "../core/constant";
import NavView from "../core/NavView";
import press from "../core/press";
import util from "../core/util";
import TextArea from "../component/TextArea";
import ScrollView from "../component/scrollview";
import TextInput from "../component/textinput";
import Divider from "../component/Divider";
import ArrowRight from "../component/ArrowRight";
import AddressItem from "../AddressItem";

import AddressView from "../MineAddressView";

//商家同意申请退款页面
class MerchantReturnLogisticsAgree extends NavView {

    constructor(props) {
        super(props);
        this.data = "";
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
        }
        this.state={
            status:"content",
            linkman:"",
            phone:"",
            address:"",
            memo:"",
            XXAddress:"",
            Address:[],
            switchAdrrStatus:true,
            check:false,
            successData:null,
            data:null,
            provinceName:'',
            provinceCode:'',
            cityName:'',
            cityCode:'',
            areaName:'',
            areaCode:'',
            detailAddress:'',
            PCityArea:'',
            areaArr:[],
            areaArrId:[],
        }
    }

    componentDidMount() {
        //新增或保存成功监听
        this.reloadEventl = DeviceEventEmitter.addListener('Haddress',this.reLoad);
        this.reLoad();
    }

    componentWillUnmount(){
        // 移除监听
        this.reloadEventl.remove();
    }

    reLoad = () => {
        this.setState({status:"loading"});
        api.customeraddresslist(this.loadSuccess, this.loadError);
    }

    loadSuccess= (status, resultCode, message, data) => {
        if(data){
            this.setState({data:data});
        }
        this.setState({status:'content'});
    }

    loadError= (status, resultCode, message, data) => {
        Toast.show('获取地址列表失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    }


    /**
     * 提交同意申请
     */
    submit = () =>{
        if(!this.data || !this.data.items[0].afterSale){
            Toast.show('获取不到售后信息，请关闭当前页重试', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (!this.state.address) {
            this.saveAddress();
        }else {
            this.submitAgreeAfterSale();
        }
    }

    submitAgreeAfterSale = (addrData) => {
        console.log(addrData)
        if (addrData) {
            var params = {};
            params.afterSaleCode = this.data.items[0].afterSale.code;
            params.typeCode = "store_agree";
            params.userCode = api.d.user.code;
            var content = {};
            var PCityAreaStr = "";
            if (addrData.provinceName) {
                PCityAreaStr += addrData.provinceName
            }
            if (addrData.cityName) {
                PCityAreaStr += addrData.cityName
            }
            if (addrData.areaName) {
                PCityAreaStr += addrData.areaName
            }
            content.address = PCityAreaStr + (addrData.address ? addrData.address : "");
            content.name = addrData.linkman;
            content.phone = addrData.phone;
            content.content = "";
            params.content = JSON.stringify(content);
            this.setState({status:"loading"});
            api.after_sale_reply(params,this.trackingSuccess,this.trackingError);
        }
    }

    trackingSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content",check:true});
        DeviceEventEmitter.emit("taskMerchantManage");
        Toast.show('提交成功', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
        this.exitView();
    }
    trackingError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show('提交失败'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    // 点击如果传入有回调函数就回调返回地址，不然就进入详情
    touchAddress = (data) =>{
        util.AlertDialog('确认退货地址', '将此地址设为此次退货收货地址，买家会把退货寄送到该地址', ()=>{ this.submitAgreeAfterSale(data); });
    }

    theeditor = (data) => {
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"NewAddress", options:{title:'编辑地址', editorData:data}});
    }

    renderContentView = () => {

        var arr = [];
        let list = this.state.data;
        let length = list ? list.length : 0;
        for (var i = 0; i < length; i++) {
            let item = list[i];
            arr.push(<AddressItem key={'item'+i} onPress={this.touchAddress}  theEditor={this.theeditor} data={item} checkNew={true}/>);
            arr.push(<Divider backgroundColor ={"#eee"} key={'line'+i} height={1}/>);
        }
        return (
            <View style={[styles.container]}>
                <ScrollView style={[styles.container]} scrollEventThrottle={50}>
                    <View style={[{paddingRight:Display.w1(15),paddingLeft:Display.w1(15),marginTop:Display.w1(10)}]}>
                        {arr}
                    </View>
                </ScrollView>

            </View>
        );
    };

    render() {
        var rightView =
            <View>
                <TouchableOpacity
                    onPress={() => {
                        this.openView("NewAddress");
                    }}
                    style={{paddingRight:Display.w1(16)}}
                >
                    <TextView style={{fontSize:14, color:global_mainColor.mainColor}}>新增地址</TextView>
                </TouchableOpacity>
            </View>
        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView="收货地址" rightView={rightView}/>
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        );
    }
}
export default MerchantReturnLogisticsAgree;
