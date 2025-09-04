'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, TouchableOpacity, Dimensions, Image, DeviceEventEmitter} from 'react-native';

import Toast from "react-native-root-toast";
import Divider from "./component/Divider";
import Display from "./core/Display";
import styles from "./core/styles";
import api from "./core/api";
import NavView from './core/NavView';
import UserView from "./core/UserView";
import ButtonText from "./component/ButtonText";
import MultiView from "./component/multiview";
import TitleBar from "./component/TitleBar";
import TextView from "./component/TextView";
import TextInput from "./component/textinput";
import MySwtich from "./component/MySwtich"
import AddressView from './MineAddressView'
import util from "./core/util";

const {height, width} = Dimensions.get('window');
var dismissKeyboard = require('dismissKeyboard');

class NewAddress extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            linkman: '',
            phone: '',
            switchStatus1: 0,
            isDefault: 0,
            provinceName: '',
            provinceCode: '',
            cityName: '',
            cityCode: '',
            areaName: '',
            areaCode: '',
            PCityArea: '',
            XXAddress: '',
            editorId: '',
            status: "content",
            showReward: false,
        };

        this.title = '新增地址';
        var params = this.props.navigation.state.params;

        if (params && params.title != null && params.title != undefined) {
            this.title = params.title;
        }
        if (params && params.editorData != null && params.editorData != undefined) {

            this.state.editorId = params.editorData.id;
            this.state.linkman = params.editorData.linkman;
            this.state.phone = params.editorData.phone;
            this.state.provinceName = params.editorData.provinceName;
            this.state.provinceCode = params.editorData.provinceCode;
            this.state.cityName = params.editorData.cityName;
            this.state.cityCode = params.editorData.cityCode;
            this.state.areaName = params.editorData.areaName;
            this.state.areaCode = params.editorData.areaCode;
            this.state.XXAddress = params.editorData.address;
            this.state.switchStatus1 = params.editorData.isDefault;
            this.state.PCityArea = this.state.provinceName + this.state.cityName + this.state.areaName;
        }

        //收货地址配置数据
        this.Address = null;
        this.txAddress = null;
        if (params && params.Address != null && params.Address != undefined) {
            this.Address = params.Address;
        }else {
            api.load('shippingAddress01',this.historyData);
        }
        this.winHeight = height;
    }
    componentDidMount() {
        //添加默认省市区
        if(!this.state.areaCode){
            util.locationPCArea(this.locationCallBack)
        }

    }

    locationCallBack =(data)=>{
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
            if(txd && this.txAddress){
                d = util.txMapCheck(this.txAddress,txd);
                this.setState({
                    PCityArea: d.PCityArea ? d.PCityArea:this.state.PCityArea,
                    //XXAddress:d.XXAddress ? d.XXAddress : this.state.XXAddress,
                    provinceName: d.provinceName ? d.provinceName : this.state.provinceName,
                    provinceCode: d.provinceCode ? d.provinceCode : this.state.provinceCode,
                    cityName: d.cityName ? d.cityName : this.state.cityName,
                    cityCode: d.cityCode ? d.cityCode : this.state.cityCode,
                    areaName: d.areaName ? d.areaName : this.state.areaName,
                    areaCode: d.areaCode ? d.areaCode : this.state.areaCode,
                });
            }
            Toast.show('已经自动帮您定位到当前地区！', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        }
    }

    historyData  = (error, data) => {
        if (data && data['shipAddress'] && data['shipAddress'].length > 0){
            this.Address = data['shipAddress'];
            this.txAddress = data['txMapAddress'];
            this.setState({status:'content'});
        }else {
            api.citylistChildren(this.citylistChildrenSuccess, this.citylistChildrenError);
        }
    }

    citylistChildrenSuccess = (status, resultCode, message, data) => {
        if (data){
            let d = util.addressProvinceCityArea(data);
            if(d && d['shipAddress']){
                this.Address =  d['shipAddress'];
                this.txAddress = d['txMapAddress'];
            }
            this.setState({status:'content'});
        }
    }

    citylistChildrenError = (status, resultCode, message, data) => {
        // console.warn(data);
    }

    putonError = (status, resultCode, message, data) => {
        this.setState({status: "content"});
        Toast.show("上架失败!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    theOpen = () => {

        this.setState({isDefault: 1});
    };

    theDown = () => {

        this.setState({isDefault: 0});
    };

    logoutf = (error) => {
        this.setState({status: "content"});
        this.exitView();
    };

    saveAddressSuccess = (status, resultCode, message, data) => {
        DeviceEventEmitter.emit('Haddress', null);
        Toast.show('保存成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.logoutf();
    };

    saveAddressError = (status, resultCode, message, data) => {
        this.setState({status: "content"});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    showReward = (e) => {
        dismissKeyboard();
        this.setState({showReward: true});
    }

    deleteAddress = () => {

        this.setState({status: "loading"});
        api.customeraddresslistdelete(this.state.editorId, this.loadSuccess, this.loadError);

    }

    loadSuccess = (status, resultCode, message, data) => {
        Toast.show('删除成功！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status: "content"});
        DeviceEventEmitter.emit('Haddress', null);
        this.exitView();
    }
    loadError = (status, resultCode, message, data) => {
        Toast.show('删除失败失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status: 'content'});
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
            areaCode: areaCode
        });

    }

    dissmissFun = (e) => {
        this.setState({showReward: false});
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
            if(txd && this.txAddress){
                d = util.txMapCheck(this.txAddress,txd);
                this.setState({
                    PCityArea: d.PCityArea ? d.PCityArea:this.state.PCityArea,
                    XXAddress:d.XXAddress ? d.XXAddress : this.state.XXAddress,
                    provinceName: d.provinceName ? d.provinceName : this.state.provinceName,
                    provinceCode: d.provinceCode ? d.provinceCode : this.state.provinceCode,
                    cityName: d.cityName ? d.cityName : this.state.cityName,
                    cityCode: d.cityCode ? d.cityCode : this.state.cityCode,
                    areaName: d.areaName ? d.areaName : this.state.areaName,
                    areaCode: d.areaCode ? d.areaCode : this.state.areaCode,
                },()=>{
                    if(this.textAreaRef){
                        this.textAreaRef.setFocus();
                    }
                });
                Toast.show('记得修改您的详细门牌号哟！', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            }

        }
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

        if (this.state.XXAddress == '' || this.state.XXAddress.indexOf(" ") >= 0) {
            Toast.show("详细地址不能为空或详细地址不能带有空格！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (!util.isRealPhone(this.state.phone)) {
            Toast.show("请输入正确手机号码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        this.setState({status: "loading"});

        api.saveAddress(this.state.editorId, this.state.linkman, this.state.phone, this.state.provinceName, this.state.provinceCode, this.state.cityName, this.state.cityCode, this.state.areaName, this.state.areaCode, this.state.XXAddress, this.state.isDefault, this.saveAddressSuccess, this.saveAddressError);
    };

    forget = () => {
        this.openView('MineResetPassword');
    };
    _onLayout =(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
        if(this.winHeight < height){
            this.winHeight = height;
        }
    }
    renderContentView = () => {
        let rightView = <ButtonText label={'保存'} onPress={this.saveAddress}/>;
        return (
            <View onLayout={this._onLayout} style={{backgroundColor: '#f4f4f4', flex:1}}>
                <TitleBar leftView={this.getBackView()} titleView={this.title} rightView={rightView}/>
                <View style={[{backgroundColor: '#FFFFFF'}]}>
                    <View style={[styles.editLine, {paddingLeft:Display.w1(15), paddingRight:Display.w1(15), height:Display.w1(45)}]}>
                        <TextInput onChangeText={(content) => {
                            this.setState({linkman: content})
                        }}
                                   placeholder="收货人"
                                   placeholderTextColor={"#a0a0a0"}
                                   style={{flex:1, color: '#323232', fontSize:14}}
                                   autoFocus={true}
                                   value={this.state.linkman}
                                   secureTextEntry={false}/>
                    </View>
                    <Divider backgroundColor={"#f4f4f4"} height={0.8}/>
                    <View style={[styles.editLine, {paddingLeft:Display.w1(15), paddingRight:Display.w1(15), height:Display.w1(45)}]}>
                        <TextInput onChangeText={(content) => {
                            var re = /^[0-9]*$/;
                            let cont = util.removeEmpty(content);
                            if (re.test(cont)) {
                                this.setState({phone: cont});
                            }
                        }}
                                   keyboardType="numeric"
                                   placeholder="手机号码" placeholderTextColor={"#a0a0a0"}
                                   style={{flex:1, color: '#323232', fontSize:14}}
                                   value={this.state.phone}
                                   maxLength={15}
                                   secureTextEntry={false}/>
                    </View>
                    <Divider backgroundColor={"#f4f4f4"} height={0.8}/>
                    <TouchableOpacity style={[styles.editLine, {paddingLeft:Display.w1(15), marginRight:Display.w1(15), height:Display.w1(45)}]} onPress={this.showReward}>
                        <View style={[styles.flex, styles.center, {marginLeft:Display.w1(4.2),flexWrap: 'wrap'}]}>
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
                            <Image style={{tintColor:'#323232',resizeMode:'contain',width:Display.w1(18),height:Display.w1(18)}} source={require("./img/icon/icon_address.png")}></Image>
                            <TextView style={[styles.fontDeep14,{marginLeft:Display.w1(4)}]}>定位</TextView>
                        </TouchableOpacity>
                    </TouchableOpacity>
                    <Divider backgroundColor={"#f4f4f4"} height={0.8}/>
                    <View style={[styles.line, {paddingLeft:Display.w1(15), paddingRight:Display.w1(15), height:Display.w1(90)}]}>
                        <TextInput ref={(ref)=>{this.textAreaRef = ref;}} onChangeText={(content) => {
                            this.setState({XXAddress: content})
                        }}
                                   placeholder="详细地址" placeholderTextColor={"#a0a0a0"}
                                   style={[{flex:1, color: '#323232', fontSize:14}]}
                                   textAlignVertical={'top'}
                                   value={this.state.XXAddress}
                                   multiline={true}
                                   secureTextEntry={false}
                                   blurOnSubmit={true}
                        />
                    </View>
                    {/*<View style={{height:Display.w1(10)}}></View>*/}
                </View>
                <View style={[styles.editLine, {paddingLeft:Display.w1(15), paddingRight:Display.w1(15), height:Display.w1(45), backgroundColor: '#FFFFFF', marginTop:Display.w1(20)}]}>
                    <TextView style={{color:'#323232', fontSize: 14}}>设置为默认地址</TextView>
                    <View style={styles.flex}></View>
                    <MySwtich
                        checkedColor={global_mainColor.mainColor}
                        unCheckColor={'#c7c7c7'}
                        state={this.state.switchStatus1}
                        onCheckChangeListener={(isCheck) => {
                            if (isCheck) {
                                this.setState({switchStatus1: 1});
                                this.theOpen();
                            } else {
                                this.setState({switchStatus1: 0});
                                this.theDown();
                            }
                        }}
                    />
                </View>
                {
                    this.state.editorId ? <Divider backgroundColor={"#eee"} height={1}/> : null
                }
                {
                    this.state.editorId ?
                        <View style={[styles.editLine, {paddingLeft:Display.w1(15), paddingRight:Display.w1(15), height:Display.w1(45), backgroundColor: '#FFFFFF'}]}>
                            <TouchableOpacity onPress={this.deleteAddress}>
                                <TextView style={{color:'#ff130b', fontSize: 14}}>删除收货地址</TextView>
                            </TouchableOpacity>
                        </View> : null
                }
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
                                         dissmissFun={() => this.dissmissFun()} Address={this.Address}/>
                        </View> : null
                }
            </View>
        );
    };

    renderView = () => {
        return (
            // <AddressView/>
            <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
        );
    };

    render() {
        return (
            <UserView view={this.renderView}/>
        );
    }
}

export default NewAddress;
