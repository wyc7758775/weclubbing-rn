import util from "../../core/util";

//是否是渠道商
var getIsChannel = function (data, merchantCode) {
    if (data && data.storeCode && merchantCode) {
        if (merchantCode == data.storeCode) {
            return true;
        } else {
            return false;
        }
    }
    return false;
}
exports.getIsChannel = getIsChannel;

//是否是代理商
var getIsOnshelfStore = function (data, merchantCode) {
    if (data && data.onshelfStoreCode && merchantCode) {
        if (merchantCode == data.onshelfStoreCode) {
            return true;
        } else {
            return false;
        }
    }
    return false;
}
exports.getIsOnshelfStore = getIsOnshelfStore;

//是否有代理商
var IsHaveAgentStore = function (data) {
    if (data && data.onshelfStoreCode) {
        if (data.onshelfStoreCode !== data.storeCode) {
            return true;
        } else {
            return false;
        }
    }
    return false;
}
exports.IsHaveAgentStore = IsHaveAgentStore;

//物流-到店是否在备货中
exports.IsAgentStockUp = (data) => {
    if (data && data.items && data.items[0] && data.items[0].typeCode == 'logistics' && data.addressType == 'merchant' && IsHaveAgentStore(data)) {
        if (data.isSigned == 0) {
            return true;
        }
    }
    return false;
}

// 判断是退款（refund_order）还是退货退款（return_order）
exports.getAfterSaleType = (data, orderData) => {
    let afterSaleType = ''
    const isAgentStoreData = orderData || data // 害怕别的地方调用的时候orderData没传进来
    // 是否发货
    const express = data.trackingNumberExist || orderData.trackingNumberExist
    if (data && util.getTypeCodeType(data.productTypeCode) == 'VirtualProduct') {
        afterSaleType = 'refund_order';
    } else if (data && util.getTypeCodeType(data.productTypeCode) == 'EntityProduct') {
        // 自卖
        if (!IsHaveAgentStore(isAgentStoreData)) {
            if (isAgentStoreData.addressType == "merchant") {
                // 到店(仅退款)
                afterSaleType = 'refund_order';
            } else if (isAgentStoreData.addressType == "user") {
                // 物流
                afterSaleType = express ? 'return_order' : 'refund_order';
            }
        } 
        else { // 代理
            if (data.productTypeCode == "service") {
                afterSaleType = 'refund_order';
            } else if (data.productTypeCode == "logistics") {
                afterSaleType = express ? 'return_order' : 'refund_order';
            }
        }
    }
    return afterSaleType;
}

var getAfterSaleStatusStr = function (data, orderRoleType) {
    var afterSale = data.items[0].afterSale;
    var orderStatusStr = "售后中";
    var orderSubStatusStr = "";
    var afterSaleTypeStr = "";

    if (afterSale) {
        if (afterSale.typeCode == 'return_order') {
            afterSaleTypeStr = "退款";
        } else if (afterSale.typeCode == 'refund_order') {
            afterSaleTypeStr = "仅退款";
        }
        if (afterSale.status == 1) {
            if (orderRoleType == 'customer') {
                orderStatusStr = "售后申请中";
                orderSubStatusStr = '等待商家处理';
            } else if (orderRoleType == 'merchant') {
                orderStatusStr = "买家申请" + afterSaleTypeStr;
                orderSubStatusStr = '等待商家处理';
            }
        } else if (afterSale.status == 2) {
            orderStatusStr = afterSaleTypeStr + "申请已通过";
            orderSubStatusStr = '卖家受理通过';
        } else if (afterSale.status == 3) {
            //已拒绝不进这里，此时订单状态变为2
            orderStatusStr = '已拒绝' + afterSaleTypeStr;
            orderSubStatusStr = '卖家受理拒绝';
        } else if (afterSale.status == 4) {
            orderSubStatusStr = '退换中';
        } else if (afterSale.status == 5) {
            //已完成不进这里，此时订单状态变为4
            orderSubStatusStr = '售后已完成';
        } else if (afterSale.status == 6) {
            //已取消不进这里，此时订单状态变为2
            orderSubStatusStr = '售后已取消';
        }
    }

    return { orderStatusStr: orderStatusStr, orderSubStatusStr: orderSubStatusStr };
}


