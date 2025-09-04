import { DeviceEventEmitter } from "react-native"

let openView = function (name, options) {
    DeviceEventEmitter.emit('NavView', { func: 'navigate', name: name, options: options });
}

//打开订单详情
exports.openOrderDetail = function (data, type, permissionCode) {
    if (data && data.code) {
        if (type == 'merchant') {
            openView("MerchantOrderDetail", { orderCode: data.code, orderData: data, permissionCode:permissionCode});
        } else if (type == 'customer') {
            openView("CustomerOrderDetail", { orderCode: data.code, pageKey: data.pageKey });
        }
    }
}