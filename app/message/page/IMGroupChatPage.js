import React, {Component, PureComponent} from 'react'
import ReactNative, {
    View,
    Dimensions,
    KeyboardAvoidingView,
    NativeModules,
    NativeEventEmitter,
    Platform,
    DeviceEventEmitter,
    TouchableOpacity,
    Image,
    ActivityIndicator,
} from 'react-native'
import NavView from "../../core/NavView";
import styles from "../../core/styles";
import TitleBar from "../../component/TitleBar";
import {
    RefreshHeader,
    LoadingFooter,
    SpringScrollView
} from "react-native-spring-scrollview";
import {ChineseWithLastDateFooter} from "react-native-spring-scrollview/Customize";
import Display from "../../core/Display";
import IMFace from "../../huanxinim/ImInput/IMFace";
import TextView from "../../component/TextView";
import IMMoreBottomView from "../component/IMMoreBottomView";
import IMSendBottomView from "../component/IMSendBottomView";
import {AudioRecorder, AudioUtils} from "react-native-audio";
import IMChatContentItem from "../view/IMChatContentItem";
import imUtil from "../util/imUtil";
import downGroupImage from "../util/downGroupImage";
import api from "../../core/api";
import Toast from "react-native-root-toast";
import Sound from "react-native-sound";
import IMGroupRightView from "../component/IMGroupRightView";
import IMshareSuccessBox from "../component/IMshareSuccessBox";
import IMShareModule from "../component/IMShareModule";
import { MenuProvider } from "react-native-popup-menu";
import operaFile from "../../huanxinim/operaFile";
import constant from "../../core/constant";
import GroupMenuView from "../component/groupMenu/GroupMenuView";
import * as OpenNativeModule from "../../OpenNativeModule";
import imApi from "../service";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
const { HZPushManager } = NativeModules;
const calendarManagerEmitter = new NativeEventEmitter(HZPushManager);
const dismissKeyboard = require('dismissKeyboard');
import { countByParentUserIdAndCode } from '../../card/edite/apis'
import Loading from "../../component/multiview/Loading";
import RedPackageModal from "./redenvelope/redModal";
import util from "../../core/util";

var allLoadedFooter = false;
export default class IMGroupChatPage extends NavView {