var getAfterSaleStatusStrOlder = function (data, orderRoleType) {
    var afterSale = data.afterSale;
    var orderStatusStr = "售后中";
    var orderSubStatusStr = "";
    var afterSaleTypeStr = "";

    if (afterSale) {
        if (afterSale.typeCode == 'return_order') {
            afterSaleTypeStr = "退款";
        } else if (afterSale.typeCode == 'refund_order') {
            afterSaleTypeStr = "仅退款";
        }
        if (afterSale.status == 1) {
            if (orderRoleType == 'customer') {
                orderStatusStr = "售后申请中";
                orderSubStatusStr = '等待商家处理';
            } else if (orderRoleType == 'merchant') {
                orderStatusStr = "买家申请" + afterSaleTypeStr;
                orderSubStatusStr = '等待商家处理';
            }
        } else if (afterSale.status == 2) {
            orderStatusStr = afterSaleTypeStr + "申请已通过";
            orderSubStatusStr = '卖家受理通过';
        } else if (afterSale.status == 3) {
            //已拒绝不进这里，此时订单状态变为2
            orderStatusStr = '已拒绝' + afterSaleTypeStr;
            orderSubStatusStr = '卖家受理拒绝';
        } else if (afterSale.status == 4) {
            orderSubStatusStr = '退换中';
        } else if (afterSale.status == 5) {
            //已完成不进这里，此时订单状态变为4
            orderSubStatusStr = '售后已完成';
        } else if (afterSale.status == 6) {
            //已取消不进这里，此时订单状态变为2
            orderSubStatusStr = '售后已取消';
        }
    }

    return { orderStatusStr: orderStatusStr, orderSubStatusStr: orderSubStatusStr };
}

