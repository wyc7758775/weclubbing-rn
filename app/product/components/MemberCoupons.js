/**
 *
 */
import React, {PureComponent} from 'react';

import Toast from "react-native-root-toast";

import {StyleSheet, View, Image, DeviceEventEmitter,TouchableOpacity} from "react-native";
import Display from "../../core/Display";
import {connect} from "react-redux";
import TextView from "../../component/TextView";
import memberApi from "../../member/services/memberApi";
import api from "../../core/api";
import {couponCount, useBalance} from "../redux/action/DetailDataAction";

/**
 * 商品详情的会员优惠券
 */
class MemberCoupons extends PureComponent<{}> {
    constructor(props) {
        super(props);
        this.state={
            data:'',
            coupons:[],
        }
    }
    componentDidMount(){
        this.props.onRef(this)
        // this.loadCoupon();
        //登录后重新刷新
        this.loginListener = DeviceEventEmitter.addListener("onLoginSuccess", this.loadCoupon);
        this.chanrgeListener = DeviceEventEmitter.addListener('memberPayRechargeSuccess',this.loadCoupon)
    }
    componentWillUnmount(): void {
        this.loginListener && this.loginListener.remove();
        this.chanrgeListener && this.chanrgeListener.remove();
    }

    couponSuccess = (status, resultCode, message, couponData) =>{
        let { data, dispatch, useBalanceReducer } = this.props;
        this.setState({data:couponData});

        //刷新数据
        if(couponData && data && this.props.properties){
            let params = {};
            params.code = data.onshelfCode + this.props.properties;
            params.data = couponData;
            dispatch(couponCount(params));
        }
    }
    loadCoupon = (paramsData) =>{
        let { data, couPonArray } = this.props;
        let couponIds = [];
        if (!(data.isVipStore == '1' && data.currentUserIsEventStoreVip == '1')) {
            return;
        }

        //不参与优惠活动
        if (data.allowCoupon == 0) {
            return;
        }
        if(data && api.d.user){
            if (paramsData && paramsData.discountsData) {
                let discounts = paramsData.discountsData;
                if (discounts && discounts.length > 0) {
                    for (var i = 0; i < discounts.length; i++) {
                        var item = discounts[i]
                        couponIds.push(item.id);
                    }
                }
            }else if (couPonArray) {
                let discounts = couPonArray[data.onshelfCode];
                if (discounts && discounts.length > 0) {
                    for (var i = 0; i < discounts.length; i++) {
                        var item = discounts[i]
                        couponIds.push(item.id);
                    }
                }
            }
            let params = {};
            params.eventCode = data.code;
            params.onshelfCode = data.onshelfCode;
            params.productCode = data.productCode;
            params.storeCode = data.storeCode;
            params.userCode = api.d.user.code;
            params.number = paramsData && paramsData.number ? paramsData.number: this.props.number;
            params.properties = paramsData && paramsData.properties ? paramsData.properties: this.props.properties;
            params.couponCodes = paramsData && paramsData.couponCodes ? JSON.stringify(paramsData.couponCodes) : null;
            params.provinceCode = paramsData && paramsData.provinceCode ? paramsData.provinceCode : this.props.provinceCode;
            params.couponIds = JSON.stringify(couponIds);
            memberApi.checkSkuReturnCouponPrice(params,this.couponSuccess,this.couponError)
        }
    }
    couponError = (status, resultCode, message, data) =>{
        console.warn(message)
    }
    static defaultProps = {
        data:null,
        properties:'',
        number:1,
        priceYuan:0,
        height:Display.w1(30),
        provinceCode:null,
    };

    props : {
        data:any,
        properties:any,
        number:any,
        priceYuan:any,              //优惠之前的总价，sku总价+分享优惠折扣（不包含物流费）
        height:any,
        provinceCode:any,
    };
    couponCallback = (coupons) =>{
        let params = {couponCodes:coupons};
        this.loadCoupon(params)
    }

