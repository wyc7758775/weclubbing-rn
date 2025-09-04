import React, {Component} from 'react';
import {
    Animated,
    Easing,
    Platform,
    NativeModules,
    NativeEventEmitter,
    DeviceEventEmitter,
    AppState, PanResponder
} from 'react-native';
import PushView from "./src/PushView";
import Display from "../../core/Display";
import pushUtil from './src/util'
import netConnect from "../../for_push_server/netConnect";
import PushViewChat from "./src/PushViewChat";
import PushViewOrder from "./src/PushViewOrder";
import api from '../../core/api';
import PushMultipleTips from "./src/PushMultipleTips";
import util from "../../core/util";

const topHeight = Display.w1(46);
const showTime = 5000;
//android socket 推送
const {HZPushManager} = NativeModules;
const calendarManagerEmitter = new NativeEventEmitter(HZPushManager);
/**
 *  全局推送提示栏
 *  单条推送和多条推送
 *  如果累计有多条则一次展示多条提示
 *  如果单条则展示单条提示
 *
 *  消息折叠条件，系统通知不可折叠，其他消息同一种类型可以折叠
 *
 *  添加左右滑动取消
 */
export default class TopPush extends Component {

    constructor() {
        super();
        this.state = {
            top: new Animated.Value(0),
            right: new Animated.Value(0),
            opacity: new Animated.Value(0),
            showData: [],
            typeKey: '',
            showing: false,
            rightMove: 0,
        }

        this.messegeQueu = {};
        this.timer = null;
        this.showing = false;
        this.beginTime = null;
        this.endTime = null;
        //注册监听
        this.dealTouch();
    }

    dealSlide = () => {
        //如果滑动速度大于0.5，则处理为划走，否则恢复
        if (Math.abs(this.vx) > 0.3 || Math.abs(this.right) > 150) {
            Animated.timing(this.state.right, {
                toValue: 1,
                duration: 500,
                easing: Easing.out(Easing.cubic),
                useNativeDrive: true,
            }).start(() => {
                //动画执行完后
                this.showing = false;
                this.setState({showing: false})
                this.removeData();
            });
        } else {
            //先回位置
            this.setState({rightMove: 0}, () => {
                Animated.timing(this.state.right, {
                    toValue: 0,
                    duration: 500,
                    easing: Easing.in(Easing.cubic),
                    useNativeDrive: true,
                }).start(() => {
                });
            })

        }
    }
    //触控监听
    dealTouch = () => {
        this._panResponder = PanResponder.create({
            // 要求成为响应者,外部封装一层解决手势冲突
            onStartShouldSetPanResponder: (evt, gestureState) => {
                return false;
            }, //开启点击
            onStartShouldSetPanResponderCapture: (evt, gestureState) => false,//不吸收点击事件
            onMoveShouldSetPanResponder: (evt, gestureState) => {
                if (Math.abs(gestureState.vx) > 0.12) {
                    return true;
                } else {
                    return false;
                }
                return true;
            },//滑动事件监听
            onMoveShouldSetPanResponderCapture: (evt, gestureState) => {
                if (Math.abs(gestureState.vx) > 0.12) {
                    return true;
                } else {
                    return false;
                }
                return true;
            },//滑动事件监听
            // onShouldBlockNativeResponder: (evt, gestureState) => {
            //     return true;
            // },
            onPanResponderGrant: (evt, gestureState) => {
                this.lastDx = 0;
                this.right = 0;
                this.vx = 0;
            },
            onPanResponderMove: (evt, gestureState) => {
                if (this.refPushView) {
                    let newRight = this.right - (gestureState.dx - this.lastDx);
                    this.right = newRight;
                    this.refPushView.setNativeProps({
                            style: {right: this.right}
                        }
                    );
                    this.lastDx = gestureState.dx;
                }
            },
            //onPanResponderTerminationRequest: (evt, gestureState) => true,
            onPanResponderRelease: (evt, gestureState) => {
                //处理松手后滑动
                this.vx = gestureState.vx;
                if (Math.abs(this.vx) <= 0.1 && Math.abs(this.right) <= 3 && this.showing && this.state.showData) {
                    this.touchDetail(this.state.showData[0]);
                } else {
                    this.setState({rightMove: this.right}, this.dealSlide);
                }
            }
        });
    }

