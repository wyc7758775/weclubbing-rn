"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';

import {
    Platform,
    Image,
    View,
    Text,
    DeviceEventEmitter,
    TouchableOpacity,
    NativeModules,
    NativeEventEmitter
} from 'react-native';

import api from './core/api';
import constant from './core/constant';
import http from './core/http';
import util from './core/util';
import press from './core/press';
import Display from "./core/Display";
import styles from "./core/styles";
import netConnect from "./for_push_server/netConnect";
import Client from './client/Client';

import MultiView from "./component/multiview";
import Refresh from "./Refresh";


//引入界面
import Push from "./Push";
import * as WeChat from 'react-native-wechat-lib';
import TextView from "./component/TextView";
import * as OpenNativeModule from "./OpenNativeModule";
import Toast from "react-native-root-toast";
import IndustryConstant from "./industry/IndustryConstant";
import SplashScreen from 'react-native-splash-screen';
import {switchModeAction} from "./login/redux/action/UserInfoAction";
import configureStore from "./core/redux/store/Store";
import imUtil
    from "./message/util/imUtil";

const MessageModules = NativeModules.CalendarManager;
const NetNativeModule = NativeModules.NetNativeModule;
const START_STEP = -2;
const END_STEP = 99999;
const store = configureStore()

class MainLoading extends Component<{}> {

    constructor(props) {
        super(props);

        this.step = START_STEP;
        this.reload = 0;
        this.errorCounter = 0;

        this.state = {
            status:'loading',
        };
        this.timecount = new Date().getTime();
    }