// 是否需要发货， 是否已发货, 是否签收
var getServiceAgentStr = function (data, merchantCode, orderRoleType, needExpress) {
    var orderStatusStr = "";
    var orderSubStatusStr = "";
    var isChannel = getIsChannel(data, merchantCode);
    var isOnshelfStore = getIsOnshelfStore(data, merchantCode);

    var toShop = data.toShop;
    //检测物流信息 是否已发货
    let isExpress = data.trackingNumberExist

    if (needExpress) {
        //是否发货
        if(toShop){
            if (orderRoleType == 'customer') {
                orderStatusStr = "等待自提";
                orderSubStatusStr = "您还未到店自提，请尽快到店进行自提！";
            } else if (orderRoleType == 'merchant') {
                if (!isChannel) {
                    orderStatusStr = "等待自提";
                    orderSubStatusStr = "买家还未到店自提，请尽快联系买家到店自提！";
                } else {
                    orderStatusStr = "等待自提";
                    orderSubStatusStr = "买家还未到店自提";
                }
            }
        } else if (isExpress) {
            //是否签收 1：已签收 0：未签收
            var isSigned = data && data.isSigned ? data.isSigned : 0;
            if (isSigned) {
                if (orderRoleType == 'customer') {
                    orderStatusStr = "待核销";
                    orderSubStatusStr = "您还未到店进行核销，请尽快到店进行核销！";
                } else if (orderRoleType == 'merchant') {
                    if (!isChannel && isOnshelfStore) {
                        orderStatusStr = "待核销";
                        orderSubStatusStr = "买家还未到店进行核销，请尽快联系买家到店进行核销！";
                    } else if (isChannel && !isOnshelfStore) {
                        orderStatusStr = "待核销";
                        orderSubStatusStr = "买家还未到店进行核销";
                    }
                }
            } else {
                if (orderRoleType == 'customer') {
                    orderStatusStr = "备货中";
                    orderSubStatusStr = "您已成功支付，卖家正在备货中";
                } else if (orderRoleType == 'merchant') {
                    if (!isChannel && isOnshelfStore) {
                        orderStatusStr = "已发货";
                        orderSubStatusStr = "厂家已发货，请确定收货！";
                    } else if (isChannel && !isOnshelfStore) {
                        orderStatusStr = "未收货";
                        orderSubStatusStr = "您已发货，请联系代理确认收货！";
                    }
                }
            }
        } else {
            if (orderRoleType == 'customer') {
                orderStatusStr = "备货中";
                orderSubStatusStr = "您已成功支付，卖家正在备货中！";
            } else if (orderRoleType == 'merchant') {
                if (!isChannel && isOnshelfStore) {
                    orderStatusStr = "已付款成功";
                    orderSubStatusStr = "买家已付款成功，请提醒厂家发货！";
                } else if (isChannel && !isOnshelfStore) {
                    orderStatusStr = "已付款成功";
                    orderSubStatusStr = "买家已付款成功，请在规定的时间内发货！";
                }
            }
        }
    } else {
        orderStatusStr = "待核销";
        if (orderRoleType == 'customer') {
            // todo: 加入倒计时
           let tempTime =  util.getEndTimeSrt(data.dueTime).strEndTime
            orderSubStatusStr = `自动核销截止倒计时：${tempTime}`
        } else if (orderRoleType == 'merchant') {
            orderSubStatusStr = "买家还未到店进行核销，请尽快联系买家到店进行核销！";
        }
    }
    return { statusStr: orderStatusStr, subStatusStr: orderSubStatusStr };
}
// status为2
var getPayStatusStrData = function (data, merchantCode, orderRoleType, noAfterSale) {
    var orderStatusStr = "";
    var orderSubStatusStr = "";

    var IsAgent = IsHaveAgentStore(data);

    var toShop = data.toShop;
    var isChannel = getIsChannel(data, merchantCode);
    // 检测物流信息 是否已发货
    let isExpress = false;
    if (data && data.trackingNumberExist) {
        isExpress = true;
    }

    // 售后被拒绝
    if (data.items[0].afterSale && data.items[0].afterSale.status == 3 && !noAfterSale) {
        if (orderRoleType == 'merchant') {
            orderStatusStr = "已拒绝退款"
            if (data.items[0].afterSale.typeCode == 'return_order') {
                orderStatusStr = "已拒绝退货退款"
            }
            orderSubStatusStr = "订单将回到之前状态"
        } else if (orderRoleType == 'customer') {
            orderStatusStr = "商家不同意退货"
            orderSubStatusStr = "如不满意处理结果，可联系平台解决"
        }
    }
    // 售后已取消
    // 实体
    else if (util.getTypeCodeType(data.items[0].typeCode) == 'EntityProduct') {
        // 到店
        if (data.addressType == 'merchant') {
            orderStatusStr = "待核销";
            // 代理
            if (IsAgent) {
                var needExpress = false;
                // 到店-到店显示 不用发货
                if (data.items[0].typeCode == 'service') {
                    needExpress = false;
                }
                // 到店-物流 要发货
                else if (data.items[0].typeCode == 'logistics') {
                    needExpress = true;
                }
                let dataInfo = getServiceAgentStr(data, merchantCode, orderRoleType, needExpress);
                orderStatusStr = dataInfo.statusStr;
                orderSubStatusStr = dataInfo.subStatusStr;
            }
            // 自卖
            else {
                if (orderRoleType == 'customer') {
                    let tempTime =  util.getEndTimeSrt(data.dueTime).strEndTime
                    orderSubStatusStr = `自动核销截止倒计时：${tempTime}`
                } else if (orderRoleType == 'merchant') {
                    orderSubStatusStr = "买家还未到店进行核销，请尽快联系买家到店进行核销！";
                }
            }
        }
        //物流
        else if (data.addressType == 'user') {
            if(toShop){
                if (orderRoleType == 'customer') {
                    orderStatusStr = "等待自提";
                    orderSubStatusStr = "您还未到店自提，请尽快到店进行自提！";
                } else if (orderRoleType == 'merchant') {
                    if (!isChannel) {
                        orderStatusStr = "等待自提";
                        orderSubStatusStr = "买家还未到店自提，请尽快联系买家到店自提！";
                    } else {
                        orderStatusStr = "等待自提";
                        orderSubStatusStr = "买家还未到店自提";
                    }
                }
            }else{
                if (orderRoleType == 'customer') {
                    if (isExpress) {
                        orderStatusStr = "卖家已发货";
                        orderSubStatusStr = "卖家已发货，请确定收货！";
                    } else {
                        orderStatusStr = "已付款成功";
                        orderSubStatusStr = "您已付款成功，商家正在抓紧备货发货中！";
                    }
                } else if (orderRoleType == 'merchant') {
                    var isChannel = getIsChannel(data, merchantCode);
                    var isOnshelfStore = getIsOnshelfStore(data, merchantCode);
                    //是否发货
                    if (isExpress) {
                        //自卖
                        if (isChannel && isOnshelfStore) {
                            orderStatusStr = "未收货";
                            orderSubStatusStr = "您已发货，请联系买家确认收货！";
                        }
                        //渠道
                        else if (isChannel && !isOnshelfStore) {
                            orderStatusStr = "已发货";
                            orderSubStatusStr = "您已发货，请联系买家确认收货！";
                        }
                        //代理
                        else if (!isChannel && isOnshelfStore) {
                            orderStatusStr = "已发货";
                            orderSubStatusStr = "厂家已发货，请提醒买家收货！";
                        }
                    } else {
                        //自卖
                        if (isChannel && isOnshelfStore) {
                            orderStatusStr = "已付款成功";
                            orderSubStatusStr = "买家已付款成功，请在规定的时间内发货！";
                        }
                        //渠道
                        else if (isChannel && !isOnshelfStore) {
                            orderStatusStr = "已付款成功";
                            orderSubStatusStr = "买家已付款成功，请在规定的时间内发货！";
                        }
                        //代理
                        else if (!isChannel && isOnshelfStore) {
                            orderStatusStr = "已付款成功";
                            orderSubStatusStr = "买家已付款成功，请提醒厂家发货！";
                        }
                    }
                }
            }

        }
    }
    //虚拟
    else if (util.getTypeCodeType(data.items[0].typeCode) == 'VirtualProduct') {
        if (data.items[0].typeCode == 'deposit') {
            var endTimeData = util.getEndTimeSrt(data.dueTime);
            var nowTime = new Date().getTime();
            orderStatusStr = "已付款成功";
            if (nowTime < data.endTime) {
                orderSubStatusStr = "此活动已结束！";
            } else {
                orderSubStatusStr = "此活动将在" + endTimeData.strEndTime + "后自动结束！";
            }
        } else if (data.items[0].typeCode == 'virtual') {
            orderStatusStr = "已付款成功";
            if (orderRoleType == 'merchant') {
                var isChannel = getIsChannel(data, merchantCode);
                var isOnshelfStore = getIsOnshelfStore(data, merchantCode);
                orderSubStatusStr = "买家已付款成功，请在规定的时间内发货或输入串码！";
                if (IsAgent && isOnshelfStore) {
                    orderSubStatusStr = "买家已付款成功，请提醒厂家发货或输入串码！";
                }
            } else if (orderRoleType == 'customer') {
                orderSubStatusStr = "您已付款成功，商家正在备货发货中！";
            }
        } else if (data.items[0].typeCode === 'estate') {
            orderStatusStr = '待核销'
            orderSubStatusStr = '24小时自动核销'
        }
    }

    return { statusStr: orderStatusStr, subStatusStr: orderSubStatusStr };
}



