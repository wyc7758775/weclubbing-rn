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

import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import FooterView from "../component/FooterView";

import NomalEmpty from "../empty/NomalEmpty";

import memberApi from "./services/memberApi";
import CouponListItem from "./CouponListItem";

const screenW = Dimensions.get('window').width

//预充值优惠券选择
class BalanceRechargeCouponSelect extends NavView {

    constructor(props) {
        super(props);

        this.storeCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.storeCode) {
            this.storeCode = this.props.navigation.state.params.storeCode;
        }

        this.priceYuan = null;      //单位元
        if (this.props.navigation.state.params && this.props.navigation.state.params.priceYuan) {
            this.priceYuan = this.props.navigation.state.params.priceYuan;
        }

        this.defSelectCouponCode = null;      //默认选择的优惠券code
        if (this.props.navigation.state.params && this.props.navigation.state.params.defSelectCouponCode) {
            this.defSelectCouponCode = this.props.navigation.state.params.defSelectCouponCode;
        }

        this.couponSelectOnPress = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.couponSelectOnPress) {
            this.couponSelectOnPress = this.props.navigation.state.params.couponSelectOnPress;
        }

        this.isSetDefCoupon = false;

        this.state = {
            list:[],
            isRefreshing: false,
            status: 'content',
            selectCoupon:null,
        }
    }

    componentDidMount() {
        this.load();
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
            if (this.storeCode) {
                params.storeCode = this.storeCode;
            }
            if (this.priceYuan) {
                params.price = this.priceYuan;
            }
            params.userCode = api.d.user.code;
            memberApi.checkPreChangeReturnCouponList(params, this.loadSuccess, this.loadError);
        }
    }

    loadSuccess = (status, resultCode, message, data) => {
        if (data) {
            var list = data;
            if (!this.isSetDefCoupon) {
                let defSelectItem = null;
                let recommendItem = null;
                for (let i = 0; i < list.length; i++) {
                    if (this.defSelectCouponCode && list[i].code == this.defSelectCouponCode) {
                        defSelectItem = list[i];
                        this.isSetDefCoupon = true;
                    }
                    if (list[i].recommendUse == 1 && !recommendItem) {
                        recommendItem = list[i];
                    }
                }
                //未找到默认的，则用系统推荐的
                if (!defSelectItem && recommendItem) {
                    defSelectItem = recommendItem;
                }
                this.setState({selectCoupon:defSelectItem});
            }
            this.setState({list: list});
        }
        this.setState({status:'content', isRefreshing:false});
    };

    loadError = (status, resultCode, message, data) => {
        Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        this.setState({status:'content', isRefreshing:false});
    };

    //上拉刷新
    _onRefresh(){
        if(this.state.isRefreshing){
            return;
        }
        this.load();
    }

    selectCouponOnPress = (data) => {
        let bIsSelect = false;
        if (this.state.selectCoupon && this.state.selectCoupon.id == data.id) {
            bIsSelect = true;
        }
        if (!bIsSelect) {
            if (this.checkItemCanSelect(data)) {
                this.setState({selectCoupon:data});
            }
        }else {
            this.setState({selectCoupon:null});
        }
    }

    btnInsure = () => {
        if (this.couponSelectOnPress) {
            this.couponSelectOnPress(this.state.selectCoupon);
        }
        this.exitView();
    }

    checkItemCanSelect = (data) => {
        //判断当前选择金额满不满足优惠劵条件
        if (data) {
            if (!this.priceYuan) {
                return true;
            }
            if (data.meetPriceYuan <= this.priceYuan) {
                return true;
            }else {
                Toast.show('当前选择充值金额不满足优惠券使用条件', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return false;
            }
        }
        return false;
    }

    flatListItem=(data)=>{
        if (data) {
            var itemData = data.item;
            let bIsSelect = false;
            if (this.state.selectCoupon && itemData && this.state.selectCoupon.id == itemData.id) {
                bIsSelect = true;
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
                    <TextView style={{fontSize:12, color:'#999999'}}>赠送</TextView>
                    <TextView style={{fontSize:12, color:global_mainColor.mainColor, marginLeft:Display.w1(4)}}>¥</TextView>
                    <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>{this.state.selectCoupon ? this.state.selectCoupon.rebatePriceYuan : 0}</TextView>
                    <View style={styles.flex}/>
                    <TextView style={{fontSize:11, color:'#A0A0A0', marginRight:Display.w1(8)}}>已选{this.state.selectCoupon ? '1' : '0'}张券</TextView>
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

export default BalanceRechargeCouponSelect;