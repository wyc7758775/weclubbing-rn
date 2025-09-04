'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View,DeviceEventEmitter,Platform,ScrollView,TouchableOpacity,Image} from 'react-native';

import styles from "../core/styles";
import NavView from '../core/NavView';

import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";

import UserView from "../core/UserView";
import Display from "../core/Display";

import promoterApi from "./api/api";
import AuthcPromoterIdentity from "../Identity/AuthcPromoterIdentity";

class MineMerchantBankCard extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
            bankCardData:null,
        };

    }

    componentDidMount() {
        this.load();

        this.listenerBankCard = DeviceEventEmitter.addListener('bankCardReload',this.load);
        this.listenerReload = DeviceEventEmitter.addListener('rechargeReload',this.load);
    }

    componentWillUnmount(){
        this.listenerBankCard.remove();
        this.listenerReload.remove();
    }

    load = () => {
        this.setState({status:'loading'});
        promoterApi.merchantBankCard(this.bankerCardSuccess, this.bankerCardError);
    }

    bankerCardSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({bankCardData:data});
        }
        this.setState({status:'content'});
    }

    bankerCardError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
    }

    renderEmptyView = () => {
        return (
            <View style={[styles.centerView, {height:'100%'}]}>
                <Image source={require("../img/empty/merchantNomalEmpty.png")} style={{width:Display.w1(120),height:Display.w1(120)}}></Image>
                <TextView style={{fontSize:16,color:'#5FA4E9', marginTop:Display.w1(40)}}>{'没有完成资质认证，暂无企业银行卡'}</TextView>
                <TouchableOpacity style={[styles.centerView, {width:Display.w1(80), height:Display.w1(28), backgroundColor:global_mainColor.mainColor, borderRadius:14, marginTop:Display.w1(20)}]}
                    onPress={()=>{ this.openView('AuthcPromoterIdentity') }}
                >
                    <TextView style={{fontSize:12,color:'#FFF'}}>{'资质认证'}</TextView>
                </TouchableOpacity>
            </View>
        );
    }

    renderBankCardView = () => {
        if (!this.state.bankCardData) {
            return null;
        }

        return (
            <View style={{backgroundColor:'#fff'}}>
                <View style={{height:Display.w1(8), backgroundColor:'#F6F6F6'}}/>
                <View style={[styles.line, styles.middle, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                    <TextView style={[styles.fontDeep14]}>持卡人姓名</TextView>
                    <View style={{flex:1}}/>
                    <TextView selectable={true} style={[{fontSize: 14, color:'#37424D'}]}>{this.state.bankCardData.name}</TextView>
                </View>
                <View style={{height:1, marginLeft:Display.w1(16), backgroundColor:'#F6F6F6'}}/>
                <View style={[styles.line, styles.middle, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                    <TextView style={[styles.fontDeep14]}>身份证号码</TextView>
                    <View style={{flex:1}}/>
                    <TextView selectable={true} style={[{fontSize: 14, color:'#37424D'}]}>{this.state.bankCardData.idCard}</TextView>
                </View>
                <View style={{height:Display.w1(8), backgroundColor:'#F6F6F6'}}/>
                <View style={[styles.line, styles.middle, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                    <TextView style={[styles.fontDeep14]}>银行卡卡号</TextView>
                    <View style={{flex:1}}/>
                    <TextView selectable={true} style={[{fontSize: 14, color:'#37424D'}]}>{this.state.bankCardData.bankCard}</TextView>
                </View>
                <View style={{height:1, marginLeft:Display.w1(16), backgroundColor:'#F6F6F6'}}/>
                <View style={[styles.line, styles.middle, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                    <TextView style={[styles.fontDeep14]}>银行预留手机号</TextView>
                    <View style={{flex:1}}/>
                    <TextView selectable={true} style={[{fontSize: 14, color:'#37424D'}]}>{this.state.bankCardData.phone}</TextView>
                </View>
            </View>
        );
    }

    renderContentView = () => {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="企业银行卡"/>
                <View style={{backgroundColor: "#f6f6f6", flex:1}}>
                    {
                        this.state.bankCardData == null && this.state.status == 'content' ?
                            this.renderEmptyView()
                            :null
                    }
                    {this.renderBankCardView()}
                </View>
            </View>
        );
	};

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView  view={this.renderView} />
        );
    }
}
export default MineMerchantBankCard;
