"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';

import {
    DeviceEventEmitter,
    Image,
    View,
    Platform,
    AlertIOS,
    Alert,
    Dimensions,
    NativeModules
} from 'react-native';

import { createBottomTabNavigator } from 'react-navigation';
import Toast from "react-native-root-toast";
import Orientation from "react-native-orientation";

import api from "../../core/api";
import styles from "../../core/styles";
import NavView from '../../core/NavView';
import Display from '../../core/Display';
import MainHome from '../../MainHome';
import CustomerOrderManager from '../../order/CustomerOrderManager';
import MainMine from '../../pages/mainMine/MainMine';
import MainClerk from "../../pages/mainClerk/MainClerk";

import MainLoad from "../../MainLoad";
import MainTabIconImage from "../../MainTabIconImage";
//import AnalyticsUtil from "../../AnalyticsUtil";
import MainProduct from "../../MainProduct";
import PopupTips from "../../component/PopupTips";
import TextView from "../../component/TextView";
import ActivityProductAgentChangeList from "../../group/ActivityProductAgentChangeList";
import FurnitureHome from "./FurnitureHome";
import FurnitureProduct from "./FurnitureProduct";
const MessageModules = NativeModules.CalendarManager;
const screenH = Dimensions.get('window').height;

class FurnitureMain extends NavView {

    constructor(props) {
        super(props);
    }

