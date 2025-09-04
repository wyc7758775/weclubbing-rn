'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    DeviceEventEmitter,
    Platform,
    ScrollView,
    TouchableOpacity,
    Image,
    Dimensions,
    NativeModules,
    PermissionsAndroid
} from 'react-native';

import Toast from "react-native-root-toast";
import RNMediaPicker from "react-native-media-picker";

import styles from "../core/styles";
import api from "../core/api";
import NavView from '../core/NavView';
import press from '../core/press';

import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import TextInput from "../component/textinput";
import MySwtich from "../component/MySwtich"

import UserView from "../core/UserView";
import Display from "../core/Display";
import ArrowRight from "../component/ArrowRight";
import ModelAlert from "../component/ModelAlert";
import PayPasswordPopup from "../component/PayPasswordPopup";
import PayPasswordErrorPopup from "../component/PayPasswordErrorPopup";

import BankCardCamera from "./BankCardCamera";
import util
    from "../core/util";
import AuthcIdentityCard from "../Identity/AuthcIdentityCard";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

/**
 * 新增对公银行卡
 */
class BankCardNewCompany extends NavView {

    constructor(props) {
        super(props);

        this.bIsEdit = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.bIsEdit){
            this.bIsEdit = this.props.navigation.state.params.bIsEdit;
        }

