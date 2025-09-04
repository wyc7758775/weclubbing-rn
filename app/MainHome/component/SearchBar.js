"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import PropTypes from 'prop-types';

import React, { PureComponent } from 'react';
import {DeviceEventEmitter, View,Image,TouchableOpacity} from 'react-native';

import Swiper from 'react-native-swiper';

import api from "../../core/api";
import styles from "../../core/styles";
import constant from "../../core/constant";
import Display from "../../core/Display";
//import AnalyticsUtil from "../../AnalyticsUtil";
import util from "../../core/util";
import press from "../../core/press";

import StatusBarIOS from "../../component/StatusBar";
import StatusBarAndroid from "../../component/StatusBarAndroid";
import TextView from "../../component/TextView";

const AdsViewHeight = Display.w1(152)

class SearchBar extends PureComponent<{}> {

    constructor(props) {
        super(props);
    }

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    btnSearch = () => {
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'SearchHistory'});
    }

    render() {
        return(
            <View style={{width:constant.WINDOW.width, height:Display.w1(88), backgroundColor:global_mainColor.backgroundColor}}>
                <View style={{height: Display.w1(44)}}>
                    <StatusBarIOS/>
                    <StatusBarAndroid isWhite={false} />
                </View>
                <View style={[styles.editLine, {height: Display.w1(44), paddingHorizontal: Display.w1(12)}]}>
                    <TouchableOpacity activeOpacity={0.6} onPress={this.btnSearch}
                                      style={[styles.editLine, styles.flex, {
                                          paddingLeft: Display.w1(12),
                                          borderRadius: 16,
                                          height: Display.w1(32),
                                          backgroundColor:'#fff'
                                      }]}>
                        <Image source={require('../../img/mainhome/icon_search.png')} style={[{ width: Display.w1(20), height: Display.w1(20), tintColor:'#858C96' }]} />
                        <TextView style={{fontSize:14, color:"#858C96", marginLeft:Display.w1(5)}}>请输入查找内容</TextView>
                        <View style={styles.flex}/>
                        <TouchableOpacity activeOpacity={0.6} style={[styles.centerView, {
                            height: Display.w1(32),
                            paddingHorizontal: Display.w1(12),
                        }]}
                                          onPress={press.onPress(() => {
                                              DeviceEventEmitter.emit('NavView', {
                                                  func: 'navigate',
                                                  name: "Scan",
                                                  options: { inputType: 1 }
                                              });
                                          })}>
                            <Image source={require('../../img/mainhome/icon_scan.png')} style={{width: Display.w1(20), height: Display.w1(20), tintColor:'#858C96'}}/>
                        </TouchableOpacity>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

}

export default SearchBar;