    httpEvent = (e) => {
        try{
            var msg = JSON.parse(e);
            if(msg.status == 401 || msg.status == 402  || msg.status == 403 || msg.resultCode == "auth.login.required"){
                let showLogin = api.d.showLogin;
                if(!showLogin){
                    api.d.showLogin = true;
                    api.logout((err) =>{
                        this.openViewAuto("Login");
                    });
                }
            } else if(msg.resultCode == 'auth.required.phone'){
                this.openViewAuto("MineAuthcPhone");
                Toast.show(msg.message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            } else if(msg.resultCode == 'no_certified_error'){
            } else if(msg.resultCode == 'core.input.restrict'){
                Toast.show(msg.message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            } else if(msg.resultCode == 'repeated_error'){
                Toast.show("请不要重复提交！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        } catch(e){
        }
    };

    navViewEvent = (e) => {
        try{
            if(e.func == 'navigate'){
                if(this.navigateChange){
                    this.navigateChange = false;
                    this.props.navigation.navigate(e.name, e.options);
                    //AnalyticsUtil.onPageStart(e.name);
                }
            } else if (e.func == 'replace'){

                if(this.navigateChange){
                    this.navigateChange = false;
                    this.nextName = e.name;
                    this.nextOptions = e.options;
                    this.props.navigation.pop();
                    //AnalyticsUtil.onPageEnd(e.name);
                }
            } else if (e.func == 'pop'){

                if (api.d.scenes && api.d.scenes.length > 1) {
                    this.props.navigation.pop();
                    //AnalyticsUtil.onPageEnd(e.name);
                } else {
                    if(api.d.showLoginOther){
                        this.loginOtherShow();
                    }
                }

            } else if (e.func == 'next'){

                this.navigateChange = true;
                if(this.nextName){
                    var name = this.nextName;
                    var options = this.nextOptions;
                    this.nextName = null;
                    this.nextOptions = null;
                    this.props.navigation.navigate(name, options);
                    //AnalyticsUtil.onPageStart(e.name);
                }
                if(api.d.showLoginOther){
                    if(api.d.scenes && api.d.scenes.length > 1) {
                        DeviceEventEmitter.emit('NavView', {func: 'pop'});
                    } else {
                        this.loginOtherShow();
                    }
                }
            }else if(e.func == 'replaceAuto'){

                this.nextName = e.name;
                this.nextOptions = e.options;
                if (api.d.scenes && api.d.scenes.length > 1) {
                    this.props.navigation.pop();
                    //AnalyticsUtil.onPageEnd(e.name);
                }
            }else if(e.func == 'navigateAuto'){
                this.props.navigation.navigate(e.name, e.options);
                //AnalyticsUtil.onPageStart(e.name);
            }
        } catch(e){
        }
    };

    pageJumpEvent = (e) => {
        try{
            // if(e.pageName == "user"){
            //     this.openViewAuto("User", {userId:e.id, code:e.code});
            // }
            //else if (e.pageName == "supplyShelf"){
            //     this.openViewAuto("TaskSupplyShelf", {taskId:e.id, code:e.code});
            // }else if (e.pageName == "biddingChannel"){
            //     this.openViewAuto("Bidding", {channelId:e.id, code:e.code});
            // }
            if (e.userId !== null && e.userId !== undefined && e.code !== undefined && e.code !== null) {
                var info = {};
                info.mineId = null;
                info.code = e.code;
                if (api.d.user && api.d.user.id) {
                    info.mineId = api.d.user.id;
                }
                api.d.shareUserCode[e.userId] = info;
            }
        } catch(e){
        }
    };

    componentDidMount() {
        Orientation.lockToPortrait();
        //AnalyticsUtil.onEvent('homestart');
        this.navigateChange = true;
        this.userl = DeviceEventEmitter.addListener('user',this.userEvent);
        this.httpl = DeviceEventEmitter.addListener('http', this.httpEvent);
        this.NavViewl = DeviceEventEmitter.addListener('NavView', this.navViewEvent);
        this.SharePageJump = DeviceEventEmitter.addListener('SharePageJump', this.pageJumpEvent);
        this.loginOtherl = DeviceEventEmitter.addListener('loginOther', this.loginOtherEvent);
        this.updateProductPrice = DeviceEventEmitter.addListener('updateProductPrice', this.updateProductPriceEvent);
        this.updateProductPriceOpen = DeviceEventEmitter.addListener('updateProductPriceOpen', this.updateProductPriceOpenEvent);
        //集中请求所有权限
        // if(Platform.OS === 'android'){
        //     RequestPermissionAndroid.checkLocationPermissions();
        // }
    }

    componentWillUnmount() {
        this.userl.remove();
        this.httpl.remove();
        this.NavViewl.remove();
        this.SharePageJump.remove();
        this.loginOtherl.remove();
        this.updateProductPrice.remove();
        this.updateProductPriceOpen.remove();
    }

    loginOtherEvent = (data) => {
        try{
            if(data){
                if(data && data.ssdid){
                    let user = api.d.user;
                    let ssdid = api.d.ssdid;
                    let loginTime = api.d.loginTime;
                    let dataTime = data.time.time;
                    if(!api.d.showLoginOther && user && ssdid != data.ssdid && (!loginTime || dataTime > loginTime)){
                        api.d.showLoginOther = true;
                        api.logout(this.loginOther);
                    }
                }
            }
        } catch(err){
        }
    }

    loginOther = () => {
        DeviceEventEmitter.emit('NavView', {func:'pop'});
    }

    loginOtherShow = () => {
        var title = "提示";
        var content = "您的账户已在其它设备登录\n您被迫下线!";
        if (Platform.OS === 'ios') {
            AlertIOS.alert(title, content,
                [
                    {
                        text: '重新登录',
                        onPress: this.loginAgain
                    },
                    {
                        text: '确认',
                        onPress: this.loginOtherConfirm
                    }
                ]
            );
        } else {
            Alert.alert(title, content,
                [
                    {
                        text: '重新登录',
                        onPress: this.loginAgain
                    },
                    {
                        text: "确认",
                        onPress: this.loginOtherConfirm
                    }
                ]
            );
        }
    }

    loginAgain = () => {
        api.d.showLoginOther = false;
        api.d.showLogin = true;
        this.openView("Login");
    }

    loginOtherConfirm = () => {
        api.d.showLoginOther = false;
        api.d.showLogin = true;
    }

    userEvent = (e) => {
        let user = api.d.user;
        if(!user) {
            if (this.tabProps) {
                if(Platform.OS === 'ios'){
                    this.tabProps.navigate("MainHome");
                    this.showTechGuide();
                }else if(Platform.OS === 'android'){
                    this.tabProps.jumpToIndex(0);
                    this.showTechGuide();
                }
            }
        } else {
            if (this.tabProps) {
                if(Platform.OS === 'ios'){
                    this.tabProps.navigate(this.tabProps.state.routeName);
                    if(this.tabProps.state.routeName == 'MainHome'){
                        this.showTechGuide();
                    }
                    if(this.tabProps.state.routeName == 'MainMine'){
                        this.showMineGuide();
                    }
                }else if(Platform.OS === 'android'){
                    this.tabProps.jumpToIndex(this.tabProps.scene.index);

                    if(this.tabProps.scene.index == 0){
                        this.showTechGuide();
                    }
                    if(this.tabProps.scene.index == 4){
                        this.showMineGuide();
                    }
                }
            }
        }
        api.messageCheck();
        api.certCheck();
    };

    tabBarOnPress = (props) => {
        if(Platform.OS === 'ios'){
            let user = api.d.user;
            if(!user && props.navigation.state.routeName != 'MainHome' && props.navigation.state.routeName != 'MainProduct'){
                props.navigation.navigate('MainHome');
                this.openView('Login');
                return;
            }
            props.navigation.navigate(props.navigation.state.routeName);
            if (!this.tabPropsIOS){
                this.tabPropsIOS = props.navigation;
            }
            if (this.tabPropsIOS && this.tabPropsIOS.state.routeName === 'MainHome' && props.navigation.state.routeName === 'MainHome'){
                //首页置顶
                DeviceEventEmitter.emit('MainHomeToTop',null);
            }

            if (this.tabPropsIOS && this.tabPropsIOS.state.routeName === 'MainProduct' && props.navigation.state.routeName === 'MainProduct'){
                //产品页置顶
                DeviceEventEmitter.emit('MainHomeProductListToTop',null);
            }


            this.tabPropsIOS = props.navigation;
            this.tabProps = this.tabPropsIOS;
            if(props.navigation.state.routeName == 'MainHome'){
                this.showTechGuide();
                DeviceEventEmitter.emit('ClickOnTheNetwork',null);
            }else if (props.navigation.state.routeName == 'MainClerk'){
                DeviceEventEmitter.emit('MainCardRefresh',null);
            }else {
                DeviceEventEmitter.emit('ClickOnTheNetwork',null);
            }
            //点击tab埋点
            if(props.navigation.state.routeName == 'MainHome'){
                //AnalyticsUtil.eventCount('home_index');
            }else if (props.navigation.state.routeName == 'MainProduct'){
                //AnalyticsUtil.eventCount('home_produce');
            }else if (props.navigation.state.routeName == 'MainClerk'){
                //AnalyticsUtil.eventCount('home_im');
            }else if (props.navigation.state.routeName == 'CustomerOrderManager'){
                //AnalyticsUtil.eventCount('home_orders');
            }else if (props.navigation.state.routeName == 'MainMine'){
                //AnalyticsUtil.eventCount('home_usercenter');
            }
        }

        if(Platform.OS === 'android'){
            console.warn('tabsss')
            this.tabProps = props;
            let user = api.d.user;
            if(!user && props.scene.index != 0 && props.scene.index != 1){
                props.jumpToIndex(0);
                this.openView('Login');
                return;
            } else {
                props.jumpToIndex(props.scene.index);
                if(props.scene.index == 4 || props.scene.index == 0){
                    api.d.statusBarCurrent = false;
                }else{
                    api.d.statusBarCurrent = true;
                }
            }
            if (this.tabProps.previousScene.routeName === 'MainHome' && this.tabProps.scene.route.routeName === 'MainHome'){
                //首页置顶
                DeviceEventEmitter.emit('MainHomeToTop',null);
            }

            if (this.tabProps.previousScene.routeName === 'MainProduct' && this.tabProps.scene.route.routeName === 'MainProduct'){
                //首页置顶
                DeviceEventEmitter.emit('MainHomeProductListToTop',null);
            }
            if(props.scene.index == 0){
                this.showTechGuide();
                DeviceEventEmitter.emit('ClickOnTheNetwork',null);
            }else if (props.scene.index == 2){
                DeviceEventEmitter.emit('MainCardRefresh',null);
            }else {
                DeviceEventEmitter.emit('ClickOnTheNetwork',null);
            }

            //点击tab埋点
            if(props.scene.index == 0){
                //AnalyticsUtil.eventCount('home_index');
            }else if (props.scene.index == 1){
                //AnalyticsUtil.eventCount('home_produce');
            }else if (props.scene.index == 2){
                //AnalyticsUtil.eventCount('home_im');
            }else if (props.scene.index == 3){
                //AnalyticsUtil.eventCount('home_orders');
            }else if (props.scene.index == 4){
                //AnalyticsUtil.eventCount('home_usercenter');
            }
        }
    };

    showTechGuide =()=>{
        // if(api.d.guideMainShow==null || api.d.guideMainShow==undefined){
        //    DeviceEventEmitter.emit('mainGuide',null);
        // }else if(api.d.guideMainShow){
        //    DeviceEventEmitter.emit('mainGuide',null);
        // }
    }

    showMineGuide =()=>{
        if(api.d.guideMineShow==null || api.d.guideMineShow==undefined){
            DeviceEventEmitter.emit('mineGuide',null);
        }else if(api.d.guideMineShow){
            DeviceEventEmitter.emit('mineGuide',null);
        }
    }

    jumpBusinessCardPage = () => {
        if (!api.d.user) {
            this.openView('Login');
            return;
        }
        DeviceEventEmitter.emit('MainCardRefresh',null);
        if (this.tabProps) {
            if(Platform.OS === 'ios'){
                this.tabProps.navigate("MainClerk");
            }else if(Platform.OS === 'android'){
                this.tabProps.jumpToIndex(2);
            }
        }else if (api.d.MainHomeTabProps && api.d.MainHomeTabProps.navigation && api.d.MainHomeTabProps.navigation.navigate) {
            api.d.MainHomeTabProps.navigation.navigate('MainClerk');
        }
    }

    openProductChangeDetail = () => {
        this.openView('ActivityProductAgentChangeList');
    }

    updateProductPriceOpenEvent =(e)=> {
        this.openUpdateProductPriceTips();
    }

    updateProductPriceEvent =(e)=> {
        this.openUpdateProductPriceTips();
        api.save('updateProductPriceNotRead', true);
    }

    openUpdateProductPriceTips = () => {
        if(this.tip){
            this.tip.show("商品货源变化",
                "因为商品货源被修改，货源对应的商品的价格或库存受到影响",
                "忽略",
                "查看详情",
                this.openProductChangeDetail,
                ()=>{
                    this.tip.close();
                });
        }
    }

    renderContentView = () => {

        var Style = {backgroundColor: '#fff'};
        var tabLabelStyle = {padding:0, margin:0, fontSize:10};
        var tabStyle = {padding:8};
        if (screenH > 1000){
            Style = {height: 70, backgroundColor: '#fff'};
            tabLabelStyle = {padding:0, margin:0, fontSize:10, marginLeft: 0};
            tabStyle = {flexDirection: "column", padding:8};
        }

        let Tab = createBottomTabNavigator(
            {
                FurnitureHome: {
                    screen: FurnitureHome,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel: '首页',
                        tabBarIcon: ({tintColor}) => ( <MainTabIconImage resource={tintColor == global_mainColor.mainColor ?
                            require('../../img/home/HomeTabBlue.png'):require('../../img/home/HomeGrey.png')} text="&#xe600;" />),
                        tabBarOnPress:this.tabBarOnPress,
                    },
                },
                FurnitureProduct: {
                    screen: FurnitureProduct,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel: '商品',
                        tabBarIcon: ({tintColor}) => ( <MainTabIconImage resource={tintColor == global_mainColor.mainColor ?
                            require('../../img/home/HomeGoods.png'):require('../../img/home/HomeGoods_01.png')} text="&#xeee0;"/>),
                        tabBarOnPress:this.tabBarOnPress,
                    },
                },
                MyBusinessCardList: {
                    screen: MainClerk,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  '名片',
                        tabBarIcon: ({tintColor}) => ( <MainTabBusinessCardIconImage resource={tintColor == global_mainColor.mainColor ?
                            require('../../img/home/BusinessCardInfo_blue.png'):require('../../img/home/BusinessCardInfo_gray.png')} text="&#xe68f;" message={'MessageCount'}/>),
                        tabBarOnPress:this.tabBarOnPress,
                    },

                },
                CustomerOrderManager: {
                    screen: CustomerOrderManager,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel: '订单',
                        tabBarIcon: ({tintColor}) => ( <MainTabIconImage resource={tintColor == global_mainColor.mainColor ?
                            require('../../img/home/HomeOrder.png'):require('../../img/home/HomeOrderGrey.png')} text="&#xe732;" message="msgCenter_unread_customerRedDot" />),
                        tabBarOnPress:this.tabBarOnPress,
                    },
                },
                MainMine: {
                    screen: MainMine,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel: '工作台',
                        tabBarIcon: ({tintColor}) => ( <MainTabIconImage resource={tintColor == global_mainColor.mainColor ?
                            require('../../img/home/HomeworkBlue.png'):require('../../img/home/HomeworkGrey.png')} text="&#xe78b;" message="msgCenter_unread_bMainMineTab"/>),
                        tabBarOnPress:this.tabBarOnPress,
                    },
                },
            },

            {
                tabBarPosition : 'bottom',
                animationEnabled : true,
                swipeEnabled : false,
                backBehavior: 'none',
                tabBarOptions : {
                    tintColor : '#444444',
                    activeTintColor : global_mainColor.mainColor,
                    activeBackgroundColor : '#ffffff',
                    inactiveTintColor : '#9a9a9a',
                    inactiveBackgroundColor : '#ffffff',
                    allowFontScaling:false,
                    showIcon : true,
                    showLabel : true,
                    indicatorStyle : {height:0},
                    style: Style,
                    labelStyle:tabLabelStyle,
                    iconStyle:{width:Display.w1(60)},
                    tabStyle:tabStyle,
                },
            }
        );
        return (
            <View style={[styles.container, styles.line, styles.center, styles.middle, {flex: 1}]}>
                <Tab id="MainTab"/>
                {/*提示货源价格变化*/}
                <PopupTips ref={(ref)=>{this.tip=ref;}}/>
            </View>
        );
    }

    render() {
        return (
            <MainLoad showGuide={false} renderContentView={this.renderContentView}/>
        );
    }
}