    constructor(props) {
        super(props);

        this.sessionInfo = null;
        this.selectDoctorCallBack = null;
        this.titleName = null;
        this.learnData = null;
        this.messageHistory = [];
        this.inGroupCallBack = null;
        this.merchantData = {};
        this.oneselfCardData = null;
        this.checkListArr = [];
        this.imageArr = [];
        this.shareData = null;
        this.goBackKey = '';
        this.isSearch = false;
        this.ownerCardData = null;
        if (this.props.navigation.state.params)
        {
            const {data, selectDoctorCallBack, titleName, learnData, messageHistory, inGroupCallBack, MerchantData, checkListArr, imageArr, shareData, goBackKey, isSearch} = this.props.navigation.state.params;
            if (data){
                this.sessionInfo = data;
            }
            if (selectDoctorCallBack){
                this.selectDoctorCallBack = selectDoctorCallBack;
            }
            if (titleName){
                this.titleName = titleName;
            }
            if (learnData) {
                this.learnData = learnData;
            }
             //创建一个对象防止两条消息
            this.messageMap = {};
            let newMessageHistory = [];
            if (messageHistory) {
                newMessageHistory = messageHistory;
                if(newMessageHistory && newMessageHistory.length>0){
                    for(let i = 0;i<newMessageHistory.length;i++){
                        let isCer = true;
                        let item = newMessageHistory[i];
                        if(item && item.messageId && !this.messageMap[item.messageId]){
                            this.messageMap[item.messageId] = item;
                        }
                        let obj = null;
                        try{
                            obj = this.parsingJson(item);
                        }catch(e){}
                        if(obj && obj.relationCode) {
                            if(this.messageMap[obj.relationCode]){
                                isCer = false;
                            }else {
                                if(obj.relationCode){
                                    this.messageMap[obj.relationCode] = item;
                                }
                            }
                        }else if(obj && obj.text && obj.text.relationCode){
                            if(this.messageMap[obj.text.relationCode]){
                                isCer = false;
                            }else {
                                this.messageMap[obj.text.relationCode] = item;
                            }
                        }
                        if(isCer){
                            this.messageHistory.push(item);
                        }
                    }
                }
            }
            if (inGroupCallBack) {
                this.inGroupCallBack = inGroupCallBack;
            }
            if (MerchantData) {
                this.merchantData = MerchantData;
            }
            if (checkListArr) {
                this.checkListArr = checkListArr;
                for (let i = 0; i < this.checkListArr.length; i++)  {
                    if (this.checkListArr[i].userId == api.d.user.id) {
                        this.oneselfCardData = this.checkListArr[i];
                        this.oneselfCardData['groupName'] = this.sessionInfo && this.sessionInfo.name ? this.sessionInfo.name : '';
                        if (this.oneselfCardData && this.oneselfCardData.nickname) {
                            this.oneselfCardData['name'] = this.oneselfCardData.nickname;
                        }
                    }
                    if (this.sessionInfo && this.sessionInfo.owner && this.sessionInfo.owner == this.checkListArr[i].userId) {
                        this.ownerCardData = this.checkListArr[i];
                    }

                }
            }
            if (imageArr) {
                this.imageArr = imageArr;
            }
            if (shareData) {
                this.shareData = shareData;
            }
            if (goBackKey) {
                this.goBackKey = goBackKey;
            }
            if (isSearch) {
                this.isSearch = isSearch;
            }
        }

        this.screenW = Dimensions.get('window').width;
        this.screenH = Dimensions.get('window').height;

        this.state = {
            status:'content',
            dataSources:this.messageHistory,
            viewHeight:0,
            sessionInfo:this.sessionInfo,
            voiceorText:true,
            showbottom:false,
            editorType:false,
            showExp:false,
            showShort:false,
            audioIndex:-1,
            list:[],
            allLoaded:false,
            bannedlist:[],//禁言列表
            groupMembersList:[],
            imageHistoryArr:[],
            groupInfoData:null,
            checkList:this.checkListArr,
            showBox:false,
            showShare:false,
            showMenu:false,
            groupName:this.sessionInfo && this.sessionInfo.name ? this.sessionInfo.name : '未命名',
            lookEachOther:0,
            peopleNumber: 0,// 头顶人数数量
            recordCallbackData:null,
            redEnvelopeRecordData:null,
            redScreenH:this.screenH,
            isAdmini:false,
            groupAdminsList:[]
        }
        this.longShareData = null;
        this.isShare = false;

        this.redEnvelopeData = null;
        this.groupMembersList = [];
        this.groupMembersDatas = null;
        if (this.sessionInfo && this.sessionInfo.groupId) {
            // 群成员数据
            let groupMemberKey = "groupMemberDataCache"+ this.state.sessionInfo.groupId + constant.DOMAIN + api.d.user.id;
            api.load(groupMemberKey,this.loadGroupMemberDataCache)
            // 红包状态记录数据
            let loadRedEnvelopeRecordKey = "RedEnvelopeStatusRecord"+ this.state.sessionInfo.groupId + constant.DOMAIN + api.d.user.id;
            api.load(loadRedEnvelopeRecordKey,this.loadRedEnvelopeStatusRecord)
        }
    }
    componentWillMount() {
        this.receiveMessage = calendarManagerEmitter.addListener('receiveMessage',this.receiveMessageContent);
        this.createaSessionList();
        // 获取群详情,必须
        if (this.state.sessionInfo && this.state.sessionInfo.groupId) {
            // 是否是管理员
            imUtil.groupAdmins(this.state.sessionInfo.groupId,(data)=>{
                if (data && data.length > 0) {
                    let isAdmini = false;
                    let adminsList = [];
                    for(let i = 0; i < data.length; i++){
                        if (data[i].userId && api.d.user && api.d.user.id && data[i].userId == api.d.user.id) {
                            isAdmini = true;
                        }
                        adminsList.push(data[i].userId);
                    }
                    this.setState({isAdmini:isAdmini,groupAdminsList:adminsList});
                }
            });
            // 获取群详情
            api.HuanXinImGroupInfo(this.state.sessionInfo.groupId, this.HuanXinImGroupInfoSuccess, this.HuanXinImGroupInfoError);
            // 获取禁言列表
            api.HuanXinImGroupMuteList(this.state.sessionInfo.groupId, this.HuanXinImGroupMuteListSuccess, this.HuanXinImGroupInfoError);
            // 撤回监听
            this.recallNotice = calendarManagerEmitter.addListener('recallNoticeListening',this.recallNoticeListening);
            // 红包状态监听
            this.RedPackageStatus = DeviceEventEmitter.addListener('RedPackageStatusPush', this.openRedPackageCallback);
            if (this.state.checkList.length > 0){
                let lastArr = imUtil.deteleObject(this.state.checkList);
                this.imGroupMembers( {checkList:lastArr});
            }
            // 获取所有历史记录图片
            imUtil.getAllMessageImageHistory(this.state.sessionInfo.groupId,1,(imageHistoryArr)=>{
                let arr = imageHistoryArr;
                this.setState({imageHistoryArr:arr});
            });
        }
    }
    componentDidMount() {
    }
    componentWillUnmount() {
        if (this.Sound) {
            this.Sound.stop();
            this.Sound.release();
        }
        operaFile.unRegheadMembersDownloadAllFile();
        this.receiveMessage && this.receiveMessage.remove();
        this.recallNotice && this.recallNotice.remove();
        this.RedPackageStatus && this.RedPackageStatus.remove();
        if(this.selectDoctorCallBack){
            this.selectDoctorCallBack();
            if (this.isSearch){
                DeviceEventEmitter.emit('MessageCallbackRefresh',null);
            }
        }else {
            DeviceEventEmitter.emit('MessageCallbackRefresh',null);
        }
        if (this.shareData && this.goBackKey){
            this.props.navigation.goBack(this.goBackKey);
        }
        api.d.sessionId = null;
        allLoadedFooter = false;
        /// 新获取缓存
        if (this.state.groupInfoData && this.state.groupInfoData.groupId && !this.state.groupInfoData.merchantCode && this.merchantData && this.merchantData.merchantCode) {
            api.im_clerk_list(0,100000,'',this.merchantData.merchantCode,(status, resultCode, message, data) => {
                if (this.state.sessionInfo && this.state.sessionInfo.groupId) {
                    api.save('groupId' + this.state.sessionInfo.groupId, data, (error) => {});
                }
            });
        }
    }
    parsingJson = (data) => {
        let messageData = null;
        try{
            if (data.text && data.text.type){
                messageData = data.text;
            } else {
                messageData = imUtil.parseTheMessage(data);
            }
        }catch(e){}
        return messageData;
    }
    // 获取群成员信息列表
    imGroupMembers = (callbackData) => {
        api.HuanXinImGroupMembers(this.sessionInfo.groupId,(status, resultCode, message, data) => {
            if (this.state.sessionInfo.type){
                if (this.state.sessionInfo.type == 1 || this.state.sessionInfo.type == 3){
                    // 企业群与合伙人群
                    if (callbackData && callbackData.checkList) {
                        if (callbackData.checkList.length != data.length) {
                            // 有merchantCode是新的群
                            if (this.state.groupInfoData && this.state.groupInfoData.groupId && this.state.groupInfoData.merchantCode) {
                                // 请求接口是为了兼容旧的群
                                imApi.getMultipleGroupsGroupUserPage({index:1,limit:10000,groupId:this.state.groupInfoData.groupId},(newData)=>{
                                    if (newData && newData.list && newData.list.length > 0) {
                                        let lastArr = imUtil.deteleObject(newData.list);
                                        this.groupMembersList = lastArr;
                                        this.lastGroupMembersArr(lastArr);
                                    }else{
                                        let list = imUtil.getGroupMemberInfoList(callbackData.checkList,data);
                                        this.groupMembersList = list;
                                        this.lastGroupMembersArr(list);
                                    }
                                },()=>{
                                    let list = imUtil.getGroupMemberInfoList(callbackData.checkList,data);
                                    this.groupMembersList = list;
                                    this.lastGroupMembersArr(list);
                                });
                            }else {
                                let list = imUtil.getGroupMemberInfoList(callbackData.checkList,data);
                                this.groupMembersList = list;
                                this.lastGroupMembersArr(list);
                            }
                        }else {
                            let list = imUtil.getGroupMemberInfoList(callbackData.checkList,data);
                            let eMembersList = imUtil.notInTheEnterprise(callbackData.checkList,data);
                            this.groupMembersList = list;
                            // 判断有没有不在旗下精英下的成员，有的话移除出群
                            // if (eMembersList.length > 0) {
                            //     let jsonArr = [];
                            //     eMembersList.map((item)=>{
                            //         // let parameter = {};
                            //         // parameter.id = item;
                            //         // parameter.type = 0;
                            //         jsonArr.push(item);
                            //     })
                            //     if (jsonArr.length > 0) {
                            //        // imUtil.delGroupsMembers(jsonArr,this.sessionInfo.groupId);
                            //     }
                            // }
                            this.lastGroupMembersArr(list);

                        }
                    }
                    if (callbackData && callbackData.jsonStr) {
                        let jsonTxt = {text:callbackData.jsonStr};
                        this.sendaMessage(jsonTxt);
                    }
                } else {
                    // 代理群
                    let userArr = [];
                    data.map((item)=>{
                        // if (item && api.d.user && api.d.user.id && item != api.d.user.id) {
                        //     userArr.push(item);
                        // }
                        userArr.push(item);
                    });
                    this.lastGroupMembersArr(userArr);
                }
            }
        });
        if (callbackData && callbackData.type && callbackData.type == 'modifyGroupName'){
            this.setState({groupName:callbackData.name},()=>{
                if(this.selectDoctorCallBack){
                    this.selectDoctorCallBack(callbackData);
                }
            });
        }
        if (callbackData && callbackData.peopleNumber){
            this.setState({peopleNumber:callbackData.peopleNumber});
        }
    }

