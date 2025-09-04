"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import { DeviceEventEmitter, Platform, Dimensions, NativeModules } from "react-native";

import base64 from './base64';
import crypto from './crypto';
import http from './http';
import RSAKey from './rsa-client';
import storage from './storage';
import util from './util';
import oss from './oss';

import constant from './constant';
import Client from '../client/Client';
import IndustryConstant from "../industry/IndustryConstant";
import Push from "../Push";
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive";
import netConnect from "../for_push_server/netConnect";
import configureStore from './redux/store/Store'
import { userInfoAction, merchantInfoAction, settlementSumAction, cartCountAction } from "../login/redux/action/UserInfoAction";
import Toast from "react-native-root-toast";

const NetNativeModule = NativeModules.NetNativeModule;
const store = configureStore();

//rsa key
var rsaKey = null;
//数据
var d = {
    restartTime: 0,
    mainCheck: 0,
    scenes: [],
    showLogin: false,
    showChoose: false,
    showLoginOther: false,
    loginTime: 0,
    event_hidden: constant.SERVER_NAME == 'test' ? 0 : 1,
    isCustomer: 0,
    mainHomeVideoShow: 0,
    wxPayType: "WEIXIN_APP2",
    payCodes: null,
    waitForLoading: true,
    deviceVersion: "4.0.04",
    selfMerchantName: '',
    uniqueId: '',
    ssdid: null,
    WWIDTH: Dimensions.get('window').width,
    WHEIGHT: Dimensions.get('window').height,
    actionCounter: {},
    fontDisplay: 1,
    rsa: null,
    http: null,
    user: null,
    userTagList: null,
    userTagTree: null,  //用户所有认证技能
    userTagUnselectedTree: null,
    userTagListAll: null,
    balance: 0,
    income: 0,
    bufferIncome: 0,
    token: 0,
    merchantOrderNotice: {},
    merchantInfo: {}, // 2020/6/14 商家全部信息
    merchantTagCode: null,
    isPublicTagCode: null,
    tagHomeList: null,
    tagAllList: null,
    tagUserList: null, // 所有技能
    tagMerchantList: null,
    liveTaskTagList: null,
    tagMerchantHomeList: null,
    tagMap: {},
    hotMerchantHomeList: null,
    merchantHomeList: null,
    newsHomeList: null,
    merchantDragonList: null,
    city: null,
    searchCity: null,
    cityDefault: null,
    cityList: null,

    advertList: null,
    advertMerchantList: null,
    advertProductList: null,
    search: null,
    searchClerk: null,
    searchRecords: null,
    favoriteSearchRecords: [], // 收藏历史记录
    searchHotList: null,
    selectedTag: null,
    inviteCode: null,
    shareUserCode: {},

    newMessageSystemCount: 0,
    newMessageUserCount: 0,
    newMessageBiddingCount: 0,
    newMessageCount: 0,
    MessageCount: 0,
    newTaskCount: 0,

    task_ds_active: 0,
    task_d_finished: 0,
    task_s_finished: 0,
    task_ds_matter: 0,
    merchantRedDot: null,
    taskStatus: null,
    taskStatusMap: null,
    shippingAddress01: null,
    lng: null,
    lat: null,
    location: null,

    certIdStatus: 0,
    certIdStatusAdv: 0,
    certPhoneStatus: 0,
    statusBarLast: [],
    statusBarCurrent: true,
    version: 0,
    historyCity: [],
    locationCity: null,
    wxAppId: null,
    wxInstalled: false,
    guideMainShow: true,
    guideMineShow: true,
    filterUserMap: {},
    userBgFileMap: {},

    supplyEditData: {},
    demandEditData: {},
    biddingEditData: {},
    tableEditData: {},
    newTaskTip: false,

    biddingChannelEnable: true,
    MineFavoriteUserId: null,
    GiftDetailUserId: null,
    bShowCallPoliceBg: true,
    personalWalletCutRadio: null,
    noNoticeSupplyTask: false,
    OccasionListUserDataMap: {},//场合列表头像数据

    waiting: 0, //待结余额（总）
    pending: 0, //未审核金额（总）
    paying: 0, //正在结算（总）
    settled: 0, //已结算
    bankCards: 0, //银行卡数量
    merchantBankCard: 0, //企业银行卡数量

    order_waiting: 0,
    merchant_waiting: 0,
    merchant_withdraw: 0,
    order_pending: 0,
    OutstandingOrdersIncome: 0,
    merchant_pending: 0,

    //首页热门排行
    hotMerchantHomeCountryList: [],
    hotMerchantHomeProvinceList: [],
    hotMerchantHomeLocalList: [],
    hotMerchantHomeRecommendList: [],
    hotProductHomeRecommendList: [],
    MainHomeTabProps: null,
    updateProductPriceNotRead: false,    //代理商品货源价格变化未读
    showCertificateTipsTimes: null,      //提示未上传证书的时间戳
    bShakeTipsMessage: true,            //设置消息震动提醒
    bSoundTipsMessage: true,             //设置消息声音提醒
    bHaveShowMineWalletPop: 0,          //是否显示过推广人
    MerchantClertInvateBtnY: null,       //名片邀请共享合伙人按钮Y坐标
    CategorySelectPageMerchantCode: null,    //商品分类页面商家code
    CategorySelectPageIsStaff: false,    //商品分类页面是否是自己的员工或店
    LivePushRoomSoundSettingList: [{ name: "订单音效", value: 1 }, { name: "红包音效", value: 1 }],        //主播端直播间音效设置数组 在具体页面判断 name是否相等和value是否开启
    LearningTypeData: null,
    productRemoveNotice: false,          //是否显示仓储移除通知
    mainGroupId: '',
    sessionId: null,                        //im的会话ID，用来记录当前在哪个聊天页

    showName: 1,
    showPhone: 1,
    onlyGoods: 0,
    /**
     * 吴雨村 2020/10/31
     */
    privateContent: '', // 私人定制

    liveDemandCacheList: null, //直播间点播缓存
    allMessageCount: 0,
    personalMsgTipsData: {},
    ableEditeEndTime: true,
    msgSetting: null,

    switchMode: constant.SHOPPING, // shopping 和 business 购物模式和经营模式
    videoTimeGoods: 0, //视频时长
    videoTimeNews: 0,
    videoTime: 0,
    videoUploadTime: 1,  // 一般企业
    wechatRouteStorage: null,
    esignSubmitData: null, //电子签章，提交数据缓存
    esignTimesTipPopList: null, //电子签章，弹窗出现时的时间戳数组，每个号记录一个时间戳（弹窗出现的时间），
};

exports.d = d;

var wxEnable = function () {
    let wxInstalled = Platform.OS == 'android' ? true : (Client.checkWechatInstalled ? d.wxInstalled : true);
    return wxInstalled;
    //return false;
};
exports.wxEnable = wxEnable;

/**
 * 加载数据
 * @param key
 * @param func
 */
var load = function (key, func) {
    storage.getItem(
        key,
        (error, str) => {
            let data = null;
            try {
                data = JSON.parse(str);
            } catch (e) {
            }
            d[key] = data;
            if (func) {
                func(error, data);
            }
        }
    );
};

exports.load = load;

/**
 * 加载多个数据
 * @param keys
 * @param func
 */
var loads = function (keys, func) {
    storage.getItems(
        keys,
        (error, keyValuePairs) => {
            for (let i in keyValuePairs) {
                var key = keyValuePairs[i][0];
                var str = keyValuePairs[i][1];
                let data = null;
                try {
                    data = JSON.parse(str);
                } catch (e) {
                }
                d[key] = data;
            }
            if (func) {
                func(error);
            }
        }
    );
};
exports.loads = loads;

/**
 * 保存数据
 * @param key
 * @param data json对象
 * @param func 回调方法(回调参数是否有错误, 数据)
 */
var save = function (key, data, func) {
    var saveData = '';
    if (data !== null && data !== undefined) {
        saveData = JSON.stringify(data);
    }
    storage.setItem(
        key,
        saveData,
        (error) => {
            if (error) {
                if (func) {
                    func(error, null);
                }
            } else {
                d[key] = data;
                if (func) {
                    func(error, data);
                }
            }
            if (key == 'user') {
                DeviceEventEmitter.emit('user', null);
                DeviceEventEmitter.emit('messageRefresh', null);
                DeviceEventEmitter.emit('taskRefresh', null);
            }
        }
    );
}
exports.save = save;

/**
 * 加载多个数据
 * @param keys [[key,json对象]]
 * @param func
 */
var saves = function (keyValuePairs, func) {
    var arr = [];
    for (let i in keyValuePairs) {
        var key = keyValuePairs[i][0];
        var data = keyValuePairs[i][1];
        arr.push([key, JSON.stringify(data)]);
    }
    storage.setItems(
        arr,
        (error) => {
            if (error) {
                if (func) {
                    func(error);
                }
            } else {
                var userChange = false;
                for (let i in keyValuePairs) {
                    var key = keyValuePairs[i][0];
                    var data = keyValuePairs[i][1];
                    d[key] = data;
                    if (key == 'user') {
                        userChange = true;
                    }
                }
                if (userChange) {
                    DeviceEventEmitter.emit('user', null);
                    DeviceEventEmitter.emit('messageRefresh', null);
                    DeviceEventEmitter.emit('taskRefresh', null);
                }
                if (func) {
                    func(error);
                }
            }
        }
    );
};
exports.saves = saves;

/**
 *初始化rsa
 * @param modulus
 * @param exponent
 */
var initRsa = function (modulus, exponent) {
    try {
        if (modulus && exponent) {
            rsaKey = new RSAKey();
            rsaKey.setPublic(base64.b64tohex(modulus), base64.b64tohex(exponent));
        } else {
            rsaKey = null;
        }
    } catch (e) {
        rsaKey = null;
    }
};

exports.initRsa = initRsa;

/**
 * rsa公钥
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
var rsa = function (success, error) {
    http.get(
        constant.RSA,
        {},
        (status, resultCode, message, data) => {
            //d.rsa = data;
            save('rsa', data, (err) => {
                if (err) {
                    if (error) {
                        error(500, resultCode, message, null);
                    }
                } else {
                    if (success) {
                        success(status, resultCode, message, data);
                    }
                }
            });

        },
        (status, resultCode, message, data) => {
            if (error) {
                error(500, resultCode, message, null);
            }
        }
    );
};

exports.rsa = rsa;

/**
 * rsa公钥
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
var getInit = function (success, error) {
    var params = {};
    params.platform = Platform.OS;
    params.client = Client.client;
    http.get(
        constant.INIT,
        params,
        success,
        error
    );
};
exports.getInit = getInit;

/**
 * 加密 rsa
 * @param val
 */
var encrypt = function (val) {
    if (rsaKey == null && d.rsa != null) {
        initRsa(d.rsa.modulus, d.rsa.exponent);
    }
    if (rsaKey == null) {
        return null;
    }
    return base64.hex2b64(rsaKey.encrypt(val));
};


exports.encryPt = encrypt;

var ossSts = function (success, error) {
    http.get(
        constant.OSS_STS,
        {},
        success,
        error
    );
};
exports.ossSts = ossSts;

var converInfo = function (url, success, error) {
    var params = {};
    params.srcUri = url;
    http.get(
        constant.CONVERT_INFO,
        params,
        success,
        error
    );
}
exports.converInfo = converInfo;

var dyplsInfo = function (phoneA, phoneB, outId, expiration, success, error) {
    var params = {};
    params.phoneA = encrypt(phoneA);
    params.phoneB = encrypt(phoneB);
    params.outId = outId;
    params.expiration = expiration;
    http.get(
        constant.DYLPS_INFO,
        params,
        success,
        error
    );
};

exports.dyplsInfo = function (phoneA, phoneB, outId, expiration, success, error) {
    if (rsaKey) {
        dyplsInfo(phoneA, phoneB, outId, expiration, success, error);
    } else {
        rsa(
            (status, resultCode, message, data) => {
                dyplsInfo(phoneA, phoneB, outId, expiration, success, error);
            },
            error
        );
    }
};

/**
 * url 原URL，重新解析url
 * @param url
 * @returns {*}
 */
var toUrl = function (url) {
    if (url) {
        //ios显示不出webp，所以判断是webp格式的就转为jpg
        var f = url.toLowerCase();
        if (f.endsWith(".webp") || f.indexOf(".webp?") > 0) {
            url = url + (url.lastIndexOf("?") > 0 ? "&" : "?") + "x-oss-process=image/format,jpg";
        }
        ///end
        if (url.indexOf('http') >= 0) {
            if (constant.SCHEME == 'https') {
                return url.replace("http://" + constant.DOMAIN, "https://" + constant.DOMAIN);
            }
        } else {
            return constant.HOST + url;
        }

    }
    return url;
};
/**
 * url 原URL，重新解析url
 * @param url
 * @returns {*}
 */
exports.toUrl = toUrl;

/**
 * url 原URL，重新解析url
 * @param url
 * @returns {*}
 */
exports.toSource = function (url) {
    if (url == null || url == undefined || typeof url != 'string' || url.trim().length == 0) {
        return null;
    } else {
        return { uri: toUrl(url) };
    }
};

var logoutClean = function (func, error) {
    d.balance = 0;
    d.income = 0;
    d.bufferIncome = 0;
    d.inviteCode = null;
    d.shareUserCode = {};
    d.newMessageSystemCount = 0;
    d.newMessageUserCount = 0;
    d.newMessageBiddingCount = 0;
    d.newMessageCount = 0;
    d.newTaskCount = 0;
    d.task_ds_active = 0;
    d.task_d_finished = 0;
    d.task_s_finished = 0;
    d.task_ds_matter = 0;
    d.certIdStatus = 0;
    d.certIdStatusAdv = 0;
    d.certPhoneStatus = 0;
    d.supplyEditData = {};
    d.demandEditData = {};
    d.MerchantEnterData = {};
    d.MerchantExhibitionDetailData = {};
    d.biddingEditData = {};
    d.tableEditData = {};

    d[messageType(constant.USERMESSAGE_TYPE_SYSTEM)] = [];
    d[messageType(constant.USERMESSAGE_TYPE_USER)] = [];
    d[messageType(constant.USERMESSAGE_TYPE_BIDDING)] = [];

    saves([
        ['esignSubmitData', null]
    ]);

    //清除
    if (MessagePushServiceReceive) {
        MessagePushServiceReceive.cleanAllUnRead();
    }

    //断开socket
    if (Platform.OS === 'android') {
        try {
            NetNativeModule.destInit();
        } catch (e) {
        }
    } else {
        netConnect.destInit();
    }

    DeviceEventEmitter.emit('emptyImList', null);

    //解绑推送
    Push.unbindAccount();
    if (func) {
        func(error);
    }
};

/**
 * 注销
 * @param func 回调方法(回调参数是否有错误)
 */
exports.logout = function (func, save = true) {
    var logoutUrl = constant.LOGOUT;
    let user = d.user;
    let ssdid = d.ssdid;
    let params = '';
    if (user) {
        params = params + "&principal=" + user.username;
    }
    if (ssdid) {
        params = params + "&ssdid=" + ssdid;
    }
    if (params && params.length > 0) {
        logoutUrl = logoutUrl + "?" + params.substr(1);
    }
    //清理一遍
    d.http = null;

    store.dispatch(userInfoAction(null));
    store.dispatch(merchantInfoAction(null));
    store.dispatch(cartCountAction(0));

    fetch(logoutUrl, { headers: { 'user-agent': http.USERAGENT, 'X-Requested-With': 'XMLHttpRequest' } })
        .then(function (response) {
            DeviceEventEmitter.emit('logoutClean')
            if (save) {
                rsaKey = null;
                saves([
                    ['http', null],
                    ['user', null],
                    ['userTagList', null],
                    ['userTagTree', null],
                    ['userTagListAll', null]
                ], (err) => {
                    logoutClean(func, false);
                });
            } else {
                logoutClean(func, false);
            }
        })
        .catch((error) => {
            DeviceEventEmitter.emit('logoutClean')
            if (save) {
                rsaKey = null;
                saves([
                    ['http', null],
                    ['user', null],
                    ['userTagList', null],
                    ['userTagTree', null],
                    ['userTagListAll', null]
                ], (err) => {
                    logoutClean(func, false);
                });
            } else {
                logoutClean(func, false);
            }
        });
};

/**
 * 初始化用户
 * @param key AES解密秘钥
 * @param data 用户
 */
function init(key, data, func) {
    var salt = crypto.aesDecrypt(key, data.salt);
    if (salt == null || salt.length == 0) {
        func(true);
    } else {
        var h = {};
        h.principal = data.principal;
        h.digestKey = salt;
        h.safety = data.safety;
        save('http', h, func);
    }
}

/**
 * 登录
 * @param username 用户名
 * @param password 密码
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
var login = function (username, password, success, error) {
    var key = util.random(16);
    var params = {};
    params.loginType = "mobile";
    params.username = username;
    params.password = encrypt(password);
    params.key = encrypt(key);
    http.post(
        constant.LOGIN,
        params,
        (st, re, me, da) => {
            init(
                key,
                da,
                (err) => {
                    if (!err) {
                        profile(
                            (status, resultCode, message, data) => {
                                if (success) {
                                    success(status, resultCode, message, data);
                                }
                            },
                            error,
                            da.id
                        );
                    } else {
                        error(500, 'login.error', "登录失败!", null);
                    }
                },
                false
            );
        },
        error
    );
};

/**
 * 登录
 * @param username 用户名
 * @param password 密码
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.login = function (username, password, success, error) {
    if (rsaKey) {
        login(username, password, success, error);
    } else {
        rsa(
            (status, resultCode, message, data) => {
                login(username, password, success, error);
            },
            error
        );
    }
};

/**
*获取环信登陆账号密码
*/
exports.getImAccountPassword = function (success, error) {
    var params = {};
    http.get(
        constant.HUANXIN_IM_USER_AUTH,
        params,
        success,
        error
    );
};

/**
 *群申请新消息
 */
exports.HuanXinImGroupApply = function (json, success, error) {
    var params = {};
    params.json = json;
    http.post(
        constant.HUANXIN_IM_GROUP_APPLYADD,
        params,
        success,
        error
    );
};

/**
 *获取申请消息列表
 */
exports.HuanXinImGroupApplyList = function (groupId, success, error) {
    var params = {};
    params.groupId = groupId;
    http.get(
        constant.HUANXIN_IM_GROUP_APPLYLIST,
        params,
        success,
        error
    );
};

/**
 *删除申请消息列表
 */
exports.HuanXinImGroupApplyRemove = function (groupId, id, success, error) {
    var params = {};
    params.groupId = groupId;
    params.id = id;
    http.post(
        constant.HUANXIN_IM_GROUP_APPLYREMOVE,
        params,
        success,
        error
    );
};

/**
 *删除申请消息列表 (解散群后用)
 */
exports.HuanXinImGroupApplyRemoves = function (groupId, success, error) {
    var params = {};
    params.groupId = groupId;
    http.post(
        constant.HUANXIN_IM_GROUP_APPLYREMOVES,
        params,
        success,
        error
    );
};


/**
 *获取IM用户信息
 */
exports.HuanXinImUserInfo = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.HUANXIN_IM_USER_INFO,
        params,
        success,
        error
    );
};

/**
 *获取IM登陆状态
 * userId
 */
exports.HuanXinImUserStatus = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.HUANXIN_IM_USER_STATUS,
        params,
        success,
        error
    );
};

/**
 *强制IM用户下线
 * userId
 */
exports.HuanXinImUserDisconnect = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.HUANXIN_IM_USER_DISCONNECT,
        params,
        success,
        error
    );
};

/**
 *批量获取IM用户信息
 *用户ID json
 */
exports.HuanXinImUserList = function (list, success, error) {
    var params = {};
    params.list = list;
    http.post(
        constant.HUANXIN_IM_USER_LIST,
        params,
        success,
        error
    );
};
/**
 *获取平台客服用户ID
 */
exports.HuanXinImUserGetCSID = function (success, error) {
    var params = {};
    http.get(
        constant.HUANXIN_IM_USER_GETCSID,
        params,
        success,
        error
    );
};

/**
 *获取群信息
 * 群ID groupId
 */
exports.HuanXinImGroupInfo = function (groupId, success, error) {
    var params = {};
    params.groupId = groupId;
    http.get(
        constant.HUANXIN_IM_GROUP_INFO,
        params,
        success,
        error
    );
};

/**
 *修改群
 data={
"tags":"tags"
"headimg":"url"
"type":0或1
"description":"群描述"
"name":"群名称"
"pbl":true或false
"maxusers":群组成员最大数
}
 */
exports.HuanXinImGroupUpdate = function (params, success, error) {
    http.post(
        constant.HUANXIN_IM_GROUP_UPDATE,
        params,
        success,
        error
    );
};


/**
 *获取聊天会话列表
 * post 请求参数示例
 *data=[{'id':'userId1','type':0},{'id':'groupId1','type':1}]
 */
exports.HuanXinImMsgChatlist = function (data, success, error) {
    var params = {};
    params.data = data;
    http.post(
        constant.HUANXIN_IM_MSG_CHATLIST,
        params,
        success,
        error
    );
};

/**
 *事业合伙人群成员列表
 * groupId 群id
 */
exports.HuanXinImGroupMembersList = function (groupId, success, error) {
    var params = {};
    params.groupId = groupId;
    http.get(
        constant.HUANXIN_IM_GROUP_MemberLIST,
        params,
        success,
        error
    );
};

/**
 *根据userId和商家code获取名片信息
 */
exports.merchantClerkGetClerkInfo = function (userId, merchantCode, success, error) {
    var params = {};
    params.userId = userId;
    params.merchantCode = merchantCode;
    http.get(
        constant.HUANXIN_IM_USER_CLERK_GETCLERKNFO,
        params,
        success,
        error
    );
};

/**
 *修改本人在事业合伙人群的昵称、头像
 */
exports.imGroupChangeNickName = function (json, success, error) {
    var params = {};
    params.json = json;
    http.post(
        constant.HUANXIN_IM_GROUP_CHANGENICKNAME,
        params,
        success,
        error
    );
};


/**
 *获取群组成员列表
 * groupId 群id
 */
exports.HuanXinImGroupMembers = function (groupId, success, error) {
    var params = {};
    params.groupId = groupId;
    http.get(
        constant.HUANXIN_IM_GROUP_MEMBERS,
        params,
        success,
        error
    );
};

/**
 *获取群组成员列表 //用于解决加入申请列表问题
 * groupId 群id
 * merchantCode 商家code
 */
exports.HuanXinImMerchantCodeGroupMembers = function (groupId, merchantCode, success, error) {
    var params = {};
    params.groupId = groupId;
    params.merchantCode = merchantCode;
    http.get(
        constant.HUANXIN_IM_GROUP_MEMBERS,
        params,
        success,
        error
    );
};

/**
 *禁言群组成员
 *groupId 群id
 *expire  禁言持续时间
 *ids 多个用户id，数组
 */
exports.HuanXinImGroupMuteAdd = function (groupId, ids, expire, success, error) {
    var params = {};
    params.groupId = groupId;
    params.ids = ids;
    params.expire = expire;
    http.post(
        constant.HUANXIN_IM_GROUP_MUTEADD,
        params,
        success,
        error
    );
};

/**
 *解除禁言群组成员
 *groupId 群id
 *ids 多个用户id，数组
 */
exports.HuanXinImGroupMuteRemove = function (groupId, ids, success, error) {
    var params = {};
    params.groupId = groupId;
    params.ids = ids;
    http.post(
        constant.HUANXIN_IM_GROUP_MUTEREMOVE,
        params,
        success,
        error
    );
};

/**
 *获取群组禁言成员列表
 *groupId 群id
 */
exports.HuanXinImGroupMuteList = function (groupId, success, error) {
    var params = {};
    params.groupId = groupId;
    http.get(
        constant.HUANXIN_IM_GROUP_MUTELIST,
        params,
        success,
        error
    );
};

/**
 *IM发送信息
 */
exports.huanXinImMsgSend = function (data, success, error) {
    var params = {};
    params.data = data;
    http.post(
        constant.HUANXIN_IM_MSG_SEND,
        params,
        success,
        error
    );
};

/**
 *创建群组
 "groupname":"107的群",
 "owner":"107",
 "desc":"107的群，快来加群",
 "headimg":"appimg/headimg.jpg",
 "public":true, //是否公开群
 "maxusers":200, //最大人数，默认200，最大2000
 "members_only":true, // 审核
 "allowinvites":true, // 是否允许邀请进群
 "tags":"标签1,瞎聊群"
 */
exports.huanXinImGroupCreate = function (data, success, error) {
    var params = {};
    params.data = data;
    http.post(
        constant.HUANXIN_IM_GROUP_CREATE,
        params,
        success,
        error
    );
};

/**
 * 获取加入的群列表和创建的群
 */
exports.huanXinImGroupJoinedgroups = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.HUANXIN_IM_GROUP_JOINEDGROUPS,
        params,
        success,
        error
    );
};

/**
 * 获取加入的群列表和创建的群
 */
exports.huanXinImForwardGroupJoinedgroups = function (params, success, error) {
    http.get(
        constant.HUANXIN_IM_GROUP_JOINEDGROUPS,
        params,
        success,
        error
    );
};

/**
 *  获取所有的店群聊
 */
exports.im_BranchGroups = function (groupId, userId, success, error) {
    var params = {};
    params.groupId = groupId;
    params.userId = userId;
    http.get(
        constant.HUANXIN_IM_GROUP_JOINEDGROUPS,
        params,
        success,
        error
    );
};

/**
 * 批量添加群成员
 * groupId 群id
 *ids 多个用户id，数组
 */
exports.ImGroupAddmember = function (groupId, ids, success, error) {
    var params = {};
    params.groupId = groupId;
    params.ids = ids;
    http.post(
        constant.HUANXIN_IM_GROUP_ADDMEMBER,
        params,
        success,
        error
    );
};

/**
 * 邀请单个群成员
 * groupId 群id
 *ids 多个用户id，数组
 */
exports.ImGroupAddmembedr = function (groupId, id, success, error) {
    var params = {};
    params.groupId = groupId;
    params.id = id;
    http.post(
        constant.HUANXIN_IM_GROUP_ADDMEMBERD,
        params,
        success,
        error
    );
};


/**
 *  批量添加群成员222
 * groupId 群id
 *ids 多个用户id，数组
 */
exports.ImGroupJsonAddmember = function (groupId, ids, json, success, error) {
    var params = {};
    params.groupId = groupId;
    params.ids = ids;
    params.json = json;
    http.post(
        constant.HUANXIN_IM_GROUP_ADDMEMBER,
        params,
        success,
        error
    );
};

/**
 * 批量添加群成员
 * groupId 群id
 *ids 多个用户id，数组
 */
exports.ImGroupRemovemembers = function (groupId, ids, success, error) {
    var params = {};
    params.groupId = groupId;
    params.ids = ids;
    http.post(
        constant.HUANXIN_IM_GROUP_REMOVEMEMBERS,
        params,
        success,
        error
    );
};

/**
 * 解散群聊
 * groupId 群id
 */
exports.ImGroupDelete = function (groupId, success, error) {
    var params = {};
    params.groupId = groupId;
    http.post(
        constant.HUANXIN_IM_GROUP_DELETE,
        params,
        success,
        error
    );
};

/**
 *创建聊天室
 "name":"聊天室昵称",
 "description":"描述",
 "maxusers":"人数",
 */
exports.ImCreateChatroom = function (json, success, error) {
    var params = {};
    params.json = json;
    http.post(
        constant.IM_CREATECHATROOM,
        params,
        success,
        error
    );
};

/**
 *获取推流地址
 *"chatroomId":"聊天室ID",
 */
exports.ImGetPushUrl = function (chatroomId, success, error) {
    var params = {};
    params.chatroomId = chatroomId;
    http.get(
        constant.IM_GETPUSHURL,
        params,
        success,
        error
    );
};

/**
 *获取拉流地址
 *"chatroomId":"聊天室ID",
 */
exports.ImGetPullUrl = function (chatroomId, urlType, isTra, success, error) {
    var params = {};
    params.chatroomId = chatroomId;
    params.urlType = urlType;
    params.isTra = isTra;
    http.get(
        constant.IM_GETPULLURL,
        params,
        success,
        error
    );
};

/**
 *是否关注店铺
 *"storeCode":"店铺code",
 */
exports.storeFavoritesCount = function (storeCode, success, error) {
    var params = {};
    params.storeCode = storeCode;
    http.get(
        constant.MERCHANT_STOREFAVORITESCOUNT,
        params,
        success,
        error
    );
};

/**
 *获取聊天室人数
 *"chatroomId":"聊天室ID",
 */
exports.chatroomAffiliationsCount = function (chatroomId, success, error) {
    var params = {};
    params.chatroomId = chatroomId;
    http.get(
        constant.IM_CHATROOMAFFILIATIONSCOUNT,
        params,
        success,
        error
    );
};

/**
 *  获取用户加入的聊天室俩表
 *  userId 用户ID
 */
exports.ImJoinedChatrooms = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.IM_JOINEDCHATROOMS,
        params,
        success,
        error
    );
};

/**
 *  销毁聊天室
 *  chatroomId 聊天室ID
 */
exports.ImDeleteChatroom = function (chatroomId, success, error) {
    var params = {};
    params.chatroomId = chatroomId;
    http.post(
        constant.IM_DELETECHATROOM,
        params,
        success,
        error
    );
};

/**
 *  获取聊天室状态
 *  chatroomId 聊天室ID
 */
exports.getChatroomStatus = function (chatroomId, success, error) {
    var params = {};
    params.chatroomId = chatroomId;
    http.get(
        constant.IM_GETCHAROOMSTATUS,
        params,
        success,
        error
    );
};

/**
 *  分页获取聊天室成员列表
 *  chatroomId 聊天室ID
 *  pageNum 页数
 *  pageSize 每页数据量
 */
exports.live_ChatroomMembers = function (params, success, error) {
    http.get(
        constant.IM__CHATROOMMEMBERS,
        params,
        success,
        error
    );
};

/**
 *  APP断流后更新聊天室状态
 *  chatroomId 聊天室ID
 */
exports.updateChatroomStatus = function (chatroomId, success, error) {
    var params = {};
    params.chatroomId = chatroomId;
    http.post(
        constant.IM_UPDATECHATROOMSTATUS,
        params,
        success,
        error
    );
};

/**
 *  获取聊天室详情
 *  chatroomId 聊天室ID
 */
exports.ImChatroomInfo = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.IM_CHATROOMINFO,
        params,
        success,
        error
    );
};

/**
 *  设置房间私有（公有）属性
 *  chatroomId 聊天室id
 *  isPrivate 私有时置1，公有时置0
 *  password 私有时传入密码，公有不传
 */
exports.setChatroomPrivate = function (params, success, error) {
    http.post(
        constant.SETCHATROOMPRIVATE,
        params,
        success,
        error
    );
};

/**
 *  更新聊天室描述
 *  chatroomId 聊天室id
 *  description 描述
 */
exports.updateChatroomInfo = function (params, success, error) {
    http.post(
        constant.UPDATECHATROOMINFO,
        params,
        success,
        error
    );
};

/**
 *  设置APP推流标志
 *  chatroomId 搜索字符串
 *  isApp 推流时置1，断流时置0
 */
exports.chatroomsetAppSign = function (chatroomId, isApp, success, error) {
    var params = {};
    params.chatroomId = chatroomId;
    params.isApp = isApp;
    http.post(
        constant.IM_SETAPPSIGN,
        params,
        success,
        error
    );
};

/**
 *  -根据关键字查询用户
 *  filter 搜索字符串
 *  skip 第几页（从0开始）
 *  limit 每页几条
 */
exports.chatroomSearchUser = function (params, success, error) {
    http.get(
        constant.IM_SEARCHUSER,
        params,
        success,
        error
    );
};

/**
 *  获取聊天室管理员列表
 *  chatroomId 聊天室id
 */
exports.chatroomAdminsList = function (chatroomId, success, error) {
    var params = {};
    params.chatroomId = chatroomId;
    http.get(
        constant.CHATROOMADMINSLIST,
        params,
        success,
        error
    );
};

/**
 *  添加聊天室管理员
 *  chatroomId 聊天室id
 *  userId 要添加的管理员id
 */
exports.addChatroomAdmin = function (params, success, error) {
    http.post(
        constant.ADDCHATROOMMUTEDMINS,
        params,
        success,
        error
    );
};

/**
 *  删除聊天室管理员
 *  chatroomId 聊天室id
 *  userId 要删除的管理员id
 */
exports.deleteChatroomAdmin = function (params, success, error) {
    http.post(
        constant.DELETECHATROOMMUTEDMINS,
        params,
        success,
        error
    );
};

/**
 *  获取聊天室禁言列表
 *  chatroomId 聊天室id
 */
exports.chatroomMutesList = function (chatroomId, success, error) {
    var params = {};
    params.chatroomId = chatroomId;
    http.get(
        constant.CHATROOMMUTESLIST,
        params,
        success,
        error
    );
};

/**
 *  ios隐藏
 */
exports.configVars = function (success, error) {
    var params = {};
    http.get(
        constant.CONFIGVARS,
        params,
        success,
        error
    );
};


/**
 *  添加聊天室禁言
 *  chatroomId 聊天室id
 *  ids 要添加的禁言ids
 */
exports.addChatroomMute = function (params, success, error) {
    http.post(
        constant.ADDCHATROOMMUTE,
        params,
        success,
        error
    );
};

/**
 *  删除聊天室禁言
 *  chatroomId 聊天室id
 *  ids 要删除的禁言ids
 */
exports.deleteChatroomMute = function (params, success, error) {
    http.post(
        constant.DELETECHATROOMMUTE,
        params,
        success,
        error
    );
};


/**
 * 获取我的关注店铺
 * orderBy:排序(必填)
 * catalog：分类目录（非）
 * pageUrl：路径（非）
 * title：标题（非）
 * dateBegin：开始收藏时间（非）
 * dateEnd：结束收藏时间（非）
 */
exports.getStoreFavoritesList = function (params, success, error) {
    http.get(
        constant.FAVORITES_GETSTOREFAVORITESLIST,
        params,
        success,
        error
    );
};

/**
 * 获取我的收藏列表
 * catalog：分类目录（必填）
 * pageUrl：路径（非）
 * title：标题（非）
 * dateBegin：开始收藏时间（非）
 * dateEnd：结束收藏时间（非）
 */
exports.getFavoritesList = function (params, success, error) {
    http.get(
        constant.FAVORITES_GETFAVORITESLIST,
        params,
        success,
        error
    );
};

/**
 * 关注店铺
 * catalog：分类目录（必填）
 * httpUrl：收藏完整路径（非）
 * title：标题（必填）
 * catalogName：分类目录名称（必填）
 * pageUrl：收藏路径（非）
 * storeCode：店铺编号（必填）
 */
exports.addStoreFavorites = function (params, success, error) {
    http.post(
        constant.FAVORITES_ADDSTOREFAVORITES,
        params,
        success,
        error
    );
};

/**
 * 收藏产品
 * catalog：分类目录（必填）
 * httpUrl：收藏完整路径（非）
 * title：标题（必填）
 * catalogName：分类目录名称（必填）
 * pageUrl：收藏路径（非）
 * eventCode：产品编号（必填）
 */
exports.addFavorites = function (params, success, error) {
    http.post(
        constant.FAVORITES_ADDSFAVORITES,
        params,
        success,
        error
    );
};

/**
 * 取消关注店铺
 * code:收藏编号\关注编号（必填）
 */
