'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, DeviceEventEmitter, Image, TouchableOpacity, ScrollView} from 'react-native';

import Toast from "react-native-root-toast";
import NavView from "../core/NavView";
import * as util from "../core/util";
import * as api from "../core/api";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import ArrowRight from "../component/ArrowRight";
import styles from "../core/styles";
import * as Display from "../core/Display";
import MultiView from "../component/multiview";
import UserView from "../core/UserView";
import ButtonSubmit from "../component/ButtonSubmit";
import AnimatedBottomView from "../component/AnimatedBottomView";
import Divider from "../component/Divider";
import PopupWindow from "../component/PopupWindow";
import DropDownMenu from "../component/DropDownMenu";
import constant from "../core/constant";
import MineBankCardList from "./MineBankCardList";
import WalletBankCardNew from "./WalletBankCardNew";
import BankCardSourceConfig from "./BankCardSourceConfig";
import press from "../core/press";
import PayPasswordErrorPopup from "../component/PayPasswordErrorPopup";
import PayPasswordPopup from "../component/PayPasswordPopup";
import ModelAlert from "../component/ModelAlert";
import IndustryConstant from "../industry/IndustryConstant";
import Authc from "../Identity/Authc";
import promoterApi from "../promoter/api/api";
import AuthcPromoterIdentity from "../Identity/AuthcPromoterIdentity";


class WalletCashWthdrawal extends NavView {

    constructor(props) {
        super(props);

        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
        }

        this.mode = "order";        //提现入口，order:个人收益提现，只有代扣代缴方式  merchant：推广员收益提现，可以选择代扣代缴或者对公转账方式（现在改成认证营业执照后只能对公转账，之前只能代扣代缴）
        if (this.props.navigation.state.params && this.props.navigation.state.params.mode)
        {
            this.mode = this.props.navigation.state.params.mode;
        }