    //添加数据,监听消息
    dataListener = (data) => {
        //先整理消息队列，重组
        this.messegeQueu = pushUtil.dynamicDealData(this.messegeQueu, data);
    }

    //弹出提示
    popTips = () => {
        for (let key in this.messegeQueu) {
            if (key && this.messegeQueu[key]) {
                this.state.top.setValue(0);
                this.state.opacity.setValue(0);
                this.state.right.setValue(0);
                this.right = 0;
                this.vx = 0;
                this.setState({rightMove: 0, typeKey: key, showData: this.messegeQueu[key]})
                this.easeOut();
                //移除
                delete this.messegeQueu[key];
                break;
            }
        }
    }

    //回调
    removeData = () => {
        this.state.top.setValue(0);
        this.state.opacity.setValue(0);
    }

    //检查是否空了，不空的话如果动画不是正在进行时则显示下一条
    checkEmpty = () => {
        //如果用户退出后不再提示
        if(api.d.user){
            if (!this.showing) {
                this.popTips();
            } else if (this.beginTime) {
                let timeNow = new Date().getTime();
                if (timeNow - this.beginTime > showTime) {
                    this.easeIn();
                }
            } else {
                this.touchEnd();
            }
        }else{
            //退出登录后清空
            this.messegeQueu = {};
        }

    }


