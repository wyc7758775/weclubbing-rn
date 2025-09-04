import http from '../../../core/http'
import constant from '../../../core/constant'
import api from "../../../core/api";

class ClerkList {
    pageClerkMineListByFilter(data) {
        return new Promise((resolve, reject) => {
            http.get(
                constant.BIZ_USER_MERCHANT_CLERK_MINE_LIST_BY_FILTER,
                {
                    ...data
                },
                (status, resultCode, message, data) => {
                    resolve(data)
                },
                (status, resultCode, message, data) => {
                    reject(null)
                }
            )
        })
    }

    getMineClerk(data) {
        return new Promise((resolve, reject) => {
            http.get(
                constant.BIZ_USER_MERCHANT_CLERK_MINE_INFO,
                {
                    merchantCode: data
                },
                (status, resultCode, message, data) => {
                    resolve(data)
                },
                (status, resultCode, message, data) => {
                    reject(null)
                }
            )
        })
    }

    getMerchantInfo(data) {
        return new Promise((resolve, reject) => {
            http.get(
                constant.BIZ_MERCHANT_INFO,
                {
                    merchantCode: data
                },
                (status, resultCode, message, data) => {
                    resolve(data)
                },
                (status, resultCode, message, data) => {
                    reject(null)
                }
            )
        })
    }

    getClerkuserCount(data) {
        return new Promise((resolve, reject) => {
            http.get(
                constant.BIZ_CLERK_USER_COUNT,
                {
                    merchantCode: data
                },
                (status, resultCode, message, data) => {
                    resolve(data)
                },
                (status, resultCode, message, data) => {
                    reject(null)
                }
            )
        })
    }

    // GET /biz/user/merchant/clerk/getClerkTagCodeList 3052
    getClerkTagCodeList() {
        return new Promise((resolve, reject) => {
            http.get(
                constant.REMOTE_URL + '/biz/user/merchant/clerk/getClerkTagCodeList',
                {
                    userId: api.d.user.id
                },
                (status, resultCode, message, data) => {
                    resolve(data)
                },
                (status, resultCode, message, data) => {
                    reject(message)
                }
            )
        })
    }

}

export default new ClerkList()
