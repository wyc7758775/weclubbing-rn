/**
 *
 */
import React, {PureComponent} from 'react';
import {DeviceEventEmitter, Image, ScrollView, TouchableOpacity, View} from "react-native";
import Display from "../../core/Display";
import PropTypes from 'prop-types';
import styles from "../../core/styles";
import TextView from "../../component/TextView";
import util from "../../core/util";
import ArrowRight from "../../component/ArrowRight";
import TextInput from "../../component/textinput";
import press from "../../core/press";
import api from "../../core/api";
import Toast from "react-native-root-toast";
import {connect} from "react-redux";
import constant from "../../core/constant";
import PopupWindow from "../../component/PopupWindow";
import AddressView from "../../MineAddressView";
import {logisticsChange, logisticsTemple} from "../redux/action/DetailDataAction";

/**
 * 商品详情的物流组件
 * 自动如果没有收货地址，快速填写名字电话，且自动定位省市区
 * 如果有收货地址，获取默认收货地址
 * 需要弹出选择省市区的组件
 * 监听登录，如果重新登录了，就刷新收货地址
 * 提交订单需要提交的参数
 * 加载本地地区参数
 *
 */
class ProductLogistics extends PureComponent<{}> {
    constructor(props) {
        super(props);
        this.state={
            linkman: api.d.user && api.d.user.nickname ? api.d.user.nickname : '',
            phone: api.d.user && api.d.user.phone ? api.d.user.phone : '',
            XXAddress: "",
            switchAdrrStatus: true,
            address: null,
            provinceCode: null,
            areaArrId:[],
            areaArr: [],
            showArea:false,
            logistics:null,
        }
    }

    componentDidMount(){
        //获取默认地址
        this.getAddrAndPayData();
        api.load('shippingAddress01', this.historyData);
        this.loginListener = DeviceEventEmitter.addListener("onLoginSuccess", this.loginDeal);
        this.props.onRef(this);
    }

    componentWillUnmount(): void {
        this.loginListener && this.loginListener.remove();
    }

    getCurrentAddress = () =>{
        return {
            linkman: this.state.linkman,
            phone: this.state.phone,
            XXAddress: this.state.XXAddress,
            address: this.state.address,
            provinceCode: this.state.provinceCode,
            areaArrId:this.state.areaArrId,
            areaArr:this.state.areaArr,
            logistics:this.state.logistics,
        }
    }
    static defaultProps = {
        data:null,
        selectPropertiesStr:'',
        logisticCheck:false,
    };

    props : {
        data:any,
        selectPropertiesStr:any,
        logisticCheck:any,
    };

