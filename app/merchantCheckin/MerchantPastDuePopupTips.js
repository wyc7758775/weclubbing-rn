import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, TouchableOpacity, DeviceEventEmitter, Image, Platform} from 'react-native';
import styles from "../core/styles";
import Display from "../core/Display";
import press from "../core/press";
import util from "../core/util";
import constant from "../core/constant";
import TextView from "../component/TextView";
import api from "../core/api";
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";
import CheckinConstant from "./CheckinConstant";

class MerchantPastDuePopupTips extends Component {
    constructor(props) {
        super(props);

        this.state={
            closePastDue:false,
        }
    }

    static defaultProps = {
        merchantData:null,
    };
    props : {
        merchantData:any,       //商家数据
    };

    componentDidMount() {
        this.pastDuePayListener = DeviceEventEmitter.addListener('pastDuePay', ()=>{ this.setState({closePastDue:true}); });
        this.showPastDuePayListener = DeviceEventEmitter.addListener('showPastDuePay', ()=>{ this.setState({closePastDue:false}); });
    }

    componentWillUnmount(){
        this.pastDuePayListener.remove();
        this.showPastDuePayListener.remove();
    }

    btnPastDuePay = () => {
        util.merchantRenewPage();
    }

    render() {
        if (!this.props.merchantData || this.state.closePastDue || !(this.props.merchantData.code && api.d.user && api.d.user.merchantCode && this.props.merchantData.code == api.d.user.merchantCode)) {
            return null;
        }

        let bPastDue = false;
        let merchantType = '';
        //是否过期
        if (this.props.merchantData && this.props.merchantData.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) {
            bPastDue = true;
        }
        //企业类型
        if (this.props.merchantData && this.props.merchantData.merchantType) {
            merchantType = this.props.merchantData.merchantType;
        }
        if (!bPastDue) {
            return null;
        }

        var merchantTypeStr = '企业';
        if (merchantType == 'ultimate') {
            merchantTypeStr = util.UltimateStringName;
        }else if (merchantType == 'channel') {
            merchantTypeStr = '品牌厂家';
        }else if (merchantType == 'merchant') {
            merchantTypeStr = '企业';
        }else if (merchantType == CheckinConstant.mainStore) {
            merchantTypeStr = '智控旗舰店';
        }else if (merchantType == CheckinConstant.branchStore) {
            merchantTypeStr = '智控分店';
        }
        var title = "提示";
        var content = "您的"+merchantTypeStr+"入驻时间已到期，为了不影响您继续使用请及时续费";

        return (
            <View style={{position:'absolute', backgroundColor:'#ffffff', borderRadius:6, top:(constant.WINDOW.height - 150) / 2, right:(constant.WINDOW.width - Display.w(1000)) / 2,
                shadowColor: "#000000",
                shadowOffset: { width: 4, height: 4 },
                shadowOpacity: 1,
                shadowRadius: 6,
                elevation: 10,
            }}>
                <View style={[{width:Display.w(1000), height:150}]}>
                    <View style={[styles.centerView, {marginTop:10}]}>
                        <TextView style={{color:'#323232', fontSize:14}}>{title}</TextView>
                    </View>
                    <View style={[styles.centerView, styles.flex, {paddingLeft:Display.w1(10), paddingRight:Display.w1(10)}]}>
                        <TextView style={{color:'#323232', fontSize:14}}>{content}</TextView>
                    </View>
                    <View style={[styles.line, {marginBottom:10}]}>
                        <View style={[styles.flex, styles.centerView]}>
                            <TouchableOpacity style={[styles.centerView, {backgroundColor:global_mainColor.mainColor, width:Display.w(350), height:30, borderRadius:3}]} onPress={press.onPress(this.btnPastDuePay)}>
                                <TextView style={{color:'#ffffff', fontSize:14}}>立即续费</TextView>
                            </TouchableOpacity>
                        </View>
                        <View style={[styles.flex, styles.centerView]}>
                            <TouchableOpacity style={[styles.centerView, {backgroundColor:'#a0a0a0', width:Display.w(350), height:30, borderRadius:3}]} onPress={press.onPress( ()=>{this.setState({closePastDue:true});} )}>
                                <TextView style={{color:'#ffffff', fontSize:14}}>关闭</TextView>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        )
    }

}

export default MerchantPastDuePopupTips;

