'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View, Image, TouchableOpacity
} from 'react-native';

import styles from "../core/styles";
import NavView from '../core/NavView';
import Display from "../core/Display";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import StatusBar from "../component/StatusBar";
import StatusBarAndroid from "../component/StatusBarAndroid";
import LinearGradient from "react-native-linear-gradient";
import {NavigationActions} from "react-navigation";
class ShoppingCartPaySuccess extends NavView {

    constructor(props) {
        super(props);
        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
        }
        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }
    }

    componentDidMount() {
    }

    componentWillUnmount() {
        if (this.goBackKey) {
            this.props.navigation.goBack(this.goBackKey);
        }
    }

    //返回首页订单tab
    gotoOrder = () => {
        this.openView('CustomerOrderManager',{tabName:'orderManagerUnUsedTab',go_back_key:this.goBackKey});
    }
    //返回首页tab
    gotoHome= () => {
        const navigationAction = NavigationActions.reset({
            index: 0,
            actions: [
                NavigationActions.navigate({
                        routeName: 'Main', //这个是tabs
                    }
                )]
        })
        this.props.navigation.dispatch(navigationAction)
    }

    render() {

        return (
            <View style={styles.container}>
                <LinearGradient colors={["#44A2FF","#0080FF"]} style={{width:Display.w1(375),height:Display.w1(199)}}>
                    <StatusBar/>
                    <StatusBarAndroid/>
                    <TouchableOpacity onPress={()=>{
                        this.exitView();
                    }} style={{padding:Display.w1(16)}}>
                       <Image style={{tintColor:"#ffffff",resizeMode:'contain',width:Display.w1(16),height:Display.w1(20)}} source={require("../img/merchant/back.png")}></Image>
                    </TouchableOpacity>
                    <View style={[styles.middle, {marginTop:Display.w1(10)}]}>
                        <TextView style={[styles.fontWhiteTitle20]}>支付成功</TextView>
                        <View style={[styles.line,styles.centerView,{marginLeft:Display.w1(16),marginRight:Display.w1(16),marginTop:Display.w1(16)}]}>
                            <TouchableOpacity style={[styles.centerView, {marginRight:Display.w1(20),width: Display.w1(80), height: Display.w1(28), borderRadius: Display.w1(14), borderColor:"#ffffff", borderWidth: 1}]}
                                              onPress={()=>{
                                                  this.popHome();
                                              }}
                            >
                                <TextView style={[styles.fontWhite14]}>返回首页</TextView>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.centerView, {marginLeft:Display.w1(20),width: Display.w1(80), height: Display.w1(28), borderRadius: Display.w1(14), borderColor:"#ffffff", borderWidth: 1}]}
                                              onPress={this.gotoOrder}
                            >
                                <TextView style={[styles.fontWhite14]}>查看订单</TextView>
                            </TouchableOpacity>
                        </View>

                    </View>
                </LinearGradient>
            </View>
        );
    }

}

export default ShoppingCartPaySuccess;
