"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
/**
 * addr 地址
 * @param url
 * @returns {*}
 */
exports.addr = function(location) {
    var s = '';
    if(location.id >= 0){
        s = location.name +"\n" + location.addr;
    }
    return s;
};

/**
 * addr 地址
 * @param url
 * @returns {*}
 */
exports.location = function(name, addr, lng, lat) {
    if(!name){
        name = '自定义';
    }
    if(addr == null || addr.trim().length == 0){
        var names = name.trim().split("\n");
        if(names.length > 1){
            name = names[0];
            addr = names[1];
        }
    }
    var l = {id:0, name:name, addr:addr, lng:lng, lat:lat, url:null};
    return l;
};