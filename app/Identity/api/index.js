
import constant from "../../core/constant";
import http from "../../core/http";

/**
 * 提交身份认证
 * @param params
 * @param success
 * @param error
 */
exports.certSaveIdCard = function (params,success,error) {
    http.post(
        constant.REMOTE_URL + '/personal/cert/saveIdCard',
        params,
        success,
        error
    );
}


/**
 * 提交营业执照
 * @param params
 * @param success
 * @param error
 */
exports.certSaveLicence = function (params,success,error) {
    http.post(
        constant.REMOTE_URL + '/personal/cert/saveLicense',
        params,
        success,
        error
    );
}

/**
 * 上传认证信息
 * @param params
 * @param success
 * @param error
 */
exports.certSave = function (params,success,error) {
    http.post(
        constant.REMOTE_URL + '/personal/cert/saves',
        params,
        success,
        error
    );
}

/**
 * 获取用户验证清单
 * @param params
 * @param success
 * @param error
 */
exports.getCertList = function (params,success,error) {
    http.get(
        constant.REMOTE_URL + '/personal/cert/list',
        params,
        success,
        error
    );
}

/**
 * 统计信用号绑定次数
 * @param params creditCode:统一信用代码
 * @param success
 * @param error
 */
exports.countCreditCode = function (params,success,error) {
    http.get(
        constant.REMOTE_URL + '/personal/cert/countCreditCode',
        params,
        success,
        error
    );
}