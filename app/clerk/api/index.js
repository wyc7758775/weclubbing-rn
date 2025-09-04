
import http from '../../core/http'
import constant from '../../core/constant'

/**
 *
 * @param {*} params
 * @param {*} success
 * @param {*} error
 */
export const getSearchString = function(params, success, error) {
    http.get(
        constant.REMOTE_URL + '/biz/user/merchant/clerk/getSearchString',
        params,
        success,
        error
    )
}
