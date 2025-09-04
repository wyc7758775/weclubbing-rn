'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';
import {
    View,
    Image,
    ImageBackground,
    TouchableOpacity,
    NativeModules,
    Dimensions,
    Platform,
    AlertIOS,
    DeviceEventEmitter,
    RefreshControl, StatusBar
} from 'react-native';
import Toast from "react-native-root-toast";
import RNMediaPicker from "react-native-media-picker";

import styles from "./core/styles";
import NavView from './core/NavView';
import press from "./core/press";
import api from "./core/api"
import ScrollView from "./component/scrollview";
import Display from "./core/Display";
import UserView from "./core/UserView";
import util from './core/util';
import TextView from "./component/TextView";
import PopupWindow from "./component/PopupWindow";
import ArrowRight from "./component/ArrowRight";
import TextInput from "./component/textinput";
import Refresh from "./Refresh";
import PopupTips from "./component/PopupTips";
import ModelAlert from "./component/ModelAlert";
import checkinApi from "./merchantCheckin/services/checkinApi";
import MerchantPastDuePopupTips from "./merchantCheckin/MerchantPastDuePopupTips";
import MessagePushServiceReceive from "./noticemessege/MessagePushServiceReceive";
//import AnalyticsUtil from "./AnalyticsUtil";
import IndustryConstant from "./industry/IndustryConstant";
import MerchantAuditTips from "./MerchantAuditTips";
import CheckinConstant from "./merchantCheckin/CheckinConstant";
import MerchantTypePermission from "./core/util/MerchantTypePermission";

import imUtil from "./message/util/imUtil";
import liveUtil from "./liveplay/liveUtil";

const MessageModules = NativeModules.CalendarManager;
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

import RedBadge from './component/RedBadge'
import CLargeList from "./component/LargeList";
import AuthcPromoterIdentity from "./Identity/AuthcPromoterIdentity";
import PaymentStepInfo from "./merchantCheckin/PaymentStepInfo";
import MerchantTypeConstant from "./core/util/MerchantTypeConstant"

import service from './pages/goodsManage/assets/api'
import StatusBarAndroid from "./component/StatusBarAndroid";
import constant from "./core/constant";

const RedBadgePosition = {
    top: Display.w1(0), right: Display.w1(16)
}

/**
 * 企业管理
 */

class MineMerchantManage extends NavView {

    constructor(props) {
        super(props);
        //货源代理申请未读数量
        var agentProductCount = 0;
        if (api.d["msgCenter_productMgrAllCount"]) {
            agentProductCount = api.d["msgCenter_productMgrAllCount"];
        }

        //销售管理未读数量
        var sellMgrCount = 0;
        if (api.d["msgCenter_eventMgrAllCount"]) {
            sellMgrCount = api.d["msgCenter_eventMgrAllCount"];
        }

        //订单管理未读数量
        var orderCount = 0;
        if (api.d["msgCenter_orderBusinessAllCount"]) {
            orderCount = api.d["msgCenter_orderBusinessAllCount"];
        }

        //业务团队未读
        var bTeamManageUnRead = false;
        // if (api.d["msgCenter_unread_bTeamManageUnRead"]) {
        //     bTeamManageUnRead = api.d["msgCenter_unread_bTeamManageUnRead"];
        // }

        this.endTime = new Date();
        this.startTime = new Date(this.endTime.getTime() - 24 * 60 * 60 * 1000);
        this.touchEnble = false;
        //是否是公共事务
        var showOffical = false;
        if (api.d.isPublicTagCode) {
            showOffical = true;
        } else {
            showOffical = false;
        }
        this.selfPrimision = true
        this.state = {
            list: [],
            favoritesCount: '--',
            startTime: this.startTime,
            endTime: this.endTime,
            showOffical: showOffical,
            data: null,
            location: { id: -2, name: '', addr: '', lng: 0, lat: 0, city: '' },
            tags: [],
            bgImg: '',
            orderCount: orderCount,
            agentProductCount: agentProductCount,
            sellMgrUnReadCount: sellMgrCount,
            isOffice: false,
            isRefreshing: false,
            bShowDelMerchantInput: false, //企业注销验证码输入框
            // bShowCertificateTips:false, //上传证书提示框
            bShowMerchantSoldoutTips: false, //企业被下架提示框
            verificationCode: '',
            agentCount: 0,
            clerkCount: 0,
            taskCount: 0,
            bTeamManageUnRead: bTeamManageUnRead,
            infoAuditStatus: 1,                  //资料审核状态 0：待审核， 1：已通过， 2：被拒绝， -1：未填写完全
            bProductNotice: false,
            servicesList: [],                   //可购买的增值服务列表
            payStepInfo: api.d.user && api.d.user.stepInfo ? api.d.user.stepInfo : null,                   //分步支付数据，用于检查是否存在未完成的分布支付
        }

        this.screenW = Dimensions.get('window').width;
        this.screenH = Dimensions.get('window').height;
    }

    componentDidMount() {
        this.info();
        this.listener = DeviceEventEmitter.addListener('MerchantManageEdit', this.getMerchantInfoApi);
        this.listenerMerchantCheckIn = DeviceEventEmitter.addListener("merchantCheckIn", this.info);//企业入驻成功通知
        this.listenerMerchantDisagree = DeviceEventEmitter.addListener("merchantDisagree", this.getMerchantInfoApi);//企业入驻被拒通知
        this.listenerLocationSelect = DeviceEventEmitter.addListener('locationSelect', this.locationSelectEvent);
        this.pastDuePayListener = DeviceEventEmitter.addListener('pastDuePay', this.getMerchantInfoApi);
        this.merchantUpgradeListener = DeviceEventEmitter.addListener('merchantUpgrade', this.merchantUpgradeEvent);
        this.payStepCompleteListener = DeviceEventEmitter.addListener('PaymentStepComplete', this.getMerchantInfoApi);      //分步支付完成
        this.listenerRedDot = DeviceEventEmitter.addListener("msgCenter_orderBusinessAllCount", this.listenerEvent);
        //订单刷新
        this.taskMerchantManage = DeviceEventEmitter.addListener("taskMerchantManage", this.loadTodoCount);
        this.listenerAgentProductCount = DeviceEventEmitter.addListener("msgCenter_productMgrAllCount", (e) => {
            this.setState({ agentProductCount: e });
        });
        this.listenerSellMgrCount = DeviceEventEmitter.addListener("msgCenter_eventMgrAllCount", (e) => {
            this.setState({ sellMgrUnReadCount: e });
        });
        // this.listenerTeamManageRead = DeviceEventEmitter.addListener("msgCenter_unread_bTeamManageUnRead", (e) => {
        //     this.setState({ bTeamManageUnRead: e });
        // });

        this.listenerMerchantClerkAccept = DeviceEventEmitter.addListener("MerchantClerkAccept", this.loadTodoCount);
        this.listenerProductAgent = DeviceEventEmitter.addListener("productAgentSuccess", this.loadTodoCount);
        this.listenGetUserWorkSuccess = DeviceEventEmitter.addListener('getUserWorkSuccess', () => {
            if (api.d.user) {
                if (api.d.user.stepInfo) {
                    this.setState({ payStepInfo: api.d.user.stepInfo });
                } else {
                    this.setState({ payStepInfo: null });
                }
            }
        })

        Refresh.merchantRedDot();
        MessagePushServiceReceive.messageReq();

        checkinApi.merchantPayServiceList({ type: 'merchant' },
            (status, resultCode, message, data) => {
                if (data && data.length) {
                    this.setState({ servicesList: data });
                }
            }
        )
    }

    componentWillUnmount() {
        this.listener.remove();
        this.listenerLocationSelect.remove();
        this.listenerMerchantCheckIn.remove();
        this.listenerMerchantDisagree.remove();
        this.pastDuePayListener.remove();
        this.merchantUpgradeListener.remove();
        this.listenerRedDot.remove();
        this.listenerAgentProductCount.remove();
        this.listenerMerchantClerkAccept.remove();
        this.listenerProductAgent.remove();
        this.listenerSellMgrCount.remove();
        // this.listenerTeamManageRead.remove();
        this.taskMerchantManage.remove();
        this.listenGetUserWorkSuccess.remove();
        this.payStepCompleteListener.remove();
    }

    listenerEvent = (e) => {
        this.setState({ orderCount: e });
    }

    info = () => {
        if (api.d.user) {
            api.profile();
            this.getMerchantInfoApi();
            //api.bizUserMerchantHot(api.d.user.merchantCode, 'view', this.merchantHotSuccess, this.merchantHotError);
            //api.bizUserMerchantHotRank(api.d.user.merchantCode, null, this.loadRankSuccess, this.loadRankError);
            if (api.d.user.merchantCode) {
                api.merchantFavoriteCount({ merchantCode: api.d.user.merchantCode }, (status, resultCode, message, data) => {
                    if (data) {
                        this.setState({ favoritesCount: data.count });
                    }
                });
                api.merchantTagList(api.d.user.merchantCode, this.merchantTagListSuccess, this.merchantTagListError);
            }
            this.loadTodoCount();
            if (api.d.user.merchantType !== 'mainStore') {
                this.apiGetMerchantInfoConfig()
            }
        }

        var startDT = this.startTime.getTime();
        var endDT = this.endTime.getTime();
        this.getBillInfo(startDT, endDT);
        //代理商品货源价格变动未读
        if (api.d.updateProductPriceNotRead) {
            DeviceEventEmitter.emit('updateProductPriceOpen');
        }
        checkinApi.merchantPayStepInfo(null,
            (status, resultCode, message, data) => {
                if (data) {
                    this.setState({ payStepInfo: data });
                } else {
                    this.setState({ payStepInfo: null });
                }
            }
        );
    }

    apiGetMerchantInfoConfig = async () => {
        const data = await service.allBrachStoreList({ merchantCode: api.d.user.mainStoreCode || api.d.user.merchantCode })
        console.log('当前企业配置：', data)
        
        if (data) {
            this.selfPrimision = data.value
        }
    }

