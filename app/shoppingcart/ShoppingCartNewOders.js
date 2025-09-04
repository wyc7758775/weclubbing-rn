"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {DeviceEventEmitter, TouchableOpacity, View,Image} from 'react-native';
import { createMaterialTopTabNavigator } from 'react-navigation';
import styles from "../core/styles";
import NavView from '../core/NavView';

import UserView from "../core/UserView"

import MainTaskTabLabel from "../MainTaskTabLabel";
import Display from "../core/Display";
import CustomerOrderManagerPayTab from "../order/CustomerOrderManagerPayTab";
import CustomerOrderManagerUnUsedTab from "../order/CustomerOrderManagerUnUsedTab";
import api from "../core/api";
import TitleBar from "../component/TitleBar";
class ShoppingCartNewOders extends NavView {

    constructor(props) {
        super(props);

        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }

        this.orderType = null;
        if(this.props.navigation.state.params && this.props.navigation.state.params.orderType){
            this.orderType = this.props.navigation.state.params.orderType;
        }
        this.state={
            merchant:true,
            userCount:api.d["newTaskCount"],
            merchantCount:api.d["customerFinishRedDot"],
        }
    }

    componentDidMount() {
    }

    componentWillUnmount() {

        if (this.goBackKey) {
            this.props.navigation.goBack(this.goBackKey);
        }

    }

    listenerEvent =(e)=>{
        this.setState({merchantCount:e});
    }

    renderView=()=>{
        let TabMerchant = null;

        if(this.orderType && this.orderType == 'unpay'){
            TabMerchant = createMaterialTopTabNavigator(
                {
                    CustomerOrderManagerUnUsedTab: {
                        screen: CustomerOrderManagerUnUsedTab,
                        initialRouteParams : this.props.navigation.state.params,
                        navigationOptions : {
                            tabBarLabel:  ({tintColor}) => {return <MainTaskTabLabel tintColor={tintColor} message="customerUnUseRedDot" label='未支付订单' />},
                        }
                    },
                },
                {
                    tabBarPosition : 'top',
                    animationEnabled : false,
                    swipeEnabled : true,
                    backBehavior: 'none',
                    tabBarOptions : {
                        tintColor : '#ffffff',
                        activeTintColor : global_mainColor.mainColor,
                        activeBackgroundColor : '#DFDFDF',
                        inactiveTintColor : '#ffffff',
                        inactiveBackgroundColor : '#DFDFDF',
                        showIcon : false,
                        showLabel : true,
                        indicatorStyle : {height:0,backgroundColor:global_mainColor.mainColor},
                        style: {backgroundColor: 'transparent',height:Display.w(150),justifyContent: 'center',},
                        labelStyle:{padding:8, margin:8, fontSize:16},
                        tabStyle:{padding:8, margin:0},
                        iconStyle:{width:56, height:56}
                    },
                }
            );
        }else{
            TabMerchant = createMaterialTopTabNavigator(
                {
                    CustomerOrderManagerUnUsedTab: {
                        screen: CustomerOrderManagerUnUsedTab,
                        initialRouteParams : this.props.navigation.state.params,
                        navigationOptions : {
                            tabBarLabel:  ({tintColor}) => {return <MainTaskTabLabel tintColor={tintColor} message="customerUnUseRedDot" label='未使用' />},
                        }
                    },
                    CustomerOrderManagerPayTab: {
                        screen: CustomerOrderManagerPayTab,
                        initialRouteParams : this.props.navigation.state.params,
                        navigationOptions : {
                            tabBarLabel:  ({tintColor}) => {return <MainTaskTabLabel tintColor={tintColor} message="customerUnSendDot" label='未发货' />},
                        }
                    }
                },
                {
                    tabBarPosition : 'top',
                    animationEnabled : false,
                    swipeEnabled : true,
                    backBehavior: 'none',
                    tabBarOptions : {
                        tintColor : '#ffffff',
                        activeTintColor : global_mainColor.mainColor,
                        activeBackgroundColor : '#DFDFDF',
                        inactiveTintColor : '#ffffff',
                        inactiveBackgroundColor : '#DFDFDF',
                        showIcon : false,
                        showLabel : true,
                        indicatorStyle : {height:0,backgroundColor:global_mainColor.mainColor},
                        style: {backgroundColor: 'transparent',height:Display.w(150),justifyContent: 'center',},
                        labelStyle:{padding:8, margin:8, fontSize:16},
                        tabStyle:{padding:8, margin:0},
                        iconStyle:{width:56, height:56}
                    },
                }
            );
        }



        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'新订单'}/>
                <View style={{flex:1,marginTop:Display.w1(6)}}>
                    <TabMerchant/>
                </View>

            </View>
        );

    }
    render() {
        return (
            <UserView  view={this.renderView} isInnerView={true}/>
        );
    }
}
export default ShoppingCartNewOders;
