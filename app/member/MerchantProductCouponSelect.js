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

import memberApi from "./services/memberApi";
import CouponListItem from "./CouponListItem";

const screenW = Dimensions.get('window').width

//预充值优惠券选择
class MerchantProductCouponSelect extends NavView {

    constructor(props) {
        super(props);

        this.eventCode = null;      //必传
        if (this.props.navigation.state.params && this.props.navigation.state.params.eventCode) {
            this.eventCode = this.props.navigation.state.params.eventCode;
        }

        this.storeCode = null;      //必传
        if (this.props.navigation.state.params && this.props.navigation.state.params.storeCode) {
            this.storeCode = this.props.navigation.state.params.storeCode;
        }

        this.number = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.number) {
            this.number = this.props.navigation.state.params.number;
        }

        this.onshelfCode = null;        //必传
        if (this.props.navigation.state.params && this.props.navigation.state.params.onshelfCode) {
            this.onshelfCode = this.props.navigation.state.params.onshelfCode;
        }

        this.productCode = null;        //必传
        if (this.props.navigation.state.params && this.props.navigation.state.params.productCode) {
            this.productCode = this.props.navigation.state.params.productCode;
        }

        this.properties = null;        //sku特征码
        if (this.props.navigation.state.params && this.props.navigation.state.params.properties) {
            this.properties = this.props.navigation.state.params.properties;
        }

        this.couponIds = [];        //分享优惠券
        if (this.props.navigation.state.params && this.props.navigation.state.params.couponIds) {
            this.couponIds = this.props.navigation.state.params.couponIds;
        }

        this.provinceCode = null;            //选择地址的省份code
        if (this.props.navigation.state.params && this.props.navigation.state.params.provinceCode) {
            this.provinceCode = this.props.navigation.state.params.provinceCode;
        }

        this.defSelectCouponCodeList = null;      //1、不传任何参数则使用后台系统推荐选择  2、传[]空列表表示取消所有优惠券 3、示例传[code1,code2…]使用用户自主选择的优惠价计算优惠价格
        if (this.props.navigation.state.params && this.props.navigation.state.params.defSelectCouponCodeList) {
            this.defSelectCouponCodeList = this.props.navigation.state.params.defSelectCouponCodeList;
        }


        this.couponSelectOnPress = null;            //选择回调，参数：已选优惠券列表
        if (this.props.navigation.state.params && this.props.navigation.state.params.couponSelectOnPress) {
            this.couponSelectOnPress = this.props.navigation.state.params.couponSelectOnPress;
        }

        this.priceYuan = 0;                  //二期做可叠加操作的时候必传, sku总价，用于判断是否能选择优惠券
        if (this.props.navigation.state.params && this.props.navigation.state.params.priceYuan) {
            this.priceYuan = this.props.navigation.state.params.priceYuan;
        }

        this.state = {
            list:[],
            isRefreshing: false,
            status: 'content',
            selectCouponList:[],      //1、不传任何参数则使用后台系统推荐选择  2、传[]空列表表示取消所有优惠券 3、示例传[code1,code2…]使用用户自主选择的优惠价计算优惠价格
            couponSelectData:null,
        }

