'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import {
    View,
    DeviceEventEmitter,
    Dimensions,
} from 'react-native';

import { createBottomTabNavigator } from 'react-navigation';
import styles from "../core/styles";
import util from "../core/util";
import NavView from '../core/NavView';
import Display from "../core/Display";
import api from "../core/api";
import TextView from "../component/TextView";
import MainTabIconImage from "../MainTabIconImage";
import PromoterEarnings from "./PromoterEarnings";
import PromoterManager from "./PromoterManager";
import RedBadge from "../component/RedBadge";

const screenH = Dimensions.get('window').height;

/**
 * 推广管理
 */
class MinePromoter extends NavView {

    constructor(props) {
        super(props);
        const navProps = this.props.navigation.state.params
        var waitingBillCount = 0;
        if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.promotionRevenueBillCount) {
            waitingBillCount = api.d.personalMsgTipsData.promotionRevenueBillCount;
        }
        this.initTabName = navProps && navProps.jumpTabName
      
        this.state = {
            refresh:true,
            waitingBillCount:waitingBillCount,
        };
    }

    componentDidMount() {
        this.listener = DeviceEventEmitter.addListener('SettlementSumReload', ()=>{this.setState({refresh:true})});
        this.listenerWaitingBill = DeviceEventEmitter.addListener('msgCenter_unread_promotionWalletBillCount', (count)=>{
            this.setState({waitingBillCount:count});
        });

    }
    componentWillUnmount(){
        this.listener.remove();
        this.listenerWaitingBill.remove();
    }

    render() {
        var Style = { backgroundColor: '#fff' };
        var tabLabelStyle = { padding: 0, margin: 0, fontSize: 10 };
        var tabStyle = { padding: 8 };
        let bottom = util.iphoneBottomHeight();
        if (screenH > 1000) {
            Style = { height: Display.w1(48), backgroundColor: '#fff' };
            tabLabelStyle = { padding: 0, margin: 0, fontSize: 10, marginLeft: 0 };
            tabStyle = { flexDirection: "column", padding: 8 };
        }

        const tabName = this.initTabName || 'PromoterManager'

        let Tab = createBottomTabNavigator(
            {
                PromoterManager: {
                    screen: PromoterManager,
                    initialRouteParams: this.props.navigation.state.params,
                    navigationOptions: {
                        tabBarLabel: '我的推广',
                        tabBarIcon: ({ tintColor }) => (<MainTabIconImage resource={tintColor == "#37424D" ?
                            require('../img/promoter/tabbar_spread_light.png') : require('../img/promoter/tabbar_spread.png')} text="&#xe600;" />),
                    },
                },
                PromoterEarnings: {
                    screen: PromoterEarnings,
                    initialRouteParams: this.props.navigation.state.params,
                    navigationOptions: {
                        tabBarLabel: '收益提现',
                        tabBarIcon: ({ tintColor }) => (<MainTabIconImage resource={tintColor == "#37424D" ?
                            require('../img/promoter/tabbar_wallet_light.png') : require('../img/promoter/icon_wallet.png')} text="&#xeee0;"/>),
                    },
                },
            },
            {
                initialRouteName: tabName,
                tabBarPosition: 'bottom',
                animationEnabled: true,
                swipeEnabled: false,
                backBehavior: 'none',
                tabBarOptions: {
                    tintColor: '#37424D',
                    activeTintColor: '#37424D',
                    activeBackgroundColor: '#ffffff',
                    inactiveTintColor: '#808080',
                    inactiveBackgroundColor: '#ffffff',
                    allowFontScaling: false,
                    showIcon: true,
                    showLabel: true,
                    indicatorStyle: { height: 0 },
                    style: Style,
                    labelStyle: tabLabelStyle,
                    iconStyle: { width: Display.w1(60) },
                    tabStyle: tabStyle,
                },
            }
        );
        return (
            <View style={[styles.container, styles.line, styles.center, styles.middle, { flex: 1 }]}>
                <Tab id="PromoterTab" />
                <RedBadge type={'custom'} count={this.state.waitingBillCount} propsStyles={{
                    right: Display.w1(50), bottom: Display.w1(40), paddingHorizontal: Display.w1(4)
                }}>
                    <TextView style={{fontSize: 11, color: '#fff'}}>
                        新收益
                    </TextView>
                </RedBadge>
            </View>
        );
    }

}


export default MinePromoter;
