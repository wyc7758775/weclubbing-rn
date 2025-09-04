'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View, Image, TouchableOpacity, DeviceEventEmitter
} from 'react-native';

import styles from "../core/styles";
import NavView from '../core/NavView';
import Display from "../core/Display";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import press from "../core/press";
import api from "../core/api";
import MerchantTypePermission from "../core/util/MerchantTypePermission";
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";

import ProductSourceMgr from "./ProductSourceMgr";

class ProductNewComplete extends NavView {

    constructor(props) {
        super(props);

        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }

        this.skuArr = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.skuArr){
            this.skuArr = this.props.navigation.state.params.skuArr;
        }

        this.productCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.productCode){
            this.productCode = this.props.navigation.state.params.productCode;
        }
    }

    componentDidMount() {
        // DeviceEventEmitter.emit('ActNewComplete');
    }

    componentWillUnmount() {
        if (this.goBackKey) {
            this.props.navigation.goBack(this.goBackKey);
        }
    }

    btnBackProductList=()=>{
        this.exitView();
        //this.changeView('ProductSourceMgr');
    }

    btnUpdateProductAgent = () => {
        if (this.productCode) {
            this.changeView('ProductUpdateSellToAgent', {productCode:this.productCode});
        }
    }

    isChannelStatus = () => {
        if (api.d.user && MerchantTypePermission.merchantHavePermission(api.d.user.merchantType, 'channel') && api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA) {
            return true;
        }
        return false;
    }

    render() {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'新增仓储成功'}/>
                <View style={[styles.middle, {marginTop:Display.w1(30)}]}>
                    <Image style={{width: Display.w1(70), height: Display.w1(70), tintColor:global_mainColor.mainColor}} source={require("../img/icon/complete.png")}/>
                    <TextView style={{marginTop:Display.w1(15), fontSize: 16, color: "#323232"}}>{'完成新增'}</TextView>
                    {
                        this.isChannelStatus() ?
                            <TextView style={{marginTop:Display.w1(15), fontSize: 14, color: global_mainColor.mainColor}}>{'作为品牌厂家，仓储可以发到企业货源广场代卖'}</TextView>
                            :null
                    }
                    <View style={[styles.line, styles.centerView, {marginTop:Display.w1(30)}]}>
                        <TouchableOpacity style={[styles.centerView, {width: Display.w1(150), height: Display.w1(44), borderRadius: 3, borderWidth:1, borderColor:"#a0a0a0"}]}
                                          onPress={press.onPress(this.btnBackProductList)}
                        >
                            <TextView style={{fontSize:16, color: "#a0a0a0"}}>回到仓储管理</TextView>
                        </TouchableOpacity>
                        {
                            this.isChannelStatus() ?
                                <TouchableOpacity style={[styles.centerView, {width: Display.w1(150), height: Display.w1(44), marginLeft:Display.w1(35), borderRadius: 3, backgroundColor:global_mainColor.mainColor}]}
                                                  onPress={press.onPress(this.btnUpdateProductAgent)}
                                >
                                    <TextView style={{fontSize:16, color: "#ffffff"}}>发布到企业货源广场</TextView>
                                </TouchableOpacity>
                                :null
                        }
                    </View>
                </View>
            </View>
        );
    }

}

export default ProductNewComplete;