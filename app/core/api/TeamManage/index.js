
import http from '../../http';
import constant from '../../constant';


// 1.1 查 - 企业团队管理-累计销量，累计销售额 order/team/sale
export const getOrderSale = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/teamManage/team/sale',
        params,
        success,
        error
    )
}
// 1.2 查 - 销售排行版旗下精英
export const getClientsListByMerchantId = (params, success, error) => {
  http.get(
    constant.ORDER_URL + '/teamManage/team/listPartner',
      params,
      success,
      error
  );
}

// 1.3 查 - 企业团队管理制定合伙人的详情 http://test.vicpalm.com/weclubbing/order/team/partnerInfo
export const getPartnerInfo = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/teamManage/team/partnerInfo',
        params,
        success,
        error
    )
}

// 1.4 查 - 3.15企业团队管理指定合伙人关联商品 http://test.vicpalm.com/weclubbing/order/team/listProducts
export const getGoodsByPartner = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/teamManage/team/listProducts',
        params,
        success,
        error
    )
}
// 1.5 查 - 获取企业团队管理制定合伙人销量订单 http://test.vicpalm.com/weclubbing/order/team/listOrders
export const getOrdersByPartner = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/teamManage/team/listOrders',
        params,
        success,
        error
    )
}

// 1.6 查 - 3.13企业团队管理指定合伙人客户关系 http://test.vicpalm.com/weclubbing/order/team/listCustomer
export const getClientsByPartner = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/teamManage/team/listCustomer',
        params,
        success,
        error
    )
}

// 1.7 改 - 企业给客户绑定合伙人 http://test.vicpalm.com/weclubbing/order/teamManage/company/bindCustomerRelation

export const UpdateBindCustomerRelation = (params, success, error) => {
    http.post(
        constant.ORDER_URL + '/teamManage/company/bindCustomerRelation',
        params,
        success,
        error
    )
}
// 1.8 删 - 企业给客户解绑合伙人
export const UpdateUnBindCustomerRelation = (params, success, error) => {
    http.post(
        constant.ORDER_URL + '/teamManage/company/delCustomerRelation',
        params,
        success,
        error
    )
}

// 1.9 改 - 晋升为事业合伙人 REMOTE_URL + "/biz/user/merchant/clerk/updateClerkRole"
export const UpdateUpClerkRole = (params, success, error) => {
    http.post(
        constant.REMOTE_URL + "/biz/user/merchant/clerk/updateClerkRole",
        params,
        success,
        error
    )
}