        this.editData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.editData){
            this.editData = this.props.navigation.state.params.editData;
        }

        this.editOnPress = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.editOnPress){
            this.editOnPress = this.props.navigation.state.params.editOnPress;
        }
        this.showTitle = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.showTitle){
            this.showTitle = this.props.navigation.state.params.showTitle;
        }
        this.state = {
            status:'content',
            username:this.bIsEdit && this.editData ? this.editData.name : '',
            bankCard:this.bIsEdit && this.editData ? this.editData.bankCard : '',
            phone:this.bIsEdit && this.editData ? this.editData.phone : '',
            bankCode:this.bIsEdit && this.editData ? this.editData.bankCode : '',
            bankName:this.bIsEdit && this.editData ? this.editData.bankName : '',
            bank:'',
            cardType:'person',  //现在绑卡不能绑对公账号
            scanType:'',        //当前识别的卡类型 bankCard, idCard
            switchStatus:0,
            showTitle:this.showTitle,
        };

        this.lastInputBankCardText = this.state.bankCard;

    }

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    isCardNo(card)
    {
        // 身份证号码为15位或者18位，15位时全为数字，18位前17位为数字，最后一位是校验位，可能为数字或字符X
        var reg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
        if(reg.test(card) === false) {
            Toast.show("身份证输入不合法", {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
            return false;
        }
        return true
    }

    btnSure = () => {
        var bankCard = this.state.bankCard.replace(/[^0-9]*/g,'');

        if (this.state.username.length == 0) {
            Toast.show('公司名称不能为空', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
            return;
        }
        if (bankCard.length == 0) {
            Toast.show('银行卡卡号不能为空', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
            return;
        }
        if (this.state.bankCode.length == 0) {
            Toast.show('银联号不能为空', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.bankName.length == 0) {
            Toast.show('银行名称不能为空', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.phone.length == 0) {
            Toast.show('手机号不能为空', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
            return;
        }

        if(!util.isRealPhone(this.state.phone)){
            Toast.show("请输入正确手机号码！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if(this.passwordPopup){
            if(this.passwordPopup){
                this.passwordPopup.InputPassWordOnly();
                //this.passwordPopup.CheckBeforeTrading(0);
            }
        }else{
            Toast.show('支付密码验证出错', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    bankerCardSaveSuccess = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('rechargeReload', 'success');

        if (this.bIsEdit && this.editOnPress) {
            this.editData.name = this.state.username;
            this.editData.bankCard = this.state.bankCard;
            this.editData.phone = this.state.phone;
            this.editData.bankCode = this.state.bankCode;
            this.editOnPress(this.editData);
        }
        this.exitView();
        this.setState({status:'content'});
    }

    bankerCardSaveError = (status, resultCode, message, data) => {
        if (resultCode == 'not_idcard_error' || resultCode == 'user_error') {
            if (this.alertRef) {
                this.alertRef.show({description:message, onPressSure: () => {
                        this.openView('AuthcIdentityCard');
                    }, sureText: '前去认证'});
            }
        }

        Toast.show(message, {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    }

    setBankCardNum = (content) => {
        // var changeWord = '';
        // var bIsBack = false;
        // //判断是否是回退
        // if (this.lastInputBankCardText.length > content.length){
        //     // var length = Math.min(this.state.bankCard.length, this.lastInputBankCardText.length);
        //     // for (var i = 0; i < this.lastInputBankCardText.length; i++) {
        //     //     if (i >= this.state.bankCard.length) {
        //     //         changeWord = this.lastInputBankCardText[i];
        //     //         break;
        //     //     } else if (this.state.bankCard[i] !== this.lastInputBankCardText[i]) {
        //     //
        //     //     }
        //     // }
        // }

        var count = 0;
        var bankCard = content.replace(/[^0-9]*/g,'');
        var str = '';
        for (var i = 0; i < bankCard.length; i++) {
            if (count == 4) {
                str += ' ' + bankCard[i];
                count = 1;
            }else {
                str += bankCard[i];
                count++;
            }
        }
        this.setState({bankCard:str});
    }

    selectBankItem = (data) => {
        if (data) {
            this.setState({bankName:data.name, bankCode:data.code, bank:data.bank});
        }
    }

    btnScanCard1 = async (type) => {

        if(Platform.OS == "android"){
            //判断是否获取了权限
            const granted = await PermissionsAndroid.requestMultiple([
                PermissionsAndroid.PERMISSIONS.CAMERA,
                PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
                PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
            ])
            if(granted['android.permission.READ_EXTERNAL_STORAGE'] != PermissionsAndroid.RESULTS.GRANTED || granted['android.permission.WRITE_EXTERNAL_STORAGE'] != PermissionsAndroid.RESULTS.GRANTED || granted['android.permission.CAMERA'] != PermissionsAndroid.RESULTS.GRANTED){
                util.AlertDialog("相机和存储权限被禁止","请在-应用设置-权限-中，开启相机权限，否则无法使用该功能",()=>{
                    NativeModules.OpenSettings.openNetworkSettings(data => {
                    })
                },()=>{
                })
            } else {
                if (type == 'bankCard') {
                    this.setState({ scanType:type});
                    this.openView('BankCardCamera', {onPress:this.uploadCardImg});
                }else if (type == 'idCard') {
                    this.setState({scanType:type});
                    this.openView('IdCardCamera', {onPress:this.uploadCardImg});
                }
            }
        }else{
            // 继续运行其它代码
            if (type == 'bankCard') {
                this.setState({ scanType:type});
                this.openView('BankCardCamera', {onPress:this.uploadCardImg});
            }else if (type == 'idCard') {
                this.setState({scanType:type});
                this.openView('IdCardCamera', {onPress:this.uploadCardImg});
            }
        }
    }

    uploadCardImg = (path) => {
        if (path) {
            let wi = 1920;
            let hi = 885;

            this.setState({status:'loading', scanType:this.state.scanType});
            api.uploadImages([path], 'merchant/bank', wi, hi, this.editMediaSuccess, this.editMediaError);
        }
    }

    btnScanCard = (type) => {
        if(this.state.status == "loading")return;
        let wi = 1920;
        let hi = 885;

        let w = screenW;
        let h = Math.floor(w * hi / wi);
        RNMediaPicker.showImagePicker({
            count: 1,
            isCamera: true,
            isCrop: false,
            CropW: wi,
            CropH: hi,
            isGif: false,
            showCropCircle: false,
            circleCropRadius: 0,
            showCropFrame: true,
            showCropGrid: false,
            quality: 90
        }, (err, files) => {
            if(!err && files.length > 0) {
                var list = [];
                for(var i = 0; i<files.length; i++){
                    list.push(files[i].uri);
                }
                this.setState({status:'loading', scanType:type});
                api.uploadImages(list, 'merchant/bank', wi, hi, this.editMediaSuccess, this.editMediaError);
            }
        });
    }

    getUrl = (data) => {
        if (data.oss) {
            return data.oss;
        } else {
            return data.url;
        }
    };

    editMediaSuccess = (status, resultCode, message, data) => {
        var arr = [];
        if (data) {
            for(var i = 0; i < data.length ; i ++) {
                arr.push(this.getUrl(data[i]));
            }
            if (arr.length > 0) {
                if (this.state.scanType == 'bankCard') {
                    api.scanBankCard(arr[0], this.scanBankCardSuccess, this.scanBankCardError);
                }else if (this.state.scanType == 'idCard') {
                    api.scanIdCard(arr[0], 'face', this.scanIdCardSuccess, this.scanIdCardError);
                }else {
                    this.setState({status:'content', scanType:''});
                }
            }
        }
    };

    editMediaError = (status, resultCode, message, data) => {
        this.setState({status:'content', scanType:''});
        Toast.show('编辑错误！' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    scanBankCardSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setBankCardNum(data.card_num);
        }
        this.setState({status:'content', scanType:''});
    };

    scanBankCardError = (status, resultCode, message, data) => {
        this.setState({status:'content', scanType:''});
        if (resultCode == 'api_error') {
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else {
            Toast.show('编辑错误！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    };

    scanIdCardSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({idCard:data.num, username:data.name});
        }
        this.setState({status:'content', scanType:''});
    };

    scanIdCardError = (status, resultCode, message, data) => {
        this.setState({status:'content', scanType:''});
        if (resultCode == 'api_error') {
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else {
            Toast.show('编辑错误！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    };

    //密码部分
    checkPinSuccess=(pin)=>{
        var bankCard = this.state.bankCard.replace(/[^0-9]*/g,'');

        var RemoteBankCard = {};
        RemoteBankCard.merchantCode = api.d.user.merchantCode;
        RemoteBankCard.name = this.state.username;
        RemoteBankCard.bankCode = this.state.bankCode;
        RemoteBankCard.bankCard = bankCard;
        //RemoteBankCard.bank = this.state.bankName;
        RemoteBankCard.phone = this.state.phone;
        RemoteBankCard.bankName = this.state.bankName;
        RemoteBankCard.isDefault = this.state.switchStatus;
        RemoteBankCard.isCompany = 1;
        if (this.bIsEdit && this.editData) {
            RemoteBankCard.id = this.editData.id;
        }
        this.setState({status:'loading'});
        console.log(JSON.stringify(RemoteBankCard))
        api.bankerCard_save_company(RemoteBankCard, this.bankerCardSaveSuccess, this.bankerCardSaveError);
    }

    showPswErrPopup = () => {
        if (this.passwordErrorPopup){
            this.passwordErrorPopup.showPopup();
        }
    }

    getCusPswMidView = () => {
        return (
            <View style={[styles.centerView, {width:'100%' ,height:Display.w1(140)}]}>
                <TextView style={{fontSize:20, color:'#323232'}}>绑定银行卡</TextView>
                <TextView style={{fontSize:16, color:'#323232', marginTop:Display.w1(25)}}>请输入支付密码验证身份</TextView>
            </View>
        );
    }

    renderContentView = () => {
        return (
            <View style={styles.container}>
                {
                    this.state.showTitle ?
                        <TitleBar leftView={this.getBackView()} titleView={this.bIsEdit ? "修改银行卡" : "添加银行卡"}/>:null
                }

                <ScrollView>
                    <View style={{height:Display.w1(45)}}>
                        <View style={[styles.line, styles.middle, styles.flex, {marginLeft:Display.w1(15), marginRight:Display.w1(15)}]}>
                            <TextView style={{fontSize:16, color:'#323232'}}>银行卡</TextView>
                            <TextInput onChangeText={this.setBankCardNum}
                                       placeholder="银行卡卡号"
                                       placeholderTextColor={"#a0a0a0"}
                                       keyboardType="numeric"
                                       maxLength={23}
                                       style={[{flex:1, marginLeft:Display.w1(15), textAlign:'right', fontSize: 16, color:'#323232',}]}
                                       value={this.state.bankCard}/>
                            <TouchableOpacity onPress={press.onPress(Platform.OS === 'android' ? this.btnScanCard1 : this.btnScanCard, 'bankCard')}>
                                <Image source={require('../img/scan.png')} style={[{marginLeft:Display.w1(15), width:Display.w1(20), height:Display.w1(20), tintColor:'#323232'}]}/>
                            </TouchableOpacity>
                        </View>
                        <View style={{height:1, width:Display.w1(360), marginLeft:Display.w1(15), backgroundColor:'#eee'}}/>
                    </View>
                    {/*<View style={{height:Display.w1(45)}}>*/}
                    {/*<View style={[styles.line, styles.middle, styles.flex, {marginLeft:Display.w1(15), marginRight:Display.w1(15)}]}>*/}
                    {/*<TextView style={{fontSize:16, color:'#323232'}}>银行卡类型</TextView>*/}
                    {/*<View style={styles.flex}/>*/}
                    {/*<TouchableOpacity style={[styles.line, styles.middle]} onPress={press.onPress( ()=>{this.setState({cardType:'company'});} )}>*/}
                    {/*{*/}
                    {/*this.state.cardType == 'company' ?*/}
                    {/*<Image style={{width:Display.w1(12), height:Display.w1(12)}} source={require('../img/icon/select.png')}/>*/}
                    {/*:*/}
                    {/*<View style={{width:Display.w1(12), height:Display.w1(12), borderWidth:1, borderRadius:Display.w1(6), borderColor:'#a0a0a0'}}/>*/}
                    {/*}*/}
                    {/*<TextView style={{marginLeft:Display.w1(10), fontSize:12, color:'#323232'}}>企业对公</TextView>*/}
                    {/*</TouchableOpacity>*/}
                    {/*<TouchableOpacity style={[styles.line, styles.middle, {marginLeft:Display.w1(20)}]} onPress={press.onPress( ()=>{this.setState({cardType:'person'});} )}>*/}
                    {/*{*/}
                    {/*this.state.cardType == 'person' ?*/}
                    {/*<Image style={{width:Display.w1(12), height:Display.w1(12)}} source={require('../img/icon/select.png')}/>*/}
                    {/*:*/}
                    {/*<View style={{width:Display.w1(12), height:Display.w1(12), borderWidth:1, borderRadius:Display.w1(6), borderColor:'#a0a0a0'}}/>*/}
                    {/*}*/}
                    {/*<TextView style={{marginLeft:Display.w1(10), fontSize:12, color:'#323232'}}>个人</TextView>*/}
                    {/*</TouchableOpacity>*/}
                    {/*</View>*/}
                    {/*<View style={{height:1, width:Display.w1(360), marginLeft:Display.w1(15), backgroundColor:'#eee'}}/>*/}
                    {/*</View>*/}
                    <View style={{height:Display.w1(45)}}>
                        <View style={[styles.line, styles.middle, styles.flex, {marginLeft:Display.w1(15), marginRight:Display.w1(15)}]}>
                            <TextView style={{fontSize:16, color:'#323232'}}>公司名称</TextView>
                            <TextInput onChangeText={(content) => { this.setState({username: content}) }}
                                       placeholder="公司名称"
                                       placeholderTextColor={"#a0a0a0"}
                                       maxLength={100}
                                       style={[{flex:1, marginLeft:Display.w1(15), textAlign:'right', fontSize: 16, color:'#323232',}]}
                                       value={this.state.username}/>

                            {/*<TouchableOpacity onPress={press.onPress(Platform.OS === 'android' ? this.btnScanCard1 : this.btnScanCard, 'idCard')}>*/}

                            {/*    <Image source={require('../img/scan.png')} style={[{marginLeft:Display.w1(15), width:Display.w1(20), height:Display.w1(20), tintColor:'#323232'}]}/>*/}
                            {/*</TouchableOpacity>*/}
                        </View>
                        <View style={{height:1, width:Display.w1(360), marginLeft:Display.w1(15), backgroundColor:'#eee'}}/>
                    </View>
                    <View style={{height:Display.w1(45)}}>
                        <View style={[styles.line, styles.middle, styles.flex, {marginLeft:Display.w1(15), marginRight:Display.w1(15)}]}>
                            <TextView style={{fontSize:16, color:'#323232'}}>银联号</TextView>
                            <TextInput onChangeText={(content) => { this.setState({bankCode: content}) }}
                                       placeholder="银联号"
                                       placeholderTextColor={"#a0a0a0"}
                                       style={[{flex:1, marginLeft:Display.w1(15), textAlign:'right', fontSize: 16, color:'#323232',}]}
                                       value={this.state.bankCode}/>
                        </View>
                        <View style={{height:1, width:Display.w1(360), marginLeft:Display.w1(15), backgroundColor:'#eee'}}/>
                    </View>

                    <View style={{height:Display.w1(45)}}>
                        <View style={[styles.line, styles.middle, styles.flex, {marginLeft:Display.w1(15), marginRight:Display.w1(15)}]}>
                            <TextView style={{fontSize:16, color:'#323232'}}>银行名称</TextView>
                            <TextInput onChangeText={(content) => { this.setState({bankName: content}) }}
                                       placeholder="银行名称"
                                       placeholderTextColor={"#a0a0a0"}
                                       style={[{flex:1, marginLeft:Display.w1(15), textAlign:'right', fontSize: 16, color:'#323232',}]}
                                       value={this.state.bankName}/>
                        </View>
                        <View style={{height:1, width:Display.w1(360), marginLeft:Display.w1(15), backgroundColor:'#eee'}}/>
                    </View>
                    {/*{*/}
                    {/*this.state.cardType == 'company' ?*/}
                    {/*<TouchableOpacity style={{height:Display.w1(45)}} onPress={press.onPress( ()=>{this.openView('BankCardInfoCitys', {onPress:this.selectBankItem})} )}>*/}
                    {/*<View style={[styles.line, styles.middle, styles.flex, {marginLeft:Display.w1(15), marginRight:Display.w1(15)}]}>*/}
                    {/*<TextView style={{fontSize:16, color:'#323232'}}>银行卡信息</TextView>*/}
                    {/*<View style={styles.flex}/>*/}
                    {/*<TextView style={{fontSize:16, color:'#323232', textAlign:'right', width:Display.w1(230), marginRight:Display.w1(15)}} ellipsizeMode={"tail"} numberOfLines={1}>{this.state.bankName}</TextView>*/}
                    {/*<ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#a0a0a0'}/>*/}
                    {/*</View>*/}
                    {/*<View style={{height:1, width:Display.w1(360), marginLeft:Display.w1(15), backgroundColor:'#eee'}}/>*/}
                    {/*</TouchableOpacity>*/}
                    {/*:*/}
                    {/*<View style={{height:Display.w1(45)}}>*/}
                    {/*<View style={[styles.line, styles.middle, styles.flex, {marginLeft:Display.w1(15), marginRight:Display.w1(15)}]}>*/}
                    {/*<TextView style={{fontSize:16, color:'#323232'}}>身份证号</TextView>*/}
                    {/*<TextInput onChangeText={(content) => { this.setState({idCard: content}) }}*/}
                    {/*placeholder="身份证号"*/}
                    {/*placeholderTextColor={"#a0a0a0"}*/}
                    {/*keyboardType="numeric"*/}
                    {/*style={[{flex:1, marginLeft:Display.w1(15), textAlign:'right', fontSize: 16, color:'#323232',}]}*/}
                    {/*value={this.state.idCard}/>*/}
                    {/*</View>*/}
                    {/*<View style={{height:1, width:Display.w1(360), marginLeft:Display.w1(15), backgroundColor:'#eee'}}/>*/}
                    {/*</View>*/}
                    {/*}*/}
                    <View style={{height:Display.w1(45)}}>
                        <View style={[styles.line, styles.middle, styles.flex, {marginLeft:Display.w1(15), marginRight:Display.w1(15)}]}>
                            <TextView style={{fontSize:16, color:'#ff130b'}}>银行预留的手机号</TextView>
                            <TextInput onChangeText={(content) => { this.setState({phone: content}) }}
                                       placeholder="请输入银行预留的手机号"
                                       placeholderTextColor={"#a0a0a0"}
                                       keyboardType="numeric"
                                       maxLength={11}
                                       style={[{flex:1, marginLeft:Display.w1(15), textAlign:'right', fontSize: 16, color:'#323232',}]}
                                       value={this.state.phone}/>
                        </View>
                        <View style={{height:1, width:'100%', backgroundColor:'#eee'}}/>
                    </View>
                    <View style={{height:Display.w1(45)}}>
                        <View style={[styles.line, styles.middle, styles.flex, {marginLeft:Display.w1(15), marginRight:Display.w1(15)}]}>
                            <TextView style={{fontSize:16, color:'#323232'}}>{'设置默认银行卡'}</TextView>
                            <View style={styles.flex}/>
                            <MySwtich
                                checkedColor={global_mainColor.mainColor}
                                unCheckColor={'#c7c7c7'}
                                buttonWidth={Display.w1(48)}
                                buttonHeight={Display.w1(14)*2}
                                borderRadius={Display.w1(14)}
                                borderWidth={0}
                                marginLeft={0}
                                state={this.state.switchStatus}
                                onCheckChangeListener={(isCheck)=>{
                                    if (isCheck){
                                        this.setState({switchStatus:1});
                                    }else{
                                        this.setState({switchStatus:0});
                                    }
                                }}
                            />
                        </View>
                    </View>
                    <View style={[styles.centerView, {marginTop:Display.w1(45), width:'100%'}]}>
                        <TouchableOpacity style={[styles.centerView, {width:Display.w1(345), height:Display.w1(45), borderRadius:Display.w1(30), backgroundColor:global_mainColor.mainColor}]}
                                          onPress={press.onPress(this.btnSure)}
                        >
                            <TextView style={{fontSize:16, color:'#fff'}}>确定</TextView>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
                <View style={[styles.absolute, {width: screenW}]}>
                    <PayPasswordPopup
                        ref={(ref)=>{
                            this.passwordPopup=ref;
                        }}
                        onPressSetState={ (state)=>{ this.setState({status:state}) } }
                        onPressCheckPinSuccess={this.checkPinSuccess}
                        onPressPswErr={this.showPswErrPopup}
                        middleView={this.getCusPswMidView()}
                        scenesRouteName={'WalletBankCardNew'}
                    />
                </View>
                <View style={[styles.absolute, {width: screenW}]}>
                    <PayPasswordErrorPopup
                        ref={(ref)=>{
                            this.passwordErrorPopup=ref;
                        }}
                        onPressAngain={()=>{
                            this.showPswErrPopup();
                            this.passwordPopup.touchOnPress();
                        }}
                        onPressReset={()=>{
                            this.showPswErrPopup();
                            this.openView("MineResetPayPassword");
                        }}
                    />
                </View>
                <ModelAlert ref={(ref) => {
                    this.alertRef = ref;
                }} title={'提示'} backgroundColor={'#00000080'}/>
            </View>
        );
    };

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
export default BankCardNewCompany;
