/**
 *
 */
import React, {PureComponent} from 'react';

import Toast from "react-native-root-toast";

import {StyleSheet, View, Image, TouchableOpacity, DeviceEventEmitter} from "react-native";
import Display from "../../core/Display";
import PropTypes from 'prop-types';
import {connect} from "react-redux";
import TextView from "../../component/TextView";
import productApi from "../api/index";
import util from "../../core/util"
import {useBalance} from "../redux/action/DetailDataAction";
/**
 * 商品详情预充值抵扣
 */
class MermberCouponsSelect extends PureComponent<{}> {
    constructor(props) {
        super(props);
        this.state={
            data:null,
        }
    }

    componentWillReceiveProps(nextProps) {
    }

    componentDidMount(){
        //默认勾选预充值余额
        let { data, dispatch } = this.props;
        let params = {};
        params.code = data.code;
        params.data = true;
        dispatch(useBalance(params));
    }

    componentWillUnmount(): void {
    }

    static defaultProps = {
        data:null,
        height:Display.w1(40),
        finalPrice:0,
        properties:'',
        isRealEstate:false,
    };

    props : {
        data:any,
        height:any,
        finalPrice:any,
        properties:any,
        isRealEstate:PropTypes.bool,
    };

    openCharge = () =>{
        let { data } = this.props;
        DeviceEventEmitter.emit('NavView',{
            func:'navigate',
            name:'MemberBalanceRecharge',
            options:{
                merchantCode:data.storeCode,
            }
        });
    }

