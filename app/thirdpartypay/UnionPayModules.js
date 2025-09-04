'use strict';

import {NativeModules, Platform} from "react-native";
if(Platform.OS === 'android') {
    exports.startPay = NativeModules.UnionPay.startPay;
} else {
    exports.startPay = function() {
    };
}
