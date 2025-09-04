/**
 * MainMineMessageMgr  首页我的tab页及以上层级红点
 */
import {DeviceEventEmitter} from "react-native";
import api from "../core/api";
import AppUtils from "../AppUtils"
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";
import MerchantTypePermission from "../core/util/MerchantTypePermission";
import constant from "../core/constant";

//设置名片tab消息红点（所有层级）
function setMainMineTabMsgData (data) {
    dispatchMsgCount(data);
}
exports.setMainMineTabMsgData = setMainMineTabMsgData;

function dispatchMsgCount (data) {
    const {
        merchantTypeStatus,
        orderRevenueBillCount,
        promotionRevenueBillCount,
        jobAdCount,
        dataStatus,
    } = data;

    if (api.d.switchMode == constant.SHOPPING) {
        dispatchOrderUserMsgCount(data);

        //我的收益可提现收益金额条数红点
        if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.orderRevenueBillCount !== orderRevenueBillCount) {
            api.d.personalMsgTipsData.orderRevenueBillCount = orderRevenueBillCount;
            DeviceEventEmitter.emit('msgCenter_unread_walletBillCount', orderRevenueBillCount);
        }
        //推广员收益红点
        if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.promotionRevenueBillCount !== promotionRevenueBillCount) {
            api.d.personalMsgTipsData.promotionRevenueBillCount = promotionRevenueBillCount;
            DeviceEventEmitter.emit('msgCenter_unread_promotionWalletBillCount', promotionRevenueBillCount);
        }
    }else if (api.d.switchMode == constant.BUSINESS) {
        dispatchEventMsgCount(data);
        dispatchProductMsgCount(data);
        dispatchOrderMerchantMsgCount(data);
        dispatchOrderUserMsgCount(data);

        //我的收益可提现收益金额条数红点
        if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.orderRevenueBillCount !== orderRevenueBillCount) {
            api.d.personalMsgTipsData.orderRevenueBillCount = orderRevenueBillCount;
            DeviceEventEmitter.emit('msgCenter_unread_walletBillCount', orderRevenueBillCount);
        }
        //推广员收益红点
        if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.promotionRevenueBillCount !== promotionRevenueBillCount) {
            api.d.personalMsgTipsData.promotionRevenueBillCount = promotionRevenueBillCount;
            DeviceEventEmitter.emit('msgCenter_unread_promotionWalletBillCount', promotionRevenueBillCount);
        }
        //合伙人招聘广告数量
        if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.jobAdCount !== jobAdCount) {
            api.d.personalMsgTipsData.jobAdCount = jobAdCount;
            DeviceEventEmitter.emit('msgCenter_jobAdCount', jobAdCount);
        }

        let merchantInfoChange = false;
        //续费红点
        if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.merchantTypeStatus !== merchantTypeStatus) {
            api.d.personalMsgTipsData.merchantTypeStatus = merchantTypeStatus;
            merchantInfoChange = true;
        }

        //企业信息红点
        if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.dataStatus !== dataStatus) {
            api.d.personalMsgTipsData.dataStatus = merchantTypeStatus;
            merchantInfoChange = true;
        }

        if (merchantInfoChange) {
            DeviceEventEmitter.emit('msgCenter_merchantInfoChange');
        }
    }

    //我的（工作台）tab红点
    let mainMineMsgCount = getMainMineTabCount(data);
    if (api.d.msgCenter_unread_bMainMineTab !== mainMineMsgCount) {
        api.d.msgCenter_unread_bMainMineTab = mainMineMsgCount;
        // api.save("msgCenter_unread_bMainMineTab", mainMineMsgCount, () => {
        DeviceEventEmitter.emit('msgCenter_unread_bMainMineTab', mainMineMsgCount);
        // });
    }
}
exports.dispatchMainMineTabMsgCount = dispatchMsgCount;