export default FurnitureMain;

class MainTabBusinessCardIconImage extends Component<{}> {

    constructor(props) {
        super(props);

        var messageCount = 0;
        if (api.d.allMessageCount) {
            messageCount = api.d.allMessageCount;
        }

        var clerkApplyCount = 0;
        if (api.d.msgCenter_clerkApplyCount) {
            clerkApplyCount = api.d.msgCenter_clerkApplyCount;
        }

        this.state = {
            messageCount: messageCount,
            clerkApplyCount: clerkApplyCount,
        };
    }

    static defaultProps = {
        resource:null,
        text:null,
        contacts:false,
        fontSize:24,
    };

    props : {
        resource:any,
        text:any,
        contacts:PropTypes.bool,
        fontSize:PropTypes.number,
    };

    componentDidMount() {
        this.listenerMessageCount = DeviceEventEmitter.addListener('allMessageCount', (e)=>{
            this.setState({messageCount:e});
        });
        this.listenerClerkApplyCount = DeviceEventEmitter.addListener('msgCenter_clerkApplyCount', (e)=>{
            this.setState({clerkApplyCount:e});
        });
    }

    componentWillUnmount() {
        this.listenerMessageCount && this.listenerMessageCount.remove();
        this.listenerClerkApplyCount && this.listenerClerkApplyCount.remove();
    }

