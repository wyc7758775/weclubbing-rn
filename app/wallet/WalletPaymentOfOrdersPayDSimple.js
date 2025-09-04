
import React from 'react';
import {
    Clipboard,
    DeviceEventEmitter,
    Image,
    KeyboardAvoidingView,
    ScrollView,
    TouchableOpacity,
    View
} from "react-native";
import NavView from "../core/NavView";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import styles from "../core/styles";
import util from "../core/util";
import api from "../core/api";
import Divider from "../component/Divider";
import TextView from "../component/TextView";
import press from "../core/press";
import Display from "../core/Display";
import constant from "../core/constant";
import Toast from "react-native-root-toast";
class WalletPaymentOfOrdersPayDSimple extends NavView {

    constructor(props) {
        super(props);

        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
        }

        this.oderData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.oderData)
        {
            this.oderData = this.props.navigation.state.params.oderData;
        }


        this.state = {
            status:"content",
            data:this.data,
            oderData:this.oderData,
            selected:0,
        };
    }

    componentDidMount() {
    }

    componentWillUnmount(){
        // 移除监听
    }


    copy =()=>{
        if(this.state.oderData && this.state.oderData.code){
            Clipboard.setString(this.state.oderData.code);
            Toast.show('已复制', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    //商品信息item
    productView=()=>{

        var payResult = false;
        if(this.state.oderData && (this.state.oderData.status == 4 || this.state.oderData.status == 2)){
            payResult = true
        }

        var result = "";
        if(this.state.oderData && this.state.oderData.statusName){
            result = this.state.oderData.statusName
        }

        var resultDetail = "";
        if(this.state.oderData && this.state.oderData.result){
            resultDetail = this.state.oderData.result
        }

        var jiesuan = 0;
        if(this.state.oderData && this.state.oderData.amountYuan){
            jiesuan = this.state.oderData.amountYuan;
        }


        return(
            <View style={{marginTop:Display.w1(15),marginBottom:Display.w1(15)}}>
                <View style={[styles.centerView,{marginRight:Display.w1(15),marginLeft:Display.w1(15),marginBottom:Display.w1(15)}]}>
                    {
                        payResult ?
                            <TextView style={[styles.fontNomal14]}>{result}</TextView>:
                            <TextView style={[styles.fontRed14]}>{result}</TextView>
                    }
                    <TextView style={{fontSize:28,color:"#323232",fontWeight:'400'}}>￥{jiesuan}</TextView>
                    {
                        !payResult ?
                            <TextView style={[styles.fontRed14]}>{resultDetail}</TextView>:null
                    }
                </View>
            </View>

        )


    }

    renderContentView = () => {
        var productView = this.productView();
        var bianhao = "";
        if(this.oderData && this.oderData.code){
            bianhao = this.oderData.code;
        }
        var createday = "";
        if(this.oderData && this.oderData.createdTime){
            createday = util.timeChangeDate(this.state.oderData.createdTime);
        }
        var payday = ""
        if(this.oderData && this.oderData.modifiedTime){
            payday = util.timeChangeDate(this.state.oderData.modifiedTime);
        }
        return (
            <View style={[styles.container]}>
                <ScrollView>
                    {productView}
                    <Divider height={Display.w1(10)} backgroundColor={"#f4f4f4"}/>
                    <View style={{marginTop:Display.w1(20),marginRight:Display.w1(15),marginLeft:Display.w1(15)}}>

                        <View style={[styles.line,styles.middle,styles.paddingTop2,{width:constant.WINDOW.width -Display.w(80)}]}>
                            <TextView style={[styles.fontNomal14]}>订单编号：{bianhao}</TextView>
                            <View style={{flex:1}}></View>
                            <TouchableOpacity onPress={this.copy} style={[styles.line,styles.middle,styles.center,{width:Display.w1(40),height:Display.w1(20)
                                ,borderRadius: 2,
                                backgroundColor: "#ffffff",
                                borderStyle: "solid",
                                borderWidth: 1,
                                borderColor: "#C0C0C0"}]}>
                                <TextView style={[styles.fontNomal14]}>复制</TextView>
                            </TouchableOpacity>
                        </View>
                        <View style={[styles.line,styles.middle,styles.paddingTop2]}>
                            <TextView style={[styles.fontNomal14]}>创建日期：{createday}</TextView>
                        </View>
                        <View style={[styles.line,styles.middle,styles.paddingTop2]}>
                            <TextView style={[styles.fontNomal14]}>付款日期：{payday}</TextView>
                        </View>

                    </View>

                </ScrollView>
            </View>
        )
    }


    render() {

        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"详情"}/>
                <MultiView status={this.state.status}   renderContentView={this.renderContentView}/>
            </View>
        );
    }
}
export default WalletPaymentOfOrdersPayDSimple;