'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View, Image, TouchableOpacity, DeviceEventEmitter
} from 'react-native';

import styles from "./core/styles";
import NavView from './core/NavView';
import Display from "./core/Display";
import TitleBar from "./component/TitleBar";
import TextView from "./component/TextView";
import press from "./core/press";

class MerchantActNewComplete extends NavView {

    constructor(props) {
        super(props);

        this.data = null;
        if(this.props.navigation.state.params && this.props.navigation.state.params.data) {
            this.data = this.props.navigation.state.params.data;
        }
        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }
    }

    componentDidMount() {
        // DeviceEventEmitter.emit('ActNewComplete');
    }

    componentWillUnmount() {
        if (this.goBackKey) {
            this.props.navigation.goBack(this.goBackKey);
        }
    }

    btnProduct=()=>{
        if (this.data && this.data.code) {
            this.openView('MerchantProduct', {data:this.data, go_back_key:this.goBackKey});
        }
    }

    render() {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'发布完成'}/>
                <View style={[styles.middle, {marginTop:Display.w1(30)}]}>
                    <Image style={{width: Display.w1(70), height: Display.w1(70)}} source={require("./img/icon/complete.png")}/>
                    <TextView style={{marginTop:Display.w1(15), fontSize: 20, color: "#323232"}}>{'活动发布完成'}</TextView>
                    <TouchableOpacity style={[styles.centerView, {marginTop:Display.w1(30), width: Display.w1(345), height: Display.w1(44), borderRadius: 3, backgroundColor: global_mainColor.mainColor}]}
                                      onPress={press.onPress(this.btnProduct)}
                    >
                        <TextView style={{fontSize:20, color: "#ffffff"}}>查看活动</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

}

export default MerchantActNewComplete;