import React, {Component} from 'react';
import {View, Image, TouchableOpacity, DeviceEventEmitter, ImageBackground} from "react-native";
import press from "../core/press";
import styles from "../core/styles";
import Display from "../core/Display";
import TextView from "../component/TextView";

import BankCardSourceConfig from "./BankCardSourceConfig";

class BankCardItem extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        data:null,
        onPress:null,
    };

    props : {
        data:any,
        onPress:any,
    };

    componentDidMount() {

    }

    componentWillUnmount(){
    }

    selectItem = () => {
        if (this.props.onPress) {
            this.props.onPress(this.props.data);
        }
    }



    render() {
        var data = this.props.data;
        if (!data) {
            return null;
        }

        console.log(JSON.stringify(data))

        var bankCardStr = '';
        bankCardStr = bankCardStr.concat(data.bankCard);
        if(bankCardStr.length > 4){
            bankCardStr = bankCardStr.substring(bankCardStr.length-4);
        }

        var bankBgImg = require('../img/mine/wallet/bankCard/default.png');
        var bankIcon = require('../img/mine/wallet/bankCard/icon/default.png');
        if (data.bank) {
            bankBgImg = BankCardSourceConfig.getBankBgImg(data.bank);
            bankIcon = BankCardSourceConfig.getBankIcon(data.bank);
        }

        return (
            <TouchableOpacity onPress={press.onPress(this.selectItem)}>
                <ImageBackground style={{width:Display.w1(315), height:Display.w1(125)}} source={bankBgImg}>
                    <View style={[styles.line, {marginLeft:Display.w1(25), marginRight:Display.w1(20), marginTop:Display.w1(20)}]}>
                        <View style={[styles.centerView, {width:Display.w1(30), height:Display.w1(30), backgroundColor:'#fff', borderRadius:Display.w1(15)}]}>
                            <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={bankIcon}/>
                        </View>
                        <View style={{marginLeft:Display.w1(10), flex:1}}>
                            <View style={[styles.line, styles.middle]}>
                                {
                                    data.bank ?
                                        <TextView style={{fontSize:12, color:'#fff'}}>{data.bank}</TextView>
                                        :
                                        null
                                }

                                {
                                    !data.bank && data.bankName ?
                                        <TextView style={{fontSize:12, color:'#fff'}}>{data.bankName}</TextView>
                                        :
                                        null
                                }
                                <View style={styles.flex}/>
                                {
                                    data.isCompanyAccount == 1 ?
                                        <TextView style={{fontSize:10, color:'#fff'}}>对公账户</TextView>
                                        :
                                        null
                                }
                            </View>
                            <TextView style={{fontSize:10, color:'#fff'}}>储蓄卡</TextView>
                        </View>
                        {
                            data.isDefault == 1 ?
                                <TextView style={{fontSize:10, color:'#fff'}}>默认银行卡</TextView>
                                :null
                        }
                    </View>
                    <View style={[styles.line, styles.middle, {marginTop:Display.w1(21), marginLeft:Display.w1(65)}]}>
                        <View style={{width: 6, height: 6, borderRadius:3, backgroundColor: "#ffffff"}}/>
                        <View style={{width: 6, height: 6, borderRadius:3, backgroundColor: "#ffffff", marginLeft:4}}/>
                        <View style={{width: 6, height: 6, borderRadius:3, backgroundColor: "#ffffff", marginLeft:4}}/>
                        <View style={{width: 6, height: 6, borderRadius:3, backgroundColor: "#ffffff", marginLeft:4}}/>
                        <View style={{width: 6, height: 6, borderRadius:3, backgroundColor: "#ffffff", marginLeft:16}}/>
                        <View style={{width: 6, height: 6, borderRadius:3, backgroundColor: "#ffffff", marginLeft:4}}/>
                        <View style={{width: 6, height: 6, borderRadius:3, backgroundColor: "#ffffff", marginLeft:4}}/>
                        <View style={{width: 6, height: 6, borderRadius:3, backgroundColor: "#ffffff", marginLeft:4}}/>
                        <View style={{width: 6, height: 6, borderRadius:3, backgroundColor: "#ffffff", marginLeft:16}}/>
                        <View style={{width: 6, height: 6, borderRadius:3, backgroundColor: "#ffffff", marginLeft:4}}/>
                        <View style={{width: 6, height: 6, borderRadius:3, backgroundColor: "#ffffff", marginLeft:4}}/>
                        <View style={{width: 6, height: 6, borderRadius:3, backgroundColor: "#ffffff", marginLeft:4}}/>
                        <TextView style={{fontSize:20, color:"#fff", marginLeft:16}}>{bankCardStr}</TextView>
                    </View>
                </ImageBackground>
            </TouchableOpacity>
        );
    }

}

export default BankCardItem;