import React from 'react'
import {
    View,
    Dimensions,
    Image,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    DeviceEventEmitter,
    findNodeHandle,
} from "react-native"

import { BlurView } from 'react-native-blur';
import Toast from "react-native-root-toast";

import NavView from "../core/NavView"
import Display from "../core/Display"
import styles from "../core/styles"
import api from "../core/api"
import util from "../core/util"
import press from "../core/press"
import MerchantTypeConstant from "../core/util/MerchantTypeConstant"
import MerchantTypePermission from "../core/util/MerchantTypePermission"

import TextView from "../component/TextView";
import ArrowRight from "../component/ArrowRight";
import ArrowLeft from "../component/ArrowLeft";

import memberApi from "./services/memberApi";
import CardRemarksStyle from "./CardRemarksStyle";
import ImageCache from "../component/ImageCache";

const screenW = Dimensions.get('window').width

const MemberCardImageSourceMap = {
    '0':require('./img/vipLevel/zero.png'),
    '1':require('./img/vipLevel/one.png'),
    '2':require('./img/vipLevel/two.png'),
    '3':require('./img/vipLevel/three.png'),
    '4':require('./img/vipLevel/four.png'),
    '5':require('./img/vipLevel/five.png'),
    '6':require('./img/vipLevel/six.png'),
    '7':require('./img/vipLevel/seven.png'),
    '8':require('./img/vipLevel/eight.png'),
    '9':require('./img/vipLevel/nine.png'),
};

class MemberCardDetail extends NavView {

    constructor(props) {
        super(props)

        let data = null;
        if (this.props.navigation.state.params.data) {
            data = this.props.navigation.state.params.data;
        }

        this.state = {
            data: data,
            mainImgViewRef: null,
            isRefreshing:false,
        };

        this.mainImgRef = null;
    }

    componentDidMount() {
        this.listener = DeviceEventEmitter.addListener("memberPayRechargeSuccess", ()=>{
            this.load();
            //积分和预充值数据变化更慢，延迟加载
            this.timer = setTimeout(this.load, 5000);
        })
        this.load();
    }

    componentWillUnmount() {
        this.listener && this.listener.remove();
        this.timer && clearTimeout(this.timer);
    }

    load = () => {
        if (api.d.user && this.state.data) {
            var params = {};
            params.userCode = api.d.user.code;
            params.vipStoreCode = this.state.data.vipStoreCode;
            memberApi.vip_store_card_user_info(params, this.loadSuccess, this.loadError);
            this.setState({isRefreshing:true});
        }
    }

    loadSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({data: data});
        }
        this.setState({isRefreshing:false});
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({isRefreshing:false});
    };

    mineCouponMgr = () => {
        if (this.state.data && this.state.data.storeCode) {
            if (this.state.data.storeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA) {
                if (this.state.data.storeHidden == 0) {
                    this.openView('MineCouponManager', {storeCode:this.state.data.storeCode})
                }else {
                    Toast.show("企业已被下架", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            }else {
                if (this.state.data.storeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) {
                    Toast.show("企业已过期", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }else {
                    Toast.show("企业状态异常", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            }
        }
    }

    integralRecord = (type) => {
        if (this.state.data && this.state.data.storeCode) {
            this.openView('IntegralAndGrowthValueRecord', {storeCode:this.state.data.storeCode, type:type})
        }
    }

    balanceRecord = (type) => {
        if (this.state.data && this.state.data.storeCode) {
            this.openView('BalanceRecord', {merchantCode:this.state.data.storeCode})
        }
    }

    openMerchant = () => {
        if (this.state.data && this.state.data.storeCode) {
            if (this.state.data.storeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA) {
                if (this.state.data.storeHidden == 0) {
                    //this.openView('GuideRealEstate', {code:this.state.data.storeCode});
                    util.touchRouterWechat(this.state.data.storeCode,'home',  {code:this.state.data.storeCode});

                }else {
                    Toast.show("企业已被下架", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            }else {
                if (this.state.data.storeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) {
                    Toast.show("企业已过期", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }else {
                    Toast.show("企业状态异常", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            }
        }
    }

    memberBalanceRecharge = () => {
        if (this.state.data && this.state.data.storeCode) {
            if (this.state.data.storeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA) {
                if (this.state.data.storeHidden == 0) {
                    this.openView('MemberBalanceRecharge', {merchantCode: this.state.data.storeCode});
                }else {
                    Toast.show("企业已被下架", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            }else {
                if (this.state.data.storeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) {
                    Toast.show("企业已过期", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }else {
                    Toast.show("企业状态异常", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            }
        }
    }

    imageLoaded() {
        this.setState({ mainImgViewRef: findNodeHandle(this.mainImgRef) });
    }

    getNextVipLevelView = () => {
        let data = this.state.data;
        if (!data) {
            return null;
        }
        if (!data.nextVipLevelInfo || !data.vipLevelInfo) {
            return null;
        }

        let titleColor = '#ffffff';
        let color = '#ffffff';
        if (CardRemarksStyle[data.remarks]) {
            titleColor = CardRemarksStyle[data.remarks].growthValueText;
            color = CardRemarksStyle[data.remarks].color;
        }
        //未设置等级
        if (data.nextVipLevelInfo.serialNum == 0) {
            return null;
        }

        if (data.nextVipLevelInfo.serialNum == data.vipLevelInfo.serialNum) {
            return (
                <View>
                    {/*进度条*/}
                    <View style={{width:Display.w1(128), height:Display.w1(14)}}>
                        <View style={[styles.absolute, {top:(Display.w1(14) - 2) / 2, height:2, width:'100%', backgroundColor:color + '80', borderRadius:2}]}/>
                        <View style={[styles.absolute, {top:(Display.w1(14) - 3) / 2, right:0, width:3, height:3, backgroundColor:color + '30', borderRadius:3}]}/>
                    </View>
                    <TextView style={{fontSize:11, color:color +'60'}}>您已达到最高级</TextView>
                </View>
            );
        }

        let percent = (data.growthValue - data.vipLevelInfo.initVal) / (data.vipLevelInfo.finalVal - data.vipLevelInfo.initVal);
        percent = Math.floor(percent * 100) / 100
        if (percent > 1) {
            percent = 1;
        }
        percent *= 100;

        return (
            <View>
                {/*进度条*/}
                <View style={{width:Display.w1(128), height:Display.w1(14)}}>
                    <View style={[styles.absolute, styles.editLine, {top:(Display.w1(14) - 2) / 2, height:2, width:'100%', borderRadius:2, overflow:'hidden'}]}>
                        <View style={{width:percent + '%', height:'100%', backgroundColor:color + '80'}}/>
                        <View style={{flex:1, height:'100%', backgroundColor:color + '30'}}/>
                    </View>
                    <View style={[styles.absolute, {top:(Display.w1(14) - 3) / 2, left:percent + '%', width:3, height:3, backgroundColor:color, borderRadius:3}]}/>
                </View>
                {/*文字*/}
                <View style={[styles.editLine, {width:Display.w1(255), flexWrap: 'wrap'}]}>
                    <TextView style={{fontSize:11, color:titleColor}}>升级VIP{data.nextVipLevelInfo.serialNum}还需</TextView>
                    <View style={{backgroundColor:color + '30', marginHorizontal:Display.w1(2), paddingHorizontal:Display.w1(4), borderRadius:6}}>
                        <TextView style={{fontSize:11, color:color + '80', fontWeight:'500'}}>{data.nextVipLevelInfo.initVal - data.growthValue}</TextView>
                    </View>
                    <TextView style={{fontSize:11, color:titleColor}}>成长值</TextView>
                </View>
            </View>
        )
    }

    renderCardInfoView = () => {
        let data = this.state.data;
        if (!data) {
            return null;
        }
        console.warn(this.state.data.merchantType)
        let remarksColor = '#ffffff';
        if (CardRemarksStyle[data.remarks]) {
            remarksColor = CardRemarksStyle[data.remarks].color;
        }

        let cardName = data.name ? data.name : '';
        let arrCardNameView = [];
        if(cardName){
            let arrCardName = [];
            arrCardName = util.emojiStringArrayFrom(cardName);
            for (var i = 0; i < arrCardName.length; i++) {
                arrCardNameView.push(<TextView key={'a'+i} style={{fontSize:arrCardName.length > 16 ? 12 : 14, color:remarksColor, fontWeight:'500'}}>{arrCardName[i]}</TextView>);
            }
        }
        //vip等级
        if (data.vipLevelInfo) {
            let level = data.vipLevelInfo.serialNum ? data.vipLevelInfo.serialNum : 0;
            let levelTextArr = [];
            if (typeof level == "number" && level > 0) {
                let numArr = level.toString().split('');
                for (i = 0; i < numArr.length; i++) {
                    if (MemberCardImageSourceMap[numArr[i]]) {
                        levelTextArr.push(<Image style={{width:Display.w1(4), height:Display.w1(5)}} key={'' + i} source={MemberCardImageSourceMap[numArr[i]]}/>);
                    }
                }
            }
            arrCardNameView.push(<View style={[styles.editLine, {paddingHorizontal:Display.w1(4), height:Display.w1(10), backgroundColor:'#343434', borderRadius:20, marginLeft:Display.w1(4)}]} key={'a' + arrCardNameView.length}>
                <Image style={{width:Display.w1(13), height:Display.w1(5)}} source={require('./img/vipLevel/vip.png')}/>
                {levelTextArr}
            </View>);
        }
        return (
            <View style={{width:'100%', height:'100%'}}>
                {
                    data.coverImg && data.remarks == 'customize' ?
                        <Image style={[styles.absolute, {
                            width: '100%',
                            height: '100%',
                            resizeMode: 'cover',
                            borderRadius: 12
                        }]} blurRadius={10} source={api.toSource(data.coverImg)}
                               ref={(img) => {
                                   this.mainImgRef = img;
                               }}
                               onLoadEnd={this.imageLoaded.bind(this)}
                        />
                        :null
                }
                {
                    this.state.mainImgViewRef ?
                        <BlurView
                            style={{
                                position: "absolute",
                                top: 0,
                                left: 0,
                                bottom: 0,
                                right: 0
                            }}
                            viewRef={this.state.mainImgViewRef}
                            blurType="light"
                            blurAmount={10}
                            reducedTransparencyFallbackColor="white"
                        />
                        : null
                }
                <View style={[styles.editLine, {paddingLeft:Display.w1(16), marginTop:Display.w1(16)}]}>
                    {
                        data.headImg ?
                            <Image style={{
                                width: Display.w1(46),
                                height: Display.w1(46),
                                borderWidth: 1,
                                borderColor: '#FFFFFF',
                                borderRadius: Display.w1(23),
                                marginRight: Display.w1(8),
                            }} source={api.toSource(data.headImg)}/>
                            : null
                    }
                    <View>
                        <View style={[styles.editLine, {width:Display.w1(255), flexWrap: 'wrap'}]}>
                            {arrCardNameView}
                        </View>
                        {this.getNextVipLevelView()}
                    </View>
                </View>
                <View style={styles.flex}/>
                <View style={[styles.editLine, {marginBottom:Display.w1(16)}]}>
                    <TouchableOpacity style={[styles.flex, styles.centerView, {height:Display.w1(48)}]} onPress={press.onPress(this.integralRecord, 'integral')} activeOpacity={0.9}>
                        <TextView style={{fontSize:16, color:remarksColor, fontWeight:'500', lineHeight:Display.w1(24)}}>{data.integral}</TextView>
                        <TextView style={{fontSize:12, color:remarksColor, lineHeight:Display.w1(24)}}>积分</TextView>
                    </TouchableOpacity>
                    {
                        data.remarks == 'customize' ?
                            <Image style={{width:1, resizeMode:'contain', tintColor:remarksColor}} source={require('./img/line.png')}/>
                            :null
                    }
                    <TouchableOpacity style={[styles.flex, styles.centerView, {height:Display.w1(48)}]} onPress={press.onPress(this.integralRecord, 'growth')} activeOpacity={0.9}>
                        <TextView style={{fontSize:16, color:remarksColor, fontWeight:'500', lineHeight:Display.w1(24)}}>{data.growthValue}</TextView>
                        <TextView style={{fontSize:12, color:remarksColor, lineHeight:Display.w1(24)}}>成长值</TextView>
                    </TouchableOpacity>
                    {
                        MerchantTypePermission.hasPersisionMemberRecharge(this.state.data.merchantType) ?
                            <React.Fragment>
                                {
                                    data.remarks == 'customize' ?
                                        <Image style={{width:1, resizeMode:'contain', tintColor:remarksColor}} source={require('./img/line.png')}/>
                                        :null
                                }
                                <TouchableOpacity style={[styles.flex, styles.centerView, {height:Display.w1(48)}]} onPress={this.balanceRecord} activeOpacity={0.9}>
                                    <TextView style={{fontSize:16, color:remarksColor, fontWeight:'500', lineHeight:Display.w1(24)}}>{data.balanceYuan}</TextView>
                                    <TextView style={{fontSize:12, color:remarksColor, lineHeight:Display.w1(24)}}>预充值</TextView>
                                </TouchableOpacity>
                            </React.Fragment>
                            :null
                    }
                </View>
            </View>
        );
    }

    render() {
        let data = this.state.data;
        if (!data) {
            return null;
        }
        let remarksColor = '#ffffff';
        let titleColor = '#ffffff';
        if (CardRemarksStyle[data.remarks]) {
            remarksColor = CardRemarksStyle[data.remarks].color;
            titleColor = CardRemarksStyle[data.remarks].titleBarColor;
        }

        let couponCountView = null;
        if (data.couponCount !== undefined && data.couponCount !== null) {
            if (data.couponCount > 0) {
                couponCountView = <View style={[styles.centerView, {paddingHorizontal:2, minWidth:Display.w1(18), height:Display.w1(18), backgroundColor:'#FF2D55', borderRadius:Display.w1(18), marginRight:Display.w1(11)}]}>
                    <TextView style={{fontSize:10, color:'#fff'}}>{data.couponCount > 99 ? '99+' : data.couponCount}</TextView>
                </View>
            }else {
                couponCountView = <View style={[styles.centerView, {width:Display.w1(24), height:Display.w1(18), backgroundColor:'#D8D8D8', borderRadius:Display.w1(18), marginRight:Display.w1(11)}]}>
                    <TextView style={{fontSize:10, color:'#fff'}}>{0}</TextView>
                </View>
            }
        }

        return (
            <ScrollView style={{flex:1, backgroundColor:'#fff'}}
                        refreshControl={
                            <RefreshControl
                                refreshing={this.state.isRefreshing}
                                onRefresh={this.load.bind(this)}
                            />
                        }
            >
                <View style={{width:'100%', height:Display.w1(302)}}>
                    {
                        data.coverImg ?
                            <Image style={[styles.absolute, {width:'100%', height:'100%', resizeMode:'contain'}]} source={api.toSource(data.coverImg)}/>
                            :null
                    }
                    {/*白色遮罩图*/}
                    {
                        data.remarks == 'customize' ?
                            <Image style={[styles.absolute, {bottom:0, width:'100%', height:Display.w1(82)}]} source={require('./img/member_card_shade.png')}/>
                            :null
                    }
                    <View style={[styles.centerView, {width:'100%', height:Display.w1(44), marginTop:Display.w1(44)}]}>
                        <TouchableOpacity style={[styles.centerView, styles.absolute, {left:0, paddingHorizontal:Display.w1(16)}]} onPress={this.exitView}>
                            <ArrowLeft stroke={titleColor}/>
                        </TouchableOpacity>
                        <TextView style={{fontSize:16, color:titleColor, fontWeight:'500'}}>会员卡详情</TextView>
                    </View>
                    {/*会员信息卡片样式*/}
                    {
                        data.remarks == 'customize' ?
                            <View style={[styles.absolute, {width:Display.w1(343), height:Display.w1(170), left:Display.w1(16), bottom:Display.w1(30), borderRadius:12, borderWidth:1, borderColor:'#FFFFFF30', overflow: 'hidden'}]}>
                                {this.renderCardInfoView()}
                            </View>
                            :
                            <View style={[styles.absolute, {width:Display.w1(343), height:Display.w1(170), left:Display.w1(16), bottom:Display.w1(30)}]}>
                                {this.renderCardInfoView()}
                            </View>
                    }
                </View>
                {/*按钮栏*/}
                <View style={{marginTop:Display.w1(16)}}>
                    <TouchableOpacity style={[styles.editLine, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]} onPress={this.mineCouponMgr} activeOpacity={0.9}>
                        <TextView style={{fontSize:14, color:'#37424D'}}>我的券</TextView>
                        <View style={styles.flex}/>
                        {couponCountView}
                        <Image style={{width:Display.w1(7), resizeMode:'contain', tintColor:'#d8d8d8'}} source={require('../img/icon/icon_right.png')}/>
                    </TouchableOpacity>
                    {
                        MerchantTypePermission.hasPersisionMemberRecharge(this.state.data.merchantType) ?
                            <React.Fragment>
                                <View style={{height:1, marginLeft:Display.w1(16), backgroundColor:'#eee', width:Display.w1(359)}}/>
                                <TouchableOpacity style={[styles.editLine, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]} onPress={this.memberBalanceRecharge} activeOpacity={0.9}>
                                    <TextView style={{fontSize:14, color:'#37424D'}}>立即充值</TextView>
                                    <View style={styles.flex}/>
                                    <Image style={{width:Display.w1(7), resizeMode:'contain', tintColor:'#d8d8d8'}} source={require('../img/icon/icon_right.png')}/>
                                </TouchableOpacity>
                            </React.Fragment>
                            :null
                    }
                    <View style={{height:1, marginLeft:Display.w1(16), backgroundColor:'#eee', width:Display.w1(359)}}/>
                    <TouchableOpacity style={[styles.editLine, {height:Display.w1(48), paddingHorizontal:Display.w1(16)}]} onPress={this.openMerchant} activeOpacity={0.9}>
                        <TextView style={{fontSize:14, color:'#37424D'}}>商家首页</TextView>
                        <View style={styles.flex}/>
                        <Image style={{width:Display.w1(7), resizeMode:'contain', tintColor:'#d8d8d8'}} source={require('../img/icon/icon_right.png')}/>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        )
    }
}

export default MemberCardDetail;