    netMsgListener = (obj) => {
        if (obj) {
            try {
                let params = JSON.parse(obj.cmdStr);

                if (Platform.OS === 'ios' || (params.type && params.type == 'bgAudit')) {
                    if (params.text) {
                        params = JSON.parse(params.text);
                    }
                }

                //读取设置，对应的消息类型屏蔽，不显示
                let msgSetting = api.d.msgSetting;
                if (params && msgSetting && params.data && params.data.msgType && msgSetting[params.data.msgType] != null && msgSetting[params.data.msgType] != undefined && msgSetting[params.data.msgType] == 0) {
                    return;
                } else if (params && params.msgType && msgSetting && msgSetting[params.msgType] && msgSetting[params.msgType] != null && msgSetting[params.msgType] != undefined && msgSetting[params.msgType] == 0) {
                    return;
                }

                if (params) {
                    if (params.type) {
                        if (params.type == "socket.push") {
                            if (params.data) {
                                if (params.data.mqType && params.data.mqType == 'release_news') {
                                    this.dataListener(pushUtil.dealNewsData(params.data))
                                } else if (params.data.mqType && params.data.mqType == 'siegn_status') {//电子签章，个人代理
                                    this.dataListener(params.data)
                                    DeviceEventEmitter.emit('signStatus', params.data);
                                } else if (params.type != 'order_customer') {//过滤订单，防止重复处理
                                    //其他消息先屏蔽掉，只提示重要信息
                                    //this.dataListener(params.data)
                                }
                            }
                        } else if (params.type == 'pay') {//订单消息
                            let d = pushUtil.dealOrderData(params.data);
                            d.title = params.title ? params.title : d.title;
                            d.content = params.body ? params.body : d.content;
                            this.dataListener(d)
                            DeviceEventEmitter.emit('taskMerchantManage', params.data);
                        } else if (params.type == 'submit_tracking_num') {//订单消息
                            let d = pushUtil.dealOrderTrackingData(params.data);
                            d.title = params.title ? params.title : d.title;
                            d.content = params.body ? params.body : d.content;
                            this.dataListener(d)
                            DeviceEventEmitter.emit('taskMerchantManage', params.data);
                        } else if (params.type == 'finish') {//订单消息
                            let d = pushUtil.dealOrderFinishData(params.data);
                            d.title = params.title ? params.title : d.title;
                            d.content = params.body ? params.body : d.content;
                            this.dataListener(d)
                            DeviceEventEmitter.emit('taskMerchantManage', params.data);
                        } else if (params.data && params.data.msgType && params.data.msgType == 'msg.type.order') {//其他订单刷新
                            DeviceEventEmitter.emit('taskMerchantManage', params.data);
                        } else if (params.type == 'clerkApply') {//名片消息
                            let d = params.data;
                            d.mqType = 'clerkApply';
                            d.headimg = d.bgUrl;
                            d.title = params.title ? params.title : '你有新的名片申请';
                            d.content = params.body ? params.body : '';
                            this.dataListener(d)
                        } else if (params.type == 'clerkApplyAgree') {//名片消息
                            let d = params.data;
                            d.mqType = 'clerkApplyAgree';
                            d.headimg = d.bgUrl;
                            d.title = params.title ? params.title : '名片申请通过';
                            d.content = params.body ? params.body : '您申请的名片已经审核通过';
                            this.dataListener(d);
                            api.profile();
                            DeviceEventEmitter.emit('clerkApplyAgree', params.data);
                        } else if (params.type == 'clerkApplyDisagree') {//名片消息
                            let d = params.data;
                            d.mqType = 'clerkApplyDisagree';
                            d.headimg = d.bgUrl;
                            d.title = params.title ? params.title : '名片申请拒绝';
                            d.content = params.body ? params.body : '';
                            this.dataListener(d)
                        } else if (params.type == 'type_income') {
                            let d = params.data;
                            d.mqType = 'type_income';
                            d.title = params.title ? params.title : '您有一笔新的收入';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            this.dataListener(d)
                        } else if (params.type == 'merchantPay') {
                            let d = params.data;
                            d.mqType = 'merchantPay';
                            d.title = '企业缴费成功';
                            if (d.fee) {
                                let price = pushUtil.fen2yuan(d.fee);
                                d.title = '企业缴费成功' + price + '元';
                            }

                            d.title = params.title ? params.title : d.title;
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            this.dataListener(d)
                            DeviceEventEmitter.emit('merchantPay', params.data);
                        } else if (params.type == 'merchantCheckIn') {
                            let d = params.data;
                            d.mqType = 'merchantCheckIn';
                            d.title = params.title ? params.title : '您的入驻已成功提交';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('merchantCheckIn', params.data);
                        } else if (params.type == 'merchantCheckInApply') {
                            let d = params.data;
                            d.mqType = 'merchantCheckInApply';
                            d.title = params.title ? params.title : '您的入驻申请已提交';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('merchantCheckInApply', params.data);
                        } else if (params.type == 'merchantCheckInApplyOffline') {
                            let d = params.data;
                            d.mqType = 'merchantCheckInApplyOffline';
                            d.title = params.title ? params.title : '您的入驻缴费已确认';
                            d.content = params.body ? params.body : '您的入驻申请已提交成功，尽快完善资料，审核更快';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('merchantCheckInApplyOffline', params.data);
                        } else if (params.type == 'merchantCheckInAgree') {
                            let d = params.data;
                            d.mqType = 'merchantCheckInAgree';
                            d.title = params.title ? params.title : '您的入驻审核通过';
                            d.content = params.body ? params.body : '您的入驻审核已经通过啦，点击查看';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('merchantCheckInAgree', params.data);
                        } else if (params.type == 'merchantCheckInDisagree') {
                            let d = params.data;
                            d.mqType = 'merchantCheckInDisagree';
                            d.title = params.title ? params.title : '您的入驻审核失败';
                            d.content = params.body ? params.body : '很抱歉，您的入驻审核失败，请重新补充完善';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('merchantCheckInDisagree', params.data);
                        } else if (params.type == 'merchantDocsAuditAgree') {
                            let d = params.data;
                            d.mqType = 'merchantDocsAuditAgree';
                            d.title = params.title ? params.title : '资质审核通过';
                            d.content = params.body ? params.body : '您的企业资质审核通过，现在可以正常使用啦';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('merchantDocsAuditAgree', params.data);
                        } else if (params.type == 'merchantDocsAuditDisagree') {
                            let d = params.data;
                            d.mqType = 'merchantDocsAuditDisagree';
                            d.title = params.title ? params.title : '资质审核失败';
                            d.content = params.body ? params.body : '您的企业资质审核失败，为不影响正常使用，请重新补充完善';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('merchantDocsAuditDisagree', params.data);
                        } else if (params.type == 'merchantPayRenew') {
                            let d = params.data;
                            d.mqType = 'merchantPayRenew';
                            d.title = params.title ? params.title : '您的企业续费成功';
                            d.content = params.body ? params.body : '您的企业已续费成功，点击查看';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('merchantPayRenew', params.data);
                        } else if (params.type == 'merchantPayUpgrade') {
                            let d = params.data;
                            d.mqType = 'merchantPayUpgrade';
                            d.title = params.title ? params.title : '您的企业升级成功';
                            d.content = params.body ? params.body : '您的企业成功升级成功，可享受新增权限哦，快去看看';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('merchantPayUpgrade', params.data);
                        } else if (params.type == 'merchantCheckOut') {
                            let d = params.data;
                            d.mqType = 'merchantCheckOut';
                            d.title = params.title ? params.title : '您的企业已注销';
                            d.content = params.body ? params.body : '您的企业已注销，如需继续使用，请重新入驻';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('merchantCheckOut', params.data);
                        } else if (params.type == 'merchantHidden0') {
                            let d = params.data;
                            d.mqType = 'merchantHidden0';
                            d.title = params.title ? params.title : '您的企业已上架';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('merchantHidden0', params.data);
                        } else if (params.type == 'merchantHidden1') {
                            let d = params.data;
                            d.mqType = 'merchantHidden1';
                            d.title = params.title ? params.title : '您的企业被下架';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            this.dataListener(d)
                            api.profile();
                            DeviceEventEmitter.emit('merchantHidden1', params.data);
                        } else if (params.type == 'merchantAgree') {
                            let d = params.data;
                            d.mqType = 'merchantAgree';
                            d.title = params.title ? params.title : '您的企业入驻已审核通过';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('merchantDisagree', params.data);
                        } else if (params.type == 'merchantDisagree') {
                            let d = params.data;
                            d.mqType = 'merchantDisagree';
                            d.title = params.title ? params.title : '您的企业入驻被拒绝';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('merchantDisagree', params.data);
                        } else if (params.type == 'merchantAudit') {
                            let d = params.data;
                            d.mqType = 'merchantAudit';
                            d.title = params.title ? params.title : '您的企业审核通知';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('merchantTips', params.data);
                        } else if (params.type == 'merchantDocsAudit') {
                            let d = params.data;
                            d.mqType = 'merchantDocsAudit';
                            d.title = params.title ? params.title : '您的企业资质审核通知';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('merchantTips', params.data);
                        } else if (params.type == 'merchantTips') {
                            let d = params.data;
                            d.mqType = 'merchantTips';
                            d.title = params.title ? params.title : '您有新的企业消息';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('merchantTips', params.data);
                        } else if (params.type == 'promoterTips') {
                            let d = params.data;
                            d.mqType = 'promoterTips';
                            d.title = params.title ? params.title : '您有新的推广消息';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('promoterTips', params.data);
                        } else if (params.type == 'promoterIncome') {
                            let d = params.data;
                            d.mqType = 'promoterIncome';
                            d.title = params.title ? params.title : '您有新的推广收入';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('promoterIncome', params.data);
                        } else if (params.type == 'promoterAgree') {
                            let d = params.data;
                            d.mqType = 'promoterAgree';
                            d.title = params.title ? params.title : '推广员申请通过';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('promoterAgree', params.data);
                        } else if (params.type == 'promoterDisagree') {
                            let d = params.data;
                            d.mqType = 'promoterDisagree';
                            d.title = params.title ? params.title : '推广员申请被拒绝';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('promoterDisagree', params.data);
                        } else if (params.type == 'partnerAgree') {
                            let d = params.data;
                            d.mqType = 'partnerAgree';
                            d.title = params.title ? params.title : '您的个人代理申请已通过';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('promoterTips', params.data);
                        } else if (params.type == 'partnerDisagree') {
                            let d = params.data;
                            d.mqType = 'partnerDisagree';
                            d.title = params.title ? params.title : '您的个人代理申请被拒绝';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('promoterTips', params.data);
                        } else if (params.type == 'partnerCancel') {
                            let d = params.data;
                            d.mqType = 'partnerDisagree';
                            d.title = params.title ? params.title : '您的个人代理被取消';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            api.profile();
                            this.dataListener(d)
                            DeviceEventEmitter.emit('promoterTips', params.data);
                        } else if (params.type == 'newProductAgent') {
                            let d = params.data;
                            d.mqType = 'newProductAgent';
                            d.title = '您有新的货源代理申请，赶紧去处理吧';
                            if (d.role) {
                                if (d.role == 'agent') {
                                    d.title = params.title ? params.title : '成功提交货源代理申请，请耐心等待品牌厂家审核';
                                    d.content = params.body ? params.body : '';
                                } else {
                                    d.title = params.title ? params.title : '您有新的货源代理申请，赶紧去处理吧';
                                    d.content = params.body ? params.body : '';
                                }
                            }
                            d.name = '掌创人生';
                            this.dataListener(d)
                        } else if (params.type == 'productAgentAccepted') {
                            let d = params.data;
                            d.mqType = 'productAgentAccepted';
                            d.title = params.title ? params.title : '您代理的货源已审核通过';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            this.dataListener(d)
                        } else if (params.type == 'productAgentRejectedAll') {
                            let d = params.data;
                            d.mqType = 'newProductAgent';
                            d.title = '一个货源代理已取消代理';
                            if (d.role) {
                                if (d.role == 'agent') {
                                    d.title = params.title ? params.title : '您已经取消一个货源代理';
                                    d.content = params.body ? params.body : '';
                                } else {
                                    d.title = params.title ? params.title : '一个货源代理已取消代理';
                                    d.content = params.body ? params.body : '';
                                }
                            }
                            d.name = '掌创人生';
                            this.dataListener(d)
                        } else if (params.type == 'productAgentAcceptedAll') {
                            let d = params.data;
                            d.mqType = 'productAgentAcceptedAll';
                            d.title = '一键通过代理申请';
                            if (d.role) {
                                if (d.role == 'agent') {
                                    d.title = params.title ? params.title : '一键通过代理申请';
                                    d.content = params.body ? params.body : '';
                                } else {
                                    d.title = params.title ? params.title : '一键通过代理申请';
                                    d.content = params.body ? params.body : '';
                                }
                            }
                            d.name = '掌创人生';
                            this.dataListener(d)
                        } else if (params.type == 'newEvent') {
                            let d = params.data;
                            d.mqType = 'newEvent';
                            d.title = params.title ? params.title : '企业有新品商家，赶紧去观摩！';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            this.dataListener(d)
                        } else if (params.type == 'newProduct') {
                            let d = params.data;
                            d.mqType = 'newProduct';
                            d.title = params.title ? params.title : '您代理的企业有新上架的货源，赶紧去观摩！';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            this.dataListener(d)
                        } else if (params.type == 'closeProduct') {
                            let d = params.data;
                            d.mqType = 'closeProduct';
                            d.title = params.title ? params.title : '代理货源已下架！';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            this.dataListener(d)
                        } else if (params.type == 'updateProductInfo') {
                            let d = params.data;
                            d.mqType = 'updateProductInfo';
                            d.title = params.title ? params.title : '代理货源信息修改！';
                            d.content = params.body ? params.body : '';
                            d.name = '掌创人生';
                            this.dataListener(d)
                        } else if (params.type == 'msgTips') {
                            //红点转发
                            DeviceEventEmitter.emit('msgTips', params.data);
                        } else if (params.type == 'bgAudit') {
                            let d = params;
                            d.mqType = 'bgAudit';
                            d.title = params.pushType && params.pushType == 'refuse' ? '直播封面图审核未通过，直播封面改为企业头像。' : '直播间封面审核已通过';
                            d.content = null;
                            d.name = '掌创客服';
                            this.dataListener(d)
                        } else {
                            //转发其他消息
                            if (params.type) {
                                DeviceEventEmitter.emit(params.type, params.data);
                            }
                        }
                    }

                }
            } catch (e) {
            }
        }
    }