    getMerchantInfoApi = () => {
        // api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        api.merchantInfoAuditEvent(this.merchantInfoSuccess, this.merchantInfoError);
    }

    loadTodoCount = () => {
        api.todoCount(api.d.user.merchantCode,
            (status, resultCode, message, data) => {
                if (data) {
                    this.setState({
                        taskCount: data.taskCount,
                        agentCount: data.agentCount,
                        clerkCount: data.clerkCount
                    });
                }
            },
            (status, resultCode, message, data) => {
            }
        );
    }

    _onRefresh() {
        if (this.state.isRefreshing) {
            return;
        }
        this.setState({ isRefreshing: true });
        this.info();
        MessagePushServiceReceive.messageReq();
    }

    merchantUpgradeEvent = () => {
        this.getMerchantInfoApi();
    }

    locationSelectEvent = (e) => {
        this.setState({ location: e });
        this.dataIssue();
    };

    dataIssue = (pin) => {
        // var city = this.state.location.city;
        // var cityId = null;
        // this.setState({status:'loading'});
        // var params = {
        //     item:'addr',
        //     value:JSON.stringify(arr),
        // }
        // var params = {};
        // params.addr = this.state.location.addr;
        // params.lng = this.state.location.lng;
        // params.lat = this.state.location.lat;
        // api.bizMerchantEditItem(params, this.bizMerchantEditItemSuccess, this.bizMerchantEditItemError);
    }

    HuanXinImUserGetCSIDSuccess = (status, resultCode, message, data) => {
        if (data) {
            util.sendMessege(data);
        }
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            var bgImg = '';
            if (data.mineBg && data.mineBg.length > 0) {
                bgImg = data.mineBg;
            }
            this.setState({ data: data, bgImg: bgImg, isRefreshing: false, bShowMerchantSoldoutTips: data.hidden == 1 });

            //保存一下判断是否是公共机构
            if (data && data.tagCodeSrc) {
                api.d.merchantTagCode = data.tagCodeSrc;
                api.save("merchantTagCode", data.tagCodeSrc, () => {
                })
            }
            if (data) {
                api.save("merchantInfo", data, () => {
                })
            }
            util.getIsPublicMerchant();
            if (data && data.official == 1) {
                this.setState({ showOffical: true });
            } else {
                this.setState({ showOffical: false });
            }
        } else {
            this.setState({ isRefreshing: false, data: undefined });
        }

