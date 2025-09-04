"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import {Platform} from 'react-native';

//客户端
var client = 'ios.enterprise';
//苹果appStore版本
var isAppStoreVersion = client != 'android' && client != 'ios.enterprise';

export default {
    //客户端
    client : client,
    //检查微信是否安装
    checkWechatInstalled : isAppStoreVersion,
    //支付宝支付是否可用
    aliPayEnable:!isAppStoreVersion,
    //微信支付是否可用
    wechatPayEnable:!isAppStoreVersion,
    //苹果支付是否可用
    applePayEnable:isAppStoreVersion,
};