    netIMgListener = (obj) => {
        //如果打开了消息页面就不用再接受了，在当前页接受
        var scenes = api.d.scenes;
        if (scenes && scenes.length > 0) {
            for (let i = 0; i < scenes.length; i++) {
                let item = scenes[i];
                if (item.route.routeName == "PushTogether") {
                    return;
                }
            }
        }

        if (obj) {
            try {
                //判断是多数据还是单数据，单数据走原来通道，多数据展开
                if (obj.length > 1) {
                    let array = [];
                    for (let i = 0; i < obj.length; i++) {
                        let item = obj[i];
                        if (pushUtil.imNotAgain(item)) {
                            if (item.type == 0) {
                                item.mqType = "im_single";
                            } else {
                                item.mqType = "im_group";
                            }
                            array.push(item)
                        }
                    }
                    if (array.length > 1) {
                        let adata = {};
                        adata.mqType = "im_multiple";
                        adata.data = array;
                        this.dataListener(adata)
                    } else {
                        this.dataListener(array[0]);
                    }
                } else {
                    let data = obj[0];
                    if (data && data.type != null && data.type != undefined) {
                        if (pushUtil.imNotAgain(data)) {
                            if (data.type == 0) {
                                data.mqType = "im_single";
                            } else {
                                data.mqType = "im_group";
                            }
                            this.dataListener(data)
                        }
                    }
                }
            } catch (e) {
            }
        }
    }

