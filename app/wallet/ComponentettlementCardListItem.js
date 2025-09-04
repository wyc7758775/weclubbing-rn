/**
 *
 */
import React, {Component} from 'react';
import {View, Image, TouchableOpacity} from "react-native";
import press from "../core/press";
import styles from "../core/styles";
import Display from "../core/Display";
import util from "../core/util";

import TextView from "../component/TextView";
import Divider from "../component/Divider";

class ComponentettlementCardListItem extends Component<{}> {

    constructor(props) {
        super(props);

    }

    static defaultProps = {
        data:null,
    };

    props : {
        data:any,
    };

    render() {
        if (!this.props.data) {
            return null;
        }

        var data = this.props.data;

        return (
            <TouchableOpacity onPress={press.onPress(this.onTouch)} style={{marginLeft:Display.w1(15),marginRight:Display.w1(15)}}>
                <View style={[{marginTop:Display.w1(15),marginBottom:Display.w1(15)}]}>
                    <View style={[styles.line,styles.middle]}>
                        <View style={[styles.line,styles.middle,{flex:1}]}>
                            <TextView style={[styles.fontDeep16]}>共计20笔结算提现</TextView>
                        </View>
                        <TextView style={{fontSize:20,color:"#323232",fontWeight:'200'}}>{'¥'+util.fen2yuan(data.amount)}</TextView>
                    </View>
                    <View style={{height:Display.w1(6)}}></View>
                    <View style={[styles.line,styles.middle]}>
                        <View style={[styles.line,styles.middle,{flex:1}]}>
                            <TextView style={[styles.fontDeep16]}>建设银行(1234)</TextView>
                        </View>
                        <TextView style={[styles.fontNomal12]}>已结算</TextView>
                    </View>
                    <View style={{height:Display.w1(6)}}></View>
                    <View style={[styles.line,styles.middle]}>
                        <View style={[styles.line,styles.middle,{flex:1}]}>
                            <TextView style={[styles.fontNomal12]}>2018年12月25日</TextView>
                        </View>
                    </View>
                </View>
                <Divider height={1} backgroundColor={"#f4f4f4"}/>
            </TouchableOpacity>
        );
    }
}

export default ComponentettlementCardListItem;