"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import {Platform, DeviceEventEmitter, PermissionsAndroid, NativeModules,} from 'react-native';

import api from "./core/api";
import Map from "./component/Map";
import constant from "./core/constant";
import AppUtils from "./AppUtils"
import util from "./core/util";
/**
 * 刷新消息
 */
exports.message = function() {
    /*
    api.message(constant.USERMESSAGE_TYPE_USER, 0, 20, () =>{
        api.message(constant.USERMESSAGE_TYPE_SYSTEM, 0, 20, () =>{
            api.message(constant.USERMESSAGE_TYPE_BIDDING, 0, 20, () => {
                api.messageCheck();
                DeviceEventEmitter.emit('messageReload',null);
            });
        });
    });
    */


    // api.message(constant.USERMESSAGE_TYPE_SYSTEM, 0, 20, () =>{
    //     api.messageCheck();
    //     let user = api.d.user;
    //     if(user){
    //         DeviceEventEmitter.emit('messageReload',null);
    //     }
    // })
};

exports.merchantRedDot = function() {
    if(!api.d.user){
        return;
    }
    api.customerorder_unread_map(
    (status, resultCode, message, data)=>{
        if(data){
            var t = 0;
            if(data.store){
                //新订单
                var storeNew = data.store.activeCount ? data.store.activeCount:0;
                api.save("storeNewRedDot",storeNew,()=>{
                    DeviceEventEmitter.emit('storeNewRedDot',storeNew);
                })
                //已发货
                var trackingCount = data.store.trackingCount ? data.store.trackingCount:0;
                api.save("storeTrackingRedDot",trackingCount,()=>{
                    DeviceEventEmitter.emit('storeTrackingRedDot',trackingCount);
                });

                //待使用
                var serviceCount = data.store.serviceCount ? data.store.serviceCount:0;
                api.save("storeServiceRedDot",serviceCount,()=>{
                    DeviceEventEmitter.emit('storeServiceRedDot',serviceCount);
                });

                var activeCount = data.store.activeCount ? data.store.activeCount:0;
                //未发货
                var unDeliver = activeCount - serviceCount - trackingCount;
                if(unDeliver<0){
                    unDeliver = 0;
                }
                api.save("storeUnDeliverRedDot",unDeliver,()=>{
                    DeviceEventEmitter.emit('storeUnDeliverRedDot',unDeliver);
                });

                //新生成的订单
                var storeNewOrder = serviceCount + unDeliver;
                api.save("storeNewOrder",storeNewOrder,()=>{
                    DeviceEventEmitter.emit('storeNewOrder',storeNewOrder);
                })

                //已完成
                var storeFinish = data.store.finishedCount ? data.store.finishedCount:0;
                api.save("storeFinishRedDot",storeFinish,()=>{
                    DeviceEventEmitter.emit('storeFinishRedDot',storeFinish);
                })

                //问题售后订单
                var paseCount = data.store.pauseCount ? data.store.pauseCount :0;
                var storeIssue = paseCount;
                api.save("storeIssueRedDot",storeIssue,()=>{
                    DeviceEventEmitter.emit('storeIssueRedDot',storeIssue);
                })


                //商家最外层
                // var payCount = data.store.payCount ? data.store.payCount :0;
                // var disableCount = data.store.disableCount ? data.store.disableCount :0;
                // var totalCount = data.store.totalCount ? data.store.totalCount :0;
                var storeTotal = activeCount + storeFinish + paseCount;

                t = parseInt(storeTotal);
                api.save("storeRedDot",storeTotal,()=>{
                    DeviceEventEmitter.emit('storeRedDot',storeTotal);
                })
            }

            if(data.customer){
                //个人订单最外层
                //var merchantTotal = data.customer.totalCount ? data.customer.totalCount :0;

                //未付款
                var payCount = data.customer.payCount ? data.customer.payCount:0;
                api.save("customerUnPayRedDot",payCount,()=>{
                    DeviceEventEmitter.emit('customerUnPayRedDot',payCount);
                })
                //待使用，待发货，待收货
                var serviceCount = data.customer.serviceCount ? data.customer.serviceCount:0;
                api.save("customerUnUseDot",serviceCount,()=>{
                    DeviceEventEmitter.emit('customerUnUseDot',serviceCount);
                })


                var trackingCount = data.customer.trackingCount ? data.customer.trackingCount :0;
                api.save("customerUnComfirmRedDot",trackingCount,()=>{
                    DeviceEventEmitter.emit('customerUnComfirmRedDot',trackingCount);
                })

                var activeCount = data.customer.activeCount ? data.customer.activeCount:0;
                var customerUnSendDot = activeCount - serviceCount - trackingCount;
                api.save("customerUnSendDot",customerUnSendDot,()=>{
                    DeviceEventEmitter.emit('customerUnSendDot',customerUnSendDot);
                })
                //售后
                var pauseCount = data.customer.pauseCount ? data.customer.pauseCount:0;
                api.save("customerIssueRedDot",pauseCount,()=>{
                    DeviceEventEmitter.emit('customerIssueRedDot',pauseCount);
                })

                var finishedCount = data.customer.finishedCount ? data.customer.finishedCount:0;
                api.save("customerFinishRedDot",finishedCount,()=>{
                    DeviceEventEmitter.emit('customerFinishRedDot',finishedCount);
                })

                var merchantTotal = activeCount+finishedCount+pauseCount +payCount;

                api.save("customerRedDot",merchantTotal,()=>{
                    DeviceEventEmitter.emit('customerRedDot',merchantTotal);
                })

                t = t + merchantTotal;

            }
    }
    },(status, resultCode, message, data)=>{
        if(data){

        }
    })
}

