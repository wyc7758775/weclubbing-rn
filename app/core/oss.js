"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import api from './api';
import http from './http';
import util from './util';
import storage from './storage';

import AliyunOSS from 'react-native-aliyun-oss-cp';
var sts = null;
var stsTimestamp = 0;

/**
 * 检查
 * @param status
 * @param resultCode
 * @param message
 * @param data
 * @param success
 * @param error
 */
var uploadSuccessCheck = function(fileUrl, status, resultCode, message, data, success, error){

    var checkUrl = null;
    if(data.oss){
        checkUrl = data.oss;
    } else {
        checkUrl = data.url;
    }
    checkUrl = api.toUrl(checkUrl);
    if(util.isImage(checkUrl)){
        var issueSuccess = function(s, r, m, d){
            if(d == true){
                if(data.url){
                    storage.setLocal(data.url, fileUrl);
                }
                if(data.oss){
                    storage.setLocal(data.oss, fileUrl);
                }
                // 此处可以执行回调
                if(success){
                    success(status, resultCode, message, data);
                }
            }else{
                if(error){
                    error(500, 'image.upload.restrict.error', '图片违规,禁止上传', null);
                }
            }
        };
        var issueError = function(s, r, m, d){
            if(error){
                error(500, 'upload.error', '上传错误', null);
            }
        };
        //图片鉴别等级 2:涉政 涉黄
        var lv = 2;
        // if (data.uploadPath){
        //     if (data.uploadPath.indexOf("merchant") != -1) {
        //         lv = 2;
        //     }
        //     if (data.uploadPath.indexOf("_lv1") != -1) {
        //         lv = 1;
        //     }
        //     if (data.uploadPath.indexOf("_lv0") != -1) {
        //         lv = 0;
        //     }
        // }
        if (lv !== null && lv == 0) {
            if(data.url){
                storage.setLocal(data.url, fileUrl);
            }
            if(data.oss){
                storage.setLocal(data.oss, fileUrl);
            }
            // 此处可以执行回调
            if(success){
                success(200, 'aliyun.oss.upload.success', 'aliyun.oss.upload.success', data);
            }
        }else {
            api.scanImageFlag(checkUrl, lv, issueSuccess, issueError);
        }
    } else {
        if(success){
            success(status, resultCode, message, data);
        }
    }
};

//上传
var uploadHttp = function(url, fileUrl, params, success, error){
    http.upload(
        url,
        fileUrl,
        params,
        (status, resultCode, message, data) => {
            if(data && (data.url || data.oss)){
                uploadSuccessCheck(fileUrl, 200, 'http.upload.success', '上传成功', data, success, error);
            } else {
                if(error){
                    error(500, "http.upload.error", "上传错误", null);
                }
            }
        },
        error);
};
exports.uploadHttp = uploadHttp;


var uploadAliyunOss = function(url, fileUrl, params, success, error){

    var filename = fileUrl;
    filename = filename.replace(/\/\//,'/');
    filename = filename.replace(/\/\//,'/');

    var ext = ".tmp";
    var lastdot = filename.lastIndexOf(".");
    if(lastdot >= 0){
        ext = filename.substring(lastdot);
    }
    var des = 'upload';
    var uploadPath = 'temp';

    if(params && params.uploadPath){
        uploadPath = params.uploadPath;
    }

    des = des + '/' + uploadPath;
    des = des + '/' + util.format(util.date(), 'YYYY/MM/DD/HH/mm/ss') + '/';

    if(api.d.user) {
        des += api.d.user.id;
    } else {
        des += util.random(6);
    }
    des = des + "_" + util.random(6) + ext;

    des = des.replace(/\/\//,'/');
    des = des.replace(/\/\//,'/');

    if(des.startsWith("/")){
        des = des.substring(1);
    }

    const config = {
        AccessKey: sts.accessKeyId,  // your accessKeyId
        SecretKey: sts.accessKeySecret, // your accessKeySecret
        SecretToken: sts.securityToken, // your securityToken
    };

    var endpoint = sts.region + '.aliyuncs.com';
    //var domain =  'http://' + sts.bucket + '.' + endpoint;
	var domain = null;

	if(sts.domain){
		domain = sts.domain;
	} else {
		domain = 'https://' + sts.bucket + '.' + endpoint;
	}

    // 初始化阿里云组件
    AliyunOSS.initWithKey(config, endpoint);
    // upload config
    const uploadConfig = {
        bucketName: sts.bucket,  //your bucketName
        sourceFile: fileUrl, // local file path
        ossFile: des, // the file path uploaded to oss
        timeout: 180000, // 增加超时时间到3分钟
        maxConcurrent: 3, // 最大并发数
        partSize: 1024 * 1024 * 2 // 分片大小2MB
    };


    // 执行上传
    AliyunOSS.uploadObjectAsync(uploadConfig).then((resp) => {

        var data = {};
        data.oss = domain + "/" + des;
        data.size = 0;
        data.url = domain + "/" + des;
        data.uploadPath = uploadPath;
        uploadSuccessCheck(fileUrl, 200, 'aliyun.oss.upload.success', '上传成功', data, success, error);

    }).catch((err)=>{
        sts = null;
        if(error){
            error(500, 'aliyun.oss.upload.error', '上传错误', null);
        }
    });
};

var uploadAliyun = function(url, fileUrl, params, success, error) {
    if(sts && util.timestamp() - stsTimestamp < 800000){
        uploadAliyunOss(url, fileUrl, params, success, error);
    } else{
        api.ossSts(
            (status, resultCode, message, data) => {
                stsTimestamp = util.timestamp();
                sts = data;
                uploadAliyunOss(url, fileUrl, params, success, error);
            },
            error
        );
    }
};

exports.uploadAliyun = uploadAliyun;
exports.upload = uploadAliyun;