    sessionListSuccess = (status, resultCode, message, data) => {
        if (data && data.length > 0) {
            let userArr = [];
            for(let i = 0; i<data.length;i++){
                let userData = data[i];
                if (userData != null && userData != undefined && userData.id == null) {
                    userArr.push(userData)
                }
            }
            if (userArr.length > 0) {
                let meUserArr = userArr.concat(this.groupMembersList)
                this.lastGroupMembersArr(meUserArr);
            }
        }else {
        }
    }

    sessionListError  = (status, resultCode, message, data) => {
        this.lastGroupMembersArr(this.groupMembersList);
    }

    lastGroupMembersArr = (list) => {
        // 有merchantCode是新的群
        if (this.state.groupInfoData && this.state.groupInfoData.groupId && this.state.groupInfoData.merchantCode) {
            this.setState({groupMembersList:list});
            this.processTheData(list);
        }else {
            // 请求接口是为了兼容旧的群
            imApi.getMultipleGroupsGroupUserPage({index:1,limit:10000,groupId:this.state.groupInfoData.groupId},(newData)=>{
                if (newData && newData.list && newData.list.length > 0) {
                    let clerkList = list.concat(newData.list);
                    let lastArr = imUtil.deteleObject(clerkList);
                    this.setState({groupMembersList:lastArr});
                    this.processTheData(lastArr);
                }else {
                    this.setState({groupMembersList:list});
                    this.processTheData(list);
                }
            },()=>{
                this.setState({groupMembersList:list});
                this.processTheData(list);
            });
        }

    }

    processTheData = (list) => {
        let lastArr = imUtil.deteleObject(list);
        this.groupMemberDataCache(list);
        this.saveDataSource(lastArr);
    }

    //保存数据
    saveDataSource = (list) => {
        if (api.d.user && api.d.user.id && list && list.length > 0 && this.state.sessionInfo  && this.state.sessionInfo.groupId) {
            let saveKey = "groupMembersDataList"+ this.state.sessionInfo.groupId + constant.DOMAIN+api.d.user.id;
            api.save(saveKey, list, (error) => {});
        }
    }

    // 读取群成员信息数据缓存
    loadGroupMemberDataCache = (error, data) => {
        if (data) {
            this.groupMembersDatas = data;
            if (api.d.user && api.d.user.id) {
                let selfCardData = data[api.d.user.id];
                if (selfCardData != undefined && selfCardData != null) {
                    this.oneselfCardData = selfCardData;
                    this.oneselfCardData['groupName'] = this.state.sessionInfo && this.state.sessionInfo.name ? this.state.sessionInfo.name : '';
                    if (this.oneselfCardData && this.oneselfCardData.nickname) {
                        this.oneselfCardData['name'] = this.oneselfCardData.nickname;
                    }
                }
            }
        }
        let saveKey = "groupMembersDataList"+ this.sessionInfo.groupId + constant.DOMAIN+api.d.user.id;
        api.load(saveKey,this.loadGroupMembersList)
    }

    // 加载红包状态记录数据
    loadRedEnvelopeStatusRecord = (error, data) => {
        if (data) {
            this.setState({redEnvelopeRecordData:data});
        }
    }

    // 读取群成员列表数据缓存
    loadGroupMembersList = (error, list) => {
        if ( list && list.length > 0){
            this.groupMemberDataCache(list);
            let lastArr = imUtil.deteleObject(list);
            this.setState({groupMembersList:lastArr});
        }
    }

    // 群成员数据缓存
    groupMemberDataCache = (list) => {
        if (this.state.sessionInfo && this.state.sessionInfo.groupId && list && list.length > 0) {
            let data = imUtil.groupMemberDatasCache(this.groupMembersDatas,this.state.sessionInfo.groupId,list);
            this.groupMembersDatas = data;
            if (api.d.user && api.d.user.id) {
                let selfCardData = data[api.d.user.id];
                if (selfCardData != undefined && selfCardData != null) {
                    this.oneselfCardData = selfCardData;
                    this.oneselfCardData['groupName'] = this.state.sessionInfo && this.state.sessionInfo.name ? this.state.sessionInfo.name : '';
                    if (this.oneselfCardData && this.oneselfCardData.nickname) {
                        this.oneselfCardData['name'] = this.oneselfCardData.nickname;
                    }
                }
            }
        }
    }

    // 发送学习卡片
    sendLearning = (data) => {
        if (data && data.item != null && data.item != undefined && this.state.sessionInfo && this.state.sessionInfo.groupId){
            let dataJSON = JSON.stringify(data.item);
            let parameter = {};
            parameter.type = data.type;
            parameter.text = dataJSON;
            parameter.groupId = this.state.sessionInfo.groupId;
            parameter.information = this.oneselfCardData;
            let jsonTxt = imUtil.messageBody(parameter);
            this.sendaMessage(jsonTxt);
        }
    }

