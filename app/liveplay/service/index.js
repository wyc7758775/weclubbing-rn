import http from "../../core/http";
import constant from "../../core/constant";

/**
 *  开始录制
 *  templateId 模板ID
 *  chatroomId 直播间ID
 */
exports.recordingTaskStart = function(params,success, error) {
    http.post(
        constant.RECORDINGTASKSTART,
        params,
        success,
        error
    );
};

/**
 *  停止录制
 *  chatroomId 直播间ID
 */
exports.recordingTaskStop = function(chatroomId,success, error) {
    var params = {};
    params.chatroomId = chatroomId;
    http.post(
        constant.RECORDINGTASKSTOP,
        params,
        success,
        error
    );
};

/**
 *  录制模版列表
 */
exports.recordingTemplateList = function(success, error) {
    var params = {};
    http.get(
        constant.RECORDINGTEMPLATELIST,
        params,
        success,
        error
    );
};

/**
 *  录制任务信息
 *  chatroomId 直播间ID
 */
exports.recordingTaskInfo = function(chatroomId,success, error) {
    var params = {};
    params.chatroomId = chatroomId;
    http.get(
        constant.RECORDINGTASKINFO,
        params,
        success,
        error
    );
};

/**
 *  停止播放源
 *  chatroomId 直播间ID
 */
exports.recordingHistoryStopPlay = function(chatroomId,success, error) {
    var params = {};
    params.chatroomId = chatroomId;
    http.post(
        constant.RECORDINGHISTORYSTOPPLAY,
        params,
        success,
        error
    );
};

/**
 *  设置视频为播放源
 *  chatroomId 直播间ID
 */
exports.recordingHistorySetPlay = function(chatroomId,fileId,recordingUrl,success, error) {
    var params = {};
    params.chatroomId = chatroomId;
    params.fileId = fileId;
    params.recordingUrl = recordingUrl;
    http.post(
        constant.RECORDINGHISTORYSETPLAY,
        params,
        success,
        error
    );
};

/**
 *  删除录制
 *  fileId 文件ID
 */
exports.recordingHistoryDel = function(fileId,success, error) {
    var params = {};
    params.fileId = fileId;
    http.post(
        constant.RECORDINGHISTORYDEL,
        params,
        success,
        error
    );
};

/**
 *  录制视频列表
 *  index 第几页
 *  limit 每页条数
 *  chatroomId房间ID
 */
exports.recordingHistoryPage = function(index,limit,chatroomId,success, error) {
    var params = {};
    params.index = index;
    params.limit = limit;
    params.chatroomId = chatroomId;
    http.get(
        constant.RECORDINGHISTORYPAGE,
        params,
        success,
        error
    );
};

/**
 *  编辑录播文件信息
 *  fileId 文件id
 *  fileName 文件名
 *  fileBg 文件封面
 */
exports.recordingHistoryUpdateFile = function(fileId,fileName,fileBg,success, error) {
    var params = {};
    params.fileId = fileId;
    params.fileName = fileName;
    params.fileBg = fileBg;
    http.post(
        constant.RECORDINGHISTORYUPDATEFILE,
        params,
        success,
        error
    );
};

/**
 *  预播信息分页
 *  index 第几页
 *  limit 每页条数
 *  chatroomId房间ID
 */
exports.recordingPrecastPage = function(index,limit,chatroomId,success, error) {
    var params = {};
    params.index = index;
    params.limit = limit;
    params.chatroomId = chatroomId;
    http.get(
        constant.RECORDINGPRECASTPAGE,
        params,
        success,
        error
    );
};

/**
 *  新增预播
 *  title 标题
 *  bgUrl 封面
 *  beginTime 预播时间
 *  chatroomId房间ID
 */
exports.recordingPrecastInsert = function(params,success, error) {
    http.post(
        constant.RECORDINGPRECASTINSERT,
        params,
        success,
        error
    );
};

/**
 *  编辑预播
 *  title 标题
 *  bgUrl 封面
 *  beginTime 预播时间
 *  id 预播ID
 */
exports.recordingPrecastUpdate = function(params,success, error) {
    http.post(
        constant.RECORDINGPRECASTUPDATE,
        params,
        success,
        error
    );
};

/**
 *  删除预播
 *  id 预播id
 */
exports.recordingPrecastDel = function(id,success, error) {
    var params = {};
    params.id = id;
    http.post(
        constant.RECORDINGPRECASTDEL,
        params,
        success,
        error
    );
};

/**
 *  获取预播状态
 *  chatroomId 直播ID
 */
exports.recordingPrecastNext = function(chatroomId,success, error) {
    var params = {};
    params.chatroomId = chatroomId;
    http.get(
        constant.RECORDINGPRECASTNEXT,
        params,
        success,
        error
    );
};

/**
 *  获取增值服务（总共录制数量）
 *  merchantCode 商家code
 */
exports.recordingServiceCount = function(merchantCode,success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    http.get(
        constant.RECORDINGSERVICECOUNT,
        params,
        success,
        error
    );
};

/**
 *  获取已录制的视频总数
 *  merchantCode 商家code
 */
exports.recordingHistoryCount = function(chatroomId,success, error) {
    var params = {};
    params.chatroomId = chatroomId;
    http.get(
        constant.RECORDINGHISTORYCOUNT,
        params,
        success,
        error
    );
};

/**
 *  获取名片审核状态
 *  merchantCode 商家code
 */
exports.bizMerchantConfigValueGet = function(params, success, error) {
    http.get(
        constant.BIZMERCHANTCONFIGVALUEGET,
        params,
        success,
        error
    );
};

/**
 *  修改名片审核状态
 */
exports.bizMerchantConfigValueSet = function(params,success, error) {
    http.post(
        constant.BIZMERCHANTCONFIGVALUESET,
        params,
        success,
        error
    );
};
