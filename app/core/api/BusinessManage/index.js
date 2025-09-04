
import http from '../../http';
import constant from '../../constant';

// 1.1 查 - 共享合伙人基本信息 ORDER_URL + '/order/team/count/getInfo'
export const getCountInfo = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/order/team/count/getInfo',
        params,
        success,
        error
    );
}
export const getClientBuyBuStore = (parms, success, error) => {
    http.get(
        constant.ORDER_URL + '/rebate/listCustomerBuyByStore',
        parms,
        success,
        error
    )
}

// 2.1 删 - 共享合伙人
export const delectClerk = function(params, success, error) {
    http.post(
        constant.REMOTE_URL + "/biz/user/merchant/clerk/del",
        params,
        success,
        error
    );
};

// 2.2 查- 业务员的销售订单
export const getOrdersByclerk = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/order/team/count/getEventInfo',
        params,
        success,
        error
    )
}
// 2.3 获取旗下共享合伙人 ORDER_URL + '/order/team/count/getItsElite'
export const getTteamCount = (parms, success, error) => {
    http.get(
        constant.ORDER_URL + '/order/team/count/getItsElite',
        parms,
        success,
        error
    )
}


//  ---------------业务管理2.0-------------------
// 1.1 获取企业类别菜单列表
export const  getTagListByCode = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/order/team/count/getItsElite',
        params,
        success,
        error
    )
}
// 1.2 获取业务员列表BY企业类别 order/teamManage//workbench/list
export const  getCopartnerListByTagCode = (params, success, error) => {
    http.get(
        // constant.ORDER_URL + '/order/teamManage//workbench/list',
        // 'http://test.vicpalm.com/weclubbing/order/teamManage//workbench/list',
        constant.ORDER_URL + '/teamManage//workbench/list',
        params,
        success,
        error
    )
}
// 1.3 获取业务员详情
export const  getCopartnerDetailByBushiness = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/order/team/count/getItsElite',
        params,
        success,
        error
    )
}
