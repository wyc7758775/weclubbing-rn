'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View,
    FlatList,
    TouchableOpacity,
    Image,
    NativeModules,
    DeviceEventEmitter,
    RefreshControl,
    ScrollView
} from 'react-native';

import Toast from "react-native-root-toast";

import api from "../core/api";
import styles from "../core/styles";
import NavView from '../core/NavView';
import Display from '../core/Display';
import util from '../core/util';
import MerchantTypePermission from '../core/util/MerchantTypePermission';

import StatusBarIOS from "../component/StatusBar";
import StatusBarAndroid from "../component/StatusBarAndroid";
import TextView from "../component/TextView";


class RecommendMerchantExample extends NavView {

    constructor(props) {
        super(props);
    }

    componentDidMount() {
    }
    componentWillUnmount(){
    }

    merchantDetail = () => {
        //打开掌胜商家的主页
        // this.openView("GuideRealEstate", { code: '2031925914750105999' });
        this.openView("MerchantProduct", { eventCode: '2035727062074107798' });
    }

    merchantCheckin = () => {
        if (api.d.user) {
            if (api.d.user.merchantTagCode && util.IsOfficeMerchant(api.d.user.merchantTagCode)) {
                Toast.show('当前角色不适用', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }

            if (!MerchantTypePermission.isMerchantCheckIn()) {
                util.merchantCheckInPage();
            }else {
                if (MerchantTypePermission.merchantCanUpgrade()) {
                    util.merchantUpgradePage();
                }else {
                    util.merchantRenewPage();
                }
            }
        }
    }

    render() {
        let merchantBtnText = '去入驻/升级';
        if (api.d.user) {
            if (!MerchantTypePermission.isMerchantCheckIn()) {
                merchantBtnText = '去入驻/升级';
            }else {
                if (MerchantTypePermission.merchantCanUpgrade()) {
                    merchantBtnText = '去入驻/升级';
                } else {
                    merchantBtnText = '企业续费';
                }
            }
        }

        return (
            <View style={{flex:1}}>
                <ScrollView style={[styles.container]}>
                    <Image style={{width:'100%', height:Display.w1(919)}} source={require('../img/mainhome/recommend_merchant_example.png')}/>
                    <TouchableOpacity style={[styles.absolute, styles.centerView, {
                        top: Display.w1(303),
                        right: Display.w1(28),
                        backgroundColor: global_mainColor.mainColor,
                        paddingHorizontal: Display.w1(6),
                        minWidth: Display.w1(80),
                        height: Display.w1(28),
                        borderRadius:14,
                    }]}
                                      onPress={this.merchantCheckin}>
                        <TextView style={{fontSize:12, color:'#FFFFFF'}}>{merchantBtnText}</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.absolute, styles.centerView, {
                        bottom: Display.w1(179),
                        right: Display.w1(28),
                        backgroundColor: global_mainColor.mainColor,
                        paddingHorizontal: Display.w1(6),
                        minWidth: Display.w1(80),
                        height: Display.w1(28),
                        borderRadius:14,
                    }]}
                                      onPress={this.merchantDetail}>
                        <TextView style={{fontSize:12, color:'#FFFFFF'}}>{'去购买'}</TextView>
                    </TouchableOpacity>
                    {/*标题栏*/}
                    <View style={[styles.absolute]}>
                        <View style={{height: Display.w1(44)}}>
                            <StatusBarIOS/>
                            <StatusBarAndroid isWhite={false} />
                        </View>
                        <View style={[styles.line, styles.middle]}>
                            {this.getBackView('bgWhite')}
                            <View style={styles.flex}/>
                        </View>
                    </View>
                </ScrollView>
            </View>
        );
    }
}

export default RecommendMerchantExample;
