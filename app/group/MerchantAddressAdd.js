'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, TouchableOpacity, Dimensions, Image} from 'react-native';

import Toast from "react-native-root-toast";
import Divider from "../component/Divider";
import Display from "../core/Display";
import styles from "../core/styles";
import api from "../core/api";
import NavView from '../core/NavView';
import UserView from "../core/UserView";
import ButtonText from "../component/ButtonText";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import TextInput from "../component/textinput";
import AddressView from '../MineAddressView'
import ArrowRight from "../component/ArrowRight";
import util from "../core/util";

const {height, width} = Dimensions.get('window');
var dismissKeyboard = require('dismissKeyboard');

class MerchantAddressAdd extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            linkman: '',
            phone: '',
            provinceName: '',
            provinceCode: '',
            cityName: '',
            cityCode: '',
            areaName: '',
            areaCode: '',
            PCityArea: '',//省市区拼接后的地址
            street: '',
            status: "content",
            showReward: false,
            AddressCode:[],     //所有省市区的code
            lat:0,
            lng:0,
        };

        var params = this.props.navigation.state.params;

        this.onPressSave = null;
        if (params && params.onPressSave != null && params.onPressSave != undefined) {
            this.onPressSave = params.onPressSave;
        }

        var address = '';
        if (params && params.editorData != null && params.editorData != undefined) {
            this.state.linkman = params.editorData.linkman;
            this.state.phone = params.editorData.phone;
            this.state.provinceName = params.editorData.provinceName;
            this.state.provinceCode = params.editorData.provinceCode;
            this.state.cityName = params.editorData.cityName;
            this.state.cityCode = params.editorData.cityCode;
            this.state.areaName = params.editorData.areaName;
            this.state.areaCode = params.editorData.areaCode;
            this.state.street = params.editorData.street;
            this.state.lat = params.editorData.lat;
            this.state.lng = params.editorData.lng;
            this.state.PCityArea = params.editorData.provinceName + params.editorData.cityName + params.editorData.areaName;
        }
        this.winHeight = height;
        this.txAddress = null;
        api.load('shippingAddress01',this.historyData);
    }

    historyData  = (error, data) => {
        if (data && data['shipAddress'] && data['shipAddress'].length > 0){
            let arr = data['shipAddress'];
            this.txAddress = data['txMapAddress'];
            this.setState({AddressCode:arr});
        }else {
            api.citylistChildren(this.citylistChildrenSuccess);
        }
    }

    citylistChildrenSuccess = (status, resultCode, message, data) => {
        if (data){
            let d = [];
            let txd = util.addressProvinceCityArea(data);
            if(txd && txd['shipAddress']){
                d =  txd['shipAddress'];
            }
            this.setState({AddressCode:d});
        }
    }

    showReward = (e) => {
        this.setState({showReward: true});
        dismissKeyboard();
    }

    closeReward = (area) => {

        var labelArr = [];
        var labelArrId = [];

        for (let item of area) {
            if (item && item.label) {
                labelArr.push(item.label);
            }

            if (item && item.value) {
                labelArrId.push(item.value);
            }
        }

        let provinceName = labelArr[0] ? labelArr[0] : '';
        let provinceCode = labelArrId[0] ? labelArrId[0] : '';

        let cityName = labelArr[1] ? labelArr[1] : '';
        let cityCode = labelArrId[1] ? labelArrId[1] : '';

        let areaName = labelArr[2] ? labelArr[2] : '';
        let areaCode = labelArrId[2] ? labelArrId[2] : '';


        let PCityArea = null;
        if (provinceName != null && cityName != null && areaName != null) {
            PCityArea = provinceName + cityName + areaName;
        } else if (cityName == null) {
            PCityArea = provinceName;
        } else if (areaName == null) {
            PCityArea = provinceName + cityName;
        }


        this.setState({
            PCityArea: PCityArea,
            showReward: false,
            provinceName: provinceName,
            provinceCode: provinceCode,
            cityName: cityName,
            cityCode: cityCode,
            areaName: areaName,
            areaCode: areaCode,
        });

    }

    addreeCallBack =(data)=>{
        if(data){
            let d ={};
            let txd = util.addressSortOut(data);
            if(!this.txAddress){
                if(api.d.shippingAddress01 && api.d.shippingAddress01['txMapAddress']){
                    this.txAddress = api.d.shippingAddress01['txMapAddress'];
                }else{
                    api.load('shippingAddress01',this.historyData);
                }
            }
            console.log(txd)
            if(txd && this.txAddress){
                d = util.txMapCheck(this.txAddress,txd);
                this.setState({
                    PCityArea: d.PCityArea || txd.PCityArea ||  this.state.PCityArea,
                    street: d.XXAddress || txd.XXAddress || this.state.street,
                    provinceName: d.provinceName || txd.provinceName || this.state.provinceName,
                    provinceCode: d.provinceCode || txd.provinceCode || this.state.provinceCode,
                    cityName: d.cityName || txd.cityName || this.state.cityName,
                    cityCode: d.cityCode || txd.cityCode ||  this.state.cityCode,
                    areaName: d.areaName || txd.areaName || this.state.areaName,
                    areaCode: d.areaCode || txd.areaCode || this.state.areaCode,
                    lat: d.lat || txd.lat || this.state.lat,
                    lng: d.lng || txd.lng || this.state.lng,

                },()=>{
                    if(this.textAreaRef){
                        this.textAreaRef.setFocus();
                    }
                });
            }
            Toast.show('记得修改您的详细门牌号哟！', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        }
    }

    dissmissFun = (e) => {
        this.setState({showReward: false});
    }

    saveAddress = () => {
        if (this.state.linkman == '' || this.state.linkman.indexOf(" ") >= 0) {
            Toast.show("请输入收货人姓名或收货人不能带有空格！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.linkman.length > 20) {
            Toast.show("收货人姓名不能超过20个字符！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.phone == '') {
            Toast.show("请输入11位手机号码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.provinceName == '' || this.state.provinceName == null) {
            Toast.show("请选择省！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.cityName == '' || this.state.cityName == null) {
            Toast.show("请选择市！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.areaName == '' || this.state.areaName == null) {
            Toast.show("请选择区！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.street == '' || this.state.street.indexOf(" ") >= 0) {
            Toast.show("详细地址不能为空或详细地址不能带有空格！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (!util.isRealPhone(this.state.phone)) {
            Toast.show("请输入正确手机号码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.onPressSave) {
            this.onPressSave({
                provinceName:this.state.provinceName,
                provinceCode:this.state.provinceCode,
                cityName:this.state.cityName,
                cityCode:this.state.cityCode,
                areaName:this.state.areaName,
                areaCode:this.state.areaCode,
                phone:this.state.phone,
                linkman:this.state.linkman,
                street:this.state.street,
                lat:this.state.lat,
                lng:this.state.lng,
            });
        }
        this.exitView();
    };
    _onLayout =(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
        if(this.winHeight < height){
            this.winHeight = height;
        }
    }
    renderContentView = () => {
        let rightView = <ButtonText label={'确定'} onPress={this.saveAddress}/>;

        return (
            <View style={{flex:1}} onLayout={this._onLayout}>
                <TitleBar leftView={this.getBackView()} titleView={'提货地址'} rightView={rightView}/>
                <View style={[{backgroundColor: '#FFFFFF'}]}>
                    <View style={[styles.editLine, {paddingLeft:Display.w1(15), paddingRight:Display.w1(15), height:Display.w1(45)}]}>
                        <TextInput onChangeText={(content) => {
                            this.setState({linkman: content})
                        }}
                                   placeholder="发货人"
                                   placeholderTextColor={"#a0a0a0"}
                                   style={{flex:1, color: '#323232', fontSize:14}}
                                   autoFocus={true}
                                   value={this.state.linkman}
                                   secureTextEntry={false}/>
                    </View>
                    <Divider backgroundColor={"#eee"} height={1}/>
                    <View style={[styles.editLine, {paddingLeft:Display.w1(15), paddingRight:Display.w1(15), height:Display.w1(45)}]}>
                        {/*<TextView style={styles.editHeader}>手机号码:</TextView>*/}
                        <TextInput onChangeText={(content) => {
                            var re = /^[0-9]*$/;
                            if (re.test(content)) {
                                this.setState({phone: content});
                            }
                        }}
                                   keyboardType="numeric"
                                   placeholder="手机号码" placeholderTextColor={"#a0a0a0"}
                                   style={{flex:1, color: '#323232', fontSize:14}}
                                   value={this.state.phone}
                                   maxLength={11}
                                   secureTextEntry={false}/>
                    </View>
                    <Divider backgroundColor={"#eee"} height={1}/>
                    <TouchableOpacity onPress={this.showReward} style={[styles.editLine, {paddingLeft:Display.w1(15), paddingRight:Display.w1(15), height:Display.w1(45)}]}>
                        <View style={[styles.flex, styles.center, {flexWrap: 'wrap'}]}>
                            {
                                !this.state.PCityArea ?
                                    <TextView style={{color: '#a0a0a0', fontSize:14}}>{'所在地区'}</TextView>
                                    :
                                    <TextView style={{color: '#323232', fontSize:14}}>{this.state.PCityArea}</TextView>
                            }
                        </View>
                        <TouchableOpacity onPress={()=>{
                            this.openView('LocationSelect',{callBack:this.addreeCallBack})
                        }} style={[styles.line,styles.middle,{height:Display.w1(45)}]}>
                            <Image style={{tintColor:'#323232',resizeMode:'contain',width:Display.w1(18),height:Display.w1(18)}} source={require("../img/icon/icon_address.png")}></Image>
                            <TextView style={[styles.fontDeep14,{marginLeft:Display.w1(4)}]}>定位</TextView>
                        </TouchableOpacity>
                    </TouchableOpacity>
                    <Divider backgroundColor={"#eee"} height={1}/>
                    <View style={[styles.line, {paddingLeft:Display.w1(15), paddingRight:Display.w1(15), height:Display.w1(90)}]}>
                        <TextInput ref={(ref)=>{this.textAreaRef = ref;}} onChangeText={(content) => {
                            this.setState({street: content})
                        }}
                                   placeholder="详细地址" placeholderTextColor={"#a0a0a0"}
                                   style={[{flex:1, color: '#323232', fontSize:14}]}
                                   textAlignVertical={'top'}
                                   value={this.state.street}
                                   multiline={true}
                                   secureTextEntry={false}
                                   blurOnSubmit={true}
                        />
                    </View>
                </View>
                {
                    this.state.showReward ?
                        <TouchableOpacity style={[styles.absolute, {
                            width: width,
                            height: this.winHeight / 2,
                            backgroundColor: '#000000',
                            opacity: 0.3
                        }]} onPress={this.dissmissFun}>
                        </TouchableOpacity>
                        : null
                }
                {
                    this.state.showReward ?
                        <View style={[styles.absolute, {marginTop: this.winHeight / 2, height: this.winHeight / 2, width: width}]}>
                            <AddressView commitFun={(area) => this.closeReward(area)}
                                         dissmissFun={() => this.dissmissFun()} Address={this.state.AddressCode}/>
                        </View> : null
                }
            </View>
        );
    };

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
        );
    };

    render() {
        return (
            <UserView view={this.renderView}/>
        );
    }
}

export default MerchantAddressAdd;
