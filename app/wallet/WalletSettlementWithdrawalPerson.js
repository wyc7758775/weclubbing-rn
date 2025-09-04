
import React from 'react';
import {DeviceEventEmitter, Image, ScrollView, TouchableOpacity, View} from "react-native";
import NavView from "../core/NavView";
import MultiView from "../component/multiview";
import styles from "../core/styles";
import ComponentSettlementItem from "./ComponentSettlementItem";
import constant from "../core/constant";
import Toast from "react-native-root-toast";
import TextView from "../component/TextView";
import Divider from "../component/Divider";
import Display from "../core/Display";
import api from "../core/api";
import * as util from "../core/util";
class WalletSettlementWithdrawalPerson extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            status:"content",
            data:[],
            selects:{},
            selected:false,
            cardList:[],
        };
    }

    componentDidMount() {
        this.listenerBankCard = DeviceEventEmitter.addListener('bankCardReload',this.loadList);
        this.setState({status:"loading"});
        //获取待出账商家列表
        var params = {};
        params.waitingStatus = true;
        params.role = "user";
        api.settlement_list(params,this.settleListSuccess,this.settleListError);
        this.loadList();
    }

    componentWillUnmount(){
        // 移除监听
        this.listenerBankCard.remove();
    }

    loadList =()=>{
        var params = {};
        params.waitingStatus = true;
        api.settlement_list(params,this.settleListSuccess,this.settleListError);
        api.bankerCard_list(this.loadUListSuccess,this.loadUListError);
    }

    loadUListSuccess = (status, resultCode, message, data) => {
        if(data){
            var arr = this.state.cardList;
            for(var i = 0;i<data.length;i++){
                arr.push(data[i]);
            }
            this.setState({cardList:arr});
        }
    };
    loadUListError = (status, resultCode, message, data) => {
    };

    settleListSuccess =(status, resultCode, message, data)=>{
        if(data){
            var arr = data;
            for(var i = 0;i<arr.length;i++){
                if(this.state.selects[arr[i].code] != null && this.state.selects[arr[i].code] != undefined){
                    arr[i].isSlected = this.state.selects[arr[i].code];
                }else{
                    arr[i].isSlected = false;
                }
            }
            this.setState({data:arr,status:"content"});
        }else{
            this.setState({status:"content"});
        }
    }
    settleListError =(status, resultCode, message, data)=>{
        this.setState({status:"content"});
        Toast.show('获取列表失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    onSelect =(data)=>{
        if(data && data.code){
            var slts = this.state.selects;
            if(slts[data.code] !=null && slts[data.code] != undefined){
                slts[data.code] = !slts[data.code];
            }else{
                slts[data.code] = true;
            }

            //判断是否都是全选了
            var selected = true;
            var arr = this.state.data;
            for(var i=0;i<arr.length;i++){
                if(!this.state.selects[arr[i].code]){
                    selected = false;
                    break;
                }
            }
            this.setState({selects:slts,selected:selected});
        }
    }

    selectAll = () =>{
        var arr = this.state.data;
        if(arr.length>0){
            if(this.state.selected){
                var selects = {}
                for(var i=0;i<arr.length;i++){
                    selects[arr[i].code] = false;
                }
                this.setState({selected:false,selects:selects});
            }else{
                var selects = {}
                for(var i=0;i<arr.length;i++){
                    selects[arr[i].code] = true;
                }
                this.setState({selected:true,selects:selects});
            }
        }else{
            Toast.show('没有可供选择的提现订单！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }

    }

    settlement =()=>{
        var arr = this.state.data;
        var total = 0;
        var data = [];
        for(var i=0;i<arr.length;i++){
            if(this.state.selects[arr[i].code]){
                data.push(arr[i]);
                total = total + parseFloat(arr[i].amountYuan);
            }
        }
        if(data.length>0){
            if(total>=10){
                if(this.state.cardList && this.state.cardList.length>0){
                    this.openView("WalletCashWthdrawal",{data:data,type:"order"});
                }else{
                    util.AlertDialog("提示","您还未绑定银行卡，请先绑定银行卡后再提现",
                        ()=>{this.openView("WalletBankCardNew")});
                }
            }else{
                Toast.show('单次提现需大于10元！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        }else{
            Toast.show('请选择需要提现的订单！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }


    }


    renderContentView = () => {
        var arr = this.state.data;
        var total = 0;
        var selectedTotal = 0;
        for(var i = 0;i<arr.length;i++){
            if(this.state.selects[arr[i].code] !=null && this.state.selects[arr[i].code] != undefined){
                arr[i].isSlected = this.state.selects[arr[i].code];

            }else{
                arr[i].isSlected = false;
            }
            if(arr[i].isSlected){
                selectedTotal = selectedTotal + parseFloat(arr[i].amountYuan);
            }
            total = total + parseFloat(arr[i].amountYuan);

        }

        var views = [];
        for(var i = 0;i<arr.length;i++){
            views.push(
                <ComponentSettlementItem data={arr[i]} onPress={this.onSelect} isEdit={true}  key={"stm"+i}/>
            )
        }

        return (
            <View style={[styles.container]}>
                <ScrollView style={{marginBottom:Display.w1(50)}}>
                    {
                        views
                    }
                </ScrollView>
                <View style={[styles.absolute,{bottom:0,height:Display.w1(48),width:constant.WINDOW.width}]}>
                    <Divider backgroundColor={"#f4f4f4"}/>
                    <View style={[styles.line,styles.middle,{marginLeft:Display.w1(15),marginRight:Display.w1(15),height:Display.w1(48)-1}]}>
                        <TouchableOpacity onPress={this.selectAll} style={[styles.line,styles.middle,{flex:1}]}>
                            <View style={[styles.center,styles.middle,{width:Display.w1(20)}]}>
                                <Image source={this.state.selected ? require("../img/mine/wallet/select.png"):require("../img/message/dot_select.png")} style={{width:Display.w1(12),height:Display.w1(12)}}></Image>
                            </View>
                            <TextView style={[styles.fontNomal12]}>全选</TextView>
                            <View style={{flex:1}}></View>
                        </TouchableOpacity>

                        <View style={[styles.line,styles.middle]}>
                            <TextView style={[styles.fontNomal12]}>总计:￥{total.toFixed(2)}</TextView>
                        </View>
                        <View style={[styles.line,styles.middle,{margin:Display.w1(10)}]}>
                            <TextView style={[styles.fontDeep14]}>已选:</TextView>
                            <TextView style={[styles.fontRed12]}>￥{selectedTotal.toFixed(2)}</TextView>
                        </View>
                        <TouchableOpacity onPress={this.settlement} style={[styles.center,styles.middle,{backgroundColor:global_mainColor.mainColor,borderRadius:3,width:Display.w1(80),height:Display.w1(28),
                            shadowColor: "rgba(60, 177, 245, 0.5)",
                            shadowOffset: {
                                width: 1,
                                height: 2
                            },}]}>
                            <TextView style={{ fontSize:14,color:"#ffffff",fontWeight:'600',}}>结算提现</TextView>
                        </TouchableOpacity>
                    </View>


                </View>
            </View>
        )
    }


    render() {

        return (
            <View style={[styles.container]}>
                <MultiView status={this.state.status}   renderContentView={this.renderContentView}/>
            </View>
        );
    }
}
export default WalletSettlementWithdrawalPerson;