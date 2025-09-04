"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View} from 'react-native';
import api from "./core/api";
import util from "./core/util";
import styles from "./core/styles";
import press from "./core/press";
import TextView from "./component/TextView";

var once = {unit:'once', per:' / ', name:'次', pname:'每次'};
exports.once = once;

var hour = {unit:'hour', per:' / ', name:'小时', pname:'每小时'};
exports.hour = hour;

var day = {unit:'day', per:' / ', name:'天', pname:'每天'};
exports.day = day;

var endTime = function (time, off, unit) {
    var s = time;
    if(unit == 'hour'){
        s = new Date(time.getFullYear(), time.getMonth(), time.getDate(), time.getHours() + off, time.getMinutes(), 0);
    } else if(unit == 'day'){
        s = new Date(time.getFullYear(), time.getMonth(), time.getDate() + off, time.getHours(), time.getMinutes(), 0);
    } else {
        s = new Date(time.getFullYear(), time.getMonth(), time.getDate(), time.getHours() + off, time.getMinutes(), 0);
    }
    return s;
};
exports.endTime = endTime;

var nameTime = function(unit){
    var s = '';
    if(unit == 'hour'){
        s = hour.name;
    } else if(unit == 'day'){
        s = day.name;
    } else {
        s = once.name;
    }
    return s;
};
exports.nameTime = nameTime;

var name = function(unit){
    var s = '';
    if(unit == 'hour'){
        s = hour.name;
    } else if(unit == 'day'){
        s = day.name;
    } else {
        s = once.name;
    }
    return s;
};
exports.name = name;

var tips = function(unit){
    var s = '';
    if(unit == 'hour'){
        s = hour.per + hour.name;
    } else if(unit == 'day'){
        s = day.per + day.name;
    } else {
        s = once.per +  once.name;
    }
    return s;
};
exports.tips = tips;

var clone = function(tag){
    if(!tag)return null;
    return {unit:tag.unit, per:tag.per, name:tag.name, pname:tag.pname};
};
exports.clone = clone;

var title = function(tag){
    if(tag.tag.id){
        if(tag.value){
            return <View style={[styles.line, styles.middle]}><TextView>{tag.tag.name} </TextView><TextView style={[styles.money]}>{util.yuan(tag.value)}{util.moneyUint()}</TextView><TextView>{this.tips(tag.unit)}</TextView></View>;
        } else {
            if(tag.unit){
                return tag.tag.name + tag.unit.per + tag.unit.name;
            } else {
                return tag.tag.name;
            }
        }
    } else {
        return tag.tag.name;
    }
};
exports.title = title;

var source = function(tags){
    var s = null;
    if(api.d.tagMap){
        s = api.d.tagMap[tags];
    }
    if(s == null){
        s = require("./img/home/more_firstpage_normal.png");
    } else {
        s = api.toSource(s);
    }
    return s;
};
exports.source = source;