var getPayStatusStrDataOlder = function (data, merchantCode, orderRoleType, noAfterSale) {
    var orderStatusStr = "";
    var orderSubStatusStr = "";

    var IsAgent = IsHaveAgentStore(data);
    var toShop = data.toShop;
    var isChannel = getIsChannel(data, merchantCode);
    //检测物流信息 是否已发货
    var isExpress = false;
    if(data && data.trackingNumberExist){
        isExpress = true;
    }
    //售后被拒绝
    if (data.afterSale && data.afterSale.status == 3 && !noAfterSale) {

        if (orderRoleType == 'merchant') {
            orderStatusStr = "已拒绝退款";
            if (data.afterSale.typeCode == 'return_order') {
                orderStatusStr = "已拒绝退货退款";
            }
            orderSubStatusStr = "订单将回到之前状态";
        }else if (orderRoleType == 'customer') {
            orderStatusStr = "商家不同意退货";
            orderSubStatusStr = "如不满意处理结果，可联系平台解决";
        }
    }
    //售后已取消
    //实体
    else if (util.getTypeCodeType(data.typeCode) == 'EntityProduct') {
        //到店
        if (data.addressType == 'merchant') {
            orderStatusStr = "待核销";
            //代理
            if (IsAgent) {
                var needExpress = false;
                //到店-到店显示 不用发货
                if (data.typeCode == 'service') {
                    needExpress = false;
                }
                //到店-物流 要发货
                else if (data.typeCode == 'logistics') {
                    needExpress = true;
                }
                var data = getServiceAgentStr(data, merchantCode, orderRoleType, needExpress);
                orderStatusStr = data.statusStr;
                orderSubStatusStr = data.subStatusStr;
            }
            // 自卖
            else {
                if (orderRoleType == 'customer') {
                    orderSubStatusStr = "您还未到店进行核销，请尽快到店进行核销！";
                }else if (orderRoleType == 'merchant') {
                    orderSubStatusStr = "买家还未到店进行核销，请尽快联系买家到店进行核销！";
                }
            }
        }
        //物流
        else if (data.addressType == 'user') {
            if(toShop){
                if (orderRoleType == 'customer') {
                    orderStatusStr = "等待自提";
                    orderSubStatusStr = "您还未到店自提，请尽快到店进行自提！";
                } else if (orderRoleType == 'merchant') {
                    if (!isChannel) {
                        orderStatusStr = "等待自提";
                        orderSubStatusStr = "买家还未到店自提，请尽快联系买家到店自提！";
                    } else {
                        orderStatusStr = "等待自提";
                        orderSubStatusStr = "买家还未到店自提";
                    }
                }
            }else{
                if (orderRoleType == 'customer') {
                    if (isExpress) {
                        orderStatusStr = "正在发货中";
                        orderSubStatusStr = "卖家已发货，请确定收货！";
                    }else {
                        orderStatusStr = "已付款成功";
                        orderSubStatusStr = "您已付款成功，商家正在抓紧备货发货中！";
                    }
                }else if (orderRoleType == 'merchant') {
                    var isChannel = getIsChannel(data, merchantCode);
                    var isOnshelfStore = getIsOnshelfStore(data, merchantCode);
                    //是否发货
                    if (isExpress) {
                        //自卖
                        if (isChannel && isOnshelfStore) {
                            orderStatusStr = "未收货";
                            orderSubStatusStr = "您已发货，请联系买家确认收货！";
                        }
                        //渠道
                        else if (isChannel && !isOnshelfStore) {
                            orderStatusStr = "已发货";
                            orderSubStatusStr = "您已发货，请联系买家确认收货！";
                        }
                        //代理
                        else if (!isChannel && isOnshelfStore) {
                            orderStatusStr = "已发货";
                            orderSubStatusStr = "厂家已发货，请提醒买家收货！";
                        }
                    }else {
                        //自卖
                        if (isChannel && isOnshelfStore) {
                            orderStatusStr = "已付款成功";
                            orderSubStatusStr = "买家已付款成功，请在规定的时间内发货！";
                        }
                        //渠道
                        else if (isChannel && !isOnshelfStore) {
                            orderStatusStr = "已付款成功";
                            orderSubStatusStr = "买家已付款成功，请在规定的时间内发货！";
                        }
                        //代理
                        else if (!isChannel && isOnshelfStore) {
                            orderStatusStr = "已付款成功";
                            orderSubStatusStr = "买家已付款成功，请提醒厂家发货！";
                        }
                    }
                }
            }

        }
    }
    //虚拟
    else if (util.getTypeCodeType(data.typeCode) == 'VirtualProduct') {
        if (data.typeCode == 'deposit') {
            var endTimeData = util.getEndTimeSrt(data.dueTime);
            var nowTime = new Date().getTime();
            orderStatusStr = "已付款成功";
            if (nowTime < data.endTime) {
                orderSubStatusStr = "此活动已结束！";
            }else {
                orderSubStatusStr = "此活动将在" + endTimeData.strEndTime + "后自动结束！";
            }
        }else if (data.typeCode == 'virtual') {
            orderStatusStr = "已付款成功";
            if (orderRoleType == 'merchant') {
                var isChannel = getIsChannel(data, merchantCode);
                var isOnshelfStore = getIsOnshelfStore(data, merchantCode);
                orderSubStatusStr = "买家已付款成功，请在规定的时间内发货或输入串码！";
                if (IsAgent && isOnshelfStore) {
                    orderSubStatusStr = "买家已付款成功，请提醒厂家发货或输入串码！";
                }
            }else if (orderRoleType == 'customer') {
                orderSubStatusStr = "您已付款成功，商家正在备货发货中！";
            }
        }
    }

    return {statusStr:orderStatusStr, subStatusStr:orderSubStatusStr};
}

