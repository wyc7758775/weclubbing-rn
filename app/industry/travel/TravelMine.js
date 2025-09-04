"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    TouchableOpacity,
    Image,
    Platform,
    NativeModules,
    DeviceEventEmitter,
    RefreshControl,
    ImageBackground,
} from 'react-native';

import styles from "../../core/styles";
import api from "../../core/api";
import NavView from '../../core/NavView';
import UserView from "../../core/UserView";
import press from "../../core/press";
import constant from "../../core/constant";
import Display from "../../core/Display";

import ButtonImage from "../../component/ButtonImage";
import StatusBar from "../../component/StatusBar";
import StatusBarAndroid from "../../component/StatusBarAndroid";
import ScrollView from "../../component/scrollview";
import PopupWindow from "../../component/PopupWindow";

import UserMine from "../../UserMine";
import MineAddress from "../../MineAddress";
import AppUtils from "../../AppUtils";
import TextView from "../../component/TextView";
import ShoppingCartEnter from "../../shoppingcart/ShoppingCartEnter";
import util from "../../core/util";
//import AnalyticsUtil from "../../AnalyticsUtil";

var CalendarManager = NativeModules.CalendarManager;  //导入iOS端原生

class TravelMine extends NavView {
    constructor(props) {
        super(props);
        var waitingBillCount = 0;
        var promoterCount = 0;

        //推广管理-代理团队新收入红点
        var bShowPromoterTeamUnRead = false;

        //判断商家后台管理未读
        var bShowMerchantManagerUnRead = 0;

        this.state = {
            count:api.d["newMessageCount"],
            minePromoterTeamCount:promoterCount,
            bShowMerchantEnterPop:false,
            isRefreshing:false,
            waitingBillCount:waitingBillCount,
            permission:false,
            promoter:false,
            bShowPromoterTeamUnRead:bShowPromoterTeamUnRead,
            bShowMerchantManagerUnRead:bShowMerchantManagerUnRead,
        };
    }

    componentDidMount() {
        this.listener = DeviceEventEmitter.addListener("newMessageCount", this.listenerEvent);
        this.listener2 = DeviceEventEmitter.addListener("promoterAgree", this.listener2Event);
        this.listenerPromoterCount = DeviceEventEmitter.addListener('msgCenter_unread_walletWaitingBillCount', (count)=>{
            this.setState({waitingBillCount:count});
        });
        this.listenerWaitingBill = DeviceEventEmitter.addListener('msgCenter_unread_minePromoterTeamCount', (count)=>{
            // this.setState({minePromoterTeamCount:count});
        });
        this.readlistener = DeviceEventEmitter.addListener("msgCenter_unread_minePromoterTeamSumIncomeNew", (e)=>{
            if (e !== api.d.msgCenter_unread_minePromoterTeamSumIncomeLocal && e !== null && e !== undefined && api.d.msgCenter_unread_minePromoterTeamSumIncomeNew) {
                this.setState({bShowPromoterTeamUnRead:true});
            }else {
                this.setState({bShowPromoterTeamUnRead:false});
            }
        });
        if(api.d.user && api.d.user.merchantCode){
            util.getIsPublicMerchant();
        }

        //商家后台管理红点监听
        this.listenerMerchantMgrRedDot = DeviceEventEmitter.addListener("msgCenter_unread_bMerchantManager", (e)=>{
            this.setState({bShowMerchantManagerUnRead:e});
        });
    }

    componentWillUnmount() {
        this.listener.remove();
        this.listener2 && this.listener2.remove();
        this.listenerWaitingBill.remove();
        this.listenerPromoterCount.remove();
        this.readlistener.remove();

        this.listenerMerchantMgrRedDot.remove();
    }

    listenerEvent = (e) => {
        this.setState({count:e});
    }

    listener2Event = (e) => {
        //刷新用户数据
        api.profile();
    }

    callBackOne = ()=>{
        CalendarManager.testCallbackEventOne(('ios版本更新'),(error, events) => {
            if (error) {
                console.error(error);
            } else {
                alert(events)
            }
        })
    }

