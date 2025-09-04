import http from '../../http';
import constant from '../../constant';
import { comStyle } from '../../../RealEstate/styles/comStyle';

// 获取分享batchId getBatchIdPromise
export const getBatchIdPromise = (params, success, error) => {
    return new Promise((resolve, reject) => {
        http.post(
            constant.REMOTE_URL + '/biz/params/save',
            params,
            (status, resultCode, message, data) => {
                resolve(data)
            },
            (status, resultCode, message, data) => {
                reject(message)
            }
        )
    })
}

export const getBatchId = (params, success, error) => {
    http.post(
        constant.REMOTE_URL + '/biz/params/save',
        params,
        success,
        error
    )
}
// 解析batchId获取数据
export const getParamsByBatchId = (params, success, error) => {
    http.get(
        constant.REMOTE_URL + '/biz/params/get',
        params,
        success,
        error
    )
}

// 采集分享数据 /collect/collectShareOperation
export const getCollectShareData = (params, success, error) => {
    http.post(
        constant.REMOTE_URL + '/collect/collectShareOperation',
        params,
        success,
        error
    )
}


// 获取分享的企业小程序 /collect/collectShareOperation
// key --merchantCode
// value --
export const getMerchantWxMinCode = (params, success, error) => {
    http.get(
        constant.REMOTE_URL + '/biz/merchant/wechat/get/wechat',
        params,
        success,
        error
    )
}
