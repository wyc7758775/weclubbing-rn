'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View,
    FlatList,
    TouchableOpacity,
    Image,
    NativeModules,
    DeviceEventEmitter,
    RefreshControl,
    ScrollView
} from 'react-native';

import api from "../core/api";
import styles from "../core/styles";
import NavView from '../core/NavView';
import Display from '../core/Display';

import StatusBarIOS from "../component/StatusBar";
import ArrowLeft from "../component/ArrowLeft";
import StatusBarAndroid from "../component/StatusBarAndroid";
import MineLearningGarden from "../study/MineLearningGarden";


class GroupSourcePlazaExample extends NavView {

    constructor(props) {
        super(props);
    }

    componentDidMount() {
    }
    componentWillUnmount(){
    }

    render() {
        return (
            <View style={{flex:1}}>
                <ScrollView style={[styles.container]}>
                    <Image style={{width:'100%', height:Display.w1(1033)}} source={require('../img/ground/plaza_example.png')}/>
                    <TouchableOpacity style={[styles.absolute, {bottom:Display.w1(16), left: Display.w1(16)}]} onPress={()=>{ this.openView('MineLearningGarden') }}>
                        <Image style={{width:Display.w1(343), height:Display.w1(44)}} source={require('../img/ground/plaza_example_btn.png')}/>
                    </TouchableOpacity>
                </ScrollView>
                {/*标题栏*/}
                <View style={[styles.absolute]}>
                    <View style={{height: Display.w1(44)}}>
                        <StatusBarIOS/>
                        <StatusBarAndroid isWhite={false} />
                    </View>
                    <View style={[styles.line, styles.middle, {paddingHorizontal: Display.w1(16)}]}>
                        <TouchableOpacity style={[styles.centerView, {
                            width: Display.w1(32),
                            height: Display.w1(32),
                            borderRadius: Display.w1(32),
                            backgroundColor: '#00000050'
                        }]} onPress={this.exitView}>
                            <ArrowLeft width={Display.w1(11)} height={Display.w1(19)} stroke={'#ffffff'}/>
                        </TouchableOpacity>
                        <View style={styles.flex}/>
                    </View>
                </View>
            </View>
        );
    }
}

export default GroupSourcePlazaExample;
