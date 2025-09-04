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
import MineLearningTypeImage from "./MineLearningTypeImage";
import MineLearningTypeAudio from "./MineLearningTypeAudio";
import MineLearningTypeVideo from "./MineLearningTypeVideo";


const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//学习园地
class MineLearningGardenManager extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
        }
    }

    componentDidMount() {

    }

    componentWillUnmount(){
    }

    rightView = () => {
        return(
            <View style={[{marginRight:Display.w1( 16)}]}>
                <TouchableOpacity style={[styles.centerView,{width:Display.w1(25),height:Display.w1(25)}]} onPress={()=>{this.openView('ServiceIndex')}}>
                    <Image source={require("../img/empty/Learn_icon_service.png")} style ={{resizeMode:'contain', width:Display.w1(20),height:Display.w1(19.5)}}/>
                </TouchableOpacity>
            </View>
        );
    }

    renderContentView = () => {
        var tabNameArr = ['MineLearningTypeImage', 'MineLearningTypeVideo','MineLearningTypeAudio'];
        var tabName = tabNameArr[0];
        if (!tabName){
            tabName = 'MineLearningTypeImage';
        }

        let Tab = createMaterialTopTabNavigator(
            {
                MineLearningTypeImage: {
                    screen: MineLearningTypeImage,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {
                            return (
                                tintColor !="#ffffff" ?
                                    <View style={[styles.centerView,styles.middle,{width:Display.w1(72), height:Display.w1(28),borderRadius:Display.w1(14),backgroundColor:"#d8e7f6"}]}>
                                        <TextView style={{fontSize:14, color:global_mainColor.mainColor}}>图文教学</TextView>
                                        {/*<View style={{borderRadius:8,marginTop:3,height:3,width:20,backgroundColor:global_mainColor.mainColor}}></View>*/}
                                    </View>:
                                    <View style={[styles.centerView,styles.middle,{width:Display.w1(72), height:Display.w1(28),borderRadius:Display.w1(14),backgroundColor:"#ffffff"}]}>
                                        <TextView style={{fontSize:14, color:'#37424D'}}>图文教学</TextView>
                                        {/*<View style={{borderRadius:8,marginTop:3,height:3,width:20,backgroundColor:"#ffffff"}}></View>*/}
                                    </View>
                            )},
                    },
                },
                MineLearningTypeVideo: {
                    screen: MineLearningTypeVideo,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {return (
                            tintColor !="#ffffff" ?
                                <View style={[styles.centerView,styles.middle,{width:Display.w1(72), height:Display.w1(28),borderRadius:Display.w1(14),backgroundColor:"#d8e7f6"}]}>
                                    <TextView style={{fontSize:14, color:global_mainColor.mainColor}}>视频教学</TextView>
                                    {/*<View style={{borderRadius:8,marginTop:3,height:3,width:20,backgroundColor:global_mainColor.mainColor}}></View>*/}
                                </View>:
                                <View style={[styles.centerView,styles.middle,{width:Display.w1(72), height:Display.w1(28),borderRadius:Display.w1(14),backgroundColor:"#ffffff"}]}>
                                    <TextView style={{fontSize:14, color:'#37424D'}}>视频教学</TextView>
                                    {/*<View style={{borderRadius:8,marginTop:3,height:3,width:20,backgroundColor:"#ffffff"}}></View>*/}
                                </View>
                        )},
                    }
                },
                MineLearningTypeAudio: {
                    screen: MineLearningTypeAudio,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {return (
                            tintColor !="#ffffff" ?
                                <View style={[styles.centerView,styles.middle,{width:Display.w1(72), height:Display.w1(28),borderRadius:Display.w1(14),backgroundColor:"#d8e7f6"}]}>
                                    <TextView style={{fontSize:14, color:global_mainColor.mainColor}}>音频教学</TextView>
                                    {/*<View style={{borderRadius:8,marginTop:3,height:3,width:20,backgroundColor:global_mainColor.mainColor}}></View>*/}
                                </View>:
                                <View style={[styles.centerView,styles.middle,{width:Display.w1(72), height:Display.w1(28),borderRadius:Display.w1(14),backgroundColor:"#ffffff"}]}>
                                    <TextView style={{fontSize:14, color:'#37424D'}}>音频教学</TextView>
                                    {/*<View style={{borderRadius:8,marginTop:3,height:3,width:20,backgroundColor:"#ffffff"}}></View>*/}
                                </View>
                        )},
                    },
                },
            },
            {
                initialRouteName:tabName,
                tabBarPosition : 'top',
                animationEnabled : false,
                swipeEnabled : true,
                backBehavior: 'none',
                tabBarOptions : {
                    tintColor : '#ffffff',
                    inactiveTintColor : '#ffffff',
                    showIcon : false,
                    showLabel : true,
                    indicatorStyle : {height:0,width:20,backgroundColor:global_mainColor.mainColor},
                    style: {width:constant.WINDOW.width-100,height:Display.w1(60), backgroundColor:'transparent',justifyContent: 'center'},
                    labelStyle:{padding:0, margin:0, fontSize:14},
                    tabStyle:{padding:0, margin:0, height:Display.w1(36)},
                    iconStyle:{width:56, height:56}
                },
            }
        );



        return (
            <View style={[styles.container,{backgroundColor:'#f4f4f4'}]}>
                <TitleBar leftView={this.getBackView()} titleView={'学习园地'} rightView={this.rightView()}/>
                <Tab/>
            </View>
        );
    }



    render = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    // render() {
    //     return (
    //         <UserView view={this.renderView} />
    //     );
    // }
}
export default MineLearningGardenManager;