exports.cansoleFavorites = function (params, success, error) {
    http.post(
        constant.FAVORITES_CANSOLEFAVORITES,
        params,
        success,
        error
    );
};

/**
 * 清空收藏夹
 * favoritesType：类型 1；店铺类型 2：活动类型（必填）
 */
exports.clearFavorites = function (params, success, error) {
    http.post(
        constant.FAVORITES_CLEARFAVORITES,
        params,
        success,
        error
    );
};

/**
 * 收藏统计
 * eventCode：活动编码
 */
exports.getEventFavoritesCount = function (params, success, error) {
    http.post(
        constant.FAVORITES_EVENT_COUNT,
        params,
        success,
        error
    );
};

/**
 * 获取用户浏览记录
 * userId：用户ID（必填）
 * dateBegin：开始时间（非）
 * dateEnd：结束时间 （非）
 * title：标题（非）
 * sortUrl：短路径（非）
 * httpUrl：浏览路径（非）
 * catalog:目录（必填）
 * recordType：浏览记录类型  0：全部浏览记录   1：浏览活动页面  2：浏览产品页面（非）
 */
exports.getBrowseRecordLists = function (params, success, error) {
    http.get(
        constant.BROWSRECORD_GETBROWSERECORDLISTS,
        params,
        success,
        error
    );
};

/**
 * 清除个人一条记录
 * code：浏览足迹编号（必填）
 */
exports.delBrowRecord = function (params, success, error) {
    http.post(
        constant.BROWSRECORD_DELBROWSRECORD,
        params,
        success,
        error
    );
};

/**
 * 清空用户浏览记录
 * recordType：浏览记录类型  0：全部浏览记录   1：浏览活动页面  2：浏览产品页面（必填）
 * userId：用户ID（必填）
 */
exports.clearBrowRecord = function (params, success, error) {
    http.post(
        constant.BROWSRECORD_CLEARBROWSERECORD,
        params,
        success,
        error
    );
};



/**
 * 添加个人浏览活动页面记录
 * title：标题 （必填）
 * sortUrl：短路径（非必填）
 * eventCode：产品编号（必填）
 * catalog：目录（必填）
 * httpUrl：浏览完整路径（非)
 */
exports.addStoreBrowRecord = function (params, success, error) {
    http.post(
        constant.BROWSRECORD_ADDSTOREBROWRECORD,
        params,
        success,
        error
    );
};

/**
 *  添加个人浏览产品页面记录
 * title：标题 （必填）
 * sortUrl：短路径（必填）
 * productCode：产品编号（必填）
 * catalog：目录（非）
 * httpUrl：浏览完整路径（非）
 */
exports.addBrowRecord = function (params, success, error) {
    http.post(
        constant.BROWSRECORD_ADDBROWRECORD,
        params,
        success,
        error
    );
};

/**
 * 获取活动收藏详情
 * eventCode:活动编号
 */
exports.getEventProductInfo = function (eventCode, success, error) {
    var params = {};
    params.eventCode = eventCode;
    http.get(
        constant.EVENT_PRODUCT_INFO,
        params,
        success,
        error
    );
};


/**
 * 获取注册验证码
 * @param phone 手机号
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.registerCaptcha = function (phone, success, error) {
    var params = {};
    params.phone = phone;
    var key = util.random(16);
    captcha_client(key, constant.REGISTER_CAPTCHA_CLIENT,
        (status, resultCode, message, data) => {
            if (data) {
                var captcha = crypto.aesDecrypt(key, data);
                registerCaptcha_client(phone, captcha, success, error);
            } else {
                error(status, resultCode, message, data);
            }
        },
        error);

    // http.get(
    //     constant.REGISTER_CAPTCHA,
    //     params,
    //     success,
    //     error
    // );
};

/**
 *获取注册验证码新
 * @param phone
 * @param success
 * @param error
 */
var registerCaptcha_client = function (phone, captcha, success, error) {
    var params = {};
    params.phone = phone;
    params.captcha = captcha;
    http.post(
        constant.REGISTER_CAPTCHA_CLIENT,
        params,
        success,
        error
    );
};

/**
 * 获取手机验证码
 * @param phone 手机号
 * @param key 随机数key
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.getPhoneCaptcha = function (phone, key, success, error) {
    var params = {};
    params.phone = phone;
    params.key = key;
    var keyRadom = util.random(16);
    captcha_client(keyRadom, constant.VALID_PHONE_CAPTCHA_CLIENT,
        (status, resultCode, message, data) => {
            if (data) {
                var captcha = crypto.aesDecrypt(keyRadom, data);
                getPhoneCaptchaClient(phone, key, captcha, success, error);
            } else {
                error(status, resultCode, message, data);
            }
        },
        error);
    // http.post(
    //     constant.VALID_PHONE_CAPTCHA,
    //     params,
    //     success,
    //     error
    // );
};

/**获取手机验证码
 *
 * @param phone
 * @param key
 * @param captcha
 * @param success
 * @param error
 */
var getPhoneCaptchaClient = function (phone, key, captcha, success, error) {
    var params = {};
    params.phone = phone;
    params.key = key;
    params.captcha = captcha;
    http.post(
        constant.VALID_PHONE_CAPTCHA_CLIENT,
        params,
        success,
        error
    );
};

/**
 * 获取用户手机验证码
 * @param phone 手机号
 * @param key 随机数key
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.validateUserPhoneCaptchaClient = function (success, error) {
    var params = {};
    params.key = util.random(4);
    http.post(
        constant.VALID_USER_PHONE_CAPTCHA_CLIENT,
        params,
        success,
        error
    );
};

/**
 * 验证用户手机
 * @param phone 手机号
 * @param key 随机数key
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.validateUserPhone = function (phone, captcha, success, error) {
    var params = {};
    params.phone = phone;
    params.key = util.random(4);
    params.captcha = captcha;
    http.post(
        constant.VALID_USER_PHONE,
        params,
        success,
        error
    );
};

/**
 * 验证手机验证码
 * @param phone 手机号
 * @param key 随机数key
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.validatePhoneCaptcha = function (phone, key, captcha, success, error) {
    var params = {};
    params.phone = phone;
    params.key = key;
    params.captcha = captcha;
    http.post(
        constant.VALID_PHONE,
        params,
        success,
        error
    );
};
/**
 * 获取手机验证码
 * @param phone 手机号
 * @param key 随机数key
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.getPhoneWechatCaptcha = function (phone, key, success, error) {
    var params = {};
    params.phone = phone;
    params.key = key;
    var keyRadom = util.random(16);
    captcha_client(keyRadom, constant.VALID_PHONE_WECHAT_CAPTCHA_CLIENT,
        (status, resultCode, message, data) => {
            if (data) {
                var captcha = crypto.aesDecrypt(keyRadom, data);
                getPhoneWechatCaptcha(phone, key, captcha, success, error);
            } else {
                error(status, resultCode, message, data);
            }
        },
        error);
    // http.post(
    //     constant.VALID_PHONE_WECHAT_CAPTCHA,
    //     params,
    //     success,
    //     error
    // );
};

/**
 * Apple获取手机验证码
 * @param phone 手机号
 * @param key 随机数key
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.getApplePhoneCaptcha = function (phone, key, appleId, success, error) {
    var params = {};
    params.phone = phone;
    params.key = key;
    params.checkPhoneNotExist = false;
    params.checkPhoneBindingType = 'apple';
    params.checkPhoneBindingValue = appleId;
    var keyRadom = util.random(16);
    captcha_client(keyRadom, constant.VALID_PHONE_CAPTCHA_CLIENT,
        (status, resultCode, message, data) => {
            if (data) {
                var captcha = crypto.aesDecrypt(keyRadom, data);
                getApplePhoneCaptchaClient(phone, key, captcha, appleId, success, error);
            } else {
                error(status, resultCode, message, data);
            }
        },
        error);
};

/**
 * Apple获取手机验证码
 * @param phone
 * @param key
 * @param captcha
 * @param success
 * @param error
 */
var getApplePhoneCaptchaClient = function (phone, key, captcha, appleId, success, error) {
    var params = {};
    params.phone = phone;
    params.key = key;
    params.captcha = captcha;
    params.checkPhoneNotExist = false;
    params.checkPhoneBindingType = 'apple';
    params.checkPhoneBindingValue = appleId;
    http.post(
        constant.VALID_PHONE_CAPTCHA_CLIENT,
        params,
        success,
        error
    );
};

/**
 * Apple验证手机验证码
 * @param phone 手机号
 * @param key 随机数key
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.applePhoneCaptcha = function (phone, key, captcha, appleId, success, error) {
    var params = {};
    params.phone = phone;
    params.key = key;
    params.captcha = captcha;
    params.checkPhoneNotExist = false;
    params.checkPhoneBindingType = 'apple';
    params.checkPhoneBindingValue = appleId;
    http.post(
        constant.VALID_PHONE,
        params,
        success,
        error
    );
};

/**获取手机验证码
 * @param phone
 * @param key
 * @param captcha
 * @param success
 * @param error
 */
var getPhoneWechatCaptcha = function (phone, key, captcha, success, error) {
    var params = {};
    params.phone = phone;
    params.key = key;
    params.captcha = captcha;
    http.post(
        constant.VALID_PHONE_WECHAT_CAPTCHA,
        params,
        success,
        error
    );
};

/**
 * 获取手机验证码
 * @param phone
 * @param key
 * @param captcha
 * @param success
 * @param error
 */


exports.getPhoneWechatCaptchaClient = function (phone, key, captcha, success, error) {
    var params = {};
    params.phone = phone;
    params.key = key;
    params.captcha = captcha;
    http.post(
        constant.VALID_PHONE_WECHAT_CAPTCHA_CLIENT,
        params,
        success,
        error
    );
};

/**
 * 验证手机验证码
 * @param phone 手机号
 * @param key 随机数key
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.validatePhoneWechatCaptcha = function (phone, key, captcha, success, error) {
    var params = {};
    params.phone = phone;
    params.key = key;
    params.captcha = captcha;
    http.post(
        constant.VALID_PHONE_WECHAT,
        params,
        success,
        error
    );
};
/**
 * 注册
 * @param username 用户名
 * @param password 密码
 * @param phone 手机号
 * @param name 名称
 * @param sex 性别
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
var register = function (phone, captcha, validCaptcha, username, password, name, nickname, sex, headimg, success, error) {
    var key = util.random(16);
    var params = {};
    params.captcha = captcha;
    params.name = name;
    params.nickname = nickname;
    params.phone = phone;
    params.sex = sex;
    params.username = username;
    params.password = encrypt(password);
    params.headimg = headimg;
    params.validCaptcha = validCaptcha;
    params.key = encrypt(key);
    http.post(
        constant.REGISTER,
        params,
        (st, re, me, da) => {
            init(
                key,
                da,
                (err) => {
                    if (!err) {
                        profile(
                            (status, resultCode, message, data) => {
                                if (success) {
                                    success(status, resultCode, message, data);
                                }
                            },
                            error,
                            da.id
                        );
                    } else {
                        error(500, 'login.error', "注册失败!", null);
                    }
                },
                false
            );
        },
        error
    );
};

/**
 * 注册
 * @param username 用户名
 * @param password 密码
 * @param phone 手机号
 * @param name 名称
 * @param sex 性别
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.register = function (phone, captcha, validCaptcha, username, password, name, nickname, sex, headimg, success, error) {
    if (rsaKey) {
        register(phone, captcha, validCaptcha, username, password, name, nickname, sex, headimg, success, error);
    } else {
        rsa(
            (status, resultCode, message, data) => {
                register(phone, captcha, validCaptcha, username, password, name, nickname, sex, headimg, success, error);
            },
            error
        );
    }
};

/**
 * 修改密码
 * @param passwordo 原密码
 * @param password 新密码
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
var changePassword = function (passwordo, password, success, error) {
    var params = {};
    params.passwordo = encrypt(passwordo);
    params.password = encrypt(password);
    http.post(
        constant.AUTH_USER_PROFILE_CHANGE_PASSWORD,
        params,
        success,
        error
    );
};

/**
 * 修改密码
 * @param passwordo rsa加密原密码
 * @param password rsa加密新密码
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.changePassword = function (passwordo, password, success, error) {
    if (rsaKey) {
        changePassword(passwordo, password, success, error);
    } else {
        rsa(
            (status, resultCode, message, data) => {
                changePassword(passwordo, password, success, error);
            },
            error
        );
    }
};

/**
 * 获取本人企业数据
 */
var profileMerchant = function () {
    var params = {};
    http.get(
        constant.MERCHANT_INFO_AUDIT,
        params,
        (status, resultCode, message, data) => {
            store.dispatch(merchantInfoAction(data));
            save('merchantInfo', data)
            if (data) {
                util.getIsPublicMerchant();
                util.loadVideoConfig(data.code);
            }
        },
        null
    );
}

/**
 * 获取信息
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
var profile = function (success, error, userId) {
    var params = {};
    params.userId = userId ? userId : (d.user ? d.user.id : null);
    http.get(
        constant.PERSONAL_INFO_DETAIL,
        params,
        (status, resultCode, message, data) => {
            save('user', data, (err) => {
                if (err) {
                    if (error) {
                        error(status, resultCode, message, data);
                    }
                } else {

                    store.dispatch(userInfoAction(data));
                    //加载企业信息
                    if (data && data.merchantCode) {
                        profileMerchant();
                    } else {
                        //清除企业数据
                        store.dispatch(merchantInfoAction(null));
                        save('merchantInfo', null)
                    }
                    if (success) {
                        success(status, resultCode, message, data);
                    }
                    //刷新用户金额
                    getSettlementSum();
                    DeviceEventEmitter.emit('getUserWorkSuccess', data)
                }
            });
        },
        error
    );
};


exports.profile = profile;

/**
 * 修改信息
 * @param params 参数
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.profileEdit = function (params, success, error) {
    http.post(
        constant.AUTH_USER_PROFILE_EDIT,
        params,
        success,
        error
    );
};

/**
 * 修改信息
 * @param params 参数
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.nickNameEdit = function (nickname, success, error) {
    var params = {};
    params.nickname = nickname;
    http.post(
        constant.PERSONAL_SETNICKNAME,
        params,
        success,
        error
    );
};

/**
 * 获取重置密码验证码
 * @param phone 手机号
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.resetPasswordCaptcha = function (phone, success, error) {
    var params = {};
    params.phone = phone;
    var keyRadom = util.random(16);
    captcha_client(keyRadom, constant.AUTH_USER_PROFILE_RESET_PASSWORD_CAPTCHA_CLIENT,
        (status, resultCode, message, data) => {
            if (data) {
                var captcha = crypto.aesDecrypt(keyRadom, data);
                resetPasswordCaptchaClient(phone, captcha, success, error);
            } else {
                error(status, resultCode, message, data);
            }
        },
        error);

    // http.get(
    //     constant.AUTH_USER_PROFILE_RESET_PASSWORD_CAPTCHA,
    //     params,
    //     success,
    //     error
    // );
};

/**
 *
 * @param phone
 * @param success
 * @param error
 */
var resetPasswordCaptchaClient = function (phone, captcha, success, error) {
    var params = {};
    params.phone = phone;
    params.captcha = captcha;
    http.post(
        constant.AUTH_USER_PROFILE_RESET_PASSWORD_CAPTCHA_CLIENT,
        params,
        success,
        error
    );
};

/**
 * 重置密码
 * @param username 用户名
 * @param phone 手机号
 * @param captcha 验证码
 * @param password 密码
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
var resetPassword = function (phone, captcha, password, success, error) {
    var params = {};
    params.phone = phone;
    params.captcha = captcha;
    params.password = encrypt(password);
    http.post(
        constant.AUTH_USER_PROFILE_RESET_PASSWORD,
        params,
        success,
        error
    );
};

/**
 * 重置密码
 * @param phone 手机号
 * @param captcha 验证码
 * @param password 密码
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.resetPassword = function (phone, captcha, password, success, error) {
    if (rsaKey) {
        resetPassword(phone, captcha, password, success, error);
    } else {
        rsa(
            (status, resultCode, message, data) => {
                resetPassword(phone, captcha, password, success, error);
            },
            error
        );
    }
};

/**
 * 获取重置支付密码验证码
 * @param phone 手机号
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.resetPayPasswordCaptcha = function (success, error) {
    //var params = {};
    var keyRadom = util.random(16);
    captcha_client(keyRadom, constant.PERSONAL_PIN_RESET_CAPTCHA_CLIENT,
        (status, resultCode, message, data) => {
            if (data) {
                var captcha = crypto.aesDecrypt(keyRadom, data);
                resetPayPasswordCaptchaClient(captcha, success, error);
            } else {
                error(status, resultCode, message, data);
            }
        },
        error);
    // http.get(
    //     constant.PERSONAL_PIN_RESET_CAPTCHA,
    //     params,
    //     success,
    //     error
    // );
};

/**
 *获取重置支付密码验证码
 * @param success
 * @param error
 */
var resetPayPasswordCaptchaClient = function (captcha, success, error) {
    var params = {};
    params.captcha = captcha;
    http.post(
        constant.PERSONAL_PIN_RESET_CAPTCHA_CLIENT,
        params,
        success,
        error
    );
};

var resetPayPassword = function (captcha, pin, success, error) {
    var params = {};
    params.captcha = captcha;
    params.pin = encrypt(pin);
    http.post(
        constant.PERSONAL_PIN_RESET,
        params,
        success,
        error
    );
};

/**
 * 重置支付密码
 * @param phone 手机号
 * @param captcha 验证码
 * @param password 密码
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.resetPayPassword = function (captcha, pin, success, error) {
    if (rsaKey) {
        resetPayPassword(captcha, pin, success, error);
    } else {
        rsa(
            (status, resultCode, message, data) => {
                resetPayPassword(captcha, pin, success, error);
            },
            error
        );
    }
};

/**
 * 上传文件
 *
 * @param fileUrl 文件路径
 * @param uploadPath 上传路径
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
var uploadFile = function (fileUrl, uploadPath, success, error) {
    var params = {};
    params.fileType = "file";
    params.uploadPath = uploadPath;
    oss.upload(
        constant.UPLOAD,
        fileUrl,
        params,
        (status, resultCode, message, data) => {
            data.uri = data.url;
            if (data && data.url && !data.url.startsWith("http")) {
                if (!data.url.startsWith("/")) {
                    data.url = constant.UPLOAD_PATH + data.url;
                }
            }
            if (success) {
                success(status, resultCode, message, data);
            }
        },
        error
    );
};
exports.uploadFile = uploadFile;

var uploadFiles = function (fileUrls, desUrls, index, uploadPath, success, error) {
    uploadFile(
        fileUrls[index],
        uploadPath,
        (status, resultCode, message, data) => {
            desUrls.push(data);
            if (index == fileUrls.length - 1) {
                success(status, resultCode, message, desUrls);
            } else {
                uploadFiles(fileUrls, desUrls, index + 1, uploadPath, success, error);
            }
        },
        error);
};

/**
 * 上传文件
 * @param fileUrls 文件路径
 * @param uploadPath 上传路径
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.uploadFiles = function (fileUrls, uploadPath, success, error) {
    uploadFiles(fileUrls, [], 0, uploadPath, success, error);
};

/**
 * 上传文件到OSS
 * @param fileUrl 文件路径
 * @param uploadPath 上传路径
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
var uploadFileOss = function (fileUrl, uploadPath, success, error) {
    var params = {};
    params.fileType = "file.oss";
    params.uploadPath = uploadPath;
    oss.upload(
        constant.UPLOAD,
        fileUrl,
        params,
        (status, resultCode, message, data) => {
            data.uri = data.url;
            if (data && data.url && !data.url.startsWith("http")) {
                if (!data.url.startsWith("/")) {
                    data.url = constant.UPLOAD_PATH + data.url;
                }
            }
            if (success) {
                success(status, resultCode, message, data);
            }
        },
        error
    );
};
exports.uploadFileOss = uploadFileOss;

var uploadFileOsss = function (fileUrls, desUrls, index, uploadPath, success, error) {
    uploadFileOss(
        fileUrls[index],
        uploadPath,
        (status, resultCode, message, data) => {
            desUrls.push(data);
            if (index == fileUrls.length - 1) {
                success(status, resultCode, message, desUrls);
            } else {
                uploadFileOss(fileUrls, desUrls, index + 1, uploadPath, success, error);
            }
        },
        error);
};

/**
 * 上传文件
 * @param fileUrls 文件路径
 * @param uploadPath 上传路径
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.uploadFileOsss = function (fileUrls, uploadPath, success, error) {
    uploadFileOsss(fileUrls, [], 0, uploadPath, success, error);
};

/**
 * 上传图片
 * @param fileUrl 文件路径
 * @param uploadPath 上传路径
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
var uploadImage = function (fileUrl, uploadPath, width, height, success, error) {
    var params = {};
    params.fileType = "image";
    params.uploadPath = uploadPath;
    params.imageWidth = width;
    params.imageHeight = height;
    oss.upload(
        constant.UPLOAD,
        fileUrl,
        params,
        (status, resultCode, message, data) => {
            data.uri = data.url;
            if (data && data.url && !data.url.startsWith("http")) {
                if (!data.url.startsWith("/")) {
                    data.url = constant.UPLOAD_PATH + data.url;
                }
            }
            if (success) {
                success(status, resultCode, message, data);
            }
        },
        error
    );
};
exports.uploadImage = uploadImage;

var uploadImages = function (fileUrls, desUrls, index, uploadPath, width, height, success, error) {
    uploadImage(
        fileUrls[index],
        uploadPath,
        width, height,
        (status, resultCode, message, data) => {
            desUrls.push(data);
            if (index == fileUrls.length - 1) {
                if (success) {
                    success(status, resultCode, message, desUrls);
                }
            } else {
                uploadImages(fileUrls, desUrls, index + 1, uploadPath, width, height, success, error);
            }
        },
        error);
};

/**
 * 上传文件
 * @param fileUrls 文件路径
 * @param uploadPath 上传路径
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.uploadImages = function (fileUrls, uploadPath, width, height, success, error) {
    uploadImages(fileUrls, [], 0, uploadPath, width, height, success, error);
};

/**
 * 上传图片到OSS
 * @param fileUrl 文件路径
 * @param uploadPath 上传路径
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
var uploadImageOss = function (fileUrl, uploadPath, width, height, success, error) {
    var params = {};
    params.fileType = "image.oss";
    params.uploadPath = uploadPath;
    params.imageWidth = width;
    params.imageHeight = height;
    oss.upload(
        constant.UPLOAD,
        fileUrl,
        params,
        (status, resultCode, message, data) => {
            data.uri = data.url;
            if (data && data.url && !data.url.startsWith("http")) {
                if (!data.url.startsWith("/")) {
                    data.url = constant.UPLOAD_PATH + data.url;
                }
            }
            if (success) {
                success(status, resultCode, message, data);
            }
        },
        error
    );
};
exports.uploadImageOss = uploadImageOss;

var uploadImageOsss = function (fileUrls, desUrls, index, uploadPath, width, height, success, error) {
    uploadImageOss(
        fileUrls[index],
        uploadPath,
        width, height,
        (status, resultCode, message, data) => {
            desUrls.push(data);
            if (index == fileUrls.length - 1) {
                if (success) {
                    success(status, resultCode, message, desUrls);
                }
            } else {
                uploadImageOsss(fileUrls, desUrls, index + 1, uploadPath, width, height, success, error);
            }
        },
        error);
};

/**
 * 上传文件
 * @param fileUrls 文件路径
 * @param uploadPath 上传路径
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.uploadImageOsss = function (fileUrls, uploadPath, width, height, success, error) {
    uploadImageOsss(fileUrls, [], 0, uploadPath, width, height, success, error);
};

/**
 * 获取重置密码验证码
 * @param username 用户名
 * @param phone 手机号
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.authcPhoneCaptcha = function (phone, success, error) {
    var params = {};
    params.phone = phone;
    var keyRadom = util.random(16);
    captcha_client(keyRadom, constant.PERSONAL_CERT_CAPTCHA_CLIENT,
        (status, resultCode, message, data) => {
            if (data) {
                var captcha = crypto.aesDecrypt(keyRadom, data);
                authcPhoneCaptchaClient(phone, captcha, success, error);
            } else {
                error(status, resultCode, message, data);
            }
        },
        error);

    // http.get(
    //     constant.PERSONAL_CERT_CAPTCHA,
    //     params,
    //     success,
    //     error
    // );
};

/**
 *获取重置密码验证码
 * @param phone
 * @param captcha
 * @param success
 * @param error
 */
var authcPhoneCaptchaClient = function (phone, captcha, success, error) {
    var params = {};
    params.phone = phone;
    params.captcha = captcha;
    http.post(
        constant.PERSONAL_CERT_CAPTCHA_CLIENT,
        params,
        success,
        error
    );
};

/**
 * 验证手机号
 * @param phone 手机号
 * @param captcha 验证码
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.authcPhone = function (phone, captcha, success, error) {
    var params = {};
    params.phone = phone;
    params.captcha = captcha;
    http.post(
        constant.PERSONAL_CERT_SAVEPHONE,
        params,
        success,
        error
    );
};


/**
 *
 */
exports.personalTagList = function () {
    var params = {};
    http.get(
        constant.PERSONAL_TAG_LIST,
        params,
        (status, resultCode, message, data) => {
            save('userTagList', data, (error) => {
                DeviceEventEmitter.emit('userTagList', null);
            });
        },
        (status, resultCode, message, data) => {
            DeviceEventEmitter.emit('userTagList', null);
        }
    );
};

exports.personalTagTree = function (success, error) {
    var params = {};
    http.get(
        constant.PERSONAL_TAG_TREE,
        params,
        (status, resultCode, message, data) => {
            save('userTagTree', data, (error) => {
                DeviceEventEmitter.emit('userTagTree', null);
                if (success) {
                    success();
                }
            });
        },
        (status, resultCode, message, data) => {
            DeviceEventEmitter.emit('userTagTree', null);
            if (error) {
                error();
            }
        }
    );
};

exports.personalTagUnselectedTree = function (success, error) {
    var params = {};
    http.get(
        constant.PERSONAL_TAG_UNSELECTED_TREE,
        params,
        (status, resultCode, message, data) => {
            save('userTagUnselectedTree', data, (error) => {
                if (success) {
                    success();
                }
            });
        },
        (status, resultCode, message, data) => {
            if (error) {
                error();
            }
        }
    );
};

exports.personalTagListAll = function (success, error) {
    var params = {};
    http.get(
        constant.PERSONAL_TAG_LIST_ALL,
        params,
        (status, resultCode, message, data) => {
            save('userTagListAll', data, (error) => {
                DeviceEventEmitter.emit('userTagListAll', null);
                if (success) {
                    success();
                }
            });
        },
        (status, resultCode, message, data) => {
            DeviceEventEmitter.emit('userTagListAll', null);
            if (error) {
                error();
            }
        }
    );
};

/**
 *
 * @param codes
 * @param success
 * @param error
 */
exports.personalTagSave = function (codes, success, error) {
    var params = {};
    params.tagCodes = JSON.stringify(codes);
    http.post(
        constant.PERSONAL_TAG_SAVE,
        params,
        success,
        error
    );
};

/**
 *
 * @param codes
 * @param success
 * @param error
 */
exports.personalTagDel = function (code, success, error) {
    var params = {};
    params.tagCode = code;
    http.post(
        constant.PERSONAL_TAG_DEL,
        params,
        success,
        error
    );
};

/**
 *
 * @param codes
 * @param success
 * @param error
 */
exports.personalTagUpdateUrls = function (tagId, urls, success, error) {
    var params = {};
    params.tagId = tagId;
    params.fileUrls = JSON.stringify(urls);
    http.post(
        constant.PERSONAL_TAG_UPDATEURLS,
        params,
        success,
        error
    );
};

/**
 *获取认证信息
 */

exports.certCheck = function () {
    if (d.user) {
        this.authcCertList(d.user.id, null, (status, resultCode, message, data) => {
            var certIdStatus = 0;
            var certIdStatusAdv = 0;
            var certPhoneStatus = 0;
            for (var i = 0; i < data.length; i++) {
                let item = data[i];
                if (item.type == "id_card") {
                    if (item.status == 2 || item.status == 3) {
                        certIdStatus = 1;
                    } else {
                        certIdStatus = 0;
                    }
                } else if (item.type == "id_card_adv") {
                    if (item.status == 2 || item.status == 3) {
                        certIdStatusAdv = 1;
                    } else {
                        certIdStatusAdv = 0;
                    }
                } else if (item.type == "phone") {
                    if (item.status == 2) {
                        certPhoneStatus = 1;
                        d.certPhoneStatus = 1;
                    } else {
                        certPhoneStatus = 0;
                        d.certPhoneStatus = 0;
                    }
                }
            }
            if (d.user.phone) {
                certPhoneStatus = 1;
                d.certPhoneStatus = 1;
            }



            if (certPhoneStatus == 0) {
                this.authcCertFind(null, "phone", (status, resultCode, message, data) => {
                    if (data != null) {
                        if (data.status == 2 && d.user && data.url && data.url == d.user.phone && data.url > 0) {
                            certPhoneStatus = 1;
                            d.certPhoneStatus = 1;
                        }
                    } else {
                        if (d.user.phone && d.user.phone.length > 0) {
                            certPhoneStatus = 1;
                            d.certPhoneStatus = 1;
                        }
                    }
                }, (status, resultCode, message, data) => {

                });
            }
            var sl = [['certIdStatus', certIdStatus], ['certIdStatusAdv', certIdStatusAdv], ['certPhoneStatus', certPhoneStatus]];
            saves(sl, (err) => {
                if (err) {
                } else {
                }
            });

        }, (status, resultCode, message, data) => {
        });
    } else {
        d.certIdStatus = 0;
        d.certIdStatusAdv = 0;
        d.certPhoneStatus = 0;
    }

}


/**
 * 验证是否获取到了微信ID,用于分享
 * @param success
 * @param error
 */
exports.checkWxAppId = (success, error) => {
    if (d.wxAppId == null || d.wxAppId == undefined) {
        this.wechatParams('app', (status, resultCode, message, data) => {
            if (data && data.appId) {
                d.wxAppId = data.appId;
                success();
                this.save('wxAppId', data.appId, (error) => {
                });
            } else {
                error(status, resultCode, message, data);
            }
        }, error);
    } else {
        success();
    }
};
/**
 * 获取认证列表
 * @param name 城市名
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.authcCertList = function (userId, type, success, error) {
    if (!userId) return;
    var params = {};
    params.userId = userId;
    params.type = type;
    http.get(
        constant.PERSONAL_CERT_LIST,
        params,
        success,
        error
    );
};

/**
 * 获取认证信息
 * @param name 城市名
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.authcCertFind = function (userId, type, success, error) {
    var params = {};
    if (userId) {
        params.userId = userId;
    }
    params.type = type;
    http.get(
        constant.PERSONAL_CERT_FIND,
        params,
        success,
        error
    );
};

/**
 * 验证手机号
 * @param idcard 身份证号
 * @param frontUrl 正面照
 * @param afterUrl 反面照
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.authcIdcard = function (headUrl, frontUrl, afterUrl, success, error) {
    var params = {};
    var urls = [];
    urls.push(headUrl);
    urls.push(frontUrl);
    urls.push(afterUrl);
    params.fileUrls = JSON.stringify(urls);
    http.post(
        constant.PERSONAL_CERT_SAVEIDCARD,
        params,
        success,
        error
    );
};
exports.authcIdcardAdv = function (headUrl, frontUrl, afterUrl, videoUrl, success, error) {
    var params = {};
    var urls = [];
    urls.push(headUrl);
    urls.push(frontUrl);
    urls.push(afterUrl);
    urls.push(videoUrl);
    params.fileUrls = JSON.stringify(urls);
    http.post(
        constant.PERSONAL_CERT_SAVEIDCARD_ADV,
        params,
        success,
        error
    );
};

/**
 * 获取城市信息
 * @param name 城市名
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.city = function (name, success, error) {
    //因为不知道哪个地方传的字符串Unknown 所以限制上传 Unknown 字符串
    if (name == 'Unknown') {
        if (d.city && d.city.name && d.city.name != 'Unknown') {
            console.warn('城市名:' + name + ' 默认定位:' + d.city.name);
            name = d.city.name;
        } else {
            if (error) {
                console.warn('城市名:' + name);
                error('', '', '', null);
            }
            return;
        }
    }

    var params = {};
    params.city = name;
    http.get(
        constant.CITY,
        params,
        success,
        error
    );
};

/**
 * 获取城市列表
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.cityDefault = function (success, error) {
    http.get(
        constant.CITY_DEFAULT,
        {},
        (status, resultCode, message, data) => {
            save('cityDefault', data, (err) => {
                if (err) {
                    if (error) {
                        error(500, resultCode, message, null);
                    }
                } else {
                    if (success) {
                        success(status, resultCode, message, data);
                    }
                }
            });
        },
        error
    );
};

/**
 * 获取城市列表
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.provinceList = function (pcode, success, error) {
    var params = {};
    params.pcode = pcode;
    http.get(
        constant.CITY_LIST,
        params,
        success,
        error
    );
};

/**
 * 获取城市列表
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.cityList = function (success, error) {
    http.get(
        constant.CITY_CHILDREN,
        {},
        (status, resultCode, message, data) => {
            save('cityList', data, (err) => {
                if (err) {
                    if (error) {
                        error(500, resultCode, message, null);
                    }
                } else {
                    if (success) {
                        success(status, resultCode, message, data);
                    }
                }
            });
        },
        error
    );
};

/**
 * 获取广告信息
 * @param cityId 城市Id
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.advert = function (cityId, success, error) {
    var params = {};
    params.cityId = cityId;
    http.get(
        constant.ADVERT_URL,
        params,
        success,
        error
    );
};

/**
 * 获取商家广告信息
 * @param cityId 城市Id
 * @param success 成功回调方法
 * @param error 失败回调方法
 */

exports.advertMerchant = function (cityId, channel, success, error) {
    var params = {};
    params.cityId = cityId;
    params.channel = channel;
    http.get(
        constant.ADVERT_URL,
        params,
        success,
        error
    );
};

