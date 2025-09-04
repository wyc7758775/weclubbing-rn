import http from '../../../core/http'
import constant from '../../../core/constant'

// 1.1 get 长疮的code
export const getRemendCode = (params, success, error) => {
    http.get(
        constant.REMOTE_URL + '/biz/variableconfig/get',
        params,
        success,
        error
    )
}
