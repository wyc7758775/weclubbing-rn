/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, TouchableOpacity, Image, ScrollView, DeviceEventEmitter} from "react-native";

import TextView from '../component/TextView';
import styles from "../core/styles";
import Display from "../core/Display";
import BankCardSourceConfig from "../wallet/BankCardSourceConfig";
import constant from "../core/constant";
import Divider from "../component/Divider";

/**
 * 选择第三方支付类型弹窗
 */
class ThridPartyPopus extends Component<{}> {

    constructor(props) {
        super(props);
        this.state={
            selected:'',
        }
    }

    static defaultProps = {
        data:null,
        thirdPay:{},
        cardPay:[],
        selectType:null,
        selectPay:null,
        selectCallback:null,
        addCard:null,
        unionPay:null,
        onClose:null,
        offline:0,
        online:1,
    };

    props : {
        data:any,
        thirdPay:any,
        cardPay:any,
        selectType:any,
        selectPay:any,
        addCard:PropTypes.func,
        selectCallback:PropTypes.func,
        unionPay:PropTypes.func,
        onClose:PropTypes.func,
        offline:PropTypes.number,
        online:PropTypes.number,
    };

    componentDidMount() {
    }

    componentWillUnmount() {

    }

    selectPay =(type,data)=>{
        if(this.props.selectCallback){
            this.props.selectCallback(type,data);
        }
    }

