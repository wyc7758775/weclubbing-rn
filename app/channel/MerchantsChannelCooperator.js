"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    FlatList,
    Platform,
    Dimensions,
    ScrollView,
    RefreshControl,
    BackHandler} from 'react-native';

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import press from "../core/press";
import NavView from "../core/NavView";
import util from "../core/util";
import UserView from "../core/UserView";

import constant from "../core/constant";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import {createMaterialTopTabNavigator} from "react-navigation";
import MerchantsChannelCooperativeAgent  from "./MerchantsChannelCooperativeAgent";
import MerchantsChannelCooperativeBusiness from "./MerchantsChannelCooperativeBusiness";
import Toast from "react-native-root-toast";
import ActionAdd from "../component/ActionAdd";
import MerchantTypePermission from "../core/util/MerchantTypePermission";
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";


//代理管理
class MerchantsChannelCooperator extends NavView {

    constructor(props) {
        super(props);
        //int类型
        this.jumpTabIndex = 0;
        if (this.props.navigation.state.params && this.props.navigation.state.params.jumpTabIndex) {
            this.jumpTabIndex = this.props.navigation.state.params.jumpTabIndex;
        }

        this.state = {
            status:'content',
            showAdd:this.jumpTabIndex,
            AddGruop:false,
        }

        this.screenW = Dimensions.get('window').width;
        this.screenH = Dimensions.get('window').height;
    }

    componentDidMount() {
        // 查询加入和创建的群组
        if (api.d.user) {
            api.huanXinImGroupJoinedgroups(api.d.user.id,this.GroupJoinedgroupsSuccess, this.GroupJoinedgroupsError);
        }
    }
    componentWillUnmount(){
    }

    GroupJoinedgroupsSuccess = (status, resultCode, message, data) => {
        if (data == null || data == undefined || data.length < 0){
            return;
        }

        var isEnterprise = false;
        let groudData = {};
        for (let i = 0; i < data.length; i++)  {
            let datasou = data[i];
            if (datasou.type == 2 && datasou.owner == api.d.user.id){
                groudData = datasou;
                isEnterprise = true;
            }
        }

        if (isEnterprise){
            this.setState({AddGruop:true});
        } else {

        }
    }

