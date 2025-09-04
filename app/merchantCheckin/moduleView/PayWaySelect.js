/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View,TouchableOpacity,Image,DeviceEventEmitter} from "react-native";

import api from '../../core/api';
import TextView from '../../component/TextView';
import ModelAlert from "../../component/ModelAlert";
import styles from "../../core/styles";
import Display from "../../core/Display";
import ArrowRight from "../../component/ArrowRight";
import CheckinConstant from "../CheckinConstant";
import PayWaySelectPopup from "./PayWaySelectPopup";

class PayWaySelect extends Component<{}> {

    constructor(props) {
        super(props);
        let payTypeDefault = '';
        if (this.props.stepOnlineOnce == 1) {
            payTypeDefault = CheckinConstant.stepOnlineOnce;
        }else if (this.props.stepOnlineMore == 1) {
            payTypeDefault = CheckinConstant.stepOnlineMore;
        }else if (this.props.stepOfflineOnce == 1) {
            payTypeDefault = CheckinConstant.stepOfflineOnce;
        }else if (this.props.stepDeposit == 1) {
            payTypeDefault = CheckinConstant.stepDeposit;
        }

        this.state={
            selectPayType:payTypeDefault,          //stepOnlineMore在线多次支付/stepOnlineOnce在线一次支付/stepDeposit定金支付，先线上在线下/stepOfflineOnce线下一次支付
        }
    }

    static defaultProps = {
        stepOnlineOnce:1,
        stepOfflineOnce:0,
        stepOnlineMore:0,
        stepDeposit:0,
        onPressPayWay:null,
        viewType:'checkin',
    };

    props : {
        stepOnlineOnce:PropTypes.number,
        stepOfflineOnce:PropTypes.number,
        stepOnlineMore:PropTypes.number,
        stepDeposit:PropTypes.number,
        onPressPayWay:PropTypes.func,
        viewType:PropTypes.string,
    };

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    componentWillReceiveProps(nextProps) {
        this.checkCurSelectWay(nextProps);
    }

    checkCurSelectWay = (nextProps) => {
        //当支付方式改变时，判断当前选择的支付方式是否要修改
        let payTypeDefault = this.state.selectPayType;
        if (nextProps.stepOnlineOnce == 0 && this.state.selectPayType == CheckinConstant.stepOnlineOnce) {
            payTypeDefault = '';
        }else if (nextProps.stepOnlineMore == 0 && this.state.selectPayType == CheckinConstant.stepOnlineMore) {
            payTypeDefault = '';
        }else if (nextProps.stepOfflineOnce == 0 && this.state.selectPayType == CheckinConstant.stepOfflineOnce) {
            payTypeDefault = '';
        }else if (nextProps.stepDeposit == 0 && this.state.selectPayType == CheckinConstant.stepDeposit) {
            payTypeDefault = '';
        }

        if (payTypeDefault.length == 0) {
            if (nextProps.stepOnlineOnce == 1) {
                payTypeDefault = CheckinConstant.stepOnlineOnce;
            }else if (nextProps.stepOnlineMore == 1) {
                payTypeDefault = CheckinConstant.stepOnlineMore;
            }else if (nextProps.stepOfflineOnce == 1) {
                payTypeDefault = CheckinConstant.stepOfflineOnce;
            }else if (nextProps.stepDeposit == 1) {
                payTypeDefault = CheckinConstant.stepDeposit;
            }
        }

        if (payTypeDefault !== this.state.selectPayType) {
            this.setState({selectPayType:payTypeDefault});
        }
    }

    showOfflineAlert = () => {
        if (this.alertRef) {
            var data = {title:'对公转账说明', description:'对公转账是企业对企业进行的转账操作，您是企业用户才可使用该支付方式', sureText:'确定', onPressSure:this.openCorporateAccount};
            this.alertRef.show(data);
        }
    }