    render() {
        //第三方支付views
        var thirdView = [];

        //查看能用支付渠道
        var thirdArr = [];
        for(var i in this.props.thirdPay){
            if(this.props.thirdPay[i] == true){
                thirdArr.push(i);
            }
        }
        for(var i =0;i<thirdArr.length;i++){
            let item = thirdArr[i];
            var name = "";
            var source = "";
            var selected = false;
            if(item == 'WEIXIN_APP'){
                name = "微信支付";
                source = require("../img/mine/wallet/WeChat.png");
            }else if(item == 'WEIXIN_APP2'){
                name = "微信支付";
                source = require("../img/mine/wallet/WeChat.png");
            }else if(item == 'WEIXIN_APP3'){
                name = "微信支付";
                source = require("../img/mine/wallet/WeChat.png");
            }else if(item == 'ALIPAY_NATIVE'){
                name = "支付宝支付";
                source = require("../img/mine/wallet/Alipay.png");
            }else if(item == 'ALIPAY_H5'){
                name = "支付宝支付";
                source = require("../img/mine/wallet/Alipay.png");
            }
            if(this.props.selectType && this.props.selectType == 'third'){
                if(this.props.selectPay && this.props.selectPay == item){
                    selected = true;
                }
            }
            let index = i;
            if(item == 'WEIXIN_APP' || item == 'WEIXIN_APP2' || item == 'WEIXIN_APP3' || item == 'ALIPAY_NATIVE' || item == 'ALIPAY_H5'){
                thirdView.push(
                    <View key ={"paytype"+i} style={{height:Display.w1(40)}}>
                        <View style={[styles.line,styles.middle]}>
                            <View style={[styles.line,styles.middle,styles.flex]}>
                                <Image source={source} style={{width:Display.w1(20),height:Display.w1(20)}}></Image>
                                <TextView style={[styles.fontDeep14,{marginLeft:Display.w1(6)}]}>{name}</TextView>
                            </View>
                            <TouchableOpacity onPress={()=>{
                                this.selectPay('third',item);
                            }} style={{padding:Display.w1(10)}}>
                                <Image source={selected ? require("../img/merchant/dotSelect.png"):require("../img/merchant/dotUnselect.png")}
                                       style={{width:Display.w1(16),height:Display.w1(16)}}></Image>
                            </TouchableOpacity>
                        </View>
                    </View>
                )
            }

        }

        let selectUnionPay = false;
        if(this.props.selectType && this.props.selectType == 'unionPay'){
            selectUnionPay = true;
        }
        //银联支付
        let unionPayView = [];
        if(this.props.thirdPay && this.props.thirdPay['UNIONPAY_APP']){
            unionPayView.push(
                <TouchableOpacity onPress={()=>{
                    this.selectPay('unionPay','unionPay');
                }} key ={"unionPay"} style={{height:Display.w1(40)}}>
                    <View style={[styles.line,styles.middle]}>
                        <View style={[styles.line,styles.middle,styles.flex]}>
                            <Image source={require("../img/unionpay.png")} style={{width:Display.w1(20),height:Display.w1(20)}}></Image>
                            <TextView style={[styles.fontDeep14,{marginLeft:Display.w1(6)}]}>银联支付</TextView>
                        </View>
                        <TouchableOpacity onPress={()=>{
                            this.selectPay('unionPay','unionPay');
                        }} style={{padding:Display.w1(10)}}>
                            <Image source={selectUnionPay ? require("../img/merchant/dotSelect.png"):require("../img/merchant/dotUnselect.png")}
                                   style={{width:Display.w1(16),height:Display.w1(16)}}></Image>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            )
        }



        //银行卡View
        let cardView = [];
        if(this.props.thirdPay && this.props.thirdPay['BANK']){
            for(var i = 0;i<this.props.cardPay.length;i++){
                var item = this.props.cardPay[i];
                var bankCardStr = '';
                bankCardStr = bankCardStr.concat(item.bankCard);
                if(bankCardStr.length > 4){
                    bankCardStr ="(" + bankCardStr.substring(bankCardStr.length-4)+")";
                }
                var bankIcon = require('../img/mine/wallet/bankCard/icon/default.png');
                if (item.bank) {
                    bankCardStr = item.bank + bankCardStr;
                    bankIcon = BankCardSourceConfig.getBankIcon(item.bank);
                }
                selected = false;
                if(this.props.selectType && this.props.selectType == 'card'){
                    if(this.props.selectPay && this.props.selectPay.id == item.id){
                        selected = true;
                    }
                }

                let index = i;
                cardView.push(
                    <View key ={"card"+i} style={{height:Display.w1(40)}}>
                        <View style={[styles.line,styles.middle]}>
                            <View style={[styles.line,styles.middle,styles.flex]}>
                                <Image source={bankIcon} style={{width:Display.w1(20),height:Display.w1(20)}}></Image>
                                <TextView style={[styles.fontDeep14,{marginLeft:Display.w1(6)}]}>{bankCardStr}</TextView>
                            </View>
                            <TouchableOpacity onPress={()=>{
                                this.selectPay('card',this.props.cardPay[index]);
                            }} style={{padding:Display.w1(10)}}>
                                <Image source={selected ? require("../img/merchant/dotSelect.png"):require("../img/merchant/dotUnselect.png")}
                                       style={{width:Display.w1(16),height:Display.w1(16)}}></Image>
                            </TouchableOpacity>
                        </View>
                    </View>
                )
            }

            cardView.push(
                <TouchableOpacity onPress={()=>{
                    if(this.props.addCard){
                        this.props.addCard();
                    }
                }} key ={"card_add"} style={{height:Display.w1(40)}}>
                    <View style={[styles.line,styles.middle]}>
                        <View style={[styles.line,styles.middle,styles.flex]}>
                            <Image source={require("../img/mine/wallet/addCards.png")} style={{width:Display.w1(20),height:Display.w1(20)}}></Image>
                            <TextView style={[styles.fontDeep14,{marginLeft:Display.w1(6)}]}>添加银行卡</TextView>
                        </View>
                        <View style={{padding:Display.w1(10)}}>
                            <Image source={require("../img/merchant/plusBlack.png")}
                                   style={{width:Display.w1(16),height:Display.w1(16)}}></Image>
                        </View>
                    </View>
                </TouchableOpacity>
            )
        }

        let offlineView = null;
        if (this.props.offline) {
            offlineView = <View style={{height:Display.w1(40)}}>
                <View style={[styles.line,styles.middle]}>
                    <View style={[styles.line,styles.middle,styles.flex]}>
                        <TextView style={[styles.fontDeep14,{marginLeft:Display.w1(6)}]}>{'对公转账'}</TextView>
                    </View>
                    <TouchableOpacity onPress={()=>{
                        this.selectPay('offline', 'offline');
                    }} style={{padding:Display.w1(10)}}>
                        <Image source={this.props.selectType == 'offline' ? require("../img/merchant/dotSelect.png"):require("../img/merchant/dotUnselect.png")}
                               style={{width:Display.w1(16),height:Display.w1(16)}}></Image>
                    </TouchableOpacity>
                </View>
            </View>
        }



        return (
            <TouchableOpacity activeOpacity={1} style={[{height:Display.w1(415),backgroundColor:"#ffffff",borderTopLeftRadius:6, borderTopRightRadius:6,}]}>
                <View style={[styles.line,styles.centerView,{width:constant.WINDOW.width,height:Display.w1(40)}]}>
                    <TextView style={[styles.fontBlueMin14]}>请选择支付方式</TextView>
                </View>
                <ScrollView style={[{width:constant.WINDOW.width,height:Display.w1(375)}]}>
                    <View style={{marginLeft:Display.w1(15),marginRight:Display.w1(15)}}>
                        {
                            this.props.online == 0 && this.props.offline == 0 ?
                                <TextView style={[styles.fontDeep14,{marginLeft:Display.w1(6)}]}>暂无可用的支付方式</TextView>
                                :null
                        }
                        {this.props.online ? thirdView : null}
                        {this.props.online ? <Divider/> : null}
                        {offlineView}
                        {offlineView ? <Divider/> :null}
                        {
                            this.props.online ?
                                <View>
                                    <View style={[styles.line,styles.middle,{height:Display.w1(40)}]}>
                                        <Image source={require("../img/mine/wallet/cardPay.png")} style={{width:Display.w1(20),height:Display.w1(20)}}></Image>
                                        <TextView style={[styles.fontDeep14,{marginLeft:Display.w1(6)}]}>银行卡支付</TextView>
                                    </View>
                                    <View style={{marginLeft:Display.w1(25)}}>
                                        {unionPayView}
                                    </View>
                                    <View style={{marginLeft:Display.w1(25)}}>
                                        {cardView}
                                    </View>
                                </View>
                                :
                                null
                        }
                    </View>
                </ScrollView>
            </TouchableOpacity>
        );
    }
}
export default ThridPartyPopus;
