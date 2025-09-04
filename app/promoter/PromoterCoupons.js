'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
} from 'react-native';
import NavView from '../core/NavView';
import UserView from "../core/UserView";
import TitleBar from "../component/TitleBar";
import * as Display from "../core/Display";
import {createMaterialTopTabNavigator} from "react-navigation";
import MainTaskTabLabel from "../MainTaskTabLabel";
import PromoterCouponsUnused from "./PromoterCouponsUnused";
import PromoterCouponsUsed from "./PromoterCouponsUsed";

/**
 * 优惠券
 */
class PromoterCoupons extends NavView {

    constructor(props) {
        super(props);
    }

    renderContentView = () => {
        let TabMerchant = createMaterialTopTabNavigator(
            {
                PromoterCouponsUnused: {
                    screen: PromoterCouponsUnused,
                    initialRouteParams: { name: '未使用' },
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => { return <MainTaskTabLabel tintColor={tintColor} label='未使用' noRedBage={true}/> },
                    }
                },
                PromoterCouponsUsed: {
                    screen: PromoterCouponsUsed,
                    initialRouteParams: { name: '已使用' },
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => { return <MainTaskTabLabel tintColor={tintColor}  label='已使用' noRedBage={true}/> },
                    }
                }
            },
            {
                initialRouteName: 'PromoterCouponsUnused',
                tabBarPosition: 'top',
                animationEnabled: true,
                swipeEnabled: true,
                backBehavior: 'none',
                tabBarOptions: {
                    tintColor: '#ffffff',
                    activeTintColor: '#2E6DFF',
                    activeBackgroundColor: '#DFDFDF',
                    inactiveTintColor: '#ffffff',
                    inactiveBackgroundColor: '#ffffff',
                    showIcon: false,
                    showLabel: true,
                    indicatorStyle: { height: 0, backgroundColor: '#2E6DFF' },
                    style: { backgroundColor: '#ffffff', justifyContent: 'center' },
                    tabStyle: { backgroundColor: '#ffffff', height: Display.w1(32) }
                },
            }
        )

        return (
            <View style={{backgroundColor: '#f6f6f6', flex: 1}}>
                <TitleBar leftView={this.getBackView()} titleView={'优惠券'}/>
                <TabMerchant/>
            </View>
        );
    };


    render() {
        return (
            <UserView view={this.renderContentView}/>
        );
    }

}

export default PromoterCoupons;
