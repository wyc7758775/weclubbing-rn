"use strict";

/**
 * 本地存储实现
 * 使用AsyncStorage来存储信息
 * 统一调用该APi来存储
 * 方便以后切换存储方案
 * @param key
 * @param value
 */
import RNFetchBlob from 'react-native-fetch-blob';
import Storage from 'react-native-storage';
import {AsyncStorage,Platform} from 'react-native';

import constant from  "./constant";

let defaultExpires = null;
let size = 2000;

let storage = new Storage({
    // 最大容量，默认值1000条数据循环存储
    size: size,
    // 存储引擎：对于RN使用AsyncStorage，对于web使用window.localStorage
    // 如果不指定则数据只会保存在内存中，重启后即丢失
    // storageBackend: __DEV__ && Platform.OS === 'android' ? null : AsyncStorage,
    storageBackend: AsyncStorage,
    // 数据过期时间，默认一整天（1000 * 3600 * 24 毫秒），设为null则永不过期
    defaultExpires: defaultExpires,
    // 读写时在内存中缓存数据。默认启用。
    enableCache: true,
});


let fs = RNFetchBlob.fs;
let dirs = fs.dirs;

let sdcard = null;

if(Platform.OS === 'android') {
    sdcard = dirs.SDCardDir;
} else {
    sdcard = dirs.DocumentDir;
    if(!sdcard){
        sdcard = dirs.CacheDir;
    }
}

if(!sdcard){
    sdcard = '';
}
let path = sdcard + constant.PROJECT;

var download = function(url, path, headers = {}){
    return RNFetchBlob.config({ path : path }).fetch('GET', url, headers);
}

var setItem = function(key, value, callback) {
    storage.setItem(key, value)
        .then((ret) => {
            if(callback){
                callback(false);
            }
        })
        .catch((err) =>{
            if(callback){
                callback(true);
            }
        });
};

var _setItems = function(keyValuePairs, callback, index){
    var key = keyValuePairs[index][0];
    var value = keyValuePairs[index][1];
    storage.setItem(key, value)
        .then((ret) => {
            if(index == keyValuePairs.length - 1){
                if(callback){
                    callback(false);
                }
            } else {
                _setItems( keyValuePairs, callback, index + 1);
            }
        })
        .catch((err) =>{
            if(callback){
                callback(true);
            }
        });
};

var setItems = function(keyValuePairs, callback) {
    _setItems(keyValuePairs, callback, 0);
};

var getItem = function(key, callback) {
    storage.getItem(key)
        .then((value) => {
            if(callback){
                callback(false, value);
            }
        })
        .catch((err) =>{
            var error = true;
            switch (err.name) {
                case 'NotFoundError':
                    error = false;
                    break;
                case 'ExpiredError':
                    error = false;
                    break;
                default:
                    error = true;
                    break;
            }
            if(callback){
                callback(error, null);
            }
        });
};

var _getItems = function(keys, des, callback, index){
    var key = keys[index];
    storage.getItem(key)
        .then((value) => {
            des.push([key, value]);
            if(index == keys.length - 1){
                if(callback){
                    callback(false, des);
                }
            } else {
                _getItems(keys, des, callback, index + 1);
            }
        })
        .catch((err) =>{
            var error = true;
            switch (err.name) {
                case 'NotFoundError':
                    error = false;
                    break;
                case 'ExpiredError':
                    error = false;
                    break;
                default:
                    error = true;
                    break;
            }
            if(error){
                if(callback){
                    callback(error, null);
                }
            } else {
                des.push([key, null]);
                if(index == keys.length - 1){
                    if(callback){
                        callback(error, des);
                    }
                } else {
                    _getItems(keys, des, callback, index + 1);
                }
            }
        });
};

var getItems = function(keys, callback) {
    _getItems(keys, [], callback, 0);
};

var c = {};

var getLocal = function(url){
    var local = c[url];
    return local;
};

var setLocal = function(url, local){
    c[url] = local;
};

export default {

    fs : fs,
    path : path,
    cache : path + '/cache',
    cp : fs.cp,
    exists : fs.exists,
    createFile : fs.createFile,
    mkdir : fs.mkdir,
    unlink : fs.unlink,

    download : download,

    setItem : setItem,
    setItems : setItems,
    getItem : getItem,
    getItems : getItems,

    getLocal : getLocal,
    setLocal : setLocal,
};
