import React from 'react';
import {DeviceEventEmitter, Image, ScrollView, TouchableOpacity, View} from "react-native";
import NavView from "./core/NavView";
import TitleBar from "./component/TitleBar";
import MultiView from "./component/multiview";
import styles from "./core/styles";
import util from "./core/util";
import TextView from "./component/TextView";
import Display from "./core/Display";
import Toast from "react-native-root-toast";
import ThirdPartyPayItem from "./thirdpartypay/ThirdPartyPayItem";

class UserThirdPathPay extends NavView {
    constructor(props) {
        super(props);
        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
        }
        this.title = "";
        if (this.props.navigation.state.params && this.props.navigation.state.params.title)
        {
            this.title = this.props.navigation.state.params.title;
        }

        this.type = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.type)
        {
            this.type = this.props.navigation.state.params.type;
        }

        this.payPrice = 0;
        if (this.props.navigation.state.params && this.props.navigation.state.params.payPrice)
        {
            this.payPrice = this.props.navigation.state.params.payPrice;
        }

        this.funcSuccess = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.funcSuccess)
        {
            this.funcSuccess = this.props.navigation.state.params.funcSuccess;
        }

        this.funcError = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.funcError)
        {
            this.funcError = this.props.navigation.state.params.funcError;
        }

        this.state = {
            status:"content",
            data:this.data,
        };
        this.orderNum = null;
    }

    componentDidMount() {
    }
    componentWillUnmount(){
    }
    //支付成功跳转
    checkOrderSuccess = (status, resultCode, message, data) =>{
        if(this.funcSuccess){
            this.funcSuccess(status, resultCode, message, data);
        }
        this.exitView();
    }
    checkOrderError = (status, resultCode, message, data) =>{
        //Toast.show('支付失败，'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        if(this.funcError){
            this.funcError(status, resultCode, message, data);
        }
    }


    submit = () =>{
        let params = this.data;
        if(params){
            if(this.thirdPay && this.payPrice && this.type){
                this.thirdPay.setPrice(util.yuan2fen(this.payPrice));
                this.thirdPay.paySubmit(this.type,params);
            }
        }else{
            //获取不到订单信息
            Toast.show('信息获取错误', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }

    }

    //商品信息item
    productView=()=>{

        return(
            <View style={{margin:Display.w1(15)}}>
                <View style={[styles.centerView,{height:Display.w1(90)}]}>
                    <TextView style={[styles.fontNomal14]}>正在支付</TextView>
                    <TextView style={{fontSize:28,color:"#323232",fontWeight:'400'}}>¥{this.payPrice}</TextView>
                </View>

                <View style={{marginTop:Display.w1(10)}}>
                    <View style={[styles.line,styles.middle,styles.center,{height:Display.w1(24)}]}>
                        <TextView style={[styles.fontDeep18]}>{this.title}</TextView>
                    </View>
                </View>
            </View>

        )


    }

    renderContentView = () => {

        return (
            <View style={[styles.container]}>
                <ScrollView style={{marginBottom:Display.w1(80)}}>
                    <View style={{marginTop:Display.w1(30)}}>
                        {this.productView()}
                        <View style={[styles.centerView,{width:Display.w1(375)}]}>
                            <ThirdPartyPayItem ref={(ref)=>{this.thirdPay = ref;}} routeName={"UserThirdPathPay"} showIcon={false}
                                               successCallback={this.checkOrderSuccess}
                                               errorCallback={this.checkOrderError}
                                               setLoadStatus = {(status)=>{this.setState({status:status})}}
                            />
                        </View>
                    </View>

                </ScrollView>
                <TouchableOpacity onPress={this.submit} style={[styles.absolute,styles.center,styles.middle,{borderRadius:4,marginRight:Display.w1(15),marginLeft:Display.w1(15),bottom:Display.w1(30),height:Display.w1(44),width:Display.w1(345),backgroundColor:global_mainColor.mainColor}]}>
                    <TextView style={[{ fontSize:18,color:"#ffffff",fontWeight:'600',}]}>确认支付</TextView>
                </TouchableOpacity>
            </View>
        )
    }


    render() {

        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"支付订单"}/>
                <MultiView status={this.state.status}   renderContentView={this.renderContentView}/>
            </View>
        );
    }
}
export default UserThirdPathPay;
