'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {
    View, Image, Text, TouchableOpacity, Dimensions, PixelRatio, Platform, BackHandler, DeviceEventEmitter,
    Keyboard, StyleSheet
} from 'react-native';

import PropTypes from 'prop-types';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import NavView from '../core/NavView';
import api from "../core/api"
import Display from "../core/Display";
import press from "../core/press";
import util, {filter365Name} from "../core/util";
import UserView from "../core/UserView";
import MerchantTypePermission from "../core/util/MerchantTypePermission";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import CheckBoxButton from "../component/CheckBoxButton";
import TextInput from "../component/textinput";
import ImageCache from "../component/ImageCache";
import CheckinConstant from "./CheckinConstant";
import checkinApi from "./services/checkinApi";
import PaymentStepInfo from "./PaymentStepInfo";
import {connect} from "react-redux";
import ThirdPartyPayItem from "../thirdpartypay/ThirdPartyPayItem";
import IndustryConstant from "../industry/IndustryConstant";

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

//购买企业类型（比如购买365，在已入驻企业的情况下，仍能购买365企业）
class MerchantTypeBuy extends NavView {

    constructor(props) {
        super(props);

        var params = this.props.navigation.state.params;
        //优惠券码
        this.merchantType = CheckinConstant.personal365;
        //获取传过来的优惠券
        if (params && params.merchantType !== null && params.merchantType !== undefined){
            this.merchantType = params.merchantType;
        }

        let { MerchantInfoReducer } = this.props;
        this.state = {
            merchantData:MerchantInfoReducer,
            status:'content',
            feeInfoData:null,    //总计费用信息
            ticketCode:'',
            promoterCode:'',
            bHavePromoter:false,
            functionList:[],
            mineDefClerkData:null,
        }
        this.lastReqPromoterCode = '';
        this.lastReqTicketCode = '';

        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }
    }

    componentDidMount() {
        this.keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', this.inputCodeComplete);

        this.setState({status:'loading'});
        this.loaPromoterCode();
        this.loadFunctionList();

        if (this.state.merchantData) {
            api.get_clerk_mine_info(this.state.merchantData.code,
                (status, resultCode, message, data) => {
                    if (data && data.id) {
                        this.setState({mineDefClerkData:data});
                    }
                }
            )
        }
    }

    componentWillUnmount() {
        if(this.keyboardDidHideListener != null) {
            this.keyboardDidHideListener.remove();
        }
    }

    loaPromoterCode = async () => {
        //获取邀请码
        if (this.state.merchantData && this.state.merchantData.promoterId && this.state.merchantData.promoterId != '0') {
            let pPersonalInfo = await api.personalInfoAsync({userId: this.state.merchantData.promoterId})
            if (pPersonalInfo) {
                const {status, resultCode, message, data, success} = pPersonalInfo;
                if (success) {
                    if (data) {
                        var bHavePromoter = false;
                        if (data.promoterCode) {
                            bHavePromoter = true;
                            this.setState({promoterCode:data.promoterCode, bHavePromoter:bHavePromoter})
                        }else{
                            this.setState({bHavePromoter:bHavePromoter})
                        }
                    }
                }else {
                    Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            }
            this.loadCheckFeeInfo();
        }else {
            this.loadCheckFeeInfo();
        }
    }

    // 取费用
    loadCheckFeeInfo = ()=>{
        var params = {
            buyType:this.merchantType,
            promoterCode:this.state.promoterCode,
            ticketCode:this.state.ticketCode,
        };
        this.lastReqPromoterCode = this.state.promoterCode;
        this.lastReqTicketCode = this.state.ticketCode;
        checkinApi.merchantTypeBuyInfo(params,
            (status, resultCode, message, data) => {
                this.ticketCheckInListSuccess(status, resultCode, message, data);
            },
            this.ticketCheckInListError);
    }

    ticketCheckInListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({feeInfoData:data});
        }
        this.setState({status:'content'});
    }

    ticketCheckInListError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    loadFunctionList = () => {
        let params = {
            index: 1,
            limit: 200,
            merchantType: this.merchantType,
        };
        api.biz_resident_function_page_filter(params,
            (status, resultCode, message, data) => {
                if (data && data.list) {
                    this.setState({functionList: data.list});
                }
            }
        );
    }

    //键盘收起算输入完毕
    inputCodeComplete = () => {
        if (this.state.ticketCode !== this.lastReqTicketCode || this.state.promoterCode !== this.lastReqPromoterCode) {
            this.loadCheckFeeInfo();
        }
    }

    btnSubmit = () => {
        if (!this.state.feeInfoData) {
            Toast.show('未获取到费用信息', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.feeInfoData && this.state.feeInfoData.protocol) {
            //是否勾选阅读协议
            var bRead = false;
            if (this.checkBoxRef) {
                bRead = this.checkBoxRef.getCurSelectStatus();
            }
            if (!bRead) {
                Toast.show('同意购买合同协议后方可购买', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
        }

        //邀请码
        if (this.state.promoterCode.length == 0) {
            util.AlertDialog("提示","您还未填写邀请码，您确定支付？", this.dataIssue);
            return;
        }

        if (api.d.user && api.d.user.stepInfo && api.d.user.stepInfo.stepType == CheckinConstant.stepOnlineOnce) {
            Toast.show('您有未完成的线上支付订单', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            this.openView('PaymentStepInfo')
            return;
        }

        this.dataIssue();
    }

    dataIssue = () => {
        if (!this.state.feeInfoData) {
            return;
        }

        var params = {};
        params.promoterCode = this.state.promoterCode;
        params.ticketCode = this.state.ticketCode;
        params.buyType = this.merchantType;     //企业类型(merchant/channel/ultimate)资费列表取
        if(this.thirdPay){
            let stepType = 'stepOnlineOnce';
            if (this.state.feeInfoData.online == 1) {
                stepType = 'stepOnlineOnce'
            }
            params.stepType = stepType;
            this.thirdPay.setPrice(this.state.feeInfoData.fee);
            this.thirdPay.paySubmit('merchantTypeBuy', params);
        }else{
            Toast.show('支付通道暂不能使用！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    bizMerchantTypeBuySuccess = (status, resultCode, message, data) => {
        api.profile();
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
        if (this.goBackKey) {
            this.props.navigation.goBack(this.goBackKey);
        }else {
            this.exitView();
        }
    };

    bizMerchantTypeBuyError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
    };

    handleNavLocationFullScreen = () => {
        if (this.state.mineDefClerkData) {
            const { merchantName, merchantAddr } = this.state.mineDefClerkData
            const { lng = 108.375, lat = 22.7662 } = this.state.merchantData
            const routerParams = {
                lng,
                lat,
                addr: merchantAddr ? merchantAddr : '',
                name: merchantName
            }
            DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'LocationFullScreen', options: { location: routerParams } });
        }else if (this.state.merchantData) {
            const { lng = 108.375, lat = 22.7662, name, addr } = this.state.merchantData
            const routerParams = {
                lng,
                lat,
                addr: addr,
                name: name
            }
            DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'LocationFullScreen', options: { location: routerParams } });
        }
    }

    renderCardInfoView = () => {
        if (!this.state.mineDefClerkData && !this.state.merchantData) {
            return null;
        }
        let data = {headimg:'', name:'', position:'', phone:'', wx:'', merchantName:'', addr:''}

        if (this.state.mineDefClerkData) {
            data = this.state.mineDefClerkData;
        }
        if (this.state.merchantData && api.d.user) {
            let phone = '';
            var arr = this.state.merchantData.phone ? this.state.merchantData.phone.split(',') : [];
            if(arr.length > 0){
                phone = arr[0];
            }
            data = {headimg:api.d.user.headimg, name:api.d.user.nickname, position:'企业管理', phone:phone, wx:'', merchantName:this.state.merchantData.name, addr:this.state.merchantData.addr};
        }
        const { headimg, name, position, phone, wx, merchantName, addr} = data;
        return (
            <View style={{marginTop:Display.w1(12), marginLeft:Display.w1(12), width:Display.w1(351), height:Display.w1(210), paddingHorizontal:Display.w1(12), paddingVertical:Display.w1(16)}}>
                <Image style={[styles.absolute, {width:Display.w1(351), height:Display.w1(210)}]} source={api.toSource('https://oss.vicpalm.com/upload/biz/clerk/style/2021/08/05/14/40/06/258621.png')}/>
                <View style={[styles.editLine]}>
                    <ImageCache
                        source={api.toSource(headimg)} borderWidth={1} borderColor={'#fff'} borderRadius={Display.w1(12)}
                        width={Display.w1(66)} height={Display.w1(66)}/>
                    <View style={{marginLeft:Display.w1(12)}}>
                        <TextView style={{fontSize:20, color:'#fff', fontWeight:'500', maxWidth:Display.w1(200)}} numberOfLines={2}>{name}</TextView>
                        <TextView style={{fontSize:14, color:'#fff', marginTop:Display.w1(5), maxWidth:Display.w1(200)}} numberOfLines={2}>{position}</TextView>
                    </View>
                </View>
                <View style={[styles.line, {marginTop:Display.w1(12)}]}>
                    <TextView style={{color: '#fff', fontSize:12}}>电话：</TextView>
                    <TextView selectable={true} style={{color: '#fff', fontSize:12, maxWidth: Display.w1(200)}}>
                        {phone}
                    </TextView>
                </View>
                <View style={{flex:1}}/>
                <View style={[styles.line]}>
                    <TextView style={{color: '#fff', fontSize:12}}>微信：</TextView>
                    <TextView selectable={true} style={{color: '#fff', fontSize:12, maxWidth: Display.w1(200)}}>
                        {wx || '无'}
                    </TextView>
                </View>
                <View style={{flex:1}}/>
                <View style={[styles.line]}>
                    <TextView style={{color: '#fff', fontSize:12}}>公司：</TextView>
                    <TextView selectable={true} style={{color: '#fff', fontSize:12, maxWidth: Display.w1(200)}}>
                        {merchantName}
                    </TextView>
                </View>
                <View style={{flex:1}}/>
                <View style={[styles.line]}>
                    <TextView style={{color: '#fff', fontSize:12}}>地址：</TextView>
                    <TextView selectable={true} style={{color: '#fff', fontSize:12, maxWidth: Display.w1(200)}} numberOfLines={2}>
                        {addr}
                    </TextView>
                    <View style={{flex:1}}/>
                    <TouchableOpacity onPress={this.handleNavLocationFullScreen}
                                      style={[styles.centerView, { paddingHorizontal:Display.w1(8), height:Display.w1(18), borderWidth:1, borderRadius:Display.w1(9), borderColor: '#fff' }]}>
                        <TextView style={{ color: '#fff', fontSize: 10 }}>导航</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        )
    }

    renderFeeInfoView = () => {
        if (!this.state.feeInfoData) {
            return null;
        }

        let data = this.state.feeInfoData;
        let functionString = '';
        for (let i = 0; i < this.state.functionList.length; i++) {
            if (functionString.length) {
                functionString += '，';
            }
            functionString += this.state.functionList[i].title;
        }

        var checkInValue = util.fen2yuan(data.fee, true);

        return (
            <View style={{marginTop:Display.w1(31), marginLeft:Display.w1(12), width:Display.w1(351), borderRadius:12, backgroundColor:'#fff', padding:Display.w1(16)}}>
                <TextView style={{fontSize:17, color:global_mainColor.textBlack, fontWeight:'500'}}>{data.title}</TextView>
                {
                    functionString ?
                        <TextView style={{fontSize:12, color:'#858C96', marginTop:Display.w1(12), maxWidth:Display.w1(310)}}>{functionString}</TextView>
                        :null
                }
                <View style={{width:Display.w1(335), height:1, backgroundColor:'#ABB1B8', marginTop:Display.w1(16)}}/>
                <View style={[styles.editLine, {height:Display.w1(52)}]}>
                    <TextView style={{fontSize:15, color:global_mainColor.textBlack}}>充值券</TextView>
                    <TextInput underlineBottom={5} placeholder={"点击输入充值券码"} placeholderTextColor={"#DADEE2"}
                               value={this.state.ticketCode}
                               onChangeText={ (context) => { this.setState({ticketCode:context}); } }
                               style={[{flex:1, marginLeft:Display.w1(12), fontSize: 15, color:'#323232'}]}
                    />
                </View>
                <View style={{width:Display.w1(278), marginLeft:Display.w1(54), height:1, backgroundColor:'#F1F2F5'}}/>
                <View style={[styles.editLine, {height:Display.w1(52)}]}>
                    <TextView style={{fontSize:15, color:global_mainColor.textBlack}}>邀请码</TextView>
                    {
                        this.state.bHavePromoter ?
                            <TextView style={{fontSize:15, color:'#A0A0A0', marginLeft:Display.w1(12)}}>{this.state.promoterCode}</TextView>
                            :
                            <TextInput underlineBottom={5} placeholder={"点击输入邀请码"} placeholderTextColor={"#DADEE2"}
                                        value={this.state.promoterCode}
                                        onChangeText={ (context) => { this.setState({promoterCode:context}); } }
                                        style={[{flex:1, marginLeft:Display.w1(12), fontSize: 15, color:'#323232'}]}
                            />
                    }
                </View>
                <View style={{width:Display.w1(278), marginLeft:Display.w1(54), height:1, backgroundColor:'#F1F2F5'}}/>
                <View style={[styles.editLine, styles.right, {marginTop:Display.w1(12)}]}>
                    {
                        this.state.effective && this.state.ticketCode ? <TextView style={{fontSize:14, color:'#29f64a'}}>(有效充值券)</TextView> : null
                    }
                    <TextView style={{fontSize:14, color:global_mainColor.textBlack, marginRight:Display.w1(8)}}>合计</TextView>
                    <TextView style={{fontSize:24, color:global_mainColor.mainColor, marginTop:Display.w1(-8)}}><Text style={{fontSize:12, color:global_mainColor.mainColor}}>¥</Text>{checkInValue}</TextView>
                </View>
            </View>
        )
    }

    renderContentView = () => {
        let titleStr = '购买' + MerchantTypePermission.getMerchantTypeName(this.merchantType);
        return (
            <View style={{flex:1, backgroundColor:global_mainColor.backgroundColor}}>
                <TitleBar leftView={this.getBackView()} titleView={titleStr}/>
                {this.renderCardInfoView()}
                {this.renderFeeInfoView()}
                {
                    this.state.feeInfoData && this.state.feeInfoData.protocol ?
                        <View style={[styles.line, styles.centerView, {marginTop:Display.w1(4), flexWrap: "wrap"}]}>
                            <CheckBoxButton ref={(ref)=>{
                                if (ref) {
                                    this.checkBoxRef = ref;
                                }
                            }} padding={Display.w1(8)} bIsSelectDefault={false}
                            />
                            <TextView style={{fontSize:12, color:'#A0A0A0'}}>同意</TextView>
                            <TouchableOpacity onPress={press.onPress( ()=> {this.openView('HtmlContent',{content:{url:this.state.feeInfoData.protocol}})} )}>
                                <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>《购买合同协议》</TextView>
                            </TouchableOpacity>
                        </View>
                        :null
                }
                <TouchableOpacity style={[styles.centerView, {
                    marginTop: Display.w1(24),
                    marginLeft: Display.w1(12),
                    width: Display.w1(351),
                    height: Display.w1(44),
                    borderRadius: Display.w1(22),
                    backgroundColor: global_mainColor.mainColor
                }]}
                                  onPress={this.btnSubmit}
                >
                    <TextView style={{fontSize:15, color:'#fff'}}>立即支付</TextView>
                </TouchableOpacity>
                <View style={viewStyles.hideStyles}>
                    <ThirdPartyPayItem ref={(ref)=>{this.thirdPay = ref;}} routeName={"MerchantTypeBuy"} successCallback={this.bizMerchantTypeBuySuccess}
                                       errorCallback={this.bizMerchantTypeBuyError} setLoadStatus = {(status)=>{this.setState({status:status})}}
                    />
                </View>
            </View>
        );
    }

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView view={this.renderView} />
        );
    }


}

const viewStyles = StyleSheet.create({
    hideStyles: {
        position:'absolute',
        top:-screenH*2,
    },
});

const mapStateToProps = (state) => {
    const { MerchantInfoReducer } = state
    return {
        MerchantInfoReducer:MerchantInfoReducer,
    }

}
export default connect(mapStateToProps)(MerchantTypeBuy);