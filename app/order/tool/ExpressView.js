import React, {Component} from 'react';
import NavView from "../../core/NavView";
import {Dimensions, Image, TouchableOpacity, View} from "react-native";

import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import util from "../../core/util";
import ArrowRight from "../../component/ArrowRight";
import Toast from "react-native-root-toast";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
//订单详情-物流控件
class ExpressView extends NavView{

    constructor(props) {
        super(props);

        this.state={
        }
    }

    static defaultProps = {
        data:null,
        onPress:null,

    };

    props : {
        data:any,
        onPress:any,
    };

    componentDidMount() {

    }

    componentWillUnmount(){
    }

    onPress = (expressCode) => {
        if(this.props.onPress){
            this.props.onPress(expressCode);
        }
    }
    openExpress =(expressCode)=>{
        if(expressCode){
            this.openView("ExpressDetail",{expressCode:expressCode});
        }else{
            Toast.show('卖家未发货，暂无物流信息', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    render() {
        if(this.props.data == null || this.props.data == undefined){
            return <View/>;
        }

        if (util.getTypeCodeType(this.props.data.productTypeCode) !== 'EntityProduct') {
            return <View/>;
        }

        var bShowExpress = false;
        if (this.props.data.productTypeCode == "logistics" && this.props.data.addressType == "user") {
            bShowExpress = true;
        }else if (this.props.data.productTypeCode == "logistics" && this.props.data.addressType == "merchant" && this.props.data.onshelfStoreCode !== this.props.data.product.storeCode) {
            bShowExpress = true;
        }

        if (!bShowExpress) {
            return <View/>;
        }

        var detail = "暂无物流信息";
        //状态
        var status = "待发货..";
        if(this.props.data && this.props.data.trackingNumberExist){
            status = "已发货";
        }

        //最新编辑时间
        var time = "";
        if(this.props.data && this.props.data.modifiedTime){
            time = util.timeChangeDate(this.props.data.modifiedTime)
        }

        var expressCode = null;
        var variables = this.props.data ? this.props.data.variables:[];
        for(var i =0;i<variables.length;i++){
            var item = variables[i];
            if(item.keyName == "tracking_number"){
                expressCode = item.value;
                break;
            }
        }

        if(this.props.data && this.props.expressDetail){
            if(this.props.expressDetail.num){
                expressCode = this.props.expressDetail.num;
            }
            if(this.props.expressDetail.list && this.props.expressDetail.list.length>0){
                detail = this.props.expressDetail.list[0].description;
                time = this.props.expressDetail.list[0].time;
            }
            if(this.props.expressDetail.status){
                status = this.props.expressDetail.status;
            }
        }
        return(
            <View>
                {
                    this.props.data && this.props.data.status > 1 && bShowExpress ?
                        <TouchableOpacity onPress={press.onPress(this.openExpress,expressCode)} style={[styles.line,styles.middle,{paddingRight:Display.w(40),paddingLeft:Display.w(40),height:Display.w1(90)}]}>
                            <Image source={require("../../img/merchant/express.png")} style={{width:Display.w1(19),height:Display.w1(19)}}></Image>
                            <View style={{width:Display.w1(16)}}></View>
                            <View style={[styles.center,{width:Display.w1(260),height:Display.w1(72)}]}>
                                <TextView style={[styles.fontDeep14]}>{status}</TextView>
                                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontDeep14]}>{detail}</TextView>
                                <TextView style={[styles.marginTop2,styles.fontNomal12]}>{time}</TextView>
                            </View>
                            <View style={{flex:1}}></View>
                            <ArrowRight/>
                        </TouchableOpacity>
                        :null
                }

            </View>

        )
    }

}

export default ExpressView;
