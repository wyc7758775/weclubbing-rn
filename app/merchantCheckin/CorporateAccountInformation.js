'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, Dimensions, PixelRatio, Platform, BackHandler, DeviceEventEmitter, Clipboard} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";
import Display from "../core/Display";
import UserView from "../core/UserView";
import util from "../core/util";
import api from "../core/api";
import ScrollView from "../component/scrollview";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import ArrowLeft from "../component/ArrowLeft";
import ModelAlert from "../component/ModelAlert";

import checkinApi from "./services/checkinApi";
import CheckinConstant from "./CheckinConstant";

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

//对公账户信息
class CorporateAccountInformation extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
            merchantData:null,
            payStepInfo:null,
            configList:[],
            configStr:'',
        }
    }

    static defaultProps = {
        isSubTab:false,
    };

    props : {
        isSubTab:PropTypes.bool,
    };

    componentDidMount() {
        this.getOfflineInfo();
        api.getVariableconfig({ variable: 'biz.user.merchant.checkin.bank.info' }, (status, resultCode, message, data) => {
            if (data) {
                this.setState({configList:util.jsonParse(data)});
            }
        })
        api.merchantInfoAuditEvent((status, resultCode, message, data) => {
            if (data) {
                this.setState({merchantData:data});
            }
        });
    }

    componentWillUnmount() {
    }

    getOfflineInfo = () => {
        this.setState({status:'loading'});
        checkinApi.merchantPayStepInfo({}, this.getOfflineInfoSuccess, this.getOfflineInfoError);
    }

    getOfflineInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({payStepInfo:data});
        }
        this.setState({status:'content'});
    }

    getOfflineInfoError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
    }

    cancelOfflinePay = () => {
        this.setState({status:'loading'});
        checkinApi.merchantPayOfflineCancel({}, this.cancelOfflinePaySuccess, this.cancelOfflinePayError);
    }

    cancelOfflinePaySuccess = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit("mainMineUserInfo");
        this.exitView();
    }

    cancelOfflinePayError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    //判断是否能取消线下支付订单
    canCancelOfflineOrder = () => {
        if (this.state.payStepInfo && this.state.payStepInfo.stepType == CheckinConstant.stepOfflineOnce) {
            return true;
        }
        return false;
    }

    btnCancel = () => {
        if (this.alertRef) {
            let description = '是否确定取消支付';
            this.alertRef.show({description:description, sureText:'确定', onPressSure:this.cancelOfflinePay});
        }
    }

    btnCopy = () => {
        let copyStr = '';
        for (let i = 0; i < this.state.configList.length; i++) {
            copyStr += this.state.configList[i];
            if (i < this.state.configList.length - 1) {
                copyStr += '\n';
            }
        }
        // if (this.state.merchantData && this.state.merchantData.id) {
        //     copyStr += '\n核对码：'+this.state.merchantData.id;
        // }
        Clipboard.setString(copyStr);
        Toast.show('已复制！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    getMyBackView = () => {
        return this.createPressView(<ArrowLeft/>, this.exitView);
    };

    renderContentView = () => {

        let feeList = [];
        if (this.state.payStepInfo && this.state.payStepInfo.list) {
            for (let i = 0; i < this.state.payStepInfo.list.length; i++) {
                feeList.push(
                    <View style={[styles.editLine, {marginTop:Display.w1(16)}]} key={''+i}>
                        <TextView style={{fontSize:12, color:'#808080'}}>{this.state.payStepInfo.list[i].name}</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:11, color:'#808080'}}>{'¥' + util.priceStr(this.state.payStepInfo.list[i].fee) + this.state.payStepInfo.list[i].text}</TextView>
                    </View>
                );
            }
        }

        let arrText = [];
        for (let i = 0; i < this.state.configList.length; i++) {
            arrText.push(<TextView style={{fontSize:14, color:'#37424D', marginTop:Display.w1(16)}} key={''+i}>{this.state.configList[i]}</TextView>)
        }

        return (
            <View style={styles.container}>
                {
                    !this.props.isSubTab ?
                        <TitleBar leftView={this.getBackView()} titleView={'对公账号信息'}/>:null
                }
                <ScrollView>
                    <View style={{paddingHorizontal:Display.w1(16)}}>
                        <TextView style={{fontSize:16, color:'#37424D', marginTop:Display.w1(16)}}>{'对公转账'}</TextView>
                        <View style={{height:1, backgroundColor:'#EEEEEE', marginTop:Display.w1(16)}}/>
                        <TextView style={{fontSize:14, color:'#37424D', marginTop:Display.w1(16)}}>{'请在对公转账时填入以下全部信息'}</TextView>
                        <View style={{borderRadius:4, borderWidth:1, borderColor:'#E0F0FB', marginTop:Display.w1(12), paddingHorizontal:Display.w1(12)}}>
                            {arrText}
                            <View style={{height:Display.w1(16)}}/>
                        </View>
                        <TextView style={{fontSize:14, color:'#37424D', marginTop:Display.w1(16)}}>{'务必在转账备注中填入以下信息以便核对转账身份'}</TextView>
                        <TextView style={{fontSize:12, color:'#808080', marginTop:Display.w1(16)}}>{'*核对码请妥善保管，作为核对信息凭证'}</TextView>
                        <View style={[styles.centerView, {borderRadius:4, borderWidth:1, borderColor:'#E0F0FB', marginTop:Display.w1(12), paddingVertical:Display.w1(16)}]}>
                            {
                                this.state.merchantData ?
                                    <TextView style={{fontSize:30, color:'#FF3B30'}}>{this.state.merchantData.id}</TextView>
                                    :null
                            }
                        </View>
                        <View/>
                        {
                            this.state.payStepInfo ?
                                <View>
                                    {feeList}
                                    <View style={[styles.editLine, {marginTop:Display.w1(16)}]}>
                                        <TextView style={{fontSize:12, color:'#808080'}}>总计</TextView>
                                        <View style={styles.flex}/>
                                        <TextView style={{fontSize:11, color:'#808080'}}>{'¥' + util.priceStr(this.state.payStepInfo.fee) + this.state.payStepInfo.text}</TextView>
                                    </View>
                                    <View style={[styles.editLine, {marginTop:Display.w1(12)}]}>
                                        <TextView style={{fontSize:12, color:'#808080'}}>{'已缴纳'}</TextView>
                                        <View style={styles.flex}/>
                                        <TextView style={{fontSize:11, color:'#808080'}}>¥{util.priceStr(this.state.payStepInfo.feePay)}</TextView>
                                    </View>
                                    <View style={[styles.editLine, {marginTop:Display.w1(16)}]}>
                                        <TextView style={{fontSize:12, color:'#808080'}}>对公转账需缴纳</TextView>
                                        <View style={styles.flex}/>
                                        <TextView style={{fontSize:11, color:'#808080'}}>{'¥' + util.priceStr(this.state.payStepInfo.feeUnpay)}</TextView>
                                    </View>
                                </View>
                                :null
                        }
                        <View style={[styles.centerView, styles.line, {marginVertical:Display.w1(40), width:'100%'}]}>
                            <TouchableOpacity style={[styles.centerView, {height:Display.w1(44), width:Display.w1(160), borderWidth:1, borderRadius:22, borderColor:global_mainColor.mainColor}]} onPress={press.onPress(this.btnCopy)}>
                                <TextView style={{fontSize:14, color:global_mainColor.mainColor}}>{'复制账号信息'}</TextView>
                            </TouchableOpacity>
                            {
                                this.canCancelOfflineOrder() ?
                                    <TouchableOpacity style={[styles.centerView, {height:Display.w1(44), width:Display.w1(160), borderWidth:1, borderRadius:22, borderColor:'#a0a0a0', marginLeft:Display.w1(24)}]} onPress={press.onPress(this.btnCancel)}>
                                        <TextView style={{fontSize:14, color:'#a0a0a0'}}>{'取消支付'}</TextView>
                                    </TouchableOpacity>
                                    :null
                            }
                        </View>
                    </View>
                    <ModelAlert ref={(ref)=>{ this.alertRef = ref; }} title={'提示'}/>
                </ScrollView>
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

export default CorporateAccountInformation;
