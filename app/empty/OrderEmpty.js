/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image,} from "react-native";
import styles from "../core/styles";
import constant from "../core/constant";
import Display from "../core/Display";
import TextView from "../component/TextView";
class OrderEmpty extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
    };
    props : {

    };
    render() {
        return (
            <View style={[styles.middle,styles.center,{height:constant.WINDOW.width,width:constant.WINDOW.width}]}>
                <Image source={require("../img/empty/merchantNomalEmpty.png")} style={{width:Display.w1(120),height:Display.w1(120)}}></Image>
                <View style={[{margin:Display.w1(16)}]}>
                    <TextView style={{fontSize:14,color:"#5fa4e9"}}>订单列表空空如也</TextView>
                </View>
            </View>
        );
    }
}
export default OrderEmpty;