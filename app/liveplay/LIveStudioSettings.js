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
    TouchableOpacity,
    NativeModules,
    FlatList,
    RefreshControl,
    Image,
    Dimensions,
    AlertIOS,
    Alert,
    Clipboard
} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import api from "../core/api";
import NavView from '../core/NavView';

import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import ButtonSubmit from "../component/ButtonSubmit";
import ImageEditor from "../component/ImageEditor";
import TextView from "../component/TextView";
import constant from "../core/constant";
import Display from "../core/Display";
import MineNickName from "../MineNickName";
import * as OpenNativeModule from "../OpenNativeModule";
import ActionPrompt
    from "../component/ActionPrompt";
import ActionBar
    from "../component/ActionBar";
import MySwtich
    from "../component/MySwtich";
import AlertPopups
    from "../component/AlertPopups";
import press
    from "../core/press";
import liveApi
    from "./service";
import ArrowRight
    from "../component/ArrowRight";
import PopupWindow
    from "../component/PopupWindow";
import DropDownMenu
    from "../component/DropDownMenu";
import netConnect
    from "../for_push_server/netConnect";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

const NetNativeModule = NativeModules.NetNativeModule;
var MessageModules = NativeModules.CalendarManager;
class LIveStudioSettings extends NavView {

    constructor(props) {
        super(props);

        this.chatroomData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.chatroomData)
        {
            this.chatroomData = this.props.navigation.state.params.chatroomData;
        }

