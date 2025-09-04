'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, TouchableOpacity, Dimensions, BackHandler, DeviceEventEmitter, Text, Image, Linking} from 'react-native';
import Toast from "react-native-root-toast";
import styles from "../core/styles";
import NavView from '../core/NavView';
import util from '../core/util';
import press from "../core/press";
import api from "../core/api"
import UserView from "../core/UserView";
import Display from "../core/Display";

import TextView from "../component/TextView";
import MultiView from "../component/multiview/index";
import ScrollView from "../component/scrollview/index";
import StatusBarAndroid from "../component/StatusBarAndroid";
import StatusBarIos from "../component/StatusBar";
import ArrowLeft from "../component/ArrowLeft";
import ModelAlert from "../component/ModelAlert";

import checkinApi from "./services/checkinApi";

import ThirdPartyPayItem from "../thirdpartypay/ThirdPartyPayItem";

import LinearGradient from 'react-native-linear-gradient';
import IndustryConstant from "../industry/IndustryConstant";
import CheckinConstant from "./CheckinConstant";

const screenW = Dimensions.get('window').width;

//支付步骤
class PaymentStepInfo extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
            payStepInfo:null,
        };
        this.needPay = false;
        this.paySteping = 0;
        this.paySuccessStep = 0;
        this.needPayStep = 0;

        //支付完成回调
        this.payCompleteFunc = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.payCompleteFunc)
        {
            this.payCompleteFunc = this.props.navigation.state.params.payCompleteFunc;
        }
    }

    componentDidMount() {
        this.info();
        this.timer = setInterval(this.info,5000);
        BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);
    }

    componentWillUnmount() {
        BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
        this.timer && clearInterval(this.timer);

        //入驻支付完成，跳转资料填写页面
        if (this.needPay && this.needPayStep == this.paySuccessStep) {
            let merchantType = this.state.payStepInfo && this.state.payStepInfo.merchantType;
            let payType = this.state.payStepInfo && this.state.payStepInfo.payType;
            if (merchantType == CheckinConstant.personal365 && payType == 'checkin') {
                this.payCompleteFunc && this.payCompleteFunc(merchantType, payType);
            }
        }
    }

    exitViewCheck = () => {
        if (this.alertRef) {
            this.alertRef.show({
                title:'通知',
                description: '现在退出将暂停缴费，请及时完成缴费',
                onPressSure:this.exitView,
                sureText: '确定退出',
                sureTextColor:'#37424D'
            });
        }
    }

    onBackAndroid = () => {
        var scenes = api.d.scenes;
        if(scenes && scenes.length>0){
            if(scenes[scenes.length-1].route.routeName == "PaymentStepInfo"){
                if (this.alertRef) {
                    this.alertRef.show({
                        description: '现在退出将暂停缴费，请及时完成缴费',
                        onPressSure:this.exitView,
                        sureText: '确定退出',
                        sureTextColor:'#37424D',
                        cancelTextColor:'#37424D',
                    });
                }
                return true;
            }else{
                return false;
            }
        }
    };

    //400-003-2229
    //拨打电话
    callPhone = (phone) =>{
        if(phone){
            Linking.canOpenURL("tel:"+phone).then(supported => {
                if (supported) {
                    return Linking.openURL("tel:"+phone);
                }
            }).catch((err) => {
            });
        }
    }

    info = () => {
        if (api.d.user) {
            checkinApi.merchantPayStepInfo(null, this.infoSuccess, this.infoError);
        }
    }

    infoSuccess = (status, resultCode, message, data) => {
        if(data){
            this.setState({payStepInfo:data});
            //需要支付
            if (data.step && !this.needPay) {
                this.needPay = true;
                this.needPayStep = data.steps;
            }
            //判断是否支付完成，支付完成则退出页面
            if ((data.status == 1 || !data.step) && this.needPay) {
                api.profile();
                DeviceEventEmitter.emit('PaymentStepComplete');
                this.exitView();
                // this.showPayCompletePop();
            }
        }else {
            //判断是否支付完成，支付完成则退出页面
            if (this.needPay) {
                DeviceEventEmitter.emit('PaymentStepComplete');
                api.profile();
                this.exitView();
                // this.showPayCompletePop();
            }
            this.setState({payStepInfo:null});
        }
    };

    infoError = (status, resultCode, message, data) => {
    };

    showPayCompletePop = () => {
        this.timer && clearInterval(this.timer);
        if (this.alertRef) {
            this.alertRef.show({
                description: '分次支付已完成', onPressSure: () => {
                    this.exitView();
                },
                sureText: '确定',
                bShowCancel:false,
            });
        }
    }

    btnSubmit = () => {
        this.dataIssue();
    }

    dataIssue = () => {
        if (!this.state.payStepInfo || !this.state.payStepInfo.step) {
            return;
        }

        if (this.paySuccessStep == this.state.payStepInfo.stepIndex) {
            Toast.show('您已完成该步骤缴费，请等待步骤更新', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.payStepInfo.stepIndex == this.state.payStepInfo.steps && this.state.payStepInfo.step.status == 1) {
            Toast.show('您已完成缴费步骤，无需再支付', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        let step = this.state.payStepInfo.step;
        if (!step.code) {
            return;
        }

        this.paySteping = this.state.payStepInfo.stepIndex;
        var params = {};
        params.stepCode = step.code;
        //第三方支付
        if(this.thirdPay){
            this.thirdPay.setPrice(step.fee);
            this.thirdPay.paySubmit('merchantStep',params);
        }else{
            Toast.show('支付通道暂不能使用！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    bizUserMerchantPaySuccess = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        this.paySuccessStep = this.paySteping;
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }
    bizUserMerchantPayError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    //取消入驻支付
    cancelPay = () => {
        this.setState({status:'loading'});
        checkinApi.merchantPayCancel({}, this.cancelPaySuccess, this.cancelPayError);
    }

    cancelPaySuccess = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit("mainMineUserInfo");
        this.exitView();
    }

    cancelPayError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    //判断是否能取消线下支付订单
    canCancelOrder = () => {
        if (this.state.payStepInfo && this.state.payStepInfo.feePay === 0) {
            return true;
        }
        return false;
    }

    btnCancel = () => {
        if (this.alertRef) {
            let description = '是否确定取消支付';
            this.alertRef.show({description:description, sureText:'确定', onPressSure:this.cancelPay});
        }
    }

    backgroundView = () => {
        return (
            <View style={{width:'100%', height:Display.w1(175)}}>
                <StatusBarAndroid/>
                <StatusBarIos/>
                <Image style={{position:'absolute', width:'100%', height:'100%'}} source={require('./img/ultimate_pay_step_bg.png')}/>
                <View style={[styles.line,styles.centerView, {height:Display.w1(44),width:'100%'}]}>
                    <TouchableOpacity style={[styles.absolute, styles.centerView, {left:0, height:'100%', paddingHorizontal:Display.w1(16)}]} onPress={this.exitViewCheck}>
                        <ArrowLeft width={Display.w1(11)} height={Display.w1(19)} stroke={'#fff'} strokeWidth={1}/>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.absolute, styles.centerView, {right:0, height:'100%', paddingHorizontal:Display.w1(16)}]} onPress={()=>press.onPress(this.callPhone("4000032229"))}>
                        <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('./img/icon_service.png')}/>
                    </TouchableOpacity>
                </View>
                <View style={[styles.absolute, {bottom:Display.w1(32), left:Display.w1(26)}]}>
                    <View style={[styles.editLine]}>
                        <TextView style={{fontSize:16, color:'#fff', fontWeight:'500'}}>请依次完成支付</TextView>
                        <Image style={{width:Display.w1(58), marginLeft:Display.w1(8), resizeMode:'contain'}} source={require('./img/online_pay_badge.png')}/>
                    </View>
                    <TextView style={{fontSize:12, color:'#fff', marginTop:Display.w1(8)}}>如意外中断支付，可在该界面继续支付操作</TextView>
                </View>
            </View>
        )
    }

    priceView = (params) => {
        let {color, symbolFontSize, fontSize, priceFen} = params;
        return (
            <View style={[styles.line, styles.bottom]}>
                <TextView style={{fontSize:symbolFontSize, color:color, textAlignVertical:'bottom'}}>¥</TextView>
                <TextView style={{fontSize:fontSize, color:color, textAlignVertical:'bottom'}}>{util.priceStr(priceFen)}</TextView>
            </View>
        );
    }

    getStepItemLeftView = (stepTypeList, index) => {
        if (!stepTypeList[index] || !this.state.payStepInfo) {
            return null;
        }

        let middleView = null;
        if (stepTypeList[index] == 'completion') {
            middleView = <Image style={{width:Display.w1(19), height:Display.w1(19)}} source={require('./img/icon_checkbox.png')}/>
        }else if (stepTypeList[index] == 'being') {
            middleView = <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('./img/icon_dot.png')}/>
        }else if (stepTypeList[index] == 'wait') {
            middleView = <View style={{width:Display.w1(8), height:Display.w1(8), borderRadius:Display.w1(8), backgroundColor:'#EEEEEE'}}/>
        }else if (stepTypeList[index] == 'cancel') {
            middleView = <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('./img/icon_dot_red.png')}/>
        }

        let topView = <View style={{flex:1, width:1, backgroundColor:'transparent', marginBottom:2}}/>;
        let bottomView = <View style={{flex:1, width:1, backgroundColor:'transparent', marginTop:2}}/>;

        if (index >= 1 && this.state.payStepInfo.stepIndex) {
            if (index + 1 <= this.state.payStepInfo.stepIndex) {
                topView = <View style={{flex:1, width:1, backgroundColor:'#030303', marginBottom:2}}/>
            }else {
                topView = <View style={{flex:1, width:1, backgroundColor:'#EEEEEE', marginBottom:2}}/>
            }
        }

        if (index < stepTypeList.length - 1) {
            if (index + 1 < this.state.payStepInfo.stepIndex) {
                bottomView = <View style={{flex:1, width:1, backgroundColor:'#030303', marginTop:2}}/>
            }else {
                bottomView = <View style={{flex:1, width:1, backgroundColor:'#EEEEEE', marginTop:2}}/>
            }
        }

        return (
            <View style={[styles.middle, {width:Display.w1(48)}]}>
                {topView}
                {middleView}
                {bottomView}
            </View>
        );
    }

    getStepItem = (stepData, stepTypeList, index) => {
        if (!this.state.payStepInfo || !stepData || stepTypeList.length == 0) {
            return null;
        }
        {/*已完成步骤*/}
        if (stepTypeList[index] && stepTypeList[index] == 'completion') {
            let payTimeFormat = stepData.modifiedTime ? util.format(stepData.modifiedTime, "MM-DD HH:mm") : '';
            return (
                <View style={[styles.editLine, {height:Display.w1(68)}]} key={''+stepData.step}>
                    {this.getStepItemLeftView(stepTypeList, index)}
                    <View style={{width:Display.w1(300), height:Display.w1(60), backgroundColor:'#FAFAFA', borderRadius:12, paddingHorizontal:Display.w1(16)}}>
                        <View style={[styles.editLine, {marginTop:Display.w1(10)}]}>
                            <TextView style={{fontSize:14, color:'#37424D'}}>已完成支付</TextView>
                            {
                                this.state.payStepInfo.steps ?
                                    <TextView style={{fontSize:11, color:'#A0A0A0', marginLeft:Display.w1(4)}}>({stepData.step}/{this.state.payStepInfo.steps})</TextView>
                                    :null
                            }
                            <View style={{flex:1}}/>
                            {
                                stepData.fee ?
                                    this.priceView({color:'#37424D', symbolFontSize:10, fontSize:14, priceFen:stepData.fee})
                                    :null
                            }
                        </View>
                        <TextView style={{fontSize:11, color:'#A0A0A0', marginTop:Display.w1(4)}}>{payTimeFormat}</TextView>
                    </View>
                </View>
            )
        }else if (stepTypeList[index] && stepTypeList[index] == 'being') {
            {/*正在支付步骤*/}
            return (
                <View style={[styles.editLine, {height:Display.w1(68)}]} key={''+stepData.step}>
                    {this.getStepItemLeftView(stepTypeList, index)}
                    <View style={{width:Display.w1(311), height:Display.w1(60)}}>
                        <Image style={{width:'100%', height:'100%', resizeMode:'contain', position:'absolute'}} source={require('./img/step_pay_bg.png')}/>
                        <View style={{paddingHorizontal:Display.w1(16)}}>
                            <View style={[styles.editLine, {marginTop:Display.w1(10)}]}>
                                <TextView style={{fontSize:14, color:'#fff'}}>请完成支付</TextView>
                                {
                                    this.state.payStepInfo.steps ?
                                        <TextView style={{fontSize:11, color:'#fff', marginLeft:Display.w1(4)}}>({stepData.step}/{this.state.payStepInfo.steps})</TextView>
                                        :null
                                }
                                <View style={{flex:1}}/>
                                {
                                    stepData.fee ?
                                        this.priceView({color:'#fff', symbolFontSize:10, fontSize:14, priceFen:stepData.fee})
                                        :null
                                }
                            </View>
                            <TextView style={{fontSize:11, color:'#fff', marginTop:Display.w1(4)}}>请完成支付</TextView>
                        </View>
                    </View>
                </View>
            );
        }else if (stepTypeList[index] && stepTypeList[index] == 'cancel') {
            {/*支付终止步骤*/}
            return (
                <View style={[styles.editLine, {height:Display.w1(68)}]} key={''+stepData.step}>
                    {this.getStepItemLeftView(stepTypeList, index)}
                    <View style={{width:Display.w1(311), height:Display.w1(60)}}>
                        <Image style={{width:'100%', height:'100%', resizeMode:'contain', position:'absolute'}} source={require('./img/step_end_pay.png')}/>
                        <View style={{paddingHorizontal:Display.w1(16)}}>
                            <View style={[styles.editLine, {marginTop:Display.w1(10)}]}>
                                <TextView style={{fontSize:14, color:'#fff'}}>支付终止</TextView>
                                <TextView style={{fontSize:11, color:'#fff', marginLeft:Display.w1(4)}}>({stepData.step}/{this.state.payStepInfo.steps})</TextView>
                                <View style={{flex:1}}/>
                                {this.priceView({color:'#fff', symbolFontSize:10, fontSize:14, priceFen:1000000})}
                            </View>
                            <TextView style={{fontSize:11, color:'#fff', marginTop:Display.w1(4)}}>支付意外终止，请继续完成支付</TextView>
                        </View>
                    </View>
                </View>
            );
        }else if (stepTypeList[index] && stepTypeList[index] == 'wait') {
            {/*等待支付步骤*/}
            return (
                <View style={[styles.editLine, {height:Display.w1(68)}]} key={''+stepData.step}>
                    {this.getStepItemLeftView(stepTypeList, index)}
                    <View style={{width:Display.w1(300), height:Display.w1(60), backgroundColor:'#FAFAFA', borderRadius:12, paddingHorizontal:Display.w1(16)}}>
                        <View style={[styles.editLine, {marginTop:Display.w1(10)}]}>
                            <TextView style={{fontSize:14, color:'#808080'}}>等待支付</TextView>
                            {
                                this.state.payStepInfo.steps ?
                                    <TextView style={{fontSize:11, color:'#A0A0A0', marginLeft:Display.w1(4)}}>({stepData.step}/{this.state.payStepInfo.steps})</TextView>
                                    :null
                            }
                            <View style={{flex:1}}/>
                            {
                                stepData.fee ?
                                    this.priceView({color:'#D8D8D8', symbolFontSize:10, fontSize:14, priceFen:stepData.fee})
                                    :null
                            }
                        </View>
                        <TextView style={{fontSize:11, color:'#A0A0A0', marginTop:Display.w1(4)}}>前置支付未完成</TextView>
                    </View>
                </View>
            )
        }
    }

    payStepView = () => {
        if (!this.state.payStepInfo) {
            return null;
        }

        let stepList = [];
        let stepListView = [];
        let stepTypeList = [];      //completion being wait cancel
        if (this.state.payStepInfo.stepList) {
            stepList = this.state.payStepInfo.stepList;
            for (let i = 0; i < stepList.length; i++) {
                let stepData = stepList[i];
                {/*已完成步骤*/}
                if (stepData.status == 1 && stepData.step !== undefined && stepData.step !== null) {
                    stepTypeList.push('completion');
                }else if (stepData.status == -1 && stepData.step !== undefined && stepData.step !== null) {
                    if (this.state.payStepInfo.stepIndex == stepData.step) {
                        /*正在支付步骤*/
                        stepTypeList.push('being');
                        if (false) {
                            /*支付终止步骤*/
                            stepTypeList.push('cancel');
                        }

                    } else if (this.state.payStepInfo.stepIndex < stepData.step) {
                        /*等待支付步骤*/
                        stepTypeList.push('wait');
                    }
                }
            }
            for (let i = 0; i < stepList.length; i++) {
                let stepData = stepList[i];
                stepListView.push(this.getStepItem(stepData, stepTypeList, i));
            }
        }

        return (
            <View style={{marginVertical:Display.w1(8)}}>
                {stepListView}
            </View>
        );
    }

    payNumView = () => {
        if (!this.state.payStepInfo) {
            return null;
        }

        let feePay = 0;
        if (this.state.payStepInfo.feePay) {
            feePay = this.state.payStepInfo.feePay;
        }
        let feeUnpay = 0;
        if (this.state.payStepInfo.feeUnpay) {
            feeUnpay = this.state.payStepInfo.feeUnpay;
        }

        return (
            <View style={[styles.editLine, styles.right, {marginTop:Display.w1(16), paddingRight:Display.w1(16)}]}>
                <View style={[styles.editLine, {marginRight:Display.w1(12)}]}>
                    <TextView style={{fontSize:11, color:'#A0A0A0'}}>已支付</TextView>
                    {this.priceView({color:'#A0A0A0', symbolFontSize:8, fontSize:11, priceFen:feePay})}
                </View>
                <View style={[styles.editLine, {marginRight:Display.w1(12)}]}>
                    <TextView style={{fontSize:11, color:'#37424D'}}>待支付</TextView>
                    {this.priceView({color:'#37424D', symbolFontSize:8, fontSize:11, priceFen:feeUnpay})}
                </View>
            </View>
        )
    }

    renderContentView = () => {
        let endTime = new Date().getTime();
        if (this.state.payStepInfo && this.state.payStepInfo.createdTime) {
            endTime = CheckinConstant.getPayStepEndTime(this.state.payStepInfo.createdTime);
        }
        let payTextView = <TextView style={{fontSize:16,color:"#37424D", marginLeft:Display.w1(12)}}>{'支付方式'}</TextView>
        let payIconView = <Image source={require('../img/mine/wallet/payType.png')} style={{width:Display.w1(18),height:Display.w1(18)}}></Image>

        return (
            <View style={[styles.container]}>
                <ScrollView>
                    {this.backgroundView()}
                    {
                        this.state.payStepInfo ?
                            <View style={[styles.flex, {backgroundColor:'#fff', marginTop:-Display.w1(16), borderTopRightRadius:12, borderTopLeftRadius:12}]}>
                                {/*<SurplusTimeView endTime={endTime}/>*/}
                                {this.payStepView()}
                                {this.payNumView()}
                                <View style={{height:Display.w1(8), marginTop:Display.w1(16), backgroundColor:'#F6F6F6'}}/>
                                <View style={{paddingHorizontal: Display.w1(16)}}>
                                    <ThirdPartyPayItem ref={(ref) => {
                                        this.thirdPay = ref;
                                    }} routeName={'PaymentStepInfo'} width={'100%'} height={Display.w1(48)}
                                                       successCallback={this.bizUserMerchantPaySuccess}
                                                       errorCallback={this.bizUserMerchantPayError}
                                                       setLoadStatus = {(status)=>{this.setState({status:status})}}
                                                       iconView={payIconView} textView={payTextView}
                                    />
                                </View>
                                <TouchableOpacity onPress={press.onPress(this.btnSubmit)}
                                >
                                    <LinearGradient style={[styles.centerView, {marginLeft:Display.w1(16), marginTop:Display.w1(40), width:Display.w1(343), height:Display.w1(44), borderRadius:22}]}
                                                    colors={["#484843", "#020202"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                                        <TextView style={{fontSize:16, color:'#F9D47F'}}>继续支付</TextView>
                                    </LinearGradient>
                                </TouchableOpacity>
                                <View style={[styles.line, styles.centerView, {marginTop:Display.w1(16)}]}>
                                    <TouchableOpacity onPress={press.onPress( ()=> {this.openView('HtmlContent',{content:{url:IndustryConstant.checkin_payment_explain, title:'支付途径详细说明'}})} )}>
                                        <TextView style={{fontSize:11, color:'#37424D'}}>《支付途径详细说明》</TextView>
                                    </TouchableOpacity>
                                </View>
                                {
                                    this.canCancelOrder() ?
                                        <View style={[styles.line, styles.centerView, {marginTop:Display.w1(16)}]}>
                                            <TouchableOpacity onPress={press.onPress(this.btnCancel)}>
                                                <TextView style={{fontSize:12, color:'#a0a0a0'}}>{'取消支付'}</TextView>
                                            </TouchableOpacity>
                                        </View>
                                        :null
                                }
                                <View style={{height:Display.w1(21)}}/>
                            </View>
                            :
                            <View style={[styles.centerView, {marginTop:Display.w1(16), width:'100%'}]}>
                                <TextView style={{fontSize:12, color:'#37424D'}}>您当前没有需要支付的线上支付订单</TextView>
                            </View>
                    }
                </ScrollView>
                <ModelAlert ref={(ref) => {
                    this.alertRef = ref;
                }} title={'提示'}/>
            </View>
        );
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

export default PaymentStepInfo;

class SurplusTimeView extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
        };
    }

    static defaultProps = {
        endTime:0,
    };

    props : {
        endTime:any,
    };

    componentDidMount() {
        this.timer = setInterval(this.timeCounter,1000);
    }

    componentWillUnmount() {
        this.timer && clearInterval(this.timer);
    }

    timeCounter =()=>{
        this.setState({status:'content'});
    }

    render() {
        let endTime = this.props.endTime;
        let {day, hour, minute, second} = util.getEndTimeSrt(endTime);
        let endTimeView = null;
        if (day === 0 && hour === 0 && minute === 0 && second === 0) {
            endTimeView = <TextView style={{fontSize:11, color:'#37424D'}}>已结束</TextView>
        }else {
            let dayStr = day < 10 ? '0' + day : '' + day;
            let hourStr = hour < 10 ? '0' + hour : '' + hour;
            let minStr = minute < 10 ? '0' + minute : '' + minute;
            let secStr = second < 10 ? '0' + second : '' + second;
            let arr = [];
            if (day > 1) {
                if (dayStr) {
                    for (let i = 0; i < dayStr.length; i++) {
                        arr.push(
                            <View key={''+arr.length} style={[styles.centerView, {width:Display.w1(14), marginLeft:i > 0 ? Display.w1(2) : Display.w1(4), height:Display.w1(12), backgroundColor:'#37424D', borderRadius:4}]}>
                                <TextView style={{fontSize:10, color:'#fff'}}>{dayStr[i]}</TextView>
                            </View>
                        )
                    }
                    arr.push(<TextView style={{fontSize:10, color:'#37424D', marginLeft:Display.w1(4)}} key={''+arr.length}>天</TextView>)
                }
            }
            if (hourStr) {
                for (let i = 0; i < hourStr.length; i++) {
                    arr.push(
                        <View key={''+arr.length} style={[styles.centerView, {width:Display.w1(14), marginLeft:i > 0 ? Display.w1(2) : Display.w1(4), height:Display.w1(12), backgroundColor:'#37424D', borderRadius:4}]}>
                            <TextView style={{fontSize:10, color:'#fff'}}>{hourStr[i]}</TextView>
                        </View>
                    )
                }
                arr.push(<TextView style={{fontSize:10, color:'#37424D', marginLeft:Display.w1(4)}} key={''+arr.length}>时</TextView>)
            }
            if (minStr) {
                for (let i = 0; i < minStr.length; i++) {
                    arr.push(
                        <View key={''+arr.length} style={[styles.centerView, {width:Display.w1(14), marginLeft:i > 0 ? Display.w1(2) : Display.w1(4), height:Display.w1(12), backgroundColor:'#37424D', borderRadius:4}]}>
                            <TextView style={{fontSize:10, color:'#fff'}}>{minStr[i]}</TextView>
                        </View>
                    )
                }
                arr.push(<TextView style={{fontSize:10, color:'#37424D', marginLeft:Display.w1(4)}} key={''+arr.length}>分</TextView>)
            }
            if (day <= 1) {
                if (secStr) {
                    for (let i = 0; i < secStr.length; i++) {
                        arr.push(
                            <View key={''+arr.length} style={[styles.centerView, {width:Display.w1(14), marginLeft:i > 0 ? Display.w1(2) : Display.w1(4), height:Display.w1(12), backgroundColor:'#37424D', borderRadius:4}]}>
                                <TextView style={{fontSize:10, color:'#fff'}}>{secStr[i]}</TextView>
                            </View>
                        )
                    }
                    arr.push(<TextView style={{fontSize:10, color:'#37424D', marginLeft:Display.w1(4)}} key={''+arr.length}>秒</TextView>)
                }
            }
            endTimeView =
                <View style={[styles.line, styles.centerView]}>
                    {arr}
                </View>
        }

        return (
            <View style={[styles.line, styles.centerView, {marginTop:Display.w1(16)}]}>
                <TextView style={{fontSize:11, color:'#37424D'}}>剩余支付时间:</TextView>
                {endTimeView}
            </View>
        )
    }

}
