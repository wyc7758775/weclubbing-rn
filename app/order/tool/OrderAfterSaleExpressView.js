import React, {Component} from 'react';
import NavView from "../../core/NavView";
import {Dimensions, Image, TouchableOpacity, View} from "react-native";

import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import api from "../../core/api";
import TextView from "../../component/TextView";
import util from "../../core/util";
import ArrowRight from "../../component/ArrowRight";
import Toast from "react-native-root-toast";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
//订单详情-售后物流控件
class OrderAfterSaleExpressView extends NavView{

    constructor(props) {
        super(props);

        this.state={
            expressDetail:null,
        }

        //当前物流单号
        this.curExpressCode = null;
    }

    static defaultProps = {
        data:null,
    };

    props : {
        data:any,
    };

    componentDidMount() {
        //退货地址信息
        try{

            if(this.props.data && this.props.data.afterSale && this.props.data.afterSale.replys) {
                for (var i = 0; i < this.props.data.afterSale.replys.length; i++) {
                    var item = this.props.data.afterSale.replys[i];
                    //判断是否已经开始物流流程
                    if(item.typeCode == "upload_return_info"){
                        this.lastLogisticsReply = item;
                        if (this.lastLogisticsReply.content) {
                            var content = JSON.parse(this.lastLogisticsReply.content);
                            this.loadExpress(content.content);
                            this.curExpressCode = content.content;
                            break;
                        }
                    }
                }
            }
        }catch (e) {

        }

    }

    componentWillUnmount(){
    }

    componentWillReceiveProps(nextProps) {
        try{
            //退货地址信息
            if(nextProps.data && nextProps.data.afterSale && nextProps.data.afterSale.replys) {
                for (var i = 0; i < nextProps.data.afterSale.replys.length; i++) {
                    var item = nextProps.data.afterSale.replys[i];
                    //判断是否已经开始物流流程
                    if(item.typeCode == "upload_return_info"){
                        this.lastLogisticsReply = item;
                        if (this.lastLogisticsReply.content) {
                            var content = JSON.parse(this.lastLogisticsReply.content);
                            if (this.curExpressCode != content.content) {
                                this.loadExpress(content.content);
                                this.curExpressCode = content.content;
                            }
                            break;
                        }
                    }
                }
            }
        }catch (e) {

        }

    }

    ///获取物流信息
    loadExpress =(code) =>{
        if(code){
            api.tracking_search(code, this.loadExpressSuccess,this.loadExpressError)
        }
    }

    loadExpressSuccess = (status, resultCode, message, data) => {
        console.log('售后物流：', data)
        if(data){
            this.setState({expressDetail:data});
        }
    }

    loadExpressError = (status, resultCode, message, data) => {
    }

    openExpress =(expressCode)=>{
        if(expressCode){
            this.openView("ExpressDetail",{expressCode:expressCode});
        }else{
            Toast.show('暂无物流信息', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    render() {
        if(this.props.data == null || this.props.data == undefined){
            return <View/>;
        }
        
        if (util.getTypeCodeType(this.props.data.productTypeCode) !== 'EntityProduct') {
            return <View/>;
        }

        var detail = "暂无物流信息";

        var expressCode = null;
        var status = "";
        var time = "";

        if(this.state.expressDetail){
            if(this.state.expressDetail.num){
                expressCode = this.state.expressDetail.num;
            }
            if(this.state.expressDetail.list && this.state.expressDetail.list.length>0){
                detail = this.state.expressDetail.list[0].description;
                time = this.state.expressDetail.list[0].time;
            }
            if(this.state.expressDetail.status){
                status = this.state.expressDetail.status;
            }
        }

        //退货地址信息
        var afterSaleInfo = {};
        try{
            if(this.props.data && this.props.data.afterSale && this.props.data.afterSale.replys) {
                for (var i = 0; i < this.props.data.afterSale.replys.length; i++) {
                    var item = this.props.data.afterSale.replys[i];
                    if (item.typeCode == "store_agree") {
                        var contentObj = JSON.parse(item.content);
                        afterSaleInfo.address = contentObj.address ? contentObj.address : '';
                        afterSaleInfo.name = contentObj.name ? contentObj.name : '';
                        afterSaleInfo.phone = contentObj.phone ? contentObj.phone : '';
                    }
                }
            }
        }catch (e) {

        }


        return(
            <View style={{paddingHorizontal:Display.w1(16), width:Display.w1(343), backgroundColor:"#ffffff",borderRadius:12}}>
                {
                    afterSaleInfo ?
                        <View style={[styles.line,styles.middle, {paddingVertical:Display.w1(8)}]}>
                            <View style={[styles.centerView, {minWidth:Display.w1(20), maxWidth:Display.w1(20), borderRadius:Display.w1(20), borderWidth:1, borderColor:'#37424D'}]}>
                                <TextView style={{color:'#37424D', fontSize:12}}>{'退'}</TextView>
                            </View>
                            <View style={[{marginLeft:Display.w1(15), flex:1}]}>
                                <View style={{flex:1}}>
                                    <View style={[styles.editLine]}>
                                        <TextView style={{maxWidth:Display.w1(120), fontSize:14,color:"#323232", fontWeight:'500'}} ellipsizeMode={"tail"} numberOfLines={1}>{afterSaleInfo.name}</TextView>
                                        <TextView style={{maxWidth:Display.w1(120), fontSize:14,color:"#323232", marginLeft:5, fontWeight:'500'}} ellipsizeMode={"tail"} numberOfLines={1}>{afterSaleInfo.phone}</TextView>
                                        <View style={styles.flex}/>
                                        <View style={{backgroundColor:'#f5f5f6', paddingHorizontal:Display.w1(4), borderRadius:20}}>
                                            <TextView style={{fontSize:10,color:"#37424D"}}>退货地址</TextView>
                                        </View>
                                    </View>
                                    <View style={[styles.line, styles.top, {marginTop:Display.w1(8)}]}>
                                        <TextView style={{fontSize:12,color:"#323232", maxWidth:Display.w1(250)}} ellipsizeMode={"tail"} numberOfLines={2}>{afterSaleInfo.address}</TextView>
                                    </View>
                                </View>
                            </View>
                        </View>
                        :null
                }
                <View style={{height:1, backgroundColor:'#EEEEEE'}}/>
                <TouchableOpacity style={[styles.editLine, {paddingVertical:Display.w1(8)}]}
                                  onPress={press.onPress(this.openExpress,expressCode)}
                >
                    <Image source={require("../../img/order/icon_refunds.png")} style={{width:Display.w1(19), height:Display.w1(19)}}></Image>
                    <View style={{width:Display.w1(16)}}></View>
                    <View style={[styles.center,{maxWidth:Display.w1(250)}]}>
                        {/*<TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontDeep14]}>{adrr}</TextView>*/}
                        {/*<TextView style={[styles.fontDeep14]}>{status}</TextView>*/}
                        <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontDeep14]}>{detail}</TextView>
                        {
                            time && time.length > 0 ?
                                <TextView style={[styles.marginTop2,styles.fontNomal12]}>{time}</TextView>
                                :null
                        }
                    </View>
                    <View style={{flex:1}}></View>
                    <ArrowRight/>
                </TouchableOpacity>
            </View>

        )
    }

}

export default OrderAfterSaleExpressView;
