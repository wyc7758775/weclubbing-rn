'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, DeviceEventEmitter, Platform, ScrollView, TouchableOpacity, Image, Dimensions} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import api from "../core/api";
import NavView from '../core/NavView';
import press from '../core/press';
import util from '../core/util';

import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";

import UserView from "../core/UserView";
import Display from "../core/Display";
import BankCardItem from "./BankCardItem";
import WalletBankCardNew from "./WalletBankCardNew";

import ArrowRight from "../component/ArrowRight";
import PayPasswordPopup from "../component/PayPasswordPopup";
import PayPasswordErrorPopup from "../component/PayPasswordErrorPopup";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class MineBankCardManager extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
            refresh:false,
        };

        this.data = null;
        if (this.props.navigation.state.params.data){
            this.data = this.props.navigation.state.params.data;
        }
    }

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    btnDelBankCard = () => {
        if (!this.data) {
            return;
        }
        
        util.AlertDialog('提示', '是否解除绑定该银行卡', this.bankCardDel);
    }

    bankCardDel = () => {
        if (!this.data) {
            return;
        }

        if(this.passwordPopup){
            if(this.passwordPopup){
                //this.passwordPopup.CheckBeforeTrading(0);
                this.passwordPopup.InputPassWordOnly();
            }
        }else{
            Toast.show('支付密码验证出错', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }

        // var params = {};
        // params.id = this.data.id;
        // api.bankerCard_del(params, this.bankCardDelSuccess, this.bankCardDelError);
        // this.setState({status:'loading'});
    }

    bankCardDelSuccess = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        DeviceEventEmitter.emit('bankCardReload');
        this.exitView();
        Toast.show('解除绑定成功 '+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    bankCardDelError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show('解除绑定失败 '+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    editOnPress = (data) => {
        this.data = data;
        this.setState({refresh:true});
    }

    //密码部分
    checkPinSuccess=(pin)=>{
        var params = {};
        params.id = this.data.id;
        if(this.data && this.data.isCompanyAccount == 1){
            params.isCompany = 1;
            api.bankerCard_del(params, this.bankCardDelSuccess, this.bankCardDelError);
        }else{
            params.isCompany = 0;
            api.bankerCard_del(params, this.bankCardDelSuccess, this.bankCardDelError);
        }
        this.setState({status:'loading'});
    }

    showPswErrPopup = () => {
        if (this.passwordErrorPopup){
            this.passwordErrorPopup.showPopup();
        }
    }

    getCusPswMidView = () => {
        return (
            <View style={[styles.centerView, {width:'100%' ,height:Display.w1(140)}]}>
                <TextView style={{fontSize:20, color:'#323232'}}>解绑银行卡</TextView>
                <TextView style={{fontSize:16, color:'#323232', marginTop:Display.w1(25)}}>请输入支付密码验证身份</TextView>
            </View>
        );
    }

    renderContentView = () => {
        if (!this.data) {
            return null;
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="银行卡"/>
                <ScrollView>
                    <View style={[styles.centerView, {width:'100%', height:Display.w1(185)}]}>
                        <BankCardItem data={this.data}/>
                    </View>
                    {
                        !this.data.isCompanyAccount && this.data.isCompanyAccount == 1 ?
                            null
                            :
                            <TouchableOpacity style={{height:Display.w1(45), marginTop:Display.w1(35)}} onPress={
                                press.onPress( ()=>{
                                    if(this.data && this.data.isCompanyAccount  == 1){
                                        this.openView('BankCardNewCompany', {showTitle:true,bIsEdit:true, editData:this.data, editOnPress:this.editOnPress})
                                    }else{
                                        this.openView('BankCardNewPersonal', {showTitle:true,bIsEdit:true, editData:this.data, editOnPress:this.editOnPress})
                                    }
                                })

                            }>
                                <View style={[styles.line, styles.middle, styles.flex, {marginLeft:Display.w1(15), marginRight:Display.w1(15)}]}>
                                    <TextView style={{fontSize:16, color:'#323232'}}>修改持卡信息</TextView>
                                    <View style={styles.flex}/>
                                    <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#a0a0a0'}/>
                                </View>
                                <View style={{height:1, width:Display.w1(360), marginLeft:Display.w1(15), backgroundColor:'#eee'}}/>
                            </TouchableOpacity>
                    }
                    <TouchableOpacity style={{height:Display.w1(45)}} onPress={press.onPress(this.btnDelBankCard)}>
                        <View style={[styles.line, styles.middle, styles.flex, {marginLeft:Display.w1(15), marginRight:Display.w1(15)}]}>
                            <TextView style={{fontSize:16, color:'#fb5c56'}}>解除绑定</TextView>
                            <View style={styles.flex}/>
                            <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#a0a0a0'}/>
                        </View>
                        <View style={{height:1, width:Display.w1(360), marginLeft:Display.w1(15), backgroundColor:'#eee'}}/>
                    </TouchableOpacity>
                </ScrollView>
                <View style={[styles.absolute, {width: screenW}]}>
                    <PayPasswordPopup
                        ref={(ref)=>{
                            this.passwordPopup=ref;
                        }}
                        onPressSetState={ (state)=>{ this.setState({status:state}) } }
                        onPressCheckPinSuccess={this.checkPinSuccess}
                        onPressPswErr={this.showPswErrPopup}
                        middleView={this.getCusPswMidView()}
                        scenesRouteName={'MineBankCardManager'}
                    />
                </View>
                <View style={[styles.absolute, {width: screenW}]}>
                    <PayPasswordErrorPopup
                        ref={(ref)=>{
                            this.passwordErrorPopup=ref;
                        }}
                        onPressAngain={()=>{
                            this.showPswErrPopup();
                            this.passwordPopup.touchOnPress();
                        }}
                        onPressReset={()=>{
                            this.showPswErrPopup();
                            this.openView("MineResetPayPassword");
                        }}
                    />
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
export default MineBankCardManager;
