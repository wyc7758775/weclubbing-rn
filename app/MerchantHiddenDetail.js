'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View, Image, TouchableOpacity, DeviceEventEmitter,AlertIOS,Alert,Platform, Linking
} from 'react-native';

import styles from "./core/styles";
import NavView from './core/NavView';
import Display from "./core/Display";
import press from "./core/press";
import api from "./core/api";
import util from './core/util';
import TitleBar from "./component/TitleBar";
import TextView from "./component/TextView";

import Toast from "react-native-root-toast";

//普通企业，品牌厂家被下架详情页
class MerchantHiddenDetail extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            merchantData:null,
        };
    }

    componentDidMount() {
        this.info();
    }

    componentWillUnmount() {
    }

    info = () => {
        if (api.d.user) {
            api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        }
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({merchantData:data});
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
        Toast.show('获取商家信息失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    callServicePhone = () =>{
        Linking.canOpenURL("tel:4000032229").then(supported => {
            if (supported) {
                api.callPolice(this.aa, this.bb);
                return Linking.openURL("tel:4000032229");
            }
        }).catch((err) => {
        });
    }

    render() {
        var data = this.state.merchantData;
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'企业下架详情'}/>
                <View style={[styles.centerView, {marginTop:Display.w1(30)}]}>
                    {/*状态图片*/}
                    {
                        data && data.hidden == 1 ?
                            <Image style={{width: Display.w1(70), height: Display.w1(70)}} source={require("./img/merchant/audit.png")}/>
                            :
                            <Image style={{width: Display.w1(70), height: Display.w1(70)}} source={require("./img/icon/complete.png")}/>
                    }
                    {/*下架原因*/}
                    {
                        data && data.hidden == 1 && data.reason && data.reason.length > 0 ?
                            <View style={styles.line}>
                                <TextView style={{marginTop:Display.w1(15), fontSize: 12, color: "#f5241b"}}>{'*'}</TextView>
                                <TextView style={{marginTop:Display.w1(15), fontSize: 12, color: "#a0a0a0"}}>{data.reason}</TextView>
                            </View>:null
                    }
                    <View style={{marginTop:Display.w1(15), marginBottom:Display.w1(15)}}>
                        <TouchableOpacity style={[styles.centerView, {width: Display.w1(345), height: Display.w1(44), borderRadius: 3, backgroundColor: global_mainColor.mainColor}]}
                                          onPress={press.onPress(util.getCustomerMessage)}
                        >
                            <TextView style={{fontSize: 18, color: "#ffffff"}}>{'联系客服'}</TextView>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.centerView, {marginTop:Display.w1(15), width: Display.w1(345), height: Display.w1(44), borderRadius: 3, backgroundColor: "#a0a0a0"}]}
                                                         onPress={press.onPress(this.callServicePhone)}
                             >
                            <TextView style={{fontSize: 18, color: "#ffffff"}}>{'拨打客服热线'}</TextView>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    }

}

export default MerchantHiddenDetail;