    render() {
        if (!this.props.data) {
            return null;
        }
        var selectPropertiesStr = this.props.selectPropertiesStr;
        var isLogistic = this.bUserInputAddress();
        var isEmail = true;
        var logisticsFee = 0;
        var logisticsPrice = 0;
        var decribe = null;
        if (isLogistic) {
            var skus = null;
            if (this.props.data && this.props.data.product && this.props.data.product.skus && this.props.data.product.skus.length > 0) {
                skus = this.props.data.product.skus;
                for (var i = 0; i < skus.length; i++) {
                    if (skus[i].properties && skus[i].properties == selectPropertiesStr) {
                        skus = skus[i];
                        break;
                    }
                }
            }
            var logistics = util.logisticsCharging(this.state.logistics, this.state.provinceCode, this.state.buyNum, skus);
            if (logistics && logistics.logistic) {
                logisticsFee = util.fen2yuan(logistics.price);
                logisticsPrice = logistics.price;
                decribe = logistics.decribe;
            } else {
                isEmail = false;
            }
        }
        return (
            <View>
                {
                    isLogistic && !this.props.logisticCheck ?
                        <View style={{backgroundColor: '#FFFFFF', paddingHorizontal: Display.w1(12)}}>
                            <View style={[styles.line, styles.middle]}>
                                <View style={[styles.flex,styles.line, styles.middle,{height:Display.w1(40)}]}>
                                    <TextView style={{fontSize: 14, color: "#323232"}}>收货地址</TextView>
                                </View>
                                {
                                    this.state.address ?
                                        <TouchableOpacity onPress={this.selectAdrr} style={[styles.line, styles.middle]}>
                                            <TextView style={{fontSize: 14, color: "#323232"}}>地址管理</TextView>
                                            <Image
                                                style={{
                                                    width:Display.w1(12),
                                                    height:Display.w1(12),
                                                    tintColor:'#808080'}}
                                                source={require("../img/icon_forward.png")}
                                            ></Image>
                                        </TouchableOpacity> : null
                                }
                            </View>
                            {
                                this.state.address ?
                                    <TouchableOpacity onPress={this.selectAdrr}>
                                        <View style={[styles.line, styles.middle, {marginTop: Display.w1(12)}]}>
                                            <TextView
                                                style={{fontWeight:'500',fontSize: 14, color: "#323232", maxWidth: Display.w1(220)}}
                                                numberOfLines={1}>{this.state.linkman}</TextView>
                                            <TextView
                                                style={{fontWeight:'500',fontSize: 14, color: "#323232", marginLeft:Display.w1(4),maxWidth: Display.w1(140)}}
                                                numberOfLines={1}>{this.state.phone}</TextView>
                                        </View>
                                        <View style={{marginTop: Display.w1(4)}}>
                                            <TextView style={[styles.fontDeep14]}
                                                      numberOfLines={2}>{this.state.PCityArea + this.state.XXAddress}</TextView>
                                        </View>
                                        {
                                            !isEmail && this.state.provinceCode ?
                                                <TextView style={[styles.fontRed12, {
                                                    paddingTop: Display.w1(6),
                                                    paddingBottom: Display.w1(6)
                                                }]}>无法配送至收货地址所在地区</TextView> : null
                                        }
                                        <View style={{height: Display.w1(15)}}/>
                                    </TouchableOpacity>
                                    :
                                    <View>
                                        <View style={[styles.line, styles.middle, {height: Display.w1(40)}]}>
                                            <TextView style={styles.fontDeep14}>姓名</TextView>
                                            <View style={styles.flex}/>
                                            <TextInput onChangeText={(content) => {
                                                this.setState({linkman: content})
                                            }}
                                                       placeholder="填写姓名"
                                                       style={[{
                                                           textAlign: 'right',
                                                           width: Display.w1(200),
                                                           fontSize: 14,
                                                           color: '#323232'
                                                       }]}
                                                       value={this.state.linkman}
                                                       secureTextEntry={false}/>
                                        </View>
                                        <View style={[styles.line, styles.middle, {height: Display.w1(40)}]}>
                                            <TextView style={styles.fontDeep14}>手机号</TextView>
                                            <View style={styles.flex}/>
                                            <TextInput onChangeText={(content) => {
                                                //限制数字形式
                                                var re = /^[0-9]*$/;
                                                if (re.test(content)) {
                                                    this.setState({phone: content});
                                                }
                                            }}
                                                       keyboardType="numeric"
                                                       placeholder="填写手机号码"
                                                       style={[{
                                                           textAlign: 'right',
                                                           width: Display.w1(200),
                                                           fontSize: 14,
                                                           color: '#323232'
                                                       }]}
                                                       value={this.state.phone}
                                                       maxLength={11}
                                                       secureTextEntry={false}/>
                                        </View>
                                        <TouchableOpacity onPress={press.onPress(this.showArea, true)}
                                                          style={[styles.line, styles.middle, {height: Display.w1(40)}]}>
                                            <TextView style={styles.fontDeep14}>省 市 区</TextView>
                                            <View style={styles.flex}/>
                                            <View style={[styles.line, styles.middle]}>
                                                <View style={[styles.middle]}>
                                                    <TextView
                                                        style={[styles.fontSize14, {color: this.state.PCityArea == "" ? '#a0a0a0' : "#323232"}]}>{this.state.PCityArea == "" ? "" : this.state.PCityArea}</TextView>
                                                </View>
                                                <View style={{width: Display.w1(16)}}></View>
                                                <TouchableOpacity onPress={() => {
                                                    DeviceEventEmitter.emit('NavView', {func: 'navigate', name: "LocationSelect", options: {callBack: this.addressCallBack}});
                                                }} style={[styles.line, styles.middle, {height: Display.w1(45)}]}>
                                                    <Image style={{
                                                        tintColor: '#323232',
                                                        resizeMode: 'contain',
                                                        width: Display.w1(18),
                                                        height: Display.w1(18)
                                                    }} source={require("../../img/icon/icon_address.png")}></Image>
                                                    <TextView
                                                        style={[styles.fontDeep14, {marginLeft: Display.w1(4)}]}>定位</TextView>
                                                </TouchableOpacity>
                                            </View>

                                        </TouchableOpacity>
                                        <View style={[styles.line, styles.middle, {height: Display.w1(40)}]}>
                                            <TextView style={styles.fontDeep14}>详细地址</TextView>
                                            <View style={styles.flex}/>
                                            <TextInput ref={(ref) => {
                                                this.textAreaRef = ref;
                                            }} onChangeText={(content) => {
                                                this.setState({XXAddress: content})
                                            }}
                                                       placeholder="填写详细地址"
                                                       style={[{
                                                           textAlign: 'right',
                                                           width: Display.w1(290),
                                                           fontSize: 14,
                                                           color: '#323232'
                                                       }]}
                                                       value={this.state.XXAddress}
                                                       multiline={true}
                                                       secureTextEntry={false}
                                                       blurOnSubmit={true}
                                            />

                                        </View>
                                        {
                                            !isEmail && this.state.provinceCode ?
                                                <TextView style={[styles.fontRed12, {
                                                    paddingTop: Display.w1(6),
                                                    paddingBottom: Display.w1(6)
                                                }]}>无法配送至收货地址所在地区</TextView> : null
                                        }
                                        <View style={[styles.line, styles.middle, {
                                            height: Display.w1(40),
                                            backgroundColor: '#FFFFFF'
                                        }]}>
                                            <Image style={{width: Display.w1(20), height: Display.w1(20)}}
                                                   source={require('../../img/merchant/dotSelect.png')}></Image>
                                            <TextView
                                                style={[styles.fontNomal12, {marginLeft: Display.w1(6)}]}>记录并保存到"我的收货地址"</TextView>
                                        </View>
                                    </View>
                            }

                        </View> : null
                }

                <PopupWindow visible={this.state.showArea} mOpacity={1}
                             backgroundColor="#40404030">
                    <View style={[styles.absolute, {width: constant.WINDOW.width, height: constant.WINDOW.height / 2,bottom: 0}]}>
                        <AddressView commitFun={(area) => this.closeReward(area)}
                                     dissmissFun={() => {
                                         this.setState({showArea: false})
                                     }} Address={this.state.Address}/>
                    </View>
                </PopupWindow>
            </View>
        );
    }

