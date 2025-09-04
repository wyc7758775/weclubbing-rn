
import http from '../../../core/http'
import constant from '../../../core/constant'
import Toast from "react-native-root-toast"

const TOAST_INSTANTS = { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM }

/**
 *
 * @param {*} param0
 * @param {*} success
 * @param {*} error
 */
export const getCountByParentUser = function ({ merchantCode, userId }, success, error) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.REMOTE_URL + '/biz/user/merchant/clerk/mine/countByParentUserIdAndCode',
            {
                merchantCode, userId
            },
            (status, resultCode, message, data) => {
                if (data) {
                    resolve(data)
                } else {
                    reject(null)
                }
            },
            (status, resultCode, message, data) => {
                reject(data)
            }
        )
    })
}

// 2、置顶
export const putTopInNews = function ({ id }, success, error) {
    http.post(
        constant.REMOTE_URL + '/biz/user/merchant/news/top',
        {
            id
        },
        success,
        error
    )
}
// 3、取消在名片中展示
export const cancelShowNewInClerk = function ({ id }, success, error) {
    http.post(
        constant.REMOTE_URL + '/biz/user/merchant/news/clerk/cancel',
        {
            id
        },
        success,
        error
    )
}
// 4. 给企业动态自定义名字
export const getMerchantName = function ({ merchantCode, type = 'clerkProductName', code = 'clerk.product.name' }, success, error) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.REMOTE_URL + '/biz/merchant/config/value/get',
            {
                merchantCode,
                type,
                code
            },
            (status, resultCode, message, data) => {
                resolve(data)
            },
            (status, resultCode, message, data) => {
                reject(data)
            }
        )
    })
}

// /biz/user/merchant/news/published/type/list
export const getNewMenusList = (params) => {
    return new Promise((resolve, reject) => {
        http.get(
            constant.REMOTE_URL + "/biz/user/merchant/news/published/type/list",
            params,
            (status, resultCode, message, data) => {
                resolve(data)
            },
            (status, resultCode, message, data) => {
                reject(data)
                Toast.show(message, TOAST_INSTANTS)
            }
        )
    })
}

// 5. 获取企业状态
export const getClerkInfo = function ({ id }, success, error) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.REMOTE_URL + '/biz/user/merchant/clerk/info',
            {
                id,
            },
            (status, resultCode, message, data) => {
                if (data) {
                    resolve(data)
                } else {
                    reject(null)
                }
            },
            (status, resultCode, message, data) => {
                reject(message)
            }
        )
    })
}

export const getMerchantInfo = function ({ merchantCode }, success, error) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.REMOTE_URL + '/biz/user/merchant/info',
            {
                merchantCode,
            },
            (status, resultCode, message, data) => {
                if (data) {
                    resolve(data)
                } else {
                    reject(null)
                }
            },
            (status, resultCode, message, data) => {
                reject(data)
            }
        )
    })
}

export const getClerkCheckFollowStatus = function ({ clerkId }, success, error) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.REMOTE_URL + '/biz/clerkusermerchantrel/checkFollow',
            {
                clerkId,
            },
            (status, resultCode, message, data) => {
                if (data) {
                    resolve(data)
                } else {
                    reject(null)
                }
            },
            (status, resultCode, message, data) => {
                reject(data)
            }
        )
    })
}

export const getStatusByIsShowPhotoInNoMind = function ({ clerkId }, success, error) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.REMOTE_URL + '/biz/clerkusermerchantrel/checkFollow',
            {
                clerkId,
            },
            (status, resultCode, message, data) => {
                if (data) {
                    resolve(data)
                } else {
                    reject(null)
                }
            },
            (status, resultCode, message, data) => {
                reject(data)
            }
        )
    })
}

export const getMerchantClerkStatus = function ({ merchantCode, userId }, success, error) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.REMOTE_URL + '/biz/user/merchant/clerk/status',
            {
                merchantCode, userId
            },
            (status, resultCode, message, data) => {
                if (data) {
                    resolve(data)
                } else {
                    reject(null)
                }
            },
            (status, resultCode, message, data) => {
                reject(data)
            }
        )
    })
}
// ORDER_URL+ "/eventType/getEventTypes" 获取商铺活动分类列表
export const getEventTypes = function (params, success, error) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.ORDER_URL + "/eventType/getEventTypes",
            params,
            (status, resultCode, message, data) => {
                if (data) {
                    resolve(data)
                } else {
                    reject(null)
                }
            },
            (status, resultCode, message, data) => {
                reject(data)
            }
        )
    })
}
// ORDER_URL + "/fastevent/inrewardPage"
export const listInrewardPage = function (params, success, error) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.ORDER_URL + "/fastevent/inrewardPage",
            params,
            (status, resultCode, message, data) => {
                if (data) {
                    resolve(data)
                } else {
                    reject(null)
                }
            },
            (status, resultCode, message, data) => {
                reject(data)
            }
        )
    })
}


