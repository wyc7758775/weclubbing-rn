var RNFS = require('react-native-fs');
import api from "../core/api";
import {
    AsyncStorage,
    Platform,
    CameraRoll, PermissionsAndroid, NativeModules
} from 'react-native'
import Toast from "react-native-root-toast";
import util from "../core/util";
const saveStatusKey = 'headkey';
var fileDownListern = null;
var pageArr = [];
var currentPageIndex = 1;
var downAndSaveCameraRoll = function (options,callback) {
    return new Promise((resolve,reject) => {
        try {
            const ret = RNFS.downloadFile(options);
            ret.promise.then((res) => {
                if(res.statusCode != 200){
                    reject(res.statusCode);
                    if(callback){
                        callback(res.statusCode)
                    }
                }else{//down success
                    //保存相册
                    var promise = CameraRoll.saveToCameraRoll(options.toFile);
                    promise.then(function(result) {
                        Toast.show('成功保存至相册', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
                        if(callback){
                            callback(res.statusCode)
                        }
                    }).catch(function(error) {
                        if(callback){
                            callback(-2)
                        }
                        Toast.show('保存失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    });

                }
            },(erro)=>{
                reject(-1);
                if(callback){
                    callback(-1)
                }
            });
        }catch (e) {
            reject(-1);
            if(callback){
                callback(-1)
            }
        }
    });//end return
}

//下载网络图片并保存到相册，主要用于海报下载
//callback返回200是成功，返回404是找不到该链接图片，不存在
var downLoadFileSaveCameraRoll = async function(url,callback){
    if(Platform.OS == 'android'){
        const granted = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
            PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        ])
        if (granted['android.permission.READ_EXTERNAL_STORAGE'] === PermissionsAndroid.RESULTS.GRANTED &&
            granted['android.permission.WRITE_EXTERNAL_STORAGE'] === PermissionsAndroid.RESULTS.GRANTED) {
            if(!url){
                return ;
            }
            let rootDir = Platform.OS === 'ios' ? RNFS.LibraryDirectoryPath : RNFS.ExternalDirectoryPath;
            let dirs = `${rootDir}/downUrlToRoll`;
            let fileName = util.random(16);//随机名称
            //添加图片后缀
            if(url){
                if(url.indexOf('.jpg')>0){
                    fileName = fileName+'.jpg';
                }else if(url.indexOf('.jpeg')>0){
                    fileName = fileName+'.jpeg';
                }else if(url.indexOf('.png')>0){
                    fileName = fileName+'.png';
                }else if(url.indexOf('.bmp')>0){
                    fileName = fileName+'.bmp';
                }else if(url.indexOf('.mp4')>0){
                    fileName = fileName+'.mp4';
                }else if(url.indexOf('.avi')>0){
                    fileName = fileName+'.avi';
                }else if(url.indexOf('.flv')>0){
                    fileName = fileName+'.flv';
                }else if(url.indexOf('.rmvb')>0){
                    fileName = fileName+'.rmvb';
                }else if(url.indexOf('.mkv')>0){
                    fileName = fileName+'.mkv';
                }else if(url.indexOf('.3gp')>0){
                    fileName = fileName+'.3gp';
                }else if(url.indexOf('.mpg')>0){
                    fileName = fileName+'.mpg';
                }else if(url.indexOf('.mov')>0){
                    fileName = fileName+'.mov';
                }else{
                    Toast.show('不能保存非图片或视频格式文件到相册', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
                    return ;
                }
            }
            const downloadDest = `${dirs}/${fileName}`;
            const options = {
                fromUrl: url,
                toFile: downloadDest,
                background: true,
                begin: (res) => {
                },
                progress: (res) => {
                }
            };
            return new Promise((resolve,reject)=>{
                //判断是否存在文件夹，不存在就新建
                RNFS.exists(downloadDest).then(res=>{
                    if(!res){
                        RNFS.mkdir(dirs).then(ress=>{
                            downAndSaveCameraRoll(options,callback);
                        });
                    }else{
                        downAndSaveCameraRoll(options,callback);
                    }
                });
            });
        } else {
            util.AlertDialog('读写存储权限被禁止',"请在-应用设置-权限-中，开启存储权限，否则无法使用该功能,开启后关闭并重新打开该功能",()=>{
                NativeModules.OpenSettings.openNetworkSettings(data => {
                })
            })
        }
    }else{
        if(!url){
            return ;
        }
        let rootDir = Platform.OS === 'ios' ? RNFS.LibraryDirectoryPath : RNFS.ExternalDirectoryPath;
        let dirs = `${rootDir}/downUrlToRoll`;
        let fileName = util.random(16);//随机名称
        //添加图片后缀
        if(url){
            if(url.indexOf('.jpg')>0){
                fileName = fileName+'.jpg';
            }else if(url.indexOf('.jpeg')>0){
                fileName = fileName+'.jpeg';
            }else if(url.indexOf('.png')>0){
                fileName = fileName+'.png';
            }else if(url.indexOf('.bmp')>0){
                fileName = fileName+'.bmp';
            }else if(url.indexOf('.mp4')>0){
                fileName = fileName+'.mp4';
            }else if(url.indexOf('.avi')>0){
                fileName = fileName+'.avi';
            }else if(url.indexOf('.flv')>0){
                fileName = fileName+'.flv';
            }else if(url.indexOf('.rmvb')>0){
                fileName = fileName+'.rmvb';
            }else if(url.indexOf('.mkv')>0){
                fileName = fileName+'.mkv';
            }else if(url.indexOf('.3gp')>0){
                fileName = fileName+'.3gp';
            }else if(url.indexOf('.mpg')>0){
                fileName = fileName+'.mpg';
            }else if(url.indexOf('.mov')>0){
                fileName = fileName+'.mov';
            }else{
                Toast.show('不能保存非图片或视频格式文件到相册', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
                return ;
            }
        }
        const downloadDest = `${dirs}/${fileName}`;
        const options = {
            fromUrl: url,
            toFile: downloadDest,
            background: true,
            begin: (res) => {
            },
            progress: (res) => {
            }
        };
        return new Promise((resolve,reject)=>{
            //判断是否存在文件夹，不存在就新建
            RNFS.exists(downloadDest).then(res=>{
                if(!res){
                    RNFS.mkdir(dirs).then(ress=>{
                        downAndSaveCameraRoll(options,callback);
                    });
                }else{
                    downAndSaveCameraRoll(options,callback);
                }
            });
        });
    }

}
exports.downLoadFileSaveCameraRoll = downLoadFileSaveCameraRoll;

var testUrlRealDown = function (options,callback) {
    return new Promise((resolve,reject) => {
        try {
            const ret = RNFS.downloadFile(options);
            ret.promise.then((res) => {
                if(res.statusCode != 200){
                    if(callback){
                        callback(res.statusCode)
                    }
                }else{//down success
                    if(callback){
                        callback(res.statusCode)
                    }
                }
            },(erro)=>{
                if(callback){
                    callback(-1)
                }
            });
        }catch (e) {
            if(callback){
                callback(-1)
            }
        }
    });//end return
}
var testUrlReal =function (url,callback) {
    if(!url){
        return ;
    }
    let rootDir = Platform.OS === 'ios' ? RNFS.LibraryDirectoryPath : RNFS.ExternalDirectoryPath;
    let dirs = `${rootDir}/downUrlReal`;
    let fileName = util.random(10);//随机名称
    //添加图片后缀
    if(url){
        if(url.indexOf('.jpg')>0){
            fileName = fileName+'.jpg';
        }else if(url.indexOf('.jpeg')>0){
            fileName = fileName+'.jpeg';
        }else if(url.indexOf('.png')>0){
            fileName = fileName+'.png';
        }else if(url.indexOf('.bmp')>0){
            fileName = fileName+'.bmp';
        }else{
            fileName = fileName+'.jpg';
        }
    }
    const downloadDest = `${dirs}/${fileName}`;
    const options = {
        fromUrl: util.resizeImg(url,16,16),
        toFile: downloadDest,
        background: true,
        begin: (res) => {
        },
        progress: (res) => {
        }
    };
    return new Promise((resolve,reject)=>{
        //判断是否存在文件夹，不存在就新建
        RNFS.exists(downloadDest).then(res=>{
            if(!res){
                RNFS.mkdir(dirs).then(ress=>{
                    testUrlRealDown(options,callback);
                });
            }else{
                testUrlRealDown(options,callback);
            }
        });
    });
}
exports.testUrlReal = testUrlReal;

var downLoadSingleFile = function(url,fileName,callback){
    let rootDir = Platform.OS === 'ios' ? RNFS.LibraryDirectoryPath : RNFS.ExternalStorageDirectoryPath;
    let dirs = `${rootDir}`;
    const downloadDest = `${dirs}/${fileName}`;
    return new Promise((resolve,reject)=>{
        RNFS.exists(dirs).then(res=>{
            if(!res){
                RNFS.mkdir(dirs).then(ress=>{
                    //console.warn('mkdir ress=', ress);
                    doDownLoadFile(url,downloadDest,fileName,callback).then((ret)=>{
                        resolve(ret);
                    }).catch((err)=>{
                        reject(err);
                    });
                });
            }else{
                doDownLoadFile(url,downloadDest,fileName,callback).then((ret)=>{
                    resolve(ret);
                }).catch((err)=>{
                    reject(err);
                });
            }
        });
    });//end return
}
exports.downLoadSingleFile = downLoadSingleFile;

var doDownLoadFile = function(url,savePath,fileName,callback){
    //const url1='gfgdgddf';
    const options = {
        fromUrl: url,
        toFile: savePath,
        background: true,
        begin: (res) => {
            //console.warn('begin', res);
            //console.log('contentLength:', res.contentLength / 1024 / 1024, 'M');
        },
        progress: (res) => {
        }
    };
    return new Promise((resolve,reject) => {
        try {
            const ret = RNFS.downloadFile(options);
            ret.promise.then((res) => {
                if(res.statusCode != 200){
                    //if(callback){
                    reject(res.statusCode);
                    //}
                }else{//down success
                    //if(callback){
                        saveUrl(fileName,url);//Had down local img,so save key and value to local
                        resolve(0);
                    if (callback) {
                            callback(res.statusCode);
                        }
                    //}
                }
            },(erro)=>{
                // console.warn('url=', url);
                // console.warn('erro1=', erro.toString());
                //if(callback){

                reject(-1);
                //}
            });
        }catch (e) {
            //if(reject){
            // console.warn('url=', url);
            // console.warn('erro2=', e.toString());
                reject(-1);
            //}
        }
    });//end return

}

exports.isFirstgetHeadImg = (merchantCode,callBack) =>{
    getUrl(merchantCode+"",function (value) {
        if(value){//Had save the head icon at local
            callBack(false);
        }else{//first get data from server
            callBack(true);
        }
    });
}

var saveUrl = (keyId,value) => {
    if (keyId && value) {
        AsyncStorage.setItem(keyId, value, (error) => {
            if (!error) {
                // this.toast.show('保存数据成功', DURATION.LENGTH_SHORT);
            }else{
                // this.toast.show('保存数据失败', DURATION.LENGTH_SHORT);
            }
        })
    }
}
exports.saveUrl = saveUrl;

var getUrl = (keyId,callBack) => {
    AsyncStorage.getItem(keyId, (error, result) => {
        //console.warn(keyId+"=1==",keyId);
        //console.warn(result+"===",result);
        //console.warn(error+"===",error);
        if (!error) {
            if (result !== '' && result !== null) {
                callBack(result);
            } else {
                callBack(null);

            }
        } else {
            callBack(null);
        }
    })
}

exports.deleteUrl = (keyId) => {
    AsyncStorage.removeItem(keyId, (error) => {
        if (!error) {

        } else {

        }
    })
}
//static getAllKeys([callback]: ?(error: ?Error, keys: ?Array<string>) => void)
var getAllKeys = (callback) => {
    AsyncStorage.getAllKeys((error,array) => {
        var retArray = {};
        if (!error) {
            callback(array);
        } else {
            callback(retArray);
        }
    });
}
exports.getAllKeys = getAllKeys;

var getAllValue = (keyArray,callback) => {
        var retArray = {};
        //console.warn("keyArray.length=",keyArray.);
        AsyncStorage.multiGet(keyArray,(error,array) => {
            if (!error) {
                callback(array);
            } else {
                callback(retArray);
            }
        });
}
exports.getAllValue = getAllValue;

var headDownloadFile = (formUrl,fileName) =>{

    let rootDir = Platform.OS === 'ios' ? RNFS.LibraryDirectoryPath : RNFS.ExternalDirectoryPath;
    let dirs = `${rootDir}/head`;
    const downloadDest = `${dirs}/${fileName}`;
    return new Promise((resolve,reject)=>{
        RNFS.exists(dirs).then(res=>{
            if(!res){
                RNFS.mkdir(dirs).then(ress=>{
                    //console.warn('mkdir ress=', ress);
                    doDownLoadFile(formUrl,downloadDest,fileName).then((ret)=>{
                        resolve(ret);
                    }).catch((err)=>{
                        reject(err);
                    });
                });
            }else{
                doDownLoadFile(formUrl,downloadDest,fileName).then((ret)=>{
                    resolve(ret);
                }).catch((err)=>{
                    reject(err);
                });
            }
        });
    });//end return
}
exports.headDownloadFile = headDownloadFile;

// 数据分页
var pagination = function(pageSize, currentPage, arr) {
    let skipNum = (currentPage - 1) * pageSize;
    let newArr = (skipNum + pageSize >= arr.length) ? arr.slice(skipNum, arr.length) : arr.slice(skipNum, skipNum + pageSize);
    return newArr;
}

// 分页执行
var PromiseAll = function(arr, callback, merchantCode) {

    let downArr = [];
    for (let i = 0;i<arr.length;i++){
        let data = arr[i];
        let p = headDownloadFile(data.url,data.key).then(retu=>{}).catch(erro=>{});
        downArr.push(p)
    }
    Promise.all(downArr)
        .then(()=>{
            if (callback){
                callback();
            }
        })
        .catch(error => {
            console.warn(error)
        });
}

var callbackPromise = function(currentPage) {
    let curraPage = currentPage + 1;
    let resultArr = pagination(10,curraPage,pageArr);
    if (resultArr.length > 0){
        PromiseAll(resultArr,()=>{
            callbackPromise(curraPage);
        });
    }
}
var downloadImgFiles = (arrayMap,needDownCount,callback) =>{

    pageArr = [];

    fileDownListern = callback;
    let result = [];
    if(needDownCount > 0){
        let downCounts = 0;
        for(let key in arrayMap){
            let url = arrayMap[key];
            // let p = headDownloadFile(url,key).then(retu=>{
            //     downCounts + 1;
            //     console.warn('downCounts==='+downCounts)
            // }).catch(erro=>{
            //
            // });
            let parameter = {};
            parameter.key = key;
            parameter.url = url;
            result.push(parameter);
        }

        pageArr = result;
        currentPageIndex = 1;
        let resultArr = pagination(10,currentPageIndex,result);
        if (resultArr.length > 0){
            PromiseAll(resultArr,()=>{
                callbackPromise(1);
            })
        }
    }
}
exports.downloadImgFiles = downloadImgFiles;


// 企业群
var getServerImgMap = (merchantCode,callback) => {
    var serverMap = {};
    var counts = 0;
    api.im_clerk_list(0,10000,'',merchantCode,
        function (status, resultCode, message, data) {
            if(data){
                let  arr = data;
                for (let i = 0;i < arr.length;i++){
                    let key = arr[i].merchantCode.toString() +'_:_'+ arr[i].userId.toString();
                    let value = arr[i].headimg;
                    let index = value.lastIndexOf(".");
                    let step = value.length - index;
                    if(step <= 5 && step > 0){
                        let suffix = value.substr(index);
                        key = key + suffix;
                    }
                    let url = util.thumbnailImg(value,100);
                    serverMap[key] = url;
                    counts = counts + 1;
                }
              return   callback(serverMap,counts,data);
            }else{//Not any img be found
              return  callback(serverMap,counts,data);
            }
        },function (status, resultCode, message, data) {
            //Had some erro
            return  callback(serverMap,-1,null);
        });//end api.im_clerk_list
}

exports.getServerImgMap = getServerImgMap;


var __saveGroupMembersImg = (formUrl,fileName) =>{
    let rootDir = Platform.OS === 'ios' ? RNFS.LibraryDirectoryPath : RNFS.ExternalDirectoryPath;
    let dirs = `${rootDir}/groupmember`;
    let downloadDest = `${dirs}/${fileName}`;
    return new Promise((resolve,reject)=>{
        RNFS.exists(dirs).then(res=>{
            if(!res){
                RNFS.mkdir(dirs).then(ress=>{
                    //console.warn('mkdir ress=', ress);
                    doDownLoadFile(formUrl,downloadDest,fileName).then((ret)=>{
                        resolve(ret);
                    }).catch((err)=>{
                        reject(err);
                    });
                });
            }else{
                doDownLoadFile(formUrl,downloadDest,fileName).then((ret)=>{
                    resolve(ret);
                }).catch((err)=>{
                    reject(err);
                });
            }
        });

    });
}


//This function just call onetime.
exports.headDownloadAllFile =  (merchantCode,callback) => {
    fileDownListern = callback;
    if(merchantCode == null){
        if(fileDownListern){
            fileDownListern(-1);
        }
        //fileDownListern(-1);
        return;
    }
    // console.warn("merchantCode=",merchantCode);
    AsyncStorage.setItem(merchantCode+"", merchantCode+"", (error) => {
        if (!error) {
            // this.toast.show('保存数据成功', DURATION.LENGTH_SHORT);
            getServerImgMap(merchantCode,function (serverMaps,counts) {
                if(counts > 0){
                    let result = [];
                    pageArr = [];
                    for(let key in serverMaps){
                        let url = serverMaps[key];
                        let parameter = {};
                        parameter.key = key;
                        parameter.url = url;
                        // let p = headDownloadFile(url,key).then(ret=>{
                        //     // saveUrl(merchantCode+"",merchantCode+"");
                        //     downCounts + 1;
                        //     console.warn('downCounts==='+downCounts)
                        // }).catch(erro=>{});
                        result.push(parameter);
                    }//end for
                    // saveUrl(merchantCode+"",merchantCode+"");
                    pageArr = result;
                    currentPageIndex = 1;
                    let resultArr = pagination(10,currentPageIndex,result);
                    if (resultArr.length > 0){
                        PromiseAll(resultArr,()=>{
                            callbackPromise(1);
                        },merchantCode)
                    }

                    // Promise.all(result).then(()=>{
                    //     if(fileDownListern){
                    //         fileDownListern(downCounts);
                    //     }
                    // });


                }else{
                    if(fileDownListern){
                        fileDownListern(0);
                    }
                }
            });//end this.getImgFromServe
        }else{
            // this.toast.show('保存数据失败', DURATION.LENGTH_SHORT);
        }
    })

}


exports.getLocalImgMap = (callback) => {
    var retArray = {};
    getAllKeys(function (keyArray) {
        getAllValue(keyArray,function (valueArray) {
            for(let kk in valueArray){
                //console.warn(key+"=2=",valueArray[key]);
                let obj = valueArray[kk];
                let key = obj[0];
                let value = obj[1];
                let flag = key.indexOf("_:_");
                if(flag >= 0){
                    retArray[key] = value;
                }
                //console.warn(key+"=2222=",value);

            }
            callback(retArray);
        });
    });
}

exports.compareMap = (serverImgMap,localImgMap,callBack) => {
    var tempMap = {};
    var counts = 0;
    for (var serverKey in serverImgMap){
        var serverValue = serverImgMap[serverKey];
        var localValue = localImgMap[serverKey];
        if(serverValue != null && serverValue != ""){
            if(localValue == null || localValue == ""){
                tempMap[serverKey] = serverValue;
                counts = counts + 1;
            }else{
                if(serverValue != localValue){
                    tempMap[serverKey] = serverValue;
                    counts = counts + 1;
                }
            }
        }
    }
    callBack(tempMap,counts);
}

exports.downMembersloadImgFiles = (arrayMap,needDownCount,callback) =>{
    fileDownListern = callback;
    var downCounts = 0;
    let result = [];
    if(needDownCount > 0){
        for(var key in arrayMap){
            let url = arrayMap[key];
            let p = __saveGroupMembersImg(url,key).then(ret=>{
                    downCounts = downCounts + 1;
                }).catch(err=>{
                // console.warn('err=',err);
                });
            result.push(p);
        }//end for

        Promise.all(result).then(()=>{
            if(fileDownListern){
                fileDownListern(downCounts);
            }
        });
    }
}
exports.unRegheadMembersDownloadAllFile=(callback) => {
    fileDownListern = null;
}
exports.headMembersDownloadAllFile = (merchantCode,callback) => {
    fileDownListern = callback;
    if(merchantCode == null){
        if(fileDownListern){
            fileDownListern(-1);
        }
        //fileDownListern(-1);
        return;
    }
    // console.warn("merchantCode=",merchantCode);
    getGroupMembersMap(merchantCode,function (serverMaps,counts) {

        if(counts > 0){
            let result = [];
            for(let key in serverMaps){
                let url = serverMaps[key];
                let p = __saveGroupMembersImg(url,key).then(ret=>{

                }).catch(err=>{
                    // console.warn('err=',err);
                });
                result.push(p);
            }//end for
            saveUrl(merchantCode+"",merchantCode+"");
            Promise.all(result).then(()=>{
                //callback(downCounts);
                // if(fileDownListern){
                //     fileDownListern(downCounts);
                // }
            });

        }else{
            if(fileDownListern){
                fileDownListern(0);
            }
        }
    });//end this.getImgFromServe
}

//代理群
var getGroupMembersMap = (groupId,callback) => {
    var serverMap = {};
    var counts = 0;
    api.HuanXinImGroupMembersList(groupId,
        function (status, resultCode, message, data) {
            if(data){
                let  arr = data;
                for (let i = 0;i < arr.length;i++){
                    let key = groupId +'_::_'+ arr[i].userId.toString();
                    let value = arr[i].headimg;
                    let index = value.lastIndexOf(".");
                    let step = value.length - index;
                    if(step >= 5 && step > 0){
                        let suffix = value.substr(index);
                        key = key + suffix;
                    }
                    let url = util.thumbnailImg(value,100);
                    serverMap[key] = url;
                    counts = counts + 1;
                }
                return   callback(serverMap,counts,data);
            }else{//Not any img be found
                return  callback(serverMap,counts,data);
            }
        },function (status, resultCode, message, data) {
            //Had some erro
            return  callback(serverMap,-1);
        });//end api.im_clerk_list
}
exports.getGroupMembersMap = getGroupMembersMap;

exports.getLocalGroupMembersImgMap = (callback) => {

    var retArray = {};
    getAllKeys(function (keyArray) {
        getAllValue(keyArray,function (valueArray) {
            for(let kk in valueArray){
                //console.warn(key+"=2=",valueArray[key]);
                let obj = valueArray[kk];
                let key = obj[0];
                let value = obj[1];
                let flag = key.indexOf("_::_");
                if(flag >= 0){
                    retArray[key] = value;
                }
                //console.warn(key+"=2222=",value);

            }
            callback(retArray);
        });
    });
}
var getClearAll = (callback) => {
    AsyncStorage.clear(function (error) {
        if (!error) {
            alert('删除成功')
        }else {
            alert('删除失败')
        }
    })
}
exports.getClearAll = getClearAll;
// exports.compareMap = (localImgMap,serverImgMap,callBack) => {
//
// }