    check = (check) =>{
        let { data, couponCountReducer, properties, dispatch } = this.props;
        if (!data || !couponCountReducer) {
            return null;
        }
        let countPrice = 0;
        if (couponCountReducer[data.onshelfCode + properties]) {
            countPrice = couponCountReducer[data.onshelfCode + properties].allowDeductionBalance ? couponCountReducer[data.onshelfCode + properties].allowDeductionBalance : 0;
        }

        let params = {};
        params.code = data.code;
        let balanceData = check;
        if(countPrice === 0 && check){
            Toast.show('无法选择预充值抵扣', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return;
        }
        params.data = balanceData;
        dispatch(useBalance(params));
    }

    render() {
        let { data, couponCountReducer, useBalanceReducer, properties } = this.props;
        if (!data || !couponCountReducer || !useBalanceReducer) {
            return null;
        }

        if (!(data.isVipStore == '1' && data.currentUserIsEventStoreVip == '1')) {
            return null;
        }

        //不参与优惠活动
        if (data.allowCoupon == 0) {
            return null;
        }

        let balanceTotal = 0;
        let countPrice = 0;
        if (couponCountReducer[data.onshelfCode + properties]) {
            balanceTotal = couponCountReducer[data.onshelfCode + properties].totalPreChangeBalance ? couponCountReducer[data.onshelfCode + properties].totalPreChangeBalance:0;
            countPrice = couponCountReducer[data.onshelfCode + properties].allowDeductionBalance ? util.fen2yuan(couponCountReducer[data.onshelfCode + properties].allowDeductionBalance) : 0;
        }

        let bUseCoupon = useBalanceReducer[data.code];
        let countPriceStr = '';
        if (bUseCoupon) {
            countPriceStr = '抵扣'+ countPrice + '元';
        }else if (countPrice == 0) {
            countPriceStr = '抵扣0元';
        }else {
            countPriceStr = '可用预充值抵扣';
        }
        if (this.props.isRealEstate) {
            return (
                <View style={{height: this.props.height, width:'100%', marginTop:Display.w1(8), flexDirection: 'row', alignItems: 'center',}}>
                    {
                        bUseCoupon && countPrice ?
                            <TouchableOpacity style={{
                                height:Display.w1(28),
                                width:Display.w1(28),
                                flexDirection: 'row',
                                alignItems: 'center',
                            }} onPress={
                                ()=>{
                                    this.check(false)
                                }
                            }>
                                <Image
                                    style={[styles.iconLeft]}
                                    source={require("../img/icon_checkbox_16px.png")}
                                ></Image>
                            </TouchableOpacity>
                            :
                            <TouchableOpacity style={{
                                height:Display.w1(28),
                                width:Display.w1(28),
                                flexDirection: 'row',
                                alignItems: 'center',
                            }} onPress={
                                ()=>{
                                    this.check(true)
                                }
                            }>
                                <Image
                                    style={[styles.iconLeft]}
                                    source={require("../img/checkbox_16px.png")}
                                ></Image>
                            </TouchableOpacity>

                    }
                    <TextView style={[styles.fontNomal]}>使用会员卡预充值抵扣</TextView>
                    <View style={{flex:1}}></View>
                    <TouchableOpacity onPress={this.openCharge}>
                        {
                            balanceTotal == 0 ?
                                <View style={[styles.chargeText]}>
                                    <TextView style={[styles.fontPrice]}>充值</TextView>
                                </View>
                                :
                                <View style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                }}>
                                    <Image
                                        style={[styles.iconRight]}
                                        source={require("../img/icon_prepaid.png")}
                                    ></Image>
                                    <TextView style={[styles.fontPrice]}>{countPriceStr}</TextView>
                                </View>
                        }
                    </TouchableOpacity>
                </View>
            );
        }else {
            return (
                <View style={{backgroundColor:'#f4f4f4'}}>
                    <View style={{height: Display.w1(8)}}/>
                    <View style={[styles.lineView, {height: this.props.height, backgroundColor:'#fff'}]}>
                        {
                            bUseCoupon && countPrice ?
                                <TouchableOpacity style={{
                                    height:Display.w1(28),
                                    width:Display.w1(28),
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                }} onPress={
                                    ()=>{
                                        this.check(false)
                                    }
                                }>
                                    <Image
                                        style={[styles.iconLeft]}
                                        source={require("../img/icon_checkbox_16px.png")}
                                    ></Image>
                                </TouchableOpacity>
                                :
                                <TouchableOpacity style={{
                                    height:Display.w1(28),
                                    width:Display.w1(28),
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                }} onPress={
                                    ()=>{
                                        this.check(true)
                                    }
                                }>
                                    <Image
                                        style={[styles.iconLeft]}
                                        source={require("../img/checkbox_16px.png")}
                                    ></Image>
                                </TouchableOpacity>

                        }
                        <TextView style={[styles.fontNomal]}>使用会员卡预充值抵扣</TextView>
                        <View style={{flex:1}}></View>
                        <TouchableOpacity onPress={this.openCharge}>
                            {
                                balanceTotal == 0 ?
                                    <View style={[styles.chargeText]}>
                                        <TextView style={[styles.fontPrice]}>充值</TextView>
                                    </View>
                                    :
                                    <View style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                    }}>
                                        <Image
                                            style={[styles.iconRight]}
                                            source={require("../img/icon_prepaid.png")}
                                        ></Image>
                                        <TextView style={[styles.fontPrice]}>{countPriceStr}</TextView>
                                    </View>
                            }
                        </TouchableOpacity>

                    </View>
                </View>
            );
        }
    }
}

const styles = StyleSheet.create({

    iconLeft:{
        width:Display.w1(16),
        height:Display.w1(16),
    },
    iconRight:{
        width:Display.w1(16),
        height:Display.w1(16),
        marginRight:Display.w1(4),

    },
    fontNomal:{
        fontSize:14,
        color:global_mainColor.textBlack,
    },
    fontPrice:{
        fontSize:14,
        color:global_mainColor.mainColor,
    },
    lineView:{
        width:'100%',
        flexDirection: 'row',
        alignItems: 'center',
        paddingRight:Display.w1(16),
        paddingLeft:Display.w1(16),
        backgroundColor:'#ffffff',
        marginTop:Display.w1(8),
    },
    chargeText:{
        width: Display.w1(56),
        height: Display.w1(24),
        borderRadius: 12,
        borderWidth:1,
        borderColor:global_mainColor.mainColor,
        alignItems: 'center',
        justifyContent: 'center',

    }

})

const mapStateToProps = (state) => {
    const { CouponCountReducer, UseBalanceReducer } = state
    return {
        couponCountReducer:CouponCountReducer,
        useBalanceReducer:UseBalanceReducer,
    }

}
export default connect(mapStateToProps)(MermberCouponsSelect);