// 名片交换：申请交换名片
/**
 *
 * @hisMerchantCode * 对方名片的商家code
 * @hisClerkId * 对方的名片ID
 * @hisUserId * 对方的用户ID
 * @merchantCode
 * @clerkId * 自己当前选择交换的名片
 * @userId
 */
// 之前为何我使用的前缀是order都可以正常的申请成功呢？
export const exchangeClerkApply = ({
    hisMerchantCode, hisClerkId, hisUserId, merchantCode, clerkId, userId
}) => {
    return new Promise((resolve, reject) => {
        http.post(
            constant.REMOTE_URL + "/biz/clerkusermerchantrel/exchangeClerkApply",
            {
                hisMerchantCode, hisClerkId, hisUserId, merchantCode, clerkId, userId
            },
            (status, resultCode, message, data) => {
                if (data) {
                    resolve(data)
                } else {
                    reject(null)
                }
            },
            (status, resultCode, message, data) => {
                reject(data)
            }
        )
    })
}

// 名片交换：同意交换名片
/**
 *
 * @merchantCode * 对方的商家Code
 * @clerkId * 对方的名片ID
 * @userId * 自己的用户ID
 * @status * 1 同意 0 拒绝
 */
export const agreeExchangeClerk = ({
    merchantCode, clerkId, userId, status
}) => {
    return new Promise((resolve, reject) => {
        http.post(
            constant.REMOTE_URL + "/biz/clerkusermerchantrel/agreeExchangeClerk",
            {
                hisMerchantCode, hisClerkId, hisUserId, merchantCode, clerkId, userId
            },
            (status, resultCode, message, data) => {
                if (data) {
                    resolve(data)
                } else {
                    reject(null)
                }
            },
            (status, resultCode, message, data) => {
                reject(data)
            }
        )
    })
}

// /biz/user/merchant/clerk/mine/list_status
export const ListExchangeClerks = ({
    index = 1, limit = 100, status = '1'
}) => {
    return new Promise((resolve, reject) => {
        http.get(
            constant.REMOTE_URL + '/biz/user/merchant/clerk/mine/list_status',
            {
                index, limit, status
            },
            (status, resultcode, message, data) => {
                if (data) {
                    resolve(data)
                } else {
                    reject(null)
                }
            },
            (status, resultcode, message, data) => {
                reject(data)
            }
        )
    })
}

// /biz/user/clerk/template/list
export const getTemplateListByClerkId = ({
    clerkId
}) => {
    return new Promise((resolve, reject) => {
        http.get(
            constant.REMOTE_URL + '/biz/user/clerk/template/list',
            {
                clerkId
            },
            (status, resultcode, message, data) => {
                if (data) {
                    resolve(data)
                } else {
                    reject(null)
                }
            },
            (status, resultcode, message, data) => {
                reject(message)
            }
        )
    })
}


// 获取名片签名模版3.0版本 - 2021/10/10
/**
 * @clerkId： 名片ID
 * @type:设置为通用public，设置为私有private，按需求传，如果不传，后台默认为私有的
 */
export const getTemplateSignContextList = ({
    clerkId, type = 'private'
}) => {
    return new Promise((resolve, reject) => {
        http.get(
            constant.REMOTE_URL + '/biz/user/clerk/template/list/page',
            {
                clerkId, type: 'public'
            },
            (status, resultcode, message, data) => {
                if (data) {
                    resolve(data)
                } else {
                    reject(null)
                }
            },
            (status, resultcode, message, data) => {
                reject(message)
            }
        )
    })
}


/**
 * 存入模版
 * @clerkId
 */
export const addSignContext = ({
    type, clerkId, content, title
}) => {
    return new Promise((resolve, reject) => {
        http.post(
            constant.REMOTE_URL + '/biz/user/clerk/template/add',
            {
                type, clerkId, content, title
            },
            (status, resultcode, message, data) => {
                if (data) {
                    resolve(data)
                } else {
                    reject(null)
                }
            },
            (status, resultcode, message, data) => {
                reject(message)
            }
        )
    })
}

