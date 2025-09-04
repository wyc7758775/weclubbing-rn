"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, Linking} from 'react-native';

import api from "./core/api";

import styles from "./core/styles";
import NavView from "./core/NavView";
import TitleBar from "./component/TitleBar";
import TextView from "./component/TextView";
import ButtonSubmit from "./component/ButtonSubmit";

class CustomerServicePage extends NavView {

    constructor(props) {
        super(props);
    }


    componentDidMount() {
    }

    componentWillUnmount(){
    }

    call = () => {
        Linking.canOpenURL("tel:4000032229").then(supported => {
            if (supported) {
                api.callPolice(this.aa, this.bb);
                return Linking.openURL("tel:4000032229");
            }
        }).catch((err) => {
        });
    }

    render() {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="客服"/>
                <View style={[styles.flex,{paddingLeft:20,marginTop:20}]}>
                    <TextView style={{fontSize:20, color:'#000000'}}>{"客服热线:400-003-2229"}</TextView>
                    <TextView style={{fontSize:20, color:'#000000',marginTop:20}}>{"客服微信号:ZSYKF01、ZSYKF02"}</TextView>
                    <TextView style={{fontSize:20, color:'#000000',marginTop:20}}>{"客服QQ号:248858687、2251675903"}</TextView>
                </View>
                <View style={[styles.flex, styles.right, styles.middle, {padding:30}]}>
                    <ButtonSubmit onPress={this.call} label="拨打客服热线"/>
                </View>
            </View>
        );
    }
}
export default CustomerServicePage;