    openSelectCoupon = () =>{
        let { data, couPonArray, provinceCode } = this.props;
        let couponIds = [];
        if(data && api.d.user) {
            let allowCoupon = data.allowCoupon;
            if (allowCoupon == '1') {
                if (couPonArray) {
                    let discounts = couPonArray[data.onshelfCode];
                    if (discounts && discounts.length > 0) {
                        for (var i = 0; i < discounts.length; i++) {
                            var item = discounts[i]
                            couponIds.push(item.id);
                        }
                    }
                }
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: 'MerchantProductCouponSelect',
                    options: {
                        eventCode: data.code,
                        onshelfCode: data.onshelfCode,
                        productCode: data.productCode,
                        storeCode: data.storeCode,
                        number: this.props.number,
                        properties: this.props.properties,
                        couponIds: couponIds,
                        provinceCode: provinceCode,
                        priceYuan: this.props.priceYuan,
                        defSelectCouponCodeList: this.state.data ? this.state.data.couponCodes : [],
                        couponSelectOnPress: this.couponCallback,
                    }
                });
            }else {
                Toast.show('该商品不参与优惠活动', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            }
        }
    }

    render() {
        let { data } = this.props;
        if (!data) {
            return null;
        }

        if (!(data.isVipStore == '1' && data.currentUserIsEventStoreVip == '1')) {
            return null;
        }

        let allowCoupon = data.allowCoupon;
        let price = '';
        let allCouponCount = 0;
        if(this.state.data && this.state.data.couponPriceYuan){
            price = '-¥'+this.state.data.couponPriceYuan;
        }
        if(this.state.data && this.state.data.allCouponCount){
            allCouponCount = this.state.data.allCouponCount;
        }
        let couponView = null;
        if (allowCoupon !== '1') {
            couponView = <TextView style={[styles.fontPrice]}>{'该商品不参与优惠活动'}</TextView>
        }else {
            if (allCouponCount == 0) {
                couponView = <TextView style={[styles.fontPrice]}>{'暂无符合条件的优惠券'}</TextView>
            }else {
                if (this.state.data.couponPriceYuan > 0) {
                    couponView = <TextView style={[styles.fontPrice]}>{price}</TextView>
                }else {
                    couponView = <Image style={[styles.iconAllow]} source={require("../img/allow_coupon.png")}></Image>
                }
            }
        }

        return (
            <TouchableOpacity onPress={this.openSelectCoupon} style={[styles.lineView,{height:this.props.height}]}>
                {/*<Image*/}
                    {/*style={[styles.iconLeft]}*/}
                    {/*source={require("../img/marketing.png")}*/}
                {/*></Image>*/}
                <TextView style={[styles.fontNomal]}>使用券</TextView>
                <View style={{flex:1}}></View>
                <View>
                    {couponView}
                </View>
                <Image
                    style={[styles.iconRight]}
                    source={require("../img/icon_forward.png")}
                ></Image>
            </TouchableOpacity>

        );
    }
}

const styles = StyleSheet.create({

    iconAllow:{
        width:Display.w1(88),
        height:Display.w1(18),
        resizeMode:'contain'
    },
    iconLeft:{
        width:Display.w1(18),
        height:Display.w1(18),
    },
    iconRight:{
        width:Display.w1(12),
        height:Display.w1(12),
        tintColor:'#808080'
    },
    fontNomal:{
        fontSize:14,
        color:global_mainColor.textBlack,
    },
    fontPrice:{
        fontSize:14,
        color:'#FF3B30',
    },
    lineView:{
        width:'100%',
        flexDirection: 'row',
        alignItems: 'center',
    },

})

const mapStateToProps = (state) => {
    const { ChangeSkuMapReducer, StaffReducer, UseBalanceReducer, CouPonListReducer } = state
    return {
        isStaffArray:StaffReducer,
        couPonArray:CouPonListReducer,
        changeSkuMapReducer:ChangeSkuMapReducer,
        useBalanceReducer:UseBalanceReducer,
    }

}
export default connect(mapStateToProps)(MemberCoupons);
