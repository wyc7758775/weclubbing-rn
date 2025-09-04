import http from '../../core/http';
import constant from '../../core/constant';



//获取我的客户详情/collect/getMyCustomerDetail
export const getMyCustomerDetail = function(params, success, error) {


    http.get(
        constant.REMOTE_URL + '/collect/getMyCustomerDetail',
        params,
        success,
        error
    )

}

//总店获取分店列表/radar/merchant/branchesList
export const getBranchesList = function(params, success, error) {


    http.get(
        constant.REMOTE_URL + '/radar/merchant/branchesList',
        params,
        success,
        error
    )

}

//客户概况溯源/collect/getCustomerSources
export const getCustomerSources = function(params, success, error) {


    http.get(
        constant.REMOTE_URL + '/collect/getCustomerSources',
        params,
        success,
        error
    )

}

//获取合伙人客户列表/radar/clerk/clerkCustomerList
export const getClerkCustomerList = function(params, success, error) {


    http.get(
        constant.REMOTE_URL + '/radar/clerk/clerkCustomerList',
        params,
        success,
        error
    )

}

//获取商家雷达-数据概况/radar/merchant/data/overView
export const getDataOverView = function(params, success, error) {


    http.get(
        constant.REMOTE_URL + '/radar/merchant/data/overView',
        params,
        success,
        error
    )

}

//获取商品列表/radar/merchant/eventList
export const getEventListForAgent = function(params, success, error) {


    http.get(
        constant.REMOTE_URL + '/radar/merchant/eventList',
        params,
        success,
        error
    )

}

//获取合伙人列表/radar/clerk/clerkList
export const getClerkList = function(params, success, error) {


    http.get(
        constant.REMOTE_URL + '/radar/clerk/clerkList',
        params,
        success,
        error
    )

}

//获取代理商列表/radar/merchant/agentList
export const getAgentList = function(params, success, error) {

    http.get(
        constant.REMOTE_URL + '/radar/merchant/agentList',
        params,
        success,
        error
    )
}



//获取事业合伙人概况/radar/merchant/clerkManagerDetail
export const getClerkManagerDetail = function(params, success, error) {

            http.get(
                constant.REMOTE_URL + '/radar/merchant/clerkManagerDetail',
                params,
                success,
                error
            )
}

//获取共享合伙人概况/radar/merchant/clerkShareDetail
export const getClerkShareDetail = function(params, success, error) {

    http.get(
        constant.REMOTE_URL + '/radar/merchant/clerkShareDetail',
        params,
        success,
        error
    )
}


// // //客户数据
// export const getCustomerData = function(params, success, error) {
//
//     // return new Promise((resolve, reject) => {
//         http.get(
//             constant.REMOTE_URL + '/radar/merchant/customer/overview',
//             params,
//             (status, resultCode, message, data) => {
//
//                 if (data) {
//                     alert("成功有数据")
//                     resolve(data)
//                 } else {
//                     alert("成功无数据")
//                     reject(null)
//                 }
//             },
//             (status, resultCode, message, data) => {
//
//                 reject(data)
//                 alert("失败")
//             }
//         )
//     // })
// }


// //客户数据
export const getCustomerData = function(params, success, error) {


    http.get(
        constant.REMOTE_URL + '/radar/merchant/customer/overview',
        params,
        success,
        error
    )

}

//获取客户浏览各类型的统计数/radar/merchant/customerOtp
export const getCustomerOtp = function(params, success, error) {


        http.get(
            constant.REMOTE_URL + '/radar/merchant/customerOtp',
            params,
            success,
            error
        )

}

//获取客户操作记录列表/radar/merchant/customerOtpList
export const getCustomerOtpList = function(params, success, error) {

    http.get(
        constant.REMOTE_URL + '/radar/merchant/customerOtpList_ByViewShare',
        params,
        success,
        error
    )

}

//获取商家雷达-数据概况/radar/merchant/data/overView
export const getMerchantOverView = function(params, success, error) {

            http.get(
                constant.REMOTE_URL + '/radar/merchant/data/overView',
                params,
                success,
                error
            )
}

//获取商品列表/radar/merchant/eventList
export const getEventList = function(params, success, error) {

    return new Promise((resolve, reject) => {
        http.get(
            constant.REMOTE_URL + '/radar/merchant/eventList',
            params,
            (status, resultCode, message, data) => {

                if (data) {
                    alert("成功有数据")
                    resolve(data)
                } else {
                    alert("成功无数据")
                    reject(null)
                }
            },
            (status, resultCode, message, data) => {

                reject(data)
                alert("失败")
            }
        )
    })
}

//获取客户概况-折线图/radar/merchant/getCustomerChartLine
export const getCustomerChartLine = function(params, success, error) {


       http.get(
           constant.REMOTE_URL + '/radar/merchant/getCustomerChartLine',
           params,
           success,
           error
       )
}

//获取商家动态、直播等列表/radar/merchant/getICListPage
export const getICListPage = function(params, success, error) {

    return new Promise((resolve, reject) => {
        http.get(
            constant.REMOTE_URL + '/radar/merchant/getICListPage',
            params,
            (status, resultCode, message, data) => {

                if (data) {
                    alert("成功有数据")
                    resolve(data)
                } else {
                    alert("成功无数据")
                    reject(null)
                }
            },
            (status, resultCode, message, data) => {

                reject(data)
                alert("失败")
            }
        )
    })
}

//人员管理概况/radar/merchant/getManagementSas
export const getManagementSas = function(params, success, error) {

    return new Promise((resolve, reject) => {
        http.get(
            constant.REMOTE_URL + '/radar/merchant/getManagementSas',
            params,
            (status, resultCode, message, data) => {

                if (data) {
                    alert("成功有数据")
                    resolve(data)
                } else {
                    alert("成功无数据")
                    reject(null)
                }
            },
            (status, resultCode, message, data) => {

                reject(data)
                alert("失败")
            }
        )
    })
}

//获取商家/合伙人-订单折线图/radar/merchant/getOrderChartLine
export const getOrderChartLine = function(params, success, error) {



                http.get(
                    constant.REMOTE_URL + '/radar/merchant/getOrderChartLine',
                    params,
                    success,
                    error
                )

}


//总店详情概况/radar/merchant/mainStoreSas
export const getMainStoreSas = function(params, success, error) {

    return new Promise((resolve, reject) => {
        http.get(
            constant.REMOTE_URL + '/radar/merchant/mainStoreSas',
            params,
            (status, resultCode, message, data) => {

                if (data) {
                    alert("成功有数据")
                    resolve(data)
                } else {
                    alert("成功无数据")
                    reject(null)
                }
            },
            (status, resultCode, message, data) => {

                reject(data)
                alert("失败")
            }
        )
    })
}

//获取商家客户列表/radar/merchant/merchantCustomerList
export const getMerchantCustomerList = function(params, success, error) {
    http.get(
        constant.REMOTE_URL + '/radar/merchant/merchantCustomerList',
        params,
        success,
        error
    )
}