function dispatchEventMsgCount (data) {
    const {
        offShelfEventCount,
        publishedEventCount,
        unpublishedEventCount,
        selfSellingWaitingEventCount,
        onShelfEventCount,
        waitingReleaseEventCount,
        offShelfByAgentEventCount,
        waitingEventCount,
    } = data;

    let onSelfCountChange = false;
    //自卖商品-已下架
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.offShelfEventCount !== offShelfEventCount) {
        api.d.personalMsgTipsData.offShelfEventCount = offShelfEventCount;
        onSelfCountChange = true;
    }
    //自卖商品-已发布
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.publishedEventCount !== publishedEventCount) {
        api.d.personalMsgTipsData.publishedEventCount = publishedEventCount;
        onSelfCountChange = true;
    }
    //自卖商品-未发布
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.unpublishedEventCount !== unpublishedEventCount) {
        api.d.personalMsgTipsData.unpublishedEventCount = unpublishedEventCount;
        onSelfCountChange = true;
    }
    //自卖商品-待审核
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.selfSellingWaitingEventCount !== selfSellingWaitingEventCount) {
        api.d.personalMsgTipsData.selfSellingWaitingEventCount = selfSellingWaitingEventCount;
        onSelfCountChange = true;
    }
    if (onSelfCountChange) {
        DeviceEventEmitter.emit('msgCenter_onSelfEventCountChange');
    }

    let agentCountChange = false;
    //代理商品-售卖中
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.onShelfEventCount !== onShelfEventCount) {
        api.d.personalMsgTipsData.onShelfEventCount = onShelfEventCount;
        agentCountChange = true;
    }
    //代理商品-待发布
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.waitingReleaseEventCount !== waitingReleaseEventCount) {
        api.d.personalMsgTipsData.waitingReleaseEventCount = waitingReleaseEventCount;
        agentCountChange = true;
    }
    //代理商品-已下架
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.offShelfByAgentEventCount !== offShelfByAgentEventCount) {
        api.d.personalMsgTipsData.offShelfByAgentEventCount = offShelfByAgentEventCount;
        agentCountChange = true;
    }

    //代理商品-待审核
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.waitingEventCount !== waitingEventCount) {
        api.d.personalMsgTipsData.waitingEventCount = waitingEventCount;
        agentCountChange = true;
    }
    if (agentCountChange) {
        DeviceEventEmitter.emit('msgCenter_agentEventCountChange');
    }

    //商品管理-总数
    let eventMgrAllCount = getEventManagerCount(data);
    if (api.d.msgCenter_eventMgrAllCount !== eventMgrAllCount) {
        api.d.msgCenter_eventMgrAllCount = eventMgrAllCount;
        // api.save("msgCenter_eventMgrAllCount", eventMgrAllCount, () => {
            DeviceEventEmitter.emit('msgCenter_eventMgrAllCount', eventMgrAllCount);
        // });
    }
}

exports.getProdcutPublishedCount = () => {
    let publishedCount = api.d.personalMsgTipsData ? api.d.personalMsgTipsData.publishedProductCount : 0;
    return publishedCount;
}

function dispatchProductMsgCount (data) {
    const {
        publishedProductCount,
        unpublishedProductCount,
        offShelfProductCount,
    } = data;

    let productCountChange = false;
    //货源管理-已发布
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.publishedProductCount !== publishedProductCount) {
        api.d.personalMsgTipsData.publishedProductCount = publishedProductCount;
        productCountChange = true;
    }
    //货源管理-未发布
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.unpublishedProductCount !== unpublishedProductCount) {
        api.d.personalMsgTipsData.unpublishedProductCount = unpublishedProductCount;
        productCountChange = true;
    }
    //货源管理-已下架
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.offShelfProductCount !== offShelfProductCount) {
        api.d.personalMsgTipsData.offShelfProductCount = offShelfProductCount;
        productCountChange = true;
    }
    if (productCountChange) {
        DeviceEventEmitter.emit('msgCenter_productCountChange');
    }

    //货源管理-总数
    let productMgrAllCount = getProductManagerCount(data);
    if (api.d.msgCenter_productMgrAllCount !== productMgrAllCount) {
        api.d.msgCenter_productMgrAllCount = productMgrAllCount;
        api.save("msgCenter_productMgrAllCount", productMgrAllCount, () => {
            DeviceEventEmitter.emit('msgCenter_productMgrAllCount', productMgrAllCount);
        });
    }
}

