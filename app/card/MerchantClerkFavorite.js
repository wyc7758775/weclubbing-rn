'use strict';
import React, {Component} from 'react';
import PropTypes from 'prop-types';

import {
    View, DeviceEventEmitter, TouchableOpacity, FlatList, RefreshControl, Image, Dimensions,
    Platform
} from 'react-native';


import {createBottomTabNavigator} from "react-navigation";

import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import Display from "../core/Display";
import NavView from '../core/NavView';
import UserView from "../core/UserView";

import MultiView from "../component/multiview/index";
import TitleBar from "../component/TitleBar";

import MainTabIconImage from "../MainTabIconImage";
import MerchantClerkFavoriteCompany from "../pages/mainClerk/pages/addressList/MerchantClerkFavoriteCompany"
import MerchantClerkFavoriteOccasion from "./MerchantClerkFavoriteOccasion"
import ActionAdd from "../component/ActionAdd";
import * as RequestPermissionAndroid from "../RequestPermissionAndroid";

const screenH = Dimensions.get('window').height;

class MerchantClerkFavorite extends NavView {

    constructor(props) {
        super(props);


        this.state = {
            status:"content",
        }
    }

    componentDidMount() {
        if(Platform.OS === 'android'){
            RequestPermissionAndroid.checkContactsPermissions();
        }
    }
    componentWillUnmount(){
    }

    btnRightView = (index) => {
        if (index == 2) {
            this.openView('MerchantClerkOccasionNew');
        }else {
            this.openView('Scan',{inputType:1});
        }

    }

    onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        api.d.ScreenHeight = height;
    }

    tabBarOnPress = (props) => {
        if(Platform.OS === 'ios'){
            if(props.navigation.state.routeName == 'MerchantClerkFavoriteOccasion'){
                if (this.titleBarRef) {
                    this.titleBarRef.setState({curTabIndex:2});
                }
            }else if(props.navigation.state.routeName == 'MerchantClerkFavoriteCompany'){
                if (this.titleBarRef) {
                    this.titleBarRef.setState({curTabIndex:1});
                }
            }else if(props.navigation.state.routeName == 'MerchantClerkFavoritePersonMine'){
                if (this.titleBarRef) {
                    this.titleBarRef.setState({curTabIndex:0});
                }
            }
            props.navigation.navigate(props.navigation.state.routeName);
        }
        if(Platform.OS === 'android'){
            //场合页面
            if(props.scene.index == 1){
                if (this.titleBarRef) {
                    this.titleBarRef.setState({curTabIndex:2});
                }
            }else {
                if (this.titleBarRef) {
                    this.titleBarRef.setState({curTabIndex:1});
                }
            }
            props.jumpToIndex(props.scene.index);
        }
    }

    renderContentView = () => {

        var Style = {backgroundColor: '#fff'};
        var tabLabelStyle = {padding:0, margin:0, fontSize:10};
        var tabStyle = {borderWidth:0, height:Display.w1(48)};
        if (screenH > 1000){
            Style = {height: 70, backgroundColor: '#fff'};
            tabLabelStyle = {padding:0, margin:0, fontSize:10, marginLeft: 0};
            tabStyle = {flexDirection: "column", padding:8};
        }

        let Tab = createBottomTabNavigator(
            {

                MerchantClerkFavoriteCompany: {
                    screen: MerchantClerkFavoriteCompany,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel: '企业',
                        tabBarIcon: ({tintColor}) => ( <MainTabIconImage resource={tintColor == global_mainColor.mainColor ?
                            require('../img/icon/companyTab.png'):require('../img/icon/companyTab_grap.png')}/>),
                        tabBarOnPress:this.tabBarOnPress,
                    },
                },
                MerchantClerkFavoriteOccasion: {
                    screen: MerchantClerkFavoriteOccasion,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel: '场合',
                        tabBarIcon: ({tintColor}) => ( <MainTabIconImage resource={tintColor == global_mainColor.mainColor ?
                            require('../img/icon/occasionTab.png'):require('../img/icon/occasionTab_grap.png')}/>),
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
                    tintColor : '#a0a0a0',
                    activeTintColor : global_mainColor.mainColor,
                    activeBackgroundColor : '#ffffff',
                    inactiveTintColor : '#9a9a9a',
                    inactiveBackgroundColor : '#ffffff',
                    allowFontScaling:false, //IOS屏蔽系统字体大小设置
                    showIcon : true,
                    showLabel : true,
                    indicatorStyle : {height:0},
                    style: Style,
                    labelStyle:tabLabelStyle,//字体style
                    tabStyle:tabStyle, //底部导航栏style
                },
            }
        );

        return (
            <View style={styles.container} onLayout={this.onLayout}>
                <TitleBarView rightViewOnPress={this.btnRightView}
                          ref={(ref)=>{
                              this.titleBarRef=ref;
                          }}
                />
                {/* <Tab id="MerchantClerkFavoriteTab"/> */}
                <MerchantClerkFavoriteCompany isSecondPage={true}/>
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
            <UserView view={this.renderView} />
        );
    }
}


class TitleBarView extends NavView {

    constructor(props) {
        super(props);
        this.Height = 0;

        this.state = {
            curTabIndex:0,
        }
    }

    static defaultProps = {
        rightViewOnPress:null,
    };

    props : {
        rightViewOnPress:PropTypes.func,
    };

    render(){
        var rightView = this.state.curTabIndex == 2 ?
            <View style={[styles.line, styles.middle, {marginRight:Display.w1(15)}]}>
                <TouchableOpacity style={[styles.paddingTop4,styles.paddingBottom4,styles.paddingRight8,styles.paddingLeft8]} onPress={() => this.openView("SearchBusinessCard")}>
                    <Image source={require('../img/search.png')} style={[{marginRight: Display.w1(23),width:18,height:18, tintColor:'#323232'}]}/>
                </TouchableOpacity>
                <ActionAdd width={Display.w1(20)} height={Display.w1(20)} strokeWidth={1} stroke={'#323232'} padding={0} onPress={()=>{
                    if (this.props.rightViewOnPress) {
                        this.props.rightViewOnPress(this.state.curTabIndex);
                    }
                }}/>
            </View>
            :
            <View style={[styles.line, styles.middle, {marginRight:Display.w1(15)}]}>
                <TouchableOpacity style={[styles.paddingTop4,styles.paddingBottom4,styles.paddingRight8,styles.paddingLeft8]} onPress={() => this.openView("SearchBusinessCard")}>
                    <Image source={require('../img/search.png')} style={[{marginRight: Display.w1(23),width:18,height:18, tintColor:'#323232'}]}/>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.paddingTop4,styles.paddingBottom4,styles.paddingRight8,styles.paddingLeft8]} onPress={press.onPress(this.props.rightViewOnPress, this.state.curTabIndex)} activeOpacity={0.6}>
                    <Image source={require('../img/scan.png')} style={[{marginRight:5,width:18,height:18, tintColor:'#323232'}]}/>
                </TouchableOpacity>
            </View>

        return (
            <TitleBar leftView={this.getBackView()} titleView={'通讯录'} rightView={rightView}/>
        );

    }
}

export default MerchantClerkFavorite;