/**
 * 获取企业信息
 * @param locationId 企业Id
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.location = function (locationId, success, error) {
    var params = {};
    params.locationId = locationId;
    http.get(
        constant.LOCATION,
        params,
        success,
        error
    );
};
/**
 * 获取企业列表
 * @param cityId 城市ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.locationList = function (cityId, success, error) {
    var params = {};
    params.cityId = cityId;
    http.get(
        constant.LOCATION_LIST,
        params,
        success,
        error
    );
};


/**
 * 获取企业列表
 * @param cityId 城市ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.locationPage = function (cityId, filter, pageIndex, pageLimit, success, error) {
    var params = {};
    params.cityId = cityId;
    params.searchValue = filter;
    params.pageIndex = pageIndex;
    params.pageLimit = pageLimit;
    http.get(
        constant.LOCATION_PAGE,
        params,
        success,
        error
    );
};

/**
 * 获取直播列表
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingChannelEnable = function (success, error) {
    var params = {};
    params.platform = Platform.OS;
    params.client = Client.client;
    http.get(
        constant.TASK_BIDDINGCHANNEL_ENABLE,
        params,
        success,
        error
    );
};

/**
 * 获取直播列表
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingChannelAttend = function (channelId) {
    var params = {};
    params.channelId = channelId;
    http.post(
        constant.TASK_BIDDINGCHANNEL_ATTEND,
        params,
        null,
        null
    );
};

/**
 * 获取直播列表
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingChannelPage = function (tags, filter, keyword, pageIndex, pageLimit, success, error) {
    var params = {};
    params.tags = tags;
    params.searchValue = filter;
    params.keyword = keyword;
    params.pageIndex = pageIndex;
    params.pageLimit = pageLimit;
    http.get(
        constant.TASK_BIDDINGCHANNEL_PAGE,
        params,
        success,
        error
    );
};

/**
 * 获取直播列表
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingChannelMyActiveList = function (success, error) {
    http.get(
        constant.TASK_BIDDINGCHANNEL_MYACTIVELIST,
        {},
        success,
        error
    );
};

/**
 * 获取直播列表
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingChannelMyFinishList = function (success, error) {
    http.get(
        constant.TASK_BIDDINGCHANNEL_MYFINISHLIST,
        {},
        success,
        error
    );
};

/**
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingChannelNew = function (params, success, error) {
    http.post(
        constant.TASK_BIDDINGCHANNEL_NEW,
        params,
        success,
        error
    );
};

/**
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingChannelInfo = function (channelId, success, error) {
    var params = {};
    params.channelId = channelId;
    http.get(
        constant.TASK_BIDDINGCHANNEL_INFO,
        params,
        success,
        error
    );
};

/**
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingChannelCancel = function (channelId, success, error) {
    var params = {};
    params.channelId = channelId;
    http.post(
        constant.TASK_BIDDINGCHANNEL_CANCEL,
        params,
        success,
        error
    );
};

/**
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingChannelUpdate = function (params, success, error) {
    http.post(
        constant.TASK_BIDDINGCHANNEL_UPDATE,
        params,
        success,
        error
    );
};

/**
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingChannelPlaceBidList = function (channelId, limit, success, error) {
    var params = {};
    params.channelId = channelId;
    params.limit = limit;
    http.get(
        constant.TASK_BIDDINGCHANNEL_PLACEBIDLIST,
        params,
        success,
        error
    );
};

/**
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingChannelPlaceBid = function (channelId, price, success, error) {
    var params = {};
    params.channelId = channelId;
    params.price = price;
    http.post(
        constant.TASK_BIDDINGCHANNEL_PLACEBID,
        params,
        success,
        error
    );
};

/**
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingChannelCancelPlaceBid = function (channelId, success, error) {
    var params = {};
    params.channelId = channelId;
    http.post(
        constant.TASK_BIDDINGCHANNEL_CANCELPLACEBID,
        params,
        success,
        error
    );
};

/**
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingChannelClose = function (channelId, success, error) {
    var params = {};
    params.channelId = channelId;
    http.post(
        constant.TASK_BIDDINGCHANNEL_CLOSE,
        params,
        success,
        error
    );
};

/**
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingTaskSubmit = function (params, success, error) {
    http.post(
        constant.TASK_BIDDINTASK_SUBMIT,
        params,
        success,
        error
    );
};

/**
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingTaskInfo = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.get(
        constant.TASK_BIDDINTASK_INFO,
        params,
        success,
        error
    );
};

/**
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingTaskCheckTask = function (taskId, accept, reply, success, error) {
    var params = {};
    params.taskId = taskId;
    params.accept = accept;
    params.reply = reply;
    http.post(
        constant.TASK_BIDDINTASK_CHECKTASK,
        params,
        success,
        error
    );
};

/**
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingTaskFinishTask = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.post(
        constant.TASK_BIDDINTASK_FINISHTASK,
        params,
        success,
        error
    );
};
/**
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingTaskSupplyArrive = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.post(
        constant.TASK_BIDDINTASK_SUPPLYARRIVE,
        params,
        success,
        error
    );
};

/**
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingTaskSupplyFinish = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.post(
        constant.TASK_BIDDINTASK_SUPPLYFINISH,
        params,
        success,
        error
    );
};

/**
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingTaskStartTask = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.post(
        constant.TASK_BIDDINTASK_STARTTASK,
        params,
        success,
        error
    );
};



/**
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingTaskCancelTask = function (taskId, reason, fileUrls, success, error) {
    var params = {};
    params.taskId = taskId;
    params.reason = reason;
    params.fileUrls = fileUrls;
    http.post(
        constant.TASK_BIDDINTASK_CANCELTASK,
        params,
        success,
        error
    );
};

/**
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingTaskCancelTaskTakeOff = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.post(
        constant.TASK_BIDDINTASK_CANCELTASKTAKEOFF,
        params,
        success,
        error
    );
};

/**
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingTopPlaceList = function (channelId, top, success, error) {
    var params = {};
    params.channelId = channelId;
    params.top = top;
    http.get(
        constant.TASK_BIDDINGCHANNEL_TOPPLACELIST,
        params,
        success,
        error
    );
};


/**
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingMyTopPlace = function (channelId, success, error) {
    var params = {};
    params.channelId = channelId;
    http.get(
        constant.TASK_BIDDINGCHANNEL_MYTOP,
        params,
        success,
        error
    );
};

/**
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingMyPayList = function (success, error) {
    var params = {};
    http.get(
        constant.TASK_BIDDINGCHANNEL_MYPAYLIST,
        params,
        success,
        error
    );
};

/**
 * 更改个人简介
 * @param intro 简介
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalIntro = function (intro, success, error) {
    var params = {};
    params.intro = intro;
    http.post(
        constant.PERSONAL_INTRO,
        params,
        success,
        error
    );
};

/**
 * 更改个人关注
 * @param intro 简介
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalFollowCount = function (success, error) {
    var params = {};
    http.get(
        constant.PERSONAL_FOLLOWCOUNT,
        params,
        success,
        error
    );
};

/**
 * 点赞
 * @param intro 简介
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalLike = function (relationId, type, success, error) {
    if (d.user == null) {
        if (error) {
            error(401, 'auth.login.required', 'auth.login.required', null);
        }
        return;
    }
    var params = {};
    params.type = type;
    params.relationId = relationId;
    http.post(
        constant.PERSONAL_LIKE,
        params,
        success,
        error
    );
};

/**
 * 取消点赞
 * @param intro 简介
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalUnLike = function (relationId, type, success, error) {
    var params = {};
    params.type = type;
    params.relationId = relationId;
    http.post(
        constant.PERSONAL_UNLIKE,
        params,
        success,
        error
    );
};

/**
 * 是否点赞
 * @param intro 简介
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalIsLike = function (relationId, type, success, error) {
    var params = {};
    params.type = type;
    params.relationId = relationId;

    http.get(
        constant.PERSONAL_ISLIKE,
        params,
        success,
        error
    );
};

//点赞列表分页
exports.personalLikesPage = function (type, index, limit, success, error) {
    var params = {};
    params.type = type;
    params.pageIndex = index;
    params.pageLimit = limit;
    http.get(
        constant.PERSONAL_LIKESPAGE,
        params,
        success,
        error
    );
};

//点赞列表
exports.personalLikes = function (type, skip, limit, success, error) {
    var params = {};
    params.type = type;
    params.skip = skip;
    params.limit = limit;
    http.get(
        constant.PERSONAL_LIKES,
        params,
        success,
        error
    );
};


/**
 * 商家动态点赞
 * @param intro 简介
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.MerchantLike = function (relationId, type, success, error) {
    var params = {};
    params.type = type;
    params.relationId = relationId;
    http.post(
        constant.PERSONAL_MERCHANT_LIKE,
        params,
        success,
        error
    );
};
/**
 * 商家动态取消点赞
 * @param intro 简介
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.MerchantUnLike = function (relationId, type, success, error) {
    var params = {};
    params.type = type;
    params.relationId = relationId;
    http.post(
        constant.PERSONAL_MERCHANT_UNLIKE,
        params,
        success,
        error
    );
};
/**
 * 商家动态点赞数量
 * @param intro 简介
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.MerchantLikeCheck = function (relationId, type, success, error) {
    var params = {};
    params.type = type;
    params.relationId = relationId;
    http.get(
        constant.PERSONAL_MERCHANT_LIKE_CHECK,
        params,
        success,
        error
    );
};
/**
 * 更改邀请码
 * @param intro 简介
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalSetInviteCode = function (code, success, error) {
    var params = {};
    params.inviteCode = code;
    http.post(
        constant.PERSONAL_SETINVITECODE,
        params,
        success,
        error
    );
};



/**
 * 更改背景
 * @param intro 简介
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalSetBackgroundUrls = function (urls, success, error) {
    var params = {};
    params.fileUrls = JSON.stringify(urls);
    http.post(
        constant.PERSONAL_SETBACKGROUNDURLS,
        params,
        success,
        error
    );
};

/**
 * 获取个人快照
 * @param userId 用户ID
 * @param demandTaskRequired
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalSnap = function (userId, demandTaskRequired, success, error) {
    var params = {};
    params.userId = userId;
    params.demandTaskRequired = demandTaskRequired;
    http.get(
        constant.PERSONAL_SNAP,
        params,
        success,
        error
    );
};

/**
 * 获取个人信息
 * @param userId 用户ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalInfo = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.PERSONAL_INFO,
        params,
        success,
        error
    );
};

/**
 * 获取个人信息
 * @param userId 用户ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalInfoAsync = function (params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.PERSONAL_INFO,
            params,
            (status, resultCode, message, data) => {
                resolve({ status, resultCode, message, data, success: true })
            },
            (status, resultCode, message, data) => {
                resolve({ status, resultCode, message, data, success: false })
            }
        )
    })
};

/**
 * 设置城市
 * @param cityId 城市ID
 */
var personalSetLocation = function (cityId, lng, lat, locationName, locationAddr) {
    var params = {};
    params.cityId = cityId;
    params.lng = lng;
    params.lat = lat;
    params.locationName = locationName;
    params.locationAddr = locationAddr;
    http.post(
        constant.PERSONAL_SET_LOCATION,
        params,
        null,
        null
    );
};
exports.personalSetLocation = personalSetLocation;

/**
 * 获取提现扣除分成比例
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalWalletCutRatio = function (success, error) {
    var params = {};
    http.get(
        constant.PERSONAL_WALLET_CUTRATIO,
        params,
        (status, resultCode, message, data) => {
            d.personalWalletCutRadio = data;
            if (success) {
                success(status, resultCode, message, data);
            }
        },
        error
    );
};

/**
 * 获取个人余额
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalWalletBalance = function (success, error) {
    http.get(
        constant.PERSONAL_WALLET_BALANCE,
        {},
        (status, resultCode, message, data) => {
            var balance = data.balance;
            var income = data.income;
            var bufferIncome = data.bufferIncome;
            var token = data.token;
            if (!balance) {
                balance = 0;
            }
            if (!income) {
                income = 0;
            }
            if (!bufferIncome) {
                bufferIncome = 0;
            }
            if (!token) {
                token = 0;
            }
            var sl = [['balance', balance], ['income', income], ['bufferIncome', bufferIncome], ['token', token]];
            saves(sl, (err) => {
                if (err) {
                    if (error) {
                        error(status, resultCode, message, balance);
                    }
                } else {
                    if (success) {
                        success(status, resultCode, message, balance);
                    }
                }
            });
        },
        error
    );
};

/**
 * 充值
 * @param value 金额
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalWalletAlipayUserInfo = function (auth_code, success, error) {
    var params = {};
    params.auth_code = auth_code;
    http.post(
        constant.PERSONAL_WALLET_ALIPAY_USERINFO,
        params,
        success,
        error
    );
};

/**
 * 充值
 * @param value 金额
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalWalletAlipayAuthc = function (success, error) {
    var params = {};
    http.post(
        constant.PERSONAL_WALLET_ALIPAY_AUTHC,
        params,
        success,
        error
    );
};
/**
 * 充值
 * @param value 金额
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalWalletAlipay = function (subject, body, totalAmount, success, error) {
    var params = {};
    params.body = body;
    params.subject = subject;
    params.totalAmount = totalAmount;
    http.post(
        constant.PERSONAL_WALLET_ALIPAY,
        params,
        success,
        error
    );
};


/**
 * 充值
 * @param value 金额
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalWalletAlipayTest = function (subject, body, totalAmount, success, error) {
    var params = {};
    params.productName = "test";
    params.productDesc = "test";
    params.amount = 10;
    http.post(
        "https://www.vicpalm.com/weclubbing/remote/joinpay/unipay_alipayapp",
        params,
        success,
        error
    );
};

/**
 * 充值
 * @param value 金额
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalWalletWechatParams = function (success, error) {
    var params = {};
    http.post(
        constant.PERSONAL_WALLET_WECHAT_PARAMS,
        params,
        success,
        error
    );
};

/**
 * 充值
 * @param value 金额
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalWalletWechatAuthc = function (code, success, error) {
    var params = {};
    params.code = code;
    http.post(
        constant.PERSONAL_WALLET_WECHAT_AUTHC,
        params,
        success,
        error
    );
};

/**
 * 充值
 * @param value 金额
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalWalletWechat = function (subject, body, totalAmount, success, error) {
    var params = {};
    params.body = body;
    params.subject = subject;
    params.totalAmount = totalAmount;
    http.post(
        constant.PERSONAL_WALLET_WECHAT,
        params,
        success,
        error
    );
};

/**
 * 充值
 * @param value 金额
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalWalletWechatTest = function (subject, body, totalAmount, success, error) {
    var params = {};
    params.productName = "test";
    params.productDesc = "test";
    params.amount = 10;
    http.post(
        "https://www.vicpalm.com/weclubbing/remote/joinpay/unipay_wechatapp",
        params,
        success,
        error
    );
};

/**
 * 支付回调
 * @param tradingCode
 * @param tradeno
 * @param payType
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalWalletPaySuccess = function (tradingCode, tradeno, payType, success, error) {
    var params = {};
    params.tradingCode = tradingCode;
    params.tradeno = tradeno;
    params.payType = payType;
    http.post(
        constant.PERSONAL_WALLET_PAYSUCCESS,
        params,
        success,
        error
    );
};

/**
 * 交易记录
 * @param startTime 开始时间
 * @param endTime 结束时间
 * @param pageIndex 页码
 * @param pageLimit 每页多少条
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalWalletTrading = function (type, startTime, endTime, pageIndex, pageLimit, success, error) {
    var params = {};
    params.type = type;
    params.startTime = startTime;
    params.endTime = endTime;
    params.pageIndex = pageIndex;
    params.pageLimit = pageLimit;
    http.get(
        constant.PERSONAL_WALLET_TRADING,
        params,
        success,
        error
    );
};


/**
 * 交易记录
 * @param startTime 开始时间
 * @param endTime 结束时间
 * @param pageIndex 页码
 * @param pageLimit 每页多少条
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalWalletTradingWait = function (status, type, startTime, endTime, pageIndex, pageLimit, success, error) {
    var params = {};
    params.type = type;
    params.status = status;
    params.startTime = startTime;
    params.endTime = endTime;
    params.pageIndex = pageIndex;
    params.pageLimit = pageLimit;
    http.get(
        constant.PERSONAL_WALLET_TRADING,
        params,
        success,
        error
    );
};

/**
 * 隐藏交易记录
 * @param startTime 交易时间
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalWalletHideTrading = function (tradingId, success, error) {
    var params = {};
    params.tradingId = tradingId;
    http.post(
        constant.PERSONAL_WALLET_HIDETRADING,
        params,
        success,
        error
    );
};

/**
 * 隐藏交易记录s
 * @param startTime 交易时间
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalWalletHideTradings = function (tradingIds, success, error) {
    var params = {};
    params.tradingIds = JSON.stringify(tradingIds);
    http.post(
        constant.PERSONAL_WALLET_HIDETRADINGS,
        params,
        success,
        error
    );
};

exports.personalWalletCheckBeforeTrading = function (totalFee, success, error) {
    var params = {};
    params.totalFee = totalFee;
    http.post(
        constant.PERSONAL_WALLET_CHECKBEFORETRADING,
        params,
        success,
        error
    );
};

exports.personalWalletAccounts = function (success, error) {
    var params = {};
    http.get(
        constant.PERSONAL_WALLET_PAYACCOUNTS,
        params,
        success,
        error
    );
};

var personalWalletTokenRecharge = function (balanceAmount, tokenAmount, pin, success, error) {
    var params = {};
    params.balanceAmount = balanceAmount;
    params.tokenAmount = tokenAmount;
    params.pin = encrypt(pin);
    http.post(
        constant.PERSONAL_WALLET_TOKENRECHARGE,
        params,
        success,
        error
    );
};

exports.personalWalletTokenRecharge = function (balanceAmount, tokenAmount, pin, success, error) {
    if (rsaKey) {
        personalWalletTokenRecharge(balanceAmount, tokenAmount, pin, success, error);
    } else {
        rsa(
            (status, resultCode, message, data) => {
                personalWalletTokenRecharge(balanceAmount, tokenAmount, pin, success, error);
            },
            error
        );
    }
};

exports.personalWalletInsertAccount = function (type, account, name, success, error) {
    var params = {};
    params.type = type;
    params.account = account;
    params.name = name;
    http.post(
        constant.PERSONAL_WALLET_INSERTACCOUNT,
        params,
        success,
        error
    );
};

exports.personalWalletDeleteAccount = function (id, success, error) {
    var params = {};
    params.id = id;
    http.post(
        constant.PERSONAL_WALLET_DELETEACCOUNT,
        params,
        success,
        error
    );
};

exports.taskSupplyGetReady = function (totalFee, success, error) {
    var params = {};
    params.totalFee = totalFee;
    http.post(
        constant.TASK_SUPPLYTASK_GETREADY,
        params,
        success,
        error
    );
};

exports.taskTableGetReady = function (totalFee, success, error) {
    var params = {};
    params.totalFee = totalFee;
    http.post(
        constant.TASK_TABLETASK_GETREADY,
        params,
        success,
        error
    );
};

exports.taskDemandGetReady = function (totalFee, success, error) {
    var params = {};
    params.totalFee = totalFee;
    http.post(
        constant.TASK_DEMANDTASK_GETREADY,
        params,
        success,
        error
    );
};

exports.taskDemandSubTasks = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.get(
        constant.TASK_DEMANDTASK_SUBTASKS,
        params,
        success,
        error
    );
};

var personalSetPin = function (oldPin, newPin, success, error) {
    var params = {};
    params.oldPin = null;
    params.newPin = null;
    if (oldPin !== null) {
        params.oldPin = encrypt(oldPin);
    }
    if (newPin !== null) {
        params.newPin = encrypt(newPin);
    }
    http.post(
        constant.PERSONAL_SETPIN,
        params,
        success,
        error
    );
};

exports.personalSetPin = function (oldPin, newPin, success, error) {
    if (rsaKey) {
        personalSetPin(oldPin, newPin, success, error);
    } else {
        rsa(
            (status, resultCode, message, data) => {
                personalSetPin(oldPin, newPin, success, error);
            },
            error
        );
    }
};

exports.personalHavePin = function (success, error) {
    var params = {};
    http.post(
        constant.PERSONAL_HAVEPIN,
        params,
        success,
        error
    );
};

var personalCheckPin = function (pin, success, error) {
    var params = {};
    params.pin = null;
    if (pin !== null) {
        params.pin = encrypt(pin);
    }
    http.post(
        constant.PERSONAL_CHECKPIN,
        params,
        (status, resultCode, message, data) => {
            if (success) {
                success(status, resultCode, pin, message, data);
            }
        },
        error
    );
};

exports.personalCheckPin = function (pin, success, error) {
    if (rsaKey) {
        personalCheckPin(pin, success, error);
    } else {
        rsa(
            (status, resultCode, message, data) => {
                personalCheckPin(pin, success, error);
            },
            error
        );
    }
};

var personalWalletWithdraw = function (pin, amountType, payAccountId, amount, success, error) {
    var params = {};
    params.payAccountId = payAccountId;
    params.amount = amount;
    params.amountType = amountType;
    params.pin = encrypt(pin);
    http.post(
        constant.PERSONAL_WALLET_WITHDRAW,
        params,
        success,
        error
    );
};

exports.personalWalletWithdraw = function (pin, amountType, payAccountId, amount, success, error) {
    if (rsaKey) {
        personalWalletWithdraw(pin, amountType, payAccountId, amount, success, error);
    } else {
        rsa(
            (status, resultCode, message, data) => {
                personalWalletWithdraw(pin, amountType, payAccountId, amount, success, error);
            },
            error
        );
    }
};

exports.personalFollowList = function (userId, skip, limit, success, error) {
    var params = {};
    params.userId = userId;
    params.skip = skip;
    params.limit = limit;
    http.get(
        constant.PERSONAL_FOLLOWLIST,
        params,
        success,
        error
    );
};

exports.personalFollowers = function (userId, skip, limit, success, error) {
    var params = {};
    params.userId = userId
    params.skip = skip;
    params.limit = limit;
    http.get(
        constant.PERSONAL_FOLLOWERS,
        params,
        success,
        error
    );
};

exports.personalFollowInfo = function (relationId, success, error) {
    var params = {};
    params.relationId = relationId;
    http.get(
        constant.PERSONAL_FOLLOWINFO,
        params,
        success,
        error
    );
};

exports.personalFollow = function (relationId, success, error) {
    var params = {};
    params.relationId = relationId;
    http.post(
        constant.PERSONAL_FOLLOW,
        params,
        success,
        error
    );
};

exports.personalUnfollow = function (relationId, success, error) {
    var params = {};
    params.relationId = relationId;
    http.post(
        constant.PERSONAL_UNFOLLOW,
        params,
        success,
        error
    );
};

exports.getGiftList = function (skip, limit, success, error) {
    var params = {};
    params.skip = skip;
    params.limit = limit;
    http.get(
        constant.GIFT_LIST,
        params,
        success,
        error
    );
};

/**
 * 直播送礼物
 * @param params
 * @param success
 * @param error
 */
exports.live_gift = function (params, success, error) {
    let url = constant.GIFT_LIVE_GIFT;
    if (constant.PAY_OFF == "test") {
        url = constant.GIFT_LIVE_GIFT_TEST;
    }
    http.post(
        url,
        params,
        success,
        error
    );
};

exports.getGiftHistoryPage = function (fromUserId, toUserId, index, limit, success, error) {
    var params = {};
    params.fromUserId = fromUserId;
    params.toUserId = toUserId;
    params.pageIndex = index;
    params.pageLimit = limit;
    http.get(
        constant.GIFT_HISTORYPAGE,
        params,
        success,
        error
    );
};

exports.postDoGift = function (toUserId, giftCode, success, error) {
    var params = {};
    params.toUserId = toUserId;
    params.giftCode = giftCode;
    http.post(
        constant.GIFT_DOGIFT,
        params,
        success,
        error
    );
};

exports.getGiftNumCount = function (fromUserId, toUserId, startDT, endDT, success, error) {
    var params = {};
    params.fromUserId = fromUserId;
    params.toUserId = toUserId;
    params.startDT = startDT;
    params.endDT = endDT;
    http.get(
        constant.GIFT_NUMCOUNT,
        params,
        success,
        error
    );
};

exports.getGiftToPriceCount = function (toUserId, startDT, endDT, success, error) {
    var params = {};
    params.toUserId = toUserId;
    params.startDT = startDT;
    params.endDT = endDT;
    http.get(
        constant.GIFT_TOPRICECOUNT,
        params,
        success,
        error
    );
};

exports.getGiftFromPriceCount = function (fromUserId, startDT, endDT, success, error) {
    var params = {};
    params.fromUserId = fromUserId;
    params.startDT = startDT;
    params.endDT = endDT;
    http.get(
        constant.GIFT_FROMPRICECOUNT,
        params,
        success,
        error
    );
};

exports.getGiftUnReadedCount = function (success, error) {
    var params = {};
    http.get(
        constant.GIFT_UNREADEDCOUNT,
        params,
        success,
        error
    );
};

exports.postGiftSetReaded = function (ids, success, error) {
    var params = {};
    params.ids = ids ? JSON.stringify(ids) : null;
    http.post(
        constant.GIFT_SETREADED,
        params,
        success,
        error
    );
};

exports.giftHistory = function (code, success, error) {
    var params = {};
    params.code = code;
    http.get(
        constant.GIFT_HISTORY,
        params,
        success,
        error
    );
};

/**
 * 热约
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskSupplyShelfHotlist = function (success, error) {
    var params = {};
    params.skip = 0;
    params.limit = 4;
    http.get(
        constant.TASK_SUPPLYSHELF_HOTLIST,
        params,
        success,
        error
    );
};

/**
 * 热播
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskBiddingChannelHotlist = function (success, error) {
    var params = {};
    params.skip = 0;
    params.limit = 4;
    http.get(
        constant.TASK_BIDDINGCHANNEL_HOTLIST,
        params,
        success,
        error
    );
};

/**
 * 首页热拼
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskTableTaskHotlist = function (success, error) {
    var params = {};
    params.skip = 0;
    params.limit = 4;
    http.get(
        constant.TASK_TABLETASK_HOMEHOT,
        params,
        success,
        error
    );
};

/**
 * 首页热拼
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskTableTaskHotHeadlist = function (tags, success, error) {
    var params = {};
    params.skip = 0;
    params.limit = 4;
    params.tags = tags;
    http.get(
        constant.TASK_TABLETASK_HOMEHOTHEAD,
        params,
        success,
        error
    );
};

var messageType = function (type) {
    return type.replace(",", "_");
};
exports.messageType = messageType;

var messageCheckType = function (t) {
    var count = 0;
    var list = d[t];
    if (list) {
        for (var i = 0; i < list.length; i++) {
            var item = list[i];
            if (!item.isReaded) {
                count++;
            }
        }
    }
    return count;
};

var messageCheck = function () {
    if (d.user) {
        d.newMessageSystemCount = messageCheckType(messageType(constant.USERMESSAGE_TYPE_SYSTEM));
        d.newMessageUserCount = messageCheckType(messageType(constant.USERMESSAGE_TYPE_USER));
        d.newMessageBiddingCount = messageCheckType(messageType(constant.USERMESSAGE_TYPE_BIDDING));
    } else {
        d.newMessageSystemCount = 0;
        d.newMessageUserCount = 0;
        d.newMessageBiddingCount = 0;
    }
    if (d.biddingChannelEnable) {
        d.newMessageCount = d.newMessageSystemCount + d.newMessageUserCount + d.newMessageBiddingCount;
    } else {
        d.newMessageCount = d.newMessageSystemCount + d.newMessageUserCount;
    }

    DeviceEventEmitter.emit('newMessageSystemCount', d.newMessageSystemCount);
    DeviceEventEmitter.emit('newMessageUserCount', d.newMessageUserCount);
    DeviceEventEmitter.emit('newMessageBiddingCount', d.newMessageBiddingCount);

    DeviceEventEmitter.emit('newMessageCount', d.newMessageCount);
};
exports.messageCheck = messageCheck;

/**
 * 消息
 * @param type 类型
 * @param pageIndex 页码
 * @param pageLimit 每页多少条
 * @param callback 成功回调方法
 */
exports.message = function (type, pageIndex, pageLimit, callback) {
    if (d.user == null) {
        if (callback) {
            callback();
        }
        return;
    }
    var params = {};
    params.types = type;
    params.pageIndex = pageIndex;
    params.pageLimit = pageLimit;
    var t = messageType(type);
    http.get(
        constant.USERMESSAGE_MYPAGE,
        params,
        (status, resultCode, message, data) => {
            let list = d[t];
            if (!list) {
                list = [];
            }
            var map = {};
            for (var i = 0; i < list.length; i++) {
                var item = list[i];
                map[item.id] = item;
            }
            for (var i = 0; i < data.list.length; i++) {
                var item = data.list[i];
                map[item.id] = item;
            }
            let arr = [];
            Object.keys(map).forEach(key => {
                var m = map[key];
                if (m) {
                    arr.push(m);
                }
            });
            list = arr.reverse();
            save(t, list, (error) => {
                if (callback) {
                    callback();
                }
            });
        },
        (status, resultCode, message, data) => {
            if (callback) {
                callback();
            }
        }
    );
}

/**
 * 消息
 * @param type 类型
 * @param pageIndex 页码
 * @param pageLimit 每页多少条
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.messageRead = function (userMessageId, success, error) {
    if (d.user == null) {
        if (error) {
            error(401, 'auth.login.required', 'auth.login.required', null);
        }
        return;
    }
    var params = {};
    params.userMessageId = userMessageId;
    http.get(
        constant.USERMESSAGE_SETREADED,
        params,
        success,
        error
    );
}

/**
 * 消息
 * @param type 类型
 * @param pageIndex 页码
 * @param pageLimit 每页多少条
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.messageReads = function (userMessageIds, success, error) {
    if (d.user == null) {
        if (error) {
            error(401, 'auth.login.required', 'auth.login.required', null);
        }
        return;
    }
    var params = {};
    params.userMessageIds = JSON.stringify(userMessageIds);
    http.get(
        constant.USERMESSAGE_SETREADED,
        params,
        success,
        error
    );
}

/**
 * 消息删除
 * @param type 类型
 * @param pageIndex 页码
 * @param pageLimit 每页多少条
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.messageDelete = function (userMessageId, success, error) {
    if (d.user == null) {
        if (error) {
            error(401, 'auth.login.required', 'auth.login.required', null);
        }
        return;
    }
    var params = {};
    params.userMessageId = userMessageId;
    http.post(
        constant.USERMESSAGE_DELETE,
        params,
        success,
        error
    );
}

/**
 * 消息删除
 * @param type 类型
 * @param pageIndex 页码
 * @param pageLimit 每页多少条
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.messageDeletes = function (userMessageIds, success, error) {
    if (d.user == null) {
        if (error) {
            error(401, 'auth.login.required', 'auth.login.required', null);
        }
        return;
    }
    var params = {};
    params.userMessageIds = JSON.stringify(userMessageIds);
    http.post(
        constant.USERMESSAGE_DELETE,
        params,
        success,
        error
    );
}

var taskKey = function (task) {
    return "ti_" + task.id + "tc_" + task.taskTypeCode + "_ts" + task.status;
};
exports.taskKey = taskKey;

var taskRead = function (task) {
    let taskStatusMap = d.taskStatusMap;
    if (!taskStatusMap) {
        taskStatusMap = {};
    }
    taskStatusMap[task.url] = task.status;

    let taskStatus = d.taskStatus;
    if (!taskStatus) {
        taskStatus = {};
    }
    taskStatus[taskKey(task)] = true;
    save('taskStatus', taskStatus, (err => {
        if (d.user == null) {
            taskCheck();
            return;
        }
        var params = {};
        params.taskId = task.id;
        params.taskType = task.taskTypeCode;
        http.post(
            constant.TASK_READTASK,
            params,
            (status, resultCode, message, data) => {
                taskCheck();
            },
            (status, resultCode, message, data) => {
                taskCheck();
            });
    }));
};
exports.taskRead = taskRead;

/**
* 新任务
 */
var taskIsNew = function (task) {
    if (!d.user) return false;
    let taskStatus = d.taskStatus;
    if (!taskStatus) {
        taskStatus = {};
    }
    let status = taskStatus[taskKey(task)];
    if (status) return false;
    if (task.taskTypeCode == 'tableTask') {
        return task.isReaded == 0;
    }
    return (d.user.id == task.demandUserId ? task.isDemandReaded : task.isSupplyReaded) == 0;
};
exports.taskIsNew = taskIsNew;

var taskCheckIndex = function (checkList, index, func) {
    if (d.user == null) return;
    let params = checkList[index];
    http.get(
        constant.TASK_UNREADCOUNT,
        params,
        (status, resultCode, message, data) => {
            var key = "task_" + params.role + "_" + params.status;
            var count = 0;
            if (data) {
                for (var i = 0; i < data.length; i++) {
                    if (data[i] && data[i].count) {
                        count = count + data[i].count;
                    }
                }
            }
            d[key] = count;
            DeviceEventEmitter.emit(key, count);
            if (index == checkList.length - 1) {
                var count = d.task_ds_active;
                count = count + d.task_d_finished;
                count = count + d.task_s_finished;
                count = count + d.task_ds_matter;
                d.newTaskCount = count;
                DeviceEventEmitter.emit("newTaskCount", d.newTaskCount);
                if (func) {
                    func();
                }
            } else {
                taskCheckIndex(checkList, index + 1);
            }
        },
        (status, resultCode, message, data) => {
            taskCheckIndex(checkList, index);
        });
};

var taskSearchs = function (checkList, func) {
    if (d.user == null) {
        if (func) {
            func();
        }
        return;
    }
    let params = {};
    params.taskSearchs = JSON.stringify(checkList);
    http.get(
        constant.TASK_UNREADCOUNTS,
        params,
        (status, resultCode, message, data) => {
            if (data) {
                for (var i = 0; i < data.length; i++) {
                    var item = data[i];
                    var key = "task_" + item.role + "_" + item.status;
                    var count = 0;
                    var results = item.results;
                    if (results) {
                        for (var r = 0; r < results.length; r++) {
                            if (results[r] && results[r].count) {
                                count = count + results[r].count;
                            }
                        }
                    }
                    d[key] = count;
                    DeviceEventEmitter.emit(key, count);
                }
            }
            var count = d.task_ds_active;
            count = count + d.task_d_finished;
            count = count + d.task_s_finished;
            count = count + d.task_ds_matter;
            d.newTaskCount = count;
            DeviceEventEmitter.emit("newTaskCount", d.newTaskCount);
            if (func) {
                func();
            }
        },
        (status, resultCode, message, data) => {
            if (func) {
                func();
            }
        });
};

var taskCheck = function (func) {
    if (d.user == null) {
        if (func) {
            func();
        }
        return;
    }
    let checkList = [{ role: "ds", status: "active" }, { role: "d", status: "finished" }, { role: "s", status: "finished" }, { role: "ds", status: "matter" }];
    //taskCheckIndex(checkList, 0, func);
    taskSearchs(checkList, func);
};

exports.taskCheck = taskCheck;

/**
 * 任务
 * @param role 用户角色
 * @param status 状态
 * @param callback 回调方法
 * @param saveData 是否存储数据
 */
exports.taskMyTask = function (r, s, success, error) {
    if (d.user == null) return;
    var params = {};
    params.role = r;
    params.status = s;
    http.get(
        constant.TASK_MYTASK,
        params,
        (status, resultCode, message, data) => {
            save("task_" + r + "_" + s, data, (error) => {
                if (success) {
                    success(status, resultCode, message, data);
                }
            });
        },
        (status, resultCode, message, data) => {
            if (error) {
                error(status, resultCode, message, data);
            }
        }
    );
}

/**
 * 任务
 * @param role 用户角色
 * @param status 状态
 * @param callback 回调方法
 * @param saveData 是否存储数据
 */
exports.taskMyTaskList = function (r, s, skip, limit, success, error) {
    if (d.user == null) return;
    var params = {};
    params.role = r;
    params.status = s;
    params.skip = skip;
    params.limit = limit;
    http.get(
        constant.TASK_MYTASK,
        params,
        success,
        error
    );
}

/**
 * 任务
 * @param role 用户角色
 * @param status 状态
 * @param callback 回调方法
 * @param saveData 是否存储数据
 */
exports.taskMyTaskListTimes = function (r, s, skip, limit, startDT, endDT, success, error) {
    if (d.user == null) return;
    var params = {};
    params.role = r;
    params.status = s;
    params.skip = skip;
    params.limit = limit;
    params.startDT = startDT;
    params.endDT = endDT;
    http.get(
        constant.TASK_MYTASK,
        params,
        success,
        error
    );
}


/**
 * 任务
 * @param role 用户角色
 * @param status 状态
 * @param callback 回调方法
 * @param saveData 是否存储数据
 */