    //判断用户是否需要填地址
    bUserInputAddress = () => {
        if (this.props.data && this.props.data.product && this.props.data.product.typeCode == "logistics") {
            if (this.props.data.addressType == 'user') {
                return true;
            } else if (this.props.data.addressType === null) {
                //问题数据，暂时按user处理
                return true;
            }
        }
        return false;
    }
    //监听登录
    loginDeal = (e) => {
        if (api.d.user && this.bUserInputAddress()) {
            api.customer_address_default(this.getAddressSuccess, this.getAddressError);
        }

    }
    //订单数据请求
    getAddrAndPayData = () => {
        //请求默认地址，或者收货地址
        if (api.d.user && this.props.data && this.props.data.product && this.bUserInputAddress()) {
            api.customer_address_default(this.getAddressSuccess, this.getAddressError);
        }
    }

    //收货地址begin////////////////////////////////////////////////////////////////////////
    //选择收货地址
    selectAdrr = () => {
        if (this.videoRef) {
            this.videoRef.pause();
        }
        DeviceEventEmitter.emit('NavView', {func: 'navigate', name: "MineAddress", options: {getAddress: this.getAddress}});
    }
    getAddress = (data) => {
        if (data) {
            this.setState({address: data, provinceCode: data.provinceCode});
            this.setAdrress(data);
            this.dispatchAddress(data);
            if (data && data.provinceCode) {
                this.checkLogisticsInfo(data.provinceCode);
            }

        }
    }
    getAddressSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({address: data, provinceCode: data.provinceCode});
            this.setAdrress(data);
            this.dispatchAddress(data);
            if (data && data.provinceCode) {
                this.checkLogisticsInfo(data.provinceCode);
            }
        } else {
            if (api.d.user && api.d.user.nickname) {
                this.setState({linkman: api.d.user.nickname})
            }
            if (api.d.user && api.d.user.phone) {
                this.setState({phone: api.d.user.phone})
            }
            util.locationPCArea(this.ereaCallBack);
        }
    }
    getAddressError = (status, resultCode, message, data) => {
        this.setState({status: "content"});
    }

    //获取物流信息
    checkLogisticsInfoSuccess = (status, resultCode, message, logisticsData) => {
        if (logisticsData) {
            this.setState({logistics: logisticsData});
            let { dispatch, data } = this.props;
            if (data && data.product && data.product.code) {
                let params = {};
                params.data = logisticsData;
                params.code = data.product.code;
                dispatch(logisticsTemple(params));
            }
        }
    }
    checkLogisticsInfoError = (status, resultCode, message, data) => {
        if (data) {
            this.setState({logistics: null});
        }
    }
    //判断当前地址的配送情况
    checkLogisticsInfo = (provinceCodes) => {
        //产品code是否存在
        if (this.props.data && this.props.data.product && this.props.data.product.code && provinceCodes) {
            var codes = JSON.stringify([provinceCodes]);
            api.logisics_temple_info(this.props.data.product.code, codes, this.checkLogisticsInfoSuccess, this.checkLogisticsInfoError);
        }

    }
    //赋值
    setAdrress = (data) => {
        if (data) {
            var linkman = data.linkman ? data.linkman : "";
            var phone = data.phone ? data.phone : "";
            var address = data.address ? data.address : "";
            var provinceName = data.provinceName ? data.provinceName : "";
            var cityName = data.cityName ? data.cityName : "";
            var areaName = data.areaName ? data.areaName : "";
            var city = provinceName + cityName + areaName;
            this.setState({linkman: linkman, phone: phone, PCityArea: city, XXAddress: address});
        }
    }

    dispatchAddress = (data) => {
        if (data) {
            let {dispatch, AddressChangeFunc} = this.props;
            let params = {};
            params.provinceCode = data.provinceCode ? data.provinceCode : "";
            dispatch(logisticsChange(params));
            AddressChangeFunc && AddressChangeFunc(data);
        }
    }

    ///显示区域选择
    showArea = (t) => {
        this.setState({showArea: t});
    }


    //默认选中地区
    ereaCallBack = (data) => {
        let d = {};
        let txd = util.addressSortOut(data);
        if (txd && this.txMapData) {
            d = util.txMapCheck(this.txMapData, txd);
            let arrId = [];
            let arrName = [];
            if (d.provinceCode && d.cityCode && d.areaCode) {
                arrId.push(d.provinceCode);
                arrId.push(d.cityCode);
                arrId.push(d.areaCode);
                arrName.push(d.provinceName);
                arrName.push(d.cityName);
                arrName.push(d.areaName);
                this.setState({
                    PCityArea: d.PCityArea ? d.PCityArea : this.state.PCityArea,
                    areaArr: arrName,
                    areaArrId: arrId,
                    provinceCode: d.provinceCode,
                    //XXAddress:d.XXAddress,
                }, () => {
                    this.checkLogisticsInfo(this.state.provinceCode);
                });
            }

        }
    }

    //地图选择地址
    addressCallBack = (data) => {
        //this.txMapData
        let d = {};
        let txd = util.addressSortOut(data);
        if (txd && this.txMapData) {
            d = util.txMapCheck(this.txMapData, txd);
            let arrId = [];
            let arrName = [];
            if (d.provinceCode && d.cityCode && d.areaCode) {
                arrId.push(d.provinceCode);
                arrId.push(d.cityCode);
                arrId.push(d.areaCode);
                arrName.push(d.provinceName);
                arrName.push(d.cityName);
                arrName.push(d.areaName);

                this.dispatchAddress({provinceCode:d.provinceCode});
                this.setState({
                    PCityArea: d.PCityArea ? d.PCityArea : this.state.PCityArea,
                    areaArr: arrName,
                    areaArrId: arrId,
                    provinceCode: d.provinceCode,
                    XXAddress: d.XXAddress,
                }, () => {
                    this.checkLogisticsInfo(this.state.provinceCode);
                    if (this.textAreaRef) {
                        this.textAreaRef.setFocus();
                    }
                });
                Toast.show('记得修改您的详细门牌号哟！', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            }

        }
    }
    //确定选择地区后赋值
    closeReward = (area) => {
        var labelArr = [];
        var labelArrId = [];
        for (let item of area) {
            labelArr.push(item.label);
            labelArrId.push(item.value);
        }
        this.state.areaArr = labelArr;
        this.state.areaArrId = labelArrId;
        this.state.provinceCode = labelArrId && labelArrId[0] ? labelArrId[0] : null;

        let PCityArea = null;
        if (labelArr[0] != null && labelArr[1] != null && labelArr[2] != null) {
            PCityArea = labelArr[0] + "-" + labelArr[1] + "-" + labelArr[2];
        } else if (labelArr[1] == null) {
            PCityArea = labelArr[0];
        } else if (labelArr[2] == null) {
            PCityArea = labelArr[0] + "-" + labelArr[1];
        }
        this.setState({PCityArea: PCityArea});

        this.setState({showArea: false});

        if (labelArrId && labelArrId[0]) {
            this.checkLogisticsInfo(labelArrId[0]);
        }

    }


    //提交地址
    saveAddress = () => {
        var provinceCode = "";
        var cityCode = "";
        var areaCode = "";
        if (this.state.areaArrId && this.state.areaArrId.length > 0) {
            provinceCode = this.state.areaArrId[0] ? this.state.areaArrId[0] : "";
            cityCode = this.state.areaArrId[1] ? this.state.areaArrId[1] : "";
            areaCode = this.state.areaArrId[2] ? this.state.areaArrId[2] : "";
        }
        var provinceName = "";
        var cityName = "";
        var areaName = "";
        if (this.state.areaArr && this.state.areaArr.length > 0) {
            provinceName = this.state.areaArr[0] ? this.state.areaArr[0] : "";
            cityName = this.state.areaArr[1] ? this.state.areaArr[1] : "";
            areaName = this.state.areaArr[2] ? this.state.areaArr[2] : "";
        }

        if (this.state.linkman == '') {
            Toast.show("请输入收货人姓名！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (this.state.phone == '') {
            Toast.show("请输入11位手机号码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (provinceName == '' || provinceName == null) {
            Toast.show("请选择省！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (cityName == '' || cityName == null) {
            Toast.show("请选择市！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (areaName == '' || areaName == null) {
            Toast.show("请选择区！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.XXAddress == '') {
            Toast.show("请输入详细地址！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (!util.isRealPhone(this.state.phone)) {
            Toast.show("请输入正确手机号码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        this.setState({status: "loading"});
        api.saveAddress("", this.state.linkman, this.state.phone, provinceName, provinceCode, cityName, cityCode, areaName, areaCode, this.state.XXAddress, 1, this.saveAddressSuccess, this.saveAddressError);
    };
    saveAddressSuccess = (status, resultCode, message, data) => {
        api.customer_address_default(this.addAddressSuccess, this.getAddressError);
    };

    saveAddressError = (status, resultCode, message, data) => {
        this.setState({status: "content"});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    addAddressSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({address: data});
            this.setAdrress(data);
            this.dispatchAddress(data);
            this.newAddress = data;
            this.submitOrder();
        }
    }


    ///////收货地址处理end
    historyData = (error, data) => {
        if (data && data['shipAddress'] && data['shipAddress'].length > 0) {
            let arr = data['shipAddress'];
            this.txMapData = data['txMapAddress'];
            this.setState({Address: arr});
        } else {
            api.citylistChildren(this.citylistChildrenSuccess, this.citylistChildrenError);
        }
    }


    citylistChildrenSuccess = (status, resultCode, message, data) => {
        if (data) {
            let d = [];
            let txd = util.addressProvinceCityArea(data);
            if (txd && txd['shipAddress']) {
                d = txd['shipAddress'];
                this.txMapData = txd['txMapAddress'];
            }
            this.setState({Address: d});
        }
    }

    citylistChildrenError = (status, resultCode, message, data) => {
    }
}


const mapStateToProps = (state) => {
    const {LogisticsReducer} = state
    return {
        logisticsReducer:LogisticsReducer
    }
}
export default  connect(mapStateToProps)(ProductLogistics);
