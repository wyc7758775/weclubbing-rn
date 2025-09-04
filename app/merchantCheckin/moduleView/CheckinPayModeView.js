import React, {Component} from 'react';
import PropTypes from 'prop-types';
import NavView from "../../core/NavView";
import {Dimensions, StyleSheet, Image, TouchableOpacity, Keyboard, View} from "react-native";

import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import TextInput from "../../component/textinput";
import PopupWindow from "../../component/PopupWindow";
import ThirdPartyPayItem from "../../thirdpartypay/ThirdPartyPayItem";

import Toast from "react-native-root-toast";
import CheckinConstant from "../CheckinConstant";
import constant from "../../core/constant";
import PayWaySelect from "./PayWaySelect";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//入驻页-支付方式view 支付方式，邀请码
class CheckinPayModeView extends NavView{

    constructor(props) {
        super(props);

        this.state={
            code:'',
            status:'',
        }
        //已提交请求的code
        this.sumbitCode = '';
    }

    static defaultProps = {
        paySuccessFunc:null,
        payErrorFunc:null,
        payLoadingFunc:null,
        codeInputCompleteFunc:null,
        checkinType:CheckinConstant.merchant,   //入驻类型
        stepOnlineOnce:1,
        stepOfflineOnce:0,
        stepOnlineMore:0,
        stepDeposit:0,
    };

    props : {
        paySuccessFunc:PropTypes.func,
        payErrorFunc:PropTypes.func,
        payLoadingFunc:PropTypes.func,
        codeInputCompleteFunc:PropTypes.func,
        checkinType:PropTypes.number,
        stepOnlineOnce:PropTypes.number,
        stepOfflineOnce:PropTypes.number,
        stepOnlineMore:PropTypes.number,
        stepDeposit:PropTypes.number,
    };

    componentDidMount() {
        this.keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', this.inputCodeComplete);
    }

    componentWillUnmount(){
        if(this.keyboardDidHideListener != null) {
            this.keyboardDidHideListener.remove();
        }
    }

    getData = () => {
        return {code:this.state.code};
    }

    //键盘收起算输入完毕
    inputCodeComplete = () => {
        if (this.props.codeInputCompleteFunc) {
            if (this.state.code != this.sumbitCode) {
                this.props.codeInputCompleteFunc(this.state.code);
                this.sumbitCode = this.state.code;
            }
        }
    }

    setPrice = (fee) => {
        if(this.thirdPay){
            this.thirdPay.setPrice(fee);
        }
    }

    getCurSelectPayWay = () => {
        if (this.payWayRef && this.payWayRef.getCurSelectPayWay()) {
            return this.payWayRef && this.payWayRef.getCurSelectPayWay();
        }
        return '';
    }

    paySubmit = (params) => {
        if(this.thirdPay){
            this.thirdPay.paySubmit('checkIn', params);
        }else{
            Toast.show('支付通道暂不能使用！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    getPayWayView = () => {
        {/*支付方式选择*/}
        let payWayView = <PayWaySelect
            ref={(ref)=>{
                if (ref) {
                    this.payWayRef = ref;
                }
            }}
            onPressPayWay={()=>{this.setState({status:''});}}
            stepOnlineMore={this.props.stepOnlineMore}
            stepDeposit={this.props.stepDeposit}
            stepOnlineOnce={this.props.stepOnlineOnce}
            stepOfflineOnce={this.props.stepOfflineOnce}
        />

        if (this.props.checkinType == CheckinConstant.official) {
            return (
                <View style={viewStyles.hideStyles}>
                    {/*支付方式选择*/}
                    {payWayView}
                    <ThirdPartyPayItem ref={(ref) => {
                        this.thirdPay = ref;
                    }} routeName={'MerchantEnter'} showIcon={false} showText={false} width={Display.w1(200)}
                                       successCallback={this.props.paySuccessFunc}
                                       errorCallback={this.props.payErrorFunc}
                                       setLoadStatus = {this.props.payLoadingFunc}
                    />
                </View>
            )
        }
        let payTextView = <TextView style={{fontSize:16,color:"#37424D", marginLeft:Display.w1(12)}}>{'支付方式'}</TextView>
        let payIconView = <Image source={require('../../img/mine/wallet/payType.png')} style={{width:Display.w1(18),height:Display.w1(18)}}></Image>

        let hideThirdPard = false;
        //隐藏支付方式
        if (this.getCurSelectPayWay() == 'stepOfflineOnce') {
            hideThirdPard = true;
        }

        let thirdPard = <ThirdPartyPayItem ref={(ref) => {
            this.thirdPay = ref;
        }} routeName={'MerchantEnter'} width={'100%'} height={Display.w1(48) - 0.5}
                                           successCallback={this.props.paySuccessFunc}
                                           errorCallback={this.props.payErrorFunc}
                                           setLoadStatus = {this.props.payLoadingFunc}
                                           iconView={payIconView} textView={payTextView}
        />

        let hidePayWayView = false;
        //隐藏支付方式
        if (this.props.stepOnlineOnce == 1 && this.props.stepOfflineOnce == 0 && this.props.stepOnlineMore == 0 && this.props.stepDeposit == 0) {
            hidePayWayView = true;
        }

        return (
            <View>
                {
                    hidePayWayView ?
                        <View style={viewStyles.hideStyles}>
                            {payWayView}
                        </View>
                        :
                        payWayView
                }
                {
                    hideThirdPard ?
                        <View style={viewStyles.hideStyles}>
                            {thirdPard}
                        </View>
                        :
                        <View style={{height:Display.w1(48), width:'100%'}}>
                            <View style={{marginLeft:Display.w1(8), backgroundColor:'#eeeeee', height:0.5}}/>
                            <View style={{paddingLeft:Display.w1(16), paddingRight:Display.w1(8), width:'100%'}}>
                                {thirdPard}
                            </View>
                        </View>
                }
            </View>
        )
    }

    render() {
        //var routeName = this.getRouteName();
        return(
            <View style={{width:Display.w1(359),borderRadius:12,backgroundColor:"#ffffff"}}>
                <View style={{height:Display.w1(48), width:'100%'}}>
                    <View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(16), paddingRight:Display.w1(8)}]}>
                        <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../../img/merchant/referrer.png')}/>
                        <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>邀请码</TextView>
                        <View style={styles.flex}/>
                        <View style={{marginRight:Display.w1(12), backgroundColor:'#eeeeee', height:Display.w1(15), width:1}}/>
                        <View style={[styles.line, styles.middle]}>
                            <TextInput underlineBottom={5} placeholder="请填写邀请码" placeholderTextColor={"#a0a0a0"}
                                       onChangeText={ (code) => {
                                           this.setState({code:code});
                                       } }
                                       value={this.state.code} style={[{textAlign:'right', width:Display.w1(140), fontSize: 14, color:'#37424D', marginRight:Display.w1(10)}]}
                            />
                        </View>
                    </View>
                </View>
                {
                    this.getPayWayView()
                }
            </View>
        )
    }
}

export default CheckinPayModeView;

const viewStyles = StyleSheet.create({
    hideStyles: {
        position:'absolute',
        top:-screenH*2,
    },
});