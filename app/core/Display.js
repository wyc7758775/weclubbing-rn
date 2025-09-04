"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */

import constant from './constant';

const WIDTH = 1242;
const HEIGHT = 2208;
var Dimensions = require('Dimensions');

exports.w = function(value) {
    return Math.floor(value * Dimensions.get('screen').width / WIDTH);
};

exports.h = function(value) {
    return Math.floor(value * Dimensions.get('screen').height / HEIGHT);
};

const WIDTH_375 = 375;
exports.w1 = function(value) {
    let currentWidth = Dimensions.get('screen').width
    if (Dimensions.get('screen').width > Dimensions.get('screen').height) {
        currentWidth = Dimensions.get('screen').height
    }
    return Math.floor(value * currentWidth / WIDTH_375);
};

//不强制四舍五入
exports.w2 = function(value) {
    let currentWidth = Dimensions.get('screen').width
    if (Dimensions.get('screen').width > Dimensions.get('screen').height) {
        currentWidth = Dimensions.get('screen').height
    }
    return value * currentWidth / WIDTH_375;
};

exports.fontDisplay = function(value) {
    let currentWidth = Dimensions.get('screen').width
    if (Dimensions.get('screen').width > Dimensions.get('screen').height) {
        currentWidth = Dimensions.get('screen').height
    }
    return Math.floor(value * currentWidth / WIDTH_375);
};