function dispatchOrderMerchantMsgCount (data) {
    const {
        orderBusinessPayCount,
        orderBusinessDeliverCount,
        orderBusinessCancelCount,
        orderBusinessReceiveCount,
        orderBusinessAfterSaleCount,
    } = data;
    let orderCountChange = false;
    //商家订单-待支付
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.orderBusinessPayCount !== orderBusinessPayCount) {
        api.d.personalMsgTipsData.orderBusinessPayCount = orderBusinessPayCount;
        orderCountChange = true;
    }
    //商家订单-待发货
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.orderBusinessDeliverCount !== orderBusinessDeliverCount) {
        api.d.personalMsgTipsData.orderBusinessDeliverCount = orderBusinessDeliverCount;
        orderCountChange = true;
    }
    //商家订单-待核销
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.orderBusinessCancelCount !== orderBusinessCancelCount) {
        api.d.personalMsgTipsData.orderBusinessCancelCount = orderBusinessCancelCount;
        orderCountChange = true;
    }
    //商家订单-待收货
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.orderBusinessReceiveCount !== orderBusinessReceiveCount) {
        api.d.personalMsgTipsData.orderBusinessReceiveCount = orderBusinessReceiveCount;
        orderCountChange = true;
    }
    //商家订单-售后
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.orderBusinessAfterSaleCount !== orderBusinessAfterSaleCount) {
        api.d.personalMsgTipsData.orderBusinessAfterSaleCount = orderBusinessAfterSaleCount;
        orderCountChange = true;
    }

    if (orderCountChange) {
        DeviceEventEmitter.emit('msgCenter_merchantOrderCountChange');
    }

    //商家订单-总数
    let orderBusinessAllCount = getMerchantOrderManagerCount(data);
    if (api.d.msgCenter_orderBusinessAllCount !== orderBusinessAllCount) {
        api.d.msgCenter_orderBusinessAllCount = orderBusinessAllCount;
        // api.save("msgCenter_orderBusinessAllCount", orderBusinessAllCount, () => {
            DeviceEventEmitter.emit('msgCenter_orderBusinessAllCount', orderBusinessAllCount);
        // });
    }
}

function dispatchOrderUserMsgCount (data) {
    const {
        orderUserUnPayCount,
        orderUserUnUsedCount,
        orderUserUnExpressCount,
        orderUserUnTakeCount,
        orderUserAfterSaleCount,
    } = data;

    let orderCountChange = false;
    //用户订单-未付款
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.orderUserUnPayCount !== orderUserUnPayCount) {
        api.d.personalMsgTipsData.orderUserUnPayCount = orderUserUnPayCount;
        orderCountChange = true;
    }
    //用户订单-未使用
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.orderUserUnUsedCount !== orderUserUnUsedCount) {
        api.d.personalMsgTipsData.orderUserUnUsedCount = orderUserUnUsedCount;
        orderCountChange = true;
    }
    //用户订单-未发货
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.orderUserUnExpressCount !== orderUserUnExpressCount) {
        api.d.personalMsgTipsData.orderUserUnExpressCount = orderUserUnExpressCount;
        orderCountChange = true;
    }
    //用户订单-待收货
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.orderUserUnTakeCount !== orderUserUnTakeCount) {
        api.d.personalMsgTipsData.orderUserUnTakeCount = orderUserUnTakeCount;
        orderCountChange = true;
    }
    //用户订单-售后
    if (api.d.personalMsgTipsData && api.d.personalMsgTipsData.orderUserAfterSaleCount !== orderUserAfterSaleCount) {
        api.d.personalMsgTipsData.orderUserAfterSaleCount = orderUserAfterSaleCount;
        orderCountChange = true;
    }

    if (orderCountChange) {
        DeviceEventEmitter.emit('msgCenter_orderUserCountChange');
    }

    //用户订单-总数
    let orderUserAllCount = getUserOrderManagerCount(data);
    if (api.d.msgCenter_orderUserAllCount !== orderUserAllCount) {
        api.d.msgCenter_orderUserAllCount = orderUserAllCount;
        // api.save("msgCenter_orderUserAllCount", orderUserAllCount, () => {
            DeviceEventEmitter.emit('msgCenter_orderUserAllCount', orderUserAllCount);
        // });
    }
}

function getOrderRevenueBillCount (data) {
    return data && data.orderRevenueBillCount ? data.orderRevenueBillCount : 0
}
exports.getOrderRevenueBillCount = getOrderRevenueBillCount;

function getPromotionRevenueBillCount (data) {
    return data && data.promotionRevenueBillCount ? data.promotionRevenueBillCount : 0
}
exports.getPromotionRevenueBillCount = getPromotionRevenueBillCount;

function getJobAdCount (data) {
    return data && data.jobAdCount ? data.jobAdCount : 0
}
exports.getJobAdCount = getJobAdCount;