        let merchantCode = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantCode)
        {
            merchantCode = this.props.navigation.state.params.merchantCode;
        }

        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }

        let isPrivate = 0;
        if (this.chatroomData && this.chatroomData.isPrivate) {
            isPrivate =  parseInt(this.chatroomData.isPrivate);
        }

        let cardThrough = 0;
        if (this.chatroomData && this.chatroomData.cardThrough) {
            cardThrough =  parseInt(this.chatroomData.cardThrough);
        }

        let showPassword = this.chatroomData && this.chatroomData.isPrivate && this.chatroomData.isPrivate == 1 ? true : false;
        let Password = this.chatroomData && this.chatroomData.password ? this.chatroomData.password : '';
        this.state = {
            status:"content",
            isPrivate:isPrivate,
            cardThrough:cardThrough,
            showPassword:showPassword,
            Password:Password,
            bShowCusNameInput:false,
            merchantCode:merchantCode,
            auditText:'',
            showPopup:false,
            SoundSettingList:api.d.LivePushRoomSoundSettingList,
        };
        this.inputTxt = Password;
    }

    componentDidMount() {
        this.requestStatus(this.state.merchantCode);
    }


    componentWillUnmount(){

    }

    requestStatus = (code) =>{
        let params = {
            merchantCode:code ? code : '',
            type:'liveApplyClerk',
            code:'live.apply.clerk'
        }
        liveApi.bizMerchantConfigValueGet(params,(status, resultCode, message, data) => {
            if (data && data.value){
                if (parseInt(data.value) == 1) {
                    this.setState({auditText:'直接通过'});
                }else {
                    this.setState({auditText:'需要审核'});
                }
            }
        });
    }

    //音效设置开关
    openSoundSetting = (open) => {
        if (this.state.SoundSettingList && this.state.SoundSettingList.length > 0) {
            for (var i = 0; i < this.state.SoundSettingList.length; i++) {
                var item = this.state.SoundSettingList[i];
                if (open) {
                    item.value = 1;
                }else {
                    item.value = 0;
                }
            }
            api.save('LivePushRoomSoundSettingList', this.state.SoundSettingList);
            this.setState({SoundSettingList:this.state.SoundSettingList});
        }
    }

    onPressSoundSet = (name) => {
        for (var i = 0; i < this.state.SoundSettingList.length; i++) {
            var item = this.state.SoundSettingList[i];
            if (name === item.name) {
                item.value = item.value ? 0 : 1;
                break;
            }
        }
        api.save('LivePushRoomSoundSettingList', this.state.SoundSettingList);
        this.setState({SoundSettingList:this.state.SoundSettingList});
    }

    openPassword  = () => {
        this.setState({bShowCusNameInput:true});
    }

    downPassword  = () => {
        let params = {
            chatroomId:this.chatroomData.id,
            isPrivate:0,
        };
        console.warn(params)
        api.setChatroomPrivate(params, this.downChatroomPrivateSuccess, this.downChatroomPrivateError);
    }

    downChatroomPrivateSuccess = (status, resultCode, message, data)=> {
        DeviceEventEmitter.emit('ChangeLivePassword',null);
        this.setState({bShowCusNameInput:false,isPrivate:0},()=>{
            Toast.show('关闭成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        });
    }

    downChatroomPrivateError = (status, resultCode, message, data)=> {
        console.warn(status, resultCode, message, data);
        this.setState({bShowCusNameInput:false,isPrivate:1},()=>{
            Toast.show('关闭失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        });
    }

    opencardThrough = (type) => {
        // 名片申请
        if (type == 1){
            // 自动通过
            this.clerkSet(1);
            this.setState({cardThrough:1});
        } else {
            // 需要审核
            this.clerkSet(2);
            this.setState({cardThrough:0});
        }
    }

    clerkSet = (value) =>{
        let params = {
            merchantCode:this.state.merchantCode,
            type:'liveApplyClerk',
            code:'live.apply.clerk',
            value:value,
        }
        liveApi.bizMerchantConfigValueSet(params,(status, resultCode, message, data) => {
            // 通知直播间切换状态
            this.sendNotification({value:value},'checkSwitch');
        });
    }

    sendNotification = (data,msgType)=>{
        if(data){
            //监听消息
            let content=data;
            content.typeCode = msgType;
            content.groupId=this.chatroomData.id;
            //console.warn('content===' +content+"=id="+this.state.chatroomData.chatroomId);
            if (Platform.OS === 'android') {
                NetNativeModule.broadcastMsg(this.chatroomData.id,JSON.stringify(content),null);
            }else{
                let msgtext = {'type':4,'groupId':this.chatroomData.id,userid:api.d.user.id,text:JSON.stringify(content)};
                let jsonStr = JSON.stringify(msgtext);
                netConnect.sendmsg(jsonStr,2);
            }
        }
    }

    administrator = (type) => {
        this.openView("LiveManagementListView",{chatroomData:this.chatroomData,type:type});
    }

    check_validate = (val) => {
        //定义正则表达式部分
        if(val === "" || val ==null){
            return false;
        }
        if(!isNaN(val)){
            //对于空数组和只有一个数值成员的数组或全是数字组成的字符串，isNaN返回false，例如：‘123‘、[]、[2]、[‘123‘],isNaN返回false,
            //所以如果不需要val包含这些特殊情况，则这个判断改写为if(!isNaN(val) && typeof val === ‘number‘ )
            let result = (val.toString()).indexOf(".");
            if(result != -1) {
                return false;
            } else {
                return true;
            }
        } else{
            return false;
        }
    }

    btnChoose = (text) => {

        if (text && text != ''){
            this.inputTxt = text;
            let boolNum = this.check_validate(text);
            if (boolNum){
                if (text.length >= 3 && text.length <= 6) {
                    let params = {
                        chatroomId:this.chatroomData.id,
                        isPrivate:1,
                        password:text,
                    };
                    api.setChatroomPrivate(params, this.setChatroomPrivateSuccess, this.setChatroomPrivateError);
                }else {
                    Toast.show('密码必须大于等于三位数，小于等于六位数', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            } else {
                Toast.show('密码只能由3～6位纯数字构成', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }

        } else {
            Toast.show('密码不能为空', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }

    }

    cancelShowInput = () => {
        this.setState({bShowCusNameInput:false});
    }

    setChatroomPrivateSuccess = (status, resultCode, message, data)=> {
        DeviceEventEmitter.emit('ChangeLivePassword',null);
        this.setState({bShowCusNameInput:false,isPrivate:1,Password:this.inputTxt},()=>{
            Toast.show('设置成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        });
    }

    setChatroomPrivateError = (status, resultCode, message, data)=> {
        this.setState({bShowCusNameInput:false,isPrivate:0},()=>{
            Toast.show('关闭失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        });
    }

    renderContentView = () => {

        var isOpenSound = false;
        var SoundSettingArr = [];
        if (this.state.SoundSettingList && this.state.SoundSettingList.length > 0) {
            for (var i = 0; i < this.state.SoundSettingList.length; i++) {
                var item = this.state.SoundSettingList[i];
                if (item.value) {
                    isOpenSound = true;
                }
                SoundSettingArr.push(
                    <TouchableOpacity key={'index'+i} style={[styles.middle,styles.line,{paddingHorizontal:16, width:constant.WINDOW.width, height:48, backgroundColor:'#f6f6f6'}]} onPress={press.onPress(this.onPressSoundSet, item.name)}>
                        {
                            item.value ?
                                <Image style={{width:20, height:20}} source={require('../img/huanxinIM/CheckboxChoice.png')}/>
                                :
                                <Image style={{width:20, height:20}} source={require('../img/huanxinIM/Checkbox.png')}/>
                        }
                        <TextView style={[{fontSize:16, color:'#37424d', marginLeft:8}]}>{item.name}</TextView>
                    </TouchableOpacity>
                );
            }
        }

        let menuArr = ['需要审核','直接通过'];

        return (
            <View onLayout={this._onLayout} style={[styles.container,{backgroundColor:'#ffffff'}]}>
                <TitleBar leftView={this.getBackView()} titleView={'设置'}/>
                <View>
                    <View style={{width:constant.WINDOW.width, height: 12, backgroundColor: "#f8f8f8"}}></View>
                    {/*<View style={{width:constant.WINDOW.width,height:0.5,backgroundColor:'#eeeeee',marginLeft:16}}></View>*/}
                    {/*<View style={[styles.center,{backgroundColor:'#ffffff',height:Display.w1(160)}]}>*/}
                    {/*    <ActionPrompt  padding ={15} imageWidth ={Display.w1(70)} imageHeight ={Display.w1(70)} title="个性设置" onPress={()=>{*/}
                    {/*        Toast.show('拼命开发中，敬请期待！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});*/}
                    {/*    }} />*/}
                    {/*</View>*/}
                    {/*<View style={{width:constant.WINDOW.width,height:0.5,backgroundColor:'#eeeeee',marginLeft:16}}></View>*/}
                    {
                        this.state.SoundSettingList ?
                            <View>
                                <View style={[styles.middle,styles.line,styles.padding16,{width:constant.WINDOW.width,backgroundColor:'#ffffff'}]}>
                                    <TextView style={[{fontSize:16, color:'#323232'}]}>音效设置</TextView>
                                    <View style={styles.flex}/>
                                    <MySwtich
                                        checkedColor={global_mainColor.mainColor}
                                        unCheckColor={'#e6e6e6'}
                                        borderColor={'#e6e6e6'}
                                        state={isOpenSound}
                                        onCheckChangeListener={(open)=>{
                                            this.openSoundSetting(open);
                                        }}
                                    />
                                </View>
                                <View style={{height:1, backgroundColor:'#eeeeee', marginLeft:16, width:'100%'}}/>
                                {
                                    isOpenSound ?
                                        SoundSettingArr
                                        :null
                                }
                            </View>
                            :null
                    }
                    <View style={[styles.middle,styles.line,styles.padding16,{width:constant.WINDOW.width,backgroundColor:'#ffffff'}]}>
                        <TextView style={[{fontSize:16, color:'#323232'}]}>私密房间</TextView>
                        <View style={styles.flex}></View>
                        <MySwtich
                            checkedColor={global_mainColor.mainColor}
                            unCheckColor={'#e6e6e6'}
                            borderColor={'#e6e6e6'}
                            state={this.state.isPrivate}
                            onCheckChangeListener={(isCheck)=>{
                                if (isCheck){
                                    this.openPassword();
                                }else{
                                    this.downPassword();
                                }
                            }}
                        />
                    </View>
                    {
                        this.state.isPrivate == 1 ?
                            <View style={[styles.middle,styles.line,{width: constant.WINDOW.width, height:Display.w1(60), backgroundColor: "#f6f6f6"}]}>
                                <View style={[styles.center,{width:Display.w1(236), height:Display.w1(32),marginLeft:Display.w1(16), borderRadius: 2, backgroundColor: "#ffffff"}]}>
                                    <TextView style={[styles.fontTitle14,{color:'#323232',marginLeft:5}]}>{this.state.Password}</TextView>
                                </View>
                                <View style={styles.flex}/>

                                <TouchableOpacity style={[styles.centerView,{
                                    width: Display.w1(36),
                                    height: Display.w1(20),
                                    borderRadius: Display.w1(10),
                                    borderStyle: "solid",
                                    borderWidth: 1,
                                    borderColor: global_mainColor.mainColor,
                                    marginRight:Display.w1(16)
                                }]} onPress={press.onPress(()=>{
                                    if (this.state.Password){
                                        Clipboard.setString(this.state.Password);
                                        Toast.show('复制成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                                    }
                                })}>
                                    <TextView style={[{fontFamily: "PingFang SC", fontSize:12, color: global_mainColor.mainColor}]}>复制</TextView>
                                </TouchableOpacity>

                                <TouchableOpacity style={[styles.centerView,{
                                    width: Display.w1(36),
                                    height: Display.w1(20),
                                    borderRadius: Display.w1(10),
                                    borderStyle: "solid",
                                    borderWidth: 1,
                                    borderColor: global_mainColor.mainColor,
                                    marginRight:Display.w1(16)
                                }]} onPress={press.onPress(()=>{
                                        this.setState({bShowCusNameInput:true});
                                })}>
                                    <TextView style={[{fontFamily: "PingFang SC", fontSize:12, color: global_mainColor.mainColor}]}>修改</TextView>
                                </TouchableOpacity>
                            </View> : null
                    }
                    <View style={{height:1, backgroundColor:'#eeeeee', marginLeft:16, width:'100%'}}/>
                    {/*<View style={[styles.middle,styles.line,styles.padding16,{width:constant.WINDOW.width,backgroundColor:'#ffffff'}]}>*/}
                    {/*    <TextView style={[{fontSize:16, color:'#323232'}]}>名片申请需要自动通过</TextView>*/}
                    {/*    <View style={styles.flex}></View>*/}
                    {/*    <MySwtich*/}
                    {/*        checkedColor={global_mainColor.mainColor}*/}
                    {/*        unCheckColor={'#e6e6e6'}*/}
                    {/*        borderColor={'#e6e6e6'}*/}
                    {/*        state={this.state.cardThrough}*/}
                    {/*        onCheckChangeListener={(isCheck)=>{*/}
                    {/*            if (isCheck){*/}
                    {/*                this.opencardThrough(1);*/}
                    {/*            }else{*/}
                    {/*                this.opencardThrough(0);*/}
                    {/*            }*/}
                    {/*        }}*/}
                    {/*    />*/}
                    {/*</View>*/}

                    {/*<TouchableOpacity style={[styles.line,styles.middle,{backgroundColor:"#ffffff",paddingLeft:Display.w1(15),paddingRight:Display.w1(15),height:Display.w1(48)}]} onPress={()=>{this.setState({showPopup:true})}}>*/}
                    {/*    <View style={{flex:1}}>*/}
                    {/*        <TextView style={[styles.fontDeep14]}>名片申请设置</TextView>*/}
                    {/*    </View>*/}
                    {/*    <View style={[styles.line,styles.middle]}>*/}
                    {/*        <TextView style={[styles.fontDeep14,{color:'#A0A0A0',marginRight:7}]}>{this.state.auditText}</TextView>*/}
                    {/*        <ArrowRight stroke={"#cdcdcd"} width={Display.w1(7)} height={Display.w1(12)}></ArrowRight>*/}
                    {/*    </View>*/}
                    {/*</TouchableOpacity>*/}
                    {/*<View style={{height:1, backgroundColor:'#eeeeee', marginLeft:16, width:'100%'}}/>*/}
                    {/*<View style={{width:constant.WINDOW.width,height:0.5,backgroundColor:'#eeeeee',marginLeft:16}}></View>*/}

                    {/*<View>*/}
                    {/*    <View style={{width:constant.WINDOW.width,height:0.5,backgroundColor:'#eeeeee',marginLeft:16}}></View>*/}
                    {/*    <View style={[styles.center,{backgroundColor:'#ffffff',height:Display.w1(160)}]}>*/}
                    {/*        <ActionPrompt  padding ={15} imageWidth ={Display.w1(70)} imageHeight ={Display.w1(70)}  title="海报编辑" onPress={()=>{*/}
                    {/*            Toast.show('拼命开发中，敬请期待！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});*/}
                    {/*        }} />*/}
                    {/*    </View>*/}
                    {/*</View>*/}
                    {/*<View style={{width:constant.WINDOW.width,height:10,backgroundColor:'#f4f4f4'}}></View>*/}
                </View>
                {this.state.bShowCusNameInput ? <AlertPopups showoPopup={this.state.bShowCusNameInput} title={'密码设置'} placeholder={this.state.Password ? this.state.Password  : '请输入0~6位密码'} cancelButton={this.cancelShowInput} maxLength={6} confirmButton={this.btnChoose}/> : null}
                {
                    this.state.showPopup ?
                        <PopupWindow visible={this.state.showPopup} mOpacity={1}
                                     backgroundColor="#40404030" onClose={()=>{this.setState({showPopup: false})}}>
                            <View style={[styles.absolute, {width:constant.WINDOW.width, bottom: 0}]}>
                                <DropDownMenu callback={(num)=>{
                                    this.opencardThrough(num);
                                    let text = menuArr[num];
                                    this.setState({auditText: text,showPopup:false});
                                }} mText={menuArr} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        :null
                }
            </View>
        );
    };

    render = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

}


export default LIveStudioSettings;
