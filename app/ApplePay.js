import {NativeModules, Platform} from "react-native";

if(Platform.OS === 'android') {
    exports.pay = function(data){
    };
} else {
    exports.pay = NativeModules.ApplePay.pay;
}
