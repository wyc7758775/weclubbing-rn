
import React from 'react';
import {
    Clipboard,
    DeviceEventEmitter,
    Dimensions,
    Image,
    KeyboardAvoidingView,
    ScrollView,
    StyleSheet,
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
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
class WalletSettlementCardHistoryDetail extends NavView {

    constructor(props) {
        super(props);

        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
        }
        this.typeName = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.typeName)
        {
            this.typeName = this.props.navigation.state.params.typeName;
        }

        this.state = {
            status:"content",
            data:this.data,
            selected:0,
            orderdata:null,
            fromUser:null,
            merchantData:null,
        };
    }

    componentDidMount() {
        // if(this.data == null){
        //     if(this.oderData && this.oderData.code){
        //         this.setState({status:'loading'});
        //         api.billout_info(this.oderData.code,this.infoSuccess,this.infoError)
        //     }
        //
        // }

        //如果是礼物，请求接口拿到个人信息
        if(this.data && this.data.relationType && this.data.relationType == "relation_type_gift"){
            if(this.data.relationCode){
                api.giftHistory(this.data.relationCode,(status, resultCode, message, data)=>{
                    this.setState({fromUser:data});
                },(status, resultCode, message, data)=>{
                    console.warn(message, data);
                })
            }
        }else if(this.data && this.data.relationType && this.data.relationType == "relation_type_customer_order"){
            if(this.data.relationCode){
                api.customer_order_fastorder_info(this.data.relationCode,(status, resultCode, message, data)=>{
                    this.setState({orderdata:data});
                },(status, resultCode, message, data)=>{
                    console.warn(message, data);
                })
            }
        }else if(this.data && this.data.relationType && this.data.relationType == "relation_type_merchant_pay"){
            if(this.data.relationCode){
                let params = {};
                params.payCode = this.data.relationCode;
                api.merchant_by_pay_code(params,(status, resultCode, message, data)=>{
                    if(data){
                        this.setState({merchantData:data});
                    }
                },(status, resultCode, message, data)=>{
                    console.warn(message, data);
                })
            }

        }

    }

    componentWillUnmount(){
        // 移除监听
    }

    infoSuccess = (status, resultCode, message, data) =>{
        this.setState({status:'content'});
        if(data){
            this.setState({data:data});
        }
    }

    infoError = (status, resultCode, message, data) =>{
        this.setState({status:'content'});
    }

    submit = () =>{

    }

    copy =()=>{
        if(this.data && this.data.code){
            Clipboard.setString(this.data.code);
            Toast.show('已复制', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    headView = () => {
        let typeTitle = '';
        let currentState = '';
        let toUserNickname = this.state.fromUser && this.state.fromUser.toUserNickname ? this.state.fromUser.toUserNickname : '';
        let fromUserNickname = this.state.fromUser && this.state.fromUser.fromUserNickname? this.state.fromUser.fromUserNickname : '';
        let result = '';
        if (this.data && this.data.relationType){
            if (this.data.relationType == "relation_type_gift"){
                if (this.data.type == 'type_pay'){
                    typeTitle = '打赏-给' + toUserNickname;
                } else {
                    typeTitle = '打赏-来自'+fromUserNickname;
                }
            } else if (this.data.relationType == "relation_type_customer_order"){
                let fromStoreName = this.state.orderdata && this.state.orderdata.onshelfStore && this.state.orderdata.onshelfStore.name ? this.state.orderdata.onshelfStore.name : '';
                let userName = this.state.orderdata && this.state.orderdata.user && this.state.orderdata.user.nickname ? this.state.orderdata.user.nickname : '';
                if (this.data.type == 'type_pay'){
                    typeTitle = '购买-从'+fromStoreName+'买入';
                } else if (this.data.type == 'type_income'){
                    typeTitle = '卖出-给'+userName;
                    if(this.data.status && this.data.status == 5){
                        result = this.data.result;
                    }
                } else if (this.data.type == 'type_refund'){
                    if (this.data.status == 1) {
                        currentState = '待审核';
                    }else if (this.data.status == 2) {
                        currentState = '待结算';
                    }else if (this.data.status == 3) {
                        currentState = '结算中';
                    }else if (this.data.status == 4) {
                        currentState = '已结算';
                    }
                    let storeName = this.state.orderdata &&  this.state.orderdata.store && this.state.orderdata.store.name ? this.state.orderdata.store.name : '';
                    typeTitle = '商家-'+storeName+'-'+currentState;
                }
            }else {
                typeTitle = this.data.summary;
            }
        }

        let imageWidth = Display.w1(40);
        let imageHeight = Display.w1(40);
        let imageRadius = Display.w1(20);
        let imageSource = null;
        let moneyType = '¥';
        if (this.data && this.data.picture && this.data.relationType == "relation_type_customer_order") {
            var imgUrls = JSON.parse(this.data.picture);
            if (imgUrls.illustration && imgUrls.illustration.length > 0) {
                var img = imgUrls.illustration[0];
                imageSource = api.toSource(img);
            }
        }else if (this.data && this.data.picture && this.data.picture.length > 0) {
            imageSource = api.toSource(this.data.picture);
        }else if (this.data && this.data.relationType == "relation_type_gift") {
            imageSource = require('../img/mine/wallet/wallet_gift.png');
            imageWidth = Display.w1(26);
            imageHeight = Display.w1(26);
            imageRadius = Display.w1(0);
        }

        if (this.data && this.data.type == 'type_pay'){
            moneyType = '-¥';
        } else {
            moneyType = '¥';
        }

        let totalAmount = this.data.amount;

        if (this.typeName == '提现记录'){
            imageSource = require('../img/mine/wallet/wallet_yinhangka.png');
            imageWidth = Display.w1(40);
            imageHeight = Display.w1(40);
            imageRadius = Display.w1(20);
            totalAmount = this.data.totalAmount;
            typeTitle = '钱包提现';
        }

        let titleLine = util.titlePayRecord(this.data);

        return (
            <View style={[styles.centerView,{marginTop:Display.w1(15),marginLeft: Display.w1(16),marginRight: Display.w1(16),height:Display.w1(178),backgroundColor:'#ffffff',borderRadius: 12}]}>
                <View style={[styles.absolute,{left:0,bottom:0,backgroundColor:'#F6F6F6',width:Display.w1(8),height:Display.w1(8),borderTopRightRadius:8}]}/>
                <View style={[styles.absolute,{right:0,bottom:0,backgroundColor:'#F6F6F6',width:Display.w1(8),height:Display.w1(8),borderTopLeftRadius:8}]}/>
                <View style={[styles.centerView,{width:Display.w1(40),height:Display.w1(40),borderRadius:Display.w1(20),backgroundColor:'#F4F4F4'}]}>
                    <Image source={imageSource} style={{width:imageWidth,height:imageHeight,borderRadius:imageRadius}}></Image>
                </View>
                <View style={[styles.centerView,{width:Display.w1(260)}]}>
                    <TextView ellipsizeMode={"tail"} numberOfLines={3} style={[styles.fontTitle12,{marginTop:Display.w1(8)}]}>{typeTitle}</TextView>
                </View>
                <TextView style={{fontSize:24,color:"#323232",fontWeight:'400',marginTop:Display.w1(8)}}>{moneyType+util.fen2yuan(totalAmount)}</TextView>
                <TextView style={[styles.fontNomal12]}>{titleLine}</TextView>
                {
                    this.data.status != 2 && this.data.status != 4 ?
                        <TextView numberOfLines ={3} style={[styles.fontRed14,{maxWidth:Display.w1(260),marginTop:Display.w1(8)}]}>{this.data.result}</TextView>
                        :null
                }


            </View>
        );
    }

    renderContentView = () => {
        let productView = this.headView();
        let bianhao = "";
        let typeName = '';
        let typeNameTitle = '';
        let transactionType = util.titlePayRecord(this.data); //交易类型
        let actualPrice = '';
        let currentState = '交易成功';
        if (this.state.fromUser && this.state.fromUser.price) {
            actualPrice = '¥'+ util.fen2yuan(this.state.fromUser.price);
        }
        if (this.data && this.data.relationType){
            if (this.data.relationType == "relation_type_gift"){

                if (this.data.type == 'type_pay'){
                    typeName = '给Ta打赏';
                } else {
                    typeName = '收到打赏';
                }
                typeNameTitle = actualPrice;
            } else if (this.data.relationType == "relation_type_customer_order"){
                typeName = '商品名称';
                typeNameTitle =this.state.orderdata && this.state.orderdata.productName ? this.state.orderdata.productName : '';
                if (this.data.type == 'type_pay'){

                } else if (this.data.type == 'type_income'){

                }else {
                    if (this.data.status == 1) {
                        currentState = '待审核';
                    }else if (this.data.status == 2) {
                        currentState = '待结算';
                    }else if (this.data.status == 3) {
                        currentState = '结算中';
                    }else if (this.data.status == 4) {
                        currentState = '已结算';
                    }
                }
            }else if (this.data.relationType == "relation_type_merchant_pay"){
                typeName = '入驻企业';
                typeNameTitle =  this.state.merchantData && this.state.merchantData.name ? this.state.merchantData.name : '';
                // transactionType = '入驻续费';
            }
        }
        if(this.data && this.data.relationCode){
            bianhao = this.data.relationCode;
        }
        let createday = "";
        if(this.data && this.data.createdTime){
            createday = util.timeChangeDate(this.data.createdTime);
        }
        let typeTime = '支付时间';
        if(this.data){
            if (this.data.type == 'type_pay') {
                typeTime = '支付时间';
            }else if (this.data.type == 'type_income') {
                typeTime = '收入时间';
            }
        }

        let payday = ""
        if(this.data && this.data.tradingTime){
            payday = util.timeChangeDate(this.data.tradingTime);
        }
        let payMode = "";
        if(this.data && this.data.payMode){
            if (this.data.payMode == 'WEIXIN_GZH'){
                payMode = '微信支付';
            }else if (this.data.payMode == 'BANK'){
                payMode = '银联支付';
            }
        }
        let tradingCode = "";
        if(this.data && this.data.code){
            tradingCode = this.data.code;
        }

        if (this.typeName == '提现记录'){
            typeName = '提现银行';
            typeNameTitle = this.data && this.data.bank ? this.data.bank : '';
            transactionType = '提现';
            typeTime = '提现日期';
            if (this.data && this.data.createdTime) {
                payday = util.timeChangeDate(this.data.createdTime);
            }
        }

        if (this.typeName == '红包'){
            transactionType = '红包';
        }

        if (this.data && this.data.relationType && this.data.relationType == "relation_type_group") {
            transactionType = '红包';
        }

        let statusName = "";
        if(this.data && this.data.statusName){
            statusName = this.data.statusName;
        }


        return (
            <View style={currentStyles.container}>
                <ScrollView>
                    {productView}
                    <View style={[{marginTop:Display.w1(2),marginRight:Display.w1(16),marginLeft:Display.w1(16),padding:32,backgroundColor:'#ffffff',borderRadius: 12}]}>
                        <View style={[styles.absolute,{left:0,top:0,backgroundColor:'#F6F6F6',width:Display.w1(8),height:Display.w1(8),borderBottomRightRadius:8}]}/>
                        <View style={[styles.absolute,{right:0,top:0,backgroundColor:'#F6F6F6',width:Display.w1(8),height:Display.w1(8),borderBottomLeftRadius:8}]}/>
                        <View style={[styles.line,styles.middle,styles.paddingTop2]}>
                            <TextView style={[styles.fontNomal14]}>{typeName}</TextView>
                            <TextView ellipsizeMode={"tail"} numberOfLines={3} style={[styles.fontTitle12,{width:Display.w1(200),marginLeft:Display.w1(32)}]}>{typeNameTitle}</TextView>
                        </View>
                        <View style={[styles.line,styles.middle,styles.paddingTop2,{marginTop:Display.w1(8)}]}>
                            <TextView style={[styles.fontNomal14]}>当前状态</TextView>
                            <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontTitle12,{marginLeft:Display.w1(32)}]}>{currentState}</TextView>
                        </View>
                        <View style={[styles.line,styles.middle,styles.paddingTop2,{marginTop:Display.w1(8)}]}>
                            <TextView style={[styles.fontNomal14]}>交易类型</TextView>
                            <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontTitle12,{marginLeft:Display.w1(32)}]}>{transactionType}</TextView>
                        </View>
                        <View style={[styles.line,styles.middle,styles.paddingTop2,{marginTop:Display.w1(8)}]}>
                            <TextView style={[styles.fontNomal14]}>{typeTime}</TextView>
                            <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontTitle12,{marginLeft:Display.w1(32)}]}>{payday}</TextView>
                        </View>
                        {
                            tradingCode != '' ?
                                <View style={[styles.line,styles.middle,styles.paddingTop2,{width:constant.WINDOW.width -Display.w(80),marginTop:Display.w1(8)}]}>
                                    <TextView style={[styles.fontNomal14]}>交易单号</TextView>
                                    <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontTitle12,{marginLeft:Display.w1(32)}]}>{tradingCode}</TextView>
                                </View>
                                :null
                        }
                        {
                            bianhao != '' ?
                                <View style={[styles.line,styles.middle,styles.paddingTop2,{width:constant.WINDOW.width -Display.w(80),marginTop:Display.w1(8)}]}>
                                    <TextView style={[styles.fontNomal14]}>商户单号</TextView>
                                    <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontTitle12,{marginLeft:Display.w1(32)}]}>{bianhao}</TextView>
                                </View>
                                :null
                        }
                        {
                            payMode != ''?
                                <View style={[styles.line,styles.middle,styles.paddingTop2,{marginTop:Display.w1(8)}]}>
                                    <TextView style={[styles.fontNomal14]}>支付方式</TextView>
                                    <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontTitle12,{marginLeft:Display.w1(32)}]}>{payMode}</TextView>
                                </View> : null
                        }
                        {
                            statusName != '' ?
                                <View style={[styles.line,styles.middle,styles.paddingTop2,{marginTop:Display.w1(8)}]}>
                                    <TextView style={[styles.fontNomal14]}>备注</TextView>
                                    <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontTitle12,{marginLeft:Display.w1(62)}]}>{statusName}</TextView>
                                </View> : null
                        }
                        {/*{*/}
                        {/*    this.state.fromUser && this.state.fromUser.nickname?*/}
                        {/*        <View style={[styles.line,styles.middle,styles.paddingTop2,{marginTop:Display.w1(8)}]}>*/}
                        {/*            <TextView style={[styles.fontNomal14]}>打赏人：{this.state.fromUser.nickname}</TextView>*/}
                        {/*        </View>:null*/}
                        {/*}*/}
                    </View>
                </ScrollView>
            </View>
        )
    }


    render() {

        return (
            <View style={currentStyles.container}>
                <TitleBar leftView={this.getBackView()} titleView={this.typeName+'详情'}/>
                <MultiView status={this.state.status}   renderContentView={this.renderContentView}/>
            </View>
        );
    }
}
const currentStyles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        backgroundColor: '#F6F6F6',
    },
    localView: {
        width:screenW,
        height: screenH,
        backgroundColor: '#c43b0b',
    },
    //absView: {
    //    flex: 1,
    //   position: 'absolute',
    //    justifyContent: 'center',
    //    backgroundColor: 'red',
    //   alignSelf: 'center',
    //}

});
export default WalletSettlementCardHistoryDetail;
