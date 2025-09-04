'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {
    View, Image, Text, TouchableOpacity, Dimensions, ScrollView
} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import NavView from '../core/NavView';
import api from "../core/api"
import Display from "../core/Display";
import util from "../core/util";
import UserView from "../core/UserView";
import MerchantTypePermission from "../core/util/MerchantTypePermission";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import FitImage from "../FitImage";
import CheckinConstant from "./CheckinConstant";
import checkinApi from "./services/checkinApi";
import PaymentStepInfo from "./PaymentStepInfo";
import {connect} from "react-redux";

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

//购买企业类型的介绍
class MerchantTypeBuyIntro extends NavView {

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
            promoterCode:'',
            status:'content',
            feeInfoData:null,    //总计费用信息
        }
    }

    componentDidMount() {
        this.setState({status:'loading'});
        this.loaPromoterCode();
    }

    componentWillUnmount() {
    }

    loaPromoterCode = async () => {
        //获取邀请码
        if (this.state.merchantData && this.state.merchantData.promoterId && this.state.merchantData.promoterId != '0') {
            let pPersonalInfo = await api.personalInfoAsync({userId: this.state.merchantData.promoterId})
            if (pPersonalInfo) {
                const {status, resultCode, message, data, success} = pPersonalInfo;
                if (success) {
                    if (data && data.promoterCode) {
                        this.setState({promoterCode:data.promoterCode})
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
            ticketCode:'',
        };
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

    btnSubmit = () => {
        util.merchantTypeBuyPage({go_back_key:this.props.navigation.state.key});
    }

    getTitleBgView = () => {
        let imgString = "https://oss.vicpalm.com/upload/biz/clerk/style/2021/08/05/14/40/06/258621.png";

        return (
            <View style={{width:screenW, height:Display.w1(138)}}>
                {
                    imgString ?
                        <Image style={[styles.absolute, {width:'100%', height:'100%'}]} source={api.toSource(imgString)}/>
                        :null
                }
                <TitleBar leftView={this.getBackView('bgWhite')} backgroundColor={'transparent'}/>
            </View>
        );
    }

    renderContentView = () => {
        let typeTitle = '';
        let checkInValue = '';
        let checkInStr = '--';
        if (this.state.feeInfoData) {
            checkInValue = util.fen2yuan(this.state.feeInfoData.fee, true);
            checkInStr = this.state.feeInfoData.text;
            typeTitle = this.state.feeInfoData.title;
        }
        // 详细图
        let imgDetail = "https://oss.vicpalm.com/static/weclubbing/checkin/img/" + this.merchantType + "/intro.png"
        return (
            <View style={{flex:1, backgroundColor:global_mainColor.backgroundColor}}>
                {this.getTitleBgView()}
                <View style={{backgroundColor:'#fff', marginTop:-Display.w1(40), flex:1, borderTopLeftRadius:12, borderTopRightRadius:12}}>
                    <View style={[styles.centerView, {height:Display.w1(40)}]}>
                        <TextView style={{fontSize:17, color:global_mainColor.textBlack, fontWeight:'500'}}>{typeTitle}</TextView>
                    </View>
                    <ScrollView showsVerticalScrollIndicator={false}>
                        <FitImage source={imgDetail} width={Display.w1(375)}/>
                    </ScrollView>
                    <View style={[styles.editLine, {height:Display.w1(76), paddingHorizontal:Display.w1(16)}]}>
                        <View>
                            <TextView style={{fontSize:12, color:'#858C96'}}>价格</TextView>
                            <TextView style={{fontSize:17, color:global_mainColor.mainColor, marginTop:Display.w1(4)}}>{checkInValue+checkInStr}</TextView>
                        </View>
                        <View style={{flex:1}}/>
                        <TouchableOpacity style={[styles.centerView, {
                            width: Display.w1(243),
                            height: Display.w1(44),
                            borderRadius: Display.w1(22),
                            backgroundColor: global_mainColor.mainColor
                        }]}
                                          onPress={this.btnSubmit}
                        >
                            <TextView style={{fontSize:15, color:'#fff'}}>立即申请</TextView>
                        </TouchableOpacity>
                    </View>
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

const mapStateToProps = (state) => {
    const { MerchantInfoReducer } = state
    return {
        MerchantInfoReducer:MerchantInfoReducer,
    }

}
export default connect(mapStateToProps)(MerchantTypeBuyIntro);