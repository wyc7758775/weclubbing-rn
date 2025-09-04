import React, {Component} from 'react';
import NavView from "../../core/NavView";
import {Dimensions, Image, TouchableOpacity, View} from "react-native";

import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import util from "../../core/util";
import ArrowRight from "../../component/ArrowRight";
import OrderLogic from "./OrderLogic";


import Toast from "react-native-root-toast";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
//订单详情-物流控件
class OrderJuanView extends NavView{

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

    onPress = () => {
        if(this.props.onPress){
            //是否备货中OrderJuanView
            var isSigned = OrderLogic.IsAgentStockUp(this.props.data);
            if (isSigned) {
                Toast.show('卖家正在备货中，暂不能扫码核销', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }else {
                this.props.onPress(this.props.data);
            }
        }
    }

    packageParams = () => {
        const data = this.props.data
        let tempData = []
        data.items.length && data.items.map((item, index) => {
            tempData.push(item.code)
        })
        return tempData.join(',')
    }

    render() {
        if(this.props.data == null || this.props.data == undefined){
            return <View/>;
        }
        const name = "消费二维码";
        const orderNum = this.packageParams()
        //是否备货中
        const isSigned = OrderLogic.IsAgentStockUp(this.props.data);

        return(
            <TouchableOpacity onPress={this.onPress} style={[styles.line,styles.middle,{width:Display.w1(343),borderRadius:12,backgroundColor:"#ffffff", paddingHorizontal:Display.w1(16), paddingVertical:Display.w1(7)}]}>
                <View>
                    <TextView style={{fontSize:14, color:'#37424D', fontWeight:'500'}}>{'消费券码'}</TextView>
                    {
                        isSigned ?
                            <TextView style={{fontSize:12, color:'#A0A0A0', marginTop:2}}>{'***** ***** *****'}</TextView>
                            :
                            <TextView style={{fontSize:12, color:global_mainColor.mainColor, marginTop:2}}>{orderNum}</TextView>
                    }
                </View>
                <View style={{flex:1}}></View>
                <Image source={require("../../img/qrcode.png")} style={{tintColor:"#808080",width:Display.w1(24),height:Display.w1(24)}}></Image>
            </TouchableOpacity>
        )
    }

}

export default OrderJuanView;
