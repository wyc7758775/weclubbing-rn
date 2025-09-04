
import React from 'react';
import {Image, ScrollView, View} from "react-native";
import NavView from "../core/NavView";
import MultiView from "../component/multiview";
import styles from "../core/styles";
import ComponentSettlementItem from "./ComponentSettlementItem";
import Display from "../core/Display";
import TextView from "../component/TextView";
import Divider from "../component/Divider";
import TitleBar from "../component/TitleBar";
import util from "../core/util";
import WalletPaymentOfOrdersPayDetail from "./WalletPaymentOfOrdersPayDetail";
class WalletSettlementCardDetail extends NavView {

    constructor(props) {
        super(props);
        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
        }

        this.state = {
            status:"content",
            data:null,
            selected:0,
        };
    }

    componentDidMount() {
    }

    componentWillUnmount(){
        // 移除监听
    }

    renderContentView = () => {
        if(this.data == null){
            return;
        }
        var arr = [];
        if(this.data && this.data.settlements){
            arr = this.data.settlements;
        }
        var views = [];
        for(var i = 0;i<arr.length;i++){
            views.push(
                <ComponentSettlementItem onPress={(data)=>{this.openView("WalletPaymentOfOrdersPayDetail",{data:data})}} data={arr[i]} key={"stm"+i}/>
            )
        }
        var num = 0;
        if(this.data && this.data.settlements){
            num = this.data.settlements.length;
        }

        var status = -1;
        if(this.data){
            status = this.data.status;
        }

        var result = ""
        if(this.data && this.data.result){
            result = this.data.result;
        }

        var name = this.data.bank ? this.data.bank:"银行卡";
        var cardNum = this.data.bankCard;
        if(cardNum.length>4){
            cardNum = cardNum.substring(cardNum.length-4);
        }
        var realMoney = 0
        if(this.data && this.data.realAmountYuan){
            realMoney = this.data.realAmountYuan;
        }
        var serviceAmountYuan = 0
        if(this.data && this.data.serviceAmountYuan){
            serviceAmountYuan = this.data.serviceAmountYuan;
        }

        var modifiedTime =""
        if(this.data && this.data.modifiedTime){
            modifiedTime = util.timeChangeDate(this.data.modifiedTime);
        }


        return (
            <View style={[styles.container]}>
                <View style={[{margin:Display.w1(15)}]}>
                    <View style={[styles.line,styles.middle]}>
                        <View style={[styles.line,styles.middle,{flex:1}]}>
                            <TextView style={[styles.fontDeep16]}>共计{num}笔结算提现</TextView>
                        </View>
                        {
                            status == 2 ?
                                <TextView style={[styles.fontNomal12]}>{result}</TextView>:
                                <TextView style={[styles.fontRed12]}>{result}</TextView>
                        }

                    </View>
                    <View style={[styles.line,styles.middle]}>
                        <View style={[styles.line,styles.middle,{flex:1}]}>
                            <TextView style={[styles.fontBlue14]}>{name+"("+cardNum+")"}</TextView>
                        </View>
                        <TextView style={{fontSize:20,color:"#323232",fontWeight:'200'}}>￥{realMoney}</TextView>
                    </View>
                    <View style={[styles.line,styles.middle]}>
                        <View style={[styles.line,styles.middle,{flex:1}]}>
                            <TextView style={[styles.fontNomal12]}>{modifiedTime}</TextView>
                        </View>
                        <TextView style={[styles.fontNomal12]}>手续费{serviceAmountYuan}</TextView>
                    </View>
                </View>
                <Divider height={Display.w1(10)} backgroundColor={"#f4f4f4"}/>
                <ScrollView>
                    {
                        views
                    }
                </ScrollView>

            </View>
        )
    }


    render() {

        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"提现详情"}/>
                <MultiView status={this.state.status}   renderContentView={this.renderContentView}/>
            </View>
        );
    }
}
export default WalletSettlementCardDetail;