//企业状态红点 (续费红点)
function getMerchantTypeStatusCount (data) {
    let count = 0;
    if (data) {
        const {
            merchantTypeStatus,
        } = data;

        if (merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) {
            count = 1;
        }
    }
    return count;
}

//企业信息红点 (资质上传红点)
function getMerchantDataStatusCount (data) {
    let count = 0;
    if (data) {
        const {
            dataStatus,
        } = data;

        if (dataStatus == 0 && MerchantTypePermission.isMerchantCheckIn()) {
            count = 1;
        }
    }
    return count;
}

//用户订单管理红点数量
function getUserOrderManagerCount (data) {
    let count = 0;
    if (data) {
        const {
            orderUserUnPayCount,
            orderUserUnUsedCount,
            orderUserUnExpressCount,
            orderUserUnTakeCount,
            orderUserAfterSaleCount,
        } = data;

        count = orderUserUnPayCount + orderUserUnUsedCount + orderUserUnExpressCount + orderUserUnTakeCount + orderUserAfterSaleCount;
    }
    return count;
}

//商家订单管理红点数量
function getMerchantOrderManagerCount (data) {
    let count = 0;
    if (data) {
        const {
            orderBusinessPayCount,
            orderBusinessDeliverCount,
            orderBusinessCancelCount,
            orderBusinessReceiveCount,
            orderBusinessAfterSaleCount,
        } = data;

        count = orderBusinessPayCount + orderBusinessDeliverCount + orderBusinessCancelCount + orderBusinessReceiveCount + orderBusinessAfterSaleCount
    }
    return count;
}

//货源管理红点数量
function getProductManagerCount (data) {
    let count = 0;
    if (data) {
        const {
            publishedProductCount,
            unpublishedProductCount,
            offShelfProductCount,
        } = data;
        count = publishedProductCount + unpublishedProductCount + offShelfProductCount
    }
    return count;
}

//商品管理红点数量
function getEventManagerCount (data) {
    let count = 0;
    if (data) {
        const {
            offShelfEventCount,
            publishedEventCount,
            unpublishedEventCount,
            selfSellingWaitingEventCount,
            onShelfEventCount,
            waitingReleaseEventCount,
            offShelfByAgentEventCount,
            waitingEventCount,
        } = data;

        count += onShelfEventCount + waitingReleaseEventCount + offShelfByAgentEventCount + waitingEventCount + offShelfEventCount + publishedEventCount + unpublishedEventCount + selfSellingWaitingEventCount
    }
    return count;
}

//商家后台管理红点数量
function getMerchantManagerCount (data) {
    let count = getEventManagerCount(data) + getProductManagerCount(data) + getMerchantOrderManagerCount(data) + getMerchantTypeStatusCount(data) + getMerchantDataStatusCount(data);
    return count;
}

//工作台tab红点
function getMainMineTabCount (data) {
    let count = 0;
    if (data) {
        const {
            orderRevenueBillCount,
            promotionRevenueBillCount,
        } = data;

        if (api.d.switchMode == constant.SHOPPING) {
            count = getUserOrderManagerCount(data) + orderRevenueBillCount + promotionRevenueBillCount;
        }else if (api.d.switchMode == constant.BUSINESS) {
            count = getMerchantManagerCount(data) + getUserOrderManagerCount(data) + orderRevenueBillCount + promotionRevenueBillCount;
        }
    }
    return count;
}

//货源代理申请已读
exports.productAgentSetRead = (productCode, func) => {
    api.productAgentSetRead(productCode,
        (status, resultCode, message, data)=>{
            func && func();
        },
        (status, resultCode, message, data)=>{
        },
    )
}

//设置结算提现金额红点已读
exports.setSettlementRead = (mode) => {
    let params = {mode:mode, updateAudited:1};
    api.setSettlementMessageRead(params,
        (status, resultCode, message, data)=>{
            if (api.d.personalMsgTipsData) {
                let data = JSON.parse(JSON.stringify(api.d.personalMsgTipsData));
                if (mode == 'order') {
                    data.orderRevenueBillCount = 0;
                }else if (mode == 'merchant') {
                    data.promotionRevenueBillCount = 0;
                }
                dispatchMsgCount(data);
            }
        },
        (status, resultCode, message, data)=>{
        },
    )
}