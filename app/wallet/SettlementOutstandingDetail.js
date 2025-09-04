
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
import ImageCache from '../component/ImageCache'
import {getUserOrderDetail} from "../pages/OrderManage/apis";

class SettlementOutstandingDetail extends NavView {

    constructor(props) {
        super(props);

        let data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            data = this.props.navigation.state.params.data;
        }
        this.state = {
            status:"content",
            data:data,
            orderData:null,
            selected:0,
            fromUser:null,
        };
    }

    componentDidMount() {
        if(this.state.data && this.state.data.relationCode){
            this.setState({status:'loading'});
            api.customer_order_info(this.state.data.relationCode, this.loadOrderSuccess, this.loadOrderError);
        }
    }

    componentWillUnmount(){
        // 移除监听
    }

    loadOrderSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({ orderData: data, status: "content"});
        } else {
            this.setState({ status: "content" });
        }
    }

    loadOrderError = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
    }

    copy =()=>{
        if(this.state.data){
            let bianhao = '';
            if(this.state.data.relationCode){
                bianhao = this.state.data.relationCode;
            }
            if(bianhao){
                Clipboard.setString(bianhao);
                Toast.show('已复制', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        }
    }

    //商品信息item
    productView=()=>{

        var title = "";
        var price = "";
        var description = "";
        var image = "";
        var memo = "";
        let orTotalPrice = 0;
        var coupons = null;
        var carriage = 0;
        var num = 1;

        if(this.state.data && this.state.data.summary){
            title = this.state.data.summary;
        }

        if(this.state.data && this.state.data.productUrl){
            image = this.state.data.productUrl;
        }
        if(this.state.data && this.state.data.memo){
            memo = this.state.data.memo;
        }
        var jiesuan = 0;
        if(this.state.data && this.state.data.amount){
            jiesuan = this.state.data.amount;
        }
        let skuName = "默认";
        if (this.state.orderData) {
            if (this.state.orderData.skuName) {
                skuName = this.state.orderData.skuName;
            }
            orTotalPrice = this.state.orderData.totalPrice;
            num = this.state.orderData.num;
            price = util.fen2yuan(this.state.orderData.price, true);
            if (this.state.orderData.variables) {
                for (var i = 0; i < this.state.orderData.variables.length; i++) {
                    if (this.state.orderData.variables[i].keyName == 'event_title') {
                        title = this.state.orderData.variables[i].value;
                    }
                    if (this.state.orderData.variables[i].keyName == 'event_description') {
                        description = this.state.orderData.variables[i].value;
                    }
                    if (this.state.orderData.variables[i].keyName == 'event_filejson') {
                        var fileJson = this.state.orderData.variables[i].value
                        var file = util.jsonParse(fileJson);
                        if (file && file.illustration) {
                            image = api.toSource(file.illustration[0]);
                        }
                    }
                }
            }
        }

        return(
            <View style={{marginTop:Display.w1(15),marginBottom:Display.w1(15)}}>
                <View style={[styles.centerView,{marginRight:Display.w1(15),marginLeft:Display.w1(15),marginBottom:Display.w1(15)}]}>
                    <TextView style={[styles.fontNomal14]}>{memo}</TextView>
                    <TextView style={{fontSize:28,color:"#323232",fontWeight:'400'}}>¥{util.fen2yuan(jiesuan, true)}</TextView>
                </View>
                <View>
                    <Divider height={Display.w1(10)} backgroundColor={"#f4f4f4"}/>
                    <TouchableOpacity  activeOpacity={0.9}  style={[{
                        backgroundColor:"#ffffff", marginTop:Display.w1(15), marginRight:Display.w1(15), marginLeft:Display.w1(15),
                    }]}>
                        <View style={[{backgroundColor:"#ffffff"}]} >
                            <View style={[styles.editLine]}>
                                <ImageCache width={Display.w1(90)} height={Display.w1(90)} borderRadius={2} source={image}/>
                                <View style={{marginLeft:Display.w1(15), flex:1}}>
                                    <View style={[styles.editLine]}>
                                        <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontTitle16, {width:Display.w1(200)}]}>{title}</TextView>
                                        <View style={{flex:1}}/>
                                        <TextView style={[styles.fontDeep14]}>¥{price}</TextView>
                                    </View>
                                    <TextView ellipsizeMode={"tail"} numberOfLines={3} style={[styles.fontLight14, {width:Display.w1(200)}]}>{description}</TextView>
                                    <View style={{flex:1}}/>
                                    <View style={[styles.editLine, {marginTop:Display.w1(6)}]}>
                                        <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontLight14, {width:Display.w1(200)}]}>{skuName}</TextView>
                                        <View style={{flex:1}}/>
                                        <TextView style={[styles.fontNomal12]}>x{num}</TextView>
                                    </View>
                                </View>
                            </View>
                        </View>
                    </TouchableOpacity>
                    <View style={{marginTop:Display.w1(10),marginRight:Display.w1(15),marginLeft:Display.w1(15)}}>
                        {
                            orTotalPrice ?
                                <View style={[styles.line,styles.middle,{height:Display.w1(24)}]}>
                                    <View style={{flex:1}}>
                                        <TextView style={[styles.fontNomal14]}>商品总价</TextView>
                                    </View>
                                    <TextView style={[styles.fontNomal14]}>¥{util.fen2yuan(orTotalPrice)}</TextView>
                                </View>
                                :null
                        }
                    </View>
                </View>
            </View>
        )
    }

    renderContentView = () => {
        var productView = this.productView();
        var bianhao = "";
        if(this.state.data && this.state.data.relationCode){
            bianhao = this.state.data.relationCode;
        }
        var createdTime = "";
        if(this.state.data && this.state.data.createdTime){
            createdTime = util.timeChangeDate(this.state.data.createdTime);
        }
        return (
            <View style={[styles.container]}>
                <ScrollView>
                    {productView}
                    <Divider height={Display.w1(10)} backgroundColor={"#f4f4f4"}/>
                    <View style={{marginTop:Display.w1(20),marginRight:Display.w1(15),marginLeft:Display.w1(15)}}>
                        {
                            bianhao ?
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
                                :null
                        }
                        <View style={[styles.line,styles.middle,styles.paddingTop2]}>
                            <TextView style={[styles.fontNomal14]}>下单日期：{createdTime}</TextView>
                        </View>
                    </View>
                </ScrollView>
            </View>
        )
    }


    render() {

        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"未到账金额详情"}/>
                <MultiView status={this.state.status}   renderContentView={this.renderContentView}/>
            </View>
        );
    }
}
export default SettlementOutstandingDetail;
