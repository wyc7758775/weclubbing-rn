/*
* 修改：加入batchShare的参数
* 作者：吴雨村
* 修改时间：2020.8.26 11:40
* */

"use strict";
import api from "../../core/api";
import util from "../../core/util";
var radarTime = null;
/*
type 埋点类型
params 埋点参数
h5Once 进入页面的第一时间戳
*/
exports.getOfCurrentRadar = (type, params, h5Once) => {
    radarTime && clearTimeout(radarTime);
    if (type == 'learning') {
        learningRadarCollect(params);
    }else if(type == 'liveSpeak'){
        liveInteractionApi(params);
    }else if(type == 'orderType'){
        collect_collectSceneType(params);
    }else {
        radarCollect(type, params, h5Once);
        radarTime = setInterval(() => {
            radarCollect(type, params, h5Once);
        }, 5000);
    }
}
var radarCollect = (type, params, h5Once) => {
    let entTimestamp = new Date().getTime();
    let lastTime = entTimestamp - h5Once;
    let userId = api.d.user? api.d.user.id: ''
    let batchShare =  util.getBatchShare({userId: userId});
    // console.warn(lastTime+ '');
    if (userId && userId != '') {
        params.batchShare = batchShare;
        params.h5Once = h5Once;
        params.stayTime = 5000;
        if (type == 'clerk'){
            api.collect_pingClerkView(params, (status, resultCode, message, data) => {})
        } else if (type == 'goods'){
            api.collect_pingGoodView(params, (status, resultCode, message, data) => {})
        } else if (type == 'live'){
            api.collect_pingLiveView(params, (status, resultCode, message, data) => {})
        } else if (type == 'merchant'){
            api.collect_pingMerchantView(params, (status, resultCode, message, data) => {})
        } else if (type == 'dynamic'){
            api.collect_pingNewsView(params, (status, resultCode, message, data) => {})
        } else if (type == 'learning'){

        }
    }
}

exports.routingRecord = (type, id) => {
    RadarJumpRoutingRecord = type
    RadarJumpRoutingRecordCuId = id
}

exports.routingRecordRemove = (type, id) => {
    RadarJumpRoutingRecord = ''
    RadarJumpRoutingRecordCuId = ''
}


exports.cancelRadarCollect = () => {
    if (radarTime){
        radarTime && clearTimeout(radarTime);
    }
}

// 学习园地
var learningRadarCollect = (params) => {
    api.collect_learning_collectOperation(params)
}
// 直播间互动（每发消息就采集一次）
var liveInteractionApi = (params) => {
    api.collect_collectLiveSpeak(params)
}
// 订单场景采集
var collect_collectSceneType = (params) => {
    api.collect_collectSceneType(params)
}
