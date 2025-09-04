
import http from '../../../core/http'
import constant from '../../../core/constant'
import Toast from "react-native-root-toast"


/**
 * 1、添加收藏
 * */
export const addToMyCollect = function(params, success, error) {
    http.post(
        constant.REMOTE_URL + '/userCollect/collect',
        params,
        success,
        error || ((status, resultCode, message, data) => {
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        })
    )
}

/**
 * 2、取消收藏
 * */
export const cancelCollect = function(params, success, error) {
    http.post(
        constant.REMOTE_URL + '/userCollect/cancelCollect',
        params,
        success,
        error || ((status, resultCode, message, data) => {
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        })
    )
}

/**
 * 3、获取收藏列表
 * @type:string => 类型（类型。(企业：company，商品：event, 资讯：article，动态：news)）
 * @keyword:string => 关键字
 * */
export const getMyCollectList = function(params, success, error) {
    http.get(
        constant.REMOTE_URL + '/userCollect/page',
        params,
        success,
        error || ((status, resultCode, message, data) => {
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        })
    )
}

/**
 * 4、删除收藏
 * @code:json
 * */
export const delMyCollect = function(params, success, error) {
    http.post(
        constant.REMOTE_URL + '/userCollect/del',
        params,
        success,
        error || ((status, resultCode, message, data) => {
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        })
    );
};
