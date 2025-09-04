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
import promoterApi from "./api/api";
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

import WalletSettlementWaitingBill from "../wallet/WalletSettlementWaitingBill";

import WalletSettlementWithdrawalCompany from "../wallet/WalletSettlementWithdrawalCompany";
import HtmlContent from "../HtmlContent";
import IndustryConstant from "../industry/IndustryConstant";

import AuthcIdentityCard from "../Identity/AuthcIdentityCard";
import AuthcPromoterIdentity from "../Identity/AuthcPromoterIdentity";
import MineMerchantBankCard from "./MineMerchantBankCard";
import RedBadge from "../component/RedBadge";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class PromoterEarnings extends NavView {

    constructor(props) {
        super(props);
        var waitingBillCount = 0;
        if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.promotionRevenueBillCount) {
            waitingBillCount = api.d.personalMsgTipsData.promotionRevenueBillCount;
        }

        this.state = {
            status:'loading',
            bShowMoney:true,
            bShowUnReadedGift:false,
            waitingBillCount:waitingBillCount,
            isRefreshing:false,
            licenseData:null,    //身份证认证信息
            idCardCertData:null,    //身份证认证信息
        };
    }

    componentDidMount() {
        //收到监听
        this.listener = DeviceEventEmitter.addListener('rechargeReload',this.rechargeEvent);
        this.listenerBankCard = DeviceEventEmitter.addListener('bankCardReload',this.load);
        this.listenerIdCard = DeviceEventEmitter.addListener('IdCardCertSuccess',this.loadAuthcInfo);
        this.listenerWaitingBill = DeviceEventEmitter.addListener('msgCenter_unread_promotionWalletBillCount', (count)=>{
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
        api.authcCertFind(null, "license",
            (status, resultCode, message, data) => {
                if (data) {
                    this.setState({licenseData: data});
                }
            }
        );
        api.authcCertFind(null, "idCard",
            (status, resultCode, message, data) => {
                if (data) {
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
        this.loadAuthcInfo();
    }

    cashWithDrawal = () =>{
        this.openView("WalletSettlementWithdrawalCompany", {mode:'merchant', licenseData:this.state.licenseData});
    }

    btnHistory = () =>{
       this.openView("WalletWithdrawalCompanyHistory");
    }

    //打开常见问题
    openIssue =()=>{
        this.openView("HtmlContent",{content:{title:"金额问题",url:IndustryConstant.promoter_wallet_money}})
    }

    jumpToAuthentication = () => {
        this.openView('AuthcIdentityCard');
    }

    jumpToPromoterIdentity = () => {
        this.openView('AuthcPromoterIdentity');
    }

    getCertView = (type) => {
        let data = null;
        if (type == 'license') {
            data = this.state.licenseData;
        }else if (type == 'idCard') {
            data = this.state.idCardCertData;
        }
        let text = '未认证';
        let bgColor = '#F6F6F6';
        let textColor = '#808080';
        if (data) {
            let status = data.status;
            if(status === 2){
                text = '已认证'
                bgColor = '#E0EFFF';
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
        let waiting = api.d.merchant_waiting;
        let pending = api.d.merchant_pending;
        let bankCards = api.d.merchantBankCard;
        let incomeWait = api.d.merchant_incomeWait;

        if(!waiting){
            waiting = 0;
        }
        if(!pending){
            pending = 0;
        }
        if(!bankCards){
            bankCards = 0;
        }
        if(!incomeWait){
            incomeWait = 0;
        }
        const promoter = api.d.user && api.d.user.promoter && api.d.user.promoter == 1 ;// 是否是推广员

		return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="收益提现"/>
                <ScrollView  style={{backgroundColor:"#f6f6f6"}}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                >
                    {/*<View style={[styles.line, styles.centerView, {height:Display.w1(22), backgroundColor:"#eeeeee"}]}>*/}
                        {/*<Image style={{width:Display.w1(11), height:Display.w1(11)}} source={require('../img/icon/voice.png')}/>*/}
                        {/*<TextView style={{fontSize:10, marginLeft:Display.w1(10), marginRight:Display.w1(10), color:'#5fa4e9', width:Display.w1(310)}} ellipsizeMode={"tail"} numberOfLines={1}>依据国家法律规定，提现需绑定个人身份，企业需绑定对公银行卡</TextView>*/}
                    {/*</View>*/}
                    <View style={{backgroundColor:"#fff"}}>
                        <View style={[styles.centerView, {width:screenW}]}>
                            <ImageBackground style={[styles.middle, {marginTop:Display.w1(16), width:Display.w1(375), height:Display.w1(212)}]} source={require('../img/mine/wallet/bg1.png')}>
                                <View style={[styles.line, styles.middle, {marginTop:Display.w1(5), width:Display.w1(343), height:Display.w1(31), paddingLeft:Display.w1(16)}]}>
                                    <TextView style={{fontSize:12, color:'#fff'}}>可提现推广收益(元)</TextView>
                                    <View style={styles.flex}/>
                                    <TouchableOpacity onPress={this.openIssue} style={[styles.line, styles.middle, {height:'100%', paddingHorizontal:Display.w1(16)}]}>
                                        <Image style={{width:Display.w1(12), height:Display.w1(12), tintColor:'#fff', marginRight:Display.w1(4)}} source={require('../img/icon/help.png')}/>
                                        <TextView style={{fontSize:11, color:'#fff'}}>金额问题</TextView>
                                    </TouchableOpacity>
                                </View>
                                <View style={{height:1, backgroundColor:'#fff', width:Display.w1(343)}}/>
                                <View style={[styles.centerView, {height:Display.w1(144) }]}>
                                    <TextView style={{fontSize:48, fontWeight:'500', color:'#fff', height:Display.w1(67)}}>{util.fen2yuan(waiting)}</TextView>
                                    <View style={[styles.centerView, {marginTop:Display.w1(4), paddingHorizontal:Display.w1(4), paddingTop:Display.w1(4)}]}>
                                        <TouchableOpacity onPress={this.cashWithDrawal} style={[styles.centerView, {width:Display.w1(160), height:Display.w1(40), borderRadius:20, backgroundColor:'#fff'}]}>
                                            <TextView style={{fontSize:16, color:'#2c78c4'}}>结算提现</TextView>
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
                            <TouchableOpacity onPress={()=>{this.openView("WalletSettlementWaitingBill", {mode:'merchant'})}} style={[styles.centerView, {flex:1}]}>
                                <View style={[styles.line, styles.centerView, {width: Display.w1(98), height: Display.w1(24), borderRadius: 12, backgroundColor: "#f4f6f9"}]}>
                                    <TextView style={{fontSize:14, color:'#37424d'}}>未审核金额</TextView>
                                </View>
                                <View style={[styles.line, styles.bottom, {marginTop:Display.w1(10)}]}>
                                    <TextView style={{fontSize:16, color:global_mainColor.mainColor, marginBottom:Display.w1(3), fontWeight:'500'}}>¥</TextView>
                                    <TextView style={{fontSize:24, color:global_mainColor.mainColor, fontWeight:'500'}}>{util.fen2yuan(pending)}</TextView>
                                </View>
                            </TouchableOpacity>
                            <View style={{width:1, height:Display.w1(48), backgroundColor:'#eee'}}/>
                            <TouchableOpacity onPress={()=>{this.openView("WillIncome",{defaultType:1})}} style={[styles.centerView, {flex:1}]}>
                                <View style={[styles.line, styles.centerView, {width: Display.w1(98), height: Display.w1(24), borderRadius: 12, backgroundColor: "#f4f6f9"}]}>
                                    <TextView style={{fontSize:14, color:'#37424d'}}>待收入</TextView>
                                </View>
                                <View style={[styles.line, styles.bottom, {marginTop:Display.w1(10)}]}>
                                    <TextView style={{fontSize:16, color:'#37424d', marginBottom:Display.w1(3), fontWeight:'500'}}>¥</TextView>
                                    <TextView style={{fontSize:24, color:'#37424d', fontWeight:'500'}}>{util.fen2yuan(incomeWait)}</TextView>
                                </View>
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity style={[styles.centerView, {marginTop:Display.w1(16),marginBottom:Display.w1(12),flex:1}]} onPress={press.onPress( ()=>{ this.openView('MineMerchantBankCard'); } )}>
                            <Image style={[styles.absolute,{width:Display.w1(343),height:Display.w1(40)}]} source={require("./images/bank-bg.png")}></Image>
                            <View style={[styles.line, styles.centerView, {width:Display.w1(343),height:Display.w1(40),paddingRight:Display.w1(24),paddingLeft:Display.w1(24)}]}>
                                <TextView style={{fontSize:16, color:'#37424D'}}>企业银行卡</TextView>
                                <View style={{flex:1}}></View>
                                <TextView style={{fontSize:24, color:'#808080', fontWeight:'500'}}>{bankCards}</TextView>
                            </View>
                        </TouchableOpacity>
                    </View>
                    <TouchableOpacity style={[styles.line, styles.middle, {marginTop:Display.w1(16),height:Display.w1(48), paddingLeft:Display.w1(15), paddingRight:Display.w1(15), backgroundColor:"#fff"}]}
                                      onPress={press.onPress(this.btnHistory)}
                    >
                        <Image style={{width:Display.w1(20), height:Display.w1(20), resizeMode:'contain'}} source={require('../img/promoter/icon_withdrawal_record.png')}/>
                        <TextView style={{fontSize:16, color:'#37424D', marginLeft:Display.w1(9)}}>提现记录</TextView>
                        <View style={styles.flex}/>
                        <Image style={{width:Display.w1(16), height:Display.w1(16), resizeMode:'contain'}} source={require("./images/icon_forward.png")}/>
                    </TouchableOpacity>
                    <View style={{width:screenW, height:1, marginLeft:Display.w1(15), backgroundColor:"#eeeeee"}}/>
                    <TouchableOpacity style={[styles.line, styles.middle, {height:Display.w1(48), paddingLeft:Display.w1(15), paddingRight:Display.w1(15), backgroundColor:"#fff"}]}
                                      onPress={()=>{this.openView("WillIncome")}}
                    >
                        <Image style={{width:Display.w1(20), height:Display.w1(20), resizeMode:'contain'}} source={require('./images/icon_profit.png')}/>
                        <TextView style={{fontSize:16, color:'#37424D', marginLeft:Display.w1(9)}}>奖励金</TextView>
                        <View style={styles.flex}/>
                        <Image style={{width:Display.w1(16), height:Display.w1(16), resizeMode:'contain'}} source={require("./images/icon_forward.png")}/>
                    </TouchableOpacity>
                    <View style={{width:screenW, height:1, marginLeft:Display.w1(15), backgroundColor:"#eeeeee"}}/>
                    <TouchableOpacity style={[styles.line,styles.middle, {height:Display.w1(48), paddingLeft:Display.w1(15), paddingRight:Display.w1(15), backgroundColor:"#fff"}]} onPress={this.jumpToAuthentication}>
                        <Image style={{width:Display.w1(20), height:Display.w1(20), resizeMode:'contain'}} source={require("../img/promoter/icon_idcard.png")}/>
                        <TextView style={{fontSize:16, color:'#323232', marginLeft:Display.w1(9)}}>实名认证</TextView>
                        <View style={styles.flex}/>
                        {this.getCertView('idCard')}
                        <Image style={{width:Display.w1(16), height:Display.w1(16), resizeMode:'contain'}} source={require("./images/icon_forward.png")}/>

                        {/*<ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#cdcdcd'}/>*/}
                    </TouchableOpacity>
                    <View style={{width:screenW, height:1, marginLeft:Display.w1(15), backgroundColor:"#eeeeee"}}/>
                    <TouchableOpacity style={[styles.line, styles.middle, {height:Display.w1(48), paddingLeft:Display.w1(15), paddingRight:Display.w1(15), backgroundColor:"#fff"}]}
                                      onPress={press.onPress(this.jumpToPromoterIdentity)}
                    >
                        <Image style={{width:Display.w1(20), height:Display.w1(20), resizeMode:'contain'}} source={require('../img/promoter/icon_qualifications.png')}/>
                        <TextView style={{fontSize:16, color:'#323232', marginLeft:Display.w1(9)}}>资质认证</TextView>
                        <View style={styles.flex}/>
                        {this.getCertView('license')}
                        <Image style={{width:Display.w1(16), height:Display.w1(16), resizeMode:'contain'}} source={require("./images/icon_forward.png")}/>
                    </TouchableOpacity>

                    {
                        !promoter ?
                            <TouchableOpacity onPress={()=>{
                                this.openView("MinePromoterApply");
                            }} style={{margin:Display.w1(12)}}>
                                <Image style={{width:Display.w1(351), height:Display.w1(80), resizeMode:'contain'}} source={require('./images/be_promoter.png')}/>
                            </TouchableOpacity>:null
                    }

                </ScrollView>
                {/*提示框*/}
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

export default PromoterEarnings;
