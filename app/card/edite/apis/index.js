import http from '../../../core/http'
import constant from '../../../core/constant'
import api from '../../../core/api'

// 1. get permission By modification staff position
export const getPermissionByChangeStaffPosition = function ({
    merchantCode
}, success, error) {
    http.get(
        constant.REMOTE_URL + '/biz/merchant/config/value/list',
        {
            merchantCode: merchantCode,
            type: 'clerk'
        },
        success,
        error
    )
}
// 2. change permission whether staff position
export const changePermissionByStaffPosition = function ({
    merchantCode, value
}, success, error) {
    http.post(
        constant.REMOTE_URL + '/biz/merchant/config/value/set',
        {
            merchantCode: merchantCode,
            type: 'clerk',
            code: 'clerk.position.edit',
            value: value
        },
        success,
        error
    )
}

export const countByParentUserIdAndCode = function ({
    merchantCode, userId
}, success, error) {
    http.get(
        constant.REMOTE_URL + '/biz/user/merchant/clerk/mine/countByParentUserIdAndCode',
        {
            merchantCode, userId
        },
        success,
        error
    )
}

// 名片编辑的企业名称和企业地址的修改
export const editByType = ({
    merchantType = '365', items, name, lng, lat, addr
}) => {
    return new Promise((resolve, reject) => {
        http.post(
            constant.REMOTE_URL + '/biz/user/merchant/editByType',
            {
                merchantType, items, name, lng, lat, addr
            },
            (status, resultCode, message, data) => {
                resolve(data)
            },
            (status, resultCode, message) => {
                reject('/biz/user/merchant/editByType:', message)
            }
        )
    })
}

// 获取关联的名片列表
export const getClerkList = ({
    index = 1, merchantCode, userId
}) => {
    return new Promise((resolve, reject) => {
        http.get(
            constant.CLOUD_URL + '/group/getClerkList',
            {
                limit: 200, index, merchantCode, userId 
            },
            (status, resultCode, message, data) => {
                resolve(data)
            },
            (status, resultCode, message) => {
                reject('/group/getClerkList:', message)
            }
        )
    })
}

// 获取名片的商家列表
export const getMerchantListOfClerk = ({
    searchValue, index, leaderClerkId
}) => {
    return new Promise((resolve, reject) => {
        http.get(
            constant.CLOUD_URL + '/group/getClerkMerchant',
            {
                limit: 20, index, userId: api.d.user.id, searchValue, leaderClerkId
            },
            (status, resultCode, message, data) => {
                resolve(data)
            },
            (status, resultCode, message) => {
                reject('/group/getClerkMerchant:', message)
            }
        )
    })
}

// 删除绑定的企业 @leaderClerkId 主体名片Id
export const delectMerchantOfClerk = ({
    merchantCodes, leaderClerkId
}) => {
    return new Promise((resolve, reject) => {
        http.post(
            constant.CLOUD_URL + '/group/deleteByMerchantCodes',
            {
                merchantCodes, leaderClerkId, userId: api.d.user.id
            },
            (status, resultCode, message, data) => {
                resolve(data)
            },
            (status, resultCode, message) => {
                reject('/group/deleteByMerchantCodes:', message)
            }
        )
    })
}

// 新增企业绑定关系 leaderClerkId 小福不用传先
export const updateRelateMerchantListOfClerk = ({
    merchantCodes, leaderClerkId
}) => {
    return new Promise((resolve, reject) => {
        http.post(
            constant.CLOUD_URL + '/group/add',
            {
                merchantCodes, leaderClerkId, userId: api.d.user.id, type: 'common'
            },
            (status, resultCode, message, data) => {
                resolve(data)
            },
            (status, resultCode, message) => {
                reject(message)
            }
        )
    })
}