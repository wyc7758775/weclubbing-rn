

import {NativeModules, Platform} from "react-native";

if(Platform.OS === 'android') {

    exports.BAR_HEIGHT = NativeModules.StatusBarTextColor.BAR_HEIGHT;
    exports.VERSION = NativeModules.StatusBarTextColor.VERSION;
    exports.changeStatusBarTextColor = NativeModules.StatusBarTextColor.changeStatusBarTextColor;

} else {
    exports.BAR_HEIGHT = 0;
    exports.VERSION = false;
    exports.changeStatusBarTextColor = function(change) {
    };
}
