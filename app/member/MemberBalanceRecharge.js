import React, {PureComponent} from 'react'
import {
    View,
    Dimensions,
    Image,
    TouchableOpacity,
    ScrollView,
    Platform,
    RefreshControl,
    Easing,
    Text,
    DeviceEventEmitter,
    Keyboard,
} from "react-native"

import PropTypes from 'prop-types';

import Toast from "react-native-root-toast";

import NavView from "../core/NavView"
import styles from "../core/styles"
import Display from "../core/Display"
import api from "../core/api"
import press from "../core/press"
import util from "../core/util"
import UserView from "../core/UserView";

import TextView from "../component/TextView";
import TextInput from "../component/textinput";
import MultiView from "../component/multiview";
import ModelAlert from "../component/ModelAlert";

import ThirdPartyPayItem from "../thirdpartypay/ThirdPartyPayItem";
import memberApi from "./services/memberApi";

import BankCardSourceConfig from "../wallet/BankCardSourceConfig";
import BalanceRechargeCouponSelect from "./BalanceRechargeCouponSelect";
import BalanceRechargeRule from "./BalanceRechargeRule";
import MineBankCardList from "../wallet/MineBankCardList";

const screenW = Dimensions.get('window').width
const screenH = Dimensions.get('window').height

//会员余额预充值
class MemberBalanceRecharge extends NavView {

