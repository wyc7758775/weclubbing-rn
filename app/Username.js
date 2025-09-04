"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */

import util from "./core/util";

exports.name = function(user) {
    var v = '--';
    if(user){
        return user.nickname;
        if(user.nickname && user.nickname.length > 0){
            v = user.nickname;
        } else if(user.name && user.name.length > 0){
            v = user.name;
        } else if(user.username && user.username.length > 0){
            v = user.username;
        } else if(user.phone && user.phone.length > 0){
            v = user.phone;
        }
        if(v == user.phone && user.phone.length == 11){
            v = v.substring(0,3)+ "****" + v.substring(7);
        }
        if(v){
            v = util.textRemovePhone(v);
        }
    }
    //表情符号切割后ios textView会有问题,所以暂时不做限制
    // if(v.length>11){
    //     v = v.substring(0,11)+"...";
    // }
    return v;
};


exports.merchantName = function(user) {
    var v = '--';
    if(user){
        if(user.name && user.name.length > 0){
            v = user.name;
        }else if(user.userNickname && user.userNickname.length > 0){
            v = user.userNickname;
        } else if(user.userName && user.userName.length > 0){
            v = user.userName;
        } else if(user.userPhone && user.userPhone.length > 0){
            v = user.userPhone;
        }
    }
    return v;
};