    openCorporateAccount = () => {
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'CorporateAccountInformation'});
    }

    getCurSelectPayWay = () => {
        return this.state.selectPayType;
    }

    paySelectPop = () => {
        if(this.popupRef){
            this.popupRef.touchOnPress();
        }
    }

    payWayOnPress = (typeStr) => {
        this.setState({selectPayType:typeStr}, ()=>{
            if (this.props.onPressPayWay) {
                this.props.onPressPayWay(typeStr);
            }
        });
    }

    getTouchableLineView = () => {
        let payWayStr = '';
        if (this.state.selectPayType == 'stepOnlineOnce') {
            payWayStr = '单次缴纳';
        }else if (this.state.selectPayType == 'stepOnlineMore') {
            payWayStr = '分次缴纳';
        }else if (this.state.selectPayType == 'stepOfflineOnce') {
            payWayStr = '对公转账';
        }else if (this.state.selectPayType == 'stepDeposit') {
            payWayStr = '优先定金';
        }

        if (this.props.viewType == 'checkin') {
            return (
                <TouchableOpacity style={{height:Display.w1(48), width:'100%'}} onPress={this.paySelectPop}>
                    <View style={{marginLeft:Display.w1(8), backgroundColor:'#eeeeee', height:0.5}}/>
                    <View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(16), paddingRight:Display.w1(8)}]}>
                        <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../img/icon_payment.png')}/>
                        <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>缴费途径</TextView>
                        {
                            this.state.selectPayType == 'stepOfflineOnce' || this.state.selectPayType == 'stepDeposit' ?
                                <TouchableOpacity onPress={this.showOfflineAlert} style={[styles.centerView, {paddingHorizontal:Display.w1(12), height:'100%'}]}>
                                    <Image source={require('../../img/icon/help.png')} style={{width:Display.w1(12), height:Display.w1(12), tintColor:global_mainColor.mainColor}}></Image>
                                </TouchableOpacity>
                                :null
                        }
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:14, color:'#A0A0A0', marginRight:Display.w1(6)}}>{payWayStr}</TextView>
                        <ArrowRight stroke={'#A0A0A0'}/>
                    </View>
                </TouchableOpacity>
            )
        }else if (this.props.viewType == 'renew' || this.props.viewType == 'upgrade') {
            return (
                <TouchableOpacity style={{height:Display.w1(40), width:'100%'}} onPress={this.paySelectPop}>
                    <View style={[styles.line, styles.middle, styles.flex]}>
                        <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('../img/icon_payment.png')}/>
                        <TextView style={{fontSize:14, color:"#37424D", marginLeft:Display.w1(8)}}>缴费途径</TextView>
                        {
                            this.state.selectPayType == 'stepOfflineOnce' || this.state.selectPayType == 'stepDeposit' ?
                                <TouchableOpacity onPress={this.showOfflineAlert} style={[styles.centerView, {paddingHorizontal:Display.w1(12), height:'100%'}]}>
                                    <Image source={require('../../img/icon/help.png')} style={{width:Display.w1(12), height:Display.w1(12), tintColor:global_mainColor.mainColor}}></Image>
                                </TouchableOpacity>
                                :null
                        }
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:14, color:'#A0A0A0', marginRight:Display.w1(6)}}>{payWayStr}</TextView>
                        <ArrowRight stroke={'#A0A0A0'}/>
                    </View>
                </TouchableOpacity>
            )
        }
        return null;
    }

    render() {
        return (
            <View>
                {this.getTouchableLineView()}
                {
                    this.state.selectPayType == 'stepOfflineOnce' || this.state.selectPayType == 'stepDeposit' ?
                        <TextView style={[styles.fontRed12, {marginLeft:this.props.viewType == 'checkin' ? Display.w1(46) : Display.w1(28), marginBottom:Display.w1(5)}]}>请在7日内完成转账</TextView>
                        :null
                }
                <PayWaySelectPopup
                    ref={(ref)=>{
                        this.popupRef = ref;
                    }}
                    stepOnlineMore={this.props.stepOnlineMore}
                    stepDeposit={this.props.stepDeposit}
                    stepOnlineOnce={this.props.stepOnlineOnce}
                    stepOfflineOnce={this.props.stepOfflineOnce}
                    onPressPayWay={this.payWayOnPress}
                />
                <ModelAlert ref={(ref)=>{ this.alertRef = ref; }}/>
            </View>
        );
    }
}
export default PayWaySelect;
