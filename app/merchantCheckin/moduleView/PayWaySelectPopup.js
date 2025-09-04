/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View, Dimensions, TouchableOpacity, Easing, Animated, BackHandler, Platform,
    DeviceEventEmitter, Clipboard, Image
} from "react-native";

import styles from "../../core/styles";
import api from "../../core/api";
import Divider from "../../component/Divider";
import TextView from "../../component/TextView";
import press from '../../core/press';
import Display from '../../core/Display';
import Toast from "react-native-root-toast";
import ActionX from "../../component/ActionX";
import PopupWindow from "../../component/PopupWindow";
import constant from "../../core/constant";
import TextInput from "../../component/textinput";
import util from "../../core/util";
import IndustryConstant from "../../industry/IndustryConstant";

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;
const durTime = 200;

class PayWaySelectPopup extends Component<{}> {

    constructor(props) {
        super(props);

        this.state = {
            bottom:new Animated.Value(0),
            opacity: new Animated.Value(0),
            bShowAnimated:false,
            bHide:true,
        };
    }

    static defaultProps = {
        stepOnlineOnce:1,
        stepOfflineOnce:0,
        stepOnlineMore:0,
        stepDeposit:0,
        onPressPayWay:null,
    };

    props : {
        stepOnlineOnce:PropTypes.number,
        stepOfflineOnce:PropTypes.number,
        stepOnlineMore:PropTypes.number,
        stepDeposit:PropTypes.number,
        onPressPayWay:PropTypes.func,
    };

    show = () => {
        this.setState({bHide:false}, ()=>{
            Animated.parallel([
                Animated.timing(
                    this.state.opacity,
                    {
                        easing: Easing.linear,
                        duration: durTime,
                        toValue: 1,
                    }
                ),
                Animated.timing(
                    this.state.bottom,
                    {
                        easing: Easing.linear,
                        duration: durTime,
                        toValue: 1,
                    }
                )
            ]).start(()=>{
                if (this.PasswordInput){
                    this.PasswordInput.textInputFocus();
                }
            });
        });
    }

    hide = () => {
        this.setState({bHide:true}, ()=>{
            Animated.parallel([
                Animated.timing(
                    this.state.opacity,
                    {
                        easing: Easing.linear,
                        duration: durTime,
                        toValue: 0,
                    }
                ),
                Animated.timing(
                    this.state.bottom,
                    {
                        easing: Easing.linear,
                        duration: durTime,
                        toValue: 0,
                    }
                ),
            ]).start(()=>{
                if (this.refs.PasswordInput){
                    this._refresh();
                }
            });
        });
    }

    touchOnPress = () =>{
        if(this.state.bHide){
            this.state.bHide = false;
            this._refresh();
        }else{
            this.hide();
        }
    }

    _refresh = () =>{
        this.refresh = true;
        this.setState({bShowAnimated:!this.state.bShowAnimated});
    }

    componentDidUpdate(){
        if (this.state.bHide == false && this.refresh == true){
            this.show();
            this.refresh = false;
        }
    }

    componentDidMount() {
    }
    componentWillUnmount(){
    }

    payWayOnPress = (typeStr) => {
        this.hide();
        if (this.props.onPressPayWay) {
            this.props.onPressPayWay(typeStr);
        }
    }

    onLinePayWayView = () => {
        //stepOnlineMore在线多次支付/stepOnlineOnce在线一次支付/stepDeposit定金支付，先线上在线下/stepOfflineOnce线下一次支付
        let arr = [];
        if (this.props.stepOnlineOnce == 1) {
            arr.push(
                <TouchableOpacity style={{marginTop:Display.w1(8)}} onPress={press.onPress(this.payWayOnPress, 'stepOnlineOnce')} key={''+arr.length}>
                    <Image style={{width:Display.w1(343), height:Display.w1(72), resizeMode:'contain'}} source={require('../img/checkin_pay_way_default.png')}/>
                </TouchableOpacity>
            )
        }
        if (this.props.stepOnlineMore == 1) {
            arr.push(
                <TouchableOpacity style={{marginTop:Display.w1(8)}} onPress={press.onPress(this.payWayOnPress, 'stepOnlineMore')} key={''+arr.length}>
                    <Image style={{width:Display.w1(343), height:Display.w1(72), resizeMode:'contain'}} source={require('../img/checkin_pay_way_a.png')}/>
                </TouchableOpacity>
            )
        }
        if (arr.length == 0) {
            return null;
        }
        return (
            <View style={{marginLeft:Display.w1(16)}}>
                <TextView style={{fontSize:12, color:'#808080', marginTop:Display.w1(8)}}>线上途径</TextView>
                {arr}
            </View>
        )
    }