    recallNoticeListening = (data) => {
        if (data && data != null && data != undefined){
            if (data.messageId){
                let delIndex = null;
                let list = [];
                for (let i = 0; i < this.state.dataSources.length; i++) {
                    let dataSources = this.state.dataSources[i];
                    let mesData = imUtil.parseTheMessage(this.state.dataSources[i]);
                    if (mesData) {
                        let messageId = dataSources && dataSources.messageId ? dataSources.messageId : '';
                        if(dataSources.ext){
                            messageId = dataSources && dataSources.messageId ? dataSources.messageId : mesData && mesData.messageId ? mesData.messageId : '';
                        }
                        if (mesData && mesData.messageLoad) {
                            delete mesData.messageLoad;
                        }
                        if (messageId == data.messageId) {
                            delIndex = i;
                        }else {
                            if (mesData){
                                let jsonTxt = {messageId:messageId,ext:mesData};
                                list.push(jsonTxt);
                            }
                        }
                    }

                }
                if (delIndex != null) {
                    this.state.dataSources.splice(delIndex, 1);
                }
                this.setState({dataSources:list});
                imUtil.getAllMessageImageHistory(this.state.sessionInfo.groupId,1,(imageHistoryArr)=>{
                    let arr = imageHistoryArr;
                    this.setState({imageHistoryArr:arr});
                });
            }
        }
    }

    receiveMessageContent = (data) => {
        /* 标记信息为已读 */
        imUtil.markAllMessagesAsRead(this.state.sessionInfo.groupId,1);
        if (data && data != null && data != undefined){
            //判断是否已经存在,存在就不处理了
            if(data.messageId && this.messageMap[data.messageId]){
                return;
            }
            this.messageMap[data.messageId] = data;
            let obj = {};
            if(data.type){
                if (data.type == 'redEnvelope' && data.text) {
                    try{
                        obj = JSON.parse(data.text);
                    }catch(e){}
                } else {
                    obj = data;
                }
            }else{
                try{
                    obj = JSON.parse(data);
                }catch(e){}
            }

            if( obj && obj.relationCode && this.messageMap[obj.relationCode]){
                return;
            }
            //存一个红包返回检验
            if(obj && obj.relationCode){
                this.messageMap[obj.relationCode] = obj;
            }
            // let redEnvelopeData = null;
            // console.warn(obj)
            // if (obj && obj.type && obj.type == 'redEnvelope' && obj.text) {
            //     try{
            //         redEnvelopeData = JSON.parse(obj.text);
            //         console.warn(redEnvelopeData)
            //     }catch(e){}
            // }

            // 判读是否是批量推送群信息
            let arebool = false;
            if (obj.groupIds && obj.groupIds.length > 0){
                for (let i = 0; i < obj.groupIds.length; i++)  {
                    let groupId = obj.groupIds[i];
                    if (this.state.sessionInfo.groupId == groupId) {
                        arebool = true;
                    }
                }
            }

            if (obj.groupId && this.state.sessionInfo && this.state.sessionInfo.groupId && this.state.sessionInfo.groupId == obj.groupId || arebool){
                let jsonTxt = '';
                if(data.type){
                    jsonTxt = {ext:data};
                }else {
                    jsonTxt = {text:data};
                }
                if (obj && obj.type && obj.type == 'redEnvelope' && obj.relationCode && this.redEnvelopeData && this.redEnvelopeData.relationCode && obj.relationCode == this.redEnvelopeData.relationCode){
                    //console.warn(obj)
                }else {
                    this.state.dataSources.push(jsonTxt);
                }
                this.setState({status:'content'});
                /* 有用户加入群聊，刷新数据 */
                if (obj && obj.type && obj.type == 'joinGroup'){
                    if (this.merchantData && this.merchantData.merchantCode) {
                        api.im_clerk_list(0,100000,'',this.merchantData.merchantCode,(status, resultCode, message, data) => {
                            this.setState({checkList:data},()=>{
                                if (this.state.sessionInfo && this.state.sessionInfo.groupId) {
                                    api.save('groupId' + this.state.sessionInfo.groupId, data, (error) => {});
                                }
                            });
                        });
                    }
                }
                /* 获取所有历史记录图片 */
                imUtil.getAllMessageImageHistory(this.state.sessionInfo.groupId,1,(imageHistoryArr)=>{
                    let arr = imageHistoryArr;
                    this.setState({imageHistoryArr:arr});
                });
            }
        }
    }

    HuanXinImGroupInfoSuccess  = (status, resultCode, message, data) => {
        if (data) {
            if (this.state.sessionInfo && this.state.sessionInfo.headimg && data.headimg && this.state.sessionInfo.headimg != data.headimg) {
                DeviceEventEmitter.emit('groupNameChange',{headimg:data.headimg,groupId:data.groupId});
            }
            if (data.affiliations && data.affiliations.length > 0 && api.d.user && api.d.user.id){
                let affiliations = data.affiliations;
                let index = affiliations.indexOf(api.d.user.id);
                // 首先判断用户在不在该企业群内
                if (index != -1){
                    //在则去获取群主的商家信息，主要取到商家code
                    this.setState({groupInfoData:data,sessionInfo:data},()=>{
                        api.HuanXinImUserInfo(data.owner, this.HuanXinImUserInfoSuccess, this.HuanXinImUserInfoError);
                    });
                }else {
                    // 不在则强制退出，并删除会话列表记录
                    if (this.inGroupCallBack){
                        Toast.show('你已不是该群成员', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                        this.exitView();
                        this.inGroupCallBack(data);
                    }
                }
            }
        }
    }

    HuanXinImGroupInfoError  = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    }

    apiGetMerchantInfo = (merchantCode) => {
        api.merchantInfo(merchantCode, (status, resultCode, message, data) => {
            if(data){
                // lookEachOther=1 允许，lookEachOther=0 不允许
                this.setState({lookEachOther:data.lookEachOther});
            }
        },()=>{});
    }