exports.taskMyTaskListIsReadTimes = function (r, s, skip, limit, isRead, startDT, endDT, success, error) {
    if (d.user == null) return;
    var params = {};
    params.role = r;
    params.status = s;
    params.skip = skip;
    params.limit = limit;
    params.isReaded = isRead;
    params.startDT = startDT;
    params.endDT = endDT;
    http.get(
        constant.TASK_MYTASK,
        params,
        success,
        error
    );
}

/**
 * 需求服务
 * @param pageIndex 页码
 * @param pageLimit 每页多少条
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskDemandTaskPage = function (userTags, tags, pageIndex, pageLimit, sortField, sortOrder, excludeUserId, success, error, filtrateData) {
    var params = {};
    params.userTags = userTags;
    params.tags = tags;
    params.pageIndex = pageIndex;
    params.pageLimit = pageLimit;
    params.excludeUserId = excludeUserId;
    if (sortField) {
        params.sortField = sortField;
    }
    if (sortOrder) {
        params.sortOrder = sortOrder;
    }
    if (filtrateData) {
        params.sex = filtrateData.sex;
        params.birthdayStart = filtrateData.birthdayStart;
        params.birthdayEnd = filtrateData.birthdayEnd;
        params.lng = filtrateData.lng;
        params.lat = filtrateData.lat;
        params.distance = filtrateData.distance;
    }

    http.get(
        constant.TASK_DEMANDTASK_PAGE,
        params,
        success,
        error
    );
}


/**
 * 需求服务
 * @param pageIndex 页码
 * @param pageLimit 每页多少条
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskDemandTaskMyList = function (pageIndex, pageLimit, status, sortField, sortOrder, success, error) {
    var params = {};
    params.status = status;
    params.pageIndex = pageIndex;
    params.pageLimit = pageLimit;

    if (sortField) {
        params.sortField = sortField;
    }
    if (sortOrder) {
        params.sortOrder = sortOrder;
    }
    http.get(
        constant.TASK_DEMANDTASK_MYLIST,
        params,
        success,
        error
    );
}

/**
 * 需求服务信息
 * @param taskId 任务ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskDemandTaskInfo = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.get(
        constant.TASK_DEMANDTASK_INFO,
        params,
        success,
        error
    );
}

/**
 * 需求服务信息
 * @param taskId 任务ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskDemandTaskSupplyUsers = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.get(
        constant.TASK_DEMANDTASK_SUPPLYUSERS,
        params,
        success,
        error
    );
}
/**
 * 需求服务信息
 * @param taskId 任务ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskDemandTaskAttend = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.post(
        constant.TASK_DEMANDTASK_ATTEND,
        params,
        success,
        error
    );
}

/**
 * 需求服务信息
 * @param taskId 任务ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskDemandTaskCancelAttend = function (taskUserId, success, error) {
    var params = {};
    params.taskUserId = taskUserId;
    http.post(
        constant.TASK_DEMANDTASK_CANCELATTEND,
        params,
        success,
        error
    );
}
/**
 * 需求服务信息
 * @param taskId 任务ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskDemandTaskAccept = function (taskUserId, accept, success, error) {
    var params = {};
    params.taskUserId = taskUserId;
    params.accept = accept;
    http.post(
        constant.TASK_DEMANDTASK_ACCEPT,
        params,
        success,
        error
    );
}

/**
 * 活动浏览记录
 * @param eventCode
 * @param success
 * @param error
 */
exports.brows_record_activity = function (eventCode, success, error) {
    var params = {};
    params.eventCode = eventCode;
    http.get(
        constant.BROWS_RECORD_SCAN_PERSON_LIST,
        params,
        success,
        error
    );
}
/**
 * 需求服务信息
 * @param taskId 任务ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskDemandTaskClose = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.post(
        constant.TASK_DEMANDTASK_CLOSE,
        params,
        success,
        error
    );
}
/**
 * 需求服务信息
 * @param taskId 任务ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskDemandTaskFinishSupply = function (taskUserId, success, error) {
    var params = {};
    params.taskUserId = taskUserId;
    http.post(
        constant.TASK_DEMANDTASK_FINISHSUPPLY,
        params,
        success,
        error
    );
}
/**
 * 需求服务信息
 * @param taskId 任务ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskDemandTaskCancelSupply = function (taskUserId, success, error) {
    var params = {};
    params.taskUserId = taskUserId;
    http.post(
        constant.TASK_DEMANDTASK_CANCELSUPPLY,
        params,
        success,
        error
    );
}
/**
 * 需求服务信息
 * @param taskId 任务ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskDemandTaskFinishTask = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.post(
        constant.TASK_DEMANDTASK_FINISHTASK,
        params,
        success,
        error
    );
}
/**
 * 需求服务信息
 * @param taskId 任务ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskDemandTaskCancelTask = function (taskId, reason, success, error) {
    var params = {};
    params.taskId = taskId;
    params.reason = reason;
    http.post(
        constant.TASK_DEMANDTASK_CANCELTASK,
        params,
        success,
        error
    );
}

/**
 * 需求服务信息
 * @param taskId 任务ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskDemandTaskCancelTaskHide = function (taskId, reason, hide, success, error) {
    var params = {};
    params.taskId = taskId;
    params.reason = reason;
    params.hide = hide;
    http.post(
        constant.TASK_DEMANDTASK_CANCELTASK,
        params,
        success,
        error
    );
}
/**
 * 需求服务信息
 * @param taskId 任务ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
var taskDemandTaskNew = function (pin, params, success, error) {
    params.pin = encrypt(pin);
    http.post(
        constant.TASK_DEMANDTASK_NEW,
        params,
        success,
        error
    );
};
exports.taskDemandTaskNew = function (pin, params, success, error) {
    if (rsaKey) {
        taskDemandTaskNew(pin, params, success, error);
    } else {
        rsa(
            (status, resultCode, message, data) => {
                taskDemandTaskNew(pin, params, success, error);
            },
            error
        );
    }
};
/**
 * 供求服务
 * @param pageIndex 页码
 * @param pageLimit 每页多少条
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskSupplyShelfMyList = function (userId, status, success, error) {
    var params = {};
    params.userId = userId;
    params.status = status;

    http.get(
        constant.TASK_SUPPLYSHELF_MYLIST,
        params,
        (status, resultCode, message, data) => {
            if (d.user && params.status == 1) {
                if (d.user.id == userId) {
                    d.user.userTaskSupplyListLength = data.length;
                    save('user', d.user);
                }
            }
            if (success) {
                success(status, resultCode, message, data);
            }
        },
        error
    );
}

/**
 * 上架服务
 * @param taskId
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskSupplyShelfPuton = function (taskId, success, error) {
    var params = {};
    params.shelfId = taskId;
    http.post(
        constant.TASK_SUPPLYSHELF_PUTON,
        params,
        success,
        error
    );
}

/**
 * 下架服务
 * @param taskId
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskSupplyShelfPutoff = function (taskId, success, error) {
    var params = {};
    params.shelfId = taskId;
    http.post(
        constant.TASK_SUPPLYSHELF_PULLOFF,
        params,
        // (status, resultCode, message, data) => {
        //     DeviceEventEmitter.emit('taskSupplyChange',null);
        //     if (success){
        //         success(status, resultCode, message, data);
        //     }
        // },
        success,
        error
    );
}

/**
 * 禁用服务
 * @param taskId
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskSupplyShelfDisable = function (taskId, success, error) {
    var params = {};
    params.shelfId = taskId;
    http.post(
        constant.TASK_SUPPLYSHELF_DISABLE,
        params,
        success,
        error
    );
}

/**
 * 供求服务
 * @param params
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskSupplyShelfNew = function (params, success, error) {
    http.post(
        constant.TASK_SUPPLYSHELF_NEW,
        params,
        success,
        error
    );
}

/**
 * 供求服务
 * @param pageIndex 页码
 * @param pageLimit 每页多少条
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskSupplyShelfPage = function (tagId, filter, keyword, pageIndex, pageLimit, success, error) {
    var params = {};
    params.tagId = tagId;
    params.searchValue = filter;
    params.keyword = keyword;
    params.pageIndex = pageIndex;
    params.pageLimit = pageLimit;
    http.get(
        constant.TASK_SUPPLYSHELF_PAGE,
        params,
        success,
        error
    );
}


/**
 * 供求服务
 * @param pageIndex 页码
 * @param pageLimit 每页多少条
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskSupplyShelfFilterPage = function (tagId, distance, score, sex, lng, lat, sortField, sortOrder, sortType, cityId, pageIndex, pageLimit, success, error) {
    var params = {};
    params.tagIds = JSON.stringify(tagId);
    params.distance = distance;
    params.score = score;
    params.sex = sex;
    if (lng) {
        params.lng = lng;
    }
    if (lat) {
        params.lat = lat;
    }
    if (cityId) {
        params.cityId = cityId;
    }


    params.searchValue = null;
    params.pageIndex = pageIndex;
    params.pageLimit = pageLimit;
    params.sortField = sortField;
    params.sortOrder = sortOrder;
    params.sortType = sortType;

    http.get(
        constant.TASK_SUPPLYSHELF_PAGE,
        params,
        success,
        error
    );
}

/**
 * 供求服务信息
 * @param taskId 任务ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskSupplyShelfInfo = function (taskId, success, error) {
    var params = {};
    params.shelfId = taskId;
    http.get(
        constant.TASK_SUPPLYSHELF_INFO,
        params,
        success,
        error
    );
}
//上传图片判断
exports.scanImageFlag = function (imageUrl, lv, success, error) {
    var params = {};
    params.imageUrl = imageUrl;
    params.lv = lv;
    http.get(
        constant.TASK_SUPPLYSHELF_SCANIMAGEFLAG,
        params,
        success,
        error
    );
}

/**
 * 供求服务信息
 * @param taskId 任务ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskSupplyShelfUpdate = function (params, success, error) {
    http.post(
        constant.TASK_SUPPLYSHELF_UPDATE,
        params,
        success,
        error
    );
}
/**
 * 新增收货地址
 * @param taskId 任务ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.saveAddress = function (id, linkman, phone, provinceName, provinceCode, cityName, cityCode, areaName, areaCode, address, isDefault, success, error) {
    var params = {};
    params.id = id;
    params.linkman = linkman;
    params.phone = phone;
    params.provinceName = provinceName;
    params.provinceCode = provinceCode;
    params.cityName = cityName;
    params.cityCode = cityCode;
    params.areaName = areaName;
    params.areaCode = areaCode;
    params.address = address;
    params.isDefault = isDefault;
    http.post(
        constant.TASK_SAVEADDRESS_NEW,
        params,
        success,
        error
    );
}

/**
 * 获取收货地址城市列表
 * @param taskId 任务ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.addressCitylist = function (pcode, success, error) {
    var params = {};
    http.get(
        constant.TASK_QUERYADDRESSCITY_URL,
        params,
        success,
        error
    );
}

/**
 * 获取收货地址城市列表
 * @param pcode='01'
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.citylistChildren = function (success, error) {
    var params = {};
    params.pcode = '01';
    http.get(
        constant.TASK_CITYLISTCHIDREN,
        params,
        success,
        error
    );
}

/**
 * 查询收货地址列表
 * @param taskId 任务ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.customeraddresslist = function (success, error) {
    var params = {};
    http.get(
        constant.TASK_QUERYADDRESS_URL,
        params,
        success,
        error
    );
}
/**
 * 删除收货地址
 * @param taskId 任务ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.customeraddresslistdelete = function (id, success, error) {
    var params = {};
    params.id = id;
    http.post(
        constant.TASK_QUERYADDRESSDELETE_URL,
        params,
        success,
        error
    );
}

/**
 * 获取价目表
 * @param taskId 任务ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskSupplyShelfTraiff = function (taskId, success, error) {
    var params = {};
    params.shelfId = taskId;
    http.get(
        constant.TASK_SUPPLYSHELF_TRAIFF,
        params,
        success,
        error
    );
}/**
 * 获取时间表
 * @param taskId 任务ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskSupplyShelfTimetable = function (taskId, success, error) {
    var params = {};
    params.shelfId = taskId;
    http.get(
        constant.TASK_SUPPLYSHELF_TIMETABLE,
        params,
        success,
        error
    );
};

var taskSupplyTaskNew = function (pin, params, success, error) {
    params.pin = encrypt(pin);
    http.post(
        constant.TASK_SUPPLYTASK_NEW,
        params,
        success,
        error
    );
};
exports.taskSupplyTaskNew = function (pin, params, success, error) {
    if (rsaKey) {
        taskSupplyTaskNew(pin, params, success, error);
    } else {
        rsa(
            (status, resultCode, message, data) => {
                taskSupplyTaskNew(pin, params, success, error);
            },
            error
        );
    }
}

//获取我的服务
exports.taskSupplyShelfMyTariffList = function (success, error) {
    var params = {};
    http.get(
        constant.TASK_SUPPLYSHELF_MYTARIFFLIST,
        params,
        success,
        error
    );
}

//上架我的服务
exports.taskSupplyShelfTariffPutOn = function (tariffId, success, error) {
    var params = {};
    params.tariffId = tariffId;
    http.post(
        constant.TASK_SUPPLYSHELF_TARIFFPUTON,
        params,
        success,
        error
    );
}

//下架我的服务
exports.taskSupplyShelfTariffPutOff = function (tariffId, success, error) {
    var params = {};
    params.tariffId = tariffId;
    http.post(
        constant.TASK_SUPPLYSHELF_TARIFFPUTOFF,
        params,
        success,
        error
    );
}

//删除我的服务
exports.taskSupplyShelfTariffDisable = function (tariffId, success, error) {
    var params = {};
    params.tariffId = tariffId;
    http.post(
        constant.TASK_SUPPLYSHELF_TARIFFDISABLE,
        params,
        success,
        error
    );
}

/**
 * 获取任务信息
 * @param taskId 任务ID
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskSupplyTaskInfo = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.get(
        constant.TASK_SUPPLYTASK_INFO,
        params,
        success,
        error
    );
}

exports.taskSupplyTaskCheck = function (taskId, accept, reply, success, error) {
    var params = {};
    params.taskId = taskId;
    params.accept = accept;
    params.reply = reply;
    http.post(
        constant.TASK_SUPPLYTASK_CHECK,
        params,
        success,
        error
    );
}

exports.taskSupplyTaskFinish = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.post(
        constant.TASK_SUPPLYTASK_FINISH,
        params,
        success,
        error
    );
}

exports.taskSupplyTaskCancel = function (taskId, reason, fileUrls, success, error) {
    var params = {};
    params.taskId = taskId;
    params.reason = reason;
    params.fileUrls = fileUrls;
    http.post(
        constant.TASK_SUPPLYTASK_CANCEL,
        params,
        success,
        error
    );
}

exports.taskSupplyTaskComplainCancel = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.post(
        constant.TASK_SUPPLYTASK_CANCELTASKCOMPLAIN,
        params,
        success,
        error
    );
}

exports.taskSupplyTaskTakeOff = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.post(
        constant.TASK_SUPPLYTASK_CANCELTAKEOFF,
        params,
        success,
        error
    );
}


exports.taskHideTask = function (taskId, taskType, success, error) {
    var params = {};
    params.taskId = taskId;
    params.taskType = taskType;
    http.post(
        constant.TASK_HIDETASK,
        params,
        success,
        error
    );
}



exports.taskSupplyTaskSupplyArrive = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.post(
        constant.TASK_SUPPLYTASK_SUPPLYARRIVE,
        params,
        success,
        error
    );
}

exports.taskDemandStartTask = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.post(
        constant.TASK_DEMANDTASK_STARTTASK,
        params,
        success,
        error
    );
}

exports.taskSupplyFinished = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.post(
        constant.TASK_SUPPLYTASK_SUPPLYFINISHED,
        params,
        success,
        error
    );
}

/**
 * 供求服务
 * @param skip 跳过
 * @param limit 每页多少条
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.userAlbumList = function (userId, skip, limit, success, error) {
    var params = {};
    params.userId = userId;
    params.skip = skip;
    params.limit = limit;
    http.get(
        constant.USER_ALBUM_LIST,
        params,
        success,
        error
    );
}

/**
 * 新动态信息
 * @param description 描述
 * @param urls 文件
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.mineAlbumNew = function (description, urls, success, error) {
    var params = {};
    params.description = description;
    params.fileUrls = JSON.stringify(urls);
    http.post(
        constant.USER_ALBUM_NEW,
        params,
        success,
        error
    );
}

/**
 * 删除动态信息
 * @param description 描述
 * @param urls 文件
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.mineAlbumDel = function (id, success, error) {
    var params = {};
    params.id = id;
    http.post(
        constant.USER_ALBUM_DEL,
        params,
        success,
        error
    );
}

/**
 * 评论
 * @param description 描述
 * @param urls 文件
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskCommentPage = function (taskId, taskType, pageIndex, pageLimit, success, error) {
    var params = {};
    params.taskId = taskId;
    params.taskType = taskType;
    params.pageIndex = pageIndex;
    params.pageLimit = pageLimit;
    http.get(
        constant.TASK_COMMENT_PAGE,
        params,
        success,
        error
    );
}

/**
 * 评论
 * @param score 分数
 * @param content 描述
 * @param urls 文件
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskCommentNew = function (taskId, taskType, score, content, urls, success, error) {
    var params = {};
    params.taskId = taskId;
    params.taskType = taskType;
    params.score = score;
    params.content = content;
    params.fileUrls = JSON.stringify(urls);
    http.post(
        constant.TASK_COMMENT_NEW,
        params,
        success,
        error
    );
}

/**
 * 投诉
 * @param description 描述
 * @param urls 文件
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskComplainPage = function (taskId, taskType, pageIndex, pageLimit, success, error) {
    var params = {};
    params.taskId = taskId;
    params.taskType = taskType;
    params.pageIndex = pageIndex;
    params.pageLimit = pageLimit;
    http.get(
        constant.TASK_COMPLAIN_PAGE,
        params,
        success,
        error
    );
}

/**
 * 投诉
 * @param description 描述
 * @param urls 文件
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.taskComplainNew = function (taskId, taskType, content, urls, success, error) {
    var params = {};
    params.taskId = taskId;
    params.taskType = taskType;
    params.content = content;
    params.fileUrls = JSON.stringify(urls);
    http.post(
        constant.TASK_COMPLAIN_NEW,
        params,
        success,
        error
    );
}
/**
 * vip记录
 * @param success
 * @param error
 */
exports.personalVipList = function (success, error) {
    var params = {};
    http.get(
        constant.PERSONAL_VIP_LIST,
        params,
        success,
        error
    );
}

exports.personalVipCheck = function (vip, success, error) {
    var params = {};
    params.vip = vip;
    http.get(
        constant.PERSONAL_VIP_CHECK,
        params,
        success,
        error
    );
}

exports.personalScoreList = function (success, error) {
    var params = {};
    http.get(
        constant.PERSONAL_SCORE_LIST,
        params,
        success,
        error
    );
}

exports.personalScoreTotal = function (success, error) {
    var params = {};
    http.get(
        constant.PERSONAL_SCORE_TOTAL,
        params,
        success,
        error
    );
};

exports.personalScoreTitle = function (success, error) {
    var params = {};
    http.get(
        constant.PERSONAL_SCORE_TITLE,
        params,
        success,
        error
    );
};

exports.taskTableTaskGetPrice = function (success, error) {
    var params = {};
    http.get(
        constant.TASK_TABLETASK_GETPRICE,
        params,
        success,
        error
    );
};

var taskTableTaskNew = function (pin, params, success, error) {
    params.pin = encrypt(pin);
    http.post(
        constant.TASK_TABLETASK_NEW,
        params,
        success,
        error
    );
};

exports.taskTableTaskNew = function (pin, params, success, error) {
    if (rsaKey) {
        taskTableTaskNew(pin, params, success, error);
    } else {
        rsa(
            (status, resultCode, message, data) => {
                taskTableTaskNew(pin, params, success, error);
            },
            error
        );
    }
};

exports.taskTableTaskInfo = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.get(
        constant.TASK_TABLETASK_INFO,
        params,
        success,
        error
    );
};

exports.taskTableTaskCheckList = function (taskId, skip, limit, success, error) {
    var params = {};
    params.taskId = taskId;
    params.skip = skip;
    params.limit = limit;
    http.get(
        constant.TASK_TABLETASK_CHECKLIST,
        params,
        success,
        error
    );
};

exports.taskTableTaskNewPair = function (taskId_act, taskId_pas, will, success, error) {
    var params = {};
    params.taskId_act = taskId_act;
    params.taskId_pas = taskId_pas;
    params.will = will;
    http.post(
        constant.TASK_TABLETASK_NEWPAIR,
        params,
        success,
        error
    );
};

exports.taskTableTaskCancel = function (taskId, reason, success, error) {
    var params = {};
    params.taskId = taskId;
    params.reason = reason;
    http.post(
        constant.TASK_TABLETASK_CANCEL,
        params,
        success,
        error
    );
};

exports.taskTableTaskFinish = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.post(
        constant.TASK_TABLETASK_FINISH,
        params,
        success,
        error
    );
};

exports.taskTableTaskCheckCount = function (taskId, success, error) {
    var params = {};
    params.taskId = taskId;
    http.get(
        constant.TASK_TABLETASK_CHECKCOUNT,
        params,
        success,
        error
    );
};

exports.taskTableTaskGetPair = function (taskId_act, taskId_pas, success, error) {
    var params = {};
    params.taskId_act = taskId_act;
    params.taskId_pas = taskId_pas;
    http.get(
        constant.TASK_TABLETASK_GETPAIR,
        params,
        success,
        error
    );
};

exports.taskTagChildrenById = function (id, success, error) {
    var params = {};
    params.tagId = id;
    http.get(
        constant.TASK_TAG_CHILDREN_BY_ID,
        params,
        success,
        error
    );
};


var taskTagChildrenByCode = function (code, success, error) {
    var params = {};
    params.tagCode = code;
    http.get(
        constant.TASK_TAG_CHILDREN_BY_CODE,
        params,
        (status, resultCode, message, data) => {
            if (data) {
                var tagMap = d.tagMap;
                if (!tagMap) {
                    tagMap = {};
                }
                for (var i = 0; i < data.length; i++) {
                    var item = data[i]
                    if (item) {
                        for (var k = 0; k < item.icons.length; k++) {
                            if (item.icons[k].type == "icon") {
                                item.icon = item.icons[k].url;
                                break;
                            }
                        }
                        tagMap[item.name] = item.icon;
                    }
                }
                save('tagMap', tagMap, (err) => {
                    if (success) {
                        success(status, resultCode, message, data);
                    }
                });
            }
        },
        error
    );
};

var taskTagTree = function (code, success, error) {
    var params = {};
    params.rootCode = code;
    http.get(
        constant.TASK_TAG_TREE,
        params,
        (status, resultCode, message, data) => {
            if (data) {
                var tagMap = d.tagMap;
                if (!tagMap) {
                    tagMap = {};
                }
                var list = data && data.subs ? data.subs : [];
                for (var i = 0; i < list.length; i++) {
                    if (list[i] && list[i].subs) {
                        for (var j = 0; j < list[i].subs.length; j++) {
                            var sub = list[i].subs[j];
                            if (sub.icons) {
                                for (var k = 0; k < sub.icons.length; k++) {
                                    if (sub.icons[k].type == "icon") {
                                        sub.icon = sub.icons[k].url;
                                        break;
                                    }
                                }
                            }
                            tagMap[sub.name] = sub.icon;
                        }
                    }
                }
                save('tagMap', tagMap, (err) => {
                    if (success) {
                        success(status, resultCode, message, data);
                    }
                });
            }
        },
        error
    );
};

exports.taskTagHomeList = function (success, error) {
    taskTagChildrenByCode('home', success, error);
};

exports.taskTagAllList = function (success, error) {
    taskTagChildrenByCode('all', success, error);
};

exports.taskTagUserList = function (success, error) {
    taskTagTree('userTag', success, error);
};

exports.liveTaskTagList = function (success, error) {
    taskTagTree('liveMerchant', success, error);
};
exports.taskTagList = function (params, success, error) {
    http.get(
        constant.TASK_TAG_TREE,
        params,
        success,
        error
    );
};
exports.taskTagMerchantList = function (success, error) {
    taskTagTree(IndustryConstant.ROOT_TAG, success, error);
};
exports.taskTagMerchantHomeList = function (success, error) {
    taskTagChildrenByCode(IndustryConstant.ROOT_HOME_TAG, success, error);
};

exports.searchHotHistory = function (typeCode, success, error) {
    var params = {};
    params.typeCode = typeCode;
    http.get(
        constant.SEARCH_HOT_HISTORY,
        params,
        success,
        error
    );
};

exports.searchList = function (keyword, skip, limit, success, error) {
    var params = {};
    params.keyword = keyword;
    params.skip = skip;
    params.limit = limit;
    http.get(
        constant.SEARCH_LIST,
        params,
        success,
        error
    );
};


//merchant begin
exports.merchantList = function (params, success, error) {
    http.get(
        constant.BIZ_MERCHANT_LIST,
        params,
        success,
        error
    );
};
exports.merchantFilterList = function (type, tagCode, skip, limit, filter, merchantCityId, success, error, banMerchantType) {
    var params = {};
    params.type = type;
    params.tagCode = tagCode;
    params.skip = skip;
    params.limit = limit;
    params.filter = filter;
    params.merchantCityId = merchantCityId;
    params.orderBy = "distance";
    params.banMerchantType = banMerchantType
   // console.warn('params:', params)
    http.get(
        constant.BIZ_MERCHANT_LIST,
        params,
        success,
        error
    );
};


exports.merchantLatLngSearchList = function (type, tagCode, skip, limit, orderBy, merchantCityId, lng, lat, firstTime, filter, success, error) {
    var params = {};
    params.type = type;
    params.tagCode = tagCode;
    params.skip = skip;
    params.limit = limit;
    params.orderBy = orderBy;
    params.merchantCityId = merchantCityId;
    params.lng = lng;
    params.lat = lat;
    params.filter = filter;
    params.firstTime = firstTime;
    http.get(
        constant.BIZ_MERCHANT_LIST,
        params,
        success,
        error
    );
};

exports.merchantLatLngList = function (type, tagCode, skip, limit, orderBy, merchantCityId, lng, lat, firstTime, success, error) {
    var params = {};
    params.type = type;
    params.tagCode = tagCode;
    params.skip = skip;
    params.limit = limit;
    params.orderBy = orderBy;
    params.merchantCityId = merchantCityId;
    params.lng = lng;
    params.lat = lat;
    params.firstTime = firstTime;
    http.get(
        constant.BIZ_MERCHANT_LIST,
        params,
        success,
        error
    );
};


/**
 * 首页商家直播列表
 * @param params
 * @param success
 * @param error
 */
exports.merchantLiveList = function (params, success, error) {
    http.get(
        constant.IM_MERCHANT_LIVE_LIST,
        params,
        success,
        error
    );
};

/**
 * 获取分享直播地址
 * https://test.vicpalm.com/weclubbing/im//chatroom/getPullUrl?chatroomId=104516416503809&urlType=HTTP_FLV
 * @param params
 * @param success
 * @param error
 */
exports.shareChatRoomGetPullUrl = function (params, success, error) {
    http.get(
        constant.IM_GETPULLURL,
        params,
        success,
        error
    );
};

//merchant begin
exports.merchantHotList = function (success, error) {
    var params = {};
    params.type = "county";
    params.skip = 0;
    params.limit = 5;
    params.orderBy = "hot";
    http.get(
        constant.BIZ_MERCHANT_LIST,
        params,
        success,
        error
    );
};


//merchant begin
exports.merchantHotTypeList = function (type, success, error) {
    var params = {};
    params.type = type;
    params.skip = 0;
    params.limit = 5;
    params.tagCode = IndustryConstant.ROOT_TAG;
    params.orderBy = "hot";
    if (d.city && d.city.id) {
        params.merchantCityId = d.city.id;
    } else {
        params.merchantCityId = 1;
    }

    http.get(
        constant.BIZ_MERCHANT_LIST,
        params,
        success,
        error
    );
};

exports.merchantInfo = function (merchantCode, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    http.get(
        constant.BIZ_MERCHANT_INFO,
        params,
        success,
        error
    );
};

/**
 * 企业状态
 * @param merchantCode
 * @param success
 * @param error
 */
exports.merchantStatus = function (merchantCode, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    http.get(
        constant.MERCHANT_STATUS,
        params,
        success,
        error
    );
};

/**
 * 支付code获取企业信息
 * @param params
 * @param success
 * @param error
 */
exports.merchant_by_pay_code = function (params, success, error) {
    http.get(
        constant.MERCHANT_BY_PAY_CODE,
        params,
        success,
        error
    );
};

//带有上架商品数量的info接口 (用户在该企业角色， userCode)
exports.merchantInfoEvent = function (params, success, error) {
    http.get(
        constant.MERCHANT_INFO,
        params,
        success,
        error
    );
};

//企业信息【包含审核】
exports.merchantInfoAuditEvent = function (success, error) {
    var params = {};
    http.get(
        constant.MERCHANT_INFO_AUDIT,
        params,
        success,
        error
    );
};

//企业配置值列表
exports.merchantConfigGet = function (params, success, error) {
    http.get(
        constant.BIZ_MERCHANT_CONFIG_VALUE_GET,
        params,
        success,
        error
    );
};

exports.merchantTagList = function (merchantCode, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    http.get(
        constant.BIZ_MERCHANT_TAG_LIST,
        params,
        success,
        error
    );
};

//查询所有订单是否处理（红点）
exports.customerorder_unread = function (success, error) {
    var params = {};
    http.get(
        constant.BIZ_MERCHANT_CUSTOMERORDER_UNREAD,
        params,
        success,
        error
    );
};

//查询所有订单是否处理（红点）
exports.customerorder_unread_map = function (success, error) {
    var params = {};
    http.get(
        constant.BIZ_MERCHANT_CUSTOMERORDER_UNREAD_MAP,
        params,
        success,
        error
    );
};



//取消商家入驻验证码 promoterCode, BizUserMerchant, tagList（BizUserMerchantTag）
exports.bizMerchantCheckoutCaptcha = function (success, error) {
    var keyRadom = util.random(16);
    captcha_client(keyRadom, constant.BIZ_USER_MERCHANT_CHECKOUT_CAPTCHA_CLIENT,
        (status, resultCode, message, data) => {
            if (data) {
                var captcha = crypto.aesDecrypt(keyRadom, data);
                bizMerchantCheckoutCaptchaClient(captcha, success, error);
            } else {
                error(status, resultCode, message, data);
            }
        },
        error);
};

//取消商家(渠道商)入驻验证码 promoterCode, BizUserMerchant, tagList（BizUserMerchantTag）
exports.bizMerchantChannelCheckoutCaptcha = function (success, error) {
    var keyRadom = util.random(16);
    captcha_client(keyRadom, constant.BIZ_USER_MERCHANT_CHANNEL_CHECKOUT_CAPTCHA_CLIENT,
        (status, resultCode, message, data) => {
            if (data) {
                var captcha = crypto.aesDecrypt(keyRadom, data);
                bizMerchantChannelCheckoutCaptchaClient(captcha, success, error);
            } else {
                error(status, resultCode, message, data);
            }
        },
        error);
};

/**
 * 取消商家入驻验证码
 * @param captcha
 * @param success
 * @param error
 */
var bizMerchantCheckoutCaptchaClient = function (captcha, success, error) {
    var params = {};
    params.captcha = captcha;
    http.post(
        constant.BIZ_USER_MERCHANT_CHECKOUT_CAPTCHA_CLIENT,
        params,
        success,
        error
    );
};
/**
 * 取消商家(渠道商)入驻验证码
 * @param captcha
 * @param success
 * @param error
 */
var bizMerchantChannelCheckoutCaptchaClient = function (captcha, success, error) {
    var params = {};
    params.captcha = captcha;
    http.post(
        constant.BIZ_USER_MERCHANT_CHANNEL_CHECKOUT_CAPTCHA_CLIENT,
        params,
        success,
        error
    );
};

//取消商家入驻 promoterCode, BizUserMerchant, tagList（BizUserMerchantTag）
exports.bizMerchantCheckout = function (captcha, success, error) {
    var params = {};
    params.captcha = captcha;
    http.post(
        constant.BIZ_USER_MERCHANT_CHECKOUT,
        params,
        success,
        error
    );
};

//取消商家(渠道商)入驻 promoterCode, BizUserMerchant, tagList（BizUserMerchantTag）
exports.bizMerchanChanneltCheckout = function (captcha, success, error) {
    var params = {};
    params.captcha = captcha;
    http.post(
        constant.BIZ_USER_MERCHANT_CHANNEL_CHECKOUT,
        params,
        success,
        error
    );
};

//编辑商家item
exports.bizMerchantEditItem = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.BIZ_USER_MERCHANT_EDIT_ITEM,
        paramsNew,
        success,
        error
    );
};

//编辑商家信息（批量）
exports.bizMerchantEditData = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.BIZ_USER_MERCHANT_EDIT_DATA,
        paramsNew,
        success,
        error
    );
};

//编辑商家分类item
exports.bizMerchantEditItemEditClss = function (tagList, success, error) {
    // var params = {};
    // params.tagList = JSON.stringify(tagList);
    // http.post(
    //     constant.BIZ_USER_MERCHANT_EDIT_ITEM_ClASS,
    //     params,
    //     success,
    //     error
    // );
};
//编辑商家地址
exports.bizMerchantEditItemEditAddress = function (merchantCityId, lng, lat, addr, success, error) {
    var params = {};
    params.merchantCityId = merchantCityId;
    params.lng = lng;
    params.lat = lat;
    params.addr = addr;
    http.post(
        constant.MERCHANT_EDIT_LOCATION,
        params,
        success,
        error
    );
};
//商家热度 merchantCode:商家编码 viewType:（访问：view,分享：share）
exports.bizUserMerchantHot = function (merchantCode, viewType, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    params.viewType = viewType;
    http.get(
        constant.BIZ_USER_MERCHANT_HOT,
        params,
        success,
        error
    );
};

//访问商家
exports.bizUserMerchantVisit = function (merchantCode, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    params.viewValue = 5;
    http.post(
        constant.BIZ_USER_MERCHANT_HOT,
        params,
        success,
        error
    );
};

//商家热度排行
//tagCode 传参就是行业排名，不传就是全国排名
exports.bizUserMerchantHotRank = function (merchantCode, tagCode, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    params.tagCode = tagCode;
    http.get(
        constant.BIZ_USER_MERCHANT_HOT_RANK,
        params,
        success,
        error
    );
};

//商家发布动态
exports.bizUserMerchantNewAdd = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.BIZ_USER_MERCHANT_NEW_ADD,
        paramsNew,
        success,
        error
    );
};


//商家获取商家3d全景是否转换完成
exports.convert_image_info = function (srcUri, success, error) {
    var params = {};
    params.srcUri = srcUri;
    http.get(
        constant.CONVERT_IMAGE_INFO,
        params,
        success,
        error
    );
};

//商家动态编辑
exports.bizUserMerchantNewEdit = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.BIZ_USER_MERCHANT_NEW_EDIT,
        paramsNew,
        success,
        error
    );
};

//商家动态删除
exports.bizUserMerchantNewDel = function (id, success, error) {
    var params = {};
    params.id = id;
    http.post(
        constant.BIZ_USER_MERCHANT_NEW_DEL,
        params,
        success,
        error
    );
};

//商家动态置顶
exports.bizUserMerchantNewTop = function (params, success, error) {
    http.post(
        constant.BIZ_USER_MERCHANT_NEW_TOP,
        params,
        success,
        error
    );
};