    constructor(props) {
        super(props);

        this.merchantCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantCode) {
            this.merchantCode = this.props.navigation.state.params.merchantCode;
        }

        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }

        this.BalanceList = [5000, 10000, 20000, 50000, 100000, 200000];

        this.state = {
            status:'content',
            total:0,
            balance:0,
            inputBalance:'',            //输入的充值金额
            selectBalanceTypeIndex:0,   //选择充值金额数组的索引
            selectCoupon:null,
        };
    }

    componentDidMount() {
        this.load();
        this.loadRecommendCoupon();

        this.keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', this.inputCodeComplete);
    }

    componentWillUnmount(){
        this.keyboardDidHideListener && this.keyboardDidHideListener.remove();
    }

    load = () => {
        if  (this.merchantCode) {
            let params = {};
            params.merchantCode = this.merchantCode;
            memberApi.getMemberBalance(params, this.getMemberBalanceSuccess, this.getMemberBalanceError);
        }
    }

    getMemberBalanceSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({total:data.total, balance:data.balance});
        }
    };

    getMemberBalanceError = (status, resultCode, message, data) => {
        Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    };

    loadRecommendCoupon = () => {
        if (api.d.user && this.merchantCode) {
            if (this.state.selectBalanceTypeIndex == -1 && !this.checkInputBalance()) {
                return;
            }

            var params = {};
            params.index = 1;
            params.limit = 1;
            params.storeCode = this.merchantCode;
            let priceYuan = this.getSelectPriceYuan()
            params.price = 0;
            if (priceYuan) {
                params.price = priceYuan;
            }
            params.userCode = api.d.user.code;
            memberApi.checkPreChangeReturnCouponList(params, this.getCouponListSuccess, this.getCouponListError);
        }
    }

    getCouponListSuccess = (status, resultCode, message, data) => {
        if (data && data.length) {
            let recommendCoupon = null;
            for (let i = 0; i < data.length; i++) {
                if (data[i].recommendUse == 1) {
                    recommendCoupon = data[i];
                    break;
                }
            }
            this.setState({selectCoupon: recommendCoupon});
        }
    };

    getCouponListError = (status, resultCode, message, data) => {
        Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    };

    btnHelp = () => {
        if (this.alertRef) {
            this.alertRef.show({
                description: '充值后可用于购买支付该商家的商品，如出现充值后需退款的问题，用户需与商家沟通并进行线下退款。',
                sureText: '我知道了',
                bShowCancel:false,
            });
        }
    }

    number = (v) => {
        var s = v + "";
        s = s.replace(/[^\d.]/g, "");
        //必须保证第一位为数字而不是.
        s = s.replace(/^\./g, "");
        //保证只有出现一个.而没有多个.
        s = s.replace(/\.{2,}/g, ".");
        //保证.只出现一次，而不能出现两次以上
        s = s.replace(".", "$#$").replace(/\./g, "").replace("$#$", ".");
        return s;
    };

    checkYuan = (str, bToast) => {
        var cs = str.trim();
        var cv = this.number(str);

        if (cs != cv || cs.length == 0) {
            Toast.show("请填写正确的金额！", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return null;
        }
        var yuan = parseFloat(cv);
        if (yuan < 0) {
            if (bToast) {
                Toast.show("金额不能负数！", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            }
            return null;
        } else if (yuan == 0) {
            if (bToast) {
                Toast.show("金额不能为0！", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            }
            return null;
        }
        return yuan;
    };

    //键盘收起，重新获取推荐优惠券
    inputCodeComplete = () => {
        this.loadRecommendCoupon();
    }

    couponSelectFunc = (data) => {
        this.setState({selectCoupon:data});
    }

    getSelectPriceYuan = () => {
        let priceYuan = 0;

        if (this.state.selectBalanceTypeIndex >= 0) {
            priceYuan = this.BalanceList[this.state.selectBalanceTypeIndex] / 100;
        }else {
            if (this.state.inputBalance && util.checkAmount(this.state.inputBalance, false, false)) {
                priceYuan = parseFloat(this.state.inputBalance);
            }
        }

        return priceYuan;
    }

    selectMineCoupon = () => {
        if (this.merchantCode) {
            if (this.state.selectBalanceTypeIndex == -1 && !this.checkInputBalance()) {
                this.textInputFocus();
                return;
            }
            let price = this.getSelectPriceYuan();

            let defSelectCouponCode = null;
            if (this.state.selectCoupon) {
                defSelectCouponCode = this.state.selectCoupon.code;
            }
            this.openView('BalanceRechargeCouponSelect', {storeCode:this.merchantCode, priceYuan:price, couponSelectOnPress:this.couponSelectFunc, defSelectCouponCode:defSelectCouponCode});
        }
    }

    textInputFocus = () => {
        if (this.textInputRef){
            if (this.state.selectBalanceTypeIndex !== -1) {
                this.setState({selectBalanceTypeIndex:-1});
            }
            this.textInputRef.setFocus();
        }
    }

    checkInputAmount(amount) {
        if(amount != null && amount != "" && amount!="0"){
            var exp = /(^[1-9]([0-9]+)?(\.[0-9]{1,2})?$)|(^(0){1}$)|(^[0-9]\.[0-9]([0-9])?$)/;
            if(!exp.test(amount)){
                if (amount.indexOf(".") !== -1) {
                    Toast.show('充值金额必须为整数', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                }else {
                    Toast.show('金额格式不对', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                }
                return false;
            }
        }else{
            if (amount == "0") {
                Toast.show('金额不能为0', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return false;
            }
        }
        return true;
    }

    //检查自定义输入金额
    checkInputBalance = () => {
        if (!this.state.inputBalance || !util.checkAmount(this.state.inputBalance)) {
            return false;
        }
        if(this.state.inputBalance.indexOf(".") !== -1){
            this.textInputFocus();
            Toast.show('充值金额必须为整数', {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM
            });
            return false;
        }
        if (util.yuan2fen(this.state.inputBalance) > util.getMaxPriceFen()) {
            this.textInputFocus();
            Toast.show('输入金额不能超过' + util.fen2yuan(util.getMaxPriceFen(), true) + '元', {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM
            });
            return false;
        }
        return true;
    }

    dataIssue = () => {
        if (!this.BalanceList[this.state.selectBalanceTypeIndex] && this.state.inputBalance.length == 0) {
            Toast.show('请选择充值的金额！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (this.state.selectBalanceTypeIndex == -1 && !this.checkInputBalance()) {
            this.textInputFocus();
            return;
        }

        let amountFen = 0;
        if (this.state.selectBalanceTypeIndex >= 0) {
            amountFen = this.BalanceList[this.state.selectBalanceTypeIndex];
        }else {
            amountFen = parseFloat(util.yuan2fen(this.state.inputBalance));
        }

        let params = {};
        params.merchantCode = this.merchantCode;
        if (this.state.selectCoupon) {
            params.couponCode = this.state.selectCoupon.code;
        }
        params.amount = amountFen;
        params.channel = 'channel_joinpay';
        this.openView('BalanceRechargeRule', {sureFunc:()=>{
                //第三方支付
                if(this.payModeRef && this.payModeRef.getSelectTypeData() && this.payModeRef.getSelectPayData()){
                    if (this.payModeRef.getSelectTypeData() == 'card') {
                        params.bankCard = this.payModeRef.getSelectPayData().bankCard;
                    }
                    this.payModeRef.setPrice(amountFen);
                    this.payModeRef.paySubmit('memberRecharge', params);
                }else{
                    Toast.show('支付通道暂不能使用！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            }})
    }

    payRechargeSuccess = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show('预充值成功', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit("memberPayRechargeSuccess");
        if (this.goBackKey) {
            this.props.navigation.goBack(this.goBackKey);
        }else {
            this.exitView();
        }
    };

    payRechargeError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
    };

    renderTopBgView = () => {
        return (
            <View style={{height:Display.w1(272), width:'100%'}}>
                <Image style={[styles.absolute, {height:'100%', width:'100%'}]} source={require('./img/bg_blue.png')}/>
                {/*标题栏*/}
                <View style={[styles.line, styles.middle, {marginTop: Display.w1(44), height:Display.w1(44)}]}>
                    <TouchableOpacity style={[styles.absolute, styles.center, {left:0, paddingHorizontal: Display.w1(16), height:'100%'}]} onPress={press.onPress(this.exitView)} activeOpacity={1}>
                        <Image style={{height:Display.w1(20), resizeMode:'contain', tintColor:'#fff'}} source={require('../img/merchant/back.png')}/>
                    </TouchableOpacity>
                    <View style={[styles.flex, styles.centerView]}>
                        <TextView style={{fontSize:17, color:'#FFFFFF'}}>{'预充值'}</TextView>
                    </View>
                    <TouchableOpacity style={[styles.absolute, {right:0, paddingHorizontal: Display.w1(16)}]} activeOpacity={1} onPress={press.onPress(this.btnHelp)}>
                        <Image style={{height:Display.w1(20), width:Display.w1(20)}} source={require('./img/icon_circle_question.png')}/>
                    </TouchableOpacity>
                </View>
                <View style={[styles.editLine, {marginTop:Display.w1(24)}]}>
                    <View style={[styles.flex, styles.centerView]}>
                        <View style={[styles.line, styles.bottom]}>
                            <TextView style={{fontSize:14, color:'#fff', fontWeight:'500'}}>¥</TextView>
                            <TextView style={{fontSize:18, color:'#fff', fontWeight:'500'}}>{util.fen2yuan(this.state.total, true)}</TextView>
                        </View>
                        <TextView style={{fontSize:14, color:'#fff', marginTop:Display.w1(2)}}>当前累计充值金额</TextView>
                    </View>
                    <Image style={{width:1, resizeMode:'contain'}} source={require('./img/line.png')}/>
                    <View style={[styles.flex, styles.centerView]}>
                        <View style={[styles.line, styles.bottom]}>
                            <TextView style={{fontSize:14, color:'#fff', fontWeight:'500'}}>¥</TextView>
                            <TextView style={{fontSize:18, color:'#fff', fontWeight:'500'}}>{util.fen2yuan(this.state.balance, true)}</TextView>
                        </View>
                        <TextView style={{fontSize:14, color:'#fff', marginTop:Display.w1(2)}}>当前可用预充值</TextView>
                    </View>
                </View>
            </View>
        )
    }

    renderBalanceRechargeView = () => {
        let balanceViewList = [];
        for (let i = 0; i < this.BalanceList.length; i++) {
            balanceViewList.push(<TouchableOpacity style={[styles.centerView, {
                width: Display.w1(98),
                height: Display.w1(56),
                marginBottom: Display.w1(8),
                marginRight: Display.w1(8),
                borderRadius: 8,
                borderWidth: 1,
                borderColor: this.state.selectBalanceTypeIndex == i ? global_mainColor.mainColor : '#D8D8D8'
            }]} key={'' + i} activeOpacity={0.9}
                   onPress={() => {
                       if (this.state.selectBalanceTypeIndex !== i) {
                           this.setState({selectBalanceTypeIndex: i}, this.loadRecommendCoupon);
                       }
                   }}
            >
                <TextView style={{fontSize:16, color:'#37424D', fontWeight:'500'}}>{util.fen2yuan(this.BalanceList[i], true)}元</TextView>
            </TouchableOpacity>)
        }

        return (
            <View>
                <View style={[styles.line, {flexWrap: "wrap", marginLeft:Display.w1(16)}]}>
                    {balanceViewList}
                </View>
                <TouchableOpacity style={[styles.editLine, {
                    width: Display.w1(311),
                    height: Display.w1(48),
                    marginLeft: Display.w1(16),
                    paddingHorizontal: Display.w1(8),
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: this.state.selectBalanceTypeIndex == -1 ? global_mainColor.mainColor : '#D8D8D8'
                }]}
                                  onPress={press.onPress(this.textInputFocus)} activeOpacity={0.9}
                >
                    <TextView style={{fontSize:14, color:'#37424D'}}>自定义金额</TextView>
                    <View style={styles.flex}/>
                    <TextInput
                        ref={(ref)=>{
                            this.textInputRef = ref;
                        }}
                        onFocus={() => {
                            if (this.state.selectBalanceTypeIndex !== -1) {
                                this.setState({selectBalanceTypeIndex: -1});
                            }
                        }}
                        onChangeText={(content) => {
                            if (this.checkInputAmount(content)) {
                                this.setState({inputBalance: content});
                            }
                        }}
                        placeholder="输入要充值的金额"
                        placeholderTextColor={"#a0a0a0"}
                        keyboardType="numeric"
                        style={{
                            marginRight: Display.w1(4),
                            width: Display.w1(150),
                            textAlign: 'right',
                            height: '100%',
                            fontSize: 16,
                            color: global_mainColor.mainColor,
                        }}
                        value={this.state.inputBalance}
                    />
                    <TextView style={{fontSize:14, color:'#37424D'}}>元</TextView>
                </TouchableOpacity>
            </View>
        )
    }

    renderCouponView = () => {
        let coupon = this.state.selectCoupon;
        let couponView = null;
        if (coupon) {
            if (coupon.typeCode == 'discount_coupon') {
                couponView =
                    <View style={[styles.editLine, {marginHorizontal:Display.w1(4), flex:1}]}>
                        <TextView style={{fontSize:12, color:'#A0A0A0'}}>{coupon.couponName}</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>{coupon.discountYuan}</TextView>
                        <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>{'折'}</TextView>
                    </View>
            }else {
                let count = '';
                if (coupon.typeCode == 'full_reduction_coupon' || coupon.typeCode == 'pre_charge_coupon') {
                    count = coupon.rebatePriceYuan;
                }else if (coupontypeCode == 'cash_coupon') {
                    count = coupon.cashAmountYuan;
                }
                couponView =
                    <View style={[styles.editLine, {marginHorizontal:Display.w1(4), flex:1}]}>
                        <TextView style={{fontSize:12, color:'#A0A0A0'}}>{coupon.couponName}</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>{'+¥'}</TextView>
                        <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>{count}</TextView>
                    </View>
            }
        }


        return (
            <TouchableOpacity style={[styles.editLine, {
                width: Display.w1(343),
                height: Display.w1(56),
                marginLeft: Display.w1(16),
                marginTop: Display.w1(16),
                paddingHorizontal: Display.w1(16),
                backgroundColor:'#fff',
                borderRadius: 12,
            }]} activeOpacity={0.9} onPress={press.onPress(this.selectMineCoupon)}>
                <TextView style={{fontSize:14, color:'#37424D'}}>我的券</TextView>
                {
                    couponView ?
                        couponView
                        :
                        <View style={[styles.flex, styles.bottom]}>
                            <TextView style={{fontSize:12, color:'#A0A0A0'}}>不使用优惠</TextView>
                        </View>
                }
                <Image style={{width:Display.w1(13), height:Display.w1(13), tintColor:'#d8d8d8'}} source={require('./img/icon_forward.png')}/>
            </TouchableOpacity>
        );
    }

    renderPayWayView = () => {
        return (
            <PayWayModeView ref={(ref)=>{
                if (ref) {
                    this.payModeRef = ref;
                }
            }} paySuccessFunc={this.payRechargeSuccess} payErrorFunc={this.payRechargeError} payLoadingFunc={(status)=>{this.setState({status:status})}}/>
        );
    }

    renderContentView = () => {
        return (
            <ScrollView style={{flex:1, backgroundColor:'#F6F6F6'}}>
                {this.renderTopBgView()}
                <View style={{width:Display.w1(343), backgroundColor:'#fff', borderRadius:12, marginTop:-Display.w1(80), marginLeft:Display.w1(16), paddingVertical:Display.w1(16)}}>
                    {this.renderBalanceRechargeView()}
                </View>
                {this.renderCouponView()}
                {this.renderPayWayView()}
                <TouchableOpacity style={[styles.centerView, {
                    width: Display.w1(343),
                    height: Display.w1(44),
                    borderRadius: 22,
                    backgroundColor: global_mainColor.mainColor,
                    marginLeft: Display.w1(16),
                    marginTop: Display.w1(72),
                    marginBottom: Display.w1(16),
                }]} onPress={this.dataIssue} activeOpacity={0.9}>
                    <TextView style={{fontSize:16, color:'#fff'}}>充值</TextView>
                </TouchableOpacity>
                <ModelAlert ref={(ref) => {
                    this.alertRef = ref;
                }} title={'预充值说明'}/>
            </ScrollView>
        )
    }

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView view={this.renderView} />
        );
    }
}

export default MemberBalanceRecharge;

class PayWayModeView extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            cardPay: [],        //银行卡列表
            selectType: '',     //支付方式
            selectPay: '',      //支付方式-支付
            showBankCard:null,          //显示的银行卡
        };
        this.thirdPay = null,     //可用支付方式
        this.wxSelectPay = '';  // 可用的微信支付通道
    }

    static defaultProps = {
        paySuccessFunc:null,
        payErrorFunc:null,
        payLoadingFunc:null,
    };

    props : {
        paySuccessFunc:PropTypes.func,
        payErrorFunc:PropTypes.func,
        payLoadingFunc:PropTypes.func,
    };

    componentDidMount() {
        this.listener = DeviceEventEmitter.addListener("rechargeReload", this.load)
        this.load();
    }

    componentWillUnmount() {
        this.listener && this.listener.remove();
    }

    getSelectTypeData = () => {
        return this.state.selectType;
    }

    getSelectPayData = () => {
        return this.state.selectPay;
    }

    load = () => {
        //获取可用第三方
        api.settlement_pre_codes(this.payCodeTypeSuccess, this.payCodeTypeError);
    }

    //第三方支付成功
    payCodeTypeSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.thirdPay = data;
            this.getDefautType('third', data);
            if (data['BANK']) {
                //获取可用银行卡
                api.bankerCard_list(this.bankerCardListSuccess, this.bankerCardListError);
            }
        }
    }
    payCodeTypeError = (status, resultCode, message, data) => {
    }

    //获取银行卡成功
    bankerCardListSuccess = (status, resultCode, message, data) => {
        if (data && data.length > 0) {
            this.setState({ cardPay: data, showBankCard:data[0] });
            this.getDefautType('card', data[0]);
        }
    }

    bankerCardListError = (status, resultCode, message, data) => {
    }

    setPrice = (fee) => {
        if(this.thirdPayRef){
            this.thirdPayRef.setPrice(fee);
        }
    }

    paySubmit = (type, params) => {
        if(this.thirdPayRef){
            this.thirdPayRef.paySubmit(type, params);
        }else{
            Toast.show('支付通道暂不能使用！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    //选择支付方式
    selectPay = (type, data) => {
        if (this.thirdPay && data) {
            if (type == 'third') {
                if (!this.thirdPay[data]) {
                    Toast.show('支付方式暂不能使用！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return;
                }
            }else if (type == 'card') {
                if (!this.thirdPay['BANK']) {
                    Toast.show('支付方式暂不能使用！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return;
                }
            }
            if (type && data) {
                this.setState({ selectType: type, selectPay: data }, ()=>{
                    if (this.thirdPayRef) {
                        this.thirdPayRef.selectPay(type, data);
                    }
                });
            }
        }else {
            Toast.show('支付方式暂不能使用！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    //默认选择一个支付方式
    getDefautType = (type, data) => {
        var selectPay = '';
        if (type == 'third') {
            if (data) {
                if (data.WEIXIN_APP2) {
                    selectPay = 'WEIXIN_APP2';
                } else if (data.WEIXIN_APP3) {
                    selectPay = 'WEIXIN_APP3';
                } else if (data.WEIXIN_APP) {
                    selectPay = 'WEIXIN_APP';
                }
                this.wxSelectPay = selectPay;
            }
            this.selectPay(type, selectPay);
        } else if (type == 'card') {
            //没有第三方支付才选银行卡
            if (!this.state.selectPay && data) {
                this.selectPay(type, data);
            }
        }
    }

    addBankCard = () => {
        if (api.d.user) {
            this.openView('WalletBankCardNew');
        } else {
            this.openView('Login');
        }
    }

    openBankCardList = () => {
        this.openView('MineBankCardList', {onPressItem:this.selectBankCard});
    }

    selectBankCard = (data) => {
        this.setState({ showBankCard:data });
        this.selectPay('card', data);
    }

    render () {
        let bankViewList = [];
        // for (let i = 0; i < this.state.cardPay.length; i++) {
        // }

        if (this.state.showBankCard) {
            let item = this.state.showBankCard;
            var bankIcon = require('../img/mine/wallet/bankCard/icon/default.png');
            if (item.bank) {
                //银行卡图标
                bankIcon = BankCardSourceConfig.getBankIcon(item.bank);
                //银行卡姓名和卡号
                var bankCardStr = '';
                bankCardStr = bankCardStr.concat(item.bankCard);
                if(bankCardStr.length > 4){
                    bankCardStr ="(" + bankCardStr.substring(bankCardStr.length-4)+")";
                }
                bankCardStr = item.bank + bankCardStr;
            }
            bankViewList.push(
                <TouchableOpacity style={[styles.editLine, {
                    height: Display.w1(40),
                    width: Display.w1(315),
                    marginLeft: Display.w1(28),
                    paddingLeft: Display.w1(12),
                    paddingRight: Display.w1(16),
                }]} key={''+bankViewList.length} activeOpacity={0.9}
                                  onPress={()=>{ this.selectPay('card', item); }}
                >
                    <Image style={{width:Display.w1(16), height:Display.w1(16)}} source={bankIcon}/>
                    <TextView style={{marginLeft:Display.w1(8), fontSize:14, color:"#323232"}}>{bankCardStr}</TextView>
                    <View style={styles.flex}/>
                    {
                        this.state.selectType == 'card' && this.state.selectPay && this.state.selectPay.id == item.id ?
                            <Image style={{width: Display.w1(20), height: Display.w1(20)}}
                                   source={require('./img/gou.png')}/>
                            : null
                    }
                </TouchableOpacity>
            );
        }

        return (
            <View style={{
                width: Display.w1(343),
                marginLeft: Display.w1(16),
                marginTop: Display.w1(16),
                borderRadius: 12,
                backgroundColor: '#fff',
                overflow: 'hidden',
                paddingBottom:Display.w1(16),
            }}>
                <TouchableOpacity style={[styles.editLine, {paddingHorizontal: Display.w1(16), height: Display.w1(48)}]} activeOpacity={0.9}
                                  onPress={()=>{ this.selectPay('third', this.wxSelectPay); }}
                >
                    <Image style={{width: Display.w1(20), height: Display.w1(20)}}
                           source={require('./img/icon_wechatpay.png')}/>
                    <TextView style={{fontSize: 16, color: '#37424D', marginLeft: Display.w1(8)}}>微信支付</TextView>
                    <View style={styles.flex}/>
                    {
                        this.state.selectType == 'third' && this.state.selectPay == 'WEIXIN_APP' ||
                        this.state.selectPay == 'WEIXIN_APP2' || this.state.selectPay == 'WEIXIN_APP3' ?
                            <Image style={{width: Display.w1(20), height: Display.w1(20)}}
                                   source={require('./img/gou.png')}/>
                            : null
                    }
                </TouchableOpacity>
                <View style={{height: 1, width: '100%', backgroundColor: '#EEEEEE'}}/>
                <TouchableOpacity style={[styles.editLine, {paddingHorizontal: Display.w1(16), height: Display.w1(48)}]} onPress={this.openBankCardList} activeOpacity={0.9}>
                    <Image style={{width: Display.w1(20), height: Display.w1(20)}}
                           source={require('./img/icon_bankcard.png')}/>
                    <TextView style={{fontSize: 16, color: '#37424D', marginLeft: Display.w1(8)}}>银行卡支付</TextView>
                    <View style={styles.flex}/>
                    <TextView style={{fontSize: 12, color: '#A0A0A0', marginRight: Display.w1(8)}}>更多银行卡</TextView>
                    <Image style={{width: Display.w1(13), height: Display.w1(13), tintColor: '#d8d8d8'}}
                           source={require('./img/icon_forward.png')}/>
                </TouchableOpacity>
                {
                    bankViewList.length ?
                        bankViewList
                        :
                        <TouchableOpacity style={[styles.editLine, {height:Display.w1(40), width:Display.w1(315), marginLeft:Display.w1(28), paddingLeft:Display.w1(12)}]} activeOpacity={0.9}
                                          onPress={this.addBankCard}>
                            <Image source={require("../img/mine/wallet/addCards.png")} style={{width:Display.w1(16),height:Display.w1(16)}}></Image>
                            <TextView style={[styles.fontDeep14,{marginLeft:Display.w1(6)}]}>添加银行卡</TextView>
                        </TouchableOpacity>
                }
                <View style={{position: 'absolute', top: -screenH * 2,}}>
                    <ThirdPartyPayItem routeName={"MemberBalanceRecharge"}
                                       successCallback={this.props.paySuccessFunc}
                                       errorCallback={this.props.payErrorFunc}
                                       setLoadStatus = {this.props.payLoadingFunc}
                                       ref={(ref) => {
                                           this.thirdPayRef = ref;
                                           if (this.state.selectType && this.state.selectPay && this.thirdPayRef) {
                                               this.thirdPayRef.selectPay(this.state.selectType, this.state.selectPay)
                                           }
                                       }}
                    />
                </View>
            </View>
        );
    }
}