        this.isSetDefCoupon = false;
    }

    componentDidMount() {
        this.load();
        this.loadCouponPrice();
    }

    load = () => {
        if (this.state.isRefreshing){
            return;
        }
        this.setState({isRefreshing:true}, this.loadApi);
    };

    loadApi = () => {
        if (api.d.user) {
            var params = {};
            params.storeCode = this.storeCode;
            params.eventCode = this.eventCode;
            if (this.number) {
                params.number = this.number;
            }
            params.properties = this.properties;
            params.onshelfCode = this.onshelfCode;
            params.productCode = this.productCode;
            params.userCode = api.d.user.code;
            params.provinceCode = this.provinceCode;
            if (!this.isSetDefCoupon) {
                if (this.defSelectCouponCodeList) {
                    params.couponCodes = util.jsonStringify(this.defSelectCouponCodeList);
                }
            }else {
                let couponCodes = [];
                for (let i = 0; i < this.state.selectCouponList.length; i++) {
                    couponCodes.push(this.state.selectCouponList[i].code)
                }
                params.couponCodes = util.jsonStringify(couponCodes);
            }
            if (this.couponIds && this.couponIds.length) {
                params.couponIds = util.jsonStringify(this.couponIds);
            }
            memberApi.checkSkuReturnCouponList(params, this.loadSuccess, this.loadError);
        }
    }

    loadSuccess = (status, resultCode, message, data) => {
        if (data) {
            var list = data;
            let defSelect = [];
            if (this.defSelectCouponCodeList && !this.isSetDefCoupon) {
                //第一次设置默认的优惠券
                this.isSetDefCoupon = true;
                for (let i = 0; i < this.defSelectCouponCodeList.length; i++) {
                    for (let j = 0; j < list.length; j++) {
                        if (list[j].code == this.defSelectCouponCodeList[i]) {
                            defSelect.push(list[j]);
                            break;
                        }
                    }
                }
            }else {
                //检查选择的券，list列表是否有包含
                for (let i = 0; i < this.state.selectCouponList.length; i++) {
                    for (let j = 0; j < list.length; j++) {
                        if (list[j].code == this.state.selectCouponList[i].code) {
                            defSelect.push(list[j]);
                            break;
                        }
                    }
                }
                //一期系统推荐多张券，不能叠加使用
                // for (let i = 0; i < list.length; i++) {
                //     if (list[i].recommendUse == 1) {
                //         recommendList.push(list[i]);
                //     }
                // }
            }
            this.setState({list: list, selectCouponList:defSelect}, this.loadCouponPrice);
        }
        this.setState({status:'content', isRefreshing:false});
    };

    loadError = (status, resultCode, message, data) => {
        Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        this.setState({status:'content', isRefreshing:false});
    };

    loadCouponPrice = () => {
        if (api.d.user) {
            var params = {};
            params.storeCode = this.storeCode;
            params.eventCode = this.eventCode;
            if (this.number) {
                params.number = this.number;
            }
            params.properties = this.properties;
            params.onshelfCode = this.onshelfCode;
            params.productCode = this.productCode;
            params.userCode = api.d.user.code;
            let couponCodes = [];
            for (let i = 0; i < this.state.selectCouponList.length; i++) {
                couponCodes.push(this.state.selectCouponList[i].code)
            }
            params.couponCodes = util.jsonStringify(couponCodes);
            if (this.couponIds && this.couponIds.length) {
                params.couponIds = util.jsonStringify(this.couponIds);
            }
            memberApi.checkSkuReturnCouponPrice(params, this.loadCouponPriceSuccess, this.loadCouponPriceError);
        }
    }

    loadCouponPriceSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({couponSelectData: data});
        }
    };

    loadCouponPriceError = (status, resultCode, message, data) => {
        Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    };

    //上拉刷新
    _onRefresh(){
        if(this.state.isRefreshing){
            return;
        }
        this.load();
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
            this.couponSelectOnPress(couponList);
        }
        this.exitView();
    }

    checkItemCanSelect = (data) => {
        //判断当前选择金额满不满足优惠券条件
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
                Toast.show('当前选择商品金额不满足优惠券使用条件', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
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
        return (
            <View style={{flex:1, backgroundColor:'#f6f6f6'}}>
                <TitleBar dividerHeight={0} leftView={this.getBackView()} titleView={"我的券"} />
                {/*<View style={[styles.centerView, {width:'100%', height:Display.w1(24), backgroundColor:'#2F95FB20'}]}>*/}
                    {/*<TextView style={{fontSize:11, color:global_mainColor.mainColor}}>优惠顺序为优先满减券后再折扣券最后现金券</TextView>*/}
                {/*</View>*/}
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListEmptyComponent ={
                        !this.state.isRefreshing ?
                            <NomalEmpty noticeString={"你还没有获得任何券"}/>
                            :null
                    }
                    removeClippedSubviews={Platform.OS === 'android'}
                    scrollIndicatorInsets={{ right: 1 }}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                />
                <View style={[styles.editLine, {height:Display.w1(48), paddingLeft:Display.w1(16), paddingRight:Display.w1(12)}]}>
                    <TextView style={{fontSize:12, color:'#999999'}}>可减</TextView>
                    <TextView style={{fontSize:12, color:global_mainColor.mainColor, marginLeft:Display.w1(4)}}>¥</TextView>
                    <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>{this.state.couponSelectData ? this.state.couponSelectData.couponPriceYuan : 0}</TextView>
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

export default MerchantProductCouponSelect;