        this.licenseData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.licenseData)
        {
            this.licenseData = this.props.navigation.state.params.licenseData;
        }

        this.allSum = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.allSum)
        {
            this.allSum = this.props.navigation.state.params.allSum;
        }

        this.time = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.time)
        {
            this.time = this.props.navigation.state.params.time;
        }

        let type = '';
        if (this.mode == 'merchant') {
            if (this.licenseData && this.licenseData.status == 2) {
                type = 'merchant'
            }else {
                type = 'user'
            }
        }else {
            type = 'user';
        }
        this.state={
            status:"content",
            showSelect:false,
            defaultCard:null,
            cardList:[],         //个人银行卡列表
            merchantCard:null,         //对公银行卡
            selectedCard:0,
            type:type,        //提现方式，user:扣代缴方式   merchant:公转账方式
            showSelectType:false,
            serviceRatio:1,
            servicePerAmount:2,
        };

        this.total = 0;
        this.charge = 0;
        if(this.allSum && this.allSum.packageAmount){
            var as = this.allSum.packageAmount;
            var sa = this.allSum.serviceAmount ? this.allSum.serviceAmount :0;
            this.total = util.fen2yuan(as - sa);
        }

        if(this.allSum && this.allSum.serviceAmount){
            this.charge = util.fen2yuan(this.allSum.serviceAmount);
        }

        // this.codes = [];
        // if(this.data && this.data.length>0){
        //     for(var i = 0;i<this.data.length;i++){
        //         this.codes.push(this.data[i].code);
        //         this.total = this.total + this.data[i].amount;
        //     }
        // }
        // this.charge = (this.total*0.01 + 2).toFixed(2);
        // this.total = (this.total- this.charge).toFixed(2);


    }

    componentDidMount() {
        this.load();
        if (this.mode == 'merchant') {
            this.loadAuthc()     //身份认证
        }
        this.listenerBankCard = DeviceEventEmitter.addListener('bankCardReload',this.load);
        this.listenerBankCardReload = DeviceEventEmitter.addListener('rechargeReload',this.load);
        this.listenerMerchantBankCard = DeviceEventEmitter.addListener('IdCardCertSuccess',this.load);
    }
    componentWillUnmount(){
        this.listenerBankCard.remove();
        this.listenerBankCardReload.remove();
        this.listenerMerchantBankCard.remove();
    }

    loadAuthc = () => {
        api.authcCertFind(null, "license",
            (status, resultCode, message, data) => {
                if (data && data.status == 2) {
                    this.setState({type: 'merchant'});
                }else {
                    this.setState({type: 'user'});
                }
            },
        );
    };

    load = () => {
        //获取银行卡
        this.loadBankInfo();
        this.loadService();
    };
    loadService = () =>{
        let params = {};
        api.billout_merchant_billout_service(params,this.serviceSuccess,this.serviceError)
    }

    serviceSuccess = (status, resultCode, message, data) =>{
        if(data && data.serviceRatio && data.servicePerAmount){
            this.setState({
                serviceRatio:data.serviceRatio*100,
                servicePerAmount:util.fen2yuan(data.servicePerAmount,true)
            })
        }
    }

    serviceError = () =>{

    }

    loadBankInfo = () => {
        if (this.state.type == 'user') {
            //获取商家银行列表
            api.bankerCard_list(this.loadUListSuccess,this.loadUListError);
        }else if (this.state.type == 'merchant') {
            promoterApi.merchantBankCard(this.bankerCardSuccess, this.bankerCardError);
        }
    }

    loadUListSuccess = (status, resultCode, message, data) => {
        if(data){
            var arr = this.state.cardList;
            var defaultCard = 0;
            for(var i = 0;i<data.length;i++){
                arr.push(data[i]);
                //默认银行卡
                if(data[i].isDefaultEnum == "YES"){
                    defaultCard = i;
                }
            }
            this.setState({cardList:arr,selectedCard:defaultCard});
            if(arr && arr.length == 0){
                if (this.alertRef) {
                    this.alertRef.show({
                        description: '您还未绑定银行卡，请添加要提现的银行卡', onPressSure:this.addBankCard, sureText: '前去添加'
                    });
                }
            }
        }
    };
    loadUListError = (status, resultCode, message, data) => {
    };

    bankerCardSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({merchantCard:data});
        }else {
            if (this.alertRef) {
                this.alertRef.show({
                    description: '您还未绑定银行卡，请添加要提现的银行卡', onPressSure:this.addBankCard, sureText: '前去添加'
                });
            }
        }
    }

    bankerCardError = (status, resultCode, message, data) => {
    }

    getTotalAmount = () => {
        let total = 0;
        if(this.allSum && this.allSum.packageAmount){
            var as = this.allSum.packageAmount;
            var sa = this.allSum.serviceAmount ? this.allSum.serviceAmount :0;
            total = as - sa;
            if (this.allSum.taxAmount) {
                total -= this.allSum.taxAmount;
            }
        }
        return total;
    }

    addBankCard = ()=>{
        if (this.state.type == 'user') {
            this.openView("BankCardNew")
        }else if (this.state.type == 'merchant') {
            this.openView("AuthcPromoterIdentity")
        }
    }

    submit =()=>{
        var card = null;

        if (!this.state.type) {
            Toast.show("为获取到提现方式", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (this.state.type == 'user') {
            if(this.state.cardList.length>0 && this.state.cardList[this.state.selectedCard]){
                card = this.state.cardList[this.state.selectedCard];
            }
        }else if (this.state.type == 'merchant') {
            card = this.state.merchantCard;
        }

        // if(this.codes == null || this.codes == undefined || this.codes.length==0){
        //     Toast.show("提现订单为空", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     return;
        // }

        if(this.allSum == null || this.allSum == undefined || this.time == null || this.time == undefined){
            Toast.show("提现订单为空", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if(card ==null ||  card.id ==null){
            if (this.alertRef) {
                this.alertRef.show({
                    description: '提现银行卡为空，请添加并选择要提现的银行卡', onPressSure:this.addBankCard, sureText: '前去添加'
                });
            }
            return;
        }

        if(this.passwordPopup && this.getTotalAmount()){
            if(this.passwordPopup){
                this.passwordPopup.InputPassWordOnly();
                // this.passwordPopup.CheckBeforeTrading(this.getTotalAmount());
            }
        }else{
            Toast.show('支付验证出错', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }

    }

    submitSuccess = (status, resultCode, message, data) =>{
        this.setState({status:"content"});
        Toast.show('提现已受理', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('bankCardReload');
        api.getSettlementSum(
            ()=>{
                DeviceEventEmitter.emit('SettlementSumReload');
            }
        );

        let cardBank = ''
        if (this.state.type == 'user') {
            if(this.state.cardList.length>0){
                cardBank = this.state.cardList[this.state.selectedCard];
            }
        }else if (this.state.type == 'merchant') {
            cardBank = this.state.merchantCard;
        }


        var cardNum = "";

        if(cardBank){
            var name = cardBank.bank ? cardBank.bank:"银行卡";
            var num = cardBank.bankCard;
            if(num.length>4){
                num = num.substring(num.length-4);
            }
            cardNum = name+"("+num+")";
        }
        this.changeView("WalletCashWithDrawalFinish",{total:util.fen2yuan(this.getTotalAmount()), charge:this.charge,cardNum:cardNum});

        //this.exitView();
    }

    submitError = (status, resultCode, message, data) =>{
        this.setState({status:"content"});
        if ((resultCode == 'id_card_error') && this.alertRef) {
            this.alertRef.show({
                description: message, onPressSure: () => {
                    this.openView('AuthcIdentityCard');
                }, sureText: '前去认证'
            });
        } else if ((resultCode == 'license_error') && this.alertRef) {
            this.alertRef.show({
                description: message, onPressSure: () => {
                    this.openView('AuthcPromoterIdentity');
                }, sureText: '前去认证'
            });
        } else {
            Toast.show(message, {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
        }
    }

    //密码部分
    checkPinSuccess=(pin)=>{
        var card = null;
        if (this.state.type == 'user') {
            if(this.state.cardList.length>0 && this.state.cardList[this.state.selectedCard]){
                card = this.state.cardList[this.state.selectedCard];
            }
        }else if (this.state.type == 'merchant') {
            card = this.state.merchantCard;
        }

        if(card.id && pin){
            if (this.state.type == 'user') {
                this.setState({status:"loading"});
                var params = {};
                params.bankCardId = card.id;
                params.time = this.time;
                params.mode = this.mode;
                //有对公和对私账号
                if(card.isCompanyAccount == 1){
                    params.isCompany = 1;
                    params.memo = IndustryConstant.APP_NAME_STRING+"对公提现";
                }else{
                    params.isCompany = 0;
                    params.memo = IndustryConstant.APP_NAME_STRING+"个人提现";
                }
                console.log(JSON.stringify(params))
                api.billout_user_pay_all(params,this.submitSuccess,this.submitError);
            }else if (this.state.type == 'merchant') {
                this.setState({status:"loading"});
                var params = {};
                params.memo = IndustryConstant.APP_NAME_STRING+"企业提现";
                api.billout_merchant_pay_all(params, this.submitSuccess, this.submitError);
            }
            // if(card.isCompanyAccount == null || card.isCompanyAccount == undefined || card.isCompanyAccount == 0){
            //     // this.setState({status:"loading"});
            //     // api.billout_user_pay_all(card.id,IndustryConstant.APP_NAME_STRING+"个人提现",this.time,this.submitSuccess,this.submitError);
            // }else{
            //     // this.setState({status:"loading"});
            //     // api.billout_merchant_pay_all(card.id,IndustryConstant.APP_NAME_STRING+"企业提现",this.time,this.submitSuccess,this.submitError);
            // }
        }
    }

    showPswErrPopup = () => {
        if (this.passwordErrorPopup){
            this.passwordErrorPopup.showPopup();
        }
    }

    getCusPswMidView = () => {
        var card = null;
        let isCompanyAccount = null;
        if (this.state.type == 'user') {
            if(this.state.cardList.length>0){
                card = this.state.cardList[this.state.selectedCard];
                isCompanyAccount = 0;
            }
        }else if (this.state.type == 'merchant') {
            card = this.state.merchantCard;
            isCompanyAccount = 1;
        }
        var cardName = "";
        var cardType = "";
        var bankIcon = require('../img/mine/wallet/bankCard/icon/default.png');

        if(card){
            var name = card.bank ? card.bank:"银行卡";
            var num = card.bankCard;
            if(num.length>4){
                num = num.substring(num.length-4);
            }
            cardName = name+" ("+num+")";

            if(isCompanyAccount === 0){
                cardType = "个人";
                if(card && card.isCompanyAccount == 1){
                    cardType = "企业";
                }
            }else if(isCompanyAccount === 1){
                cardType = "企业";
            }
            if (card.bank) {
                bankIcon = BankCardSourceConfig.getBankIcon(card.bank);
            }

        }

        return (
            <View style={[styles.centerView, {width:'100%' ,height:Display.w1(140)}]}>
                <TextView style={{fontSize:14, color:'#323232'}}>提现至</TextView>
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(10)}]}>
                    <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={bankIcon}/>
                    <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(10)}}>{cardName}</TextView>
                    <View style={{paddingLeft:5, paddingRight:5, paddingTop:2, paddingBottom:2, backgroundColor:global_mainColor.mainColor, marginLeft:Display.w1(10), borderRadius:2}}>
                        <TextView style={{fontSize:10, color:'#fff'}}>{cardType}</TextView>
                    </View>
                </View>
                <TextView style={{fontSize:26, color:'#323232', marginTop:Display.w1(25)}}>¥{util.fen2yuan(this.getTotalAmount(), true)}</TextView>
            </View>
        );
    }

    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.screenH = height;
    }

    selectType = (line) => {
        if(line == 0){
            this.setState({type:'user'}, this.loadBankInfo);
        }else if (line == 1) {
            this.setState({type:'merchant'}, this.loadBankInfo);
        }
        this.setState({showSelectType:false});
    }

    selectCashCard =(index)=>{
        this.setState({selectedCard:index,showSelect:false});
    }

    selectCard =()=>{

        var cards = [];
        for (var i = 0; i < this.state.cardList.length; i++) {
            cards.push(this.state.cardList[i]);
        }
        var views = [];
        for(var i=0;i<cards.length;i++){
            var name = cards[i].bank ? cards[i].bank:"银行卡";
            var num = cards[i].bankCard;
            if(num.length>4){
                num = num.substring(num.length-4);
            }

            var bankIcon = require('../img/mine/wallet/bankCard/icon/default.png');
            if (cards[i].bank) {
                bankIcon = BankCardSourceConfig.getBankIcon(cards[i].bank);
            }

            views.push(
                <TouchableOpacity onPress={press.onPress(this.selectCashCard,i)} key={"key"+i}>
                    <View style={[styles.line,styles.middle,{height:Display.w1(45)}]}>
                        <View style={[styles.line,styles.middle,{flex:1,height:Display.w1(44)}]}>
                            <Image source={bankIcon} style={{width:Display.w1(30),height:Display.w1(30)}}></Image>
                            <View style={{marginLeft:Display.w1(15)}}>
                                <TextView style={[styles.fontDeep16]}>{name+"("+num+")"}</TextView>
                            </View>
                        </View>
                        {
                            i==this.state.selectedCard ?
                                <Image source={require("../img/mine/wallet/select.png")} style={{width:Display.w1(10),height:Display.w1(10)}}></Image>:null
                        }
                    </View>
                </TouchableOpacity>
            );
            views.push(<Divider key={"line"+i} height={0.5} backgroundColor={"#f4f4f4"}/>);
        }

        views.push(
            <TouchableOpacity key={"line"+"Add1"} style={[styles.line,styles.middle,{height:Display.w1(45)}]}
                              onPress={()=>{
                                  this.openView("BankCardNew");
                                  this.setState({showSelect:false});
                              }}
            >
                <Image style={{width:Display.w1(26),height:Display.w1(26)}} source={require("../img/merchant/plus.png")}></Image>
                <View style={{width:Display.w1(15)}}></View>
                <TextView style={[styles.fontNomal14]}>添加银行卡</TextView>
            </TouchableOpacity>
        )
        views.push(<Divider key={"line"+"Add2"} height={0.5} backgroundColor={"#f4f4f4"}/>);
        return(
            <View style={[{width:constant.WINDOW.width,height:Display.w1(265),backgroundColor:"#ffffff"}]}>
                <View style={[styles.centerView,{marginRight:Display.w1(16),marginLeft:Display.w1(10),height:Display.w1(36)}]}>
                    <TouchableOpacity onPress={()=>{this.setState({showSelect:false})}} style={[styles.absolute, styles.centerView, {top:0, left:0, height:Display.w1(36), width:Display.w1(36)}]}>
                        <Image style={[{width:Display.w1(20),height:Display.w1(20),borderRadius:Display.w1(10)}]} source={require("../img/closeBt.png")}></Image>
                    </TouchableOpacity>
                    <TextView style={[styles.fontDeep14]}>选择银行卡</TextView>
                </View>
                <ScrollView style={{marginRight:Display.w1(16),marginLeft:Display.w1(16),height:Display.w1(150)}}>
                    {views}
                </ScrollView>

                <View style={{height:Display.w1(10),backgroundColor:"#f4f4f4"}}></View>
                <TouchableOpacity onPress={()=>{
                    this.setState({showSelect:false})
                    this.openView("MineBankCardList")
                }} style={[styles.line,styles.middle,{marginRight:Display.w1(16),marginLeft:Display.w1(16),height:Display.w1(55)}]}>
                    <View style={{flex:1}}>
                        <TextView style={[styles.fontTitle18]}>管理我的银行卡</TextView>
                    </View>
                    <ArrowRight strokeWidth={2} height={12} width={8} stroke={"a0a0a0"}/>
                </TouchableOpacity>
                <Divider/>
                <View style={{height:Display.w1(10)}}></View>
            </View>
        )
    }

    renderContentView = () => {
        var card = null;
        let isCompanyAccount = null;
        if (this.state.type == 'user') {
            if(this.state.cardList.length>0){
                card = this.state.cardList[this.state.selectedCard];
                isCompanyAccount = 0;
            }
        }else if (this.state.type == 'merchant') {
            card = this.state.merchantCard;
            isCompanyAccount = 1;
        }

        var cardNum = "请添加提现银行卡";
        var cardType = "";
        var bankIcon = require('../img/mine/wallet/bankCard/icon/default.png');

        if(card){
            var name = card.bank ? card.bank:"银行卡";
            var num = card.bankCard;
            if(num.length>4){
                num = num.substring(num.length-4);
            }
            cardNum = name+"("+num+")";

            if(isCompanyAccount === 0){
                cardType = "个人储户";
                if(card.isCompanyAccount == 1){
                    cardType = "对公账户";
                }
            }else if (isCompanyAccount === 1){
                cardType = "对公账户";
            }
            if (card.bank) {
                bankIcon = BankCardSourceConfig.getBankIcon(card.bank);
            }
        }
        var timeType = "24小时内到账";

        let typeStr = '';
        if (this.state.type == 'user') {
            typeStr = '代扣代缴';
        }else if (this.state.type == 'merchant') {
            typeStr = '对公转账';
        }

        let bankInfo = <View style={[styles.line,styles.middle,{marginTop:Display.w1(15),height:Display.w1(44)}]}>
            <View style={[styles.line,styles.middle,{flex:1,height:Display.w1(44)}]}>
                <Image source={bankIcon} style={{width:Display.w1(36),height:Display.w1(36)}}></Image>
                <View style={{marginLeft:Display.w1(15)}}>
                    <TextView style={[styles.fontDeep16]}>{cardNum}</TextView>
                    <View style={{flex:1}}></View>
                    <TextView style={[styles.fontNomal14]}>{cardType}</TextView>
                </View>
            </View>
            <View style={[styles.line,styles.middle]}>
                <TextView style={[styles.fontNomal14,{marginRight:Display.w1(15)}]}>{timeType}</TextView>
                <ArrowRight height={12} strokeWidth={2} stroke={"#a0a0a0"}/>
            </View>
        </View>

        let bankInfoView = null;
        if (this.state.type == 'user') {
            bankInfoView = <TouchableOpacity onPress={()=>{this.setState({showSelect:!this.state.showSelect})}}>
                {bankInfo}
            </TouchableOpacity>;
        }else {
            bankInfoView = bankInfo
        }

        return (
            <View onLayout={this._onLayout} style={[styles.container,styles.grayBackgroundColor]}>
                <TitleBar leftView={this.getBackView()} titleView="账户提现"/>
                {
                    this.mode == 'merchant' ?
                        <View>
                            <View style={{height:Display.w1(8), backgroundColor:'#F6F6F6'}}/>
                            {/*<TouchableOpacity style={[styles.editLine, {width:'100%' ,height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}*/}
                            {/*onPress={()=>{this.setState({showSelectType:!this.state.showSelectType})}}*/}
                            {/*>*/}
                            {/*<TextView style={{fontSize:16, color:'#37424D'}}>提现方式</TextView>*/}
                            {/*<View style={styles.flex}/>*/}
                            {/*<TextView style={{fontSize:14, color:'#37424D', marginRight:Display.w1(11)}}>{typeStr}</TextView>*/}
                            {/*<ArrowRight stroke={'#808080'}/>*/}
                            {/*</TouchableOpacity>*/}
                            <View style={[styles.editLine, {width:'100%' ,height:Display.w1(48), paddingHorizontal:Display.w1(16)}]}>
                                <TextView style={{fontSize:16, color:'#37424D'}}>提现方式</TextView>
                                <View style={styles.flex}/>
                                <TextView style={{fontSize:14, color:'#37424D'}}>{typeStr}</TextView>
                            </View>
                        </View>
                        :null
                }
                <View style={{height:Display.w1(8), backgroundColor:'#F6F6F6'}}/>
                <View style={{marginLeft:Display.w1(16),marginRight:Display.w1(16)}}>
                    <TextView style={[styles.fontDeep16, {marginTop:Display.w1(8)}]}>提现至银行卡</TextView>
                    {
                        card ?
                            bankInfoView
                            :
                            <TouchableOpacity onPress={this.addBankCard} style={[styles.line,styles.middle,{marginTop:Display.w1(15)}]}>
                                <TextView style={[styles.fontDeep14]}>未获取到银行卡，点添加银行卡号后进行提现</TextView>
                            </TouchableOpacity>
                    }
                    <TextView style={[styles.fontDeep16,{marginTop:Display.w1(30)}]}>结算提现到账金额</TextView>
                    <View style={[styles.line,styles.middle]}>
                        <View style={{flex:1}}>
                            <TextView style={[styles.fontTitle22,{marginTop:Display.w1(10)}]}>￥{util.fen2yuan(this.getTotalAmount(), true)}</TextView>
                        </View>
                        <View style={[styles.line,styles.middle]}>
                            <Image source={require("../img/mine/wallet/prompt.png")} style={{width:Display.w1(12),height:Display.w1(12),}}></Image>
                            <TextView style={[styles.fontBlue10,{marginLeft:Display.w1(10)}]}>不可修改</TextView>
                        </View>

                    </View>
                    <View style={{marginTop:Display.w1(10)}}>
                        <TextView style={[styles.fontNomal12,{marginTop:Display.w1(10)}]}>
                            提现金额平台收取每笔{this.state.serviceRatio}%+{this.state.servicePerAmount}元金额手续费，已扣除{this.charge}元
                        </TextView>
                    </View>
                    {
                        this.allSum && this.allSum.taxAmount ?
                            <View style={[styles.editLine, {marginTop:Display.w1(12)}]}>
                                <TextView style={[styles.fontNomal12]}>
                                    扣除税费金额:{util.fen2yuan(this.allSum.taxAmount)}元
                                </TextView>
                            </View>
                            :null
                    }
                    <View style={[{marginTop:Display.w1(30)}]}>
                        <ButtonSubmit backgroundColor={card ? global_mainColor.mainColor:"#A0A0A0"} type={'supLarge'} onPress={this.submit} label="提现"/>
                    </View>
                </View>

                {
                    this.state.showSelect ?
                        <View style = {[styles.absolute,{height:this.screenH, width:constant.WINDOW.width,  backgroundColor:"#40404070"}]}  mOpacity={1} onPress={()=>{this.setState({showSelect:false})}}>
                            <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>
                                <AnimatedBottomView timeCount={200} bottomHeight={Display.w1(265)}>
                                    {this.selectCard()}
                                </AnimatedBottomView>
                            </View>
                        </View>:null
                }
                {/*{*/}
                {/*this.state.showSelectType ?*/}
                {/*<PopupWindow visible={this.state.showSelectType} onClose={()=>{this.setState({showSelectType:false})}} backgroundColor="#40404030">*/}
                {/*<View style={[styles.absolute, {width:constant.WINDOW.width, bottom:0}]}>*/}
                {/*<DropDownMenu callback={this.selectType} mText = {['代扣代缴', '对公转账']} timeOut={300}>*/}
                {/*</DropDownMenu>*/}
                {/*</View>*/}
                {/*</PopupWindow>*/}
                {/*:null*/}
                {/*}*/}
                <View style={[styles.absolute, {width: constant.WINDOW.width}]}>
                    <PayPasswordPopup
                        ref={(ref)=>{
                            this.passwordPopup=ref;
                        }}
                        onPressSetState={ (state)=>{ this.setState({status:state}) } }
                        onPressCheckPinSuccess={this.checkPinSuccess}
                        onPressPswErr={this.showPswErrPopup}
                        middleView={this.getCusPswMidView()}
                        scenesRouteName={'WalletCashWthdrawal'}
                    />
                </View>
                <View style={[styles.absolute, {width: constant.WINDOW.width}]}>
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
                <ModelAlert ref={(ref) => {
                    this.alertRef = ref;
                }} backgroundColor={'#00000080'} title={'提示'}/>
            </View>
        );
    };

    render = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    // render() {
    //     return (
    //         <UserView  view={this.renderView} />
    //     );
    // }
}
export default WalletCashWthdrawal;
