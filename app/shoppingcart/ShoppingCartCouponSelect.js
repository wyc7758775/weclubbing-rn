import React from 'react'
import {
    View,
    Dimensions,
    Image,
    TouchableOpacity,
    FlatList,
    Platform,
    RefreshControl,
} from "react-native"

import Toast from "react-native-root-toast";

import NavView from "../core/NavView"
import api from "../core/api"
import Display from "../core/Display"
import styles from "../core/styles"
import util from "../core/util"

import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import FooterView from "../component/FooterView";

import NomalEmpty from "../empty/NomalEmpty";

import memberApi from "../member/services/memberApi";
import CouponListItem from "../member/CouponListItem";

const screenW = Dimensions.get('window').width

//购物车优惠券选择
class ShoppingCartCouponSelect extends NavView {

    constructor(props) {
        super(props);

        this.couponSelectOnPress = null;            //选择回调，参数：已选优惠卷列表
        if (this.props.navigation.state.params && this.props.navigation.state.params.couponSelectOnPress) {
            this.couponSelectOnPress = this.props.navigation.state.params.couponSelectOnPress;
        }

        this.storeCode = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.storeCode) {
            this.storeCode = this.props.navigation.state.params.storeCode;
        }

        //收货地址省份code
        this.provinceCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.provinceCode) {
            this.provinceCode = this.props.navigation.state.params.provinceCode;
        }

        //请求优惠券折扣接口参数
        this.couponCalculationMap = {};
        if (this.props.navigation.state.params && this.props.navigation.state.params.couponCalculationMap) {
            this.couponCalculationMap = util.jsonParse(util.jsonStringify(this.props.navigation.state.params.couponCalculationMap));
        }
        //无法配送的购物车id
        this.noLogisticsIdMap = {};
        if (this.props.navigation.state.params && this.props.navigation.state.params.noLogisticsIdMap) {
            this.noLogisticsIdMap = util.jsonParse(util.jsonStringify(this.props.navigation.state.params.noLogisticsIdMap));
        }

        let selectCouponList = [];
        let couponList = [];
        //优惠券折扣接口返回数据
        let storeCouponSelectMap = {};
        if (this.props.navigation.state.params && this.props.navigation.state.params.storeCouponSelectMap) {
            storeCouponSelectMap = util.jsonParse(util.jsonStringify(this.props.navigation.state.params.storeCouponSelectMap));
            if (this.storeCode && storeCouponSelectMap && storeCouponSelectMap[this.storeCode]) {
                if (storeCouponSelectMap[this.storeCode].couponList) {
                    couponList = storeCouponSelectMap[this.storeCode].couponList;
                }
                let selectCouponCodes = [];
                if (storeCouponSelectMap[this.storeCode].currentUseVipCouponCodes) {
                    selectCouponCodes = storeCouponSelectMap[this.storeCode].currentUseVipCouponCodes;
                }
                for (let i = 0; i < selectCouponCodes.length; i++) {
                    for (let j = 0; j < couponList.length; j++) {
                        if (selectCouponCodes[i] == couponList[j].code) {
                            selectCouponList.push(couponList[j]);
                            break;
                        }
                    }
                }
            }
        }



        this.state = {
            couponList:couponList,
            status: 'content',
            selectCouponList:selectCouponList,      //1、不传任何参数则使用后台系统推荐选择  2、传[]空列表表示取消所有优惠券 3、示例传[code1,code2…]使用用户自主选择的优惠价计算优惠价格
            storeCouponSelectMap:storeCouponSelectMap,
        }

        this.isSetDefCoupon = false;
    }

    componentDidMount() {
    }

    loadCouponPrice = () => {
        if (api.d.user) {
            let couponCalculationData = [];
            if (this.storeCode && this.couponCalculationMap[this.storeCode]) {
                let item = {};
                item.storeCode = this.storeCode;
                // item.carts = this.couponCalculationMap[this.storeCode].carts;
                let carts = this.couponCalculationMap[this.storeCode].carts;
                let newCarts = [];
                //移除无法配送的购物车
                for (let i = 0; i < carts.length; i++) {
                    let cartId = carts[i].cartId;
                    if (!this.noLogisticsIdMap[cartId]) {
                        newCarts.push(carts[i]);
                    }
                }
                if (newCarts.length) {
                    let item = {};
                    item.storeCode = this.storeCode;
                    item.carts = newCarts;
                    let couponCodes = [];
                    for (let i = 0; i < this.state.selectCouponList.length; i++) {
                        couponCodes.push(this.state.selectCouponList[i].code);
                    }
                    item.couponCodes = couponCodes;
                    couponCalculationData.push(item)
                }
            }

            //获取会员卡优惠卷金额
            let couponParams = {};
            couponParams.userCode = api.d.user.code;
            couponParams.operate = 1;
            couponParams.param = util.jsonStringify(couponCalculationData);
            if (this.provinceCode) {
                couponParams.provinceCode = this.provinceCode;
            }
            memberApi.shoppingCartCouponCalculation(couponParams, this.getCouponCalculationSuccess, this.getCouponCalculationError);
        }
    }

    getCouponCalculationSuccess = (status, resultCode, message, data) => {
        if (data) {
            let map = {};
            for (let i = 0; i < data.length; i++) {
                map[data[i].storeCode] = data[i];
            }
            this.setState({storeCouponSelectMap:map});
        }
    }

    getCouponCalculationError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    selectCouponOnPress = (data) => {
        //一期先做单选
        let bIsSelect = false;
        for (let i = 0; i < this.state.selectCouponList.length; i++) {
            if (this.state.selectCouponList[i].id == data.id) {
                bIsSelect = true;
                break;
            }
        }
        if (bIsSelect) {
            this.setState({selectCouponList:[]}, this.loadCouponPrice);
        }else {
            this.setState({selectCouponList:[data]}, this.loadCouponPrice);
        }


        //二期的多选操作
        // let bIsSelect = false;
        // for (let i = 0; i < this.state.selectCouponList.length; i++) {
        //     if (this.state.selectCouponList[i].id == data.id) {
        //         this.state.selectCouponList.splice(i, 1);
        //         bIsSelect = true;
        //         break;
        //     }
        // }
        //
        // if (!bIsSelect) {
        //     //目前这个判断有问题，主要是优惠前的总价计算问题，后期后台判断是否能选比较好
        //     if (this.checkItemCanSelect(data)) {
        //         this.state.selectCouponList.push(data);
        //         this.setState({selectCouponList:this.state.selectCouponList}, this.loadCouponPrice);
        //     }
        // }else {
        //     this.setState({selectCouponList:this.state.selectCouponList}, this.loadCouponPrice);
        // }
    }

    btnInsure = () => {
        if (this.couponSelectOnPress) {
            let couponList = [];
            for (let i = 0; i < this.state.selectCouponList.length; i++) {
                couponList.push(this.state.selectCouponList[i].code)
            }
            this.couponSelectOnPress(couponList, this.storeCode);
        }
        this.exitView();
    }

    checkItemCanSelect = (data) => {
        //判断当前选择金额满不满足优惠卷条件
        //三种券同时选择的时候先算 满减，再算折扣，再算现金
        //判断选择了该券后要不要取消其它券的勾选
        //1、同类型券只能选一张
        //2、判断该券是否可叠加其它类型使用
        //3、判断已选的券扣除的金额是否大于等于0
        if (data) {
            if (!this.priceYuan) {
                return true;
            }

            if (data.isOverlay === 'no') {
                Toast.show('该券不可与其他类型卷叠加使用', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return false;
            }

            let priceYuan = this.priceYuan;

            let discountCoupon = null;
            let cashCoupon = null;
            let fullReductionCoupon = null;
            for (let i = 0; i < this.state.selectCouponList.length; i++) {
                if (this.state.selectCouponList[i].typeCode !== data.typeCode) {
                    if (this.priceYuan) {
                        if (this.state.selectCouponList[i].typeCode == 'discount_coupon') {
                            discountCoupon = this.state.selectCouponList[i];
                        }else if (this.state.selectCouponList[i].typeCode == 'full_reduction_coupon') {
                            fullReductionCoupon = this.state.selectCouponList[i];
                        }else if (this.state.selectCouponList[i].typeCode == 'cash_coupon') {
                            cashCoupon = this.state.selectCouponList[i];
                        }
                    }
                }else {
                    Toast.show('同类券不可叠加使用', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    return false;
                }
            }

            if (data.typeCode == 'discount_coupon') {
                discountCoupon = data;
            }else if (data.typeCode == 'full_reduction_coupon') {
                fullReductionCoupon = data;
            }else if (data.typeCode == 'cash_coupon') {
                cashCoupon = data;
            }

            if (fullReductionCoupon) {
                //满减
                if (priceYuan >= fullReductionCoupon.meetPriceYuan) {
                    priceYuan -= fullReductionCoupon.meetPriceYuan;
                }
            }else if (discountCoupon) {
                //折扣
                if (priceYuan > 0) {
                    priceYuan = Math.floor(priceYuan * (discountCoupon.discountYuan / 10) * 100) / 100;
                }
            }else if (cashCoupon) {
                //现金券
                if (priceYuan >= cashCoupon.cashAmountYuan) {
                    priceYuan -= cashCoupon.cashAmountYuan;
                }
            }

            if (priceYuan) {
                return true;
            }else {
                Toast.show('当前选择商品金额不满足优惠卷使用条件', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return false;
            }
        }
        return false;
    }

    flatListItem=(data)=>{
        if (data) {
            var itemData = data.item;
            let bIsSelect = false;
            if (this.state.selectCouponList && itemData) {
                for (let i = 0; i < this.state.selectCouponList.length; i++) {
                    if (this.state.selectCouponList[i].id == itemData.id) {
                        bIsSelect = true;
                        break;
                    }
                }
            }
            return (
                <CouponListItem data={itemData} bSelectType={true} onPressSelect={this.selectCouponOnPress} bIsSelect={bIsSelect}/>
            );
        }
        return null;
    }

    _keyExtractor = (item, index) => {
        return "member" + item.id;
    }

    renderContentView = () => {
        //优惠券相关
        let couponPrice = 0;
        let storeCouponData = null;
        let storeCode = this.storeCode;
        let couponList = [];
        if (storeCode && this.state.storeCouponSelectMap && this.state.storeCouponSelectMap[storeCode]) {
            if (this.state.storeCouponSelectMap[storeCode].couponList) {
                couponList = this.state.storeCouponSelectMap[storeCode].couponList
            }
            storeCouponData = this.state.storeCouponSelectMap[storeCode];
            couponPrice = storeCouponData.couponPrice;
        }

        return (
            <View style={{flex:1, backgroundColor:'#f6f6f6'}}>
                <TitleBar dividerHeight={0} leftView={this.getBackView()} titleView={"我的券"} />
                {/*<View style={[styles.centerView, {width:'100%', height:Display.w1(24), backgroundColor:'#2F95FB20'}]}>*/}
                    {/*<TextView style={{fontSize:11, color:global_mainColor.mainColor}}>优惠顺序为优先满减券后再折扣券最后现金券</TextView>*/}
                {/*</View>*/}
                <FlatList
                    renderItem={this.flatListItem}
                    data={couponList}
                    keyExtractor={this._keyExtractor}
                    ListEmptyComponent ={<NomalEmpty noticeString={"你还没有获得任何券"}/>}
                    removeClippedSubviews={Platform.OS === 'android'}
                    scrollIndicatorInsets={{ right: 1 }}
                />
                <View style={[styles.editLine, {height:Display.w1(48), paddingLeft:Display.w1(16), paddingRight:Display.w1(12)}]}>
                    <TextView style={{fontSize:12, color:'#999999'}}>可减</TextView>
                    <TextView style={{fontSize:12, color:global_mainColor.mainColor, marginLeft:Display.w1(4)}}>¥</TextView>
                    <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>{util.fen2yuan(couponPrice, true)}</TextView>
                    <View style={styles.flex}/>
                    <TextView style={{fontSize:11, color:'#A0A0A0', marginRight:Display.w1(8)}}>已选{this.state.selectCouponList ? this.state.selectCouponList.length : '0'}张券</TextView>
                    <TouchableOpacity style={[styles.centerView, {
                        width: Display.w1(100),
                        height: Display.w1(36),
                        borderRadius: Display.w1(36),
                        backgroundColor: global_mainColor.mainColor,
                    }]} onPress={this.btnInsure} activeOpacity={0.9}>
                        <TextView style={{fontSize:16, color:'#fff'}}>确定</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }
}

export default ShoppingCartCouponSelect;