        // if (this.alertRef) {
        //     this.alertRef.show({
        //         title: '线上分次缴纳未完成',
        //         description: '品牌旗舰店的线上缴费未完成，如超出缴费时间会导致已缴费用失效的问题。',
        //         cancelText:'忽略',
        //         sureText: '前往缴费',
        //         sureTextColor: '#FF3B30',
        //         cancelTextColor: '#A0A0A0',
        //         onPressSure: () => {
        //             this.gotoPagePayStepInfo();
        //         }
        //     });
        // }
    }

    merchantInfoError = (status, resultCode, message, data) => {
        this.setState({ isRefreshing: false, data: undefined });
        Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    getBillInfo = (startDT, endDT) => {
        api.bizUserMerchantBillInfo(startDT, endDT, this.MerchantBillInfoSuccess, this.MerchantBillInfoError);
    }

    merchantTagListSuccess = (status, resultCode, message, data) => {
        if (data) {
            var isOffice = util.IsOfficeMerchant(data[0].tagCode);
            this.setState({ tags: data, isOffice: isOffice });
        }
    };

    merchantTagListError = (status, resultCode, message, data) => {
        Toast.show('获取企业类型失败！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    };

    changeImgOnPress = () => {
        if (this.state.status == "loading") return;
        let wi = 1920;
        let hi = 1080;

        let w = screenW;
        let h = Math.floor(w * hi / wi);
        RNMediaPicker.showImagePicker({
            count: 1,
            isCamera: true,
            isCrop: true,
            CropW: wi,
            CropH: hi,
            isGif: false,
            showCropCircle: false,
            circleCropRadius: 0,
            showCropFrame: true,
            showCropGrid: false,
            quality: 90
        }, (err, files) => {
            if (!err && files.length > 0) {
                var list = [];
                for (var i = 0; i < files.length; i++) {
                    list.push(files[i].uri);
                }
                api.uploadImages(list, 'merchant/bgUrl', wi, hi, this.editMediaSuccess, this.editMediaError);
            }
        });
    }
    getUrl = (data) => {
        if (data.oss) {
            return data.oss;
        } else {
            return data.url;
        }
    };

    editMediaSuccess = (status, resultCode, message, data) => {
        var arr = [];
        if (data) {
            for (var i = 0; i < data.length; i++) {
                arr.push(this.getUrl(data[i]));
            }
            if (arr.length > 0) {
                var params = {
                    item: 'mineBg',
                    value: arr[0],
                }
                api.bizMerchantEditItem(params, this.bizMerchantEditItemSuccess, this.bizMerchantEditItemError);
                this.setState({ bgImg: arr[0] });
            }
        }
    };

    editMediaError = (status, resultCode, message, data) => {
        Toast.show('编辑错误！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    };

    bizMerchantEditItemSuccess = (status, resultCode, message, data) => {
        Toast.show('编辑成功！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    bizMerchantEditItemError = (status, resultCode, message, data) => {
        Toast.show('编辑失败！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    bizMerchantEditTagSuccess = (status, resultCode, message, data) => {
        if (api.d.user) {
            api.merchantTagList(api.d.user.merchantCode, this.merchantTagListSuccess, this.merchantTagListError);
        }
    }

    gotoPagePayStepInfo = () => {
        this.openView('PaymentStepInfo');
    }

    btnUpgradeChannel = () => {
        if (this.state.data) {
            if (!this.checkMerchantCheckInStatus()) {
                return;
            }

            //个人入驻不能升级
            if (this.state.data.natureSrc == 0) {
                if (this.alertRef) {
                    this.alertRef.show({
                        title: '温馨提示',
                        description: '个人企业不允许升级品牌厂家，请在企业信息中修改入驻类型',
                        sureText: '前去修改',
                        onPressSure: () => {
                            this.openView('MerchantInfoAuditEdit');
                        }
                    });
                }
                return;
            }

            //判断是否有未支付完成的入驻，升级，续费订单
            if (this.state.payStepInfo) {
                if (this.state.payStepInfo.status !== 1) {
                    if (this.alertRef) {
                        this.alertRef.show({
                            title: '通知',
                            description: '存在进行中的续费/升级线上缴纳，请完成缴费或终止缴费',
                            onPressSure: this.stepTypeJumpPage,
                            sureText: '前往查看',
                            sureTextColor: '#37424D',
                            cancelTextColor: '#37424D',
                        });
                    }
                    return;
                }
            }

            //操作埋点
            //AnalyticsUtil.eventCount('business_adv_upgrade');

            if (this.state.data.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_AUDIT) {
                Toast.show('请等待审核通过', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            } else {
                util.merchantUpgradePage({ merchantData: this.state.data });
            }
        }
    }

    EditItem = (data) => {
        // if (data.type == 'name') {
        //     this.openView('MerchantEnterInputName',{name:this.state.data.name, shortName:this.state.data.shortName, bIsEdit:true});
        // }else {
        //     this.openView('MineMerchantManageEditItem', {data:data.content, type:data.type});
        // }

        if (data.type == 'name') {
            //操作埋点
            //AnalyticsUtil.eventCount('business_menu_name');
            this.openView('MerchantEnterInputName', {
                name: this.state.data.name,
                shortName: this.state.data.shortName,
                bIsEdit: true
            });
        } else if (data.type == 'phone') {
            //操作埋点
            //AnalyticsUtil.eventCount('business_menu_tel');
            this.openView('MineMerchantManageEditItem', { data: data.content, type: data.type });
        } else if (data.type == 'intro') {
            //操作埋点
            //AnalyticsUtil.eventCount('business_menu_intro');
            this.openView('MineMerchantManageEditItem', { data: data.content, type: data.type });
        } else if (data.type == 'openingTime') {
            //操作埋点
            //AnalyticsUtil.eventCount('business_menu_opentime');
            this.openView('MineMerchantManageEditItem', { data: data.content, type: data.type });
        }
    }

    btnSelectTag = () => {
        this.openView('TagListMerChant', { select: this.selectTag, bIsExitViewAfterSelect: true });
    }
    selectTag = (data) => {
        // if (data) {
        //     var tagList = [data.code];
        //     api.bizMerchantEditItemEditClss(tagList, this.bizMerchantEditTagSuccess, this.bizMerchantEditItemError);
        // }
    }

    EditAdrress = (data) => {
        this.openView('MineMerchantManageEditAdrr', { addr: data.addr, lat: data.lat, lng: data.lng });
    }

    _onLayout = (e) => {
        let { x, y, width, height } = e.nativeEvent.layout;
        this.screenH = height;
    }

    cancelBtnCom = () => {
        if (this.noticeTip) {
            this.noticeTip.subRedContent("注意：付费入驻企业注销后入驻时间将被取消，入驻费不予退回，且不可恢复！");
            this.noticeTip.show("注销企业", "注销企业不可逆，请谨慎操作，注销后企业数据、企业相关内容将被清除！", "取消", "确定", this.btnRequest, () => {
                this.noticeTip.close();
            })
        }
    }

    btnRequest = () => {
        api.bizMerchantCheckoutCaptcha(this.loadSuccess, this.loadError);
    };

    loadSuccess = (status, resultCode, message, data) => {

        if (Platform.OS === 'ios') {

            AlertIOS.prompt('请输入验证码', '验证码已通过短信形式发送至您的手机，请耐心等待',
                [
                    {
                        text: '取消',
                        onPress: () => console.log('Cancel Pressed'), style: 'cancel'
                    },
                    {
                        text: '确定',
                        onPress: text => this.AlertDetermine(text)
                    },
                ])

        } else {
            this.setState({ bShowDelMerchantInput: true });
        }
    };

    loadError = (status, resultCode, message, data) => {
        Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    };

    // btnUpdateDocs = () => {
    //     //操作埋点
    //     //AnalyticsUtil.eventCount('business_menu_updatedoc');
    //
    //     this.openView('MerchantChannelEnterFiles', {bIsUpdate:true,nature:this.state.data ? this.state.data.nature:1});
    //     if (this.state.bShowCertificateTips) {
    //         this.setState({bShowCertificateTips:false});
    //     }
    // }

    ImCreateChatroomSuccess = (status, resultCode, message, data) => {
        let hh = data;
    }

    ImCreateChatroomError = (status, resultCode, message, data) => {
        console.warn(message, data);
    }

    resetTouch = () => {
        this.touchEnble = false;
    }

    //未完成的支付跳转
    stepTypeJumpPage = () => {
        if (this.state.payStepInfo) {
            if (this.state.payStepInfo.status !== 1) {
                if (this.state.payStepInfo.stepType == CheckinConstant.stepDeposit) {
                    Toast.show('您有未支付的线下支付订单', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    this.openView('CorporateAccountInformation');
                }
                if (this.state.payStepInfo.stepType == CheckinConstant.stepOfflineOnce) {
                    Toast.show('您有未支付的线下支付订单', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    this.openView('CorporateAccountInformation');
                }
                if (this.state.payStepInfo.stepType == CheckinConstant.stepOnlineMore) {
                    Toast.show('您有未完成的线上支付订单', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    this.gotoPagePayStepInfo();
                }
            }
        }
    }

    //检查企业入驻状态， 资质审核状态
    checkMerchantCheckInStatus = () => {
        if (this.state.data === null) {
            Toast.show('企业数据获取中！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return false;
        } else if (this.state.data === undefined) {
            Toast.show('企业数据获取失败！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return false;
        }

        let merchantTypeStatus = this.state.data.merchantTypeStatus
        if (merchantTypeStatus === MerchantTypeConstant.MERCHANT_STATUS_LOGOUT) {
            Toast.show('企业已注销！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return false;
        }

        if (merchantTypeStatus === MerchantTypeConstant.MERCHANT_STATUS_NOT && !this.state.payStepInfo) {
            return false;
        }

        //入驻流程是否完成判断
        var status = this.state.data.merchantTypeStatus;
        if (status == MerchantTypeConstant.MERCHANT_STATUS_PSAA || status == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) {
            if (this.state.data.dataStatus == 0) {
                if (this.alertRef) {
                    this.alertRef.show({
                        description: '资料未完善，请尽快完善', onPressSure: () => {
                            this.openView('MerchantInfoAuditEdit');
                        }, sureText: '前去完善'
                    });
                }
                return false
            }
            return true;
        } else {
            if (this.state.data.merchantTypeAudit !== null) {
                var statusAudit = this.state.data.statusAudit;
                if (statusAudit == CheckinConstant.auditStatusProgress || statusAudit == CheckinConstant.auditStatusNot) {
                    if (this.state.data.dataStatus == 0) {
                        if (this.alertRef) {
                            this.alertRef.show({
                                description: '审核中，请尽快完善资料', onPressSure: () => {
                                    this.openView('MerchantInfoAuditEdit');
                                }, sureText: '前去完善'
                            });
                        }
                    } else if (this.alertRef) {
                        this.alertRef.show({ description: '审核中，功能暂未开放', bShowCancel: false });
                    }
                } else if (statusAudit == CheckinConstant.auditStatusFail) {
                    if (this.alertRef) {
                        this.alertRef.show({
                            description: '审核失败，请重新上传资料', onPressSure: () => {
                                this.openView('MerchantInfoAuditEdit');
                            }, sureText: '重新上传'
                        });
                    }
                }
            }
            return false;
        }
        return true;
    }

    //检查状态
    checkMerchantTypeStatus = () => {
        if (this.state.data === null) {
            Toast.show('企业数据获取中！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return false;
        } else if (this.state.data === undefined) {
            Toast.show('企业数据获取失败！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return false;
        }

        let merchantTypeStatus = this.state.data.merchantTypeStatus;
        if (merchantTypeStatus !== MerchantTypeConstant.MERCHANT_STATUS_PSAA && merchantTypeStatus !== MerchantTypeConstant.MERCHANT_STATUS_AUDIT) {
            if (merchantTypeStatus === MerchantTypeConstant.MERCHANT_STATUS_NOT) {
                Toast.show('未入驻企业！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            } else if (merchantTypeStatus === MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) {
                Toast.show('企业已过期！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            } else if (merchantTypeStatus === MerchantTypeConstant.MERCHANT_STATUS_FAIL) {
                Toast.show('企业审核不通过！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            } else if (merchantTypeStatus === MerchantTypeConstant.MERCHANT_STATUS_LOGOUT) {
                Toast.show('企业已注销！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            }
            return false;
        }

        return true;
    }

    btnCategoryMgr = () => {
        this.openView('CategoryManager');
    }

    btnLiveRoom = () => {
        const { data } = this.state;
        if (!this.checkMerchantCheckInStatus()) {
            return;
        }

        if (!this.checkMerchantTypeStatus()) {
            return;
        }

        if (data && data.hidden == 1) {
            this.setState({ bShowMerchantSoldoutTips: true });
            return;
        }

        if (this.touchEnble) {
            Toast.show('请勿频繁操作！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }

        if (this.state.data) {
            if (this.state.data.status == MerchantTypeConstant.MERCHANT_STATUS_NOT) {
                Toast.show('名片所属企业待支付', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            } else if (this.state.data.status == MerchantTypeConstant.MERCHANT_STATUS_LOGOUT) {
                Toast.show('名片所属企业已失效', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            } else if (this.state.data.status == MerchantTypeConstant.MERCHANT_STATUS_AUDIT) {
                Toast.show('企业审核中，暂时不能使用该功能', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            } else if (this.state.data.status == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) {
                Toast.show('您的企业入驻时间已到期，暂时不能使用该功能', {
                    duration: Toast.durations.SHORT,
                    position: Toast.positions.BOTTOM
                });
            } else if (this.state.data.status == MerchantTypeConstant.MERCHANT_STATUS_FAIL) {
                Toast.show('名片所属企业被拒绝', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            } else {
                // 跳转直播编辑页
                if (!this.touchEnble && this.state.data) {
                    this.touchEnble = true;
                    liveUtil.openLiveRoom(this.state.data, this.resetTouch);
                }
            }
        }
    }

    btnProductMgr = () => {
        if (!this.checkMerchantCheckInStatus()) {
            return;
        }

        if (!this.checkMerchantTypeStatus()) {
            return;
        }
        this.openView('ProductSourceMgr');
    }

    btnOpenSoldoutDetail = () => {
        this.openView('MerchantHiddenDetail');
        if (this.state.bShowMerchantSoldoutTips) {
            this.setState({ bShowMerchantSoldoutTips: false });
        }
    }

    // 续费按钮
    btnExtensionPay = () => {
        if (!this.checkMerchantCheckInStatus()) {
            return
        }

        //判断是否有未支付完成的入驻，升级，续费订单
        if (this.state.payStepInfo) {
            if (this.state.payStepInfo.status !== 1) {
                if (this.alertRef) {
                    this.alertRef.show({
                        title: '通知',
                        description: '存在进行中的续费/升级线上缴纳，请完成缴费或终止缴费',
                        onPressSure: this.stepTypeJumpPage,
                        sureText: '前往查看',
                        sureTextColor: '#37424D',
                        cancelTextColor: '#37424D',
                    });
                }
                return;
            }
        }

        //操作埋点
        //AnalyticsUtil.eventCount('business_menu_renew');
        util.merchantRenewPage();
    }

    btnContract = () => {
        this.openView('MerchantEnterProtocol', { protocol: IndustryConstant.checkinProtocol });
    }

    btnAddServices = () => {
        if (!this.checkMerchantCheckInStatus()) {
            return;
        }

        if (!this.checkMerchantTypeStatus()) {
            return;
        }
        this.openView('MerchantAddServices');
    }

    btnAgentMgr = () => {
        if (!this.checkMerchantCheckInStatus()) {
            return;
        }

        if (!this.checkMerchantTypeStatus()) {
            return;
        }

        //企业被客服下架
        if (this.state.data && this.state.data.hidden == 1) {
            this.setState({ bShowMerchantSoldoutTips: true });
            return;
        }

        this.openView('MerchantsChannelCooperator');
        //操作埋点
        //AnalyticsUtil.eventCount('business_menu_agent');
    }

    btnSellMgr = () => {
        if (!this.checkMerchantCheckInStatus()) {
            return;
        }

        if (!this.checkMerchantTypeStatus()) {
            return;
        }
        if (this.state.data && this.state.data.hidden == 1) {
            this.setState({ bShowMerchantSoldoutTips: true });
            return;
        }
        //操作埋点
        //AnalyticsUtil.eventCount('business_menu_sales');
        if (!!Number(this.selfPrimision) ) {
            this.openView('GroupGoodsManagement')
            return
        }
        this.openView('PageAgentGoods', { showTitle: true })
    }

    btnProductAgentMgr = () => {
        if (!this.checkMerchantCheckInStatus('channel')) {
            return;
        }

        if (!this.checkMerchantTypeStatus()) {
            return;
        }
        if (this.state.data && this.state.data.hidden == 1) {
            this.setState({ bShowMerchantSoldoutTips: true });
            return;
        }
        if (this.state.data) {
            if (this.state.data.docsAudit === CheckinConstant.auditStatusFail) {
                if (this.alertRef) {
                    this.alertRef.show({
                        description: '资料审核未通过，无法使用该功能', onPressSure: () => {
                            this.openView('MerchantInfoAuditEdit');
                        }, sureText: '前去完善'
                    });
                }
                return;
            }
            this.openView('MerchantsChannelSourceManagement');
        }
    }

    btnScan = () => {
        if (!this.checkMerchantCheckInStatus()) {
            return;
        }

        this.openView('Scan');
        //操作埋点
        //AnalyticsUtil.eventCount('business_menu_coupon');
    }

    btnOrderMgr = () => {
        if (!this.checkMerchantCheckInStatus()) {
            return;
        }
        this.openView('MerchantOrderManager');
        //操作埋点
        //AnalyticsUtil.eventCount('business_menu_order');
    }

    btnCustomerManager = () => {
        if (!this.checkMerchantCheckInStatus()) {
            return;
        }

        if (!this.checkMerchantTypeStatus()) {
            return;
        }
        //操作埋点
        // //AnalyticsUtil.eventCount('business_menu_bookkeeping');
        this.openView('ClientsManage');
    }

    btnTeamManager = () => {
        if (!this.checkMerchantCheckInStatus()) {
            return;
        }

        if (!this.checkMerchantTypeStatus()) {
            return;
        }

        //企业被客服下架
        if (this.state.data && this.state.data.hidden == 1) {
            this.setState({ bShowMerchantSoldoutTips: true });
            return;
        }

        if (this.state.data) {
            // this.openView("TeamManageHome",{merchantInfo:this.state.data})
            this.openView("TeamManageIndex", { merchantInfo: this.state.data })
        }
        //操作埋点
        //AnalyticsUtil.eventCount('business_menu_team');
    }

    btnFolder = () => {
        if (!this.checkMerchantCheckInStatus()) {
            return;
        }

        if (!this.checkMerchantTypeStatus()) {
            return;
        }

        //企业被客服下架
        if (this.state.data && this.state.data.hidden == 1) {
            this.setState({ bShowMerchantSoldoutTips: true });
            return;
        }

        this.openView('FolderIndex');
    }

    btnExhibitionManager = () => {
        if (!this.checkMerchantCheckInStatus()) {
            return;
        }

        if (!this.checkMerchantTypeStatus()) {
            return;
        }

        //企业被客服下架
        if (this.state.data && this.state.data.hidden == 1) {
            this.setState({ bShowMerchantSoldoutTips: true });
            return;
        }

        if (this.state.data) {
            this.openView('MerchantNewsManager',
                {
                    tagCode: this.state.tags[0] ? this.state.tags[0].tagCode : null,
                    code: this.state.data.code,
                    type: 'all'
                });
            //操作埋点
            //AnalyticsUtil.eventCount('business_menu_dynamic');
        }
    }

    btnFreight = () => {
        if (!this.checkMerchantCheckInStatus()) {
            return;
        }

        if (!this.checkMerchantTypeStatus()) {
            return;
        }

        //企业被客服下架
        if (this.state.data && this.state.data.hidden == 1) {
            this.setState({ bShowMerchantSoldoutTips: true });
            return;
        }

        this.openView('FreightList');
    }

    btnEditMerchantInfo = () => {
        this.openView('MerchantInfoAuditEdit');
    }

    btnMerchantQrcode = () => {
        if (!this.checkMerchantCheckInStatus()) {
            return;
        }

        if (!this.checkMerchantTypeStatus()) {
            return;
        }
        this.openView('EnterpriseQrCode', { data: this.state.data });
    }

    btnMerchantHome = () => {
        this.openView('GuideRealEstate', {
            userId: api.d.user.id,
            code: api.d.user.merchantCode,
            tagCode: this.state.tags[0] ? this.state.tags[0].tagCode : null
        });

        // util.touchRouterWechat(api.d.user.merchantCode,'home',{
        //     userId: api.d.user.id,
        //     code: api.d.user.merchantCode,
        //     tagCode: this.state.tags[0] ? this.state.tags[0].tagCode : null
        // });

        //操作埋点
        //AnalyticsUtil.eventCount('business_homepage');
    }

    btnMerchantRader = () => {
        if (!this.checkMerchantCheckInStatus()) {
            return
        }

        if (!this.checkMerchantTypeStatus()) {
            return;
        }

        //企业被客服下架
        if (this.state.data && this.state.data.hidden == 1) {
            this.setState({ bShowMerchantSoldoutTips: true });
            return;
        }

        if (api.d.user) {
            this.openView('Statistics', { userId: api.d.user.id, merchantCode: api.d.user.merchantCode });
        }
    }

    AlertDetermine = (text) => {
        api.bizMerchantCheckout(text, this.CheckoutloadSuccess, this.CheckoutloadError);
    };


    CheckoutloadSuccess = (status, resultCode, message, data) => {
        imUtil.dissolutionChatting();
        // 刷新名片列表
        DeviceEventEmitter.emit('MainCardRefresh', null);
        Toast.show('取消入驻成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        api.profile();
        MessagePushServiceReceive.messageReq();
        this.exitView();
    };

    CheckoutloadError = (status, resultCode, message, data) => {
        Toast.show('取消入驻失败 ' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    };

    getUpdateView = () => {
        if (!this.state.data || this.state.showOffical) {
            return null;
        }
        let canUpgrade = MerchantTypePermission.merchantCanUpgrade();
        if (canUpgrade) {
            return (
                <TouchableOpacity style={[styles.centerView, { marginTop: Display.w1(12), width: screenW }]}
                    onPress={press.onPress(this.btnUpgradeChannel)}
                >
                    <Image style={{ width: Display.w1(343), height: Display.w1(60), resizeMode: 'stretch' }}
                        source={require('./merchantCheckin/img/upgrad_ad.png')} />
                </TouchableOpacity>
            )
        } else {
            return null;
        }
    }

    getOnlinePayUnfinishedView = () => {
        if (this.state.payStepInfo && this.state.payStepInfo.createdTime) {
            if (this.state.payStepInfo.stepType == CheckinConstant.stepOnlineMore) {
                let endTime = CheckinConstant.getPayStepEndTime(this.state.payStepInfo.createdTime);
                return (
                    <SurplusTimeView endTime={endTime} onPress={this.gotoPagePayStepInfo} />
                );
            }
        }
        return null;
    }

    isPersimionGetProduct = () => {
        let isChannel = false
        if (this.state.data && MerchantTypePermission.merchantHavePermission(this.state.data.merchantType, CheckinConstant.channel)) {
            isChannel = true
        }

        return this.state.data && this.state.data.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA && isChannel
    }

    getEventManagerView = () => {
        if (!this.state.data) {
            return null;
        }

        let smanagementImg = <Image style={{ width: Display.w1(32), height: Display.w1(32) }} source={require("./img/merchant/Smanagement.png")} />;
        let productAgentImg = <Image style={{ width: Display.w1(32), height: Display.w1(32) }} source={require("./img/merchant/productAgent.png")} />;
        let couponcodeImg = <Image style={{ width: Display.w1(32), height: Display.w1(32) }} source={require("./img/merchant/couponcode_mgr.png")} />;
        let orderImg = <Image style={{ width: Display.w1(32), height: Display.w1(32) }} source={require("./img/merchant/order.png")} />;
        if (this.state.data && this.state.data.merchantType == CheckinConstant.channel) {
            smanagementImg = <Image style={{ width: Display.w1(32), height: Display.w1(32) }} source={require("./img/merchant/Smanagement_y.png")} />;
            productAgentImg = <Image style={{ width: Display.w1(32), height: Display.w1(32) }} source={require("./img/merchant/productAgent_y.png")} />;
            couponcodeImg = <Image style={{ width: Display.w1(32), height: Display.w1(32) }} source={require("./img/merchant/couponcode_mgr_y.png")} />;
            orderImg = <Image style={{ width: Display.w1(32), height: Display.w1(32) }} source={require("./img/merchant/order_y.png")} />;
        }

        const itemBoxStyle = {
            height: Display.w1(90),
            justifyContent: 'center'
        }

        const TopRedBadgePosition = {
            top: Display.w1(12),
            right: this.isPersimionGetProduct() ? Display.w1(16): Display.w1(28)
        }

        return (
            <View style={[styles.line, styles.middle, { height: Display.w1(90)}]}>
                <TouchableOpacity style={[styles.flex, styles.centerView, itemBoxStyle]} onPress={press.onPress(this.btnSellMgr)}>
                    <View style={styles.centerView}>
                        {smanagementImg}
                        <TextView style={{ fontSize: 12, marginTop: Display.w1(10), color: "#37424D" }}>商品管理</TextView>
                    </View>
                    <RedBadge type={'number'} count={this.state.sellMgrUnReadCount} propsStyles={{
                        ...TopRedBadgePosition
                    }} />
                </TouchableOpacity>
                {
                    this.isPersimionGetProduct() ?
                        <TouchableOpacity style={[styles.flex, styles.centerView, itemBoxStyle]} onPress={press.onPress(this.btnProductAgentMgr)}>
                            <View style={styles.centerView}>
                                {productAgentImg}
                                <TextView style={{ fontSize: 12, marginTop: Display.w1(10), color: "#37424D" }}>货源管理</TextView>
                            </View>
                            <RedBadge type={'number'} count={this.state.agentProductCount} propsStyles={{
                                ...TopRedBadgePosition
                            }} />
                        </TouchableOpacity>
                        : null
                }

                <TouchableOpacity style={[styles.flex, styles.centerView,]} onPress={press.onPress(this.btnScan)}
                >
                    {couponcodeImg}
                    <TextView style={{ fontSize: 12, marginTop: Display.w1(10), color: "#37424D" }}>券码核销</TextView>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.flex, styles.centerView, itemBoxStyle]}
                    onPress={press.onPress(this.btnOrderMgr)}
                >
                    <View style={styles.centerView}>
                        {orderImg}
                        <TextView style={{ fontSize: 12, marginTop: Display.w1(10), color: "#37424D" }}>订单管理</TextView>
                    </View>
                    <RedBadge type={'number'} count={this.state.orderCount} propsStyles={{
                            ...TopRedBadgePosition
                        }} />
                </TouchableOpacity>
            </View>
        );
    }

    getFunctionBtnView = (item, index) => {
        return (
            <View style={[styles.centerView, { width: Display.w1(60), marginTop: index < 4 ? 0 : Display.w1(20), marginRight: (index + 1) % 4 == 0 ? 0 : Display.w1(30), paddingTop: Display.w1(4) }]} key={'' + index}>
                <TouchableOpacity style={[styles.centerView]}
                    onPress={press.onPress(item.func)}
                >
                    {item.icon}
                    <TextView style={{ fontSize: 10, color: '#323232' }}>{item.name}</TextView>

                </TouchableOpacity>
                {
                    item.redBadgeView ?
                        item.redBadgeView
                        : null
                }
                {
                    item.bShowNewIcon ?
                        <View style={[styles.absolute, styles.centerView, { backgroundColor: '#FF2D55', borderRadius: 8, minWidth: Display.w1(24), height: Display.w1(14), paddingHorizontal: Display.w1(4), right: 0, top: -Display.w1(7) }]}>
                            <TextView style={{ fontSize: 8, color: '#fff' }}>new</TextView>
                        </View>
                        : null
                }
            </View>
        )
    }

    getBackgroundView = () => {
        let titleString = '';
        let textColor = '#fff';
        var bgImg = <Image style={{ position: 'absolute', width: '100%', height: Display.w1(228), backgroundColor: '#083658' }} source={require('./img/merchant/merchant_mgr_bg.png')} />;
        if (this.state.data) {
            if (this.state.data.merchantType == CheckinConstant.merchant) {
                titleString = '企业后台管理'
            } else if (this.state.data.merchantType == CheckinConstant.channel) {
                bgImg = <Image style={{ position: 'absolute', width: '100%', height: Display.w1(228), backgroundColor: '#083658' }} source={require('./img/merchant/channel_mgr_bg.png')} />;
                titleString = '品牌厂家后台管理'
                textColor = '#1E222E'
            } else if (this.state.data.merchantType == CheckinConstant.ultimate) {
                bgImg = <Image style={{ position: 'absolute', width: '100%', height: Display.w1(228), backgroundColor: '#083658' }} source={require('./img/merchant/ultimate_mgr_bg.png')} />;
                titleString = '品牌旗舰店后台管理'
            } else if (this.state.data.merchantType == CheckinConstant.mainStore) {
                bgImg = <Image style={{ position: 'absolute', width: '100%', height: Display.w1(228), backgroundColor: '#083658' }} source={require('./img/merchant/main_store_mgr_bg.png')} />;
                titleString = '旗舰智控后台 | 总店'
            } else if (this.state.data.merchantType == CheckinConstant.branchStore) {
                bgImg = <Image style={{ position: 'absolute', width: '100%', height: Display.w1(228), backgroundColor: '#083658' }} source={require('./img/merchant/main_store_mgr_bg.png')} />;
                titleString = '旗舰智控后台 | 分店'
            }
        }

        var merchantName = "你好，管理员";
        if (this.state.data && this.state.data.name) {
            merchantName = this.state.data.name;
        }

        var hotRankLocal = this.state.data && this.state.data.hotRankLocal ? this.state.data.hotRankLocal : "1000";
        var tagRankLocal = this.state.data && this.state.data.tagRankLocal ? this.state.data.tagRankLocal : "1000";
        var mHot = this.state.data ? this.state.data.hot : 100;

        var tagName = '--';
        if (this.state.data && this.state.data.tagName) {
            tagName = this.state.data.tagName;
        }

        // var openingTime = '';
        // if (this.state.data && this.state.data.openingTime) {
        //     openingTime = this.state.data.openingTime;
        // }

        let favoritesCountStr = this.state.favoritesCount;
        if (this.state.favoritesCount) {
            if (this.state.favoritesCount >= 10000) {
                let count = this.state.favoritesCount / 10000
                favoritesCountStr = '' + count.toFixed(1) + '万';
            }
        }

        var dateObj = null;
        var year = '';
        var month = '';
        var day = '';
        let endTime = null;
        if (this.state.data) {
            endTime = this.state.data.checkInET;
        }
        if (endTime) {
            dateObj = new Date(endTime);
            year = dateObj.getFullYear();
            month = dateObj.getMonth() + 1;
            day = dateObj.getDate();
        }

        //审核状态view
        var auditView = null;
        var merchantTypeIconView = null;
        if (this.state.data) {
            var auditStatus = this.state.data.statusAudit;
            if (auditStatus == CheckinConstant.auditStatusFail) {
                auditView = <TouchableOpacity style={[styles.center, { height: Display.w1(20), marginLeft: Display.w1(8) }]} onPress={press.onPress(this.btnEditMerchantInfo)}>
                    <View style={[styles.right, styles.line, { borderRadius: 8, backgroundColor: '#fff' }]}>
                        <View style={{ width: Display.w1(16), marginRight: Display.w1(4) }} />
                        <TextView style={{ fontSize: 10, color: '#FF6F00', marginRight: Display.w1(4) }}>资料审核失败</TextView>
                    </View>
                    <View style={[styles.absolute, styles.centerView, { left: 0, top: 0, height: '100%' }]}>
                        <Image style={{ width: Display.w1(16), height: Display.w1(16) }}
                            source={require('./img/icon/auditFail.png')} />
                    </View>
                </TouchableOpacity>
            } else if (auditStatus == CheckinConstant.auditStatusProgress || (this.state.data && this.state.data.dataStatus == 0)) {
                var auditString = "";
                if (this.state.data && this.state.data.dataStatus == 0) {
                    auditString = "资料未完善";
                } else {
                    auditString = "审核中";
                }
                auditView = <TouchableOpacity style={[styles.center, { height: Display.w1(20), marginLeft: Display.w1(8) }]} onPress={press.onPress(this.btnEditMerchantInfo)}>
                    <View style={[styles.right, styles.line, { borderRadius: 8, backgroundColor: '#fff' }]}>
                        <View style={{ width: Display.w1(16), marginRight: Display.w1(4) }} />
                        <TextView
                            style={{ fontSize: 10, color: '#2E6DFF', marginRight: Display.w1(4) }}>{auditString}</TextView>
                    </View>
                    <View style={[styles.absolute, styles.centerView, { left: 0, top: 0, height: '100%' }]}>
                        <Image style={{ width: Display.w1(16), height: Display.w1(16) }}
                            source={require('./img/icon/auditWait.png')} />
                    </View>
                </TouchableOpacity>
            }

            if (this.state.data.merchantTypeStatus == CheckinConstant.auditStatusPass) {
                if (this.state.data.merchantType == CheckinConstant.ultimate) {
                    merchantTypeIconView = <Image style={{
                        width: Display.w1(24),
                        height: Display.w1(13),
                        marginLeft: Display.w1(4),
                        resizeMode: 'contain'
                    }} source={require('./img/merchant/ultimate.png')} />
                } else if (this.state.data.merchantType == CheckinConstant.channel) {
                    merchantTypeIconView = <Image style={{
                        width: Display.w1(24),
                        height: Display.w1(13),
                        marginLeft: Display.w1(4),
                        resizeMode: 'contain'
                    }} source={require('./img/merchant/channel.png')} />
                } else if (this.state.data.merchantType == CheckinConstant.mainStore || this.state.data.merchantType == CheckinConstant.branchStore) {
                    merchantTypeIconView = <Image style={{
                        width: Display.w1(24),
                        height: Display.w1(13),
                        marginLeft: Display.w1(4),
                        resizeMode: 'contain'
                    }} source={require('./img/merchant/main_store.png')} />
                }
            }
        }

        return (
            <View style={{ height: Display.w1(228) }}>
                {bgImg}
                {/*标题栏*/}
                <View style={[styles.line, styles.middle, {
                    marginTop: Display.w1(44),
                    height: Display.w1(44),
                    paddingHorizontal: Display.w1(16)
                }]}>
                    <TouchableOpacity style={[styles.absolute, styles.centerView, { left: 0, height: '100%', paddingHorizontal: Display.w1(16) }]} onPress={press.onPress(this.exitView)}>
                        <Image style={{ height: Display.w1(20), resizeMode: 'contain', tintColor: textColor }} source={require('./img/merchant/back.png')} />
                    </TouchableOpacity>
                    <View style={[styles.flex, styles.centerView]}>
                        <TextView style={{ fontSize: 17, color: textColor }}>{titleString}</TextView>
                    </View>
                    <TouchableOpacity style={[styles.absolute, styles.centerView, { right: 0, height: '100%', paddingHorizontal: Display.w1(16) }]} onPress={press.onPress(this.btnMerchantQrcode)}>
                        <Image style={{ height: Display.w1(20), width: Display.w1(20), tintColor: textColor }} source={require('./img/icon/qrcode.png')} />
                    </TouchableOpacity>
                </View>
                <View style={[styles.line, styles.middle, { flexWrap: 'wrap', marginTop: Display.w1(34) }]}>
                    <TextView style={{ color: textColor, fontSize: 16, fontWeight: '500', marginLeft: Display.w1(16), maxWidth: Display.w1(230) }} numberOfLines={1} selectable={true}>{merchantName}</TextView>
                    {merchantTypeIconView}
                    {auditView}
                </View>
                <View style={[styles.editLine, { marginLeft: Display.w1(16), marginTop: Display.w1(8) }]}>
                    <TextView numberOfLines={1} style={{ color: textColor, fontSize: 12 }}>{tagName}</TextView>
                    <View style={{ width: 1, height: Display.w1(10), backgroundColor: textColor, marginHorizontal: Display.w1(11) }} />
                    {
                        this.state.data && this.state.data.checkInET ?
                            <TextView style={{ color: textColor, fontSize: 12 }}>{'入驻到期:' + year + '年' + month + '月' + day + '日'}</TextView>
                            :
                            null
                    }
                </View>
                {/*<View style={[styles.line, styles.middle, {marginTop:Display.w1(24)}]}>*/}
                {/*<View style={[styles.centerView, {flex:1}]}>*/}
                {/*<TextView style={{color: "#FFFFFF", fontSize: 12}}>{hotRankLocal}</TextView>*/}
                {/*<TextView style={{color: "#FFFFFF", fontSize: 12, marginTop:Display.w1(4)}}>本地排名</TextView>*/}
                {/*</View>*/}
                {/*<View style={{width:1, height:Display.w1(12), backgroundColor:'#fff'}}/>*/}
                {/*<View style={[styles.centerView, {flex:1}]}>*/}
                {/*<TextView style={{color: "#FFFFFF", fontSize: 12}}>{tagRankLocal}</TextView>*/}
                {/*<TextView style={{color: "#FFFFFF", fontSize: 12, marginTop:Display.w1(4)}}>行业排名</TextView>*/}
                {/*</View>*/}
                {/*<View style={{width:1, height:Display.w1(12), backgroundColor:'#fff'}}/>*/}
                {/*<View style={[styles.centerView, {flex:1}]}>*/}
                {/*<TextView style={{color: "#FFFFFF", fontSize: 12}}>{mHot}</TextView>*/}
                {/*<TextView style={{color: "#FFFFFF", fontSize: 12, marginTop:Display.w1(4)}}>热度</TextView>*/}
                {/*</View>*/}
                {/*<View style={{width:1, height:Display.w1(12), backgroundColor:'#fff'}}/>*/}
                {/*<View style={[styles.centerView, {flex:1}]}>*/}
                {/*<TextView style={{color: "#FFFFFF", fontSize: 12}}>{favoritesCountStr}</TextView>*/}
                {/*<TextView style={{color: "#FFFFFF", fontSize: 12, marginTop:Display.w1(4)}}>关注</TextView>*/}
                {/*</View>*/}
                {/*</View>*/}
            </View>
        );
    }

    getMainFunctionView = () => {
        return (
            <View style={[{
                marginTop: -Display.w1(46),
                width: screenW - Display.w1(30),
                marginLeft: Display.w1(15),
                marginRight: Display.w1(15),
                borderRadius: Display.w1(12),
                backgroundColor: "#ffffff"
            }]}>
                {
                    api.d.productRemoveNotice && !this.state.showOffical ?
                        <TouchableOpacity style={[styles.editLine, {
                            height: Display.w1(32),
                            paddingHorizontal: Display.w1(12),
                            width: Display.w1(319),
                            marginLeft: Display.w1(12),
                            marginTop: Display.w1(16),
                            borderRadius: 20,
                            backgroundColor: '#eef8ff'
                        }]}
                            onPress={() => {
                                this.setState({ bProductNotice: !this.state.bProductNotice });
                            }}
                        >
                            <View style={{
                                paddingHorizontal: Display.w1(5),
                                borderRadius: 10,
                                backgroundColor: global_mainColor.mainColor
                            }}>
                                <TextView style={{ fontSize: 10, color: '#fff' }}>通知</TextView>
                            </View>
                            <TextView style={{
                                fontSize: 10,
                                color: global_mainColor.mainColor,
                                marginLeft: Display.w1(8)
                            }}>关于“仓储管理”功能移除的相关说明</TextView>
                            <View style={styles.flex} />
                            <ArrowRight stroke={global_mainColor.mainColor} />
                        </TouchableOpacity>
                        : null
                }
                {
                    !this.state.showOffical ?
                        this.getEventManagerView()
                        :
                        null
                }
            </View>
        );
    }

    getPendingNoticeView = () => {
        var noticeStr = "";
        var noticeArr = [];
        if (this.state.taskCount > 0) {
            noticeArr.push(this.state.taskCount + "笔订单");
        }
        if (this.state.agentCount > 0) {
            noticeArr.push(this.state.agentCount + "条代理申请");
        }
        if (this.state.clerkCount > 0) {
            noticeArr.push(this.state.clerkCount + "条名片申请");
        }
        if (noticeArr.length > 0) {
            noticeStr = '待处理：';
            for (var i = 0; i < noticeArr.length; i++) {
                if (i !== 0) {
                    noticeStr += '、' + noticeArr[i];
                } else {
                    noticeStr += noticeArr[i];
                }
            }
        }

        if (noticeArr.length == 0) {
            return null;
        }

        return (
            <View style={[styles.center, {
                width: screenW - Display.w1(30),
                marginTop: Display.w1(12),
                marginLeft: Display.w1(15),
                marginRight: Display.w1(15),
                paddingVertical: Display.w1(12),
                borderRadius: Display.w1(12),
                backgroundColor: "#ffffff"
            }]}>
                <TouchableOpacity style={[styles.middle, styles.line, {
                    marginLeft: Display.w1(12),
                    marginRight: Display.w1(12)
                }]} onPress={press.onPress(() => {
                    this.openView('MerchantsChannelPendingNotice');
                    //操作埋点
                    //AnalyticsUtil.eventCount('business_top_push');
                })}>
                    <Image style={{ width: Display.w1(16), height: Display.w1(18) }}
                        source={require("./img/merchant/bell.png")} />
                    <TextView style={{
                        fontSize: 12,
                        color: "#202020",
                        marginLeft: Display.w1(6)
                    }}>{noticeStr}</TextView>
                    <View style={styles.flex} />
                    <ArrowRight stroke={global_mainColor.mainColor} width={Display.w1(7)} height={Display.w1(14)} />
                </TouchableOpacity>
            </View>
        )
    }

    // 辅助功能view
    getSecondaryFunctionView = () => {
        // 代理管理红点
        let agentMgrRedBage = null;
        if (this.state.bTeamManageUnRead) {
            agentMgrRedBage =
                <RedBadge type={'circle'} count={1} propsStyles={{
                    ...RedBadgePosition
                }} />
        }
        // 企业信息红点
        var auditStatus = 1;
        if (this.state.data) {
            auditStatus = this.state.data.statusAudit;
        }

        let merchantInfoBage = null
        if (this.state.data && this.state.data.dataStatus == 0) {
            merchantInfoBage = <RedBadge type={'custom'} count={1} propsStyles={{
                right: -Display.w1(13), top: -Display.w1(7), paddingHorizontal: Display.w1(4)
            }}>
                <TextView style={{fontSize: 11, color: '#fff'}}>
                    未完善
                </TextView>
            </RedBadge>
        }



        const buttonArray = [
            {
                bShow: !this.state.showOffical,
                name: '代理管理',
                func: this.btnAgentMgr,
                icon: <Image style={{ width: Display.w1(23), height: Display.w1(23), marginBottom: Display.w1(4), resizeMode: 'contain' }} source={require("./img/merchant/icon_store.png")} />
            },
            {
                bShow: !this.state.showOffical,
                name: '业务团队',
                func: this.btnTeamManager,
                redBadgeView: agentMgrRedBage,
                icon: <Image style={{ width: Display.w1(23), height: Display.w1(23), marginBottom: Display.w1(4), resizeMode: 'contain' }} source={require("./img/merchant/icon_team.png")} />
            },
            {
                bShow: !this.state.showOffical,
                name: '资料库',
                func: this.btnFolder,
                icon: <Image style={{ width: Display.w1(23), height: Display.w1(23), marginBottom: Display.w1(4), resizeMode: 'contain' }} source={require("./img/merchant/icon_files.png")} />
            },
            {
                bShow: true,
                name: '企业展示',
                func: this.btnExhibitionManager,
                icon: <Image style={{ width: Display.w1(23), height: Display.w1(23), marginBottom: Display.w1(4), resizeMode: 'contain' }} source={require("./img/merchant/icon_dynamic.png")} />
            },
            {
                bShow: !this.state.showOffical,
                name: '运费模板',
                func: this.btnFreight,
                icon: <Image style={{ width: Display.w1(23), height: Display.w1(23), marginBottom: Display.w1(4), resizeMode: 'contain' }} source={require("./img/merchant/icon_freighttemplate.png")} />
            },
            {
                bShow: true,
                name: '企业信息',
                func: this.btnEditMerchantInfo,
                redBadgeView: merchantInfoBage,
                icon: <Image style={{ width: Display.w1(23), height: Display.w1(23), marginBottom: Display.w1(4), resizeMode: 'contain' }} source={require("./img/icon/icon_picture.png")} />
            },
            {
                bShow: this.state.data && MerchantTypePermission.hasRaderPermission(this.state.data.merchantType),
                name: '人脉雷达',
                func: this.btnMerchantRader,
                icon: <Image style={{ width: Display.w1(23), height: Display.w1(23), marginBottom: Display.w1(4), resizeMode: 'contain' }} source={require("./img/icon/icon_radar.png")} />
            },
            {
                bShow: !this.state.showOffical,
                name: '订单核销码',
                func: () => {
                    this.openView('EnterpriseQrCode', { userId: api.d.user.id, merchantCode: api.d.user.merchantCode, routerKey: '订单核销码', subText: '用户扫一扫订单核销二维码' })
                },
                icon: <Image style={{ width: Display.w1(23), height: Display.w1(23), marginBottom: Display.w1(4), resizeMode: 'contain', tintColor: 'grey' }} source={require('./img/icon/qrcode.png')} />
            },
        ]
        let arrView = [];
        buttonArray.map((item, index) => {
            if (item.bShow) {
                let itemIndex = arrView.length;
                arrView.push(this.getFunctionBtnView(item, itemIndex));
            }
        })

        return (
            <View style={[styles.centerView, {
                marginTop: Display.w1(12),
                width: screenW - Display.w1(30),
                marginLeft: Display.w1(15),
                marginRight: Display.w1(15),
                borderRadius: Display.w1(12),
                backgroundColor: "#ffffff",
            }]}>
                <View style={{ width: Display.w1(345) }}>
                    <TextView style={{
                        fontSize: 16,
                        color: '#323232',
                        fontWeight: '500',
                        marginTop: Display.w1(16),
                        marginLeft: Display.w1(12)
                    }}>辅助功能</TextView>
                    <View style={[styles.line, {
                        marginTop: Display.w1(15),
                        flexWrap: 'wrap',
                        marginLeft: Display.w1(6),
                        marginRight: Display.w1(6)
                    }]}>
                        {arrView}
                    </View>
                </View>
                <View style={{
                    height: 0.5,
                    backgroundColor: "#eeeeee",
                    width: screenW - Display.w1(60),
                    marginTop: Display.w1(11)
                }} />
                <TouchableOpacity style={[styles.middle, styles.line, {
                    height: Display.w1(56),
                    paddingHorizontal: Display.w1(15)
                }]} onPress={press.onPress(this.btnLiveRoom)}>
                    <Image style={{ width: Display.w1(24), height: Display.w1(24) }}
                        source={require("./img/merchant/live.png")} />
                    <TextView
                        style={{ fontSize: 12, color: "#2E6DFF", marginLeft: Display.w1(6) }}>立即开始直播</TextView>
                    <View style={styles.flex} />
                    <ArrowRight stroke={"#2E6DFF"} width={Display.w1(7)} height={Display.w1(14)} />
                </TouchableOpacity>
            </View>
        );
    }

    //其他功能view
    getOtherFunctionView = () => {

        if (this.state.showOffical) {
            return null;
        }

        //入驻续费红点
        let extensionPayRedBage = null;
        if (this.state.data && this.state.data.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) {
            extensionPayRedBage =
                <RedBadge type={'custom'} count={1} propsStyles={{
                    right: -Display.w1(5), top: -Display.w1(7), paddingHorizontal: Display.w1(4)
                }}>
                    <TextView style={{fontSize: 11, color: '#fff'}}>
                        续费
                    </TextView>
                </RedBadge>
        }

        let bIosHidden = Platform.OS === "ios" && api.d.event_hidden == 1;
        const buttonArray = [
            {
                bShow: !bIosHidden,
                name: '入驻续费',
                redBadgeView: extensionPayRedBage,
                func: this.btnExtensionPay,
                icon: <Image style={{ width: Display.w1(23), height: Display.w1(23), marginBottom: Display.w1(4), resizeMode: 'contain' }} source={require("./img/merchant/PastDuePay.png")} />
            },
            {
                bShow: true,
                name: '合同协议',
                func: this.btnContract,
                icon: <Image style={{ width: Display.w1(23), height: Display.w1(23), marginBottom: Display.w1(4), resizeMode: 'contain' }} source={require("./img/merchant/icon_contract.png")} />
            },
            {
                bShow: this.state.servicesList && this.state.servicesList.length && !bIosHidden,
                name: '增值服务',
                bShowNewIcon: true,
                func: this.btnAddServices,
                icon: <Image style={{ width: Display.w1(23), height: Display.w1(23), marginBottom: Display.w1(4), resizeMode: 'contain' }} source={require("./img/merchant/icon_additional_services.png")} />
            },
        ]

        let arrView = [];
        buttonArray.map((item, index) => {
            if (item.bShow) {
                let itemIndex = arrView.length;
                arrView.push(this.getFunctionBtnView(item, itemIndex));
            }
        })

        return (
            <View style={[styles.centerView, {
                marginTop: Display.w1(12),
                paddingVertical: Display.w1(16),
                width: screenW - Display.w1(30),
                marginLeft: Display.w1(15),
                marginRight: Display.w1(15),
                borderRadius: Display.w1(12),
                backgroundColor: "#ffffff"
            }]}>
                <View style={{ width: Display.w1(345) }}>
                    <TextView style={{
                        fontSize: 16,
                        color: '#323232',
                        fontWeight: '500',
                        marginLeft: Display.w1(12),
                    }}>其它功能</TextView>
                    <View style={[styles.line, {
                        marginTop: Display.w1(15),
                        flexWrap: 'wrap',
                        marginLeft: Display.w1(6),
                        marginRight: Display.w1(6)
                    }]}>
                        {arrView}
                    </View>
                </View>
            </View>
        );
    }

    renderMerchantHomeBtnView = () => {
        let btnImg = <Image style={{ width: Display.w1(160), resizeMode: 'contain' }} source={require('./img/merchant/btn_home_merchant.png')} />;
        if (this.state.data) {
            if (this.state.data.merchantType == CheckinConstant.merchant) {
            } else if (this.state.data.merchantType == CheckinConstant.channel) {
                btnImg = <Image style={{ width: Display.w1(160), resizeMode: 'contain' }} source={require('./img/merchant/btn_home_channel.png')} />;
            } else if (this.state.data.merchantType == CheckinConstant.ultimate) {
                btnImg = <Image style={{ width: Display.w1(160), resizeMode: 'contain' }} source={require('./img/merchant/btn_home_ultimate.png')} />;
            } else if (this.state.data.merchantType == CheckinConstant.mainStore) {
                btnImg = <Image style={{ width: Display.w1(160), resizeMode: 'contain' }} source={require('./img/merchant/btn_home_mainstore.png')} />;
            } else if (this.state.data.merchantType == CheckinConstant.branchStore) {
                btnImg = <Image style={{ width: Display.w1(160), resizeMode: 'contain' }} source={require('./img/merchant/btn_home_mainstore.png')} />;
            }
        }
        return btnImg
    }

    renderContentView = () => {
        return (
            <View style={[styles.container, { backgroundColor: 'transparent' }
            ]}>
                <View style={[styles.absolute,{top:0}]}>
                    <StatusBarAndroid isWhite={true}/>
                    <StatusBar isWhite={true}/>
                </View>

                <ScrollView style={[{ backgroundColor: '#F6F7F8' }]}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                >
                    {/*背景*/}
                    {this.getBackgroundView()}
                    {/*主要功能*/}
                    {this.getMainFunctionView()}
                    {/*待处理通知*/}
                    {this.getPendingNoticeView()}
                    {/*线上缴费未完成*/}
                    {this.getOnlinePayUnfinishedView()}
                    {/*升级banner*/}
                    {Platform.OS === "ios" && api.d.event_hidden == 1 ? null : this.getUpdateView()}
                    {/*辅助功能view*/}
                    {this.getSecondaryFunctionView()}
                    {/*其它功能*/}
                    {this.getOtherFunctionView()}
                    <View style={[styles.centerView, { marginTop: Display.w1(16) }]}>
                        <TouchableOpacity onPress={press.onPress(this.btnMerchantHome)}>
                            {this.renderMerchantHomeBtnView()}
                        </TouchableOpacity>
                        <TouchableOpacity style={{ marginTop: Display.w1(42), marginBottom: Display.w1(8) }} onPress={press.onPress(this.cancelBtnCom)}>
                            <TextView style={{
                                fontSize: 10,
                                color: '#D8D8D8',
                                textDecorationLine: 'underline'
                            }}>注销企业</TextView>
                        </TouchableOpacity>
                    </View>
                    {
                        Platform.OS == "ios" && constant.WINDOW.height > 800 ?
                            <View style={{height:20}}/> : null
                    }
                </ScrollView>
                {
                    this.state.bShowDelMerchantInput ?
                        <View style={[styles.centerView, {
                            position: 'absolute',
                            backgroundColor: '#8F8F8F60',
                            width: '100%',
                            height: '100%'
                        }]}>
                            <View style={[styles.middle, {
                                backgroundColor: '#fff',
                                borderRadius: 6,
                                width: Display.w1(320)
                            }]}>
                                <TextView style={{
                                    fontSize: 14,
                                    color: '#323232',
                                    marginTop: Display.w1(10),
                                    fontWeight: '400'
                                }}>请输入验证码</TextView>
                                <TextView style={{
                                    fontSize: 12,
                                    color: '#323232',
                                    marginTop: Display.w1(10)
                                }}>验证码已通过短信形式发送至您的手机，请耐心等待</TextView>
                                <View style={[styles.centerView, { borderWidth: 1, marginTop: Display.w1(10) }]}>
                                    <TextInput onChangeText={(content) => {
                                        this.setState({ verificationCode: content })
                                    }}
                                        placeholder="请填写验证码" underlineColor='#32323200'
                                        keyboardType="numeric"
                                        placeholderTextColor={"#a0a0a0"}
                                        textAlignVertical='top'
                                        autoFocus={false}
                                        multiline={true}
                                        style={[{
                                            width: Display.w1(250),
                                            height: Display.w1(40),
                                            fontSize: 14,
                                            color: '#323232'
                                        }]}
                                        value={this.state.verificationCode} />
                                </View>
                                <View style={[styles.line, {
                                    height: Display.w1(40),
                                    marginTop: Display.w1(15),
                                    marginBottom: Display.w1(10),
                                    width: '100%'
                                }]}>
                                    <View style={[styles.flex, styles.centerView]}>
                                        <TouchableOpacity style={[styles.centerView, {
                                            backgroundColor: '#a0a0a0',
                                            width: Display.w(350),
                                            height: 30,
                                            borderRadius: 3
                                        }]} onPress={press.onPress(this.AlertDetermine, this.state.verificationCode)}>
                                            <TextView style={{ color: '#ffffff' }}>确定</TextView>
                                        </TouchableOpacity>
                                    </View>
                                    <View style={[styles.flex, styles.centerView]}>
                                        <TouchableOpacity style={[styles.centerView, {
                                            backgroundColor: '#a0a0a0',
                                            width: Display.w(350),
                                            height: 30,
                                            borderRadius: 3
                                        }]} onPress={press.onPress(() => {
                                            this.setState({ bShowDelMerchantInput: false, verificationCode: '' });
                                        })}>
                                            <TextView style={{ color: '#ffffff' }}>取消</TextView>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>
                        </View> : null
                }
                {
                    this.state.bProductNotice ?
                        <View style={[styles.centerView, styles.absolute, {
                            backgroundColor: '#00000030',
                            width: '100%',
                            height: '100%'
                        }]}>
                            <View style={[{ width: Display.w1(322), height: Display.w1(354) }]}>
                                <Image style={[styles.absolute, {
                                    resizeMode: 'contain',
                                    top: 0,
                                    width: Display.w1(322),
                                    height: Display.w1(354)
                                }]} source={require("./img/noticemessege/alertNoticeBg.png")}></Image>
                                <ScrollView style={{
                                    marginRight: Display.w1(12),
                                    marginLeft: Display.w1(12),
                                    marginTop: Display.w1(140),
                                    height: Display.w1(100)
                                }}>
                                    <TextView lineHeight={20}
                                        style={[styles.fontDeep14, { lineHeight: 25 }]}>{'发布货源和商品不需再单独创建仓储，为简化操作，仓储管理功能已经被移除。'}</TextView>
                                </ScrollView>
                                <View style={styles.flex} />
                                <View style={[styles.middle, { width: '100%', marginBottom: Display.w1(12) }]}>
                                    <TouchableOpacity style={[styles.centerView, {
                                        width: Display.w1(161),
                                        height: Display.w1(44),
                                        marginLeft: Display.w1(16),
                                        borderRadius: Display.w1(44),
                                        backgroundColor: global_mainColor.mainColor
                                    }]}
                                        onPress={press.onPress(this.btnProductMgr)}
                                    >
                                        <TextView style={{ fontSize: 16, color: '#ffffff' }}>{'前往仓储管理'}</TextView>
                                    </TouchableOpacity>
                                </View>
                            </View>
                            <TouchableOpacity onPress={() => {
                                this.setState({ bProductNotice: !this.state.bProductNotice });
                            }} style={{ marginTop: Display.w1(10), padding: Display.w1(16) }}>
                                <Image style={{ width: Display.w1(36), height: Display.w1(36) }}
                                    source={require("./img/noticemessege/alertClose.png")}></Image>
                            </TouchableOpacity>
                        </View> : null
                }
                {/*企业被下架提示*/}
                {
                    this.state.bShowMerchantSoldoutTips ?
                        <PopupWindow visible={this.state.bShowMerchantSoldoutTips} mOpacity={1} onClose={() => {
                            this.setState({ bShowMerchantSoldoutTips: !this.state.bShowMerchantSoldoutTips });
                        }}
                            backgroundColor="#40404030">
                            <ImageBackground style={{ width: Display.w1(280), height: Display.w1(260) }}
                                source={require('./img/merchant/tipsBg.png')}>
                                <View style={[styles.centerView, { height: Display.w1(88) }]}>
                                    <TextView style={{ fontSize: 18, color: '#fff' }}>企业被下架</TextView>
                                </View>
                                <View style={[styles.centerView, styles.flex, {
                                    paddingLeft: Display.w1(10),
                                    paddingRight: Display.w1(10)
                                }]}>
                                    <TextView
                                        style={{ fontSize: 14, color: '#323232' }}>{"为了不影响使用，请尽快进行整改"}</TextView>
                                    {
                                        this.state.data && this.state.data.reason && this.state.data.reason.length > 0 ?
                                            <TextView style={{
                                                fontSize: 14,
                                                color: '#f60b15',
                                                marginTop: Display.w1(10)
                                            }}>下架原因：{this.state.data.reason}</TextView>
                                            : null
                                    }
                                </View>
                                <View style={[styles.line, styles.middle]}>
                                    <TouchableOpacity style={[styles.centerView, { height: Display.w1(44), flex: 1 }]}
                                        onPress={press.onPress(this.btnOpenSoldoutDetail)}>
                                        <TextView style={{ color: '#2E6DFF', fontSize: 16 }}>查看详情</TextView>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={[styles.centerView, { height: Display.w1(44), flex: 1 }]}
                                        onPress={press.onPress(() => {
                                            this.setState({ bShowMerchantSoldoutTips: !this.state.bShowMerchantSoldoutTips });
                                        })}>
                                        <TextView style={{ color: '#a0a0a0', fontSize: 16 }}>取消</TextView>
                                    </TouchableOpacity>
                                </View>
                            </ImageBackground>
                        </PopupWindow> : null
                }
                <ModelAlert ref={(ref) => {
                    this.alertRef = ref;
                }} title={'提示'} />
                <PopupTips ref={(ref) => {
                    this.noticeTip = ref
                }}></PopupTips>
                {/*资质审核提示框*/}
                <MerchantAuditTips merchantData={this.state.data} />
                {/*企业过期提示*/}
                <MerchantPastDuePopupTips merchantData={this.state.data} />
            </View>
        );
    }
    contianerView = () => {
        return (
            <CLargeList
                data={[1]}
                isShowGetMoreIng={true}
                renderItem={this.flatListItem}
                renderHeader={this.renderContentView}
                onRefresh={this.props.onRefresh.bind(this)}
                type={'Waterfall'}
            />
        )
    }
    flatListItem = () => {
        return (
            <View></View>
        )
    }
    render() {
        return (
            <UserView view={this.renderContentView} />
        );
    }
}

export default MineMerchantManage;

class SurplusTimeView extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status: 'content',
        };
    }

    static defaultProps = {
        endTime: 0,
        onPress: 0,
    };

    props: {
        endTime: any,
        onPress: any,
    };

    componentDidMount() {
        // this.timer = setInterval(this.timeCounter,1000);
    }

    componentWillUnmount() {
        // this.timer && clearInterval(this.timer);
    }

    timeCounter = () => {
        this.setState({ status: 'content' });
    }

    render() {
        let endTime = this.props.endTime;
        let { day, hour, minute, second } = util.getEndTimeSrt(endTime);
        let endTimeView = null;
        if (day === 0 && hour === 0 && minute === 0 && second === 0) {
            endTimeView = <TextView style={{ fontSize: 11, color: '#37424D' }}>已结束</TextView>
        } else {
            let dayStr = day < 10 ? '0' + day : '' + day;
            let hourStr = hour < 10 ? '0' + hour : '' + hour;
            let minStr = minute < 10 ? '0' + minute : '' + minute;
            let secStr = second < 10 ? '0' + second : '' + second;
            let arr = [];
            if (day > 1) {
                if (dayStr) {
                    for (let i = 0; i < dayStr.length; i++) {
                        arr.push(
                            <View key={'' + arr.length} style={[styles.centerView, { width: Display.w1(14), marginLeft: i > 0 ? Display.w1(2) : Display.w1(4), height: Display.w1(12), backgroundColor: '#37424D', borderRadius: 4 }]}>
                                <TextView style={{ fontSize: 10, color: '#fff' }}>{dayStr[i]}</TextView>
                            </View>
                        )
                    }
                    arr.push(<TextView style={{ fontSize: 10, color: '#fff', marginLeft: Display.w1(4) }} key={'' + arr.length}>天</TextView>)
                }
            }
            if (hourStr) {
                for (let i = 0; i < hourStr.length; i++) {
                    arr.push(
                        <View key={'' + arr.length} style={[styles.centerView, { width: Display.w1(14), marginLeft: i > 0 ? Display.w1(2) : Display.w1(4), height: Display.w1(12), backgroundColor: '#37424D', borderRadius: 4 }]}>
                            <TextView style={{ fontSize: 10, color: '#fff' }}>{hourStr[i]}</TextView>
                        </View>
                    )
                }
                arr.push(<TextView style={{ fontSize: 10, color: '#fff', marginLeft: Display.w1(4) }} key={'' + arr.length}>时</TextView>)
            }
            if (minStr) {
                for (let i = 0; i < minStr.length; i++) {
                    arr.push(
                        <View key={'' + arr.length} style={[styles.centerView, { width: Display.w1(14), marginLeft: i > 0 ? Display.w1(2) : Display.w1(4), height: Display.w1(12), backgroundColor: '#37424D', borderRadius: 4 }]}>
                            <TextView style={{ fontSize: 10, color: '#fff' }}>{minStr[i]}</TextView>
                        </View>
                    )
                }
                arr.push(<TextView style={{ fontSize: 10, color: '#fff', marginLeft: Display.w1(4) }} key={'' + arr.length}>分</TextView>)
            }
            if (day <= 1) {
                if (secStr) {
                    for (let i = 0; i < secStr.length; i++) {
                        arr.push(
                            <View key={'' + arr.length} style={[styles.centerView, { width: Display.w1(14), marginLeft: i > 0 ? Display.w1(2) : Display.w1(4), height: Display.w1(12), backgroundColor: '#37424D', borderRadius: 4 }]}>
                                <TextView style={{ fontSize: 10, color: '#fff' }}>{secStr[i]}</TextView>
                            </View>
                        )
                    }
                    arr.push(<TextView style={{ fontSize: 10, color: '#fff', marginLeft: Display.w1(4) }} key={'' + arr.length}>秒</TextView>)
                }
            }
            endTimeView =
                <View style={[styles.line, styles.centerView]}>
                    {arr}
                </View>
        }

        return (
            <TouchableOpacity style={[styles.editLine, { width: Display.w1(343), height: Display.w1(40), marginTop: Display.w1(12), marginLeft: Display.w1(15) }]} onPress={this.props.onPress}>
                <Image style={{ width: Display.w1(343), height: Display.w1(40), position: 'absolute' }} source={require('./merchantCheckin/img/online_pay.png')} />
                <TextView style={{ fontSize: 11, color: '#fff', marginLeft: Display.w1(74) }}>未完成</TextView>
                {/*<View style={{flex:1}}/>*/}
                {/*{endTimeView}*/}
                {/*<View style={{width:Display.w1(26)}}/>*/}
            </TouchableOpacity>
        )
    }

}
