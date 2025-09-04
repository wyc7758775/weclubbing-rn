'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {DeviceEventEmitter, Dimensions, ScrollView, TouchableOpacity, View, Image, ImageBackground, RefreshControl} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import api from "../core/api";
import NavView from '../core/NavView';
import util from "../core/util";
import UserView from "../core/UserView";
import press from "../core/press";
import Display from "../core/Display";

import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import ArrowRight from "../component/ArrowRight";
import TextView from "../component/TextView";
import ModelAlert from "../component/ModelAlert";
import WalletSettlementCardHistory from "./WalletSettlementCardHistory";
import WalletSettlementWaitingBill from "./WalletSettlementWaitingBill";
import PayPasswordSet from "../PayPasswordSet";
import HtmlContent from "../HtmlContent";
import IndustryConstant from "../industry/IndustryConstant";
import RedBadge from '../component/RedBadge'
import AuthcIdentityCard from "../Identity/AuthcIdentityCard";
import WalletSettlementOutstandingOrder from "./WalletSettlementOutstandingOrder";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class MineWallet extends NavView {

    constructor(props) {
        super(props);
        var waitingBillCount = 0;
        if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.orderRevenueBillCount) {
            waitingBillCount = api.d.personalMsgTipsData.orderRevenueBillCount;
        }
        this.state = {
            status:'loading',
            bShowMoney:true,
            bShowUnReadedGift:false,
            waitingBillCount:waitingBillCount,
            isRefreshing:false,
            idCardCertData:null,    //身份证认证信息
        };
    }

    componentDidMount() {
        //收到监听
        this.listener = DeviceEventEmitter.addListener('rechargeReload',this.rechargeEvent);
        this.listenerBankCard = DeviceEventEmitter.addListener('bankCardReload',this.load);
        this.listenerIdCard = DeviceEventEmitter.addListener('IdCardCertSuccess',this.loadAuthcInfo);
        this.listenerWaitingBill = DeviceEventEmitter.addListener('msgCenter_unread_walletBillCount', (count)=>{
            this.setState({waitingBillCount:count});
        });
        this.load();
        //认证信息
        this.loadAuthcInfo();
    }

    componentWillUnmount(){
        // 移除监听
        this.listener.remove();
        this.listenerBankCard.remove();
        this.listenerIdCard.remove();
        this.listenerWaitingBill.remove();
    }

    load = () => {
        this.setState({status:'loading', isRefreshing:true});
        api.getSettlementSum(this.loadSuccess, this.loadError);
    };

    loadSuccess = (status, resultCode, message, data) => {
        this.setState({status:'content', isRefreshing:false});
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status:'content', isRefreshing:false});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    loadAuthcInfo = () =>{
        //身份认证
        api.authcCertFind(null, "idCard",
            (status, resultCode, message, data) => {
                if (data) {
                    if (data.status == 0) {
                        if (this.alertRef) {
                            this.alertRef.show({
                                title:'实名认证审核失败',
                                description:'因上传的身份证信息不符合审核标准，审核未通过，请重新修改信息提交审核。',
                                sureText:'重新提交',
                                sureTextColor:global_mainColor.mainColor,
                                onPressSure:this.jumpToAuthentication,
                                bShowCancel:false,
                            });
                        }
                    }else if (data.status == 2) {
                        if (this.alertRef && api.d.bHaveShowMineWalletPop !== 1) {
                            this.alertRef.show({
                                title:'推广收益通知',
                                description:'因推广金提现流程改动，现在推广收益金额将调整至“推广管理-收益提现”。',
                                sureText:'我知道了',
                                sureTextColor:global_mainColor.mainColor,
                                onPressSure:()=>{api.save('bHaveShowMineWalletPop', 1)},
                                bShowCancel:false,
                                blankSpaceCanClose:false,
                            });
                        }
                    }
                    this.setState({idCardCertData: data});
                }
            }
        );
    }

    rechargeEvent = (e) => {
        if(e == 'success' || e == 'reload'){
            this.load();
        }
    };

    _onRefresh(){
        if(this.state.isRefreshing){
            return;
        }
        this.load();
    }

    cashWithDrawal = () =>{
        this.openView("WalletSettlementWithdrawalCompany");
    }

    btnHistory = () =>{
       this.openView("WalletWithdrawalCompanyHistory");
    }

    btnSetPayPassword=()=>{
        this.setState({status:'loading'});
        api.personalHavePin(this.checkPinExistSuccess, this.checkPinExistError);
    }

    checkPinExistSuccess=(status, resultCode, message, data)=>{
        this.setState({status:"content"});
        if (data == false){
            //无密码
            this.openViewAuto('PayPasswordSet');
        }else{
            //有密码
            this.openViewAuto('PayPasswordSet', {isChangePsw:true});
        }
    }
    checkPinExistError=(status, resultCode, message, data)=>{
        this.setState({status:"content"});
        Toast.show("加载失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    //打开常见问题
    openIssue =()=>{
        this.openView("HtmlContent",{content:{title:"金额问题",url:IndustryConstant.wallet_money}})
    }

    jumpToAuthentication = () => {
        this.openView('AuthcIdentityCard');
    }

    getIdCardCertView = () => {
        let text = '未认证';
        let bgColor = '#F6F6F6';
        let textColor = '#808080';
        if (this.state.idCardCertData) {
            let status = this.state.idCardCertData.status;
            if(status === 2){
                text = '已认证'
                bgColor = global_mainColor.mainColorOpacityBg;
                textColor = global_mainColor.mainColor;
            }else if(status === 1){
                text = '审核中'
                bgColor = '#FFF5F4';
                textColor = '#FF3B30';
            }else if(status === 0) {
                text = '审核不通过'
                bgColor = '#FFF5F4';
                textColor = '#FF3B30';
            }
        }

        return (
            <View style={{marginRight:Display.w1(12), paddingHorizontal:Display.w1(4), backgroundColor:bgColor, borderRadius:7}}>
                <TextView style={{fontSize:10, color:textColor}}>{text}</TextView>
            </View>
        )
    }

	renderContentView = () => {
        let waiting = api.d.order_waiting;
        let pending = api.d.order_pending;
        let OutstandingOrdersIncome = api.d.OutstandingOrdersIncome;
        let bankCards = api.d.bankCards;

        if(!waiting){
            waiting = 0;
        }
        if(!pending){
            pending = 0;
        }
        if(!OutstandingOrdersIncome){
            OutstandingOrdersIncome = 0;
        }
        if(!bankCards){
            bankCards = 0;
        }

        let wxEnable = api.wxEnable();
		return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="我的收益"/>
                <ScrollView  style={{backgroundColor:"#f6f6f6"}}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                >
                    <View style={{backgroundColor:"#fff"}}>
                        <View style={[styles.centerView, {width:screenW}]}>
                            <ImageBackground style={[styles.middle, {marginTop:Display.w1(16), width:Display.w1(375), height:Display.w1(212)}]} source={require('../img/mine/wallet/bg1.png')}>
                                <View style={[styles.line, styles.middle, {marginTop:Display.w1(5), width:Display.w1(343), height:Display.w1(31), paddingLeft:Display.w1(16)}]}>
                                    <TextView style={{fontSize:12, color:'#fff'}}>可提现金额(元)</TextView>
                                    <View style={styles.flex}/>
                                    <TouchableOpacity onPress={this.openIssue} style={[styles.line, styles.middle, {height:'100%', paddingHorizontal:Display.w1(16)}]}>
                                        <Image style={{width:Display.w1(12), height:Display.w1(12), tintColor:'#fff', marginRight:Display.w1(4)}} source={require('../img/icon/help.png')}/>
                                        <TextView style={{fontSize:11, color:'#fff'}}>金额问题</TextView>
                                    </TouchableOpacity>
                                </View>
                                <View style={{height:0.5, backgroundColor:'#ffffff88', width:Display.w1(343)}}/>
                                <View style={[styles.middle, {height:Display.w1(144)}]}>
                                    <TextView style={{fontSize:48, fontWeight:'500', color:'#fff', height:Display.w1(67), marginTop:Display.w1(13)}}>{util.fen2yuan(waiting)}</TextView>
                                    <View style={{marginTop:Display.w1(4), paddingHorizontal:Display.w1(4), paddingTop:Display.w1(4)}}>
                                        <TouchableOpacity onPress={this.cashWithDrawal} style={[styles.centerView, {width:Display.w1(160), height:Display.w1(40), borderRadius:20, backgroundColor:'#fff'}]}>
                                            <TextView style={{fontSize:16, color:'#2c78c4'}}>收益提现</TextView>
                                        </TouchableOpacity>
                                        <RedBadge
                                            type={'number'} count={this.state.waitingBillCount} propsStyles={{
                                            top: 0,
                                            right: 0
                                        }}
                                        />
                                    </View>

                                </View>
                            </ImageBackground>
                        </View>
                        <View style={[styles.line, styles.centerView]}>
                            <TouchableOpacity onPress={()=>{this.openView("WalletSettlementWaitingBill")}} style={[styles.centerView, {flex:1}]}>
                                <View style={[styles.line, styles.centerView, {width: Display.w1(90), height: Display.w1(24), borderRadius: 12, backgroundColor: "#f4f6f9"}]}>
                                    <TextView style={{fontSize:12, color:'#37424d'}}>未审核金额</TextView>
                                </View>
                                <TextView style={{marginTop:Display.w1(10), fontSize:20, color:global_mainColor.mainColor}}>{util.fen2yuan(pending)}</TextView>
                            </TouchableOpacity>
                            <View style={{width:1, height:Display.w1(48), backgroundColor:'#eee'}}/>
                            <TouchableOpacity style={[styles.centerView, {flex:1}]} onPress={press.onPress( ()=>{ this.openView('WalletSettlementOutstandingOrder'); } )}>
                                <View style={[styles.line, styles.centerView, {width: Display.w1(90),  height: Display.w1(24), borderRadius: 12, backgroundColor: "#f4f6f9"}]}>
                                    <TextView style={{fontSize:12, color:'#37424d'}}>未到账金额</TextView>
                                </View>
                                <TextView style={{marginTop:Display.w1(10), fontSize:20, color:'#37424d'}}>{util.fen2yuan(OutstandingOrdersIncome)}</TextView>
                            </TouchableOpacity>
                            <View style={{width:1, height:Display.w1(48), backgroundColor:'#eee'}}/>
                            <TouchableOpacity style={[styles.centerView, {flex:1}]} onPress={press.onPress( ()=>{ this.openView('MineBankCardList'); } )}>
                                <View style={[styles.line, styles.centerView, {width: Display.w1(90),  height: Display.w1(24), borderRadius: 12, backgroundColor: "#f4f6f9"}]}>
                                    <TextView style={{fontSize:12, color:'#37424d'}}>我的银行卡</TextView>
                                </View>
                                <TextView style={{marginTop:Display.w1(10), fontSize:20, color:'#37424d'}}>{bankCards}</TextView>
                            </TouchableOpacity>
                        </View>
                        <View style={{height:Display.w1(16)}}/>
                    </View>
                    <View style={{width:screenW, height:Display.w1(10), backgroundColor:"#f6f6f6"}}/>
                    <TouchableOpacity onPress={()=>{this.openView("WalletSettlementCardHistory")}} style={[styles.line, styles.middle, {height:Display.w1(48), paddingLeft:Display.w1(15), paddingRight:Display.w1(15), backgroundColor:"#fff"}]}>
                        <Image style={{width:Display.w1(20), height:Display.w1(20), tintColor:'#808080'}} source={require('../img/mine/wallet/cash_record.png')}/>
                        <TextView style={{fontSize:16, color:'#323232', marginLeft:Display.w1(15)}}>收支记录</TextView>
                        <View style={styles.flex}/>
                        <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#cdcdcd'}/>
                    </TouchableOpacity>
                    <View style={{width:screenW, height:1, marginLeft:Display.w1(15), backgroundColor:"#eeeeee"}}/>
                    <TouchableOpacity style={[styles.line, styles.middle, {height:Display.w1(48), paddingLeft:Display.w1(15), paddingRight:Display.w1(15), backgroundColor:"#fff"}]}
                                      onPress={press.onPress(this.btnHistory)}
                    >
                        <Image style={{width:Display.w1(20), height:Display.w1(20), tintColor:'#808080'}} source={require('../img/mine/wallet/icon_withdrawal_record.png')}/>
                        <TextView style={{fontSize:16, color:'#323232', marginLeft:Display.w1(15)}}>提现记录</TextView>
                        <View style={styles.flex}/>
                        <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#cdcdcd'}/>
                    </TouchableOpacity>
                    <View style={{width:screenW, height:1, marginLeft:Display.w1(15), backgroundColor:"#eeeeee"}}/>
                    <TouchableOpacity style={[styles.line,styles.middle, {height:Display.w1(48), paddingLeft:Display.w1(15), paddingRight:Display.w1(15), backgroundColor:"#fff"}]} onPress={this.jumpToAuthentication}>
                        <Image style={{width:Display.w1(20), height:Display.w1(20), tintColor:'#808080', resizeMode:'contain'}} source={require("../img/merchant/checkinIdcard.png")}/>
                        <TextView style={{fontSize:16, color:'#323232', marginLeft:Display.w1(15)}}>身份认证</TextView>
                        <View style={styles.flex}/>
                        {this.getIdCardCertView()}
                        <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#cdcdcd'}/>
                    </TouchableOpacity>
                    <View style={{width:screenW, height:1, marginLeft:Display.w1(15), backgroundColor:"#eeeeee"}}/>
                    <TouchableOpacity style={[styles.line, styles.middle, {height:Display.w1(48), paddingLeft:Display.w1(15), paddingRight:Display.w1(15), backgroundColor:"#fff"}]}
                                      onPress={press.onPress(this.btnSetPayPassword)}
                    >
                        <Image style={{width:Display.w1(20), height:Display.w1(20), tintColor:'#808080'}} source={require('../img/mine/wallet/install.png')}/>
                        <TextView style={{fontSize:16, color:'#323232', marginLeft:Display.w1(15)}}>支付设置</TextView>
                        <View style={styles.flex}/>
                        <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#cdcdcd'}/>
                    </TouchableOpacity>
                </ScrollView>
                <ModelAlert ref={(ref) => {
                    this.alertRef = ref;
                }} title={'提示'}/>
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

export default MineWallet;
