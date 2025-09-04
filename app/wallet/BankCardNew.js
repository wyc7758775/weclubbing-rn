'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, DeviceEventEmitter, Platform, ScrollView, TouchableOpacity, Image, Dimensions, NativeModules} from 'react-native';

import Toast from "react-native-root-toast";
import RNMediaPicker from "react-native-media-picker";

import styles from "../core/styles";
import api from "../core/api";
import NavView from '../core/NavView';
import press from '../core/press';

import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import TextInput from "../component/textinput";
import MySwtich from "../component/MySwtich"

import UserView from "../core/UserView";
import Display from "../core/Display";
import ArrowRight from "../component/ArrowRight";
import ModelAlert from "../component/ModelAlert";
import PayPasswordPopup from "../component/PayPasswordPopup";
import PayPasswordErrorPopup from "../component/PayPasswordErrorPopup";

import BankCardCamera from "./BankCardCamera";
import util
    from "../core/util";
import AuthcIdentityCard from "../Identity/AuthcIdentityCard";
import {createMaterialTopTabNavigator} from "react-navigation";
import CustomerOrderManagerUnPayTab from "../order/CustomerOrderManagerUnPayTab";
import MainTaskTabLabel from "../MainTaskTabLabel";
import CustomerOrderManagerUnUsedTab from "../order/CustomerOrderManagerUnUsedTab";
import CustomerOrderManagerPayTab from "../order/CustomerOrderManagerPayTab";
import CustomerOrderManagerUnTakeTab from "../order/CustomerOrderManagerUnTakeTab";
import BankCardNewCompany from "./BankCardNewCompany";
import BankCardNewPersonal from "./BankCardNewPersonal";
import OrderMgrTabLabel from "../order/OrderMgrTabLabel";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

/**
 * 新建银行卡
 */
class BankCardNew extends NavView {
    constructor(props) {
        super(props);
    }
    componentDidMount() {
    }
    componentWillUnmount(){
    }

    renderContentView = () => {
        let TabNew = createMaterialTopTabNavigator(
            {
                BankCardNewPersonal: {
                    screen: BankCardNewPersonal,
                    initialRouteParams: this.props.navigation.state.params,
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => { return <OrderMgrTabLabel  tintColor={tintColor} label='个人账户' /> },
                        tabBarOnPress: this.tabBarOnPress,
                    }
                },
                BankCardNewCompany: {
                    screen: BankCardNewCompany,
                    initialRouteParams: this.props.navigation.state.params,
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => { return <OrderMgrTabLabel  tintColor={tintColor} label='对公账户' /> },
                        tabBarOnPress: this.tabBarOnPress,
                    }
                }
            },
            {
                initialRouteName: 'BankCardNewPersonal',
                tabBarPosition: 'top',
                animationEnabled: true,
                swipeEnabled: true,
                backBehavior: 'none',
                tabBarOptions: {
                    tintColor: '#ffffff',
                    activeTintColor: global_mainColor.mainColor,
                    activeBackgroundColor: '#DFDFDF',
                    inactiveTintColor: '#ffffff',
                    inactiveBackgroundColor: '#DFDFDF',
                    showIcon: false,
                    showLabel: true,
                    indicatorStyle: { height: 0, backgroundColor: global_mainColor.mainColor },
                    style: { backgroundColor: 'transparent', height: Display.w(150), justifyContent: 'center', },
                    labelStyle: { padding: 8, margin: 8, fontSize: 16 },
                    tabStyle: { padding: 8, margin: 0 },
                    iconStyle: { width: 56, height: 56 }
                },
            }
        )
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={"添加银行卡"}/>
                <TabNew/>
            </View>
        );
    };

    render() {
        return (
            <UserView view={this.renderContentView} />
        );
    }
}
export default BankCardNew;