    // android网络监听消息
    MessageEvent = (msgObj) => {
        let obj = {};
        if (msgObj && msgObj.data) {
            obj.cmdStr = msgObj.data;
            this.netMsgListener(obj);
        }
    }

    //获取到用户数据后再监听
    focusStoreLoad = () => {
        //监听socket传参数,监听消息
        if (Platform.OS === 'android') {
            this.mMessageEvent = calendarManagerEmitter.addListener('MessageEvent', this.MessageEvent);
        } else {
            netConnect.init();
            netConnect.addMSGListener(this.netMsgListener);
        }
        //this.imListerner = DeviceEventEmitter.addListener("IMPushEvent",this.netIMgListener);
        util.updateMsgSetting();
    }

    _handleAppStateChange = (e) => {
        if (AppState.currentState == "active") {
            if (this.timer) {
                clearInterval(this.timer);
                this.timer = setInterval(this.checkEmpty, 2000);
            }
        }
    }

    //定时轮询
    componentDidMount() {
        pushUtil.initIMData();
        util.updateMsgSetting();
        AppState.addEventListener('change', this._handleAppStateChange);
        this.timer = setInterval(this.checkEmpty, 10000);
        this.focusStore = DeviceEventEmitter.addListener('FocusStore', this.focusStoreLoad);
        this.onLoginSuccess = DeviceEventEmitter.addListener('onLoginSuccess', this.focusStoreLoad);
    }

