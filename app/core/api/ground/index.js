
import http from '../../http';
import constant from '../../constant';


// 1.1 查 - 获取合伙人关联企业列表数据  http://test.vicpalm.com/weclubbing/order/teamManage/personal/relatedCompany
export const getRelatedCompany = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/teamManage/personal/relatedCompany',
        params,
        success,
        error
    )
}
// 1.2 查 - 获取合伙人关联企业的行业数据 http://test.vicpalm.com/weclubbing/order/teamManage/personal/ relatedCompanyTag
export const getRelatedCompanyTag = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/teamManage/personal/relatedCompanyTag',
        params,
        success,
        error
    )
}
// 1.3 查 - 获取合伙人关联客户的列表数据 http://test.vicpalm.com/weclubbing/order/teamManage/personal/ relatedCompanyCustomer
// userCode
// storeCode
// searchKey
export const getRelatedCompanyCustomer = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/teamManage/personal/relatedCompanyCustomer',
        params,
        success,
        error
    )
}
// 1.4  查 - 获取合伙人关联客户的关联商品列表数据 http://test.vicpalm.com/weclubbing/order/teamManage/personal/ relatedCustomerProduct
// userCode
// storeCode
// customerCode
// beginDate
// endDate
export const getRelatedCustomerProduct = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/teamManage/personal/relatedCustomerProduct',
        params,
        success,
        error
    )
}


// 1.1 查 - 企业列表 "/rebate/listStoreRankByShareUser"
export const getCompanyList = (parms, success, error) => {
    http.get(
        constant.ORDER_URL + '/rebate/listStoreRankByShareUser',
        parms,
        success,
        error
    );
}
// 1.2 查 - 企业列表 By key value and sortId
export const getCustomerByCompany = (parms, succes, error) => {
    http.get(
        constant.ORDER_URL + '/rebate/searchCustomer',
        parms,
        success,
        error
    );
}


// 2. 查 - 客户列表 BY companyId and key value listCustomerRankByShareUser
export const getClientList = (parms, success, error) => {
    http.get(
        constant.ORDER_URL + '/rebate/listCustomerRankByShareUser',
        parms,
        success,
        error
    );
}

// 3. 查 - 客户管理 商户搜索客户 /rebate/searchCustomer
export const getClientListByKey = (parms, success, error) => {
    http.get(
        constant.ORDER_URL + '/rebate/searchCustomer',
        parms,
        success,
        error
    );
}

// 3. 查 - 客户详情 关联的商品 /rebate/listCustomerBuyByStore ？或者 listCustomerBuyByUser
export const getClientBuyBuStore = (parms, success, error) => {
    http.get(
        constant.ORDER_URL + '/rebate/listCustomerBuyByStore',
        parms,
        success,
        error
    )
}

// 3. 业务管理ORDER_URL + '/order/team/count/getPageListByUserId',
export const getBussinessCLientList = (parms, success, error) => {
    http.get(
        constant.ORDER_URL + '/order/team/count/getPageListByUserId',
        parms,
        success,
        error
    );
}
