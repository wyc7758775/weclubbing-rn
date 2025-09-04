/**
 *
 */
import React, {PureComponent} from 'react';
import {DeviceEventEmitter, Image, Linking, Platform, TouchableOpacity, View} from "react-native";
import Display from "../core/Display";
import styles from "../core/styles";
import util from "../core/util";
import api from "../core/api";
import press from "../core/press";
import ImageCache from "../component/ImageCache";

import {connect} from "react-redux";
import TextView from "../component/TextView";
/**
 * 商家信息
 */
class ProductMerchantInfoView extends PureComponent<{}> {
    constructor(props) {
        super(props);
    }

    static defaultProps = {
        data:null,
        openMerchantOnPress:null,
    };

    props : {
        data:any,
        openMerchantOnPress:any,
    };

    openMerchant = () => {
        this.props.openMerchantOnPress && this.props.openMerchantOnPress()
    }

    callPhone = (phone) => {
        Linking.canOpenURL("tel:" + phone).then(supported => {
            if (supported) {
                return Linking.openURL("tel:" + phone);
            }
        }).catch((err) => {
        });
    }

    render() {
        let { data, couPonArray } = this.props;
        if (!data) {
            return null;
        }

        let merchant = data.merchant;
        if (!merchant) {
            return null;
        }

        if (!util.checkIsShowEnter(merchant)) {
            return null;
        }

        let headimg = util.getMerchantInfoHeadimg(merchant);
        let phone = '';
        if (merchant.phone) {
            var arr = merchant.phone.split(',');
            if(arr.length>0){
                phone = arr[0];
            }
        }

        return(
            <React.Fragment>
                <View style={{width:'100%', height:Display.w1(12), backgroundColor:global_mainColor.backgroundColor}}/>
                <TouchableOpacity style={[styles.line, styles.middle, {height:Display.w1(82), paddingHorizontal:Display.w1(12), backgroundColor:'#fff'}]} onPress={this.openMerchant} activeOpacity={1}>
                    <ImageCache thumbnailRatio={1} width={Display.w1(40)} borderRadius={Display.w1(20)}
                                height={Display.w1(40)} source={api.toSource(headimg)}/>
                    <View style={{marginLeft:Display.w1(12), width:Display.w1(260)}}>
                        <TextView style={{fontSize:15, color:'#27292B', fontWeight:'500'}}>{merchant.name}</TextView>
                        {
                            merchant.intro ?
                                <TextView style={{fontSize:13, color:'#858C96', marginTop:2}} numberOfLines={2}>{merchant.intro}</TextView>
                                :null
                        }
                    </View>
                    {
                        phone && merchant.hiddenPhone == 0 ?
                            <TouchableOpacity style={[styles.flex, styles.bottom, styles.center, {height:'100%'}]} onPress={press.onPress(this.callPhone, phone)} activeOpacity={1}>
                                <Image style={{width:Display.w1(20), height:Display.w1(20), tintColor:'#261F21'}} source={require('../img/merchant/merchantPhone.png')}/>
                            </TouchableOpacity>
                            :null
                    }
                </TouchableOpacity>
            </React.Fragment>
        )
    }
}
const mapStateToProps = (state) => {
    const {ChangeSkuMapReducer, CouPonListReducer,StaffReducer } = state
    return {
        couPonArray:CouPonListReducer,
        isStaffArray:StaffReducer,
        changeSkuMapReducer:ChangeSkuMapReducer,
    }
}
export default  connect(mapStateToProps)(ProductMerchantInfoView);