/**
 * 刷新约单
 */
exports.task = function() {

};

/**
 * 刷新定位
 */
exports.location = async function(func){

    if(Platform.OS == 'android'){
        const granted = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        ])
        if (granted['android.permission.ACCESS_FINE_LOCATION'] === PermissionsAndroid.RESULTS.GRANTED && granted['android.permission.ACCESS_COARSE_LOCATION'] === PermissionsAndroid.RESULTS.GRANTED) {
            loactionComfirm(func);
        } else {
            util.AlertDialog("定位权限被禁止","请在-应用设置-权限-中，开启定位权限，否则无法完整使用该功能",()=>{
                NativeModules.OpenSettings.openNetworkSettings(data => {
                })
            },()=>{
                func();
            })
        }
    }else{
        loactionComfirm(func);
    }



}

var loactionComfirm = function (func) {
    Map.location()
        .then((resp) => {
            if(resp && resp.result){

                let city = resp.data.city;
                let district = resp.data.district;
                let lng = resp.data.longitude;
                let lat = resp.data.latitude;

                api.d.lng = lng;
                api.d.lat = lat;
                api.d.location = resp.data;

                DeviceEventEmitter.emit('locationChange',null);
                if(city && city.length > 0){
                    let simpleCity = city.length > 2  ? city.replace("市","") : city ;
                    api.city(
                        simpleCity,
                        (status, resultCode, message, data) =>{
                            let user = api.d.user;
                            if(data && user != null && data.id){
                                api.personalSetLocation(data.id, lng, lat, city, district);
                            }
                            var isChange = false;
                            if(api.d.locationCity && api.d.locationCity.id && data.id){
                                if(data.id != api.d.locationCity.id){
                                    isChange = true;
                                }
                            }
                            if(api.d.city == null || api.d.city == undefined){
                                api.save('city', data, (err) => {
                                });
                            }

                            api.save("locationCity", data, (err) =>{
                                if(func){
                                    func(data);
                                    if(isChange){
                                        DeviceEventEmitter.emit('locationCityChange',null);
                                    }
                                }
                            });
                        },
                        (status, resultCode, message, data) =>{
                            if(func){
                                func(null);
                            }
                        }
                    );
                } else {
                    if(func){
                        func(null);
                    }
                }
            } else {
                if(func){
                    func(null);
                }
            }
        })
        .catch((err) => {
        });
}