    HuanXinImUserInfoSuccess  =  (status, resultCode, message, data) => {
        if (data && data.merchantCode){
            let redisKey = 'cache:version:clerk:merber:' + data.merchantCode;
            this.merchantData = {merchantCode:data.merchantCode}
            /**
             * 2021.6.22 wyc 获取头部人数
             */
            this.apiGetParentUserNumber()
            // 是否允许相互查看名片信息
            this.apiGetMerchantInfo(data.merchantCode);

            if (this.state.sessionInfo && this.state.sessionInfo.type && this.state.sessionInfo.groupId) {
                if (this.state.sessionInfo.type == 1){
                    // 判断有没有缓存
                    if (this.state.checkList.length == 0){
                        this.clerk_list(data.merchantCode);
                    }else {
                        imApi.redis_version(redisKey,this.redis_versionSuccess,this.redis_versionError);
                    }
                }else if (this.state.sessionInfo.type == 2){
                    //群成员
                    api.HuanXinImGroupMembers(this.state.sessionInfo.groupId, (status, resultCode, message, data) => {
                        if (data && data.length > 0) {
                            let arr = [];
                            for(let i = 0;i<data.length;i++){
                                arr.push(data[i]);
                            }
                            this.setState({groupMembersList:arr});
                        }
                    });
                }else if (this.state.sessionInfo.type == 3){
                    api.HuanXinImGroupMembersList(this.state.sessionInfo.groupId, this.HuanXinImGroupMembersListSuccess, this.HuanXinImUserInfoError);
                }
                // 下载群聊头像图片
                downGroupImage.downloadgruopImage(this.state.sessionInfo.type,this.state.sessionInfo.groupId,data.merchantCode);
            }
        } else {
            if (this.state.sessionInfo.type == 3){
                api.HuanXinImGroupMembersList(this.state.sessionInfo.groupId, this.HuanXinImGroupMembersListSuccess, this.HuanXinImUserInfoError);
            }
        }
    }

    redis_versionSuccess = (status, resultCode, message, data) => {
        /// 判断如果cacheID有变化就重新请求名片数据
        api.load('clerkList' + 'groupId' + this.state.sessionInfo.groupId + 'merchantCode' + this.merchantData.merchantCode,(error, cacheID) =>{
            if (cacheID){
                if (data && data > cacheID) {
                    if (this.merchantData && this.merchantData.merchantCode) {
                        this.clerk_list(this.merchantData.merchantCode);
                    }
                }
            } else {
                api.save('clerkList' + 'groupId' + this.state.sessionInfo.groupId + 'merchantCode' + this.merchantData.merchantCode, data, (error) => {});
                if (this.merchantData && this.merchantData.merchantCode) {
                    this.clerk_list(this.merchantData.merchantCode);
                }
            }
        });
    }

    redis_versionError = (status, resultCode, message, data) => {
        if (this.merchantData && this.merchantData.merchantCode) {
            this.clerk_list(this.merchantData.merchantCode);
        }
    }

    clerk_list = (merchantCode) => {
        if (this.state.groupInfoData && this.state.groupInfoData.groupId && this.state.groupInfoData.merchantCode) {
            imApi.getMultipleGroupsGroupUserPage({index:1,limit:10000,groupId:this.state.groupInfoData.groupId},(data)=>{
                if (data && data.list && data.list.length > 0) {
                    this.clerkListSuccess(null,null,null,data.list);
                } else {
                    api.im_clerk_list(0,100000,'',merchantCode,this.clerkListSuccess,this.HuanXinImUserInfoError);
                }
            },this.HuanXinImUserInfoError);
        } else {
            api.im_clerk_list(0,100000,'',merchantCode,this.clerkListSuccess,this.HuanXinImUserInfoError);
        }
    }

    clerkListSuccess = (status, resultCode, message, data) => {
        if(data){
            this.imGroupMembers({checkList:data});
            let  arr = data;
            this.setState({checkList:arr},()=>{
                for (let i = 0; i < arr.length; i++)  {
                    if (arr[i].userId == api.d.user.id) {
                        this.oneselfCardData = arr[i];
                        this.oneselfCardData['groupName'] = this.state.sessionInfo && this.state.sessionInfo.name ? this.state.sessionInfo.name : '';
                        if (this.oneselfCardData && this.oneselfCardData.nickname) {
                            this.oneselfCardData['name'] = this.oneselfCardData.nickname;
                        }
                    }
                    if (this.sessionInfo && this.sessionInfo.owner && this.sessionInfo.owner == arr[i].userId) {
                        this.ownerCardData = arr[i];
                    }
                }
            });
            if (this.state.sessionInfo && this.state.sessionInfo.groupId) {
                api.save('groupId' + this.state.sessionInfo.groupId, arr, (error) => {});
            }
        }else{
            this.setState({status:"content",isRefreshing:false});
        }
    };

    HuanXinImGroupMembersListSuccess  = (status, resultCode, message, data) => {
        if(data){
            let arr = data;
            this.imGroupMembers({checkList:arr});
            this.setState({checkList:arr},() => {
                if (this.state.sessionInfo && this.state.sessionInfo.groupId) {
                    api.save('groupId' + this.state.sessionInfo.groupId, data, (error) => {});
                }
            });
        }
    }

    HuanXinImGroupMuteListSuccess  = (status, resultCode, message, data) => {
        if (data){
            let arr = data;
            if (arr.length > 0){
                this.setState({bannedlist:arr});
            }
        }
    }

    HuanXinImUserInfoError  = (status, resultCode, message, data) => {
        console.warn(message, data);
    }

    createaSessionList = () => {
        if (this.state.sessionInfo && this.state.sessionInfo.groupId){
            imUtil.createaMessageSession(this.state.sessionInfo.groupId,1,this.messageHistory,(list)=>{
                if(this.selectDoctorCallBack){
                    this.selectDoctorCallBack();
                    if (this.isSearch){
                        DeviceEventEmitter.emit('MessageCallbackRefresh',null);
                    }
                }else {
                    DeviceEventEmitter.emit('MessageCallbackRefresh',null);
                }
                api.d.sessionId = this.state.sessionInfo.groupId;
                // 消息处理
                this.loadMessageHistoryList(list);
                // 等于0说明列表缓存没拿到，历史记录里也没拿到，看看本地缓存有没有
                if (this.state.dataSources.length == 0 && api.d.user && api.d.user.id) {
                    api.load('saveMessageHistory' + this.state.sessionInfo.groupId + api.d.user.id,(error, arr) =>{
                        if (arr != null && arr.length > 0){
                            this.loadMessageHistoryList(arr);
                        }
                    });
                }
                if (this.shareData && this.shareData.type && this.shareData.data){
                    this.sendShareData();
                }
            });
        }
    }