//商家动态取消置顶
exports.bizUserMerchantNewTopCancel = function (params, success, error) {
    http.post(
        constant.BIZ_USER_MERCHANT_NEW_TOP_CANCEL,
        params,
        success,
        error
    );
};

//商家动态展示在名片
exports.bizUserMerchantNewClerk = function (params, success, error) {
    http.post(
        constant.BIZ_USER_MERCHANT_NEW_CLERK,
        params,
        success,
        error
    );
};

//商家动态取消展示在名片
exports.bizUserMerchantNewClerkCancel = function (params, success, error) {
    http.post(
        constant.BIZ_USER_MERCHANT_NEW_CLERK_CANCEL,
        params,
        success,
        error
    );
};

//商家动态删除
exports.bizUserMerchantNewDelParams = function (params, success, error) {
    http.post(
        constant.BIZ_USER_MERCHANT_NEW_DEL,
        params,
        success,
        error
    );
};

//商家动态详情
exports.bizUserMerchantNewInfo = function (params, success, error) {
    http.get(
        constant.BIZ_MERCHANT_NEWS_INFO,
        params,
        success,
        error
    );
};

//商家动态 skip:0,第0条开始,limit:10 10条/页,type:news
exports.bizUserMerchantNewList = function (params, success, error) {
    http.get(
        constant.BIZ_MERCHANT_NEWS_LIST,
        params,
        success,
        error
    );
};
exports.bizUserMerchantNewListAsync = function (params) {
    return new Promise((resole, reject) => {
        http.get(
            constant.BIZ_MERCHANT_NEWS_LIST,
            {
                ...params,
                ...{
                    limit: 10,
                    includePlatform: false,
                    setMerchant: true,
                    cache: false,
                    clerk: 1,
                    scope: 'clerk',
                    hidden: 1,
                }
            },
            (status, resultCode, message, data) => {
                if (data) {
                    resole(data)
                } else {
                    reject(null)
                }
            },
            (status, resultCode, message, data) => {
                reject(message)
            }
        );
    })
}

//商家状态个数
exports.bizUserMerchantNewCount = function (merchantCode, type, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    params.type = type;
    http.get(
        constant.BIZ_MERCHANT_NEWS_COUNT,
        params,
        success,
        error
    );
};
//商家状态显示
exports.bizUserMerchantNewPublishedTypeList = function (params, success, error) {
    var paramsNew = params;
    http.get(
        constant.BIZ_MERCHANT_NEWS_PUBLISHED_TYPE_LIST,
        paramsNew,
        success,
        error
    );
};

//获取商家动态类型列表
exports.bizUserMerchantNewTypeList = function (merchantCode, tagCode, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    params.tagCode = tagCode;
    http.get(
        constant.BIZ_MERCHANT_NEWS_TYPE_LIST,
        params,
        success,
        error
    );
};

//获取自定义动态类型列表
exports.bizUserMerchantNewTypeDefList = function (merchantCode, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    http.get(
        constant.BIZ_MERCHANT_NEWS_TYPE_DEF_LIST,
        params,
        success,
        error
    );
};

//添加自定义类型
exports.bizUserMerchantNewTypeDefAdd = function (typeName, sort, success, error) {
    var params = {};
    params.typeName = typeName;
    params.sort = sort;
    http.post(
        constant.BIZ_MERCHANT_NEWS_TYPE_DEF_ADD,
        params,
        success,
        error
    );
};

//权限代理
exports.bizUserMerchantNewTypeDefAddPermission = function (typeName, sort, merchantCode, success, error) {
    var params = {};
    params.typeName = typeName;
    params.sort = sort;
    params.merchantCode = merchantCode;
    http.post(
        constant.BIZ_MERCHANT_NEWS_TYPE_DEF_ADD,
        params,
        success,
        error
    );
};

//修改自定义类型
exports.bizUserMerchantNewTypeDefEdit = function (id, typeName, sort, success, error) {
    var params = {};
    params.id = id;
    params.typeName = typeName;
    http.post(
        constant.BIZ_MERCHANT_NEWS_TYPE_DEF_EDIT,
        params,
        success,
        error
    );
};

//修改自定义类型
exports.bizUserMerchantNewTypeDefEditPermission = function (id, typeName, sort, merchantCode, success, error) {
    var params = {};
    params.id = id;
    params.typeName = typeName;
    params.merchantCode = merchantCode;
    http.post(
        constant.BIZ_MERCHANT_NEWS_TYPE_DEF_EDIT,
        params,
        success,
        error
    );
};

//删除自定义类型
exports.bizUserMerchantNewTypeDefDel = function (id, success, error) {
    var params = {};
    params.id = id;
    http.post(
        constant.BIZ_MERCHANT_NEWS_TYPE_DEF_DEL,
        params,
        success,
        error
    );
};

//删除自定义类型
exports.bizUserMerchantNewTypeDefDelPermission = function (id, merchantCode, success, error) {
    var params = {};
    params.id = id;
    params.merchantCode = merchantCode;
    http.post(
        constant.BIZ_MERCHANT_NEWS_TYPE_DEF_DEL,
        params,
        success,
        error
    );
};

exports.bizUserMerchantNewTypeDefSave = function (list, success, error) {
    var params = {};
    params.list = JSON.stringify(list);
    http.post(
        constant.BIZ_MERCHANT_NEWS_TYPE_DEF_SAVE,
        params,
        success,
        error
    );
};

exports.bizUserMerchantNewTypeDefSavePermission = function (list, merchantCode, success, error) {
    var params = {};
    params.list = JSON.stringify(list);
    params.merchantCode = merchantCode;
    http.post(
        constant.BIZ_MERCHANT_NEWS_TYPE_DEF_SAVE,
        params,
        success,
        error
    );
};

//商家动态 skip:0,第0条开始,limit:10 10条/页,type:news
exports.bizUserMerchantNewPage = function (params, success, error) {
    var paramsNew = params;
    http.get(
        constant.BIZ_MERCHANT_NEWS_PAGE,
        paramsNew,
        success,
        error
    );
};

//商家动态 skip:0,第0条开始,limit:10 10条/页,type:news
exports.bizUuserMerchantNewsPageClerk = function (params, success, error) {
    var paramsNew = params;
    http.get(
        constant.BIZ_MERCHANT_NEWS_PAGE_CLERK,
        paramsNew,
        success,
        error
    );
};


//type:（不传就全部,bg,env,other）,skip:0 第0条开始,limit:10 10条/页,userId(商家用户id)
exports.bizUserMerchantAlbumList = function (type, skip, limit, merchantCode, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    params.skip = skip;
    params.limit = limit;
    params.type = type;
    http.get(
        constant.BIZ_USER_MERCHANT_ALBUM_LIST,
        params,
        success,
        error
    );
};

exports.bizUserMerchantAlbumAdd = function (type, fileUrls, success, error) {
    var params = {};
    params.type = type;
    params.fileUrls = fileUrls;
    http.post(
        constant.BIZ_USER_MERCHANT_ALBUM_ADD,
        params,
        success,
        error
    );
};

exports.bizUserMerchantAlbumEdit = function (id, type, fileUrls, success, error) {
    var params = {};
    params.id = id;
    params.type = type;
    params.fileUrls = fileUrls;
    http.post(
        constant.BIZ_USER_MERCHANT_ALBUM_EDIT,
        params,
        success,
        error
    );
};

exports.bizUserMerchantAlbumDel = function (id, success, error) {
    var params = {};
    params.id = id;
    http.post(
        constant.BIZ_USER_MERCHANT_ALBUM_DEL,
        params,
        success,
        error
    );
};

exports.bizUserMerchantAlbumDelType = function (type, success, error) {
    var params = {};
    params.type = type;
    http.post(
        constant.BIZ_USER_MERCHANT_ALBUM_DEL_TYPE,
        params,
        success,
        error
    );
};

//type:（不传就全部,bg,env,other）,skip:0 第0条开始,limit:10 10条/页,merchantCode(商家编码)
exports.bizUserMerchantCertList = function (merchantCode, skip, limit, type, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    params.skip = skip;
    params.limit = limit;
    params.type = type;
    http.get(
        constant.BIZ_USER_MERCHANT_CERT_LIST,
        params,
        success,
        error
    );
};

exports.bizUserMerchantCertAdd = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.BIZ_USER_MERCHANT_CERT_ADD,
        paramsNew,
        success,
        error
    );
};

exports.bizUserMerchantCertEdit = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.BIZ_USER_MERCHANT_CERT_EDIT,
        paramsNew,
        success,
        error
    );
};

exports.bizUserMerchantCertDel = function (id, success, error) {
    var params = {};
    params.id = id;
    http.post(
        constant.BIZ_USER_MERCHANT_CERT_DEL,
        params,
        success,
        error
    );
};

exports.bizUserMerchantCertDelType = function (type, success, error) {
    var params = {};
    params.type = type;
    http.post(
        constant.BIZ_USER_MERCHANT_CERT_DEL_TYPE,
        params,
        success,
        error
    );
};

//获取入驻费列表
exports.bizUserMerchantCheckInList = function (params, success, error) {
    var paramsNew = params;
    http.get(
        constant.BIZ_USER_MERCHANT_CHECKIN_LIST,
        paramsNew,
        success,
        error
    );
};

//获取商家账单列表
exports.bizUserMerchantBillList = function (skip, limit, success, error) {
    var params = {};
    params.skip = skip;
    params.limit = limit;
    http.get(
        constant.BIZ_USER_MERCHANT_BILL_LIST,
        params,
        success,
        error
    );
};

//商家账单添加项 dayTime:日期,name:名称,amount:金额,memo:备注,type:(income:收入,outcome:支出)
exports.bizUserMerchantBillAdd = function (dayTime, name, amount, memo, type, success, error) {
    var params = {};
    params.dayTime = dayTime;
    params.name = name;
    params.amount = amount;
    params.memo = memo;
    params.type = type;
    http.post(
        constant.BIZ_USER_MERCHANT_BILL_ADD,
        params,
        success,
        error
    );
};

//获取商家账单某天详情
exports.bizUserMerchantBillInfo = function (startDT, endDT, success, error) {
    var params = {};
    params.startDT = startDT;
    params.endDT = endDT;
    http.get(
        constant.BIZ_USER_MERCHANT_BILL_INFO,
        params,
        success,
        error
    );
};

//折扣活动新增 event,product,discountPrice,bonus,eventFileUrls,ProductFileUrls,pin
var discounteventNew = function (params, pin, success, error) {
    var paramsNew = params;
    paramsNew.pin = pin ? encrypt(pin) : null;
    http.post(
        constant.DISCOUNTEVENT_NEW,
        paramsNew,
        success,
        error
    );
};

exports.discounteventNew = function (params, pin, success, error) {
    if (rsaKey) {
        discounteventNew(params, pin, success, error);
    } else {
        rsa(
            (status, resultCode, message, data) => {
                discounteventNew(params, pin, success, error);
            },
            error
        );
    }
};


//佣金活动新增 event,product,bonus,eventFileUrls,ProductFileUrls,pin
var rewardeventNew = function (params, pin, success, error) {
    var paramsNew = params;
    paramsNew.pin = pin ? encrypt(pin) : null;
    http.post(
        constant.REWARDEVENT_NEW,
        paramsNew,
        success,
        error
    );
};

exports.rewardeventNew = function (params, pin, success, error) {
    if (rsaKey) {
        rewardeventNew(params, pin, success, error);
    } else {
        rsa(
            (status, resultCode, message, data) => {
                rewardeventNew(params, pin, success, error);
            },
            error
        );
    }
};



/**
 * //佣金活动新增不需要支付 event,product,bonus,eventFileUrls,ProductFileUrls,pin
 * @param params
 * @param pin
 * @param success
 * @param error
 */
exports.rewardEventNotChargeNew = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.REWARD_EVENT_NOT_CHARGE,
        paramsNew,
        success,
        error
    );
};

/**
 * 折扣活动新增不需要支付 event,product,discountPrice,bonus,eventFileUrls,ProductFileUrls,pin
 * @param params
 * @param ssuccess
 * @param error
 */
exports.discountEventNotChargeNew = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.DISCOUNT_EVENT_NOT_CHARGE,
        paramsNew,
        success,
        error
    );
};



/**
 * 活动分页(只取折扣和佣金)
 * 分页参数：page
 * 排序：sortType=distance/time
 * 业务类型：tagCodes，字符串数组
 * 距离：lng，lat，locationCityId
 * 商户：userId
 * 状态：statuses，字符串数组
 */
exports.eventPage = function (params, success, error) {
    var paramsNew = params;
    http.get(
        constant.EVENT_PAGE,
        paramsNew,
        success,
        error
    );
};

/**
 * 活动分页(只取折扣和佣金)
 * 分页参数：page
 * 排序：sortType=distance/time
 * 业务类型：tagCodes，字符串数组
 * 距离：lng，lat，locationCityId
 * 商户：userId
 * 状态：statuses，字符串数组
 */
exports.eventFastPageBefore = function (params, success, error) {
    var paramsNew = params;
    http.get(
        constant.EVENT_FAST_PAGE,
        paramsNew,
        success,
        error
    );
};
exports.eventFastPage = function (params, success, error) {
    var paramsNew = params;
    http.get(
        constant.EVENT_FAST_PAGE,
        paramsNew,
        success,
        error
    );
};

exports.eventFastPagePromise = (data) => {
    return new Promise((resolve, reject) => {
        http.get(
            constant.EVENT_FAST_PAGE,
            {
                ...data
            },
            (status, resultCode, message, data) => {
                resolve(data)
            },
            (status, resultCode, message, data) => {
                reject(null)
            }
        )
    })
}

/**
 * 特价商品
 * 分页参数：page
 * 排序：sortType=distance/time
 * 业务类型：tagCodes，字符串数组
 * 距离：lng，lat，locationCityId
 * 商户：userId
 * 状态：statuses，字符串数组
 */
exports.eventFastSpecialPage = function (params, success, error) {
    var paramsNew = params;
    http.get(
        constant.EVENT_FAST_SPECIAL_PAGE,
        paramsNew,
        success,
        error
    );
};

/**
 * 活动分页 (管理页使用-所有活动)
 * 分页参数：page
 * 排序：sortType=distance/time
 * 业务类型：tagCodes，字符串数组
 * 距离：lng，lat，locationCityId
 * 商户：userId
 * 状态：statuses，字符串数组
 */
exports.eventStorePage = function (params, success, error) {
    var params = params;
    http.get(
        constant.EVENT_FAST_STOREPAGE,
        // constant.EVENT_STOREPAGE,
        params,
        success,
        error
    );
};

exports.eventStorePagePromise = function (params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.EVENT_FAST_STOREPAGE,
            params,
            (status, resultCode, message, data) => {
                resolve(data)
            },
            (status, resultCode, message, data) => {
                reject(null)
            }
        )
    })
}
// EVENT_FAST_AGENTPAGE
exports.getAgentEventPage = function (params, success, error) {
    var params = params;
    http.get(
        constant.EVENT_FAST_AGENTPAGE,
        params,
        success,
        error
    );
};
/**
 * 活动分页 (商家首页使用-所有活动)
 * 分页参数：page
 * 排序：sortType=distance/time
 * 业务类型：tagCodes，字符串数组
 * 距离：lng，lat，locationCityId
 * 商户：userId
 * 状态：statuses，字符串数组
 */
exports.eventHomePage = function (params, success, error) {
    var params = params;
    http.get(
        constant.EVENT_HOMEPAGE,
        params,
        success,
        error
    );
};

/**
 * 活动分页 (商家首页使用-所有活动)
 * 分页参数：page
 * 排序：sortType=distance/time
 * 业务类型：tagCodes，字符串数组
 * 距离：lng，lat，locationCityId
 * 商户：userId
 * 状态：statuses，字符串数组
 */
exports.eventFastHomePage = function (params, success, error) {
    var params = params;
    http.get(
        constant.EVENT_FAST_HOMEPAGE,
        params,
        success,
        error
    );
};

exports.eventFastHomePagePromise = function (params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.EVENT_FAST_HOMEPAGE,
            params,
            (status, resultCode, message, data) => {
                resolve(data)
            },
            (status, resultCode, message, data) => {
                reject(null)
            }
        )
    })
}

/**
 * 首页推荐商品
 * @param params
 * @param success
 * @param error
 */
exports.recommend_event_page = function (params, success, error) {
    var params = params;
    http.get(
        constant.RECOMMEND_EVENT_PAGE,
        params,
        success,
        error
    );
};

/**
 * 甄选商品推荐
 * @param params
 * @param success
 * @param error
 */
exports.fastevent_guess = function (params, success, error) {
    var params = params;
    http.get(
        constant.FASTEVENT_GUESS,
        params,
        success,
        error
    );
};

/**
 * 推荐企业列表
 * @param params
 * @param success
 * @param error
 */
exports.biz_recommend_merchant_list_filter = function (params, success, error) {
    var params = params;
    http.get(
        constant.BIZ_RECOMMEND_MERCHANT_LIST_FILTER,
        params,
        success,
        error
    );
};

/**
 * 获取企业推荐类型
 * @param params
 * @param success
 * @param error
 */
exports.biz_recommend_merchant_tag_guess_list = function (params, success, error) {
    var paramsNew = params;
    http.get(
        constant.BIZ_RECOMMEND_MERCHANT_TAG_GUESS_LIST,
        paramsNew,
        success,
        error
    );
};

//购物车
/**
 * 添加购物车
 * @param params
 * @param success
 * @param error
 */
exports.cart_new_cart = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.CART_NEW_CART,
        paramsNew,
        success,
        error
    );
};

/**
 * 购物车数量
 * @param params
 * @param success
 * @param error
 */
exports.cart_count = function (success, error) {
    var paramsNew = {};
    http.get(
        constant.CART_COUNT,
        paramsNew,
        success,
        error
    );
};


/**
 * 购物车数量
 * @param params
 * @param success
 * @param error
 */
exports.cart_update_count = function (params, success, error) {
    http.post(
        constant.CART_UPDATE_COUNT,
        params,
        success,
        error
    );
};


/**
 * 删除购物车
 * @param ids
 * @param success
 * @param error
 */
exports.cart_del_carts = function (ids, success, error) {
    var paramsNew = {};
    if (ids) {
        paramsNew.ids = JSON.stringify(ids);
    }
    http.post(
        constant.CART_DEL_CARTS,
        paramsNew,
        success,
        error
    );
};

/**
 * 获取购物车列表
 * @param params
 * @param success
 * @param error
 */
exports.cart_list = function (success, error) {
    var paramsNew = {};
    http.get(
        constant.CART_LIST,
        paramsNew,
        success,
        error
    );
};

/**
 *
 * @param cartCode
 * @param success
 * @param error
 */
exports.cart_relate_coupons = function (cartCode, success, error) {
    var paramsNew = {};
    paramsNew.cartCode = cartCode;
    http.post(
        constant.CART_RELATE_COUPONS,
        paramsNew,
        success,
        error
    );
};

/**
 * 提交购物车订单
 * @param params
 * @param success
 * @param error
 */
exports.cart_submit_carts_pay = function (params, success, error) {
    var paramsNew = params;
    let url = constant.CART_SUBMIT_CARTS_PAY;
    if (constant.PAY_OFF == "test") {
        url = constant.CART_SUBMIT_CARTS_PAY_TEST;
    }
    http.post(
        url,
        paramsNew,
        success,
        error
    );
};

/**
 * 获取预充值抵扣金额
 * @param params
 * @param success
 * @param error
 */
exports.getDeductionAmount = function (params, success, error) {
    http.post(
        constant.CART_GET_DEDUCTION_AMOUNT,
        params,
        success,
        error
    );
};

//库存更新时间
exports.getMerchantStockUpdateTime = function (success, error) {
    var params = {};
    http.get(
        constant.BIZ_USER_MERCHANT_STOCK_TIME,
        params,
        success,
        error
    );
};

//库存列表
exports.merchantStockList = function (success, error) {
    var params = {};
    http.get(
        constant.BIZ_USER_MERCHANT_STOCK_LIST,
        params,
        success,
        error
    );
};

//库存添加项
exports.merchantStockSave = function (list, success, error) {
    var params = {};
    params.list = JSON.stringify(list);
    http.post(
        constant.BIZ_USER_MERCHANT_STOCK_SAVE,
        params,
        success,
        error
    );
};

//活动上架/下架 /1上架/2下架
exports.eventUpdateStatus = function (eventCode, status, success, error) {
    var params = {};
    params.eventCode = eventCode;
    params.status = status;
    http.post(
        constant.EVENT_UPDATESTATUS,
        params,
        success,
        error
    );
};

//设置已结束活动已读
exports.eventUpdateTimeOutReaded = function (eventCode, success, error) {
    var params = {};
    params.eventCode = eventCode;
    http.post(
        constant.EVENT_UPDATE_TIMEOUT_READED,
        params,
        success,
        error
    );
};

/*
//商品详情
//productCode 产品code
 */
exports.product_info = function (productCode, success, error) {
    var params = {};
    params.productCode = productCode;
    http.get(
        constant.PRODUCT_INFO,
        params,
        success,
        error
    );
};

/*
//内部活动-取消
//productCode 产品code
 */
exports.inrewardEventCancel = function (eventCode, success, error) {
    var params = {};
    params.eventCode = eventCode;
    http.post(
        constant.INTERNAL_REWARDEVENT_CANCEL,
        params,
        success,
        error
    );
};
/*
//活动详情
//productCode 产品code
 */
exports.rewardEvent_info = function (eventCode, success, error) {
    var params = {};
    params.eventCode = eventCode;
    http.get(
        constant.REWARDEVENT_INFO,
        params,
        success,
        error
    );
};
/*
//活动详情
//productCode 产品code
 */
exports.discountEvent_info = function (eventCode, success, error) {
    var params = {};
    params.eventCode = eventCode;
    http.get(
        constant.DISCOUNTEVENT_INFO,
        params,
        success,
        error
    );
};
/*
//活动详情-内部活动
//productCode 产品code
 */
exports.inrewardEventInfo = function (eventCode, success, error) {
    var params = {};
    params.eventCode = eventCode;
    http.get(
        constant.INTERNAL_REWARDEVENT_INFO,
        params,
        success,
        error
    );
};
/*
//活动详情-全民赚佣
//productCode 产品code
 */
exports.rebateEventInfo = function (eventCode, success, error) {
    var params = {};
    params.eventCode = eventCode;
    http.get(
        constant.REBATE_EVENT_INFO,
        params,
        success,
        error
    );
};
/*
//活动详情-原价活动
//productCode 产品code
 */
exports.originalEventInfo = function (eventCode, success, error) {
    var params = {};
    params.eventCode = eventCode;
    http.get(
        constant.ORIGINAL_EVENT_INFO,
        params,
        success,
        error
    );
};

/*
//新增客户订单-原价活动
 */
exports.originalEventNewSkuOrder = function (params, success, error) {
    http.post(
        constant.ORIGINAL_EVENT_NEWSKUORDER,
        params,
        success,
        error
    );
};

//分享模板
exports.userShareGet = function (id, success, error) {
    var params = {};
    params.id = id;
    http.get(
        constant.BIZ_USERSHARE_GET,
        params,
        success,
        error
    );
};

//添加分享
exports.userShareMineAdd = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.BIZ_USERSHARE_MINE_ADD,
        paramsNew,
        success,
        error
    );
};

//编辑分享
exports.userShareMineEdit = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.BIZ_USERSHARE_MINE_EDIT,
        paramsNew,
        success,
        error
    );
};

/*
//订单详情
//productCode 产品code
 */
exports.customer_order_info = function (orderCode, success, error) {
    var params = {};
    params.orderCode = orderCode;
    http.get(
        constant.CUSTOMER_ORDER_INFO,
        params,
        success,
        error
    );
};

/*
//新增订单
//order,couponIds
 */
exports.customer_order_new = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.CUSTOMER_ORDER_NEW,
        paramsNew,
        success,
        error
    );
};

/*
//分享打折新增订单
//order,couponIds
 */
exports.discount_order_new = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.DISCOUNT_ORDER_NEW,
        paramsNew,
        success,
        error
    );
};

/*
//接龙折扣新增订单
//order,couponIds
 */
exports.reward_order_new = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.REWARD_ORDER_NEW,
        paramsNew,
        success,
        error
    );
};

/*
//订单付款
//orderCode,pin
 */
var customer_order_pay = function (orderCode, pin, success, error) {
    var params = {};
    params.orderCode = orderCode;
    params.pin = pin ? encrypt(pin) : null;
    http.post(
        constant.CUSTOMER_ORDER_PAY,
        params,
        success,
        error
    );
};

exports.customer_order_pay = function (orderCode, pin, success, error) {
    if (rsaKey) {
        customer_order_pay(orderCode, pin, success, error);
    } else {
        rsa(
            (status, resultCode, message, data) => {
                customer_order_pay(orderCode, pin, success, error);
            },
            error
        );
    }
};

/*
//完成订单
//orderCode
 */
exports.customer_order_finish = function (orderCode, success, error) {
    var params = {};
    params.orderCode = orderCode;
    http.post(
        constant.CUSTOMER_ORDER_FINISH,
        params,
        success,
        error
    );
};

/*
//取消订单
//orderCode
 */
exports.customer_order_cancel = function (orderCode, success, error) {
    var params = {};
    params.orderCode = orderCode;
    http.post(
        constant.CUSTOMER_ORDER_CANCEL,
        params,
        success,
        error
    );
};

/*
//代理商签收
//orderCode
 */
exports.customer_order_sign = function (orderCode, success, error) {
    var params = {};
    params.orderCode = orderCode;
    http.post(
        constant.CUSTOMER_ORDER_SIGNORDER,
        params,
        success,
        error
    );
};

/*
//企业待办订单列表
//orderCode
 */
exports.customer_order_storetask_page = function (params, success, error) {
    http.get(
        constant.CUSTOMER_FAST_ORDER_STORETASK_PAGE,
        params,
        success,
        error
    );
};

/*
//隐藏订单
//orderCode
 */
exports.customer_order_hide = function (orderCode, success, error) {
    var params = {};
    params.orderCode = orderCode;
    http.post(
        constant.CUSTOMER_ORDER_HIDE,
        params,
        success,
        error
    );
};

/*
//活动取消(退款)
//eventCode
 */
exports.discountEventCancel = function (eventCode, success, error) {
    var params = {};
    params.eventCode = eventCode;
    http.post(
        constant.DISCOUNTEVENT_CANCEL,
        params,
        success,
        error
    );
};

/*
//活动取消(退款)
//eventCode
 */
exports.rewardEventCancel = function (eventCode, success, error) {
    var params = {};
    params.eventCode = eventCode;
    http.post(
        constant.REWARDEVENT_CANCEL,
        params,
        success,
        error
    );
};

/*
//获取可用优惠券
//[productCode] 产品code数组
 */
exports.coupon_mylist = function (productCode, success, error) {
    var params = {};
    if (productCode) {
        params.productCode = productCode;
    }
    http.get(
        constant.COUPON_MYLIST,
        params,
        success,
        error
    );
};

/**
 * 优惠券sku
 * @param productCode
 * @param success
 * @param error
 */
exports.coupon_myCounPonlist = function (onshelfCode, skuProperties, success, error) {
    var params = {};
    if (onshelfCode) {
        params.onshelfCode = onshelfCode;
        params.skuProperties = skuProperties;
    }
    http.get(
        constant.COUPON_MY_COUPON_LIST,
        params,
        success,
        error
    );
};

/**
 * 全民赚佣参与活动
 * @param eventCode
 * @param success
 * @param error
 */
exports.rebateEvent_attend = function (eventCode, success, error) {
    var params = {};
    params.eventCode = eventCode;
    http.post(
        constant.REBATE_EVENT_ATTEND,
        params,
        success,
        error
    );
};
/**
 *
 * @param eventCode
 * @param success
 * @param error
 */
exports.originalEvent_attend = function (eventCode, success, error) {
    var params = {};
    params.eventCode = eventCode;
    http.post(
        constant.ORIGINAL_EVENT_ATTEND,
        params,
        success,
        error
    );
};

/**
 *
 * @param eventCode
 * @param success
 * @param error
 */
exports.inRewardEvent_attend = function (eventCode, success, error) {
    var params = {};
    params.eventCode = eventCode;
    http.post(
        constant.INTERNAL_REWARDEVENT_ATTEND,
        params,
        success,
        error
    );
};
/*
//新增优惠券
//eventCode 活动code
 */
exports.discountEvent_attend = function (eventCode, success, error) {
    var params = {};
    params.eventCode = eventCode;
    http.post(
        constant.DISCOUNT_EVENT_ATTEND,
        params,
        success,
        error
    );
};

/*
//新增优惠券
//eventCode 活动code
 */
exports.rewardEvent_attend = function (eventCode, success, error) {
    var params = {};
    params.eventCode = eventCode;
    http.post(
        constant.REWARD_EVENT_ATTEND,
        params,
        success,
        error
    );
};

/*
//获取活动参与人数
//eventCode 活动code
 */
exports.eventAttend_page = function (eventCode, pageIndex, success, error) {
    var params = {};
    params.eventCode = eventCode;
    params.pageIndex = pageIndex;
    http.get(
        constant.EVENT_ATTEND_PAGE,
        params,
        success,
        error
    );
};

/*
//获取默认地址
//eventCode 活动code
 */
exports.customer_address_default = function (success, error) {
    var params = {};
    http.get(
        constant.CUSTOMER_ADDRESS_DEFAULT,
        params,
        success,
        error
    );
};

/*
//获取默认地址
//eventCode 活动code
 */
exports.customer_address_defaultAsync = function (params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.CUSTOMER_ADDRESS_DEFAULT,
            params,
            (status, resultCode, message, data) => {
                resolve({ status, resultCode, message, data, success: true })
            },
            (status, resultCode, message, data) => {
                resolve({ status, resultCode, message, data, success: false })
            }
        )
    })
};

/*
//获取用户订单
//status状态,分页page
 */
exports.customer_order_my_page = function (statuses, page, pageLimit, success, error) {
    if (d.user == null) {
        if (error) {
            error();
            return;
        }
    }
    var params = {};
    if (statuses) {
        params.statuses = JSON.stringify(statuses);
    }

    params.pageIndex = page;
    params.pageLimit = pageLimit;
    http.get(
        constant.CUSTOMER_ORDER_MY_PAGE,
        params,
        success,
        error
    );
};


/*
//获取用户订单
//区分线上线下
//status状态,分页page
 */
exports.customer_order_type_my_page = function (params, success, error) {
    if (d.user == null) {
        if (error) {
            error();
            return;
        }
    }

    http.get(
        constant.CUSTOMER_ORDER_MY_PAGE,
        params,
        success,
        error
    );

};

exports.customer_order_fastorder_info = function (code, success, error) {
    var params = {};
    params.code = code;
    http.get(
        constant.CUSTOMER_ORDER_FASTORDER_INFO,
        params,
        success,
        error
    );

};
/*
//获取用户订单
//status状态,分页page
 */
exports.customer_order_store_page = function (params, success, error) {
    if (d.user == null) {
        if (error) {
            error();
            return;
        }
    }

    http.get(
        constant.CUSTOMER_ORDER_STORE_MYPAGE,
        params,
        success,
        error
    );

};


/*
//提交物流订单
//orderCode,trackingNumber
 */
exports.customer_order_tracking_number = function (orderCode, trackingNumber, success, error) {
    var params = {};
    params.orderCode = orderCode;
    params.trackingNumber = trackingNumber;
    http.post(
        constant.CUSTOMER_ORDER_TRACKING_NUMBER,
        params,
        success,
        error
    );
};

/*
//查询物流信息
 */
exports.tracking_search = function (num, success, error) {
    var params = {};
    params.num = num;
    http.get(
        constant.TRACKING_SEARCH,
        params,
        success,
        error
    );
};


//获取分享参数
exports.getEventWxShareParams = function (eventCode, activityType, success, error) {
    var params = {};
    params.eventCode = eventCode;
    params.activityType = activityType;
    http.get(
        constant.EVENT_GET_WX_SHARE_PARAMS,
        params,
        success,
        error
    );
};

//修改活动信息 eventCode，event，eventFileJson
exports.updateEvent = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.EVENT_UPDATE,
        paramsNew,
        success,
        error
    );
};

//修改活动信息
exports.discountUpdateEvent = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.DISCOUNT_EVENT_UPDATE,
        paramsNew,
        success,
        error
    );
};

//修改活动信息
exports.rewardUpdateEvent = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.REWARD_EVENT_UPDATE,
        paramsNew,
        success,
        error
    );
};

//修改活动信息
exports.inrewardUpdateEvent = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.INTERNAL_REWARDEVENT_UPDATE,
        paramsNew,
        success,
        error
    );
};

//申请推广人
exports.promoter_apply = function (promoterCityId, applyName, ownerCode, success, error) {
    var params = {};
    params.promoterCityId = promoterCityId;
    params.applyName = applyName;
    params.ownerCode = ownerCode;
    http.post(
        constant.BIZ_USER_MERCHANT_PROMOTER_APPLY,
        params,
        success,
        error
    );
};


//推广收入
exports.promoter_pay_count_mine = function (startTime, endTime, success, error) {
    var params = {};
    params.startTime = startTime;
    params.endTime = endTime;
    http.get(
        constant.BIZ_USER_MERCHANT_PAY_COUNT_SCOPETIME_MINE,
        params,
        success,
        error
    );
};



/**
 * 获取推广员信息
 * @param success
 * @param error
 */
exports.cloud_kpi_user_relation_info = function (params,success, error) {
    http.get(
        constant.COLOUD_KPI_USER_RELATION_INFO,
        params,
        success,
        error
    );
};
/**
 * 获取推广员代理人状态  -1是无效状态，0是可申请，1是已成为代理人，2为审核中
 * @param success
 * @param error
 */
exports.biz_user_agent_partner_mine_status = function (success, error) {
    var params = {};
    http.get(
        constant.BIZ_USER_AGENT_PARTNER_MINE_STATUS,
        params,
        success,
        error
    );
};


/**
 * 推广员升级为代理合伙人
 * @param license 营业执照
 * @param openingPermit 手持身份证照片
 * @param idCardFront 身份证正面照
 * @param idCardBack 身份证反面照
 * @param success
 * @param error
 */
exports.biz_user_agent_partner_apply = function (license, openingPermit, idCardFront, idCardBack, success, error) {
    var params = {};
    params.license = license;
    params.openingPermit = openingPermit;
    params.idCardFront = idCardFront;
    params.idCardBack = idCardBack;
    http.post(
        constant.BIZ_USER_AGENT_PARTNER_APPLY,
        params,
        success,
        error
    );
};

/**
 * 代理合伙人发展推广员
 * @param ownerId  代理人id
 * @param success
 * @param error
 */
exports.biz_promoter_relation_add = function (params, success, error) {

    http.post(
        constant.BIZ_PROMOTER_RELATION_ADD,
        params,
        success,
        error
    );
};

/**
 * 代理人的推广员分页
 * @param index
 * @param limit
 * @param success
 * @param error
 */
exports.biz_promoter_relation_mine_page = function (index, limit, success, error) {
    var params = {};
    params.index = index;
    params.limit = limit;
    http.get(
        constant.BIZ_PROMOTER_RELATION_MINE_PAGE,
        params,
        success,
        error
    );
};

/**
 * 获取推广人城市列表
 * @param success
 * @param error
 */
exports.biz_promoter_relation_user_city_list = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.BIZ_PROMOTER_RELATION_USER_CITY_LIST,
        params,
        success,
        error
    );
};

