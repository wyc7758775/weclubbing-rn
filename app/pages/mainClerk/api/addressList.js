import http from '../../../core/http'
import constant from '../../../core/constant'
import Toast from "react-native-root-toast"

const TOAST_MSG = { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM }
class AddressListApi {
    
    getTagCodeByUserId() {
        return new Promise((resolve, reject) => {
            http.get(
                constant.REMOTE_URL + '/biz/clerkusermerchantrel/getTagCodeByUserId',
                null,
                (status, resultCode, message, data) => {
                    if (!data) {
                        reject(null)
                    }
                    resolve(data)
                },
                (status, resultCode, message, data) => {
                    Toast.show(message, TOAST_MSG)
                    reject(null)
                }
            )
        })
    }

    getClerkBook(params) {
        return new Promise((resolve, reject) => {
            http.get(
                constant.REMOTE_URL + '/biz/clerkusermerchantrel/getClerkBook',
                params,
                (status, resultCode, message, data) => {
                    if (!data) {
                        resolve(null)
                    }
                    resolve(data)
                },
                (status, resultCode, message, data) => {
                    resolve(null)
                    Toast.show(message, TOAST_MSG)
                    
                }
            )
        })
    }

    getApplyList({
        orderBy = 'desc', 
        orderValue = 'time',
        index = 0,
        limit = 20
    }) {
        return new Promise((resolve, reject) => {
            http.get(
                constant.REMOTE_URL + '/biz/clerkusermerchantrel/getApplyList',
                {
                    orderBy, orderValue,index, limit
                },
                (status, resultCode, message, data) => {
                    if(!data) {
                        resolve(null)
                    }
                    resolve(data)
                },
                (status, resultCode, message, data) => {
                    resolve(null)
                    Toast.show(message, TOAST_MSG)
                }
            )
            
        })
    }

    /**
     * @status 同意传3，拒绝传0
     */
    handleExchangeClerk({
        apply_clerkId, merchantCode, clerkId, userId, status
    }) {
        return new Promise((resolve, reject) => {
            http.post(
                constant.REMOTE_URL + '/biz/clerkusermerchantrel/handleExchangeClerk',
                {
                    apply_clerkId, merchantCode, clerkId, userId, status
                },
                (status, resultCode, message, data) => {
                    if(!data) {
                        resolve(null)
                    }
                    resolve(data)
                }, 
                (status, resultCode, message, data) => {
                    resolve(null)
                    Toast.show(message, TOAST_MSG)
                }
            )
        })
    }

}

export default new AddressListApi()
