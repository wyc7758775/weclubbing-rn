import React, {Component} from 'react';
import NavView from "../../core/NavView";
import {Clipboard, Dimensions, Image, TouchableOpacity, View} from "react-native";

import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import util from "../../core/util";
import ArrowRight from "../../component/ArrowRight";
import Toast from "react-native-root-toast";
import constant from "../../core/constant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
//订单详情-订单列表
class OrderView extends NavView{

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

    copy =()=>{
        if(this.props.data && this.props.data.code){
            Clipboard.setString(this.props.data.code);
            Toast.show('已复制', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }


    render() {
        if(this.props.data == null || this.props.data == undefined){
            return <View/>;
        }
        const orderData = this.props.data
        const bianhao = orderData.code || ''
        const createday = util.timeChangeDate(orderData.createdTime)
        const payMode = orderData.payMode

        return(
            <View style={[{width:Display.w1(343),borderRadius:12,backgroundColor:"#ffffff", padding:Display.w1(16)}]}>
                <TextView style={[styles.fontDeep16]}>订单信息</TextView>
                <View style={{flex:1,height:0.5,backgroundColor:"#eeeeee",marginTop:Display.w1(15),marginBottom:Display.w1(15)}}></View>
                <View style={[styles.line,styles.middle,styles.flex]}>
                    <TextView style={[styles.contentSmall]}>订单编号：</TextView>
                    <View style={[styles.flex]}/>
                    <TextView style={[styles.contentSmall,styles.marginRight12]}>{bianhao}</TextView>
                    <View>
                        <TouchableOpacity onPress={this.copy} style={[styles.centerView,{width:Display.w1(40),height:Display.w1(20),
                            borderRadius: 10,
                            backgroundColor: "#ffffff",
                            borderStyle: "solid",
                            borderWidth: 1,
                            borderColor: "#808080"}]}>
                            <TextView style={[styles.contentSmall]}>复制</TextView>
                        </TouchableOpacity>
                    </View>
                </View>
                {
                    createday ?
                        <View style={[styles.line,styles.middle,styles.paddingTop10]}>
                            <TextView style={[styles.contentSmall]}>购买时间：</TextView>
                            <View style={[styles.flex]}/>
                            <TextView style={[styles.contentSmall]}>{createday}</TextView>
                        </View>:null
                }
                <View style={{flex:1,height:0.5,backgroundColor:"#eeeeee",marginTop:Display.w1(15),marginBottom:Display.w1(15)}}/>
                {
                    payMode ?
                        <View style={[styles.line, styles.middle]}>
                            <TextView style={[styles.contentSmall]}>支付方式：</TextView>
                            <View style={[styles.flex]}/>
                            <TextView style={[styles.contentSmall]}>{payMode}</TextView>
                        </View>
                        : null
                }
            </View>
        )
    }

}

export default OrderView;
