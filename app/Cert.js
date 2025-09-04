"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {Image} from "react-native";

/**
 * addr 地址
 * @param url
 * @returns {*}
 */
exports.authc = function(certList, tintColor) {
    let certs = [];
    let isAdd = false;//因为高级和初级身份认证是一个图标，所以不重复添加
    let isPhoneAdd = false;
    for (var i = 0; i < certList.length; i++) {
        let item = certList[i];
            if(item.status == 2){
                if(item.type == "phone" && !isPhoneAdd){
                    certs.push(<Image key={"item" + item.id} style={{marginLeft:8, width:16, height:16}} source={require("./img/mine/phone1.png")} />)
                    isPhoneAdd = true;
                }else if(item.type == "id_card" || item.type == "id_card_adv"){
                    // if(!isAdd){
                    //     //certs.push(<Image key={"item" + item.id} style={{marginLeft:8, width:16, height:16}} source={require("./img/mine/profile1.png")} />)
                    // }
                    // isAdd = true;
                }
            }
    }
    return certs;
};


exports.status = function(status) {
    var str = '';
    if(status == 0){
        str = '无效';
    } else if(status == 1){
        str = '待审核';
    } else if(status == 2){
        str = '已认证';
    } else if(status == 3){
        str = '新增未审核';
    } else if(status == 4){
        str = '审核不通过';
    } else {
        str = '未认证';
    }
    return str;
};