/**
 * 推广员收入
 * @param userId
 * @param success
 * @param error
 */
exports.biz_promoter_relation_promoter_income = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.BIZ_PROMOTER_RELATION_PROMOTER_INCOME,
        params,
        success,
        error
    );
};
/**
 * 推广员企业数量
 * @param userId
 * @param success
 * @param error
 */
exports.biz_promoter_relation_promoter_merchant_count = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.BIZ_PROMOTER_RELATION_PROMOTER_MERCHANT_COUNT,
        params,
        success,
        error
    );
};








/**
 * 合伙人收入
 * @param userId
 * @param success
 * @param error
 */
exports.biz_promoter_relation_partner_income = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.BIZ_PROMOTER_RELATION_PARTNER_INCOME,
        params,
        success,
        error
    );
};
/**
 * 合伙人企业数量
 * @param userId
 * @param success
 * @param error
 */
exports.biz_promoter_relation_partner_merchant_count = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.BIZ_PROMOTER_RELATION_PARTNER_MERCHANT_COUNT,
        params,
        success,
        error
    );
};

/**
 * 合伙人所推广的商家分类
 * @param userId
 * @param success
 * @param error
 */
exports.biz_promoter_relation_user_tag_list = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.BIZ_PROMOTER_RELATION_USER_TAG_LIST,
        params,
        success,
        error
    );
};





/**
 * 团队收入
 * @param userId
 * @param success
 * @param error
 */
exports.biz_promoter_relation_team_income = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.BIZ_PROMOTER_RELATION_TEAM_INCOME,
        params,
        success,
        error
    );
};
/**
 * 团队企业数量
 * @param userId
 * @param success
 * @param error
 */
exports.biz_promoter_relation_team_merchant_count = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.BIZ_PROMOTER_RELATION_TEAM_MERCHANT_COUNT,
        params,
        success,
        error
    );
};


/**
 * 获取团队推广员列表
 * @param userId
 * @param skip
 * @param limit
 * @param success
 * @param error
 */
exports.biz_promoter_relation_user_promoter_list = function (userId, skip, limit, success, error) {
    var params = {};
    params.userId = userId;
    params.skip = skip;
    params.limit = limit;
    http.get(
        constant.BIZ_PROMOTER_RELATION_USER_PROMOTER_LIST,
        params,
        success,
        error
    );
};

/**
 * 获取团队的合伙人
 * @param userId
 * @param skip
 * @param limit
 * @param success
 * @param error
 */
exports.biz_promoter_relation_user_partner_list = function (userId, skip, limit, success, error) {
    var params = {};
    params.userId = userId;
    params.skip = skip;
    params.limit = limit;
    http.get(
        constant.BIZ_PROMOTER_RELATION_USER_PARTNER_LIST,
        params,
        success,
        error
    );
};

/**
 * 旗下推广员，不分合伙人和推广员
 * @param userId
 * @param skip
 * @param limit
 * @param success
 * @param error
 */
exports.biz_promoter_relation_user_team_list = function (userId, skip, limit, success, error) {
    var params = {};
    params.userId = userId;
    params.skip = skip;
    params.limit = limit;
    http.get(
        constant.BIZ_PROMOTER_RELATION_USER_TEAM_LIST,
        params,
        success,
        error
    );
};


/**
 * 下级的用户团队列表
 * @param userId
 * @param skip
 * @param limit
 * @param success
 * @param error
 */
exports.biz_promoter_relation_user_lower_team_list = function (userId, lowerId, skip, limit, success, error) {
    var params = {};
    params.userId = userId;
    params.lowerId = lowerId;
    params.skip = skip;
    params.limit = limit;
    http.get(
        constant.BIZ_PROMOTER_RELATION_USER_LOWER_TEAM_LIST,
        params,
        success,
        error
    );
};

/**
 * 获取我推广的收入和企业
 * @param userId
 * @param success
 * @param error
 */
exports.biz_promoter_relation_user_info = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.BIZ_PROMOTER_RELATION_USER_INFO,
        params,
        success,
        error
    );
};

/**
 * 获取我下级给我带来的收益和下级的企业数统计
 * @param userId
 * @param lowerId
 * @param success
 * @param error
 */
exports.biz_promoter_relation_user_lower_info = function (userId, lowerId, success, error) {
    var params = {};
    params.userId = userId;
    params.lowerId = lowerId;
    http.get(
        constant.BIZ_PROMOTER_RELATION_USER_LOWER_INFO,
        params,
        success,
        error
    );
};

/**
 * 获取我团队给我带来的收益
 * @param userId
 * @param lowerId
 * @param success
 * @param error
 */
exports.biz_promoter_relation_user_team_info = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.BIZ_PROMOTER_RELATION_USER_TEAM_INFO,
        params,
        success,
        error
    );
};

/**
 *
 * @param userId
 * @param success
 * @param error
 */
exports.biz_promoter_relation_user_team_count = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.BIZ_PROMOTER_RELATION_USER_TEAM_COUNT,
        params,
        success,
        error
    );
};

exports.biz_promoter_relation_user_lower_team_count = function (userId, lowerId, success, error) {
    var params = {};
    params.userId = userId;
    params.lowerId = lowerId;
    http.get(
        constant.BIZ_PROMOTER_RELATION_USER_LOWER_TEAM_COUNT,
        params,
        success,
        error
    );
};



/**
 * 推广员获取商家列表
 * @param userId
 * @param skip
 * @param limit
 * @param startDT
 * @param endDT
 * @param merchantCityId
 * @param tagCode
 * @param success
 * @param error
 */
exports.biz_promoter_relation_user_merchant_list = function (userId, skip, limit, startDT, endDT, merchantCityId, tagCode, success, error) {
    var params = {};
    params.userId = userId;
    params.skip = skip;
    params.limit = limit;
    params.startDT = startDT;
    params.endDT = endDT;
    params.merchantCityId = merchantCityId;
    params.tagCode = tagCode;
    http.get(
        constant.BIZ_PROMOTER_RELATION_USER_MERCHANT_LIST,
        params,
        success,
        error
    );
};


/**
 *获取商家数量
 * @param userId
 * @param skip
 * @param limit
 * @param startDT
 * @param endDT
 * @param merchantCityId
 * @param tagCode
 * @param success
 * @param error
 */
exports.biz_promoter_relation_user_merchant_count = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.BIZ_PROMOTER_RELATION_USER_MERCHANT_COUNT,
        params,
        success,
        error
    );
};

//学习乐园
exports.promoter_biz_doc_page_filter = function (type, pageIndex, pageLimit, media, success, error) {
    var params = {};
    params.type = type;
    params.pageLimit = pageLimit;
    params.pageIndex = pageIndex;
    params.media = media;
    http.get(
        constant.BIZ_USER_MERCHANT_TASK_BIZ_PAGE_FILTER,
        params,
        success,
        error
    );
};

//新学习乐园首页
exports.biz_learn_public_index = function (success, error) {
    var params = {};
    http.get(
        constant.BIZ_LRARN_PUBLIC_INDEX,
        params,
        success,
        error
    );
};


//新学习乐园首页筛选列表
exports.biz_learn_public_filter_tag = function (params, success, error) {
    http.get(
        constant.BIZ_LEARN_PUBLIC_FILTER_TAG,
        params,
        success,
        error
    );
};

//系统介绍二级获取数据
exports.biz_learn_public_get_list = function (params, success, error) {
    var params = params;
    http.get(
        constant.BIZ_LRARN_PUBLIC_GET_LIST,
        params,
        success,
        error
    );
};

//阅读/点播/分享统计
exports.biz_learn_public_count = function (id, type, success, error) {
    var params = {};
    params.id = id;
    params.type = type;
    http.get(
        constant.BIZ_LRARN_PUBLIC_COUNT,
        params,
        success,
        error
    );
};

//推广收入明细
exports.promoter_pay_count_detail_mine = function (pageIndex, pageLimit, startTime, endTime, success, error) {
    var params = {};
    params.pageIndex = pageIndex;
    params.pageLimit = pageLimit;
    params.startTime = startTime;
    params.endTime = endTime;
    http.get(
        constant.BIZ_USER_MERCHANT_PAY_SETTLE_SCOPETIME_MINE,
        params,
        success,
        error
    );
};

//获取我某个城市推广店
exports.promoter_city_count_mine = function (merchantCityId, days, startTime, endTime, success, error) {
    var params = {};
    params.merchantCityId = merchantCityId;
    params.days = days;
    params.startTime = startTime;
    params.endTime = endTime;
    http.get(
        constant.BIZ_USER_MERCHANT_COUNT_MINE,
        params,
        success,
        error
    );
};


//获取我某个城市推广店 入驻的
exports.promoter_query_scoptime_mine = function (merchantCityId, pageIndex, pageLimit, startTime, endTime, success, error) {
    var params = {};
    params.merchantCityId = merchantCityId;
    params.pageLimit = pageLimit;
    params.pageIndex = pageIndex;
    params.startTime = startTime;
    params.endTime = endTime;
    http.get(
        constant.BIZ_USER_MERCHANT_QUERY_SCOPETIME_MINE,
        params,
        success,
        error
    );
};

//获取我某个城市推广店 即将到期
exports.promoter_query_expire_daytime_mine = function (merchantCityId, pageIndex, pageLimit, days, success, error) {
    var params = {};
    params.merchantCityId = merchantCityId;
    params.pageLimit = pageLimit;
    params.pageIndex = pageIndex;
    params.days = days;
    http.get(
        constant.BIZ_USER_MERCHANT_PAY_EXPIRE_DAYTIME_MINE,
        params,
        success,
        error
    );
};

//获取我某个城市推广店 已经到期
exports.promoter_query_expire_mine = function (merchantCityId, pageIndex, pageLimit, success, error) {
    var params = {};
    params.merchantCityId = merchantCityId;
    params.pageLimit = pageLimit;
    params.pageIndex = pageIndex;
    http.get(
        constant.BIZ_USER_MERCHANT_PAY_EXPIRE_MINE,
        params,
        success,
        error
    );
};



//申请推广人状态
exports.promoter_status = function (success, error) {
    var params = {};
    http.get(
        constant.BIZ_USER_MERCHANT_PROMOTER_STATUS,
        params,
        success,
        error
    );
};

//获取推广商家列表
exports.promoter_list = function (merchantCityId, skip, limit, success, error) {
    var params = {};
    params.merchantCityId = merchantCityId;
    params.skip = skip;
    params.limit = limit;
    http.get(
        constant.BIZ_USER_MERCHANT_MY_LIST,
        params,
        success,
        error
    );
};
//获取推广商家数量
exports.promoter_count = function (merchantCityId, success, error) {
    var params = {};
    params.merchantCityId = merchantCityId;
    http.get(
        constant.BIZ_USER_MERCHANT_MY_COUNT,
        params,
        success,
        error
    );
};

//获取已经推广的商家
exports.promoter_mine_list = function (success, error) {
    var params = {};
    http.get(
        constant.BIZ_USER_MERCHANT_PROMOTER_MINE_CITY,
        params,
        success,
        error
    );
};

//获取名片直播列表
exports.clerk_live_list = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.MERCHANT_CLERK_LIVE_LIST,
        params,
        success,
        error
    );
};


//获取我的职位列表
exports.clerk_mine_list = function (skip, limit, filter, success, error) {
    var params = {};
    params.skip = skip;
    params.limit = limit;
    params.filter = filter;
    http.get(
        constant.BIZ_USER_MERCHANT_CLERK_MINE_LIST,
        params,
        success,
        error
    );
};

/**
 *获取谁看过我的名片
 * @param clerkId
 * @param success
 * @param error
 */
exports.clerk_brow_records = function (clerkId, success, error) {
    var params = {};
    params.clerkId = clerkId;
    http.get(
        constant.BIZ_MERCHANT_CLERK_BROW_RECORDS,
        params,
        success,
        error
    );
};

/**
 *提交名片热度
 * @param clerkId
 * @param success
 * @param error
 */
exports.clerk_update_hot = function (clerkId, success, error) {
    var params = {};
    params.clerkId = clerkId;
    http.post(
        constant.BIZ_MERCHANT_CLERK_UPDATE_HOT,
        params,
        success,
        error
    );
};

/**
 * 提交记录分享次数
 * @param clerkId
 * @param success
 * @param error
 */
exports.clerk_update_share = function (clerkId, success, error) {
    var params = {};
    params.clerkId = clerkId;
    http.post(
        constant.BIZ_MERCHANT_CLERK_UPDATE_SHARE,
        params,
        success,
        error
    );
};

/**
 * 删除临时名片
 * @param id 名片id userId：用户id
 * @param success
 * @param error
 */
exports.clerk_temporary_delete = function (id, userId, success, error) {
    var params = {};
    params.id = id;
    params.userId = userId;
    http.post(
        constant.BIZ_MERCHANT_CLERK_DELETE_TEMPORARY,
        params,
        success,
        error
    );
};

/**
 * 获取职员数量
 * @param success
 * @param error
 */
exports.clerk_user_count = function (merchantCode, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    http.get(
        constant.BIZ_CLERK_USER_COUNT,
        params,
        success,
        error
    );
};

/**
 * 获取我的名片数量
 * @param success
 * @param error
 */
exports.clerk_user_mine_count = function (success, error) {
    var params = {};
    http.get(
        constant.BIZ_CLERK_USER_MINE_COUNT,
        params,
        success,
        error
    );
};

//获取我的职员列表
exports.clerk_list = function (skip, limit, filter, success, error) {
    var params = {};
    params.skip = skip;
    params.limit = limit;
    params.filter = filter;
    http.get(
        constant.BIZ_USER_MERCHANT_CLERK_LIST,
        params,
        success,
        error
    );
};

//获取我的职员列表
exports.im_clerk_list = function (skip, limit, filter, merchantCode, success, error) {
    var params = {};
    params.skip = skip;
    params.limit = limit;
    params.filter = filter;
    params.merchantCode = merchantCode;
    http.get(
        constant.BIZ_USER_MERCHANT_CLERK_LIST,
        params,
        success,
        error
    );
};

//获取职员申请列表
exports.clerk_apply_list = function (skip, limit, success, error) {
    var params = {};
    params.skip = skip;
    params.limit = limit;
    http.get(
        constant.BIZ_USER_MERCHANT_CLERK_APPLY_LIST,
        params,
        success,
        error
    );
};


//获取职员申请列表
exports.clerk_apply_list_params = function (params, skip, limit, success, error) {
    params.skip = skip;
    params.limit = limit;
    http.get(
        constant.BIZ_USER_MERCHANT_CLERK_APPLY_LIST,
        params,
        success,
        error
    );
};

//获取职员申请列表
exports.clerk_apply_list_permission = function (merchantCode, skip, limit, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    params.skip = skip;
    params.limit = limit;
    http.get(
        constant.BIZ_USER_MERCHANT_CLERK_APPLY_LIST,
        params,
        success,
        error
    );
};

//申请名片
exports.clerk_apply = function (params, success, error) {

    http.post(
        constant.BIZ_USER_MERCHANT_CLERK_APPLY,
        params,
        success,
        error
    );
};

//申请名片
exports.clerk_mine_info = function (params, success, error) {
    http.post(
        constant.BIZ_USER_MERCHANT_CLERK_MINE_INFO,
        params,
        success,
        error
    );
};

exports.get_clerk_mine_info = function (merchantCode, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    http.get(
        constant.BIZ_USER_MERCHANT_CLERK_MINE_INFO,
        params,
        success,
        error
    );
};

//获取场合中的名片列表
exports.clerk_situation_page_list = function (userId, groupId, skip, limit, lng, lat, orderBy, filter, tagCode, success, error) {
    var params = {};
    params.userId = userId;
    params.groupId = groupId;
    params.skip = skip;
    params.limit = limit;
    params.orderBy = orderBy;
    params.lng = lng;
    params.lat = lat;
    params.filter = filter;
    params.tagCode = tagCode;
    http.get(
        constant.BIZ_USER_CLERK_SITUATION_GET_PAGE_LIST,
        params,
        success,
        error
    );
};

/**
 *获取场合中分类
 * @param id --房间id
 * @param success
 * @param error
 */
exports.clerk_situation_get_code = function (id, success, error) {
    var params = {};
    params.id = id;
    http.get(
        constant.BIZ_USER_CLERK_SITUATION_GET_TAG_CODE,
        params,
        success,
        error
    );
};

/**
 *批量收藏
 * @param userId
 * @param clerks
 * @param success
 * @param error
 */

exports.clerk_situation_add_foreach = function (clerks, success, error) {
    var params = {};
    params.clerks = JSON.stringify(clerks);
    http.post(
        constant.BIZ_USER_CLERK_SITUATION_ADD_FOREACH,
        params,
        success,
        error
    );
};


/**
 *扫一扫交换名片
 * @param merchantCode
 * @param clerkId
 * @param hisUserId
 * @param userId
 */

exports.clerk_user_exchange = function (merchantCode, clerkId, hisUserId, userId, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    params.clerkId = clerkId;
    params.hisUserId = hisUserId;
    params.userId = userId;
    http.post(
        constant.BIZ_CLERK_USER_SITUATIONREL_EXCHANGE_CLERK,
        params,
        success,
        error
    );
};

exports.clerk_user_exchange_setRead = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.post(
        constant.BIZ_CLERK_USER_SITUATIONREL_SETREAD,
        params,
        success,
        error
    );
};

exports.clerk_situation_delete = function (groupIds, success, error) {
    var params = {};
    params.groupIds = JSON.stringify(groupIds);
    http.post(
        constant.BIZ_USER_MERCHANT_DELETE_SITUATION,
        params,
        success,
        error
    );
};
/**
 * 编辑场合
 * @param param
 * @param success
 * @param error
 */
exports.clerk_situation_eidt = function (param, success, error) {
    http.post(
        constant.BIZ_USER_MERCHANT_SITUATION_EIDT,
        param,
        success,
        error
    );
};


//从场合中删除名片
exports.clerk_situation_delete_clerk = function (id, success, error) {
    var params = {};
    params.id = id;
    http.post(
        constant.BIZ_USER_CLERK_SITUATION_DELETE_BY_KEY,
        params,
        success,
        error
    );
};

//添加浏览名片记录
exports.clerk_browsingel_add = function (merchantCode, clerkId, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    params.clerkId = clerkId;
    http.post(
        constant.BIZ_CLERKBROWSINGREL_ADD,
        params,
        success,
        error
    );
};

//删除浏览名片记录
exports.clerk_browsingel_del = function (clerkIds, success, error) {
    var params = {};
    params.clerkIds = clerkIds;
    http.post(
        constant.BIZ_CLERKBROWSINGREL_DELETEBYCLERKIDS,
        params,
        success,
        error
    );
};


//搜索名片或房间
exports.clerk_clerksituation_getClerkSituationSearch = function (filter, type, success, error) {
    var params = {};
    params.filter = filter;
    params.type = type;
    http.get(
        constant.BIZ_CLERKBROWSINGREL_GETCLERKSITUATIONSEARCH,
        params,
        success,
        error
    );
};


//获取浏览记录列表
exports.clerk_browsingel_get_list = function (skip, limit, success, error) {
    var params = {};
    params.skip = skip;
    params.limit = limit;
    http.get(
        constant.BIZ_CLERKBROWSINGREL_GETLISTBYUSERID,
        params,
        success,
        error
    );
};


//获取房间信息
exports.getOccasionInfo = function (groupId, success, error) {
    var params = {};
    params.id = groupId;
    http.get(
        constant.BIZ_CLERKSITUATION_GETCLERKBYSITUATION,
        params,
        success,
        error
    );
};

/**
 * 获取分行业名片
 * @param filter
 * @param success
 * @param error
 */
exports.getClerkMineListByFilter = function (params, success, error) {
    http.get(
        constant.BIZ_USER_MERCHANT_CLERK_MINE_LIST_BY_FILTER,
        params,
        success,
        error
    );
};


//获取我的名片收藏列表
exports.getClerkFavoriteList = function (params, success, error) {
    http.get(
        constant.BIZ_CLERKUSERMERCHANTREL_PAGELIST,
        params,
        success,
        error
    );
};

//新增名片收藏
exports.clerk_situation_add_clerk = function (params, success, error) {
    http.post(
        constant.BIZ_USER_CLERK_SITUATION_ADD,
        params,
        success,
        error
    );
};
exports.clerk_situation_add_clerk_promis = function (params) {
    return new Promise((resolve, reject) => {
        http.post(
            constant.BIZ_USER_CLERK_SITUATION_ADD,
            params,
            () => {
                resolve(true)
            },
            () => {
                reject(false)
            }
        );
    })
}

//取消名片收藏
exports.clerk_situation_delete_ids = function (params, success, error) {
    http.post(
        constant.BIZ_USER_CLERK_SITUATION_DELETE_BY_IDS,
        params,
        success,
        error
    );
};
exports.clerk_situation_delete_ids_promise = function (params) {
    return new Promise((resolve, reject) => {
        http.post(
            constant.BIZ_USER_CLERK_SITUATION_DELETE_BY_IDS,
            params,
            () => {
                resolve(true)
            },
            () => {
                reject(false)
            }
        );
    })
}
//验证是否有改员工
exports.clerk_apply_check = function (merchantCode, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    http.get(
        constant.BIZ_USER_MERCHANT_CLERK_APPLY_CHECK,
        params,
        success,
        error
    );
};

exports.clerk_apply_check_status = function (merchantCode, userId, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    params.userId = userId;
    http.get(
        constant.BIZ_USER_MERCHANT_CLERK_STATUS,
        params,
        success,
        error
    );
};

//根据多个商家code获取我的团队
exports.clerk_apply_check_listByRoleSmall = function (merchantCodes, success, error) {
    var params = {};
    params.merchantCodes = merchantCodes;
    http.get(
        constant.BIZ_USER_MERCHANT_CLERK_LISTBOLEMALL,
        params,
        success,
        error
    );
};

//删除员工
exports.clerk_apply_del = function (id, success, error) {
    var params = {};
    params.id = id;
    http.post(
        constant.BIZ_USER_MERCHANT_CLERK_DEL,
        params,
        success,
        error
    );
};

exports.clerk_apply_merchant_del = function (id, merchantCode, success, error) {
    var params = {};
    params.id = id;
    params.merchantCode = merchantCode;
    http.post(
        constant.BIZ_USER_MERCHANT_CLERK_DEL,
        params,
        success,
        error
    );
};

exports.clerk_info = function (id, success, error) {
    var params = {};
    params.id = id;
    http.get(
        constant.BIZ_USER_MERCHANT_CLERK_INFO,
        params,
        success,
        error
    );
};


//是否同意申请
exports.clerk_apply_handle = function (id, status, success, error) {
    var params = {};
    params.id = id;
    params.status = status;
    http.post(
        constant.BIZ_USER_MERCHANT_CLERK_APPLY_HANDLE,
        params,
        success,
        error
    );
};

//是否同意申请
exports.clerk_apply_merchant_handle = function (id, status, merchantCode, success, error) {
    var params = {};
    params.id = id;
    params.status = status;
    params.merchantCode = merchantCode;
    http.post(
        constant.BIZ_USER_MERCHANT_CLERK_APPLY_HANDLE,
        params,
        success,
        error
    );
};

//获取名片模板信息
exports.clerk_template_get = function (id, success, error) {
    var params = {};
    params.id = id;
    http.get(
        constant.BIZ_USER_CLERK_TEMPLATE_GET,
        params,
        success,
        error
    );
};


//获取名片模板列表
exports.clerk_template_list = function (clerkId, success, error) {
    var params = {};
    params.clerkId = clerkId;
    http.get(
        constant.BIZ_USER_CLERK_TEMPLATE_LIST,
        params,
        success,
        error
    );
};

//获取名片模板列表
exports.clerk_template_list_mine = function (success, error) {
    var params = {};
    http.get(
        constant.BIZ_USER_CLERK_TEMPLATE_LIST_MINE,
        params,
        success,
        error
    );
};

//删除名片模板
exports.clerk_template_del = function (id, success, error) {
    var params = {};
    params.id = id;
    http.post(
        constant.BIZ_USER_CLERK_TEMPLATE_DEL,
        params,
        success,
        error
    );
};


//名片是否收藏
exports.clerk_check_follow = function (clerkId, success, error) {
    var params = {};
    params.clerkId = clerkId;
    http.get(
        constant.BIZ_USER_MERCHANT_CLERK_FOLLOW,
        params,
        success,
        error
    );
};

//添加名片模板
exports.clerk_template_add = function (params, success, error) {
    http.post(
        constant.BIZ_USER_CLERK_TEMPLATE_ADD,
        params,
        success,
        error
    );
};

//名片模板编辑
exports.clerk_template_edit = function (params, success, error) {
    http.post(
        constant.BIZ_USER_CLERK_TEMPLATE_EDIT,
        params,
        success,
        error
    );
};


//留言添加
exports.clerk_share_mine_add = function (params, success, error) {
    http.post(
        constant.BIZ_USER_MERCHANT_SHARE_MINE_ADD,
        params,
        success,
        error
    );
};

// 创建场合房间
// userId:用户id groupName:房间名, headimg:房间头像 intro:房间简介
exports.clerk_situation_add = function (params, success, error) {
    http.post(
        constant.BIZ_CLERKSITUATION_ADD,
        params,
        success,
        error
    );
};

//新增临时名片
/*
* userId：当前用户的id
* name:姓名,
* company:单位,
* companyShort:单位简称,
* phone:电话,
* email:邮箱,
* addr:地址,
* sex:性别,
* posistion：职位,
* qq:QQ,
* wx:微信
* */
exports.addTemporaryClerk = function (params, success, error) {
    http.post(
        constant.BIZ_USERMERCHANTCLERK_ADDTEMPORARY,
        params,
        success,
        error
    );
};

//获取我参与的房间 （创建， 加入）
// pageLimit：每页多少条
// pageIndex: 第几页
// userId:用户id
exports.getJoinOccasionList = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    //params.pageIndex = pageIndex;
    //params.pageLimit = pageLimit;
    http.get(
        constant.BIZ_CLERKUSERSITUATIONREL_GETJOINEDLIST,
        params,
        success,
        error
    );
};

//获取我收藏名片的行业类别
exports.getClerkFavoriteTagList = function (params, success, error) {
    http.get(
        constant.BIZ_CLERKUSERMERCHANTREL_GETTAGCODEBYUSERID,
        params,
        success,
        error
    );
};

//添加名片到房间中
exports.addClerkToOccasion = function (params, success, error) {
    http.post(
        constant.BIZ_CLERKUSERSITUATIONREL_ADD,
        params,
        success,
        error
    );
};
//merchant end

exports.wechatLoginParams = function (success, error) {
    var params = {};
    http.post(
        constant.WECHAT_LOGIN_PARAMS,
        params,
        success,
        error
    );
};

var wechatLoginByStepHandler = function (params, success, error) {
    var key = util.random(16);
    var paramsNew = params;
    paramsNew.key = encrypt(key);
    http.post(
        constant.WECHAT_LOGIN_STEP_HANDLER,
        paramsNew,
        (st, re, me, da) => {
            init(
                key,
                da,
                (err) => {
                    if (!err) {
                        profile(
                            (status, resultCode, message, data) => {
                                if (success) {
                                    success(status, resultCode, message, data);
                                }
                            },
                            error,
                            da.id
                        );
                    } else {
                        error(500, 'login.error', "登录失败!", null);
                    }
                },
                false
            );
        },
        error
    );
}
/**
 *验证苹果id
 */
exports.userLoginByStep = function (params, success, error) {
    var key = util.random(16);
    var params = params;
    params.key = encrypt(key);
    http.post(
        constant.USERLOGINBYSTEP,
        params,
        success,
        error
    );
};

exports.userLoginBySteplognin = function (params, success, error) {
    var key = util.random(16);
    var paramsNew = params;
    paramsNew.key = encrypt(key);
    http.post(
        constant.USERLOGINBYSTEP,
        paramsNew,
        (st, re, me, da) => {
            if (da && da.id) {
                init(
                    key,
                    da,
                    (err) => {
                        if (!err) {
                            profile(
                                (status, resultCode, message, data) => {
                                    if (success) {
                                        success(status, resultCode, message, data);
                                    }
                                },
                                error,
                                da.id
                            );
                        } else {
                            error(500, 'login.error', "登录失败!", null);
                        }
                    },
                    false
                );
            } else {
                if (success) {
                    success(st, re, me, da);
                }
            }
        },
        error
    );
}

/**
 *解除苹果绑定
 */
exports.unbindingApple = function (params, success, error) {
    var params = params;
    http.post(
        constant.UNBINDINDINGAPPLE,
        params,
        success,
        error
    );
};

exports.wechatLoginByStepHandler = function (params, success, error) {
    if (rsaKey) {
        wechatLoginByStepHandler(params, success, error);
    } else {
        rsa(
            (status, resultCode, message, data) => {
                wechatLoginByStepHandler(params, success, error);
            },
            error
        );
    }
};

exports.wxmlQrcodeMap = function (userId, merchantCode, size, scene, page, success, error) {
    var params = {};
    params.userId = userId;
    params.merchantCode = merchantCode;
    params.size = size;
    params.scene = scene;
    params.page = page;
    params.appId = IndustryConstant.wxMinAppIdZCRS;
    http.get(
        constant.WECHAT_WXML_QRCODEMAP,
        params,
        success,
        error
    );
};

exports.wxmlQrcodeMapOther = function (userId, merchantCode, size, scene, page, success, error) {
    var params = {};
    params.userId = userId;
    params.merchantCode = merchantCode;
    params.size = size;
    params.scene = scene;
    params.page = page;
    params.appId = IndustryConstant.wxMerchantAppId;
    http.get(
        constant.WECHAT_WXML_QRCODEMAP,
        params,
        success,
        error
    );
};

/**
 * 附带小程序Id
 * @param userId
 * @param merchantCode
 * @param size
 * @param scene
 * @param page
 * @param success
 * @param error
 */
exports.wxmlQrcodeMapWithId = function (userId, merchantCode, size, scene, page, wxMinId, success, error) {
    var params = {};
    params.userId = userId;
    params.merchantCode = merchantCode;
    params.size = size;
    params.scene = scene;
    params.page = page;
    params.appId = wxMinId ? wxMinId : IndustryConstant.wxMinAppIdZCRS;
    http.get(
        constant.WECHAT_WXML_QRCODEMAP,
        params,
        success,
        error
    );
};


var wechatLogin = function (code, success, error) {
    var key = util.random(16);
    var params = {};
    params.code = code;
    params.key = encrypt(key);
    params.appid = IndustryConstant.wxAppId;
    http.post(
        constant.WECHAT_LOGIN_STEP,
        params,
        (st, re, me, da) => {
            init(
                key,
                da,
                (err) => {
                    if (!err) {
                        profile(
                            (status, resultCode, message, data) => {
                                if (success) {
                                    success(status, resultCode, message, data);
                                }
                            },
                            error,
                            da.id
                        );
                    } else {
                        error(500, 'login.error', "登录失败!", null);
                    }
                },
                false
            );
        },
        error
    );
};

exports.wechatLogin = function (code, success, error) {
    if (rsaKey) {
        wechatLogin(code, success, error);
    } else {
        rsa(
            (status, resultCode, message, data) => {
                wechatLogin(code, success, error);
            },
            error
        );
    }
};

exports.wechatInviteQrcode = function (inviteCode, success, error) {
    var params = {};
    params.inviteCode = inviteCode;
    http.get(
        constant.WECHAT_INVITEQRCODE,
        params,
        success,
        error
    );
};
exports.userTagsMap = function () {
    var map = {};
    var tags = [];
    var list = d.userTagListAll ? d.userTagListAll : [];
    for (var i = 0; i < list.length; i++) {
        var tag = list[i];
        if (tag && tag.status != 1) {
            tags.push(tag.tagName);
            map[tag.tagName] = tag.tagName;
        }
    }
    return { list: tags, map: map };
};

exports.getShareUrl = function (type, id, userId, code, success, error) {
    var params = {};
    params.type = type;
    params.id = id;
    params.userId = userId;
    params.inviteCode = code;
    http.get(
        constant.SHARE_GET_URL,
        params,
        success,
        error
    );
};

exports.getShareClerkPyqUrl = function (type, id, userId, shareId, code, cover, success, error) {
    var params = {};
    params.type = type;
    params.id = id;
    params.userId = userId;
    params.shareId = shareId;
    params.inviteCode = code;
    params.cover = cover;
    http.get(
        constant.SHARE_GET_URL,
        params,
        success,
        error
    );
};
exports.getShareProductPyqUrl = function (params, success, error) {
    http.get(
        constant.SHARE_GET_URL,
        params,
        success,
        error
    );
};

/**
 * 获取新朋友圈分享
 * @param params
 * @param success
 * @param error
 */
exports.getShareProductPyqH5Url = function (params, success, error) {
    http.get(
        constant.SHARE_GET_H5URL,
        params,
        success,
        error
    );
};

exports.wxmlShareCode = function (shareId, shareType, appUrl, userId, success, error) {
    var params = {};
    params.shareId = shareId;
    params.shareType = shareType;
    params.appUrl = appUrl;
    params.userId = userId;
    http.get(
        constant.WXML_SHARE_CODE,
        params,
        success,
        error
    );
};
exports.wxmlShareCodeV2 = function (params, success, error) {
    var paramsNew = params;
    http.get(
        constant.WXML_SHARE_CODE_V2,
        paramsNew,
        success,
        error
    );
};
exports.dealShareCode = function (shareCode, success, error) {
    var params = {};
    params.shareCode = shareCode;
    http.get(
        constant.DEAL_SHARE_CODE,
        params,
        success,
        error
    );
};

exports.reportInfo = function (toUserId, content, fileUrls, success, error) {
    var params = {};
    params.toUserId = toUserId;
    params.content = content;
    params.fileUrls = fileUrls;

    http.post(
        constant.REPORT_INFO,
        params,
        success,
        error
    );
};

/**
 * 支付回调
 * @param tradingCode
 * @param tradeno
 * @param payType
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalWalletAppleCheck = function (receipt, sandbox, success, error) {
    var params = {};
    params.receipt = receipt;
    params.sandbox = sandbox;
    http.post(
        constant.PERSONAL_WALLET_APPLE_CHECK,
        params,
        success,
        error
    );
};

/**
 * 充值列表
 * @param tradingCode
 * @param tradeno
 * @param payType
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.rechargeList = function (type, success, error) {
    var params = {};
    params.type = type;
    http.get(
        constant.RECHARGE_LIST,
        params,
        success,
        error
    );
};

/**
 * 获取绑定微信号信息
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.getPersonalBindWechat = function (success, error) {
    var params = {};
    http.get(
        constant.PERSONAL_WECHAT,
        params,
        success,
        error
    );
};

/**
 * 微信参数
 * @param tradingCode
 * @param tradeno
 * @param payType
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.wechatParams = function (type, success, error) {
    var params = {};
    params.type = type;
    http.post(
        constant.WECHAT_PARAMS,
        params,
        success,
        error
    );
};


/**
 * 微信绑定
 * @param code
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalProfileLoginBindingWechat = function (code, success, error) {
    var params = {};
    params.code = code;
    http.post(
        constant.PERSONAL_PROFILE_LOGING_BINDING_WECHAT,
        params,
        success,
        error
    );
};

/**
 * 微信解绑
 * @param code
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalProfileLoginUnBindingWechat = function (code, success, error) {
    var params = {};
    params.code = code;
    http.post(
        constant.PERSONAL_PROFILE_LOGING_UNBINDING_WECHAT,
        params,
        success,
        error
    );
};

/**
 * 微信解绑
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalProfileLoginUnBindingPhoneCaptcha = function (success, error) {
    var keyRadom = util.random(16);
    captcha_client(keyRadom, constant.PERSONAL_PROFILE_LOGING_UNBINDING_PHONE_CAPTCHA_CLIENT,
        (status, resultCode, message, data) => {
            if (data) {
                var captcha = crypto.aesDecrypt(keyRadom, data);
                personalProfileLoginUnBindingPhoneCaptchaClient(captcha, success, error);
            } else {
                error(status, resultCode, message, data);
            }
        },
        error);
    // var params = {};
    // http.post(
    //     constant.PERSONAL_PROFILE_LOGING_UNBINDING_PHONE_CAPTCHA,
    //     params,
    //     success,
    //     error
    // );
};

/**
 * 微信解绑
 * @param captcha
 * @param success
 * @param error
 */
