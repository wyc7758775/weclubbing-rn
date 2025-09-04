'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {Dimensions, View, Platform} from 'react-native';

import { createMaterialTopTabNavigator } from 'react-navigation';

import press from "../core/press";
import Display from "../core/Display";
import styles from "../core/styles";
import NavView from '../core/NavView';
import util from '../core/util';
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import StatusBar from "../component/StatusBar";
import StatusBarAndroid from "../component/StatusBarAndroid";

import SearchBar from "./SearchBar";
import constant from "../core/constant";
import SearchContentPageAllTab from "./SearchContentPageAllTab";
import SearchProduct from "./SearchProduct";
import SearchContentPageNewsTab from "./SearchContentPageNewsTab";

const screenW = Dimensions.get('window').width;

class SearchAllContentPage extends NavView {

    constructor(props) {
        super(props);
        var selectedTab = 'SearchContentPageAllTab';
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
                SearchContentPageAllTab: {
                    screen: SearchContentPageAllTab,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {return (
                            tintColor =="#323232" ?
                                <View style={[styles.center,styles.middle, {height:Display.w1(36)}]}>
                                    <TextView style={{fontSize:16, color:'#323232'}}>全部</TextView>
                                    <View style={{marginTop:3,height:Display.w1(4),width:Display.w1(20),borderRadius: 5,backgroundColor:global_mainColor.mainColor}}></View>
                                </View>:
                                <View style={[styles.center,styles.middle, {height:Display.w1(36)}]}>
                                    <TextView style={{fontSize:16, color:'#a0a0a0'}}>全部</TextView>
                                    <View style={{marginTop:3,height:Display.w1(4),width:Display.w1(20),borderRadius: 5,backgroundColor:"#ffffff"}}></View>
                                </View>
                        )},
                    }
                },
                SearchProduct: {
                    screen: SearchProduct,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {return (
                            tintColor =="#323232" ?
                                <View style={[styles.center,styles.middle, {height:Display.w1(36)}]}>
                                    <TextView style={{fontSize:16, color:'#323232'}}>商品</TextView>
                                    <View style={{marginTop:3,height:Display.w1(4),width:Display.w1(20),borderRadius: 5,backgroundColor:global_mainColor.mainColor}}></View>
                                </View>:
                                <View style={[styles.center,styles.middle, {height:Display.w1(36)}]}>
                                    <TextView style={{fontSize:16, color:'#a0a0a0'}}>商品</TextView>
                                    <View style={{marginTop:3,height:Display.w1(4),width:Display.w1(20),borderRadius: 5,backgroundColor:"#ffffff"}}></View>
                                </View>
                        )},
                    }
                },
                SearchContentPageNewsTab: {
                    screen: SearchContentPageNewsTab,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {return (
                            tintColor =="#323232" ?
                                <View style={[styles.center,styles.middle, {height:Display.w1(36)}]}>
                                    <TextView style={{fontSize:16, color:'#323232'}}>动态</TextView>
                                    <View style={{marginTop:3,height:Display.w1(4),width:Display.w1(20),borderRadius: 5,backgroundColor:global_mainColor.mainColor}}></View>
                                </View>:
                                <View style={[styles.center,styles.middle, {height:Display.w1(36)}]}>
                                    <TextView style={{fontSize:16, color:'#a0a0a0'}}>动态</TextView>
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
        let titleHeight = Platform.OS === 'ios' ? Display.w1(45) + util.iphoneStatusBarHeight() : Display.w1(45);
        return (
            <View style={styles.container}>
                {/*<TitleBar leftView={this.getBackView()} titleView={<View style={[styles.padding4,{width:constant.WINDOW.width - 100, height:Display.w1(36)}]}><SearchBar searchKey="search" bShowRightView={true}/></View>}/>*/}
                <View style={[{backgroundColor:'#fff'}]}>
                    <StatusBarAndroid/>
                    <StatusBar backgroundColor={'#fff'}/>
                    <View style={[styles.editLine, {height:titleHeight}]}>
                        {this.getBackView()}
                        <View style={styles.flex}>
                            <SearchBar searchKey="search" bShowRightView={true}/>
                        </View>
                    </View>
                </View>
                <Tab/>
            </View>
        );
	}

}

export default SearchAllContentPage;