    GroupJoinedgroupsError  = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    btnNewDragon = () => {
        // if (this.state.pastDue) {
        //     this.setState({closePastDueTips:false});
        //     Toast.show('您的企业入驻时间已到期，暂时不能使用该功能', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        // }else{
        //     this.openView('MerchantActivityNew', {merchantData:this.state.merchantData})
        // }
        //{merchantData:this.state.merchantData}

    }


    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.screenH = height;
    }

    addNote = () =>{
        this.openView('MerchantsChannelSelectAgency',{type:0})
    }

    rightView = () =>{
        return(
            <ActionAdd onPress={this.addNote} width={Display.w1(18)} height={Display.w1(18)} marginRight={5} stroke='#323232'/>
        )
    }

    isChannelStatus = () => {
        if (api.d.user && MerchantTypePermission.merchantHavePermission(api.d.user.merchantType, 'channel') && api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA) {
            return true;
        }
        return false;
    }

    tabBarOnPress = (props) => {

        // if (props.navigation.state.routeName === 'Agent'){
        //     console.warn(props.navigation.state.routeName);
        // } else {
        //     console.warn(props.navigation.state.routeName);
        // }

        // if (props.navigation.state.routeName == 'MerchantsChannelCooperativeAgent'){
        //     console.warn('尼玛');
        // } else {
        //     console.warn('辣鸡');
        // }

        if(Platform.OS === 'ios'){
            if(props.navigation.state.routeName == 'MerchantsChannelCooperativeAgent'){
                this.setState({showAdd:1});
                if (this.titleBarRef) {
                    this.titleBarRef.setState({curTabIndex:1});
                }
            }else if(props.navigation.state.routeName == 'MerchantsChannelCooperativeBusiness'){
                this.setState({showAdd:0});
                if (this.titleBarRef) {
                    this.titleBarRef.setState({curTabIndex:0});
                }
            }
            props.navigation.navigate(props.navigation.state.routeName);
        }
        if(Platform.OS === 'android'){
            //场合页面
            if(props.scene.index == 1){
                this.setState({showAdd:1});
                if (this.titleBarRef) {
                    this.titleBarRef.setState({curTabIndex:props.scene.index});
                }
            }else {
                this.setState({showAdd:0});
                if (this.titleBarRef) {
                    this.titleBarRef.setState({curTabIndex:props.scene.index});
                }
            }
            props.jumpToIndex(props.scene.index);
        }


    }

    renderContentView = () => {
        var tabNameArr = ['MerchantsChannelCooperativeBusiness','MerchantsChannelCooperativeAgent'];
        var tabName = tabNameArr[this.state.showAdd];
        if (!tabName){
            tabName = 'MerchantsChannelCooperativeBusiness';
        }

        let Tab = createMaterialTopTabNavigator(
            {
                MerchantsChannelCooperativeBusiness: {
                    screen: MerchantsChannelCooperativeBusiness,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {return (
                            tintColor !="#ffffff" ?
                                <View style={[styles.center,styles.middle]}>
                                    <TextView style={{fontSize:14, color:global_mainColor.mainColor}}>供应商</TextView>
                                    <View style={{borderRadius:8,marginTop:3,height:3,width:20,backgroundColor:global_mainColor.mainColor}}></View>
                                </View>:
                                <View style={[styles.center,styles.middle]}>
                                    <TextView style={{fontSize:14, color:'#a0a0a0'}}>供应商</TextView>
                                    <View style={{borderRadius:8,marginTop:3,height:3,width:20,backgroundColor:"#ffffff"}}></View>
                                </View>
                        )},
                        tabBarOnPress:this.tabBarOnPress,
                    }
                },
                MerchantsChannelCooperativeAgent: {
                    screen: MerchantsChannelCooperativeAgent,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {return (
                            tintColor !="#ffffff" ?
                                <View style={[styles.center,styles.middle]}>
                                    <TextView style={{fontSize:14, color:global_mainColor.mainColor}}>代理商</TextView>
                                    <View style={{borderRadius:8,marginTop:3,height:3,width:20,backgroundColor:global_mainColor.mainColor}}></View>
                                </View>:
                                <View style={[styles.center,styles.middle]}>
                                    <TextView style={{fontSize:14, color:'#a0a0a0'}}>代理商</TextView>
                                    <View style={{borderRadius:8,marginTop:3,height:3,width:20,backgroundColor:"#ffffff"}}></View>
                                </View>
                        )},
                        tabBarOnPress:this.tabBarOnPress,
                    },
                },
            },
            {
                initialRouteName:tabName,
                tabBarPosition : 'top',
                animationEnabled : true,
                swipeEnabled : true,
                backBehavior: 'none',
                tabBarOptions : {
                    tintColor : '#ffffff',
                    activeTintColor : global_mainColor.mainColor,
                    activeBackgroundColor : '#DFDFDF',
                    inactiveTintColor : '#ffffff',
                    inactiveBackgroundColor : '#DFDFDF',
                    showIcon : false,
                    showLabel : true,
                    indicatorStyle : {height:0,width:20,backgroundColor:global_mainColor.mainColor},
                    style: {width:constant.WINDOW.width,backgroundColor: 'transparent'},
                    labelStyle:{padding:0, margin:0, fontSize:14},
                    tabStyle:{padding:0, margin:0, height:Display.w1(36)},
                    iconStyle:{width:56, height:56}
                },
            }
        );


        // {backgroundColor: this.state.merchantData ? global_mainColor.mainColor : "#bfbfbf", height:Display.w1(48)}]}
        // onPress={this.state.merchantData ? press.onPress(this.btnNewDragon) : null}
        return (
            <View onLayout={this._onLayout} style={[styles.container]}  >
                <TitleBar leftView={this.getBackView()} titleView={'代理管理'}/>
                {
                    this.isChannelStatus() ?
                        <Tab/>
                        :
                        <MerchantsChannelCooperativeBusiness/>
                }
            </View>
        );
    }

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
export default MerchantsChannelCooperator;