var personalProfileLoginUnBindingPhoneCaptchaClient = function (captcha, success, error) {
    var params = {};
    params.captcha = captcha;
    http.post(
        constant.PERSONAL_PROFILE_LOGING_UNBINDING_PHONE_CAPTCHA_CLIENT,
        params,
        success,
        error
    );
};

/**
 * 微信解绑
 * @param tradingCode
 * @param tradeno
 * @param payType
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalProfileLoginUnBindingPhone = function (captcha, success, error) {
    var params = {};
    params.captcha = captcha;
    http.post(
        constant.PERSONAL_PROFILE_LOGING_UNBINDING_PHONE,
        params,
        success,
        error
    );
};

/**
 * 注销申请
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalProfileDeleteApply = function (success, error) {
    var params = {};
    http.post(
        constant.PERSONAL_PROFILE_DELETE_APPLY,
        params,
        success,
        error
    );
};
/**
 * 注销申请微信
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalProfileDeleteApplyWechat = function (code, success, error) {
    var params = {};
    params.code = code;
    http.post(
        constant.PERSONAL_PROFILE_DELETE_APPLY_WECHAT,
        params,
        success,
        error
    );
};
/**
 * 注销申请手机
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalProfileDeleteApplyPhoneCaptcha = function (success, error) {
    var keyRadom = util.random(16);
    captcha_client(keyRadom, constant.PERSONAL_PROFILE_DELETE_APPLY_PHONE_CAPTCHA_CLIENT,
        (status, resultCode, message, data) => {
            if (data) {
                var captcha = crypto.aesDecrypt(keyRadom, data);
                personalProfileDeleteApplyPhoneCaptchaClient(captcha, success, error);
            } else {
                error(status, resultCode, message, data);
            }
        },
        error);

    // var params = {};
    // http.post(
    //     constant.PERSONAL_PROFILE_DELETE_APPLY_PHONE_CAPTCHA,
    //     params,
    //     success,
    //     error
    // );
};

/**
 * 注销申请手机
 * @param captcha
 * @param success
 * @param error
 */
var personalProfileDeleteApplyPhoneCaptchaClient = function (captcha, success, error) {
    var params = {};
    params.captcha = captcha;
    http.post(
        constant.PERSONAL_PROFILE_DELETE_APPLY_PHONE_CAPTCHA_CLIENT,
        params,
        success,
        error
    );
};

/**
 * 注销申请手机
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalProfileDeleteApplyPhone = function (captcha, success, error) {
    var params = {};
    params.captcha = captcha;
    http.post(
        constant.PERSONAL_PROFILE_DELETE_APPLY_PHONE,
        params,
        success,
        error
    );
};
/**
 * 注销用户
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalProfileDelete = function (success, error) {
    var params = {};
    http.delete(
        constant.PERSONAL_PROFILE_DELETE,
        params,
        success,
        error
    );
};
/**
 * 注销用户
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.personalSubscriber = function (unionid, success, error) {
    var params = {};
    params.unionid = unionid;
    http.get(
        constant.PERSONAL_SUBSCRIBER,
        params,
        success,
        error
    );
};

//分销统计
exports.agentOverview = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.AGENT_OVERVIEW,
        params,
        success,
        error
    );
};

//报警日志请求
exports.callPolice = function (success, error) {
    var params = {};
    http.get(
        constant.CALL_POLICE,
        params,
        success,
        error
    );
};


//new wallet pay

/**
 * 客户订单付款三方支付
 * "ALIPAY_H5","WEIXIN_APP","WEIXIN_APP2","WEIXIN_XCX_1",
 * @param frpCode 支付方式
 * @param orderCode 订单code
 * @param openId 商家小程序支付方式需要，其他可忽略
 * @param success
 * @param error
 */
exports.customer_oder_unipay_third_pay = function (frpCode, orderCode, openId, success, error) {
    var params = {};
    params.frpCode = frpCode;
    params.orderCode = orderCode;
    params.openId = openId;
    http.post(
        constant.CUSTOMER_ODER_UNIPAY_THIRD_PAY,
        params,
        success,
        error
    );
};

/**
 *
 * @param params
 * @param success
 * @param error
 */
exports.customer_oder_unipay_third_pay_params = function (params, success, error) {
    let url = constant.CUSTOMER_ODER_UNIPAY_THIRD_PAY;
    if (constant.PAY_OFF == "test") {
        url = constant.CUSTOMER_ODER_UNIPAY_THIRD_PAY_TEST;
    }
    http.post(
        url,
        params,
        success,
        error
    );
};

/**
 * 礼物打赏三方支付
 * "ALIPAY_H5","WEIXIN_APP","WEIXIN_APP2","WEIXIN_XCX_1",
 * @param frpCode 支付方式
 * @param toUserId 目标用户id
 * @param giftCode 礼物code
 * @param num 礼物数量
 * @param openId 商家小程序支付方式需要，其他可忽略
 * @param success
 * @param error
 */
exports.gift_type_third_pay = function (params, success, error) {
    http.post(
        constant.GIFT_TYPE_THIRD_PAY,
        params,
        success,
        error
    );
};

/**
 *拼桌三方支付
 * "ALIPAY_H5","WEIXIN_APP","WEIXIN_APP2","WEIXIN_XCX_1",
 * @param frpCode 支付方式
 * @param tableTask 拼桌
 * @param openId 商家小程序支付方式需要，其他可忽略
 * @param success
 * @param error
 */
exports.task_table_new_task_third_pay = function (params, success, error) {

    http.post(
        constant.TASK_TABLE_NEW_TASK_THIRD_PAY,
        params,
        success,
        error
    );
};

/**
 * 约单三方支付
 * "ALIPAY_H5","WEIXIN_APP","WEIXIN_APP2","WEIXIN_XCX_1",
 * @param frpCode 支付类型
 * @param orderCode 约单code
 * @param openId 小程序支付方式需要
 * @param success
 * @param error
 */
exports.task_supply_new_task_third_pay = function (params, success, error) {
    http.post(
        constant.TASK_SUPPLY_NEW_TASK_THIRD_PAY,
        params,
        success,
        error
    );
};
/**
 * 商家入驻三方
 * @param frpCode
 * @param 按原入驻参数
 * @param
 * @param success
 * @param error
 */
exports.biz_user_merchant_add_unipay = function (params, success, error) {
    let url = constant.BIZ_USER_MERCHANT_ADD_UNIPAY;
    if (constant.PAY_OFF == "test") {
        url = constant.BIZ_USER_MERCHANT_ADD_UNIPAY_TEST;
    }
    http.post(
        url,
        params,
        success,
        error
    );
};

/**
 * 商家续费三方支付
 * @param params
 * @param success
 * @param error
 */
exports.biz_user_merchant_pay_unipay = function (params, success, error) {
    let url = constant.BIZ_USER_MERCHANT_PAY_UNIPAY;
    if (constant.PAY_OFF == "test") {
        url = constant.BIZ_USER_MERCHANT_PAY_UNIPAY_TEST;
    }
    http.post(
        url,
        params,
        success,
        error
    );
};

/**
 * 增加代理数量
 * @param params
 * @param success
 * @param error
 */
exports.agent_level_pay_unipay = function (params, success, error) {
    http.post(
        constant.AGENT_LEVEL_UNIPAY_THIRDPAY,
        params,
        success,
        error
    );
};

/**
 * 银行卡提交获取支付短信
 * @param params
 * @param success
 * @param error
 */
exports.join_pay_unipay_bank_sms = function (params, success, error) {
    http.post(
        constant.JOIN_PAY_UNIPAY_BANK_SMS,
        params,
        success,
        error
    );
};

/**
 * 银行卡提交支付
 * @param params
 * @param success
 * @param error
 */
exports.join_pay_unipay_bank_sign_pay = function (params, success, error) {
    http.post(
        constant.JOIN_PAY_UNIPAY_BANK_SIGNPAY,
        params,
        success,
        error
    );
};

/**
 * 订单轮询
 * @param code 订单code
 * @param success
 * @param error
 */
exports.biz_user_settlement_info = function (code, success, error) {
    var params = {};
    params.code = code;
    http.get(
        constant.BIZ_USER_SETTLEMENT_INFO,
        params,
        success,
        error
    );
};

/**
 * 轮询购物车
 * @param code
 * @param success
 * @param error
 */
exports.biz_user_pay_package_info = function (code, success, error) {
    var params = {};
    params.code = code;
    http.get(
        constant.BIZ_USER_PAY_PACKAGE_INFO,
        params,
        success,
        error
    );
};

//提现结算部分

/**
 * 获取支付是否开放
 * @param success
 * @param error
 */
exports.settlement_pre_codes = function (success, error) {
    var params = {};
    http.get(
        constant.SETTLEMENT_FRP_CODES,
        params,
        success,
        error
    );
};


/**
 * 获取用户金额
 * @param success
 * @param error
 */
exports.settlement_sum = function (success, error) {
    var params = {};
    http.get(
        constant.SETTLEMENT_SUM,
        params,
        success,
        error
    );
};

/**
 * 待出/入账结算
 * @param pendingStatus=true
 * @param waitingStatus=true
 * @param role 角色role=user/merchant
 * @param checkSettledTime 是否是出账 checkSettledTime=true
 * @param success
 * @param error
 */
exports.settlement_list = function (params, success, error) {
    http.get(
        constant.SETTLEMENT_LIST,
        params,
        success,
        error
    );
};

/**
 * 获取结算清单
 * @param pendingStatus=true
 * @param waitingStatus=true
 * @param role 角色role=user/merchant
 * @param checkSettledTime 是否是出账 checkSettledTime=true
 * @param success
 * @param error
 */
exports.fastSettlement_UserSettlements = function (params, success, error) {
    http.get(
        constant.FASTSETTLEMEN_TUSERSTRSETTLEMENTS,
        params,
        success,
        error
    );
};

// 获取用户未结算清单
exports.settlement_outstanding_order_list = function (params, success, error) {
    http.get(
        constant.SETTLEMENT_GET_OUTSTANDING_ORDER,
        params,
        success,
        error
    );
};

/**
 * 获取结算清单收入与支出统计
 * @param pendingStatus=true
 * @param waitingStatus=true
 * @param role 角色role=user/merchant
 * @param checkSettledTime 是否是出账 checkSettledTime=true
 * @param success
 * @param error
 */
exports.fastSettlement_UserSettlementSum = function (params, success, error) {
    http.get(
        constant.FASTSETTLEMEN_TUSERSTRSETTLEMENTSUM,
        params,
        success,
        error
    );
};

/*
* 结算单快速查询
*/
exports.fastSettlement_billouts = function (params, success, error) {
    http.get(
        constant.FASTSETTLEMEN_BILLOUTS,
        params,
        success,
        error
    );
};

exports.fastSettlement_userBilloutSum = function (params, success, error) {
    http.get(
        constant.FASTSETTLEMEN_USERBILLOUTSUM,
        params,
        success,
        error
    );
};

/**
 * 设置未审核金额已读
 */
exports.settlement_pending_set_read = function (params, success, error) {
    http.post(
        constant.SETTLEMENT_SET_PENDING_READED,
        params,
        success,
        error
    );
};

/**
 * 出账单 ，进行中，成功，失败
 * @param statuses startTime，endTime，skip，limit
 * @param success
 * @param error
 */
exports.billout_list = function (params, success, error) {
    http.get(
        constant.BILLOUT_LIST,
        params,
        success,
        error
    );
};

/**
 * 账单详情
 * @param code 账单code
 * @param success
 * @param error
 */
exports.billout_info = function (code, success, error) {
    var params = {};
    params.code = code;
    http.get(
        constant.BILLOUT_INFO,
        params,
        success,
        error
    );
};

/**
 * 申请个人出账
 * @param bankCardId  银行卡id
 * @param memo
 * @param codes  订单数组
 * @param success
 * @param error
 */
exports.billout_user_pay = function (bankCardId, memo, codes, success, error) {
    var params = {};
    params.bankCardId = bankCardId;
    params.memo = memo;
    params.codes = JSON.stringify(codes);
    http.post(
        constant.BILLOUT_USERPAY,
        params,
        success,
        error
    );
};

/**
 * 申请商家出账
 * @param bankCardId
 * @param memo
 * @param codes
 * @param success
 * @param error
 */
exports.billout_merchant_pay = function (bankCardId, memo, codes, success, error) {
    var params = {};
    params.bankCardId = bankCardId;
    params.memo = memo;
    params.codes = JSON.stringify(codes);
    http.post(
        constant.BILLOUT_MERCHANT_PAY,
        params,
        success,
        error
    );
};

/**
 * 计算出账金额、手续费
 * @param bankCardId
 * @param memo
 * @param codes
 * @param success
 * @param error
 */
exports.billout_user_pay_all_sum = function (time, mode, success, error) {
    var params = {};
    params.time = time;
    params.mode = mode;
    http.post(
        constant.BILLOUT_USER_PAY_ALL_SUM,
        params,
        success,
        error
    );
};

/**
 * 申请按时间出账
 * @param bankCardId
 * @param memo
 * @param time
 * @param success
 * @param error
 */
exports.billout_user_pay_all = function (params, success, error) {
    let url = constant.BILLOUT_USER_PAY_ALL;
    if (constant.PAY_OFF == 'test') {
        url = constant.BILLOUT_USER_PAY_ALL_TEST;
    }
    http.post(
        url,
        params,
        success,
        error
    );
};

exports.billout_merchant_pay_all = function (params, success, error) {
    let url = constant.BILLOUT_MERCHANT_PAY_ALL;
    if (constant.PAY_OFF == 'test') {
        url = constant.BILLOUT_MERCHANT_PAY_ALL_TEST;
    }
    http.post(
        url,
        params,
        success,
        error
    );
};


//提现服务费
exports.billout_merchant_billout_service = function (params, success, error) {
    let url = constant.BILLOUT_MERCHANT_PAY_BILLOUT_SERVICE;
    http.get(
        url,
        params,
        success,
        error
    );
};


/**
 * 获取商家默认银行卡
 * @param success
 * @param error
 */
exports.bankerCard_merchant_default = function (success, error) {
    var params = {}
    http.get(
        constant.BANKCARD_MERCHANT_DEFAULT,
        params,
        success,
        error
    );
};

/**
 * 获取个人默认银行卡
 * @param success
 * @param error
 */
exports.bankerCard_user_default = function (success, error) {
    var params = {}
    http.get(
        constant.BANKCARD_USER_DEFAULT,
        params,
        success,
        error
    );
};

//保存个人银行卡
exports.bankerCard_user_save = function (params, success, error) {
    http.post(
        constant.BANKCARD_USER_SAVE,
        params,
        success,
        error
    );
};

//删除个人银行卡
exports.bankerCard_user_del = function (params, success, error) {
    http.post(
        constant.BANKCARD_USER_DEL,
        params,
        success,
        error
    );
};

//个人银行卡列表
exports.bankerCard_user_list = function (success, error) {
    var params = {};
    http.get(
        constant.BANKCARD_USER_LIST,
        params,
        success,
        error
    );
};

//保存商铺银行卡
exports.bankerCard_merchant_save = function (params, success, error) {
    http.post(
        constant.BANKCARD_MERCHANT_SAVE,
        params,
        success,
        error
    );
};

//删除商铺银行卡
exports.bankerCard_merchant_del = function (params, success, error) {
    http.post(
        constant.BANKCARD_MERCHANT_DEL,
        params,
        success,
        error
    );
};

//个人银行卡列表
exports.bankerCard_merchant_list = function (success, error) {
    var params = {};
    http.get(
        constant.BANKCARD_MERCHANT_LIST,
        params,
        success,
        error
    );
};

//银行查询接口
exports.bankInfoProvinces = function (success, error) {
    var params = {};
    http.get(
        constant.BANK_PROVINCES,
        params,
        success,
        error
    );
};

//银行查询接口
exports.bankInfoCitys = function (province, success, error) {
    var params = {};
    params.province = province;
    http.get(
        constant.BANK_CITYS,
        params,
        success,
        error
    );
};

//银行查询接口
exports.bankInfoBanks = function (city, success, error) {
    var params = {};
    params.city = city;
    http.get(
        constant.BANK_BANKS,
        params,
        success,
        error
    );
};
//银行查询接口 keyWord，code，province，city，skip，limit
exports.bankInfoSearch = function (params, success, error) {
    http.get(
        constant.BANK_SEARCH,
        params,
        success,
        error
    );
};

//保存个人银行卡
exports.bankerCard_save = function (params, success, error) {
    http.post(
        constant.BANKCARD_SAVE,
        params,
        success,
        error
    );
};

//保存 对公银行卡
exports.bankerCard_save_company = function(params, success, error) {
    http.post(
        constant.BANKCARD_SAVE_COMPANY,
        params,
        success,
        error
    );
};

//删除个人银行卡
exports.bankerCard_del = function (params, success, error) {
    http.post(
        constant.BANKCARD_DEL,
        params,
        success,
        error
    );
};

//银行卡列表
exports.bankerCard_list = function (success, error) {
    var params = {};
    http.get(
        constant.BANKCARD_LIST,
        params,
        success,
        error
    );
};


//获取用户金额
var getSettlementSum = function (success, error) {
    http.get(
        constant.SETTLEMENT_SUM,
        {},
        (status, resultCode, message, data) => {
            var order_waiting = data.order_waiting;
            var merchant_waiting = data.merchant_waiting;
            var merchant_withdraw = data.merchant_withdraw;
            var order_pending = data.order_pending;
            var OutstandingOrdersIncome = data.OutstandingOrdersIncome;
            var merchant_pending = data.merchant_pending;
            var paying = data.paying;
            var settled = data.settled;
            var bankCards = data.bankCards;
            var merchantBankCard = data.merchantBankCard;
            var incomeWait = data.incomeWait;

            if (!merchant_waiting) {
                merchant_waiting = 0;
            }
            if (!merchant_pending) {
                merchant_pending = 0;
            }
            if(!merchant_withdraw){
                merchant_withdraw = 0;
            }
            if (!order_waiting) {
                order_waiting = 0;
            }
            if (!order_pending) {
                order_pending = 0;
            }
            if (!OutstandingOrdersIncome) {
                OutstandingOrdersIncome = 0;
            }
            if (!paying) {
                paying = 0;
            }
            if (!settled) {
                settled = 0;
            }
            if (!bankCards) {
                bankCards = 0;
            }
            if (!merchantBankCard) {
                merchantBankCard = 0;
            }
            if (!incomeWait) {
                incomeWait = 0;
            }
            var sl = [['merchant_withdraw', merchant_withdraw],['merchant_waiting', merchant_waiting], ['merchant_incomeWait', incomeWait], ['merchant_pending', merchant_pending], ['paying', paying], ['settled', settled], ['bankCards', bankCards], ['merchantBankCard', merchantBankCard], ['order_waiting', order_waiting], ['order_pending', order_pending], ['OutstandingOrdersIncome', OutstandingOrdersIncome]];
            var settlement = {
                'merchant_waiting': merchant_waiting,
                'merchant_withdraw': merchant_withdraw,
                'merchant_incomeWait': incomeWait,
                'merchant_pending': merchant_pending,
                'paying': paying,
                'settled': settled,
                'bankCards': bankCards,
                'merchantBankCard': merchantBankCard,
                'order_waiting': order_waiting,
                'order_pending': order_pending,
                'OutstandingOrdersIncome': OutstandingOrdersIncome,
            }

            store.dispatch(settlementSumAction(settlement));

            saves(sl, (err) => {
                if (err) {
                    if (error) {
                        error(status, resultCode, message, data);
                    }
                } else {
                    if (success) {
                        success(status, resultCode, message, data);
                    }
                }
            });
        },
        error
    );
};


exports.getSettlementSum = getSettlementSum;

//识别身份证号 face back
exports.scanIdCard = function (imageUrl, configure, success, error) {
    var params = {};
    params.imageUrl = imageUrl;
    params.configure = configure;
    http.post(
        constant.SCAN_IDCARD,
        params,
        success,
        error
    );
};

//识别银行卡
exports.scanBankCard = function (imageUrl, success, error) {
    var params = {};
    params.imageUrl = imageUrl;
    http.get(
        constant.SCAN_BANKCARD,
        params,
        success,
        error
    );
};

// 识别名片
exports.scanClerk = (img, success, error) => {
    http.post(
        constant.SCAN_CLERK,
        {
            img
        },
        success,
        error
    );
}
exports.scanClerkPromis = (img) => {
    return new Promise((resolve, reject) => {
        http.post(
            constant.SCAN_CLERK,
            {
                img
            },
            (status, resultCode, message, data) => {
                resolve(data)
            },
            (status, resultCode, message, data) => {
                reject(message)
            }
        )
    })
}

//银行卡信息鉴别
exports.bankJoinPlayAuth = function (params, success, error) {
    http.get(
        constant.BANK_JOINPAY_AUTH,
        params,
        success,
        error
    );
};

//企业订单消息全部已读
exports.store_order_read_type = function (typeCode, success, error) {
    var params = {};
    params.typeCode = typeCode;
    http.post(
        constant.CUSTOMER_ORDER_STORE_READED,
        params,
        success,
        error
    );
};
//订单消息设置已读(客户订单)
exports.customer_order_set_read = function (orderCode, success, error) {
    var params = {};
    params.orderCode = orderCode;
    http.post(
        constant.CUSTOMER_ORDER_CUSTOMER_SET_READED,
        params,
        success,
        error
    );
};
//订单消息设置已读(商家订单)
exports.store_order_set_read = function (orderCode, success, error) {
    var params = {};
    params.orderCode = orderCode;
    http.post(
        constant.CUSTOMER_ORDER_STORE_SET_READED,
        params,
        success,
        error
    );
};

//客户订单消息全部已读
exports.customer_order_read_type = function (typeCode, success, error) {
    var params = {};
    params.typeCode = typeCode;
    http.post(
        constant.CUSTOMER_ORDER_CUSTOMER_READED,
        params,
        success,
        error
    );
};

//订单投诉
exports.customer_order_complain = function (params, success, error) {
    http.post(
        constant.CUSTOMER_ORDER_COMPLAIN,
        params,
        success,
        error
    );
};

//取消投诉
exports.customer_order_cancel_complain = function (params, success, error) {
    http.post(
        constant.CUSTOMER_ORDER_CANCEL_COMPLAIN,
        params,
        success,
        error
    );
};

//回复投诉
exports.after_sale_reply = function (params, success, error) {
    http.post(
        constant.AFTER_SALEREPLY_REPLY,
        params,
        success,
        error
    );
};

//短链接
exports.aliyun_short_url_captcha = function (url, success, error) {
    var keyRadom = util.random(16);
    captcha_client(keyRadom, constant.ALIYUN_SHORT_URL_CAPTCHA_CLIENT,
        (status, resultCode, message, data) => {
            if (data) {
                var captcha = crypto.aesDecrypt(keyRadom, data);
                aliyun_short_url_captcha_client(captcha, url, success, error);
            } else {
                error(status, resultCode, message, data);
            }
        },
        error);
};

//获取商家发活动的提货地址
exports.merchant_address_select = function (merchantCode, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    http.get(
        constant.MERCHANT_ADDRESS_SELECT,
        params,
        success,
        error
    );
};

//保存商家发活动的提货地址
exports.merchant_address_save = function (params, success, error) {
    http.post(
        constant.MERCHANT_ADDRESS_SAVE,
        params,
        success,
        error
    );
};

var aliyun_short_url_captcha_client = function (captcha, url, success, error) {
    var params = {};
    params.captcha = captcha;
    params.url = url;
    http.post(
        constant.ALIYUN_SHORT_URL_CAPTCHA_CLIENT,
        params,
        success,
        error
    );
};

//先加密上传
var captcha_client = function (key, url, success, error) {
    var params = {};
    params.key = encrypt(key);
    params.url = crypto.aesEncrypt(key, url);
    http.post(
        constant.CAPTCHA_CLIENT,
        params,
        success,
        error
    );
};

exports.convert_vod_info = function (url, success, error) {
    var params = {};
    params.srcUri = url;
    http.get(
        constant.CONVERT_VOD_INFO,
        params,
        success,
        error
    );
};

exports.get_image_url_size = function (url, success, error) {
    var params = {};
    if (!url) {
        error();
    }
    var path = url + "?x-oss-process=image/info";
    http.getOutSide(
        path,
        params,
        success,
        error
    );
};

/**
 * //内部提成活动新增不需要支付 event,product,bonus,eventFileUrls,ProductFileUrls,pin
 * @param params
 * @param success
 * @param error
 */
exports.internalRewardEventNotChargeNew = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.INTERNAL_REWARDEVENT_NOT_CHARGE,
        paramsNew,
        success,
        error
    );
};


/**
 * 内部提成产品列表
 * @param params
 * @param success
 * @param error
 */
exports.internalRewardEventPage = function (params, success, error) {
    http.get(
        constant.INTERNAL_REWARDEVENT_FAST_PAGE,
        params,
        success,
        error
    );
};

/*
//内部提成新增订单
//order,couponIds
 */
exports.internalRewardSkuOrderNew = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.INTERNAL_REWARDEVENT_NEWSKUORDER,
        paramsNew,
        success,
        error
    );
};

/**
 * 内部活动-修改信息
 * @param params
 * @param success
 * @param error
 */
exports.internalRewardUpdateInfo = function (params, success, error) {
    http.post(
        constant.INTERNAL_REWARDEVENT_UPDATE_INFO,
        params,
        success,
        error
    );
};

/**
 * 内部活动-修改价格
 * @param params
 * @param success
 * @param error
 */
exports.internalRewardUpdatePrice = function (params, success, error) {
    http.post(
        constant.INTERNAL_REWARDEVENT_UPDATE_PRICE,
        params,
        success,
        error
    )
}
// INTERNAL_REWARDEVENT_UPDATE_PRICE_SECONDE
exports.internalRewardUpdatePriceSecond = function (params, success, error) {
    http.post(
        constant.INTERNAL_REWARDEVENT_UPDATE_PRICE_SECONDE,
        params,
        success,
        error
    )
};
// 修改价格
exports.updatePriceEventProduct = function (params, success, error) {
    http.post(
        constant.INTERNAL_REWARDEVENT_UPDATE_DAMGE,
        params,
        success,
        error
    )
}
/**
 * 晋升为事业合伙人
 * @param params
 * @param success
 * @param error
 */
exports.updateClerkRole = function (params, success, error) {
    http.post(
        constant.BIZ_USER_MERCHANT_CLERK_UPDATEROLE,
        params,
        success,
        error
    );
};

// merchantCityId   企业城市id
// channel
// ticketCode    优惠券码
// merchantType   商家类型
//品牌厂家 获取资费列表
exports.getChannelCheckinList = function (params, success, error) {
    var params = params;
    http.get(
        constant.MERCHANT_CHANNEL_CHECKIN_LIST,
        params,
        success,
        error
    );
};

// type  类型(month/quarter/year)
// ticketCode  优惠券编码
// frpCode  支付方式编码
//升级成品牌厂家
exports.channelUpgradeUnipay_thirdpay = function (params, success, error) {
    var params = params;
    let url = constant.MERCHANT_CHANNEL_UPGRADE_UNIPAY_THIRDPAY;
    if (constant.PAY_OFF == "test") {
        url = constant.MERCHANT_CHANNEL_UPGRADE_UNIPAY_THIRDPAY_TEST;
    }
    http.post(
        url,
        params,
        success,
        error
    );
};

// type  续费类型(month/quarter/year)
// ticketCode  优惠券编码
// frpCode  支付方式编码
//升级成品牌厂家
exports.channelPayUnipay_thirdpay = function (params, success, error) {
    var params = params;
    let url = constant.MERCHANT_CHANNEL_PAY_UNIPAY_THIRDPAY;
    if (constant.PAY_OFF == "test") {
        url = constant.MERCHANT_CHANNEL_PAY_UNIPAY_THIRDPAY_TEST;
    }
    http.post(
        url,
        params,
        success,
        error
    );
};

//品牌厂家入驻
exports.channelAddUnipay_thirdpay = function (params, success, error) {
    var params = params;
    let url = constant.MERCHANT_CHANNEL_ADD_UNIPAY_THIRDPAY;
    if (constant.PAY_OFF == "test") {
        url = constant.MERCHANT_CHANNEL_ADD_UNIPAY_THIRDPAY_TEST;
    }
    http.post(
        url,
        params,
        success,
        error
    );
};

/**
 * 获取规格清单
 */
exports.specList = function (success, error) {
    var paramsNew = {};
    http.get(
        constant.SPEC_LIST,
        paramsNew,
        success,
        error
    );
};

/**
 * 发布货源(自卖)
 * @param params
 * @param ssuccess
 * @param error
 */
exports.NewSelfProduct = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.PRODUCT_NEWSELF_PRODUCT,
        paramsNew,
        success,
        error
    );
};

/**
 * 发布货源(代理)
 * @param params
 * @param ssuccess
 * @param error
 */
exports.NewAgentProduct = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.PRODUCT_NEWAGENT_PRODUCT,
        paramsNew,
        success,
        error
    );
};

/**
 * 发布自卖货源为代理货源
 * @param params: productCode, skus
 * @param ssuccess
 * @param error
 */
exports.updateProductSelfToAgent = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.PRODUCT_UPDATE_SELFTOAGENT,
        paramsNew,
        success,
        error
    );
};

/**
 * 代理货源转为自卖货源
 * @param params: productCode
 * @param ssuccess
 * @param error
 */
exports.updateProductAgentToSelf = function (productCode, success, error) {
    var paramsNew = {
        productCode: productCode
    };
    http.post(
        constant.PRODUCT_UPDATE_AGENTTOSELF,
        paramsNew,
        success,
        error
    );
};

/**
 * 货源(自卖) 修改产品信息
 * @param params: productCode，skus，fileJson
 * @param ssuccess
 * @param error
 */
exports.updateProductInfo = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.PRODUCT_UPDATE_INFO,
        paramsNew,
        success,
        error
    );
};

/**
 * 货源(自卖) 修改库存
 * @param params: productCode，skus
 * @param ssuccess
 * @param error
 */
exports.updateProductStock = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.PRODUCT_UPDATE_STOCK,
        paramsNew,
        success,
        error
    );
};

/**
 * 货源(自卖) 修改价格
 * @param params: productCode，skus
 * @param ssuccess
 * @param error
 */
exports.updateProductPrice = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.PRODUCT_UPDATE_PRICE,
        paramsNew,
        success,
        error
    );
};

/**
 * 上下架货源
 * @param params: productCode，status
 * @param ssuccess
 * @param error
 */
exports.setProductStatus = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.PRODUCT_SET_OPEN_CLOSE,
        paramsNew,
        success,
        error
    );
};

/**
 * 获取改价记录
 * @param params: storeCode，priceChanged=1
 * @param ssuccess
 * @param error
 */
exports.getSkulogOnshelfList = function (params, success, error) {
    var paramsNew = params;
    http.get(
        constant.PRODUCT_SKU_LOG_ONSHELF_LIST,
        paramsNew,
        success,
        error
    );
};

/**
 * 设置改价已读
 * @param params: onshelfCode或[onshelfCodes]
 * @param ssuccess
 * @param error
 */
exports.setPriceChangedReaded = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.PRODUCT_ONSHELFSKU_SETPRICECHANGEDREADED,
        paramsNew,
        success,
        error
    );
};

/**
 * 发布分页(企业货源广场使用)
 * params : page，tagCode，statuses(无效:0, 上架:1, 下架:2, 过期:-1)
 */
exports.productPage = function (params, success, error) {
    var paramsNew = params;
    http.get(
        constant.PRODUCT_PAGE,
        paramsNew,
        success,
        error
    );
};
/**
 * 发布分页(管理页使用)
 * params : page，tagCode，statuses(无效:0, 上架:1, 下架:2, 过期:-1)
 */
exports.productStorePage = function (params, success, error) {
    var paramsNew = params;
    http.get(
        constant.PRODUCT_STORE_PAGE,
        paramsNew,
        success,
        error
    );
};
// promise版本
exports.productStorePagePormise = function (params, success, error) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.PRODUCT_STORE_PAGE,
            params,
            (status, resultCode, message, data) => {
                resolve(data)
            },
            (status, resultCode, message, data) => {
                reject(null)
            }
        );
    })
}
/**
 * 删除货源
 * params :
 */
exports.productCancel = function (productCode, success, error) {
    var params = {};
    params.productCode = productCode;
    http.post(
        constant.PRODUCT_CANCEL,
        params,
        success,
        error
    );
};
/**
 * 多选删除货源
 * params :
 */
exports.productsSelectCancel = function (productCodes, success, error) {
    var params = {};
    params.productCodes = productCodes;
    http.post(
        constant.PRODUCTS_SELECT_CANCEL,
        params,
        success,
        error
    );
};
/**
 * 申请代理
 */
exports.productAgentNew = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.PRODUCT_AGENT_NEW,
        paramsNew,
        success,
        error
    );
};

/**
 * 一键申请代理
 */
exports.productAgentNewALL = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.PRODUCT_AGENT_NEW_ALL,
        paramsNew,
        success,
        error
    );
};

/**
 * 我的申请列表 page，storeCode，[statuses]
 */
exports.productAgentMyPage = function (params, success, error) {
    var paramsNew = params;
    http.get(
        constant.PRODUCT_AGENT_MYPAGE,
        paramsNew,
        success,
        error
    );
};

exports.productAgentMyPageAsync = function (params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.PRODUCT_AGENT_MYPAGE,
            params,
            (status, resultCode, message, data) => {
                resolve(data)
            },
            (status, resultCode, message, data) => {
                Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                resolve(null)
            }
        )
    })
};

/**
 * 产品代理列表（申请我的）
 */
exports.productAgentPage = function (params, success, error) {
    var paramsNew = params;
    http.get(
        constant.PRODUCT_AGENT_AGENTPAGE,
        paramsNew,
        success,
        error
    );
};


/**
 *  一键同意 代理权
 */
exports.productAgentAcceptAll = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.PRODUCT_AGENT_ACCEPTALL,
        paramsNew,
        success,
        error
    );
};

/**
 *  一键拒绝 取消代理权
 */
exports.productAgentRejectAll = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.PRODUCT_AGENT_REJECTALL,
        paramsNew,
        success,
        error
    );
};
/**
 *  开启一键自动代理
 */
exports.productAgentAllSave = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.PRODUCT_AGENT_ALL_SAVE,
        paramsNew,
        success,
        error
    );
};


/**
 *  取消一键自动代理
 */
exports.productAgentAllCancel = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.PRODUCT_AGENT_ALL_CANCEL,
        paramsNew,
        success,
        error
    );
};


/**
 * 我代理的商铺列表
 */
