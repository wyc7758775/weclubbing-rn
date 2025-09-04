
import http from '../../http'
import constant from '../../constant'

/*
 * 1。1 查 - 商品/项目 列表
 * @活动分页 (管理页使用-所有活动)
 * @分页参数：page
 * @排序：sortType=distance/time
 * @业务类型：tagCodes，字符串数组
 * @距离：lng，lat，locationCityId
 * @商户：userId
 * @状态：statuses，字符串数组
* */
export const eventStorePage = function(params, success, error) {
    http.get(
        constant.EVENT_FAST_STOREPAGE,
        params,
        success,
        error
    );
};
/*
* 1.2 查 - 项目查看详情
*  @id = 模块展开的ID
* */
// http://test.vicpalm.com/weclubbing/order/estate/expandModule/details
export const getProjectDetail = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/estate/expandModule/details',
        params,
        success,
        error
    )
}

/*
* 1.3 查 - 项目列表
*  @id = 模块展开的ID
* */
export const getProjectList = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/estate/list',
        params,
        success,
        error
    )
}
/*
* 1.4 查 - 获取项目周边详情
*  @id = 模块展开的ID
* */
export const getSurrounding = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/estate/surrounding/details',
        params,
        success,
        error
    )
}

// http://test.vicpalm.com/weclubbing/order/originalevent/info  （获取原价活动商品详情）
// http://test.vicpalm.com/weclubbing/order/rebateevent/info  （获取全民赚佣活动商品详情）
// http://test.vicpalm.com/weclubbing/order/internalrewardevent/info  （获取名片商城活动商品详情）
/*
* 1.5 查 - 获取商品活动商品
*  @id = 模块展开的ID
* */
export const getGoodDetailOriginal = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/originalevent/info',
        params,
        success,
        error
    )
}
export const getGoodDetailRebateevent = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/rebateevent/info',
        params,
        success,
        error
    )
}
export const getGoodDetailInternal = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/internalrewardevent/info',
        params,
        success,
        error
    )
}
/*
* 1.6 查 - 户型详情
*  @id = 模块展开的ID http://test.vicpalm.com/weclubbing/order/estate/unit/details
* */
export const getLayoutDetail = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/estate/unit/details',
        params,
        success,
        error
    )
}
/*
* 1.7 查 - 户型详情页排除自身的其他户型
*  @id = 模块展开的ID http://test.vicpalm.com/weclubbing/order/estate/unit/details
* */
export const getOtherLayoutDetail = (params, success, error) => {
    http.get(
        constant.ORDER_URL + '/estate/unit/otherUnitInfos',
        params,
        success,
        error
    )
}
