'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    DeviceEventEmitter,
    NativeModules,
    Platform,
    TouchableOpacity
} from 'react-native';

import Toast from "react-native-root-toast";
import * as OpenNativeModule from "./OpenNativeModule";
import press from "./core/press";
import api from "./core/api";
import styles from "./core/styles";
import storage from "./core/storage";
import NavView from './core/NavView';

import MultiView from "./component/multiview";
import TitleBar from "./component/TitleBar";
import ActionBar from "./component/ActionBar";
import Divider from "./component/Divider";
import ButtonSubmit from "./component/ButtonSubmit";
import Display from "./core/Display";
import constant from "./core/constant";
//import AnalyticsUtil from './AnalyticsUtil'
import HelpVersion from "./HelpVersion";
import PopupTips from "./component/PopupTips";
import TextView from "./component/TextView";
import ArrowRight from "./component/ArrowRight";
import IndustryConstant from "./industry/IndustryConstant";
import operaFile
    from "./huanxinim/operaFile";
var MessageModules = NativeModules.CalendarManager;
class Setting extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
        };
    }

    logoutFunc = (error) => {
        if(error){
            this.setState({ status:"content"});
            Toast.show("退出登录失败！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        } else {
            //AnalyticsUtil.onEvent('pop');
            api.d.userTagListAll = null;
            DeviceEventEmitter.emit('Logout', null);
            this.exitView();
            DeviceEventEmitter.emit('NavView', {func: 'navigate', name: "Login", options: null});
        }
    };

    logout = () => {
        // 必须先退出环信登陆，再清空数据
        if (api.d.user && api.d.user.id) {
            // 强制退出环信IM
            api.HuanXinImUserDisconnect(api.d.user.id,this.HuanXinImUserDisconnectSuccess, this.HuanXinImUserDisconnectError);
        }

        this.setState({status:"content"});
        api.logout(this.logoutFunc);
    };

    clear = () => {
        //清除所有缓存图片
         //operaFile.getClearAll();
        this.setState({ status:"loading"});
        setTimeout(this.cleard, 1000);
    };
    //注销
    cancel = () => {
        if(this.tipNotice){
            this.tipNotice.show("账户注销提醒",
                "账户注销包含账户所有发布的商品、订单、留言及平台所有包含个人信息将注销并不可恢复,是否注销?",
                "坚持注销",
                "取消",
                ()=>{
                    this.tipNotice.close();
                },
                ()=>{
                    this.tipNotice.close();
                    Toast.show("注销成功！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                    //this.setState({status:'loading'});
                    //api.logisics_delete(this.delData.code,this.deleteSuccess,this.deleteError);
                });
        }
    };

    cleard = () =>{
        storage.unlink(storage.cache).then(() => {
            this.setState({ status:"content"});
            Toast.show("清除缓存成功！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }).catch((err) => {
            this.setState({ status:"content"});
            Toast.show("清除缓存失败！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        });
    }

    btnSetPayPassword=()=>{
        this.setState({status:'loading'});
        api.personalHavePin(this.checkPinExistSuccess, this.checkPinExistError);
    }
    checkPinExistSuccess=(status, resultCode, message, data)=>{
        this.setState({status:"content"});
        if (data == false){
            //无密码
            this.openViewAuto('PayPasswordSet');
        }else{
            //有密码
            this.openViewAuto('PayPasswordSet', {isChangePsw:true});
        }
    }

    HuanXinImUserDisconnectSuccess = (status, resultCode, message, data)=>{

        if (Platform.OS === 'ios') {
            // 本地也要退出
            MessageModules.LoggedOutCallback((error, events) => {})
        }else{
            OpenNativeModule.imLogOut();
        }
        this.setState({status:"content"});
        // this.setState({status:"content"});
        // api.logout(this.logoutFunc);

    }

    HuanXinImUserDisconnectError = (status, resultCode, message, data)=>{
        this.setState({status:"content"});
        api.logout(this.logoutFunc);
    }

    checkPinExistError=(status, resultCode, message, data)=>{
        this.setState({status:"content"});
        Toast.show("加载失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    renderContentView = () => {
        return (
            <View style={[styles.container,{backgroundColor:"#f4f4f4",width:constant.WINDOW.width}]}>
                <TitleBar leftView={this.getBackView()} titleView="设置"/>
                <TouchableOpacity style={[styles.line,styles.middle,{backgroundColor:"#ffffff",marginBottom:Display.w1(12),marginTop:Display.w1(12),paddingLeft:Display.w1(15),paddingRight:Display.w1(15),height:Display.w1(48)}]} onPress={()=>{this.openView('MineProfile')}}>
                    <View style={{flex:1}}>
                        <TextView style={[styles.fontDeep14]}>基本信息</TextView>
                    </View>
                    <ArrowRight stroke={"#cdcdcd"} width={Display.w1(7)} height={Display.w1(12)}></ArrowRight>
                </TouchableOpacity>


                <TouchableOpacity style={[styles.line,styles.middle,{backgroundColor:"#ffffff",paddingLeft:Display.w1(15),paddingRight:Display.w1(15),height:Display.w1(48)}]}
                                  onPress={()=>{
                                      this.openView('MineChangePassword',{successCallback:()=>{
                                                this.logoutFunc();
                                          }});
                                  }}>
                    <View style={{flex:1}}>
                        <TextView style={[styles.fontDeep14]}>密码修改</TextView>
                    </View>
                    <ArrowRight stroke={"#cdcdcd"} width={Display.w1(7)} height={Display.w1(12)}></ArrowRight>
                </TouchableOpacity>

                <View style={{marginLeft:Display.w1(16),height:0.8,backgroundColor:'#f4f4f4'}}/>

                <TouchableOpacity style={[styles.line,styles.middle,{backgroundColor:"#ffffff",paddingLeft:Display.w1(15),paddingRight:Display.w1(15),height:Display.w1(48)}]} onPress={this.btnSetPayPassword}>
                    <View style={{flex:1}}>
                        <TextView style={[styles.fontDeep14]}>支付密码</TextView>
                    </View>
                    <ArrowRight stroke={"#cdcdcd"} width={Display.w1(7)} height={Display.w1(12)}></ArrowRight>
                </TouchableOpacity>

                <View style={{marginLeft:Display.w1(16),height:0.8,backgroundColor:'#f4f4f4'}}/>

                <TouchableOpacity style={[styles.line,styles.middle,{backgroundColor:"#ffffff",paddingLeft:Display.w1(15),paddingRight:Display.w1(15),height:Display.w1(48)}]} onPress={()=>{this.openView('MineAuthc')}}>
                    <View style={{flex:1}}>
                        <TextView style={[styles.fontDeep14]}>认证中心</TextView>
                    </View>
                    <ArrowRight stroke={"#cdcdcd"} width={Display.w1(7)} height={Display.w1(12)}></ArrowRight>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.line,styles.middle,{backgroundColor:"#ffffff",marginTop:Display.w1(12),paddingLeft:Display.w1(15),paddingRight:Display.w1(15),height:Display.w1(48)}]} onPress={()=>{this.openView('Help')}}>
                    <View style={{flex:1}}>
                        <TextView style={[styles.fontDeep14]}>使用手册</TextView>
                    </View>
                    <ArrowRight stroke={"#cdcdcd"} width={Display.w1(7)} height={Display.w1(12)}></ArrowRight>
                </TouchableOpacity>
                <View style={{marginLeft:Display.w1(16),height:0.8,backgroundColor:'#f4f4f4'}}/>
                <TouchableOpacity style={[styles.line,styles.middle,{backgroundColor:"#ffffff",marginBottom:Display.w1(12),paddingLeft:Display.w1(15),paddingRight:Display.w1(15),height:Display.w1(48)}]} onPress={()=>{this.openView('HtmlContent',{content:{title:'隐私政策',url:IndustryConstant.privacy_policy}})}}>
                    <View style={{flex:1}}>
                        <TextView style={[styles.fontDeep14]}>隐私政策</TextView>
                    </View>
                    <ArrowRight stroke={"#cdcdcd"} width={Display.w1(7)} height={Display.w1(12)}></ArrowRight>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.line,styles.middle,{backgroundColor:"#ffffff",paddingLeft:Display.w1(15),paddingRight:Display.w1(15),height:Display.w1(48)}]} onPress={this.clear}>
                    <View style={{flex:1}}>
                        <TextView style={[styles.fontDeep14]}>清除缓存</TextView>
                    </View>
                    <ArrowRight stroke={"#cdcdcd"} width={Display.w1(7)} height={Display.w1(12)}></ArrowRight>
                </TouchableOpacity>

                <View style={{marginLeft:Display.w1(16),height:0.8,backgroundColor:'#f4f4f4'}}/>

                <TouchableOpacity style={[styles.line,styles.middle,{backgroundColor:"#ffffff",paddingLeft:Display.w1(15),paddingRight:Display.w1(15),height:Display.w1(48)}]} onPress={()=>{this.openView("HelpVersion")}}>
                    <View style={{flex:1}}>
                        <TextView style={[styles.fontDeep14]}>版本说明</TextView>
                    </View>
                    <ArrowRight stroke={"#cdcdcd"} width={Display.w1(7)} height={Display.w1(12)}></ArrowRight>
                </TouchableOpacity>

                {/*<ActionBar padding={Display.w(50)} title="使用手册" onPress={()=>{this.openView('Help')}}/>*/}
                {/*<Divider/>*/}
                {/*<ActionBar padding={Display.w(50)}  title="密码修改" onPress={()=>{this.openView('MineChangePassword')}}/>*/}
                {/*<Divider/>*/}
                {/*<ActionBar padding={Display.w(50)}  title="支付密码" onPress={this.btnSetPayPassword}/>*/}
                {/*<Divider/>*/}
                {/*<ActionBar padding={Display.w(50)} title= "认证中心" onPress={()=>{this.openView('MineAuthc')}}/>*/}
                {/*<Divider/>*/}
                {/*<ActionBar padding={Display.w(50)}  title="基本信息" onPress={()=>{this.openView('MineProfile')}}/>*/}
                {/*/!*<Divider/>*!/*/}
                {/*/!*<ActionBar padding={Display.w(50)}  title="账户注销" onPress={this.cancel}/>*!/*/}
                {/*<Divider/>*/}
                {/*<ActionBar padding={Display.w(50)}  title="清除缓存" onPress={this.clear}/>*/}
                {/*<Divider/>*/}
                {/*<ActionBar padding={Display.w(50)}  title="版本说明" onPress={()=>{this.openView("HelpVersion")}}/>*/}
                {/*<Divider/>*/}
                {/* <ActionBar padding={Display.w(50)}  title="客服中心" onPress={()=>{this.openView('CustomerServicePage')}}/>
                <Divider/> */}
                <View style={styles.padding16}>
				    <ButtonSubmit borderRadius={22} height={Display.w1(44)} type={'supLarge'} onPress={this.logout} label="退出登录"/>
                </View>
                <PopupTips ref={(ref)=>{this.tipNotice=ref}}></PopupTips>
            </View>

        );
    };

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />

        );
    }

}

export default Setting;