    componentWillUnmount() {
        if (this.timer) {
            clearInterval(this.timer);
        }
        this.mMessageEvent && this.mMessageEvent.remove();
        this.focusStore && this.focusStore.remove();
        this.onLoginSuccess && this.onLoginSuccess.remove();
        //this.imListerner && this.imListerner.remove();
        AppState.removeEventListener('change', this._handleAppStateChange);
    }

    easeOut = () => {
        this.setState({showing: true}, () => {
            this.showing = true;
            this.beginTime = new Date().getTime();
            Animated.parallel([
                Animated.timing(this.state.top, {
                    toValue: 1,
                    duration: 400,
                    easing: Easing.out(Easing.cubic),
                    useNativeDrive: true
                }),
                Animated.timing(this.state.opacity, {
                    toValue: 1,
                    duration: 400,
                    easing: Easing.out(Easing.cubic),
                    useNativeDrive: true
                })
            ]).start();
        })
    }

    easeIn = () => {
        Animated.parallel([
            Animated.timing(this.state.top, {
                toValue: 0,
                duration: 400,
                easing: Easing.in(Easing.cubic),
                useNativeDrive: true,
            }),
            Animated.timing(this.state.opacity, {
                toValue: 0,
                duration: 400,
                easing: Easing.in(Easing.cubic),
                useNativeDrive: true,
            })
        ]).start(() => {
            //动画执行完后
            this.showing = false;
            this.setState({showing: false})
            this.removeData();
        });
    }

