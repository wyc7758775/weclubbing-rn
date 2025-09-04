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
class LogisticsSelectAddress extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            address: null,
            data: [],
        };
    }

    componentDidUpdate() {
    }

    static defaultProps = {
        address: null,//活动data
        addressCallBack: null,
        tips:'请添加收货地址'
    };

    props: {
        address: any,
        addressCallBack: any,
        tips:any,
    };

    getAddressSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({ address: data });
            if (this.props.addressCallBack) {
                this.props.addressCallBack(data);
            }
        }
    }
    getAddressError = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
    }

    componentDidMount() {
        if (api.d.user) {
            api.customer_address_default(this.getAddressSuccess, this.getAddressError);
        }
    }

    componentWillUnmount() {
    }

    selectAdrr = () => {
        this.openView("MineAddress", { getAddress: this.getAddress });
    }
    getAddress = (data) => {
        this.setState({ address: data });
        if (this.props.addressCallBack) {
            this.props.addressCallBack(data);
        }
    }

    backAddress = () => {
        return this.state.address;
    }

    render() {

        var addr = this.state.address;
        var maddr = '';
        if (addr) {
            var province = addr.provinceName ? addr.provinceName : "";
            var city = addr.cityName ? addr.cityName : "";
            var area = addr.areaName ? addr.areaName : "";
            var ad = addr.address ? addr.address : "";
            maddr = province + city + area + ad;

            var linknam = '';
            if (addr.linkman) {
                linknam = addr.linkman.length > 10 ? addr.linkman.substring(0, 9) + '..' : addr.linkman;
            }
        }
        return (
            <TouchableOpacity 
                onPress={press.onPress(this.selectAdrr)} 
                style={[styles.line, styles.middle, { backgroundColor: '#ffffff', borderRadius: 12, paddingRight: Display.w1(16), paddingLeft: Display.w1(16), marginRight: Display.w1(16), marginLeft: Display.w1(16), paddingVertical: Display.w1(16) }]}>
                <Image source={require("../img/all_normal_location.png")} style={{ width: Display.w1(19), height: Display.w1(19) }}></Image>
                {
                    addr ?
                        <View style={[styles.line, styles.middle]}>
                            <View style={{ width: Display.w1(260), marginLeft: Display.w1(14) }}>
                                { this.userInfoView({linkman: linknam, phone: addr.phone}) }
                                { this.addressView({address: maddr}) }
                            </View>
                            <View style={{ flex: 1 }}></View>
                            <View style={{ marginRight: Display.w1(15) }}>
                                <ArrowRight stroke={'#37424D'} />
                            </View>
                            {/*<TextView style={[styles.fontNomal14,{marginRight:Display.w1(15),marginLeft:Display.w1(15)}]}>修改</TextView>*/}
                        </View> :
                        <View style={{ width: Display.w1(270), marginLeft: Display.w1(15) }}>
                            <View style={[styles.line, styles.middle]}>
                                <TextView style={[styles.fontTitle16]}>{this.props.tips}</TextView>
                            </View>
                        </View>
                }
            </TouchableOpacity>
        );
    }
    userInfoView = ({linkman, phone}) => {
        const comStyles = {
            fontSize: 14,
            color: '#37424D',
            fontWeight: '600'
        }
        return (
            <View style={[styles.line, styles.middle]}>
                <TextView style={[comStyles, { marginRight: Display.w1(8) }]}>
                    {linkman}
                </TextView>
                <TextView style={[comStyles]}>
                    {phone}
                </TextView>
            </View>
        )
    }
    addressView = ({address}) => {
        return (
            <TextView style={{fontSize: 12, color: '#37424D', marginTop: Display.w1(8)}}>
                { address }
            </TextView>
        )
    }
};

export default LogisticsSelectAddress;