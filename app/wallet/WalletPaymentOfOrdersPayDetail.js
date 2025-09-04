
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
class WalletPaymentOfOrdersPayDetail extends NavView {

    constructor(props) {
        super(props);

        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
        }
        this.state = {
            status:"content",
            data:this.data,
            orderData:null,
            selected:0,
            fromUser:null,
        };
    }

    componentDidMount() {
        if(this.data && this.data.relationType == 'relation_type_customer_order'){
            this.setState({status:'loading'});
            // api.billout_info(this.data.code,this.infoSuccess,this.infoError)
            api.customer_order_info(this.data.relationCode, this.loadOrderSuccess, this.loadOrderError);
        }

        //如果是礼物，请求接口拿到个人信息
        if(this.data && this.data.relationType && this.data.relationType.code == "relation_type_gift"){
            if(this.data.relation && this.data.relation.fromUserId){
                api.personalInfo(this.data.relation.fromUserId,(status, resultCode, message, data)=>{
                    this.setState({fromUser:data});
                },()=>{

                })
            }

        }
    }

    componentWillUnmount(){
        // 移除监听
    }

    loadOrderSuccess = (status, resultCode, message, data) => {
        console.log('订单详情：', data)
        if (data) {
            this.setState({ orderData: data, status: "content"});
        } else {
            this.setState({ status: "content" });
        }
    }

    loadOrderError = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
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
        if(this.state.data){
            let bianhao = '';
            if(this.state.data.relationType && this.state.data.relationType == "relation_type_customer_order"){
                bianhao = this.state.data.relationCode;
            }else if(this.state.data.code){
                bianhao = this.state.data.code;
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
        var detail = "";
        var image = '';
        let orTotalPrice = 0;
        var coupons = null;
        var carriage = 0;
        var num = 1;

        if(this.state.data && this.state.data.summary){
            title = this.state.data.summary;
        }
        var taskType = ""
        if(this.state.data && this.state.data.relationType){
            taskType = this.state.data.relationType;
        }

        // batchNum == demand_extend 不显示订单了
        var batchNum = "";
        if(this.state.data && this.state.data.batchNum){
            batchNum = this.state.data.batchNum;
        }

        if (taskType == "relation_type_customer_order" && this.state.data) {

            if(this.state.data.picture){
                try{
                    var imgUrls = JSON.parse(this.state.data.picture);
                    if (imgUrls.illustration && imgUrls.illustration.length > 0) {
                        var img = imgUrls.illustration[0];
                        image = api.toSource(img);
                    }
                }catch (e) {

                }
            }
        }else if (this.state.data && this.state.data.picture && this.state.data.picture.length > 0) {
            image = api.toSource(this.state.data.picture);
        }
        if(this.state.data && this.state.data.amount){
            price = util.fen2yuan(this.state.data.amount, true);
        }

        if(taskType == "relation_type_customer_order" && this.state.data && this.state.data.relation){

            if(this.state.data.relation.price){
                price = util.fen2yuan(this.state.data.relation.price*this.state.data.relation.num);
            }

            if(this.state.data.relation.productDescription){
                detail = this.state.data.relation.productDescription;
            }

            if(this.state.data.relation.price && this.state.data.relation.num && this.state.data.relation.totalPrice){
                coupons =  util.fen2yuan(this.state.data.relation.price*this.state.data.relation.num-this.state.data.relation.totalPrice);
            }

            if(this.state.data.relation && this.state.data.relation.num){
                num = this.state.data.relation.num;
            }

            // if (card.bank) {
            //     bankIcon = BankCardSourceConfig.getBankIcon(card.bank);
            // }
        }

        if(this.state.orderData){
            carriage = this.state.orderData.carriage
            orTotalPrice = this.state.orderData.totalPrice;
        }

        var payResult = false;
        if(this.state.data && this.state.data.status && this.state.data.status != 5){
            payResult = true
        }

        var result = "";
        if(this.state.data && this.state.data.statusName){
            result = this.state.data.statusName
        }

        var resultDetail = "";
        if(this.state.data && this.state.data.result){
            resultDetail = this.state.data.result;
        }

        var jiesuan = 0;
        if(this.state.data && this.state.data.amount){
            jiesuan = this.state.data.amount;
        }

        var name = "银行卡";
        var cardNum = "1234";
        var status = -1;
        if(this.oderData){
            name = this.oderData.bank ? this.oderData.bank:"银行卡";
            cardNum = this.oderData.bankCard ? this.oderData.bankCard:"1234";
            if(cardNum.length>4){
                cardNum = cardNum.substring(cardNum.length-4);
            }
            status = this.oderData.status;
        }


        return(
            <View style={{marginTop:Display.w1(15),marginBottom:Display.w1(15)}}>
                <View style={[styles.centerView,{marginRight:Display.w1(15),marginLeft:Display.w1(15),marginBottom:Display.w1(15)}]}>
                    {
                        payResult ?
                            <TextView style={[styles.fontNomal14]}>{result}</TextView>:
                            <TextView style={[styles.fontRed14]}>{result}</TextView>
                    }
                    <TextView style={{fontSize:28,color:"#323232",fontWeight:'400'}}>¥{util.fen2yuan(jiesuan, true)}</TextView>
                    {
                        !payResult ?
                            <TextView style={[styles.fontRed14]}>{resultDetail}</TextView>:null
                    }
                </View>


                {
                    batchNum != "demand_extend" ?
                        <View>
                            <Divider height={Display.w1(10)} backgroundColor={"#f4f4f4"}/>
                            <TouchableOpacity  activeOpacity={0.9}  style={[{
                                backgroundColor:"#ffffff",height:Display.w1(90),marginTop:Display.w1(15),marginRight:Display.w1(15),marginLeft:Display.w1(15)
                            }]}>
                                <View style={[{backgroundColor:"#ffffff"}]} >
                                    <View style={[styles.line,{height:Display.w1(90)}]}>
                                        <View style={[styles.marginRight8]}>
                                            <ImageCache width={Display.w1(90)} height={Display.w1(90)} borderRadius={2} source={image}/>
                                        </View>
                                        <View style={[styles.flex]}>
                                            <View style={[styles.line]}>
                                                <View style={{flex:1}}>
                                                    <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontTitle16]}>{title}</TextView>
                                                </View>
                                                <TextView style={[styles.fontDeep14]}>¥{price}</TextView>
                                            </View>
                                            {
                                                taskType == "relation_type_customer_order" ?
                                                    <View style={[styles.line,styles.paddingTop6]}>
                                                        <View style={{width:Display.w1(200)}}>
                                                            <TextView ellipsizeMode={"tail"} numberOfLines={2} style={[styles.fontLight14]}>{detail}</TextView>
                                                        </View>
                                                        <View style={{flex:1}}></View>
                                                        <TextView style={[styles.fontNomal12]}>x{num}</TextView>
                                                    </View>:null
                                            }

                                        </View>
                                    </View>
                                </View>
                            </TouchableOpacity>
                            {
                                taskType == "relation_type_customer_order" ?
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
                                        {
                                            carriage ?
                                                <View style={[styles.line,styles.middle,{height:Display.w1(24)}]}>
                                                    <View style={{flex:1}}>
                                                        <TextView style={[styles.fontNomal14]}>运费(快递)</TextView>
                                                    </View>
                                                    <TextView style={[styles.fontNomal14]}>¥{util.fen2yuan(carriage)}</TextView>
                                                </View>
                                                :null
                                        }
                                        {
                                            coupons > 0?
                                                <View style={[styles.line,styles.middle,{height:Display.w1(24)}]}>
                                                    <View style={{flex:1}}>
                                                        <TextView style={[styles.fontNomal14]}>优惠券折扣</TextView>
                                                    </View>
                                                    <TextView style={[styles.fontNomal14]}>¥{coupons}</TextView>
                                                </View>:null
                                        }
                                    </View>:null
                            }
                        </View>:
                        <View style={[styles.line,styles.middle,styles.center,{flex:1,margin:Display.w1(10)}]}>
                            <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontDeep16]}>{title}</TextView>
                        </View>
                }
            </View>
        )
    }

    renderContentView = () => {
        var productView = this.productView();
        var bianhao = "";
        if(this.state.data && this.state.data.relationType == "relation_type_customer_order"){
            bianhao = this.state.data.relationCode;
        }
        var createday = "";
        if(this.state.data && this.state.data.createdTime){
            createday = util.timeChangeDate(this.state.data.createdTime);
        }
        return (
            <View style={[styles.container]}>
                <ScrollView>
                    {productView}
                    <Divider height={Display.w1(10)} backgroundColor={"#f4f4f4"}/>
                    <View style={{marginTop:Display.w1(20),marginRight:Display.w1(15),marginLeft:Display.w1(15)}}>
                        {
                            this.state.data && this.state.data.relationType == "relation_type_customer_order" ?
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
                            <TextView style={[styles.fontNomal14]}>创建日期：{createday}</TextView>
                        </View>
                        {/*<View style={[styles.line,styles.middle,styles.paddingTop2]}>*/}
                            {/*<TextView style={[styles.fontNomal14]}>付款日期：</TextView>*/}
                        {/*</View>*/}
                        {
                            this.state.fromUser && this.state.fromUser.nickname?
                                <View style={[styles.line,styles.middle,styles.paddingTop2]}>
                                    <TextView style={[styles.fontNomal14]}>打赏人：{this.state.fromUser.nickname}</TextView>
                                </View>:null
                        }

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
export default WalletPaymentOfOrdersPayDetail;
