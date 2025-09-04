import React, {Component} from 'react';
import NavView from "../../core/NavView";
import {Dimensions, View} from "react-native";

import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import util from "../../core/util";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
//订单详情-物流控件
class OrderWordsView extends NavView{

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

    render() {

        if(this.props.data == null || this.props.data == undefined){
            return <View/>;
        }
        const orderData = this.props.data
        let {Memos} = util.filterMero(orderData.customerOrderMemo)

        let liuyan = '无'
        if (orderData.customerOrderMemo && orderData.customerOrderMemo.length) {
            liuyan = orderData.customerOrderMemo
        } else {
            return <View/>
        }
        return(
            <View style={[{width:Display.w1(343),backgroundColor:"#ffffff",borderRadius:Display.w1(12), paddingVertical:Display.w1(16), paddingHorizontal:Display.w1(12)}]}>
                <View style={styles.line}>
                    <TextView style={{fontSize:14, color:'#37424D'}}>备注</TextView>
                    <TextView style={[styles.flex]}/>
                    <TextView style={{fontSize:14, color:'#37424D', maxWidth:Display.w1(230)}}>{Memos}</TextView>
                </View>
            </View>
        )
    }

}

export default OrderWordsView;
