'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {
    View, Image, TouchableOpacity, Dimensions, PixelRatio, Platform, BackHandler, DeviceEventEmitter,
    StyleSheet
} from 'react-native';

import ScrollableTabView from 'react-native-scrollable-tab-view'

import styles from "../core/styles";
import NavView from '../core/NavView';
import UserView from "../core/UserView";
import Display from "../core/Display";
import util from "../core/util";
import press from "../core/press";
import MultiView from "../component/multiview";
import TextView from "../component/TextView";
import StatusBar from "../component/StatusBar";
import ShareWechat from "../component/shareModule/ShareWechat";

import StatusBarAndroid from "../component/StatusBarAndroid";
import MerchantEnterProtocol from "./MerchantEnterProtocol";
import ProtocolSign from "./ProtocolSign";
import IndustryConstant from "../industry/IndustryConstant";
import CorporateAccountInformation from "./CorporateAccountInformation";

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

class PersonalProtocolSign extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
        }
    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    renderContentView = () => {
        return (
            <View style={{flex:1}}  >
                <ScrollableTabView
                    renderTabBar={() => <HomeBarComponent exitView={this.getBackView()}/>}
                    locked={false}
                    initialPage={0}
                    tabBarPosition={'top'}
                >
                    <View tabLabel={'协议列表'} style={{flex:1}}>
                        <ProtocolSign/>
                    </View>
                    <View tabLabel={'对公账号'} style={{flex:1}}>
                        <CorporateAccountInformation isSubTab={true}/>
                    </View>
                </ScrollableTabView>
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

export default PersonalProtocolSign;

const HomeBarComponent = (props) => {
    function RenderItem(name, page, isTabActive, onPressHandler) {

        const textStyle = {
            fontSize: 17,
            fontWeight: isTabActive ? 'bold' : 'normal',
            color: isTabActive ? global_mainColor.mainColor : global_mainColor.textBlack,
        }

        const marginRight = page === 0 ? Display.w1(40) : 0

        return (
            <TouchableOpacity
                onPress={() => onPressHandler(page)}
                key={name}
                style={[styles.centerView, {
                    paddingTop: Display.w1(8),
                    marginRight: marginRight
                }]}
            >
                <TextView style={textStyle}>
                    {name}
                </TextView>
                <View style={{
                    marginTop: Display.w1(6),
                    height: Display.w1(4),
                    width: Display.w1(24),
                    borderRadius: Display.w1(2),
                    backgroundColor: isTabActive ? global_mainColor.mainColor : "transparent"
                }} />
            </TouchableOpacity>
        )
    }

    return (
        <View style={{backgroundColor:'#fff'}}>
            <StatusBar/>
            <StatusBarAndroid isWhite={true} />
            <View style={[styles.line, styles.centerView, {width:'100%'}]}>
                <View style={[styles.absolute, {left:0}]}>
                    {props.exitView}
                </View>
                {
                    props.tabs.map((name, page) => {
                        const isTabActive = props.activeTab === page
                        global.globol_currentPageInClerk = props.activeTab
                        return RenderItem(name, page, isTabActive, props.goToPage)
                    })
                }
                {
                    props.activeTab == 1 ?
                        <View style={[styles.absolute, {right:0}]}>
                            {props.rightView}
                        </View>
                        :null
                }
            </View>
        </View>
    )

}

const curStyles = StyleSheet.create({
    wrap: {
        backgroundColor: '#fff',
        height: Display.w1(44),
        // paddingHorizontal: Display.w1(16)
    },
    iconBox: {
        width: Display.w1(20),
        height: Display.w1(20),
        tintColor: '#333333'
    },
    iconCard: {
        width: Display.w1(52), height: Display.w1(44)
    },
    behindBox: {
        width: Display.w1(104)
    }
})