//订单状态描述文案 权限订单列表还在使用
var getOrderStatusStrOlder = function (params) {
    if (!params || !params.data) {
        return ({orderStatusStr:"", orderSubStatusStr:""});
    }
    var data = params.data;
    var merchantCode = params.merchantCode;
    var orderRoleType = params.orderRoleType;

    var orderStatusStr = "";
    var orderSubStatusStr = "";

    var afterSale = data.afterSale;

    var status = data.status;
    //比如说售后状态中，要显示售后前的文案，只能假设状态是2
    if (params.status !== undefined && params.status !== null) {
        status = params.status;
    }
    if (status == 0) {
        //超时无效的订单， 未付款已取消的订单
        orderStatusStr = "订单已取消";
        orderSubStatusStr = "超出付款时间/已取消待付款订单";
    } else if (status == 1) {
        orderStatusStr = "待支付";
        var endPayTimeStr = util.getEndTimeSrt(data.endPayTime).strEndTime;
        if (orderRoleType == 'customer') {
            var nowTime = new Date().getTime();
            if (nowTime > data.endPayTime) {
                orderSubStatusStr = "您还未支付，此订单已超过支付截止时间";
            }else {
                orderSubStatusStr = "您还未支付，此订单将在"+endPayTimeStr+"后自动取消";
            }
        }else if (orderRoleType == 'merchant') {
            var nowTime = new Date().getTime();
            if (nowTime > data.endPayTime) {
                orderSubStatusStr = "买家还未支付，此订单已超过支付截止时间";
            }else {
                orderSubStatusStr = "买家还未支付，此订单将在"+endPayTimeStr+"后自动取消";
            }
        }
    } else if (status == 2) {
        var noAfterSale = false;
        //比如说售后状态中，要显示售后前的文案，只能无视售后状态
        if (params.status !== undefined && params.status !== null) {
            noAfterSale = true;
        }
        var data = getPayStatusStrDataOlder(data, merchantCode, orderRoleType, noAfterSale);
        orderStatusStr = data.statusStr;
        orderSubStatusStr = data.subStatusStr;

    } else if (status == 3) {
        orderStatusStr = "订单已完成";
        if ((data.typeCode == "service" || data.typeCode == "logistics") && data.addressType == 'merchant') {
            orderSubStatusStr = "已核销券码";
        }else if (data.typeCode == "logistics" && data.addressType == 'user') {
            orderSubStatusStr = "已确认收货";
        }else if (data.typeCode == "deposit") {
            orderSubStatusStr = "已到截止日期";
        }else if (data.typeCode == "virtual") {
            orderSubStatusStr = "";
        }
    } else if (status == 4) {
        //售后完成的订单
        orderStatusStr = "订单已取消";
        //目前只已知售后完成才会取消
        if (afterSale && afterSale.status == 5) {
            orderSubStatusStr = "售后已完成";
        }
    } else if (status == 5) {
        var orderStatusStrData = getAfterSaleStatusStrOlder(data, orderRoleType);
        orderStatusStr = orderStatusStrData.orderStatusStr;
        orderSubStatusStr = orderStatusStrData.orderSubStatusStr;
    }

    return ({orderStatusStr:orderStatusStr, orderSubStatusStr:orderSubStatusStr});
}
exports.getOrderStatusStrOlder = getOrderStatusStrOlder;

