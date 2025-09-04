
import http from '../../http';
import constant from '../../constant';

// 1.1 查用户列表 
export const getCustomers = (params, success, error) => {
    console.log(constant.ORDER_URL + '/teamManage/company/customers')
    http.get(
        constant.ORDER_URL + '/teamManage/company/customers',
        params,
        success,
        error
    )
}

// 1.2 企业绑定客户 企业给客户绑定合伙人 
export const updateBindCustomerRelation = (params, success, error) => {
    http.post(
        constant.ORDER_URL + '/teamManage/company/bindCustomerRelation',
        params,
        success,
        error
    )
}
// 1.3 企业未绑定客户 企业给客户解除绑定合伙人 
export const delCustomerRelation = (params, success, error) => {

    http.post(
        constant.ORDER_URL + '/teamManage/company/delCustomerRelation',
        params,
        success,
        error
    )
}
// 1.4 企业指定客户关联的合伙人 
export const getPartnerByCustomer = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/teamManage/company/partnerByCustomer',
        params,
        success,
        error
    )
}

// 1.5  企业下的客户关联的商品绑定的合伙人
export const getProductByCustomer = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/teamManage/company/productByCustomer',
        params,
        success,
        error
    )
}

// 1.6 加载更多商品对于的合伙人
export const getProductByCustomerMore = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/teamManage/company/productShareList',
        params,
        success,
        error
    )
}