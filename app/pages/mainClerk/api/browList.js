import http from '../../../core/http'
import constant from '../../../core/constant'
import Toast from "react-native-root-toast"
import api from '../../../core/api'

const TOAST_MSG = { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM }
class BrowListApi {

    getClerkCustomerList({
        merchantCode = api.d.user.merchantCode,
        userId = api.d.user.id,
        index = 1,
        limit = 20,
        orderBy = 'desc',
        orderValue = 'time'
    }) {
        return new Promise((resolve, reject) => {
            http.get(
                constant.REMOTE_URL + '/radar/clerk/clerkCustomerList',
                {
                    merchantCode,
                    userId,
                    index,
                    limit,
                    orderBy,
                    orderValue
                },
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

    getClerkCommunityList({
        index = 1,
        limit = 20,
        orderBy = 'desc',
        orderValue = 'time'
    }) {
        return new Promise((resolve, reject) => {
            http.get(
                constant.REMOTE_URL + '/biz/clerkbrowsingrel/getClerkCommunityList',
                {
                    index,
                    limit,
                    orderBy,
                    orderValue
                },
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

}

export default new BrowListApi()