    loadMessageHistoryList = (list) => {
        if (list && list.length > 0){
            let historyArr = [];
            for (let i = 0; i < list.length; i++)  {
                let item = list[i];
                let isCer = true;
                if(item && item.messageId && !this.messageMap[item.messageId]){
                    this.messageMap[item.messageId] = item;
                }
                let obj = null;
                try{
                    obj = this.parsingJson(item);
                }catch(e){}
                if(obj && obj.relationCode) {
                    if(this.messageMap[obj.relationCode]){
                        isCer = false;
                    }else {
                        if(obj.relationCode){
                            this.messageMap[obj.relationCode] = item;
                        }
                    }
                }else if(obj && obj.text && obj.text.relationCode){
                    if(this.messageMap[obj.text.relationCode]){
                        isCer = false;
                    }else {
                        this.messageMap[obj.text.relationCode] = item;
                    }
                }
                if(isCer){
                    if(Platform.OS === "ios"){
                        historyArr.push(item);
                    }else {
                        historyArr.unshift(item);
                    }
                }
            }
            this.setState({dataSources:historyArr,status:'content'});
        }
    }

    sendShareData = () => {
        if (this.shareData && this.shareData.type && this.shareData.data){
            let shareType = imUtil.judgeShareType(this.shareData.type);
            let messageData = imUtil.shareMessageBody(this.shareData);
            this.isShare = true;
            this.sendLearning({item:messageData,type:shareType});
        }
    }

    addbutton = () => {
        this.setState({showbottom:true,voiceorText:true,showExp:false});
        dismissKeyboard();
    }

    messageRecall = (index) => {
        let list = [];
        this.state.dataSources.splice(index, 1);
        this.state.dataSources.map((item,index)=>{
            if (item) {
                let itemData = imUtil.parseTheMessage(item);
                if (itemData){
                    if (itemData.messageLoad) {
                        delete itemData.messageLoad;
                    }
                    let messageId = item && item.messageId ? item.messageId : '';
                    let jsonTxt = {messageId:messageId,ext:itemData};
                    list.push(jsonTxt);
                }
            }
        });
        this.setState({dataSources:list});
        imUtil.getAllMessageImageHistory(this.state.sessionInfo.groupId,1,(imageHistoryArr)=>{
            let arr = imageHistoryArr;
            this.setState({imageHistoryArr:arr});
        });
    }

    listeningscallback = (callbackData) => {
        let list = [];
        this.state.dataSources.map((item,index)=>{
            if (item && callbackData && callbackData.messageId) {
                let backData = imUtil.parseTheMessage(callbackData);
                let itemData = imUtil.parseTheMessage(item);
                if (itemData){
                    // if (itemData.messageLoad) {
                    //     delete itemData.messageLoad;
                    // }
                    if (item && callbackData && backData){
                        // 这一步是为了确保是同一条消息
                        if (backData.timestamp && itemData.timestamp && itemData.timestamp == backData.timestamp){
                            // item.messageId = callbackData.messageId;
                            // item.timestamp = backData.timestamp;
                            // // 这一步是为了把图片或者视频类型重新组合
                            // if (itemData.text && backData.text) {
                            //     itemData.text = backData.text;
                            // }
                            // if(item.text){
                            //     item.text = JSON.stringify(itemData);
                            // }
                            item = callbackData;
                        }
                    }
                    // let messageId = item && item.messageId ? item.messageId : '';
                    // let jsonTxt = {messageId:messageId,ext:itemData};
                    list.push(item);
                }
            }
        });
        this.setState({dataSources:list});
    }

    AudioPlayback = (data) => {
        if (this.Sound) {
            this.Sound.stop();
            this.Sound.release();
        }
        this.setState({audioIndex:data.index});
        if (data && data.item.text){
            let audioPlay = data.item.text;
            if (Platform.OS == 'android' && data.item.audioLoading){
                let audioData = data.item.text;
                let index = audioData.lastIndexOf("://");
                audioPlay = audioData.slice(index+3,audioData.length);
            }
            this.Sound = new Sound(audioPlay,null, (err) => {
                if(err) {
                    return console.log(err)
                }
                this.Sound.play(success => {
                    this.Sound.release();
                    this.Sound.stop();
                    if(success) {
                        this.setState({audioIndex:-1});
                    }else {
                        this.setState({audioIndex:-1});
                    }
                })
            })
        }
    }

    redEnvelopeBack = (data) => {
        if (this.redPackageModal && this.oneselfCardData && this.oneselfCardData.headimg && this.oneselfCardData.name) {
            let newData = data;
            newData['toUserheadImg'] = this.oneselfCardData && this.oneselfCardData.headimg;
            newData['toUserName'] = this.oneselfCardData && this.oneselfCardData.name;
            this.redPackageModal.openRedView(newData)
        }
    }

    openRedPackageCallback = (data) => {
        this.setState({redEnvelopeRecordData:data});
    }

