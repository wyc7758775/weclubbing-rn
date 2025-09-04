'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {Dimensions, View,} from 'react-native';

import { createMaterialTopTabNavigator } from 'react-navigation';

import press from "../core/press";
import Display from "../core/Display";
import styles from "../core/styles";
import NavView from '../core/NavView';
import TitleBar from "../component/TitleBar";
import TitleBarW from "../component/TitleBarW";
import TextView from "../component/TextView";
import SearchBar from "./SearchBar";
import constant from "../core/constant";
import SearchBusinessCardPage from "./SearchBusinessCardPage";
import MerchantClerkBrowsingOccasion from "../card/MerchantClerkBrowsingOccasion";

const screenW = Dimensions.get('window').width;

class SearchMerchantBusinessCard extends NavView {

    constructor(props) {
        super(props);
        var selectedTab = 'MerchantClerkBrowsingOccasion';
        if(this.props.navigation.state.params){
            if(this.props.navigation.state.params.selectedTab) {
                selectedTab = this.props.navigation.state.params.selectedTab;
            }
        }
        this.selectedTab = selectedTab;
    }

    render(){
        let Tab = createMaterialTopTabNavigator(
            {
                SearchBusinessCardPage: {
                    screen: SearchBusinessCardPage,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {return (
                            tintColor =="#323232" ?
                                <View style={[styles.center,styles.middle, {height:Display.w1(36)}]}>
                                    <TextView style={{fontSize:16, color:'#323232'}}>名片</TextView>
                                    <View style={{marginTop:3,height:Display.w1(4),width:Display.w1(20),borderRadius: 5,backgroundColor:global_mainColor.mainColor}}></View>
                                </View>:
                                <View style={[styles.center,styles.middle, {height:Display.w1(36)}]}>
                                    <TextView style={{fontSize:16, color:'#a0a0a0'}}>名片</TextView>
                                    <View style={{marginTop:3,height:Display.w1(4),width:Display.w1(20),borderRadius: 5,backgroundColor:"#ffffff"}}></View>
                                </View>
                        )},
                    }
                },
                MerchantClerkBrowsingOccasion: {
                    screen: MerchantClerkBrowsingOccasion,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {return (
                            tintColor =="#323232" ?
                                <View style={[styles.center,styles.middle, {height:Display.w1(36)}]}>
                                    <TextView style={{fontSize:16, color:'#323232'}}>场合</TextView>
                                    <View style={{marginTop:3,height:Display.w1(4),width:Display.w1(20),borderRadius: 5,backgroundColor:global_mainColor.mainColor}}></View>
                                </View>:
                                <View style={[styles.center,styles.middle, {height:Display.w1(36)}]}>
                                    <TextView style={{fontSize:16, color:'#a0a0a0'}}>场合</TextView>
                                    <View style={{marginTop:3,height:Display.w1(4),width:Display.w1(20),borderRadius: 5,backgroundColor:"#ffffff"}}></View>
                                </View>
                        )},
                    }
                },
            },
            {
                initialRouteName:this.selectedTab,
                tabBarPosition : 'top',
                animationEnabled : false,
                swipeEnabled : false,
                backBehavior: 'none',
                tabBarOptions : {
                    tintColor : '#A0A0A0',
                    activeTintColor : '#323232',
                    indicatorStyle : {height:0,width:20,backgroundColor:'#bf95f4'},
                    activeBackgroundColor : '#DFDFDF',
                    inactiveTintColor : '#A1A1A1',
                    inactiveBackgroundColor : '#DFDFDF',
                    showIcon : false,
                    showLabel : true,
                    style: {backgroundColor: 'transparent', },
                    tabStyle:{padding:0}
                },
            }
        );

        let rightView = <View style={[styles.padding4,{width:constant.WINDOW.width - Display.w1(50), height:44}]}><SearchBar searchKey="search"/></View>;
        return (
            <View style={styles.container}>
                {/*<TitleBar leftView={this.getBackView()} titleView={<View style={[styles.padding4,{width:constant.WINDOW.width - Display.w1(50), height:44}]}><SearchBar searchKey="search"/></View>}/>*/}
                <TitleBarW leftView={this.getBackView()} rightView={rightView} rightStyle={{paddingRight: Display.w1(16)}}/>
                {/* <Tab/> */}
                <SearchBusinessCardPage />
            </View>
        );
    }

}

export default SearchMerchantBusinessCard;