    offLinePayWayView = () => {
        //stepOnlineMore在线多次支付/stepOnlineOnce在线一次支付/stepDeposit定金支付，先线上在线下/stepOfflineOnce线下一次支付
        let arr = [];
        if (this.props.stepDeposit == 1) {
            arr.push(
                <TouchableOpacity style={{marginTop:Display.w1(8)}} onPress={press.onPress(this.payWayOnPress, 'stepDeposit')} key={''+arr.length}>
                    <Image style={{width:Display.w1(343), height:Display.w1(72), resizeMode:'contain'}} source={require('../img/checkin_pay_way_b.png')}/>
                </TouchableOpacity>
            )
        }
        if (this.props.stepOfflineOnce == 1) {
            arr.push(
                <TouchableOpacity style={{marginTop:Display.w1(8)}} onPress={press.onPress(this.payWayOnPress, 'stepOfflineOnce')} key={''+arr.length}>
                    <Image style={{width:Display.w1(343), height:Display.w1(72), resizeMode:'contain'}} source={require('../img/checkin_pay_way_c.png')}/>
                </TouchableOpacity>
            )
        }
        if (arr.length == 0) {
            return null;
        }

        return (
            <View style={{marginLeft:Display.w1(16)}}>
                <TextView style={{fontSize:12, color:'#808080', marginTop:Display.w1(16)}}>线下途径</TextView>
                {arr}
            </View>
        )
    }

    render() {

        return (
            <View>
                {
                    !this.state.bHide ?
                        <PopupWindow visible={!this.state.bHide} mOpacity={1} backgroundColor="#00000080">
                            <Animated.View style={[{bottom:this.state.bottom.interpolate({
                                    inputRange:[0,1],
                                    outputRange:[-screenH - 200,0]
                                }),opacity:this.state.opacity}]}>
                                <View style={{width:screenW, height:screenH+200}}>
                                    <TouchableOpacity style={{flex:1}} onPress={press.onPress(this.hide)}/>
                                    <View style={[{width:'100%', borderTopRightRadius: 12, borderTopLeftRadius: 12, backgroundColor:'#FFFFFF', height:Display.w1(388)+200}]}>
                                        <View style={[styles.line, styles.centerView, {height:Display.w1(48), width:'100%'}]}>
                                            <TextView style={{fontSize:16, color:'#37424D'}}>选择缴费途径</TextView>
                                            <TouchableOpacity style={[styles.centerView, styles.absolute, {height:'100%', paddingHorizontal:Display.w1(16), right:0}]} onPress={press.onPress(this.hide)}>
                                                <ActionX stroke={'#000000'} strokeWidth={1} width={Display.w1(12)} height={Display.w1(12)}/>
                                            </TouchableOpacity>
                                        </View>
                                        {/*分次缴纳费用*/}
                                        {this.onLinePayWayView()}
                                        {this.offLinePayWayView()}
                                        <View style={[styles.line, styles.centerView, {marginTop:Display.w1(12)}]}>
                                            <TouchableOpacity onPress={press.onPress(() => {
                                                this.hide();
                                                DeviceEventEmitter.emit('NavView', {
                                                    func: 'navigate',
                                                    name: 'HtmlContent',
                                                    options: {
                                                        content: {
                                                            url: IndustryConstant.checkin_payment_explain,
                                                            title: '支付途径详细说明'
                                                        }
                                                    }
                                                })
                                            })}>
                                                <TextView style={{fontSize: 11, color: '#37424D'}}>《支付途径详细说明》</TextView>
                                            </TouchableOpacity>
                                        </View>
                                        <View style={{height:Display.w1(14)}}/>
                                    </View>
                                </View>
                            </Animated.View>
                        </PopupWindow>:null
                }
            </View>


        );
    }
}
export default PayWaySelectPopup;