    getChannelListView = (videoListData) => {
        if (videoListData.length > 0){
            let sessionId = this.state.sessionInfo && this.state.sessionInfo.groupId ? this.state.sessionInfo.groupId : '';
            let fileArr = [];
            let viewHeight = 0;
            for (let i = 0; i < videoListData.length; i++)  {
                let dataSource = videoListData[i];
                if (dataSource && dataSource != undefined && dataSource != null){
                    let time = imUtil.whetherToDisplayTime(videoListData,dataSource,i);
                    if (time){
                        viewHeight = viewHeight + Display.w1(40);
                        fileArr.push(<View key={'g' + i} style={[styles.centerView,{width:'100%',height:Display.w1(40)}]}><TextView style={[{fontSize:14,color:'#a6a6a6'}]}>{time}</TextView></View>)
                    }
                    let itemKey = dataSource && dataSource.timestamp ? dataSource.timestamp : i;
                    fileArr.push(
                        <IMChatContentItem
                            key={'message' + itemKey}
                            indexItem={i}
                            state={'others'}
                            data={dataSource}
                            sessionInfo={this.state.sessionInfo}
                            openLearnWeb={this.openLearnWeb}
                            chatType={1}
                            AudioPlayback={this.AudioPlayback}
                            messageRecall={this.messageRecall}
                            listeningscallback={this.listeningscallback}
                            audioIndex={this.state.audioIndex}
                            imageArr={this.imageArr}
                            checkList={this.state.checkList}
                            lookEachOther={this.state.lookEachOther}
                            sessionId={sessionId + ''}
                            groupMembersDatas={this.groupMembersDatas}
                            redEnvelopeRecordData={this.state.redEnvelopeRecordData}
                            longShare={(data)=>{
                                this.longShareData = data;
                                this.setState({showShare:true})
                            }}
                            shareSuccess={this.shareSuccess}
                            merchantCode={this.merchantData.merchantCode}
                            imageHistoryArr={this.state.imageHistoryArr}
                            groupAdminsList={this.state.groupAdminsList}
                            redEnvelopeBack={this.redEnvelopeBack}
                            callBackItemHeight={(height)=>{
                                viewHeight = viewHeight + height;
                                if (i == videoListData.length - 1){
                                    this.setState({viewHeight:viewHeight});
                                }
                            }}
                            callbackRedEnvelope={(callbackData)=>{
                                if (callbackData && callbackData.type && callbackData.type == 'redEnvelope') {
                                    this.setState({showLoading:callbackData.loading});
                                }
                            }}
                        />);
                }
            }
            return <View style={{width: '100%', minHeight: this.state.viewHeight > screenH ? this.state.viewHeight : "100%",backgroundColor:'#f4f4f4', transform: [{ scaleY: -1 }]}}>{fileArr}</View>;
        }
    }