//订单状态描述文案
var getOrderStatusStr = function (params) {
    if (!params || !params.data) {
        return ({ orderStatusStr: "", orderSubStatusStr: "" });
    }

    let data = params.data;
    const goodItemOrder = data.items[0]
    var merchantCode = params.merchantCode;
    var orderRoleType = params.orderRoleType;

    var orderStatusStr = "";
    var orderSubStatusStr = "";

    var afterSale = data.items[0].afterSale;

    let status = params.data.status;
    //比如说售后状态中，要显示售后前的文案，只能假设状态是2
    if (params.status !== undefined && params.status !== null) {
        status = params.status;
    }
    if (status == 0) {
        //超时无效的订单， 未付款已取消的订单
        orderStatusStr = "订单已取消";
        orderSubStatusStr = "超出付款时间/已取消待付款订单";
    } else if (status == 1) {
        orderStatusStr = "待支付";
        var endPayTimeStr = util.getEndTimeSrt(data.endPayTime).strEndTime;
        if (orderRoleType == 'customer') {
            var nowTime = new Date().getTime();
            if (nowTime > data.endPayTime) {
                orderSubStatusStr = "您还未支付，此订单已超过支付截止时间";
            } else {
                orderSubStatusStr = "您还未支付，此订单将在" + endPayTimeStr + "后自动取消";
            }
        } else if (orderRoleType == 'merchant') {
            var nowTime = new Date().getTime()
            if (nowTime > data.endPayTime) {
                orderSubStatusStr = "买家还未支付，此订单已超过支付截止时间";
            } else {
                orderSubStatusStr = "买家还未支付，此订单将在" + endPayTimeStr + "后自动取消";
            }
        }
    } else if (status == 2) {
        var noAfterSale = false
        //比如说售后状态中，要显示售后前的文案，只能无视售后状态
        // !这里永远都会是true啊。啥玩意儿？
        if (params.status !== undefined && params.status !== null) {
            noAfterSale = true
        }
        let dataInfo = getPayStatusStrData(data, merchantCode, orderRoleType, noAfterSale);
        orderStatusStr = dataInfo.statusStr
        orderSubStatusStr = dataInfo.subStatusStr

    } else if (status == 3) {
        orderStatusStr = "订单已完成";
        if ((goodItemOrder.typeCode == "service" || goodItemOrder.typeCode == "logistics") && data.addressType == 'merchant') {
            // endPayTime  operationlog
            // TODO：这里需要加上判断是否过期，且是否是用户操作的的核销
            orderSubStatusStr = "已核销券码"
        } else if (goodItemOrder.typeCode == "logistics" && data.addressType == 'user') {
            orderSubStatusStr = "已确认收货"
        } else if (goodItemOrder.typeCode == "deposit") {
            orderSubStatusStr = "已到截止日期"
        } else if (goodItemOrder.typeCode == "virtual") {
            orderSubStatusStr = ""
        }
    } else if (status == 4) {
        //售后完成的订单
        orderStatusStr = "订单已取消";
        //目前只已知售后完成才会取消
        if (afterSale && afterSale.status == 5) {
            orderSubStatusStr = "售后已完成";
        }
    } else if (status == 5) {
        var orderStatusStrData = getAfterSaleStatusStr(data, orderRoleType);
        orderStatusStr = orderStatusStrData.orderStatusStr;
        orderSubStatusStr = orderStatusStrData.orderSubStatusStr;
    }

    return ({ orderStatusStr: orderStatusStr, orderSubStatusStr: orderSubStatusStr });
}
exports.getOrderStatusStr = getOrderStatusStr;

