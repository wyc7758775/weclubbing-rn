import {
    DeviceEventEmitter,
    NativeModules,
    Platform
} from "react-native";
import * as OpenNativeModule from "../../OpenNativeModule";
import api from "../../core/api";
import imUtil from "./imUtil";
import configureStore from "../../core/redux/store/Store";
import { imSession } from  "../redux/action/ActionIM"

const MessageModules = NativeModules.CalendarManager;
const store = configureStore();
/*
*im登陆
*userId 账号
*password 密码
*/
exports.imLogin = function () {
    imUtil.huanxinlogin((callbackData)=>{
        if (callbackData != '"failure"') {
            DeviceEventEmitter.emit('ringLetterLoginSuccess',null);
            getAllConversations();
        }else {
            DeviceEventEmitter.emit('ringLetterLoginSuccess',null);
        }
    });
}

/*
*im获取消息会话列表
*/
const getAllConversations = function () {
    if(Platform.OS === "ios"){
        MessageModules.getAllConversations()
            .then(events =>{
                processingMessageLogic(events);
            }).catch(error=>{
            // this.messageErrorCallback(parseInt(error.code));
        });
    }else{
        OpenNativeModule.imGetAllConversations(events =>{
            processingMessageLogic(events);
        },error=>{
            // this.messageErrorCallback(parseInt(error));
        });
    }
}

// 请求用户信息列表
const processingMessageLogic = function (hxSessionList) {
    if (hxSessionList && hxSessionList.length > 0){
        let jsonArr = [];
        for (let i = 0; i < hxSessionList.length; i++)  {
            let data = hxSessionList[i];
            let parameter = {};
            parameter.id = data.userId;
            let converType = parseInt(data.type);
            if (converType == -1){
                continue;
            }
            if (converType == 0){
                parameter.type = 0;
            } else if (converType == 1){
                parameter.type = 1;
            }
            jsonArr.push(parameter);
        }
        if (jsonArr.length > 0){
            let jsonStr = JSON.stringify(jsonArr);
            api.HuanXinImMsgChatlist(jsonStr,
                (status, resultCode, message, data) => {
                    if (data && data.length > 0) {
                        let sessionArr = [];
                        for(let i = 0; i<data.length;i++){
                            let sessionData = data[i];
                            if (sessionData != null && sessionData != undefined && sessionData.id == null) {
                                if (sessionData.groupId) {
                                    sessionData['userId'] = sessionData.groupId;
                                    sessionData['nickname'] = sessionData.name;
                                }
                                sessionArr.push(sessionData)
                            }else {
                                // if(Platform.OS === "ios"){
                                //     MessageModules.DeleteTheSession(sessionData.id+"").then(events =>{}).catch(error=>{});
                                // }else{
                                //     OpenNativeModule.imDeleteConversation(sessionData.id+"",events=>{},err=>{})
                                // }
                            }
                        }
                        if (sessionArr.length > 0) {
                            mergeArray(hxSessionList,sessionArr);
                        }
                    }
                },
                (status, resultCode, message, data)=>{
                    console.log('失败')
                }
            );
        }else {

        }
    }else {

    }
}

// 合并数组
const mergeArray = function (hxSessionList,newSessionInfoList) {
    let mergeArr = [];
    for (let i = 0; i < newSessionInfoList.length; i++)  {
        let data = newSessionInfoList[i];

        let dataSource = {};
        for (let j = 0; j < hxSessionList.length; j++)  {
            let sessionData = hxSessionList[j];
            if (data.userId && sessionData.userId && data.userId == sessionData.userId) {
                dataSource = Object.assign(data,sessionData);
            }
        }
        mergeArr.push(dataSource);
    }
    if (mergeArr.length > 0) {
        reorderArr(hxSessionList,mergeArr);
    }
}

// 重新排序
const reorderArr = function (hxSessionList,newSessionInfoList) {
    let lastList = [];
    let sortingList = [];
    for (let i = 0; i < hxSessionList.length; i++)  {
        let hxData = hxSessionList[i];
        for (let j = 0; j < newSessionInfoList.length; j++)  {
            if (newSessionInfoList[j].userId && hxData.userId == newSessionInfoList[j].userId) {
                sortingList.splice(i,0,newSessionInfoList[j]);
            }
        }
    }
    api.HuanXinImUserGetCSID(
        (status, resultCode, message, data)=>{
            if (data && data.newId) {
                // 客服置顶
                for (let i = 0; i < sortingList.length; i++)  {
                    let sortingData = sortingList[i];
                    if (sortingData && sortingData.userId && sortingData.userId == data.newId) {
                        sortingData.headimg = 'https://oss.vicpalm.com/upload/merchant/bgUrl/2021/06/08/17/17/48/4173_xtPlv5.jpg';
                        sortingData.name = '掌创客服';
                        lastList.unshift(sortingData);
                    }else {
                        lastList.push(sortingData);
                    }
                }
                store.dispatch(imSession(lastList))
            } else {
                store.dispatch(imSession(sortingList))
            }
        },
        (status, resultCode, message, data)=>{
            store.dispatch(imSession(sortingList))
        }
    );
}
