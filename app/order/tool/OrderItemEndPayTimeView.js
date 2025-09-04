import React, {Component} from 'react';
import NavView from "../../core/NavView";
import {Dimensions, Image, TouchableOpacity, View, DeviceEventEmitter } from "react-native";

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
//订单item-剩余支付时间倒计时view
class OrderItemEndPayTimeView extends NavView{

    constructor(props) {
        super(props);

        this.state={
            endPayTimeStr:"",
        }
    }

    static defaultProps = {
        data:null,
    };

    props : {
        data:any,
    };

    componentDidMount() {
        if (this.props.data) {
            if (this.props.data.status == 1) {
                this.timer = setInterval(() => {this.setEndTime();}, 1000);
            }
        }
    }

    setEndTime = () => {
        if (this.props.data) {
            var nowTime = new Date().getTime();
            var endPayTimeStr = "";
            if (nowTime > this.props.data.endPayTime) {
                endPayTimeStr = '支付时间已过';
                this.timer && clearInterval(this.timer);
                this.timer = null;
                // todo: 时间到了就删除该项目的选择
                DeviceEventEmitter.emit('waitPayPastDue', this.props.data)
            }else {
                endPayTimeStr = '支付时间'+util.getEndTimeSrt(this.props.data.endPayTime).strEndTime;
            }
            this.setState({endPayTimeStr:endPayTimeStr});
        }
    }

    componentWillUnmount(){
        this.timer && clearInterval(this.timer);
    }

    render() {
        if(this.props.data === null || this.props.data === undefined){
            return <View/>;
        }

        return(
            <TextView style={{fontSize:12, color:'#808080'}}>{this.state.endPayTimeStr}</TextView>
        )
    }

}

export default OrderItemEndPayTimeView;
