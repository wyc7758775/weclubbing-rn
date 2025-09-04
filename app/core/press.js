"use strict";

import React from 'react';
import {
    Keyboard,
    DeviceEventEmitter,
} from 'react-native';

import * as _ from 'lodash';

import api from './api';

var onPress = function(func, data){
    Keyboard.dismiss();
    try{
        if(func){
            if(data !== undefined){
                func(data);
            } else {
                func();
            }
        }
    } catch (e){
        console.log("onPress", e.toString());
    }
};

exports.onPress = function(func, data) {
    if(func == null)return null;
    return _.throttle(() => {
        onPress(func, data);
    }, 2000, {leading: true, trailing: false});
};

var onLogin = function(func, data){
    Keyboard.dismiss();
    if(func == null)return null;
    let user = api.d.user;
    if(user == null){
		DeviceEventEmitter.emit('NavView',{func:'navigate', name:"Login", options:null});
    } else {
        onPress(func, data);
    }
};

exports.onLogin = function(func, data) {
    if(func == null)return null;
    return _.throttle(() => {
        onLogin(func, data);
    }, 1000, {leading: true, trailing: false});
};

exports.onPressProps = function(props, pressKey = "onPress", dataKey = "data") {
    let pressLogin = pressKey + "Login";
    let func = props[pressKey];
    let data = props[dataKey];
    let login = props[pressLogin];
    if(func == null)return null;

    return _.throttle(() => {
        if(login){
            onLogin(func, data);
        } else {
            onPress(func, data);
        }
    }, 1000, {leading: true, trailing: false});
};
