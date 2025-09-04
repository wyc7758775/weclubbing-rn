'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, Image, DeviceEventEmitter, TouchableOpacity} from 'react-native';
import styles from "../core/styles";
import NavView from '../core/NavView';
import Display from '../core/Display';
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";

class FillTheInformationComplete extends NavView {

    constructor(props) {
        super(props);
    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    render() {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="实名认证"/>
                <View style={[styles.middle, {marginTop:Display.w1(70)}]}>
                    <Image style={{width: Display.w1(45), height: Display.w1(45), tintColor:global_mainColor.mainColor}} source={require("../img/icon/complete.png")}/>
                    <TextView style={{marginTop:Display.w1(19), fontSize: 22, color: global_mainColor.mainColor, fontWeight:'500'}}>{'提交成功'}</TextView>
                    <TextView style={{marginTop:Display.w1(12), fontSize: 14, color: "#808080"}}>{'审核结果会通过系统推送通知您'}</TextView>
                    <View style={[styles.line, styles.centerView, {marginTop:Display.w1(24)}]}>
                        <TouchableOpacity style={[styles.centerView, {width: Display.w1(104), height: Display.w1(32), borderRadius: 16, borderWidth:1, borderColor:global_mainColor.mainColor}]}
                                          onPress={this.exitView}
                        >
                            <TextView style={{fontSize:12, color: global_mainColor.mainColor}}>返回</TextView>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    }
}
export default FillTheInformationComplete;
