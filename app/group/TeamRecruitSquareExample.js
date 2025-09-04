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
import StatusBarAndroid from "../component/StatusBarAndroid";
import MerchantClertApply from "../card/MerchantClertApply";
import MerchantClerkSearch from "../card/MerchantClerkSearch";


class TeamRecruitSquareExample extends NavView {
    constructor(props) {
        super(props);

        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key) {
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }
    }

    componentDidMount() {
    }
    componentWillUnmount(){
    }

    // gotoMineClerk = () => {
    //     if (this.goBackKey) {
    //         DeviceEventEmitter.emit('mainTabJumpTo');
    //         this.props.navigation.goBack(this.goBackKey);
    //     }
    // }

    applyClerk = () => {
        this.openView('TeamRecruitSquare');
    }

    render() {
        return (
            <View style={{flex:1}}>
                <ScrollView style={[styles.container]}>
                    <Image style={{width:'100%', height:Display.w1(1140)}} source={require('../img/ground/TeamRecruitSquareExample.png')}/>
                    {/*<TouchableOpacity style={[styles.absolute, {bottom:Display.w1(16), left: Display.w1(16)}]} onPress={this.gotoMineClerk}>*/}
                        {/*<Image style={{width:Display.w1(343), height:Display.w1(44)}} source={require('../img/ground/Button_violet.png')}/>*/}
                    {/*</TouchableOpacity>*/}
                    <TouchableOpacity style={[styles.absolute, {bottom:Display.w1(16), left: Display.w1(16)}]} onPress={this.applyClerk}>
                        <Image style={{width:Display.w1(343), height:Display.w1(44)}} source={require('../img/ground/Button_violet.png')}/>
                    </TouchableOpacity>
                </ScrollView>
                {/*标题栏*/}
                <View style={[styles.absolute]}>
                    <View style={{height: Display.w1(44)}}>
                        <StatusBarIOS/>
                        <StatusBarAndroid isWhite={false} />
                    </View>
                    <View style={[styles.line, styles.middle, {paddingHorizontal: Display.w1(16)}]}>
                        {this.getBackView('bgWhite')}
                        <View style={styles.flex}/>
                    </View>
                </View>
            </View>
        );
    }
}

export default TeamRecruitSquareExample;
