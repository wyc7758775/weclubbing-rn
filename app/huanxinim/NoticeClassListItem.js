"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View,ListView,TouchableOpacity} from 'react-native';

import styles from "../core/styles";
import NavView from "../core/NavView";
import press from "../core/press";
import TextView from "../component/TextView";
import Display
    from "../core/Display";

class NoticeClassListItem extends NavView {

    constructor(props) {
        super(props);

        let data = this.props.data;

        this.state = {

        };
    }

    static defaultProps = {
        data:null,
        state:null,
    };

    props : {
        data:any,
        state:any,
    };

    gotoClickToView =() => {

    }

    render() {
        let data = this.props.data;
        let imageV = "https://ss1.bdstatic.com/70cFuXSh_Q1YnxGkpoWK1HF6hhy/it/u=627633664,787212901&fm=26&gp=0.jpg";
        //onPress={press.onPress(this.selectVideo, {url:item.url, titleStr:item.title})}
        return(
            <View style={[{width:Display.w1(347), height:Display.w1(130),backgroundColor:'#ffffff',marginTop:16,marginLeft:Display.w1(16),borderRadius:6}]}>
                <View style={[styles.margin10]}>
                    <View style={[styles.line,{marginTop:10}]}>
                        <TextView style={[styles.fontTitle16,{color:'#323232'}]}>订单通知标题描述</TextView>
                        <View style={[styles.flex]}></View>
                        <TextView style={[styles.fontTitle12,{color:'#a0a0a0',marginTop:2,marginLeft:10}]}>7月10日</TextView>
                    </View>
                    <TextView style={[styles.fontTitle14,{color:'#a0a0a0',marginTop:12}]}>订单说明订单说明订单说明订单说明订单说明订单说明
                        订单说明订单说明订单说明订单说明..
                    </TextView>
                    <View style={{height:1,backgroundColor:'#f6f6f6',marginTop:12}}></View>
                    <TouchableOpacity style={{marginTop:12}} onPress={press.onPress(this.gotoClickToView)}>
                        <TextView style={[styles.fontTitle12,{color:'#2E6DFF'}]}>点击查看</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

}

export default NoticeClassListItem;