// 售后是否是自己退货
exports.IsMineUploadLogisticsAfterSale = (data, merchantCode, orderRoleType) => {
    let bMineUploadLogistics = false;
    if (orderRoleType == 'customer') {
        if (data && (data.addressType == "user")) {
            bMineUploadLogistics = true;
        }
    } else if (orderRoleType == 'merchant') {
        if (data && data.addressType == "merchant" && getIsOnshelfStore(data, merchantCode) && !getIsChannel(data, merchantCode)) {
            bMineUploadLogistics = true;
        }
    }

    return bMineUploadLogistics;
}

// 是否是自己发起售后
exports.IsMineAfterSaleApply = (data, merchantCode, orderRoleType) => {
    if (data) {
        var isAgent = IsHaveAgentStore(data);
        if (orderRoleType == 'customer') {
            // //有代理商 且物流到店则是代理商发起售后，其余则是用户发起售后
            // if (isAgent && data.typeCode == "logistics" && data.addressType == 'merchant') {
            //     return false;
            // }

            //坚持用户发起售后
            return true;
        } else if (orderRoleType == 'merchant') {
            // var bIsOnshelfStore = getIsOnshelfStore(data, merchantCode);
            // if (isAgent && data.typeCode == "logistics" && data.addressType == 'merchant' && bIsOnshelfStore) {
            //     return true;
            // }
            return false;
        }
    }

    return false;
}

//OrderLogic