    componentDidMount() {
    }

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer);
        this.timerHuanxin && clearTimeout(this.timerHuanxin);
        this.interval && clearInterval(this.interval);
        this.errorCounter = 0;
    }

    loadNext = () => {
        this.timer && clearTimeout(this.timer);
        this.timer = setTimeout(() => {this.loadStep();}, 200);
    };

    //加载一遍用户相关信息
    loadLoginStorage = () => {
        api.loads([
            'ssdid',
            'rsa',
            'user',
            'http',
            'loginTime',
        ], null);
    };

    loadStorage1 = () => {
        api.loads([
            'wxAppId',
            'balance',
            'advertList',
            "advertMerchantList",
            'searchRecords',
            'city',
            'version',
            'tagMerchantHomeList',
            'historyCity',
            'payCodes',
            'updateProductPriceNotRead',
            'cartCount',
            'esignSubmitData',
    ]);
    };


    loadStorage = () => {
        api.loads([
                  'ssdid',
                  'rsa',
                  'user',
                  'http',
                  'loginTime'
              ], this.loadStorageFinish)
        //独立小程序
        api.load('wechatRouteStorage')

    };

    loadSwitchMode = () =>{
        api.load('switchMode',(error)=>{
            this.loadModeFinish();
            this.loadNext();
        })
    }

    init = (deviceId) => {
        if(!deviceId){
            deviceId = util.random(22) + util.timestamp();
        }
        if(!api.d.ssdid){
            api.d.ssdid = deviceId;
            api.save("ssdid", deviceId, (error)=>{
                this.loadNext();
            });
        } else {
            this.loadNext();
        }
    }

    loadModeFinish = (error) =>{
        console.log('error'+error)
        if(api.d.switchMode && (api.d.switchMode == constant.SHOPPING || api.d.switchMode == constant.BUSINESS)){
            if(api.d.user){
                store.dispatch(switchModeAction(api.d.switchMode));
            }else{
                store.dispatch(switchModeAction(constant.SHOPPING));
                api.d.switchMode = constant.SHOPPING;
                api.save('switchMode',constant.SHOPPING);
            }
        }else{
            store.dispatch(switchModeAction(constant.SHOPPING));
            api.d.switchMode = constant.SHOPPING;
            api.save('switchMode',constant.SHOPPING);
        }
    }

    loadStorageFinish = (error) => {
        //防止加载失败，重新加载一遍用户信息
        if(error){
            this.loadLoginStorage();
        }
        try{
            if(this.props.init){
                this.props.init();
            }
        }catch(e){
        }
        Push.init(this.init);
        if (Platform.OS === 'android') {
            if(api.d.user && api.d.user.id){
                let device = api.d.uniqueId;
                NetNativeModule.init(api.d.user.id + '',device);
                if(constant.SERVER_NAME == 'test'){
                    NetNativeModule.connect(constant.testNetIp,constant.testNetPort);
                }else{
                    NetNativeModule.connect(constant.netIp,constant.netPort);
                }
            }
        }else{
            if(api.d.user && api.d.user.id){
                netConnect.init();
            }

        }

        if (api.d.user && api.d.user.id){
            //加载推送设置
            util.updateMsgSetting();

            DeviceEventEmitter.emit('FocusStore',null);
            imUtil.huanxinlogin();
            //normalmain.send('123456abc');
            if (api.d.user && api.d.user.id && api.d.user.phone) {

            }

        }else{
            // console.warn(' api.d.user='+api.d.user);
        }
    };

    loadStep = () => {
        let s = this.step;
        this.step = this.step + 1;
        switch (s){
            case -2:
                this.loadStart();
                break;
            case -1:
                this.loadStorage();
                break;
            case 0:
                this.loadInit();
                break;
            case 1:
                this.loadRsa();
                break;
            case 2:
                this.wechatCheck();
                break;
            case 3:
                this.loadCheckInfo();
                break;
            case 4:
                this.loadSwitchMode();
                break;
            case 5:
                this.loadPayCheck();
                break;

            default:
                this.loadFinish();
                break;
        }
    };

    loadPayCheck =()=>{
        api.settlement_pre_codes(this.payCodeTypeSuccess,this.payCodeTypeSuccess);
    }

    configVars =()=>{
        //首页视频广场隐藏配置
        // api.getVariableconfig({variable:'homepage_video'},(status, resultCode, message, data)=> {
        //     api.d.mainHomeVideoShow = data;
        //     DeviceEventEmitter.emit('mainHomeVideoConfig', data);
        // });

        api.configVars((status, resultCode, message, data)=>{
            if (data && data.apple_event_hidden){
                let event_hidden = parseInt(data.apple_event_hidden);
                api.save('event_hidden', event_hidden, (error) => {

                });
            }
            if(data && data.collect_merchant != null && data.collect_merchant != undefined){
                if(data.collect_merchant && data.collect_merchant == 'true'){
                    api.d.collect_merchant = true;
                }else{
                    api.d.collect_merchant = false;
                }
            }else{
                api.d.collect_merchant = false;
            }
        });
    }

    payCodeTypeSuccess =(status, resultCode, message, data)=>{
        if(status == 200){
            if(data){
                api.save("payCodes",data)
            }
        }
        this.loadNext();
    }


    loadCheckInfo =()=>{
        //保证rsa一定存在
        if(api.d.rsa == null || api.d.rsa == undefined){
            this.step = 0;
            this.loadNext();
        }else{
            this.loadNext();
        }
    }

    loadWechat = () => {
        api.wechatParams('app', this.wechatParamsSuccess, this.wechatParamsError);
    }

    wechatParamsSuccess = (status, resultCode, message, data) => {
        if(status != 200){
            this.step = 0;
        }
        if(data && data.appId){
            api.save('wxAppId', data.appId, (error) => {
                if(error){
                    this.wechatParamsError(status, resultCode, message, data);
                } else {
                    this.wechatCheck();
                }
            });
        } else {
            this.wechatParamsError(status, resultCode, message, data);
        }
    };

    wechatParamsError = (status, resultCode, message, data) => {
        if(status != 200){
            this.step = 0;
        }
        if(api.d.wxAppId == null || api.d.wxAppId==undefined){
            api.d.wxAppId = IndustryConstant.wxAppId;
        }
        this.wechatCheck();
    };

    wechatCheck = () => {
        if(api.d.wxAppId == null || api.d.wxAppId == undefined){
            api.d.wxAppId = IndustryConstant.wxAppId;
        }
        this.loadNext();
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((installed)=>{
                api.d.wxInstalled = installed;
               // this.loadNext();
            })
            .catch( (uninstalled) => {
                api.d.wxInstalled = false;
               // this.loadNext();
            });
    }

    loadStart = () => {
        this.loadNext();
    }

    loadInit = () =>{
        api.getInit(this.getInit, this.getInit);
    };

    getInit = (status, resultCode, message, data) => {
        if(status == 200 && data && data.rsa){
            api.saves([
                ['rsa',data.rsa],
                ['cityDefault',data.cityDefault],
                ['wxAppId',data.wechatParams.appId]
            ], (err) =>{
                //加载完所以基础数据后可以先放开进入app
                // try {
                //     SplashScreen.hide();
                // }catch (e) {
                //
                // }
                if(!err){
                    this.step = 3;
                }
                this.loadNext();
            });
        } else {
            this.errorCounter = this.errorCounter + 1;
            if(this.errorCounter > 4){
                this.errorCounter = 0;
                let stus = this.state.status;
                if(!this.props.showLoading && stus == "loading"){
                    stus = "content";
                } else if(this.props.showLoading){
                    stus = "error";
                }
                if(stus != this.state.status){
                    //this.setState({status:stus});
                }
                this.loadNext();
            } else {
                this.loadNext();
            }

        }
    };

    //必须要请求到的参数，否则会登录失败
    loadRsa = () => {
        api.rsa(this.getRsa, this.getRsa);
    };

    getRsa = (status, resultCode, message, data) => {
        if(status != 200){
            this.step = 0;
            this.loadNext();
        }else{
            api.save('rsa', data, (error) => {
                if(error){
                    this.step = 0;
                }
                this.loadNext();
            });
        }
    };

    loadFinish = () => {
        this.step = END_STEP;
        this.errorCounter = 0;
        api.d.waitForLoading = false;
        try{
            if(this.props.finish){
                this.props.finish();
            }
        }catch(e){
        }

        if(api.d.user){
            Refresh.merchantRedDot();
        }

        //加载完后再加载其他存储
       this.loadStorage1();
       this.configVars();

        //this.setState({status:"content"});
    };

    errorView = () =>{
        let phone10 = Platform.OS === 'ios' ? util.iphoneHomeBgHeight():0;
        let top = Display.w(320) + phone10;
        let bottom = Platform.OS === 'ios' ? util.iphoneBottomHeight():0;
        bottom += Display.h(240);
        return (
            <View style={[styles.absolute,styles.center, styles.middle,{top:top,left:0,right:0,bottom:bottom}]}>
                <TouchableOpacity onPress={press.onPress(this.errorReload)} activeOpacity={0.8}>
                    <View style={[styles.center, styles.middle]}>
                        <Image resizeMode='stretch' source={require('./component/multiview/error_net.png')} style={{width:Display.w1(140), height: Display.w1(140)}} />
                        <TextView style={{color:'#070707', fontSize: 16,padding:8}}>网络状态异常</TextView>
                    </View>
                </TouchableOpacity>
            </View>
        );
    }

    errorReload = () =>{
        this.loadNext();
    }

    static defaultProps = {
        init:null,
        finish:null,
        showLoading:false,
        renderContentView: null,
    }

    props: {
        init: PropTypes.func,
        finish: PropTypes.func,
        showLoading:PropTypes.bool,
        renderContentView: PropTypes.func,
    };

    render() {
        let status = this.state.status;
        if(this.step == START_STEP || (this.props.showLoading && this.step != START_STEP && this.step < END_STEP && (status != "loading"))){
            this.loadNext();
            if(status == "content"){
                status = "loading";
            };
        }
        if(!this.props.showLoading && status == "loading"){
            status = "content";
        }
        return (
            <MultiView status={status}
                loadingContainerBgColor="#ffffff01"
                renderContentView={this.props.renderContentView}
                renderErrorWithContent={true}
                renderErrorView={this.errorView}/>
        );
    }

}

export default MainLoading;