    // 下拉加载
    startLoading = () => {
        const { dataSources, sessionInfo } = this.state;
        let messageId = '';
        if (dataSources && dataSources.length > 0){
            messageId = dataSources[0].messageId ? dataSources[0].messageId : '';
        }
        let sessionId = sessionInfo && sessionInfo.groupId ? sessionInfo.groupId : null;
        if (sessionInfo && sessionId){
            imUtil.getsTheMessageHistory(sessionId,messageId,50,1,(data)=>{
                if (data && data.type){
                    if (data.type == 'data' && data.list && data.list.length > 0){
                        let messageArr = dataSources;
                        let arr = data.list;
                        let historyArr = [];
                        for (let i = 0; i < arr.length; i++)  {
                            let data = arr[i];
                            if(Platform.OS === "ios"){
                                historyArr.push(data);
                            }else {
                                historyArr.unshift(data);
                            }
                        }
                        historyArr = historyArr.concat(messageArr);
                        this.setState({dataSources:historyArr});
                    } else if (data.type == 'empty'){
                        allLoadedFooter = true;
                        this.setState({allLoaded:true},()=>{
                            // Toast.show('没有更多了', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                        });
                    }
                }
                this.setState({status:'content'},()=>{
                    this._scrollView.endLoading();
                });
            });
        }else {
            this.setState({status:'content'},()=>{
                this._scrollView.endLoading();
            });
        }
    }

    messageFooter = ()=> {
        return(
            <MessageMyFooter allLoaded={this.state.allLoaded}/>
        );
    }

    scrollView = ()=> {
        return(
            <SpringScrollView
                inverted
                ref={ref => (this._scrollView = ref)}
                loadingFooter={MessageMyFooter}
                onLoading={()=>this.startLoading()}
                allLoaded={this.state.allLoaded}
                onTouchEnd={()=>{
                    this.setState({showbottom:false,showExp:false});
                }}
                tapToHideKeyboard={true}
                contentStyle={{minHeight : "100%"}}
                onScroll={({nativeEvent:{contentOffset:{x, y}}})=>{}}
            >
                {
                    this.getChannelListView(this.state.dataSources, 'all')
                }
            </SpringScrollView>
        );
    }

    sendaMessage = (jsonTxt,redEnvelopeData) => {
        if (redEnvelopeData && redEnvelopeData != undefined) {
            //防止红包数据重复
            if(redEnvelopeData.relationCode && this.messageMap[redEnvelopeData.relationCode]){
                return;
            }

            this.redEnvelopeData = redEnvelopeData;
        }
        let messageArr = this.state.dataSources;
        let historyArr = [];
        if (messageArr.length == 0){
            messageArr.push(jsonTxt);
        } else {
            historyArr.push(jsonTxt);
            messageArr = messageArr.concat(historyArr);
        }

        if (this.shareData && this.isShare){
            this.setState({dataSources:messageArr,showBox:true},()=>{
                this.isShare = false;
            });
        } else {
            this.setState({dataSources:messageArr},()=>{
                this.isShare = false;
            });
        }
        if (this._scrollView) {
            this._scrollView.scrollTo({x: 0, y: 0, animated: true});
        }
    }

    shareSuccess= (jsonTxt)=>{
        // 分享过来要说的话
        this.sendaMessage(jsonTxt);
    }

    _faceClick = (face)=>{
        this._sendaMessage.faceClick(face);
    }

    sendBottomView = ()=>{
        return(
            <IMSendBottomView
                ref={ref => (this._sendaMessage = ref)}
                sendaMessage={this.sendaMessage}
                voiceorText={this.state.voiceorText}
                addbutton={this.addbutton}
                information={this.oneselfCardData}
                groupId={this.state.sessionInfo&&this.state.sessionInfo.groupId?this.state.sessionInfo.groupId:''}
                switchVoice={()=>{this.setState({voiceorText:!this.state.voiceorText,showbottom:false,editorType:false,showExp:false})}}
                showExpression={()=>{
                    this.setState({showExp:true,showbottom:false,voiceorText:true});
                    dismissKeyboard();
                }}
                onBlur={()=>{this.setState({editorType:false})}}
                onFocus={()=>{this.setState({showbottom:false,editorType:true,showExp:false})}}
            />
        );
    }

    bottomView = ()=>{
        const { groupMembersList } = this.state;
        let merchantCode = this.merchantData && this.merchantData.merchantCode ? this.merchantData.merchantCode : '';
        return(
            <View>
                {/*发送button*/}
                {
                    this.state.groupInfoData != null ?
                        <View>
                            {
                                (this.state.bannedlist.length != 0 && this.state.groupInfoData.owner != api.d.user.id) && !this.state.isAdmini ?
                                    <View style={[styles.centerView,{width:screenW,height:50,backgroundColor:'#f4f4f4'}]}>
                                        <View style={[styles.centerView,{width:screenW - 30,height:30,borderWidth: 1,borderRadius: 15,borderColor: '#dedede'}]}>
                                            <TextView style={{fontSize:12, color:'#b8b8b8'}}>全员禁言中</TextView>
                                        </View>
                                    </View> : this.sendBottomView()
                            }
                        </View> : this.sendBottomView()
                }
                {/*更多功能*/}
                {this.state.showbottom ?
                    <IMMoreBottomView
                        sessionInfo={this.state.sessionInfo}
                        sendGoodsBack={this.sendaMessage}
                        sessionType={1}
                        merchantCode={merchantCode}
                        groupNumber={groupMembersList.length}
                        groupId={this.state.sessionInfo&&this.state.sessionInfo.groupId?this.state.sessionInfo.groupId:''}
                        information={this.oneselfCardData}
                        listeningscallback={this.listeningscallback}
                        ownerCardData={this.ownerCardData}
                    /> : null
                }
                {/*表情*/}
                {
                    this.state.showExp ?
                        <View style={[{backgroundColor:'#ffffff',height:Display.w1(150),width:'100%'}]}>
                            <IMFace callback = {this._faceClick}/>
                        </View> : null
                }
            </View>
        );
    }

    rightView = () => {
        const { peopleNumber, sessionInfo, groupMembersList } = this.state;
        let peNumber = sessionInfo.type == 1 ? peopleNumber : groupMembersList.length;
        let groupType = parseInt(this.state.sessionInfo.type);
        return(
            <IMGroupRightView
                groupId={this.state.sessionInfo&&this.state.sessionInfo.groupId?this.state.sessionInfo.groupId:''}
                groupType={groupType}
                oneselfCardData={this.oneselfCardData}
                MerchantData={this.MerchantData}
                checkList={this.state.checkList}
                imageArr={this.imageArr}
                groupMembersList={this.state.groupMembersList}
                navigationKey={this.props.navigation.state.key}
                refreshMemberList={this.imGroupMembers}
                sessionInfo={this.state.sessionInfo}
                lookEachOther={this.state.lookEachOther}
                peopleNumber={peNumber}
                onPressMenu={()=>{ this.setState({showMenu: true}); }}
            />
        );
    }

    titleView = () => {
        const { peopleNumber, sessionInfo, groupMembersList } = this.state;
        // let peNumber = sessionInfo.type == 1 ? peopleNumber : groupMembersList.length;
        let peNumber = groupMembersList.length;
        return(
            <View style={[styles.line,styles.centerView]}>
                <TextView numberOfLines={1} style={[{maxWidth:Display.w1(220), fontSize:18, color: '#37424d', fontWeight:'400'}]}>{util.filter365Name(this.state.groupName)}</TextView>
                {
                    peNumber  ?
                        <TextView numberOfLines={1} style={[{maxWidth:Display.w1(60), fontSize:16, color: '#37424d', fontWeight:'400'}]}>{'('+peNumber+')'}</TextView> : null
                }
            </View>
        );
    }

    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.setState({redScreenH:height});
        this.screenH = height;
        // console.warn('height======='+height)
    }

    render() {
        return (
            <MenuProvider style={[styles.container,styles.centerView]}>
                <View style={[styles.container]} onLayout={this._onLayout}>
                    <TitleBar leftView={this.getBackView()} titleView={this.titleView()} rightView={this.rightView()}/>
                    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : ''} style={[styles.container,{backgroundColor:'#EEEEEE'}]}>
                        {/*列表*/}
                        <View style={[styles.container,{backgroundColor: '#f4f4f4'}]}>
                            {this.scrollView()}
                        </View>
                        {this.bottomView()}
                    </KeyboardAvoidingView>
                </View>
                {/*分享卡片至群聊成功后，提示留下还是退出*/}
                {
                    this.state.showBox ?
                        <IMshareSuccessBox
                            visible={this.state.showBox}
                            leaveChat={()=>{this.setState({showBox:false})}}
                            returnSharePage={()=>{
                                if (this.shareData && this.goBackKey){
                                    this.props.navigation.goBack(this.goBackKey);
                                }
                            }}
                        /> : null
                }
                {/*二次分享，暂时关闭*/}
                {
                    this.state.showShare?<IMShareModule data={this.longShareData} shareShow={this.state.showShare} cancleShare={()=>{this.setState({showShare:false})}}/>:null
                }
                {
                    this.state.showMenu ?
                        <GroupMenuView visible={this.state.showMenu} cancelShow={()=>{ this.setState({showMenu: false}); }}/> : null
                }
                {
                    this.state.showLoading ?
                        <View style={{
                            width:Display.w1(150),
                            height:Display.w1(150),
                            position: 'absolute',
                        }}>
                            <Loading key="content_loading"
                                     borderRadius={5}
                                     width={Display.w1(150)}
                                     height={Display.w1(150)}
                                     indicatorColor={'#fff'}
                                     containerBgColor={'#fff'}
                                     backColor={'#525758aa'}
                                     loadingHint={'加载中'}
                            />
                        </View> : null
                }
                <RedPackageModal ref={(ref) => {this.redPackageModal = ref;}} openRedPackageCallback={this.openRedPackageCallback} redPackageScreenH={this.state.redScreenH}/>
            </MenuProvider>
        );
    }

    apiGetParentUserNumber = () => {
        let params = {
            merchantCode: this.merchantData.merchantCode,
            userId: api.d.user.id
        }
        countByParentUserIdAndCode(params, (status, resultCode, message, data) => {
            this.setState({
                peopleNumber: data
            })
        })
    }
}

class MessageMyFooter extends LoadingFooter {
    render() {
        return(
            <View style={[styles.centerView,{width:screenW,height:30}]}>
                {
                    allLoadedFooter ?
                        <TextView numberOfLines={1} style={[{fontSize:14, color: '#9f9f9f', fontWeight:'400'}]}>{'没有更多了'}</TextView>
                        :
                        <ActivityIndicator color={"#525758aa"}/>
                }
            </View>
        );
    }
}