    //点击后也算是完成了整个流程
    touchEnd = () => {
        this.showing = false;
        this.setState({showing: false, showData: []})
        this.beginTime = null;
        this.removeData();
    }

    //点击下一条时候刷新一下起始时间
    refreshBeginTime = () => {
        this.beginTime = new Date().getTime();
    }

    touchDetail = (data) => {
        if (this.showing) {
            this.touchEnd();
            let d = data;
            pushUtil.dealRoute(d);
        }
    }


    typeView = () => {
        let view = null;
        if (this.state.typeKey) {
            let key = this.state.typeKey;
            if (key.indexOf('im_single') >= 0) {
                key = 'im_single'
            } else if (key.indexOf('im_group') >= 0) {
                key = 'im_group';
            } else if (key.indexOf('order') >= 0) {
                key = 'order';
            }
            switch (key) {
                case "im_single":
                    view =
                        <PushViewChat
                            callBack={this.touchDetail}
                            close={this.touchEnd}
                            data={this.state.showData}
                        />;
                    break;
                case "im_group":
                    view =
                        <PushViewChat
                            callBack={this.touchDetail}
                            close={this.touchEnd}
                            data={this.state.showData}
                        />;
                    break;
                case "im_multiple":
                    view =
                        <PushMultipleTips
                            callBack={this.touchDetail}
                            close={this.touchEnd}
                            data={this.state.showData}
                        />;
                    break;
                case "order":
                    view =
                        <PushViewOrder
                            callBack={this.touchDetail}
                            close={this.touchEnd}
                            data={this.state.showData}
                        />
                    break;
                default:
                    view =
                        <PushView
                            callBack={this.touchDetail}
                            close={this.touchEnd}
                            data={this.state.showData}
                        />;
                    break;
            }
        }
        return view;
    }


    render() {
        if (!this.state.showing) {
            return null
        }
        return (
            <Animated.View
                {...this._panResponder.panHandlers}
                ref={(ref) => this.refPushView = ref}
                style={
                    [{
                        top: this.state.top.interpolate({
                            inputRange: [0, 1],
                            outputRange: [-500, topHeight]
                        }), right: this.state.right.interpolate({
                            inputRange: [0, 1],
                            outputRange: [this.state.rightMove, this.state.rightMove > 0 ? 1000 : -1000]
                        }), opacity: this.state.opacity,
                        width: '100%',
                        alignItems: 'center',
                    }
                    ]}
            >
                {this.typeView()}
            </Animated.View>
        );
    }

}





