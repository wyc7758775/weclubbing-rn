import React from 'react'
import PropTypes from 'prop-types';

import {
    View,
    Dimensions,
    Image,
    Easing,
    TouchableOpacity,
} from "react-native"

import * as Animatable from 'react-native-animatable';

import NavView from "../core/NavView"
import styles from "../core/styles"
import api from "../core/api"
import Display from "../core/Display"
import TextView from "../component/TextView";
import MemberCardDetail from "./MemberCardDetail";
import ArrowDown from "../component/ArrowDown";
import ArrowUp from "../component/ArrowUp";
import util from "../core/util";

const screenW = Dimensions.get('window').width

class CouponListItem extends NavView {

    constructor(props) {
        super(props)

        this.state = {
            bShowRule:false,
        }
    }

    static defaultProps = {
        data:null,
        marginLeft:Display.w1(16),
        marginTop:Display.w1(12),
        bSelectType:false,
        bIsSelect:false,
        onPressSelect:null,
    }

    props : {
        data:any,
        marginLeft:PropTypes.number,
        marginTop:PropTypes.number,
        bSelectType:PropTypes.bool,
        bIsSelect:PropTypes.bool,
        onPressSelect:PropTypes.func,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    btnRule = () => {
        this.setState({bShowRule:!this.state.bShowRule});
    }

    btnUseCoupon = () => {
        if (this.props.data) {
            if (this.props.data.typeCode == 'pre_charge_coupon') {
                this.openView('MemberBalanceRecharge', {merchantCode: this.props.data.storeCode});
            }else {
                //this.openView('GuideRealEstate', {code: this.props.data.storeCode});
                util.touchRouterWechat(this.props.data.storeCode,'home',  {code: this.props.data.storeCode});

            }
        }
    }

    makeZoomInTranslation = (translationType, pivotPoint)=> {
        const modifier = Math.min(1, Math.max(-1, pivotPoint));
        return {
            easing: Easing.bezier(0.175, 0.885, 0.32, 1),
            0: {
                opacity: 0,
                scaleY:0,
                [translationType]: modifier*1000,
            },
            0.4: {
                opacity: 0,
                scaleY:0.8,
                [translationType]: pivotPoint,
            },
            1: {
                opacity: 1,
                scaleY:1,
                [translationType]: 0,
            },
        };
    }

    getCouponTypeView = (statusValid) => {
        if (!this.props.data) {
            return null;
        }
        let data = this.props.data;
        if (data.typeCode == 'discount_coupon') {
            return (
                <View style={[styles.editLine]}>
                    <TextView style={{fontSize:28, color:statusValid ? global_mainColor.mainColor : '#fff', fontWeight:'500'}}>{data.discountYuan}</TextView>
                    <TextView style={{fontSize:11, color:statusValid ? global_mainColor.mainColor : '#fff'}}>{'折'}</TextView>
                </View>
            );
        }
        let count = '';
        if (data.typeCode == 'full_reduction_coupon' || data.typeCode == 'pre_charge_coupon') {
            count = data.rebatePriceYuan;
        }else if (data.typeCode == 'cash_coupon') {
            count = data.cashAmountYuan;
        }
        return (
            <View style={[styles.editLine]}>
                <TextView style={{fontSize:11, color:statusValid ? global_mainColor.mainColor : '#fff'}}>{'¥'}</TextView>
                <TextView style={{fontSize:28, color:statusValid ? global_mainColor.mainColor : '#fff', fontWeight:'500'}}>{count}</TextView>
            </View>
        );
    }

    selectCouponOnPress = () => {
        if (this.props.bSelectType) {
            this.props.onPressSelect && this.props.onPressSelect(this.props.data);
        }
    }

    renderBtn = (statusValid) => {
        if (!this.props.data) {
            return null;
        }
        if (this.props.bSelectType) {
            if (this.props.bIsSelect) {
                return (
                    <Image style={{height: Display.w1(20), width: Display.w1(20)}} source={require('./img/icon_checkbox.png')}/>
                );
            }else {
                return (
                    <View style={[styles.centerView, {
                        height: Display.w1(20),
                        width: Display.w1(20),
                        borderWidth: 1,
                        borderColor: '#9699A0',
                        borderRadius: Display.w1(20),
                    }]}/>
                );
            }
        }

        if (statusValid) {
            return (
                <TouchableOpacity style={[styles.centerView, {height:Display.w1(24), width:Display.w1(56), borderWidth:1, borderColor:global_mainColor.mainColor, borderRadius:Display.w1(24)}]} onPress={this.btnUseCoupon} activeOpacity={0.9}>
                    <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>去使用</TextView>
                </TouchableOpacity>
            );
        }else {
            return (
                <View style={[styles.centerView, {height:Display.w1(24), width:Display.w1(56), borderWidth:1, borderColor:'#D8D8D8', borderRadius:Display.w1(24)}]}>
                    <TextView style={{fontSize:12, color:'#D8D8D8'}}>去使用</TextView>
                </View>
            );
        }
    }

    render() {
        if (!this.props.data) {
            return null;
        }
        let data = this.props.data;
        let statusValid = true;
        let invalidImg = null;
        if (data.status == 3 || data.status == 4 || data.status == 2) {
            statusValid = false;
            if (data.status == 2) {
                invalidImg = <Image style={[styles.absolute, {right:Display.w1(46), top:Display.w1(12), width: Display.w1(104), height:Display.w1(104)}]} source={require('./img/invalid_used.png')}/>
            }else {
                invalidImg = <Image style={[styles.absolute, {right:Display.w1(46), top:Display.w1(12), width: Display.w1(104), height:Display.w1(104)}]} source={require('./img/invalid_coupon.png')}/>
            }
        }

        let ruleList = [];
        if (this.state.bShowRule && data.useRules) {
            for (let i = 0; i < data.useRules.length; i++) {
                ruleList.push(<TextView style={{
                    fontSize: 11,
                    color: '#808080',
                    marginLeft: Display.w1(16),
                    marginTop: Display.w1(8),
                    maxWidth: Display.w1(311)
                }} key={'' + i}>{i + 1 + '、' + data.useRules[i]}</TextView>)
            }
        }

        return (
            <View style={{
                marginLeft: this.props.marginLeft,
                marginTop: this.props.marginTop,
                width: Display.w1(343),
            }}>
                <TouchableOpacity style={{height: Display.w1(128), zIndex:4}} activeOpacity={1} onPress={this.selectCouponOnPress}>
                    {
                        statusValid ?
                            <Image style={[styles.absolute, {width: Display.w1(343), height:'100%'}]} source={require('./img/coupon_item_bg.png')}/>
                            :
                            <Image style={[styles.absolute, {width: Display.w1(343), height:'100%'}]} source={require('./img/coupon_item_invalid_bg.png')}/>
                    }
                    {
                        data.recommendUse == 1 ?
                            <Image style={[styles.absolute, {width: Display.w1(38), height:Display.w1(16)}]} source={require('./img/recommend.png')}/>
                            :null
                    }
                    {/*优惠券信息*/}
                    <View style={[styles.centerView, {flex:1, paddingHorizontal:Display.w1(16)}]}>
                        <View style={[styles.editLine]}>
                            <TextView style={{fontSize: 16, color: statusValid ? '#37424D' : '#fff', fontWeight: '500', maxWidth: Display.w1(220)}}>{data.couponName}</TextView>
                            <View style={styles.flex}/>
                            {this.getCouponTypeView(statusValid)}
                        </View>
                        <View style={[styles.editLine, {marginTop:Display.w1(4)}]}>
                            <TextView style={{fontSize:10, color:statusValid ? '#37424D' : '#fff'}}>{data.sTime + '~' + data.eTime}</TextView>
                            <View style={styles.flex}/>
                            <TextView style={{fontSize:10, color:statusValid ? '#A0A0A0' : '#fff'}}>{data.typeCodeName}</TextView>
                        </View>
                    </View>
                    {/*使用规则*/}
                    <View style={[styles.editLine, {height:Display.w1(36), paddingHorizontal:Display.w1(16)}]}>
                        <TouchableOpacity style={[styles.editLine, {height:'100%'}]} onPress={this.btnRule} activeOpacity={0.9}>
                            <TextView style={{fontSize:11, color:statusValid ? '#808080' : '#D8D8D8', marginRight:Display.w1(4)}}>使用规则</TextView>
                            { this.state.bShowRule ? <ArrowUp stroke={'#808080'} width={Display.w1(8)} height={Display.w1(6)}/> : <ArrowDown stroke={statusValid ? '#808080' : '#D8D8D8'} width={Display.w1(8)} height={Display.w1(6)}/> }
                        </TouchableOpacity>
                        <View style={styles.flex}/>
                        {this.renderBtn(statusValid)}
                    </View>
                    {invalidImg}
                </TouchableOpacity>
                {/*规则view*/}
                {
                    this.state.bShowRule ?
                        <Animatable.View animation={this.makeZoomInTranslation('translateY', -60)} style={{marginTop:-Display.w1(16)}}>
                            <View style={{backgroundColor:'#FCFCFC', borderRadius:12, paddingTop:Display.w1(16), paddingBottom:Display.w1(8)}}>
                                {ruleList}
                            </View>
                        </Animatable.View>
                        :null
                }
            </View>
        )
    }
}

export default CouponListItem;