    render() {
        //需求是：名片tab显示聊天数，聊天数读完后显示名片的红点（也就是有没有申请名片）；
        var bBusinessCardContacts = true;
        if (this.state.messageCount > 0) {
            bBusinessCardContacts = true;
        }else if (this.state.clerkApplyCount > 0) {
            bBusinessCardContacts = false;
        }

        var TabHeight = 66;
        if (Platform.isPad){
            TabHeight = 50;
        }else {
            TabHeight = 66;
        }
        var TabWidth = Display.w1(60)
        var redView = null;
        if (bBusinessCardContacts && this.state.messageCount > 0) {
            redView = <View style={[styles.centerView,{
                top:4,
                right:Display.w1(10),
                position:'absolute',
                height:Display.w1(13),
                paddingRight:4,
                paddingLeft:4,
                backgroundColor:'#ff0000',
                borderRadius:20}]}>
                <TextView style={[{fontSize:10,color:'#ffffff'}]}>{this.state.messageCount < 99 ? this.state.messageCount : '99+'}</TextView>
            </View>
        }else if (!bBusinessCardContacts) {
            redView = <View style={[{
                width:8,
                height:8,
                top:4,
                right:TabWidth/2-Display.w1(12),
                position:'absolute',
                borderRadius:4,
                borderWidth:this.state.clerkApplyCount > 0 ? 1 : 0,
                borderColor:this.state.clerkApplyCount > 0 ? '#FF0000' : '#00000000',
                backgroundColor:this.state.clerkApplyCount > 0 ? '#FF0000' : '#00000000',}]}/>
        }

        return (
            <View style={[styles.centerView,{width:TabWidth,height:Display.w(66+30)}]}>
                {/*<TextView style={{color: this.props.tintColor, fontFamily: 'iconfont', fontSize: this.props.fontSize}}>{this.props.text}</TextView>*/}
                <Image style={{width:Display.w(TabHeight),height:Display.w(TabHeight)}} source={this.props.resource}></Image>
                {
                    redView
                }
            </View>
        );
    }
}