    //商家后台管理
    merchantManager = () => {
        if (api.d.user) {
            //操作埋点
            //AnalyticsUtil.eventCount('adv_business_manage');

            if (api.d.user.merchant == 1 || api.d.user.channel == 1 || api.d.user.merchant == 3 || api.d.user.channel == 3) {
                this.openView('MineMerchantManage');
            }else if (api.d.user.channel == 2 || api.d.user.channel == 4) {
                this.openView('MineMerchantManage');
            }else if (api.d.user.merchant == 2 || api.d.user.merchant == 4) {
                this.openView('MineMerchantManage');
            }else{
                util.merchantCheckInPage();
            }
        }
    };

    ShowMerchantEnterPop = () =>{
        this.setState({bShowMerchantEnterPop:!this.state.bShowMerchantEnterPop});
    }

    _onRefresh(){
        if(this.state.isRefreshing){
            return;
        }
        this.setState({isRefreshing:true});
        if(api.d.user && api.d.user.merchantCode){
            util.getIsPublicMerchant();
        }
        api.profile(()=>{
            this.setState({isRefreshing:false});
        },()=>{this.setState({isRefreshing:false})});
    }

    renderContentView = () => {
        let user = api.d.user;
        let permissions = user && user.merchantPermissions && user.merchantPermissions>0;
        let promoter = user && user.promoter && user.promoter == 1;
        return (
            <View style={[styles.container]}>
                <ScrollView
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                >
                    <StatusBarAndroid isWhite={false}/>
                    <StatusBar/>
                    <View style={[styles.center,styles.middle,{width:constant.WINDOW.width,height:constant.WINDOW.width * 440 / 1242}]}>

                        <View style={[styles.flex, styles.line, styles.middle,{marginTop:40}]}>
                            <UserMine data={user} more={true}/>
                        </View>

                        <View style={[styles.absolute, styles.top10,{right:16}]}>
                            <View style={[styles.line,styles.middle]}>
                                <TouchableOpacity style={[styles.marginRight14]} onPress={()=>{util.getCustomerMessage();}}>
                                    <Image source={require('../../img/icon/HCservice008.png')} style ={{width:20,height:20}}/>
                                </TouchableOpacity>
                                <ButtonImage margin={0} imageWidth={20} imageHeight={20} image={require('../../img/icon/Hpsetting.png')}
                                             onPress={()=>{
                                                 //操作埋点
                                                 //AnalyticsUtil.eventCount('user_setting');
                                                 this.openView('Setting');
                                             }}
                                />
                            </View>
                        </View>
                    </View>
                    <View style={[styles.line,styles.middle,{marginLeft:Display.w1(15),marginRight:Display.w1(15)}]}>
                        <TouchableOpacity style={[styles.middle]}
                                          onPress={()=>{
                                              this.openView('MineWallet');
                                              //操作埋点
                                              //AnalyticsUtil.eventCount('user_my_income');
                                          }}
                        >
                            <Image style={{width:Display.w1(46),height:Display.w1(46)}} source={require('../../img/icon/mineProfit.png')} />
                            {
                                this.state.waitingBillCount > 0 ?
                                    <View style={[styles.absolute, {width:8, height:8, borderRadius:4, backgroundColor:'#FF0000', right:0, top:0}]}/>
                                    :null
                            }
                            <TextView style={[styles.fontDeep14]}>我的收益</TextView>
                        </TouchableOpacity>
                        <View style={{flex:1}}></View>
                        <TouchableOpacity style={[styles.middle]}
                                          onPress={()=>{
                                              this.openView('MyBrowseRecordLists',{typeTxt:'browse'});
                                              //操作埋点
                                              //AnalyticsUtil.eventCount('user_my_history');
                                          }}
                        >
                            <Image style={{width:Display.w1(46),height:Display.w1(46)}} source={require('../../img/icon/mineFootprint.png')} />
                            <TextView style={[styles.fontDeep14]}>我的足迹</TextView>
                        </TouchableOpacity>
                        <View style={{flex:1}}></View>
                        <TouchableOpacity style={[styles.middle]}
                                          onPress={()=>{
                                              this.openView('MyFocusShop');
                                              //操作埋点
                                              //AnalyticsUtil.eventCount('user_my_atten');
                                          }}
                        >
                            <Image style={{width:Display.w1(46),height:Display.w1(46)}} source={require('../../img/icon/mineFollow.png')} />
                            <TextView style={[styles.fontDeep14]}>我的关注</TextView>
                        </TouchableOpacity>
                        <View style={{flex:1}}></View>
                        <TouchableOpacity style={[styles.middle]}
                                          onPress={()=>{
                                              this.openView('MyBrowseRecordLists',{typeTxt:'collection'});
                                              //操作埋点
                                              //AnalyticsUtil.eventCount('user_my_collect');
                                          }}
                        >
                            <Image style={{width:Display.w1(46),height:Display.w1(46)}} source={require('../../img/icon/mineCollection.png')} />
                            <TextView style={[styles.fontDeep14]}>我的收藏</TextView>
                        </TouchableOpacity>
                    </View>
                    <View style={[styles.line,styles.middle,styles.center,{marginTop:Display.w1(15),}]}>
                        <TouchableOpacity onPress={press.onLogin(this.merchantManager)}>
                            {
                                api.d.user && api.d.user.merchant && api.d.user.merchant > 0 ?
                                    <ImageBackground style={{width:Display.w1(335), height:Display.w1(100)}} source={require("../../img/icon/workEnterBackstage.png")}>
                                        <View style={[styles.line, styles.middle, {marginTop:Display.w1(20)}]}>
                                            {
                                                api.d.user.channel == 1 ?
                                                    <TextView style={{fontSize:12, color:'#fff', marginLeft:Display.w1(50)}}>品牌厂家后台管理</TextView>
                                                    :
                                                    <TextView style={{fontSize:12, color:'#fff', marginLeft:Display.w1(50)}}>企业后台管理</TextView>
                                            }
                                            <View style={styles.flex}/>
                                            <View style={[styles.centerView, {width:Display.w1(60), marginRight:Display.w1(20), height:Display.w1(20), borderRadius:Display.w1(30), backgroundColor:'#fff'}]}>
                                                <TextView style={{fontSize:10, color:global_mainColor.mainColor}}>进入后台</TextView>
                                            </View>
                                        </View>
                                    </ImageBackground>
                                    :
                                    <Image style={{width:Display.w1(335), height:Display.w1(100)}} source={require("../../img/icon/enterRuzhu.png")}/>
                            }

                            <View style={[{width:8, height:8, top:6, right:12, position:'absolute', borderRadius:4,
                                borderWidth:this.state.bShowMerchantManagerUnRead ? 1 : 0,
                                borderColor:this.state.bShowMerchantManagerUnRead ? '#FF0000' : '#00000000',
                                backgroundColor:this.state.bShowMerchantManagerUnRead ? '#FF0000' : '#00000000',}]}/>
                        </TouchableOpacity>
                    </View>

                    <View style={{marginTop:-Display.w1(40),paddingBottom:Display.w1(20),borderTopRightRadius:6,borderTopLeftRadius:6,paddingLeft:Display.w1(15),paddingRight:Display.w1(15),backgroundColor:"#ffffff",
                    }}>
                        <TextView style={[{fontSize:16,color:"#323232",fontWeight:'500',marginTop:Display.w1(15)}]}>企业工具</TextView>
                        <View style={[styles.line,styles.middle,{marginTop:Display.w1(15),marginLeft:Display.w1(6),marginRight:Display.w1(6)}]}>
                            <TouchableOpacity style={[styles.middle,{width:Display.w1(52)}]}
                                              onPress={()=>{
                                                  this.openView('AgentManagerList');
                                                  //操作埋点
                                                  //AnalyticsUtil.eventCount('user_menu_my_team');
                                              }}
                            >
                                <Image style={{width:Display.w1(26),height:Display.w1(26)}} source={require('../../img/icon/teamManagement.png')} />
                                <TextView style={[styles.fontDeep12,{marginTop:2}]}>业务管理</TextView>
                            </TouchableOpacity>
                            <View style={{flex:1}}></View>
                            <View>
                                {
                                    promoter ?
                                        <TouchableOpacity style={[styles.middle,{width:Display.w1(52)}]}
                                                          onPress={()=>{
                                                              this.openView('MinePromoter');
                                                              //操作埋点
                                                              //AnalyticsUtil.eventCount('user_menu_my_extension');
                                                          }}
                                        >
                                            <Image style={{width:Display.w1(26),height:Display.w1(26)}} source={require('../../img/icon/extensionPerson.png')} />
                                            <TextView style={[styles.fontDeep12,{marginTop:2}]}>推广管理</TextView>
                                            {
                                                this.state.bShowPromoterTeamUnRead ?
                                                    <View style={[styles.absolute, {width:8, height:8, borderRadius:4,backgroundColor:'#FF0000', top:1, right:4}]}/>
                                                    :null
                                            }
                                        </TouchableOpacity>:
                                        <TouchableOpacity onPress={()=>{this.openView('MinePromoterApply')}} style={[styles.middle,{width:Display.w1(64)}]}>
                                            <Image style={{width:Display.w1(26),height:Display.w1(26)}} source={require('../../img/icon/extensionPerson.png')} />
                                            <TextView style={[styles.fontDeep12,{marginTop:2}]}>成为推广人</TextView>
                                        </TouchableOpacity>
                                }
                            </View>

                            <View style={{flex:1}}></View>
                            <View style={[styles.middle,{width:Display.w1(52)}]}
                            >
                            </View>
                            <View style={{flex:1}}></View>
                            <View style={{width:Display.w1(52)}}></View>
                        </View>

                        <TextView style={[{fontSize:16,color:"#323232",fontWeight:'500',marginTop:Display.w1(20)}]}>其他功能</TextView>
                        <View style={[styles.line,styles.middle,{marginTop:Display.w1(15),marginLeft:Display.w1(6),marginRight:Display.w1(6)}]}>
                            <TouchableOpacity onPress={()=>{this.openView('MineAddress')}} style={[styles.middle,{width:Display.w1(52)}]}>
                                <Image style={{width:Display.w1(26),height:Display.w1(26)}} source={require('../../img/mine/HMineCourier.png')} />
                                <TextView style={[styles.fontDeep12,{marginTop:2}]}>收货地址</TextView>
                            </TouchableOpacity>

                            <View style={{flex:1}}></View>
                            <View style={{width:Display.w1(52)}}>
                                {
                                    Platform.OS === 'android'?
                                        <TouchableOpacity style={[styles.middle]}
                                                          onPress={()=>{
                                                              AppUtils.checkVersion(constant.VERSION, constant.DOWNLOAD, true);
                                                              //操作埋点
                                                              //AnalyticsUtil.eventCount('user_menu_update');
                                                          }}
                                        >
                                            <Image style={{width:Display.w1(26),height:Display.w1(26)}} source={require('../../img/mine/Hhomepage_update_normal01.png')} />
                                            <TextView style={[styles.fontDeep12,{marginTop:2}]}>版本更新</TextView>
                                        </TouchableOpacity>
                                        :
                                        <TouchableOpacity onPress={()=>{
                                            this.callBackOne();
                                            //操作埋点
                                            //AnalyticsUtil.eventCount('user_menu_update');
                                        }} style={[styles.middle]}>
                                            <Image style={{width:Display.w1(26),height:Display.w1(26)}} source={require('../../img/mine/Hhomepage_update_normal01.png')} />
                                            <TextView style={[styles.fontDeep12,{marginTop:2}]}>版本更新</TextView>
                                        </TouchableOpacity>
                                }
                            </View>
                            <View style={{flex:1}}></View>
                            <View style={[styles.middle,{width:Display.w1(52)}]}>
                            </View>
                            <View style={{flex:1}}></View>
                            <View style={{width:Display.w1(52)}}></View>
                        </View>
                    </View>
                    {
                        permissions ?
                            <TouchableOpacity onPress={()=>{
                                this.openView('PermissionMerchants');
                            }} style={[styles.centerView,{margin:Display.w1(20)}]}>
                                <Image style={{width:Display.w1(335),height:Display.w1(44)}} source={require('../../img/merchant/permission/permissionEnter.png')}></Image>
                            </TouchableOpacity>:null
                    }

                </ScrollView>
                <View style={[styles.absolute,{right:10,bottom:Display.w1(22)}]}>
                    <ShoppingCartEnter></ShoppingCartEnter>
                </View>
            </View>
        )
    };

    render() {
        return (
            <UserView  view={this.renderContentView} showGuide={false} isInnerView={true}/>
        );
    }
}
export default TravelMine;
