import http from '../../../core/http'
import constant from '../../../core/constant'
import api from "../../../core/api"


class GoodApis {

    allBrachStoreList({
                          merchantCode, type = 'branchStore', code = 'branch.store.self'
                      }) {
        return new Promise((resolve, reject) => {
            http.get(
                constant.REMOTE_URL + '/biz/merchant/config/value/get',
                {
                    merchantCode, type, code
                },
                (status, resultCode, message, data) => {
                    resolve(data)
                },
                (status, resultCode, message, data) => {
                    reject('biz/merchant/config/value/get:', message)
                }
            )
        })
    }

    check365AllowPushEvent({
                               storeCode = api.d.user && api.d.user.merchantCode
                           }) {
        return new Promise((resolve, reject) => {
            http.get(
                constant.ORDER_URL + '/fastevent/check365AllowPushEvent',
                {
                    storeCode
                },
                (status, resultCode, message, data) => {
                    resolve(data)
                },
                (status, resultCode, message, data) => {
                    reject('/fastevent/check365AllowPushEvent:', message)
                }
            )
        })
    }
}

export default new GoodApis()