exports.productAgentMyStorePage = function (params, success, error) {
    var paramsNew = params;
    http.get(
        constant.PRODUCT_AGENT_MYSTOREPAGE,
        paramsNew,
        success,
        error
    );
};

/**
 * 代理我的商铺列表
 */
exports.productAgentStorePage = function (params, success, error) {
    var paramsNew = params;
    http.get(
        constant.PRODUCT_AGENT_AGENTSTOREPAGE,
        paramsNew,
        success,
        error
    );
};

/**
 * 修改代理状态
 */
exports.productAgentSetStatus = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.PRODUCT_AGENT_SETSTATUS,
        paramsNew,
        success,
        error
    );
};

/**
 * 修改货源的代理申请一键已读
 */
exports.productAgentSetRead = function (productCode, success, error) {
    var params = {};
    params.productCode = productCode;
    http.post(
        constant.PRODUCT_AGENT_SET_PRODUCT_READ,
        params,
        success,
        error
    );
};

/**
 * 取消代理
 */
exports.productAgentCancelAgent = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.PRODUCT_AGENT_CANCELAGENT,
        paramsNew,
        success,
        error
    );
};

/**
 * 一键取消代理
 */
exports.productAgentCancelAll = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.PRODUCT_AGENT_CANCELALL,
        paramsNew,
        success,
        error
    );
};

/**
 * 取消代理(货源-代理商)
 */
exports.productAgentReject = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.PRODUCT_AGENT_REJECT_AGENT,
        paramsNew,
        success,
        error
    );
};

/**
 * 货源规格列表 productCode
 */
exports.productSpecList = function (productCode, success, error) {
    var params = {};
    params.productCode = productCode;
    http.get(
        constant.PRODUCT_SPECLIST,
        params,
        success,
        error
    );
};

/**
 * 猜你喜欢 size数量
 */
exports.productGuessList = function (size, success, error) {
    var params = {};
    params.size = size;
    http.get(
        constant.PRODUCT_GUESS,
        params,
        success,
        error
    );
};


/**
 * 下单前检查商品是否有特殊提示
 */
exports.product_submit_memo = function (productCodes, success, error) {
    var params = {};
    let code = productCodes ? productCodes : [];
    params.productCodes = JSON.stringify(code);
    http.get(
        constant.PRODUCT_PRODUCT_MEMO,
        params,
        success,
        error
    );
};

/**
 * 货源消售情况
 */
exports.productGetParams = function (params, success, error) {
    var paramsNew = params;
    http.get(
        constant.PRODUCT_GETPARAMS,
        paramsNew,
        success,
        error
    );
};

/**
 * 新增活动：自卖产品(折扣)
 */
exports.newSkuDiscountEvent = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.DISCOUNTEVENT_NEWSKU_NOTCHARGE,
        paramsNew,
        success,
        error
    );
};

/**
 * 新增活动：代理产品(折扣)
 */
exports.newAgentSkuDiscountEvent = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.DISCOUNTEVENT_NEWAGENTSKU_NOTCHARGE,
        paramsNew,
        success,
        error
    );
};

/**
 * 修改活动信息：自卖产品(折扣)
 */
exports.updateSkuDiscountEvent = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.DISCOUNTEVENT_UPDATESKU,
        paramsNew,
        success,
        error
    );
};

/**
 * 修改活动信息：代理产品(折扣)
 */
exports.updateAgentSkuDiscountEvent = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.DISCOUNTEVENT_UPDATEAGENTSKU,
        paramsNew,
        success,
        error
    );
};

// /**
//  * 新增活动：自卖产品(佣金)
//  */
// exports.newSkuRewardEvent = function(params, success, error) {
//     var paramsNew = params;
//     http.post(
//         constant.REWARDEVENT_NEWSKU_NOTCHARGE,
//         paramsNew,
//         success,
//         error
//     );
// };
//
// /**
//  * 新增活动：代理产品(佣金)
//  */
// exports.newAgentSkuRewardEvent = function(params, success, error) {
//     var paramsNew = params;
//     http.post(
//         constant.REWARDEVENT_NEWAGENTSKU_NOTCHARGE,
//         paramsNew,
//         success,
//         error
//     );
// };

// /**
//  * 修改活动信息：自卖产品(佣金)
//  */
// exports.updateSkuRewardEvent = function(params, success, error) {
//     var paramsNew = params;
//     http.post(
//         constant.REWARDEVENT_UPDATESKU,
//         paramsNew,
//         success,
//         error
//     );
// };
//
// /**
//  * 修改活动信息：代理产品(折扣)
//  */
// exports.updateAgentSkuRewardEvent = function(params, success, error) {
//     var paramsNew = params;
//     http.post(
//         constant.REWARDEVENT_UPDATEAGENTSKU,
//         paramsNew,
//         success,
//         error
//     );
// };

/*
//获取可用优惠券
//onshelfCode，skuProperties
 */
exports.coupon_myCouponlist = function (params, success, error) {
    var paramsNew = params;
    http.get(
        constant.COUPON_MYCOUPONLIST,
        paramsNew,
        success,
        error
    );
};

/*
//分享打折新增订单(sku)
//order,couponIds, onshelfCode，skuProperties
 */
exports.discount_sku_order_new = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.DISCOUNTEVENT_NEWSKUORDER,
        paramsNew,
        success,
        error
    );
};

/*
//分享佣金新增订单(sku)
//order,couponIds, onshelfCode，skuProperties
 */
exports.reward_sku_order_new = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.REWARDEVENT_NEWSKUORDER,
        paramsNew,
        success,
        error
    );
};

/**
 * 新增活动：代理产品(内部活动)
 */
exports.newAgentSkuInternalRewardEvent = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.INTERNAL_REWARDEVENT_NEWAGENTSKU_NOTCHARGE,
        paramsNew,
        success,
        error
    );
};

/**
 * 新增活动：自卖产品(内部活动)
 */
exports.newSkuInternalRewardEvent = function (params, success, error) {
    var paramsNew = params;
    http.post(
        constant.INTERNAL_REWARDEVENT_NEWSKU_NOTCHARGE,
        paramsNew,
        success,
        error
    );
};

/**
 * 获取商家申请材料列表
 */
exports.merchantDocsList = function (merchantCode, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    http.get(
        constant.BIZ_USER_MERCHANT_DOCS_LIST,
        params,
        success,
        error
    );
};

/**
 * 获取商家申请材料列表
 */
exports.merchantDocsStatus = function (merchantCode, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    http.get(
        constant.BIZ_USER_MERCHANT_DOCS_STATUS,
        params,
        success,
        error
    );
};

/**
 * 更新商家申请材料
 */
exports.merchantDocsUpdate = function (docs, success, error) {
    var params = {};
    params.docs = docs;
    http.post(
        constant.BIZ_USER_MERCHANT_DOCS_UPDATE,
        params,
        success,
        error
    );
};

/**
 * 新增活动(原价活动 - 从货源选择)
 */
exports.newSkuAgentOriginalEvent = function (params, success, error) {
    http.post(
        constant.ORIGINAL_EVENT_NEWAGENTSKU_NOTCHARGE,
        params,
        success,
        error
    );
};

/**
 * 新增活动(原价活动 - 新增货源)
 */
exports.newSkuOriginalEvent = function (params, success, error) {
    http.post(
        constant.ORIGINAL_EVENT_NEWSKU_NOTCHARGE,
        params,
        success,
        error
    );
};

//原价活动-活动取消
exports.originalEventCancel = function (eventCode, success, error) {
    var params = {};
    params.eventCode = eventCode;
    http.post(
        constant.ORIGINAL_EVENT_CANCEL,
        params,
        success,
        error
    );
};

//原价活动-修改价格
exports.originalEventUpdatePrice = function (params, success, error) {
    http.post(
        constant.ORIGINAL_EVENT_UPDATE_PRICE,
        params,
        success,
        error
    );
}
// 修改物流模版
exports.updateLogisticTemp = function (params, success, error) {
    http.post(
        constant.ORIGINAL_EVENT_UPDATE_LOGISTICTEMP,
        params,
        success,
        error
    )
}

// 原价活动-修改信息
exports.originalEventUpdateInfo = function (params, success, error) {
    http.post(
        constant.ORIGINAL_EVENT_UPDATE_INFO,
        params,
        success,
        error
    );
};

/**
 * 新增活动(全民赚佣活动 - 从货源选择)
 */
exports.newSkuAgentRebateEvent = function (params, success, error) {
    http.post(
        constant.REBATE_EVENT_NEWAGENTSKU_NOTCHARGE,
        params,
        success,
        error
    );
};

/**
 * 新增活动(全民赚佣活动 - 新增货源)
 */
exports.newSkuRebateEvent = function (params, success, error) {
    http.post(
        constant.REBATE_EVENT_NEWSKU_NOTCHARGE,
        params,
        success,
        error
    );
};

/**
 * 全民赚佣 - 活动取消
 */
exports.rebateEventCancel = function (eventCode, success, error) {
    var params = {};
    params.eventCode = eventCode;
    http.post(
        constant.REBATE_EVENT_CANCEL,
        params,
        success,
        error
    );
};
/**
 * 全民赚佣 - 修改活动价格
 */
exports.rebateEventUpdatePrice = function (params, success, error) {
    http.post(
        constant.REBATE_EVENT_UPDATE_PRICE,
        params,
        success,
        error
    );
}
// REBATE_EVENT_UPDATE_PPRICE_SECOND
exports.rebateEventUpdatePriceSecond = function (params, success, error) {
    http.post(
        constant.REBATE_EVENT_UPDATE_PPRICE_SECOND,
        params,
        success,
        error
    );
}
/**
 * 全民赚佣 - 修改活动信息
 */
exports.rebateEventUpdateInfo = function (params, success, error) {
    http.post(
        constant.REBATE_EVENT_UPDATE_INFO,
        params,
        success,
        error
    );
};

/*
 * 新增客户订单-全民赚佣
 */
exports.rebateEventNewSkuOrder = function (params, success, error) {
    http.post(
        constant.REBATE_EVENT_NEWSKUORDER,
        params,
        success,
        error
    );
};

/**
 * 新增共享合伙人招聘
 * @param params
 * @param success
 * @param error
 */
exports.biz_merchant_staffing_add = function (params, success, error) {
    http.post(
        constant.BIZ_MERCHANT_STAFFING_ADD,
        params,
        success,
        error
    );
};

/**
 * 删除共享合伙人招聘
 * @param params
 * @param success
 * @param error
 */
exports.biz_merchant_staffing_delete = function (id, success, error) {
    var params = {};
    params.id = id;
    http.post(
        constant.BIZ_MERCHANT_STAFFING_DELETE,
        params,
        success,
        error
    );
};

/**
 * 编辑共享合伙人招聘信息
 * @param params
 * @param success
 * @param error
 */
exports.biz_merchant_staffing_edit = function (params, success, error) {
    http.post(
        constant.BIZ_MERCHANT_STAFFING_EDIT,
        params,
        success,
        error
    );
};

/**
 * 获取共享合伙人招聘详情
 * @param id
 * @param success
 * @param error
 */
exports.biz_merchant_staffing_getById = function (id, success, error) {
    var params = {};
    params.id = id;
    http.get(
        constant.BIZ_MERCHANT_STAFFING_GET_BY_ID,
        params,
        success,
        error
    );
};

/**
 * 获取共享合伙人招聘列表
 * @param params
 * @param success
 * @param error
 */
exports.biz_merchant_staffing_page_list = function (params, success, error) {
    http.get(
        constant.BIZ_MERCHANT_STAFFING_PAGE_LIST,
        params,
        success,
        error
    );
};

/**
 *
 * 商家获取自己发布的招聘
 * @param params
 * @param success
 * @param error
 */
exports.biz_merchant_staffing_getBy_merchantCode = function (merchantCode, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    http.get(
        constant.BIZ_MERCHANT_STAFFING_GET_BY_MERCHANT_CODE,
        params,
        success,
        error
    );
};
/**
 * 获取团队列表
 * @param params
 * @param success
 * @param error
 */
exports.team_count_get_page_list = function (params, success, error) {
    http.get(
        constant.TEAM_COUNT_GET_PAGE_LIST,
        params,
        success,
        error
    );
};

/**
 * 获取旗下精英
 * @param params
 * @param success
 * @param error
 */
exports.team_count_get_its_elist = function (params, success, error) {
    http.get(
        constant.TEAM_TEAM_COUNT_GET_ITS_ELITE,
        params,
        success,
        error
    );
};

/**
 * 获取销售活动列表
 * @param params
 * @param success
 * @param error
 */
exports.team_count_get_event_info = function (params, success, error) {
    http.get(
        constant.TEAM_COUNT_GET_EVENT_INFO,
        params,
        success,
        error
    );
};

exports.team_count_get_page_list_by_userId = function (params, success, error) {
    http.get(
        constant.TEAM_COUNT_GET_PAGE_LIST_BY_USER_ID,
        params,
        success,
        error
    );
};

/**
 * 团队管理详情数据
 * @param params
 * @param success
 * @param error
 */
exports.team_count_get_info = function (params, success, error) {
    http.get(
        constant.TEAM_COUNT_GET_INFO,
        params,
        success,
        error
    );
};

/**
 * 新增活动(多玩法活动 - 从货源选择)
 */
exports.newSkuAgentInneraddrebateEvent = function (params, success, error) {
    http.post(
        constant.INNERADDREBATE_EVENT_NEWAGENTSKU_NOTCHARGE,
        params,
        success,
        error
    );
};

/**
 * 新增活动(多玩法活动 - 新增货源)
 */
exports.newSkuInneraddrebateEvent = function (params, success, error) {
    http.post(
        constant.INNERADDREBATE_EVENT_NEWSKU_NOTCHARGE,
        params,
        success,
        error
    );
};

/**
 * 企业活动统计
 */
exports.getEventTypeCount = function (merchantCode, success, error) {
    var params = {};
    params.merchantCode = merchantCode;

    http.get(
        constant.EVENT_TYPE_COUNT,
        params,
        success,
        error
    );
};

/**
 * 获取可代理厂商数量
 * @param params
 * @param success
 * @param error
 */
exports.agent_level_info = function (agentCode, success, error) {
    var params = {};
    params.agentCode = agentCode;
    http.get(
        constant.AGENT_LEVEL_INFO,
        params,
        success,
        error
    );
};

///权限管理接口
/**
 *
 * @param merchantCode
 * @param permission
 * @param success
 * @param error
 */
exports.biz_user_merchant_permission_has = function (merchantCode, permission, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    params.permission = permission;
    http.get(
        constant.BIZ_USER_MERCHANT_PERMISSION_HAS,
        params,
        success,
        error
    );
};

/**
 * 获取用户企业权限列表
 * @param merchantCode
 * @param userId
 * @param success
 * @param error
 */
exports.biz_user_merchant_permission_list = function (merchantCode, userId, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    params.userId = userId;
    http.get(
        constant.BIZ_USER_MERCHANT_PERMISSION_LIST,
        params,
        success,
        error
    );
};

/**
 * 获取用户代管企业列表
 * @param userId
 * @param success
 * @param error
 */
exports.biz_user_merchant_permission_list_merchant = function (userId, success, error) {
    var params = {};
    params.userId = userId;
    http.get(
        constant.BIZ_USER_MERCHANT_PERMISSION_LIST_MERCHANT,
        params,
        success,
        error
    );
}
exports.todoCount = function (merchantCode, success, error) {
    var params = {};
    params.merchantCode = merchantCode;
    console.log('参数：', merchantCode)
    http.get(
        constant.TODO_COUNT,
        params,
        success,
        error
    );
}
exports.messageTypeList = function (params, success, error) {
    http.get(
        constant.BIZ_USER_MESSAGE_SETTING_LIST,
        params,
        success,
        error
    );
}

exports.messageTypeStatusSet = function (params, success, error) {
    http.post(
        constant.BIZ_USER_MESSAGE_SETTING_SET,
        params,
        success,
        error
    );
}

//消息管理- 筛选条件列表
exports.messageConditionList = function (success, error) {
    var params = {};
    http.get(
        constant.PERSONAL_MESSAGE_LIST_CONDITION,
        params,
        success,
        error
    );
}

//雷达消息管理- 筛选条件列表
exports.messageCollectConditionList = function (success, error) {
    var params = {};
    http.get(
        constant.PERSONAL_MESSAGE_LIST_COLLECT_CONDITION,
        params,
        success,
        error
    );
}

//消息管理- 用户消息列表(分页)
exports.messagePageFilter = function (params, success, error) {
    http.get(
        constant.PERSONAL_MESSAGE_PAGE_FILTER,
        params,
        success,
        error
    );
}

//消息管理- 用户消息列表(分页)
exports.messagePageCollectFilter = function (params, success, error) {
    http.get(
        constant.PERSONAL_MESSAGE_PAGE_COLLECT_FILTER,
        params,
        success,
        error
    );
}

//消息管理- 用户消息列表(分页)
exports.messagePageList = function (params, success, error) {
    http.get(
        constant.PERSONAL_MESSAGE_PAGE_LIST,
        params,
        success,
        error
    );
}

//消息管理- 删除用户消息
exports.messagesCenterDelete = function (params, success, error) {
    http.delete(
        constant.PERSONAL_MESSAGE_DELETE,
        params,
        success,
        error
    );
}

//消息管理- 设置用户消息已读
exports.messagesCenterRead = function (params, success, error) {
    http.post(
        constant.PERSONAL_MESSAGE_READ,
        params,
        success,
        error
    );
}

//消息管理- 获取用户未读消息
exports.messagesCenterUnReadCount = function (success, error) {
    var params = {};
    http.get(
        constant.PERSONAL_MESSAGE_COUNT_UNREAD,
        params,
        success,
        error
    );
}

//消息管理- 获取用户未读消息map
exports.messagesCenterUnReadCountMap = function (success, error) {
    var params = {};
    http.get(
        constant.PERSONAL_MESSAGE_COUNT_UNREAD_MAP,
        params,
        success,
        error
    );
}

//获取用户提示 - 获取所以未读消息（红点）的接口
exports.messageUnReadCountTips = function (success, error) {
    var params = {};
    http.get(
        constant.PERSONAL_MESSAGE_TIPS,
        params,
        success,
        error
    );
}

//设置收益已读
exports.setSettlementMessageRead = function (params, success, error) {
    http.post(
        constant.PERSONAL_MESSAGE_UPDATESETTLEMENTREAD,
        params,
        success,
        error
    );
}

//物流模板

/**
 *
 * @param productCode
 * @param provinceCodes
 * @param success
 * @param error
 */
exports.logisics_temple_info = function (productCode, provinceCodes, success, error) {
    var params = {};
    params.productCode = productCode;
    params.provinceCodes = provinceCodes;
    http.get(
        constant.LOGISTICS_TEMPLE_INFO,
        params,
        success,
        error
    );
}

exports.logisics_temple_infos = function (productCodes, provinceCode, success, error) {
    var params = {};
    params.productCodes = productCodes;
    params.provinceCode = provinceCode;
    http.get(
        constant.LOGISTICS_TEMPLE_INFOS,
        params,
        success,
        error
    );
}

exports.logisics_detail_info = function (code, success, error) {
    var params = {};
    params.code = code;
    http.get(
        constant.LOGISTICS_TEMPLE_INFO_DETAIL,
        params,
        success,
        error
    );

}

/**
 * 删除物流模板
 * @param logistictempCode
 * @param success
 * @param error
 */
exports.logisics_delete = function (logistictempCode, success, error) {
    var params = {};
    params.logistictempCode = logistictempCode;
    http.post(
        constant.LOGISTICSTEMPLATE_DELETE,
        params,
        success,
        error
    );

}

/**
 * 删除前查询
 * @param logistictempCode
 * @param success
 * @param error
 */
exports.logisics_before_delete = function (logistictempCode, success, error) {
    var params = {};
    params.logistictempCode = logistictempCode;
    http.get(
        constant.LOGISTICSTEMPLATE_BEFORE_DELETE,
        params,
        success,
        error
    );

}
/**
 *
 * 运费模板列表
 * @param storceCode
 * @param success
 * @param error
 */
exports.logisticstemplatepage = function (index, storeCode, success, error) {
    var params = {};
    params.index = index;
    params.storeCode = storeCode;
    http.get(
        constant.ORIGINAL_LOGISTICSTEMPLATE_PAGE,
        params,
        success,
        error
    );
}
/**
 *
 * 运费模板添加
 * @param params
 * @param success
 * @param error
 */
exports.logisticstemplateadd = function (params, success, error) {
    http.post(
        constant.ORIGINAL_LOGISTICSTEMPLATE_ADD,
        params,
        success,
        error
    );

}
/**
 *
 * 运费模板更新
 * @param params
 * @param success
 * @param error
 */
exports.logisticstemplateupdate = function (params, success, error) {
    http.post(
        constant.LOGISTICSTEMPLATE_BEFORE_UPDATE,
        params,
        success,
        error
    );
}
/**
 * 获取城市列表
 * @param success 成功回调方法
 * @param error 失败回调方法
 */
exports.order_city__List = function (pcode, success, error) {
    var params = {};
    params.pcode = pcode;
    http.get(
        constant.ORDER_CITY_LIST,
        params,
        success,
        error
    );
};
/**
 *
 * 动态名片模板
 * @param params
 * @param success
 * @param error
 */
exports.getstyleall = function (success, error) {
    var params = {};
    http.get(
        constant.BIZ_CLERK_USER_STYLE_GETSTYLEALL,
        params,
        success,
        error
    );
}

// 新的动态名片模版
exports.newGetStyleAll = function (success, error) {
    console.warn('数据获取开始')
    http.get(
        constant.BIZ_CLERK_USR_STYLE_BUSINESS,
        {
            styleTypes: JSON.stringify(['business', '365']),
        },
        success,
        error
    );
}

//////////////////////////////////////////////////分享拉人begin
/**
 * 用户最近购买
 * @param params
 * @param success
 * @param error
 */
exports.rebate_list_customer_buy_store = function (params, success, error) {
    http.get(
        constant.REBATE_LIST_CUSTOMER_BUB_STORE,
        params,
        success,
        error
    );
}

/**
 * 用户最近购买
 * @param params
 * @param success
 * @param error
 */
exports.rebate_list_customer_buy_user = function (params, success, error) {
    http.get(
        constant.REBATE_LIST_CUSTOMER_BUB_USER,
        params,
        success,
        error
    );
}

/**
 * 获取共享合伙人客户排行
 * @param params
 * @param success
 * @param error
 */
exports.rebate_list_customer_rank_share_user = function (params, success, error) {
    http.get(
        constant.REBATE_LIST_CUSTOMER_RANK_SHARE_USER,
        params,
        success,
        error
    );
}

/**
 * 获取商家客户排行
 * @param params
 * @param success
 * @param error
 */
exports.rebate_list_customer_rank_share_store = function (params, success, error) {
    http.get(
        constant.REBATE_LIST_CUSTOMER_RANK_BY_STORE,
        params,
        success,
        error
    );
}


/**
 * 获取商家用户关联记录
 * @param params
 * @param success
 * @param error
 */
exports.rebate_list_relevance_by_store = function (params, success, error) {
    http.get(
        constant.REBATE_LIST_RELEVANCE_BY_STORE,
        params,
        success,
        error
    );
}
/**
 * 获取用户关联记录
 * @param params
 * @param success
 * @param error
 */
exports.rebate_list_relevance_by_user = function (params, success, error) {
    http.get(
        constant.REBATE_LIST_RELEVANCE_BY_USER,
        params,
        success,
        error
    );
}

/**
 * 获取商铺的销售排行榜
 * @param params
 * @param success
 * @param error
 */
exports.rebate_list_sales_rank_by_store = function (params, success, error) {
    http.get(
        constant.REBATE_LIST_SALES_RANK_BY_STORE,
        params,
        success,
        error
    );
}

/**
 * 获取共享合伙人的商家排行榜
 * @param params
 * @param success
 * @param error
 */
exports.rebate_list_store_rank_by_share_user = function (params, success, error) {
    http.get(
        constant.REBATE_LIST_STORE_RANK_BY_SHARE_USER,
        params,
        success,
        error
    );
}

/**
 * 商户搜索客户
 * @param params
 * @param success
 * @param error
 */
exports.rebate_search_customer = function (params, success, error) {
    http.get(
        constant.REBATE_SEARCH_CUSTOMER,
        params,
        success,
        error
    );
}

/**
 * 企业查看分享记录
 * @param params
 * @param success
 * @param error
 */
exports.user_share_list_by_store = function (params, success, error) {
    http.get(
        constant.USERSHARE_LIST_BY_SHARE_STORE,
        params,
        success,
        error
    );
}

/**
 * 共享合伙人查看分享记录
 * @param params
 * @param success
 * @param error
 */
exports.user_share_list_by_user = function (params, success, error) {
    http.get(
        constant.USERSHARE_LIST_BY_SHARE_USER,
        params,
        success,
        error
    );
}

/**
 * 修改分享关系
 * @param params
 * @param success
 * @param error
 */
exports.user_upadte_share = function (params, success, error) {
    http.post(
        constant.USERSHARE_UPDATE_SHARE_USER,
        params,
        success,
        error
    );
}
//////////////////////////////////////////////////分享拉人end

/*
* 客服中心-获取公告
*/
exports.get_announcement = function (success, error) {
    var params = {};
    http.get(
        constant.BIZ_SERVICE_ANNOUNCEMENT_GET_BYDATE,
        params,
        success,
        error
    );
};
/*
* 客服中心-获取反馈类型
*/
exports.get_back_type = function (params, success, error) {
    http.get(
        constant.BIZ_SERVICE_FEED_BACK_TYPE,
        params,
        success,
        error
    );
};
/*
* 客服中心-获取反馈类型
*/
exports.post_back_add = function (params, success, error) {
    http.post(
        constant.BIZ_SERVICE_FEED_BACK_ADD,
        params,
        success,
        error
    );
};
/*
* 客服中心-获取反馈问题列表
*/
exports.get_back_list = function (params, success, error) {
    http.get(
        constant.BIZ_SERVICE_FEED_BACK_LIST,
        params,
        success,
        error
    );
};
/*
* 客服中心-获取反馈问题详情
*/
exports.get_back_byid = function (params, success, error) {
    http.get(
        constant.BIZ_SERVICE_FEED_BACK_GET_BYID,
        params,
        success,
        error
    );
};
/*
* 客服中心-点击问题解决状态
*/
exports.get_back_result = function (params, success, error) {
    http.get(
        constant.BIZ_SERVICE_FEED_BACK_UPDATE_RESULT,
        params,
        success,
        error
    );
};
/*
* 客服中心-获取帮助问题类型
*/
exports.get_first_question_list = function (params, success, error) {
    http.get(
        constant.BIZ_SERVICE_QUESTION_LIST,
        params,
        success,
        error
    );
};
/*
* 客服中心-获取帮助问题 搜索
*/
exports.get_question_bytitle = function (params, success, error) {
    http.get(
        constant.BIZ_SERVICE_QUESTION_BYTITLE,
        params,
        success,
        error
    );
};
/*
* 客服中心-获取帮助问题 列表
*/
exports.get_second_question_list = function (params, success, error) {
    http.get(
        constant.BIZ_SERVICE_QUESTION_BYTYPE,
        params,
        success,
        error
    );
};
/*
* 客服中心-获取帮助问题 列表
*/
exports.get_question_byid = function (params, success, error) {
    http.get(
        constant.BIZ_SERVICE_QUESTION_BYID,
        params,
        success,
        error
    );
};
/*
* 客服中心-获取帮助问题 列表
*/
exports.get_third_question_list = function (params, success, error) {
    http.get(
        constant.BIZ_SERVICE_QUESTION_CECONDTYPE,
        params,
        success,
        error
    );
};

/*
* 添加商铺活动/商品分类
*/
exports.eventType_add = function (params, success, error) {
    http.post(
        constant.EVENTTYPE_ADD_TYPE,
        params,
        success,
        error
    );
};

/*
* 获取商铺活动/商品分类
*/
exports.eventType_get = function (params, success, error) {
    http.get(
        constant.EVENTTYPE_GET_TYPE,
        params,
        success,
        error
    );
};

/*
* 获取商铺活动分类列表
* storeCode：商家编号 countEvent：是否统计关联活动。0、否；1、是（就是otherCount和allCount是否返回正确） excludeEmpty：是否排除无关联的分类。0、否；1、是
* statuses：活动状态 typeCodes：活动玩法
*/
exports.eventType_eventTypeListget = function (params, success, error) {
    http.get(
        constant.EVENTTYPE_GET_EVENT_TYPE,
        params,
        success,
        error
    )
}
/*
* 获取待发布和待审核的分类列表
* storeCode：商家编号 countEvent：是否统计关联活动。0、否；1、是（就是otherCount和allCount是否返回正确） excludeEmpty：是否排除无关联的分类。0、否；1、是
* statuses：活动状态 typeCodes：活动玩法 agent/tagList
*/


exports.eventType_agentTagListget = function (params, success, error) {
    http.get(
        constant.EVENTTYPE_GET_Agen_TYPE,
        params,
        success,
        error
    );
};

/*
* 获取商铺货源分类列表
* storeCode：商家编号 countProduct：是否统计关联活动。0、否；1、是（就是otherCount和allCount是否返回正确） excludeEmpty：是否排除无关联的分类。0、否；1、是
* statuses：货源状态 typeCodes：货源玩法 agency:是否代理
*/
exports.eventType_productTypeListget = function (params, success, error) {
    http.get(
        constant.EVENTTYPE_GET_PRODUCT_TYPE,
        params,
        success,
        error
    );
};

/*
* 获取商铺活动/商品分类
*/
exports.eventType_del = function (params, success, error) {
    http.post(
        constant.EVENTTYPE_DEL_TYPE,
        params,
        success,
        error
    );
};

/*
*获取可更新的版本号
*/
exports.checkVersionNumber = function (version, channel, success, error) {
    var params = {};
    params.version = version;
    params.channel = channel;
    http.get(
        constant.VERSION,
        params,
        success,
        error
    );
};

exports.getVariableconfig = function (params, success, error) {
    http.get(
        constant.BIZ_VARIABLECONFIG_GET,
        params,
        success,
        error
    );
};
/*
*资料库-商家全部目录及全部文件列表
 */
exports.getFolderAppDir = function (params, success, error) {
    http.get(
        constant.FOLDER_FILE_BY_LIST,
        params,
        success,
        error
    );
};
/*
*资料库-根据类型文件列表
 */
exports.getFolderByType = function (params, success, error) {
    http.get(
        constant.FOLDER_FILE_BY_TYPE,
        params,
        success,
        error
    );
};

/*
*资料库-搜索
 */
exports.getFolderSearch = function (params, success, error) {
    http.get(
        constant.FOLDER_FILE_SEARCH,
        params,
        success,
        error
    );
};
/*
*资料库-面向用户可见资料库
 */
exports.getFolderFileStatus = function (params, success, error) {
    http.get(
        constant.FOLDER_FILE_FIFLESTATUS,
        params,
        success,
        error
    );
};
/*
*消息检查是否有效
 */
exports.noticeAllCheck = function (params, success, error) {
    http.get(
        constant.NOTICE_ALL_CHECK,
        params,
        success,
        error
    );
};
/*
*名片查看次数数据采集
 */
exports.setClerkCollect = function (params, success, error) {
    http.post(
        constant.COLLECT_CLERK_VIEW,
        params,
        success,
        error
    );
};
/*
*分享操作采集
 */
exports.shareOperationCollect = function (params, success, error) {
    http.post(
        constant.COLLECT_SHARE_OPERATION,
        params,
        success,
        error
    );
};
/*
*商品代理关联企业列表
 */
exports.getProduct_agent_relationstorelist = function (params, success, error) {
    http.get(
        constant.PRODUCT_AGENT_RELATION_MERCHANT_CLERKLIST,
        params,
        success,
        error
    );
};

/*
*猜你喜欢-直播间
 */
exports.guessChatRooms = function (params, success, error) {
    http.get(
        constant.GUESS_CHATROOMS,
        params,
        success,
        error
    );
};

/*
*猜你喜欢-企业
 */
exports.guessMerchants = function (params, success, error) {
    http.get(
        constant.GUESS_MERCHANTS,
        params,
        success,
        error
    );
}

/*
* 商品管理 -> 代理商品 -> 待发布 点击消除未读  /event/updateIsDraftReaded
* */
exports.updateIsDraftReaded = function (params, success, error) {
    http.post(
        constant.READED_DREAFT,
        params,
        success,
        error
    );
}

/*
* 新增投诉
* */
exports.complaint_add = function (params, success, error) {
    http.post(
        constant.COMPLAINT_ADD,
        params,
        success,
        error
    );
}


/*
* 海报列表
* */
exports.poster_template_list = function (params, success, error) {
    http.get(
        constant.POSTER_TEMPLATE_LIST,
        params,
        success,
        error
    );
}

/*
* 海报数据
* */
exports.poster_template_data = function (params, success, error) {
    http.get(
        constant.POSTER_TEMPLATE_DATA,
        params,
        success,
        error
    );
}

/*
* 名片浏览/停留时长
* */
exports.collect_pingClerkView = function (params, success, error) {
    http.post(
        constant.COLLECT_PINGCLERKVIEW,
        params,
        success,
        error
    );
}

/*
* 商品浏览/停留时长
* */
exports.collect_pingGoodView = function (params, success, error) {
    http.post(
        constant.COLLECT_PINGGOODVIEW,
        params,
        success,
        error
    );
}

/*
* 直播浏览/停留时长
* */
exports.collect_pingLiveView = function (params, success, error) {
    http.post(
        constant.COLLECT_PINGLIVEVIEW,
        params,
        success,
        error
    );
}

/*
* 商家浏览/停留时长
* */
exports.collect_pingMerchantView = function (params, success, error) {
    http.post(
        constant.COLLECT_PINGMERCHANTVIEW,
        params,
        success,
        error
    );
}

/*
* 动态浏览/停留时长
* */
exports.collect_pingNewsView = function (params, success, error) {
    http.post(
        constant.COLLECT_PINGNEWSVIEW,
        params,
        success,
        error
    );
}

/*
* 学习园地点击分享按钮时雷达埋点
* */
exports.collect_learning_collectOperation = function (params, success, error) {
    http.post(
        constant.COLLECT_LEARNING_COLLECTOPERATION,
        params,
        success,
        error
    );
}

/*
* 直播间互动
* */
exports.collect_collectLiveSpeak = function (params, success, error) {
    http.post(
        constant.COLLECT_COLLECTLIVESPEAK,
        params,
        success,
        error
    );
}

/*
* 订单场景采集
* */
exports.collect_collectSceneType = function (params, success, error) {
    http.post(
        constant.COLLECT_COLLECTSCENETYPE,
        params,
        success,
        error
    );
}

/*
* 入驻功能划分分页Page信息
* */
exports.biz_resident_function_page_filter = function (params, success, error) {
    http.get(
        constant.BIZ_RESIDENT_FUNCTION_PAGE_FILTER,
        params,
        success,
        error
    );
}

/*
* 企业被关注人数
* */
exports.merchantFavoriteCount = function (params, success, error) {
    http.get(
        constant.BIZ_USERMERCHANTREL_COUNTBYMERCHANTCODE,
        params,
        success,
        error
    );
}


/**
 * 微信独立小程序检查
 * @param params
 * @param success
 * @param error
 */
exports.checkIndependentWechant = function (params, success, error) {
    var paramsNew = params;
    let url = constant.INDEPENDENTWECHANT;
    http.get(
        url,
        paramsNew,
        success,
        error
    );
};
