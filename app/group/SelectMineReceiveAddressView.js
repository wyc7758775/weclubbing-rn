import React from 'react';
import styles from "../core/styles";
import {
    Image,
    TouchableOpacity,
    View
} from "react-native";
import TextView from "../component/TextView";
import * as press from "../core/press";
import * as Display from "../core/Display";
import api from '../core/api';
import ArrowRight from "../component/ArrowRight";
import NavView from "../core/NavView";
class SelectMineReceiveAddressView extends NavView {

    constructor(props) {
        super(props);
        var address = null
        if (this.props.address) {
            if (this.props.address.provinceName && this.props.address.cityName && this.props.address.areaName && this.props.address.street && this.props.address.phone && this.props.address.linkman
                && this.props.address.cityCode && this.props.address.areaCode && this.props.address.provinceCode)
            {
                address = this.props.address;
            }
        }
        console.log('33333:', this.props.address)
        this.state = {
            address: address,
        };
    }

    componentDidUpdate () {
    }

    static defaultProps = {
        address:null,//活动data
        addressCallBack:null,
    };

    props : {
        address:any,
        addressCallBack:any,
    };

    getAddressSuccess = (status, resultCode, message, data) => {
        console.log('获取上一次编辑过的')
        if (data) {
            this.setState({address:data}, () => {
                if(this.props.addressCallBack){
                    this.props.addressCallBack(data);
                }
            })
        }
    }
    getAddressError = (status, resultCode, message, data) =>{
        this.setState({status:"content"});
    }

    componentDidMount() {
        console.log('与编辑的地址：', this.props.address)
        if(api.d.user && !this.props.address){
            api.merchant_address_select(api.d.user.merchantCode, this.getAddressSuccess, this.getAddressError);
        }
    }

    componentWillUnmount(){
    }

    selectAdrr = () =>{
        this.openView("MerchantAddressAdd", {onPressSave:this.getAddress, AddressData:this.state.address, editorData:this.state.address});
    }

    getAddress = (data) =>{
        console.log('是没有渲染还是没有获取到呢？', data)
        this.setState({address:data}, ()=>{
            if(this.props.addressCallBack){
                this.props.addressCallBack(data)
            }
        });
    }

    backAddress = () =>{
        return this.state.address;
    }

    render() {
        var addr = this.state.address;
        var maddr = '';
        if(addr){
            var province = addr.provinceName ? addr.provinceName:"";
            var city = addr.cityName ? addr.cityName:"";
            var area = addr.areaName ?addr.areaName:"";
            var ad = addr.street ? addr.street:"";
            maddr = province+city+area+ad;

            var linknam = '';
            if(addr.linkman){
                linknam = addr.linkman.length>10?addr.linkman.substring(0,9)+'..':addr.linkman;
            }
        } else {
            maddr = this.props.address &&  this.props.address.address
        }
        var bErrorData = false;
        if (this.props.address && !this.state.address) {
            if (!this.props.address.provinceName || !this.props.address.cityName || !this.props.address.areaName || !this.props.address.street || !this.props.address.phone || !this.props.address.linkman
                || !this.props.address.cityCode || !this.props.address.areaCode || !this.props.address.provinceCode) {
                bErrorData = true;
            }
        }

        return (
            <TouchableOpacity onPress={press.onPress(this.selectAdrr)}>
                {
                    bErrorData ?
                        <View style={{width:Display.w1(270)}}>
                            <View style={[styles.line, styles.middle, {padding:Display.w1(15)}]}>
                                <TextView style={[styles.fontTitle16]}>请选择收货地址</TextView>
                            </View>
                        </View>
                        :
                        <View style={[styles.line, styles.middle, {padding:Display.w1(15)}]}>
                            <Image source={require("../img/home/locationIcon.png")} style={{width:Display.w1(19),height:Display.w1(19)}}></Image>
                            {
                                maddr ?
                                    <View style={[styles.line,styles.middle]}>
                                        <View style={{width:Display.w1(260), marginLeft:Display.w1(15)}}>
                                            <View style={[styles.line,styles.middle]}>
                                                <TextView numberOfLines={1} style={[styles.fontTitle16]}>{linknam}</TextView>
                                                <View style={{width:Display.w1(16)}}></View>
                                                <TextView style={[styles.fontNomal12]}>{addr.phone}</TextView>
                                            </View>
                                            <View style={{height:Display.w1(4)}}></View>
                                            <TextView numberOfLines={2}  style={[styles.fontDeep14]}>{maddr}</TextView>
                                        </View>
                                        <View style={{flex:1}}></View>
                                        <View style={{width:1,height:Display.w1(20),backgroundColor:'#eeeeee'}}></View>
                                        <TextView style={[styles.fontNomal14,{marginRight:Display.w1(15),marginLeft:Display.w1(15)}]}>修改</TextView>
                                    </View>
                                    :
                                    <View style={{width:Display.w1(270),marginLeft:Display.w1(15)}}>
                                        <View style={[styles.line,styles.middle]}>
                                            <TextView style={[styles.fontTitle16]}>请添加收货地址</TextView>
                                        </View>
                                    </View>
                            }
                        </View>
                }
            </TouchableOpacity>
        );
    }
};

export default SelectMineReceiveAddressView;