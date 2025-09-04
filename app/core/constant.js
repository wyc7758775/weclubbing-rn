"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import {Platform, Text, TextInput,} from 'react-native';
import React from "react";

// 解决TextINput的 placeholder的字体会跟着系统设置变化
var Dimensions = require('Dimensions');
var WINDOW = Dimensions.get('screen');
var WHEIGHT = Dimensions.get('screen').height;

var isDebug = true; // true 测试,false 正
var isPay = false; // true 是要支付，false 是免支付
var isDebugPay =  !isPay ? 'test':'main';

var SCHEME = 'https';
// var DOMAIN = isDebug ? "test.vicpalm.com":"www.vicpalm.com";
var DOMAIN = isDebug ? "test.vicpalm.com":"www.vicpalm.com";
var SERVER_NAME = isDebug ? "test":"main";


var HOST = SCHEME + "://" + DOMAIN;
var PROJECT = '/weclubbing';
var SERVER = HOST;
var REMOTE_URL = SERVER + PROJECT + '/remote';
var ORDER_URL = SERVER + PROJECT + '/order';
var VIP_URL = SERVER + PROJECT + '/cloud/vip/system';
var ESIGN_URL = SERVER + PROJECT + '/cloud/esign';
var IM_URL = SERVER + PROJECT + '/im';
var UPLOAD_PATH =  PROJECT + '/oss/';
let CLOUD_URL = `${SERVER}${PROJECT}/cloud/clerk`

const constant = {
    ISDEBUG: isDebug,
    ORDER_URL: ORDER_URL,
    REMOTE_URL: REMOTE_URL,
    CLOUD_URL,
    IM_URL: IM_URL,
    VIP_URL: VIP_URL,
    ESIGN_URL: ESIGN_URL,
    wxAppId:"wxb76f085893553aa2",
    wxPay:"WEIXIN_APP",
    wxPay1:"WEIXIN_APP2",
    APP_NAME:"weclubbing",
    testNetIp:"test.vicpalm.com",
    testNetPort:9090,
    netIp:"lpush.vicpalm.com",
    netPort:9090,
    WINDOW : WINDOW,
    WHEIGHT : WHEIGHT,
    SCHEME:SCHEME,
    DOMAIN:DOMAIN,
    SERVER_NAME_H5:SERVER_NAME,//测试服的H5分享链接，测试服时候修改为 test，正式服为 main
    SERVER_NAME:SERVER_NAME,//是否调用免支付接口，免支付为test，不免支付为 main
    PAY_OFF:isDebugPay,
    HOST : HOST,
    PROJECT : PROJECT,
    SERVER : HOST,
    DOWNLOAD : HOST,
    UPLOAD_PATH : UPLOAD_PATH,
    UPLOAD : SERVER + UPLOAD_PATH,
    SHOPPING:'shopping',
    BUSINESS:'business',
    INIT : REMOTE_URL + '/init',

    VERSION : REMOTE_URL + '/version/weclubbing/android',
    RSA : REMOTE_URL + '/rsa',
    CONVERT_INFO : REMOTE_URL + '/convert/video/info',

    OSS_STS : REMOTE_URL + '/oss/sts',

    LOGIN : REMOTE_URL + '/login/client',
    LOGOUT : REMOTE_URL + '/logout',

    CAPTCHA_CLIENT : REMOTE_URL + '/captcha/client',

    REGISTER_CAPTCHA : REMOTE_URL + '/register/captcha',
    REGISTER_CAPTCHA_CLIENT : REMOTE_URL + '/register/captcha/client',
    REGISTER : REMOTE_URL + '/register/client',
    VALID_PHONE_CAPTCHA : REMOTE_URL + '/valid/phone/captcha',
    VALID_PHONE_CAPTCHA_CLIENT : REMOTE_URL + '/valid/phone/captcha/client',
    VALID_PHONE : REMOTE_URL + '/valid/phone',

    VALID_PHONE_WECHAT_CAPTCHA : REMOTE_URL + '/valid/phone/wechat/captcha',
    VALID_PHONE_WECHAT_CAPTCHA_CLIENT : REMOTE_URL + '/valid/phone/wechat/captcha/client',
    VALID_PHONE_WECHAT : REMOTE_URL + '/valid/phone/wechat',
    VALID_USER_PHONE : REMOTE_URL + '/valid/user/phone',
    VALID_USER_PHONE_CAPTCHA_CLIENT : REMOTE_URL + '/valid/user/phone/captcha/client',

    AUTH_USER_PROFILE_CHANGE_PASSWORD : REMOTE_URL + '/auth/user/profile/change/password',
    AUTH_USER_PROFILE_RESET_PASSWORD : REMOTE_URL + '/auth/user/profile/reset/password',
    AUTH_USER_PROFILE_EDIT : REMOTE_URL + '/auth/user/profile/edit',
    AUTH_USER_PROFILE_RESET_PASSWORD_CAPTCHA : REMOTE_URL + '/auth/user/profile/reset/password/captcha',
    AUTH_USER_PROFILE_RESET_PASSWORD_CAPTCHA_CLIENT : REMOTE_URL + '/auth/user/profile/reset/password/captcha/client',

    ADVERT_URL : REMOTE_URL + '/advert',

    CITY : REMOTE_URL + '/city',
    CITY_DEFAULT : REMOTE_URL + '/city/default',
    CITY_LIST : REMOTE_URL + '/city/list',

    ORDER_CITY_LIST : ORDER_URL + '/city/list',
    CITY_CHILDREN_ABC : REMOTE_URL + '/city/children/abc',
    CITY_CHILDREN : REMOTE_URL + '/city/children',


    LOCATION : REMOTE_URL + '/location/get',
    LOCATION_LIST : REMOTE_URL + '/location/list',
    LOCATION_PAGE : REMOTE_URL + '/location/page',

    CONVERT_VOD_INFO : REMOTE_URL + '/convert/vod/info',

    PERSONAL_PIN_RESET_CAPTCHA : REMOTE_URL + '/personal/pin/reset/captcha',
    PERSONAL_PIN_RESET_CAPTCHA_CLIENT : REMOTE_URL + '/personal/pin/reset/captcha/client',
    PERSONAL_PIN_RESET : REMOTE_URL + '/personal/pin/reset',

    PERSONAL_LIKE: REMOTE_URL + '/personal/like',
    PERSONAL_UNLIKE: REMOTE_URL + '/personal/unlike',
    PERSONAL_ISLIKE: REMOTE_URL + '/personal/isLike',
    PERSONAL_LIKES: REMOTE_URL + '/personal/likes',
    PERSONAL_LIKESPAGE: REMOTE_URL + '/personal/likesPage',

    PERSONAL_MERCHANT_LIKE: REMOTE_URL + '/personal/like/',
    PERSONAL_MERCHANT_LIKE_CHECK: REMOTE_URL + '/personal/like/check',
    PERSONAL_MERCHANT_UNLIKE: REMOTE_URL + '/personal/unlike/',


    PERSONAL_FOLLOWCOUNT: REMOTE_URL + '/personal/followCount',
    PERSONAL_INTRO : REMOTE_URL + '/personal/intro',
    PERSONAL_INFO : REMOTE_URL + '/personal/info',
    PERSONAL_INFO_DETAIL : REMOTE_URL + '/personal/info/detail',
    PERSONAL_SETNICKNAME : REMOTE_URL + '/personal/setNickname',
    PERSONAL_SNAP: REMOTE_URL + '/personal/snap',

    PERSONAL_SETINVITECODE : REMOTE_URL + '/personal/setInviteCode',
    PERSONAL_SETBACKGROUNDURLS : REMOTE_URL + '/personal/setBackgroundUrls',

    PERSONAL_CERT_LIST : REMOTE_URL + '/personal/cert/list',
    PERSONAL_CERT_FIND : REMOTE_URL + '/personal/cert/find',
    PERSONAL_CERT_SAVEIDCARD : REMOTE_URL + '/personal/cert/saveIdCard',
    PERSONAL_CERT_SAVEIDCARD_ADV : REMOTE_URL + '/personal/cert/saveIdCardAdv',

    PERSONAL_CERT_CAPTCHA : REMOTE_URL + '/personal/cert/captcha',
    PERSONAL_CERT_CAPTCHA_CLIENT : REMOTE_URL + '/personal/cert/captcha/client',

    PERSONAL_CERT_SAVEPHONE : REMOTE_URL + '/personal/cert/savePhone',

    PERSONAL_SET_LOCATION : REMOTE_URL + '/personal/setUserLocation',

    PERSONAL_WALLET_CUTRATIO : REMOTE_URL + '/personal/wallet/getCutRatio',
    PERSONAL_WALLET_BALANCE : REMOTE_URL + '/personal/wallet/balance',
    PERSONAL_WALLET_TRADING : REMOTE_URL + '/personal/wallet/trading',
    PERSONAL_WALLET_HIDETRADING : REMOTE_URL + '/personal/wallet/hideTrading',
    PERSONAL_WALLET_HIDETRADINGS : REMOTE_URL + '/personal/wallet/hideTradings',
    PERSONAL_WALLET_TOKENRECHARGE : REMOTE_URL + '/personal/wallet/tokenRecharge',

    PERSONAL_WALLET_ALIPAY_USERINFO : REMOTE_URL + '/alipay/getUserInfoShare',
    PERSONAL_WALLET_ALIPAY_AUTHC : REMOTE_URL + '/alipay/getAccountAuthInfo',
    PERSONAL_WALLET_ALIPAY : REMOTE_URL + '/alipay/getOrderInfo',

    WECHAT_PARAMS : REMOTE_URL + '/wechat/authParams',
    PERSONAL_WALLET_WECHAT_PARAMS : REMOTE_URL + '/wechatpay/authParams',
    PERSONAL_WALLET_WECHAT_AUTHC : REMOTE_URL + '/wechatpay/authRequest',
    PERSONAL_WALLET_WECHAT : REMOTE_URL + '/wechatpay/getOrderInfo',

    PERSONAL_WALLET_APPLE_CHECK : REMOTE_URL + '/apple/pay/check',

    PERSONAL_WALLET_PAYSUCCESS : REMOTE_URL + '/personal/wallet/paySuccess',
    PERSONAL_WALLET_PAYACCOUNTS : REMOTE_URL + '/personal/wallet/payAccounts',
    PERSONAL_WALLET_INSERTACCOUNT : REMOTE_URL + '/personal/wallet/insertPayAccount',
    PERSONAL_WALLET_DELETEACCOUNT : REMOTE_URL + '/personal/wallet/deletePayAccount',
    PERSONAL_WALLET_WITHDRAW : REMOTE_URL + '/personal/wallet/withdraw',
    PERSONAL_SETPIN : REMOTE_URL + '/personal/setPin',
    PERSONAL_CHECKPIN : REMOTE_URL + '/personal/checkPin',
    PERSONAL_HAVEPIN : REMOTE_URL + '/personal/havePin',
    PERSONAL_WALLET_CHECKBEFORETRADING : REMOTE_URL + '/personal/wallet/checkBeforeTrading',

    PERSONAL_FOLLOWLIST : REMOTE_URL + '/personal/followList',
    PERSONAL_FOLLOWERS : REMOTE_URL + '/personal/followers',
    PERSONAL_FOLLOW : REMOTE_URL + '/personal/follow',
    PERSONAL_UNFOLLOW : REMOTE_URL + '/personal/unfollow',
    PERSONAL_FOLLOWINFO : REMOTE_URL + '/personal/followInfo',

    PERSONAL_VIP_LIST : REMOTE_URL + '/personal/vip/list',
    PERSONAL_VIP_CHECK : REMOTE_URL + '/personal/vip/check',

    PERSONAL_SCORE_LIST : REMOTE_URL + '/personal/score/list',
    PERSONAL_SCORE_TOTAL : REMOTE_URL + '/personal/score/total',
    PERSONAL_SCORE_TITLE : REMOTE_URL + '/personal/score/title',

    PERSONAL_TAG_TREE : REMOTE_URL + '/personal/tag/tree',
    PERSONAL_TAG_UNSELECTED_TREE : REMOTE_URL + '/personal/tag/unselectedTree',
    PERSONAL_TAG_LIST : REMOTE_URL + '/personal/tag/list',
    PERSONAL_TAG_LIST_ALL : REMOTE_URL + '/personal/tag/listAll',
    PERSONAL_TAG_SAVE : REMOTE_URL + '/personal/tag/save',
    PERSONAL_TAG_UPDATEURLS : REMOTE_URL + '/personal/tag/updateUrls',
    PERSONAL_TAG_DEL : REMOTE_URL + '/personal/tag/del',

    GIFT_LIST : REMOTE_URL + '/gift/giftList',
    GIFT_LIVE_GIFT : REMOTE_URL + '/gift/liveGift',
    GIFT_LIVE_GIFT_TEST : REMOTE_URL + '/atest/gift/liveGift',
    GIFT_HISTORYPAGE : REMOTE_URL + '/gift/giftHistoryPage',
    GIFT_DOGIFT : REMOTE_URL + '/gift/doGift',
    GIFT_NUMCOUNT : REMOTE_URL + '/gift/numCount',
    GIFT_TOPRICECOUNT : REMOTE_URL + '/gift/toPriceCount',
    GIFT_FROMPRICECOUNT : REMOTE_URL + '/gift/fromPriceCount',
    GIFT_UNREADEDCOUNT : REMOTE_URL + '/gift/unReadedCount',
    GIFT_SETREADED : REMOTE_URL + '/gift/setReaded',
    GIFT_HISTORY : REMOTE_URL + '/gift/history',

    USERMESSAGE_TYPE_USER:'type_talk',
    USERMESSAGE_TYPE_BIDDING:'type_bidding',
    USERMESSAGE_TYPE_SYSTEM:'type_system,type_task',

    USERMESSAGE_MYPAGE : REMOTE_URL + '/userMessage/myPage',
    USERMESSAGE_SETREADED : REMOTE_URL + '/userMessage/setReaded',
    USERMESSAGE_DELETE : REMOTE_URL + '/userMessage/delete',



    TASK_READTASK : REMOTE_URL + '/task/readTask',
    TASK_UNREADCOUNT : REMOTE_URL + '/task/unreadCount',
    TASK_UNREADCOUNTS : REMOTE_URL + '/task/unreadCounts',

    TASK_HIDETASK : REMOTE_URL + '/task/hideTask',

    TASK_BIDDINGCHANNEL_ENABLE : REMOTE_URL + '/task/biddingChannel/enable',

    TASK_BIDDINGCHANNEL_ATTEND : REMOTE_URL + '/task/biddingChannel/attend',
    TASK_BIDDINGCHANNEL_MYACTIVELIST : REMOTE_URL + '/task/biddingChannel/myActiveList',
    TASK_BIDDINGCHANNEL_MYFINISHLIST : REMOTE_URL + '/task/biddingChannel/myFinishedList',

    TASK_BIDDINGCHANNEL_HOTLIST : REMOTE_URL + '/task/biddingChannel/hotList',
    TASK_BIDDINGCHANNEL_PAGE : REMOTE_URL + '/task/biddingChannel/page',
    TASK_BIDDINGCHANNEL_NEW : REMOTE_URL + '/task/biddingChannel/new',
    TASK_BIDDINGCHANNEL_INFO : REMOTE_URL + '/task/biddingChannel/info',
    TASK_BIDDINGCHANNEL_CANCEL : REMOTE_URL + '/task/biddingChannel/cancel',
    TASK_BIDDINGCHANNEL_UPDATE : REMOTE_URL + '/task/biddingChannel/update',
    TASK_BIDDINGCHANNEL_PLACEBIDLIST : REMOTE_URL + '/task/biddingChannel/placeBidList',
    TASK_BIDDINGCHANNEL_PLACEBID : REMOTE_URL + '/task/biddingChannel/placeBid',
    TASK_BIDDINGCHANNEL_CANCELPLACEBID : REMOTE_URL + '/task/biddingChannel/cancelPlaceBid',
    TASK_BIDDINGCHANNEL_CLOSE : REMOTE_URL + '/task/biddingChannel/close',
    TASK_BIDDINGCHANNEL_TOPPLACELIST : REMOTE_URL + '/task/biddingChannel/topPlaceBidList',
    TASK_BIDDINGCHANNEL_MYTOP : REMOTE_URL + '/task/biddingChannel/myTopPlaceBid',
    TASK_BIDDINGCHANNEL_MYPAYLIST : REMOTE_URL + '/task/biddingChannel/myPayList',

    TASK_BIDDINTASK_SUBMIT : REMOTE_URL + '/task/biddingTask/submit',
    TASK_BIDDINTASK_INFO : REMOTE_URL + '/task/biddingTask/info',
    TASK_BIDDINTASK_CHECKTASK : REMOTE_URL + '/task/biddingTask/checkTask',
    TASK_BIDDINTASK_FINISHTASK : REMOTE_URL + '/task/biddingTask/finishTask',
    TASK_BIDDINTASK_CANCELTASK : REMOTE_URL + '/task/biddingTask/cancelTask',

    TASK_BIDDINTASK_CANCELTASKTAKEOFF : REMOTE_URL + '/task/biddingTask/cancelTaskTakeoff',
    TASK_BIDDINTASK_SUPPLYARRIVE : REMOTE_URL + '/task/biddingTask/supplyArrive',
    TASK_BIDDINTASK_SUPPLYFINISH : REMOTE_URL + '/task/biddingTask/supplyFinished',

    TASK_BIDDINTASK_STARTTASK : REMOTE_URL + '/task/biddingTask/startTask',






    TASK_DEMANDTASK_PAGE : REMOTE_URL + '/task/demandTaskV2/page',
    TASK_DEMANDTASK_MYLIST : REMOTE_URL + '/task/demandTaskV2/myList',
    TASK_DEMANDTASK_INFO : REMOTE_URL + '/task/demandTaskV2/info',
    TASK_DEMANDTASK_SUPPLYUSERS : REMOTE_URL + '/task/demandTaskV2/supplyUsers',
    TASK_DEMANDTASK_ATTEND : REMOTE_URL + '/task/demandTaskV2/attend',
    TASK_DEMANDTASK_CANCELATTEND : REMOTE_URL + '/task/demandTaskV2/cancelAttend',
    TASK_DEMANDTASK_ACCEPT : REMOTE_URL + '/task/demandTaskV2/accept',
    TASK_DEMANDTASK_CLOSE : REMOTE_URL + '/task/demandTaskV2/close',
    TASK_DEMANDTASK_FINISHSUPPLY : REMOTE_URL + '/task/demandTask/finishSupply',
    TASK_DEMANDTASK_CANCELSUPPLY : REMOTE_URL + '/task/demandTask/cancelSupply',
    TASK_DEMANDTASK_FINISHTASK : REMOTE_URL + '/task/demandTask/finishTask',
    TASK_DEMANDTASK_CANCELTASK : REMOTE_URL + '/task/demandTaskV2/cancelTask',
    TASK_DEMANDTASK_NEW : REMOTE_URL + '/task/demandTaskV2/new',
    TASK_DEMANDTASK_GETREADY : REMOTE_URL + '/task/demandTaskV2/getReady',
    TASK_DEMANDTASK_SUBTASKS : REMOTE_URL + '/task/demandTaskV2/subTasks',


    TASK_DEMANDTASK_STARTTASK : REMOTE_URL + '/task/supplyTask/startTask',


    TASK_MYTASK : REMOTE_URL + '/task/myTask',

    TASK_SUPPLYSHELF_MYLIST : REMOTE_URL + '/task/supplyShelf/myList',
    TASK_SUPPLYSHELF_NEW : REMOTE_URL + '/task/supplyShelf/new',
    TASK_SUPPLYSHELF_UPDATE : REMOTE_URL + '/task/supplyShelf/update',
    TASK_SUPPLYSHELF_INFO : REMOTE_URL + '/task/supplyShelf/info',
    TASK_SUPPLYSHELF_SCANIMAGEFLAG : REMOTE_URL + '/aliyun/scanImageFlag',
    TASK_SAVEADDRESS_NEW : ORDER_URL + '/customeraddress/save',
    TASK_QUERYADDRESS_URL : ORDER_URL + '/customeraddress/list',
    TASK_QUERYADDRESSDELETE_URL : ORDER_URL + '/customeraddress/del',
    TASK_QUERYADDRESSCITY_URL : ORDER_URL + '/city/list',
    TASK_CITYLISTCHIDREN : ORDER_URL + '/city/childrenAll',




    TASK_SUPPLYSHELF_HOTLIST : REMOTE_URL + '/task/supplyShelf/hotList',
    TASK_SUPPLYSHELF_PUTON : REMOTE_URL + '/task/supplyShelf/putOn',
    TASK_SUPPLYSHELF_PULLOFF : REMOTE_URL + '/task/supplyShelf/pullOff',
    TASK_SUPPLYSHELF_DISABLE : REMOTE_URL + '/task/supplyShelf/disable',
    TASK_SUPPLYSHELF_PAGE : REMOTE_URL + '/task/supplyShelf/page',
    TASK_SUPPLYSHELF_TRAIFF : REMOTE_URL + '/task/supplyShelf/tariffList',
    TASK_SUPPLYSHELF_TIMETABLE : REMOTE_URL + '/task/supplyShelf/timetableList',
    TASK_SUPPLYSHELF_MYTARIFFLIST : REMOTE_URL + '/task/supplyShelf/myTariffList',
    TASK_SUPPLYSHELF_TARIFFPUTON : REMOTE_URL + '/task/supplyShelf/tariffPutOn',
    TASK_SUPPLYSHELF_TARIFFPUTOFF : REMOTE_URL + '/task/supplyShelf/tariffPullOff',
    TASK_SUPPLYSHELF_TARIFFDISABLE : REMOTE_URL + '/task/supplyShelf/tariffDisable',

    TASK_SUPPLYTASK_NEW : REMOTE_URL + '/task/supplyTask/new',
    TASK_SUPPLYTASK_INFO : REMOTE_URL + '/task/supplyTask/info',
    TASK_SUPPLYTASK_CHECK : REMOTE_URL + '/task/supplyTask/checkTask',
    TASK_SUPPLYTASK_FINISH : REMOTE_URL + '/task/supplyTask/finishTask',
    TASK_SUPPLYTASK_CANCEL : REMOTE_URL + '/task/supplyTask/cancelTask',
    TASK_SUPPLYTASK_CANCELTASKCOMPLAIN : REMOTE_URL + '/task/supplyTask/cancelComplain',
    TASK_SUPPLYTASK_CANCELTAKEOFF : REMOTE_URL + '/task/supplyTask/cancelTaskTakeoff',


    TASK_SUPPLYTASK_SUPPLYARRIVE : REMOTE_URL + '/task/supplyTask/supplyArrive',
    TASK_SUPPLYTASK_SUPPLYFINISHED : REMOTE_URL + '/task/supplyTask/supplyFinished',
    TASK_SUPPLYTASK_GETREADY : REMOTE_URL + '/task/supplyTask/getReady',


    TASK_TABLETASK_NEW : REMOTE_URL + '/task/tableTask/new',
    TASK_TABLETASK_GETPRICE : REMOTE_URL + '/task/tableTask/getPrice',
    TASK_TABLETASK_INFO : REMOTE_URL + '/task/tableTask/info',
    TASK_TABLETASK_CHECKLIST : REMOTE_URL + '/task/tableTask/checkList',
    TASK_TABLETASK_NEWPAIR : REMOTE_URL + '/task/tableTask/newPair',
    TASK_TABLETASK_FINISH : REMOTE_URL + '/task/tableTask/finish',
    TASK_TABLETASK_CANCEL : REMOTE_URL + '/task/tableTask/cancel',
    TASK_TABLETASK_CHECKCOUNT : REMOTE_URL + '/task/tableTask/checkCount',
    TASK_TABLETASK_GETPAIR : REMOTE_URL + '/task/tableTask/getPair',

    TASK_TABLETASK_HOMEHOT : REMOTE_URL + '/task/tableTask/tagCount',
    TASK_TABLETASK_HOMEHOTHEAD : REMOTE_URL + '/task/tableTask/headList',
    TASK_TABLETASK_GETREADY : REMOTE_URL + '/task/tableTask/getReady',

    ////merchant begin
    //BIZ_MERCHANT_LIST : REMOTE_URL + '/biz/user/merchant/list',
    //new,简化字段，加入直播字段
    BIZ_MERCHANT_LIST : REMOTE_URL + '/merchant/list',

    BIZ_MERCHANT_INFO : REMOTE_URL + '/biz/user/merchant/info',
    BIZ_MERCHANT_CONFIG_VALUE_GET: REMOTE_URL + '/biz/merchant/config/value/merchantConfig',
    MERCHANT_INFO : REMOTE_URL + '/merchant/info',
    MERCHANT_INFO_AUDIT : REMOTE_URL + '/merchant/info/audit',
    MERCHANT_BY_PAY_CODE : REMOTE_URL + '/merchant/byPayCode',
    MERCHANT_STATUS: REMOTE_URL + '/merchant/status',

    BIZ_MERCHANT_TAG_LIST : REMOTE_URL + '/biz/user/merchant/tag/list',
    BIZ_MERCHANT_NEWS_INFO : REMOTE_URL + '/biz/user/merchant/news/info',
    BIZ_MERCHANT_NEWS_LIST : REMOTE_URL + '/biz/user/merchant/news/list',
    BIZ_MERCHANT_NEWS_COUNT : REMOTE_URL + '/biz/user/merchant/news/count',
    BIZ_MERCHANT_NEWS_PUBLISHED_TYPE_LIST : REMOTE_URL + '/biz/user/merchant/news/published/type/list',
    BIZ_MERCHANT_NEWS_PAGE : REMOTE_URL + '/biz/user/merchant/news/page',
    BIZ_MERCHANT_NEWS_TYPE_LIST : REMOTE_URL + '/biz/user/merchant/news/type/list',
    BIZ_MERCHANT_NEWS_PAGE_CLERK : REMOTE_URL + '/biz/user/merchant/news/page/clerk',

    BIZ_MERCHANT_NEWS_TYPE_DEF_LIST : REMOTE_URL + '/biz/user/merchant/news/type/def/list',
    BIZ_MERCHANT_NEWS_TYPE_DEF_ADD : REMOTE_URL + '/biz/user/merchant/news/type/def/add',
    BIZ_MERCHANT_NEWS_TYPE_DEF_EDIT : REMOTE_URL + '/biz/user/merchant/news/type/def/edit',
    BIZ_MERCHANT_NEWS_TYPE_DEF_DEL : REMOTE_URL + '/biz/user/merchant/news/type/def/del',
    BIZ_MERCHANT_NEWS_TYPE_DEF_SAVE : REMOTE_URL + '/biz/user/merchant/news/type/def/save',

    BIZ_USER_MERCHANT_CHECKOUT_CAPTCHA: REMOTE_URL + '/biz/user/merchant/checkout/captcha',
    BIZ_USER_MERCHANT_CHECKOUT_CAPTCHA_CLIENT: REMOTE_URL + '/biz/user/merchant/checkout/captcha/client',
    BIZ_USER_MERCHANT_CHANNEL_CHECKOUT_CAPTCHA_CLIENT: REMOTE_URL + '/biz/user/merchant/channel/checkout/captcha/client',
    BIZ_USER_MERCHANT_CHECKOUT: REMOTE_URL + '/biz/user/merchant/checkout',
    BIZ_USER_MERCHANT_CHANNEL_CHECKOUT: REMOTE_URL + '/biz/user/merchant/channel/checkout',
    BIZ_USER_MERCHANT_DOCS_LIST: REMOTE_URL + '/biz/user/merchant/docs/list',
    BIZ_USER_MERCHANT_DOCS_STATUS: REMOTE_URL + '/biz/user/merchant/docs/status',

    BIZ_USER_MERCHANT_DOCS_UPDATE: REMOTE_URL + '/biz/user/merchant/docs/update',
    BIZ_USER_MERCHANT_EDIT_ITEM: REMOTE_URL + '/biz/user/merchant/edit/item',
    BIZ_USER_MERCHANT_EDIT_DATA: REMOTE_URL + '/biz/user/merchant/edit/data',


    BIZ_USER_MERCHANT_EDIT_ITEM_ClASS: REMOTE_URL + '/biz/user/merchant/tag/edit',

    BIZ_USER_MERCHANT_HOT: REMOTE_URL + '/biz/user/merchant/hot',
    BIZ_USER_MERCHANT_NEW_ADD: REMOTE_URL + '/biz/user/merchant/news/add',
    BIZ_USER_MERCHANT_NEW_EDIT: REMOTE_URL + '/biz/user/merchant/news/edit',
    BIZ_USER_MERCHANT_NEW_DEL: REMOTE_URL + '/biz/user/merchant/news/del',
    BIZ_USER_MERCHANT_NEW_TOP: REMOTE_URL + '/biz/user/merchant/news/top',
    BIZ_USER_MERCHANT_NEW_TOP_CANCEL: REMOTE_URL + '/biz/user/merchant/news/top/cancel',
    BIZ_USER_MERCHANT_NEW_CLERK: REMOTE_URL + '/biz/user/merchant/news/clerk',
    BIZ_USER_MERCHANT_NEW_CLERK_CANCEL: REMOTE_URL + '/biz/user/merchant/news/clerk/cancel',
    BIZ_USER_MERCHANT_ALBUM_LIST: REMOTE_URL + '/biz/user/merchant/album/list',
    BIZ_USER_MERCHANT_ALBUM_ADD: REMOTE_URL + '/biz/user/merchant/album/add',
    BIZ_USER_MERCHANT_ALBUM_EDIT: REMOTE_URL + '/biz/user/merchant/album/edit',
    BIZ_USER_MERCHANT_ALBUM_DEL: REMOTE_URL + '/biz/user/merchant/album/del',
    BIZ_USER_MERCHANT_ALBUM_DEL_TYPE: REMOTE_URL + '/biz/user/merchant/album/del/type',
    BIZ_USER_MERCHANT_CERT_LIST: REMOTE_URL + '/biz/user/merchant/cert/list',
    BIZ_USER_MERCHANT_CERT_ADD: REMOTE_URL + '/biz/user/merchant/cert/add',
    BIZ_USER_MERCHANT_CERT_EDIT: REMOTE_URL + '/biz/user/merchant/cert/edit',
    BIZ_USER_MERCHANT_CERT_DEL: REMOTE_URL + '/biz/user/merchant/cert/del',
    BIZ_USER_MERCHANT_CERT_DEL_TYPE: REMOTE_URL + '/biz/user/merchant/cert/del/type',
    BIZ_USER_MERCHANT_HOT_RANK: REMOTE_URL + '/biz/user/merchant/hot/rank',
    BIZ_USER_MERCHANT_CHECKIN_LIST: REMOTE_URL + '/biz/user/merchant/checkin/list',
    BIZ_USER_MERCHANT_BILL_LIST: REMOTE_URL + '/biz/user/merchant/bill/list',
    BIZ_USER_MERCHANT_BILL_ADD: REMOTE_URL + '/biz/user/merchant/bill/add',
    BIZ_USER_MERCHANT_BILL_INFO: REMOTE_URL + '/biz/user/merchant/bill/info',
    BIZ_USER_MERCHANT_BILL_DEL: REMOTE_URL + '/biz/user/merchant/bill/del',
    BIZ_USERSHARE_GET: REMOTE_URL + '/biz/usershare/get',
    BIZ_USERSHARE_MINE_ADD: REMOTE_URL + '/biz/usershare/mine/add',
    BIZ_USERSHARE_MINE_EDIT: REMOTE_URL + '/biz/usershare/mine/edit',

    DISCOUNTEVENT_NEW: ORDER_URL+'/discountevent/newEvent',
    REWARDEVENT_NEW: ORDER_URL+'/rewardevent/newEvent',
    DISCOUNTEVENT_INFO: ORDER_URL+'/discountevent/info',
    REWARDEVENT_INFO: ORDER_URL+'/rewardevent/info',
    EVENT_PAGE: ORDER_URL+'/event/page',
    EVENT_FAST_PAGE: ORDER_URL+'/fastevent/homePage',
    EVENT_FAST_SPECIAL_PAGE: ORDER_URL+'/fastevent/fastevent/specialPage',
    EVENT_FAST_STOREPAGE: ORDER_URL+'/fastevent/storePage',
    EVENT_STOREPAGE: ORDER_URL+'/event/storePage',
    EVENT_HOMEPAGE: ORDER_URL+'/event/homePage',
    EVENT_FAST_HOMEPAGE: ORDER_URL+'/fastevent/storeHomePage',
    EVENT_FAST_AGENTPAGE: ORDER_URL + '/fastevent/agentEventPage',

    EVENT_UPDATESTATUS: ORDER_URL+'/event/updateStatus',
    EVENT_UPDATE_TIMEOUT_READED: ORDER_URL+'/event/updateIsTimeoutReaded',
    CUSTOMER_ORDER_INFO:ORDER_URL+ "/customerorder/info",
    CUSTOMER_ORDER_NEW:ORDER_URL+ "/customerorder/new",
    DISCOUNT_ORDER_NEW:ORDER_URL+ "/discountevent/newOrder",
    REWARD_ORDER_NEW:ORDER_URL+ "/rewardevent/newOrder",
    DISCOUNTEVENT_CANCEL:ORDER_URL+ "/discountevent/cancelEvent",
    REWARDEVENT_CANCEL:ORDER_URL+ "/rewardevent/cancelEvent",
    BIZ_MERCHANT_CUSTOMERORDER_UNREAD : ORDER_URL + '/customerorder/unread',
    BIZ_MERCHANT_CUSTOMERORDER_UNREAD_MAP : ORDER_URL + '/customerorder/unreadMap',

    CUSTOMER_ORDER_PAY:ORDER_URL+ "/customerorder/pay",
    CUSTOMER_ORDER_FINISH:ORDER_URL+ "/customerorder/finish",
    CUSTOMER_ORDER_CANCEL:ORDER_URL+ "/customerorder/cancel",
    CUSTOMER_ORDER_SIGNORDER:ORDER_URL+ "/customerorder/signOrder",
    CUSTOMER_ORDER_STORETASK_PAGE:ORDER_URL+ "/customerorder/storeTaskPage",
    CUSTOMER_ORDER_HIDE:ORDER_URL+ "/customerorder/hide",

    COUPON_MYLIST:ORDER_URL+ "/coupon/myList",
    COUPON_MY_COUPON_LIST:ORDER_URL+ "/coupon/myCouponList",


    //RECOMMEND_EVENT_PAGE:ORDER_URL+ "/recommend/event/page",
    RECOMMEND_EVENT_PAGE:ORDER_URL+ "/fastevent/recommendPage",
    FASTEVENT_GUESS:ORDER_URL+ "/fastevent/guess",


    BIZ_RECOMMEND_MERCHANT_LIST_FILTER:REMOTE_URL+ "/biz/recommend/merchant/list/filter",

    BIZ_RECOMMEND_MERCHANT_TAG_GUESS_LIST:REMOTE_URL+ "/biz/recommend/merchant/tag/guess/list",


    BIZ_USER_MERCHANT_STOCK_TIME:REMOTE_URL + "/biz/user/merchant/stock/time",
    BIZ_USER_MERCHANT_STOCK_LIST:REMOTE_URL + "/biz/user/merchant/stock/list",
    BIZ_USER_MERCHANT_STOCK_SAVE:REMOTE_URL + "/biz/user/merchant/stock/save",
    BIZ_USER_MERCHANT_PROMOTER_APPLY:REMOTE_URL + "/biz/user/merchant/promoter/apply",
    BIZ_USER_MERCHANT_PROMOTER_STATUS:REMOTE_URL + "/biz/user/merchant/promoter/status",
    BIZ_USER_MERCHANT_MY_LIST:REMOTE_URL + "/biz/user/merchant/myList",
    BIZ_USER_MERCHANT_MY_COUNT:REMOTE_URL + "/biz/user/merchant/myCount",
    BIZ_USER_MERCHANT_PROMOTER_MINE_CITY:REMOTE_URL + "/biz/user/merchant/promoter/mine/city",

    BIZ_PROMOTER_RELATION_ADD:REMOTE_URL + "/biz/promoter/relation/user",
    BIZ_PROMOTER_RELATION_MINE_PAGE:REMOTE_URL + "/biz/promoter/relation/mine/page",
    BIZ_USER_AGENT_PARTNER_APPLY:REMOTE_URL + "/biz/user/agent/partner/apply",
    BIZ_USER_AGENT_PARTNER_MINE_STATUS:REMOTE_URL + "/biz/user/agent/partner/mine/status",
    COLOUD_KPI_USER_RELATION_INFO: SERVER + PROJECT + "/cloud/kpi/user/relation/tree/info",

    BIZ_PROMOTER_RELATION_PARTNER_INCOME:REMOTE_URL + "/biz/promoter/relation/partner/income",
    BIZ_PROMOTER_RELATION_PARTNER_MERCHANT_COUNT:REMOTE_URL + "/biz/promoter/relation/partner/merchant/count",
    BIZ_PROMOTER_RELATION_USER_PARTNER_LIST:REMOTE_URL + "/biz/promoter/relation/user/partner/list",



    BIZ_PROMOTER_RELATION_PROMOTER_INCOME:REMOTE_URL + "/biz/promoter/relation/promoter/income",
    BIZ_PROMOTER_RELATION_PROMOTER_MERCHANT_COUNT:REMOTE_URL + "/biz/promoter/relation/promoter/merchant/count",
    BIZ_PROMOTER_RELATION_USER_PROMOTER_LIST:REMOTE_URL + "/biz/promoter/relation/user/promoter/list",

    BIZ_PROMOTER_RELATION_TEAM_INCOME:REMOTE_URL + "/biz/promoter/relation/team/income",
    BIZ_PROMOTER_RELATION_TEAM_MERCHANT_COUNT:REMOTE_URL + "/biz/promoter/relation/team/merchant/count",
    BIZ_PROMOTER_RELATION_USER_TEAM_LIST:REMOTE_URL + "/biz/promoter/relation/user/team/list",


    BIZ_USER_MERCHANT_PAY_COUNT_SCOPETIME_MINE:REMOTE_URL + "/biz/user/merchant/query/pay/settle/count/scopeTime/mine",
    BIZ_USER_MERCHANT_PAY_SETTLE_SCOPETIME_MINE:REMOTE_URL + "/biz/user/merchant/query/pay/settle/scopeTime/mine",
    BIZ_USER_MERCHANT_PAY_EXPIRE_MINE:REMOTE_URL + "/biz/user/merchant/query/merchant/expire/mine",
    BIZ_USER_MERCHANT_PAY_EXPIRE_DAYTIME_MINE:REMOTE_URL + "/biz/user/merchant/query/merchant/expireDayTime/mine",
    BIZ_USER_MERCHANT_QUERY_SCOPETIME_MINE:REMOTE_URL + "/biz/user/merchant/query/merchant/scopeTime/mine",


    BIZ_PROMOTER_RELATION_USER_INFO:REMOTE_URL + "/biz/promoter/relation/user/info",
    BIZ_PROMOTER_RELATION_USER_LOWER_INFO:REMOTE_URL + "/biz/promoter/relation/user/lower/info",
    BIZ_PROMOTER_RELATION_USER_TEAM_INFO:REMOTE_URL + "/biz/promoter/relation/user/team/info",
    BIZ_PROMOTER_RELATION_USER_MERCHANT_LIST:REMOTE_URL + "/biz/promoter/relation/user/merchant/list",
    BIZ_PROMOTER_RELATION_USER_MERCHANT_COUNT:REMOTE_URL + "/biz/promoter/relation/user/merchant/count",
    BIZ_PROMOTER_RELATION_USER_CITY_LIST:REMOTE_URL + "/biz/promoter/relation/user/city/list",
    BIZ_PROMOTER_RELATION_USER_TAG_LIST:REMOTE_URL + "/biz/promoter/relation/user/tag/list",
    BIZ_PROMOTER_RELATION_USER_TEAM_COUNT:REMOTE_URL + "/biz/promoter/relation/user/team/count",
    BIZ_PROMOTER_RELATION_USER_LOWER_TEAM_COUNT:REMOTE_URL + "/biz/promoter/relation/user/lower/team/count",

    BIZ_PROMOTER_RELATION_USER_LOWER_TEAM_LIST:REMOTE_URL + "/biz/promoter/relation/user/lower/team/list",


    BIZ_USER_MERCHANT_COUNT_MINE:REMOTE_URL + "/biz/user/merchant/query/merchant/count/mine",
    BIZ_USER_MERCHANT_TASK_BIZ_PAGE_FILTER:REMOTE_URL + "/biz/doc/page/filter",
    BIZ_LRARN_PUBLIC_INDEX:REMOTE_URL + "/biz/learn/public/index",//学习园地首页
    BIZ_LEARN_PUBLIC_FILTER_TAG:REMOTE_URL + '/biz/learn/public/filter/tag',
    BIZ_LRARN_PUBLIC_GET_LIST:REMOTE_URL + "/biz/learn/public/get/list",//系统介绍二级获取数据
    BIZ_LRARN_PUBLIC_GET_DETAILED:REMOTE_URL + "/biz/learn/public/get/detailed",//数据详情
    BIZ_LRARN_PUBLIC_COUNT:REMOTE_URL + "/biz/learn/public/count",//阅读/点播/分享统计

    BIZ_MERCHANT_CLERK_BROW_RECORDS:REMOTE_URL + "/biz/clerkbrowsingrel/getRecordsByClerkId",
    BIZ_MERCHANT_CLERK_UPDATE_HOT:REMOTE_URL + "/biz/usermerchantclerk/updateHotById",
    BIZ_MERCHANT_CLERK_UPDATE_SHARE:REMOTE_URL + "/biz/usermerchantclerk/updateSharesById",
    BIZ_MERCHANT_CLERK_DELETE_TEMPORARY:REMOTE_URL + "/biz/usermerchantclerk/deleteTemporary",

    ALIYUN_SHORT_URL_CAPTCHA_CLIENT:REMOTE_URL + "/aliyun/shortUrl/captcha/client",

    //获取名片直播列表
    MERCHANT_CLERK_LIVE_LIST:REMOTE_URL + "/merchantClerkLive/getLiveMerchantList",
    BIZ_USER_MERCHANT_CLERK_INFO:REMOTE_URL + "/biz/user/merchant/clerk/info",
    BIZ_USER_MERCHANT_CLERK_MINE_INFO:REMOTE_URL + "/biz/user/merchant/clerk/mine/info",
    BIZ_USER_MERCHANT_CLERK_MINE_LIST:REMOTE_URL + "/biz/user/merchant/clerk/mine/list",
    BIZ_USER_MERCHANT_CLERK_LIST:REMOTE_URL + "/biz/user/merchant/clerk/list",
    BIZ_USER_MERCHANT_CLERK_APPLY_LIST:REMOTE_URL + "/biz/user/merchant/clerk/apply/list",
    BIZ_USER_MERCHANT_CLERK_APPLY:REMOTE_URL + "/biz/user/merchant/clerk/apply",
    BIZ_USER_MERCHANT_CLERK_APPLY_HANDLE:REMOTE_URL + "/biz/user/merchant/clerk/apply/handler",
    BIZ_USER_MERCHANT_CLERK_APPLY_CHECK:REMOTE_URL + "/biz/user/merchant/clerk/apply/check",
    BIZ_USER_MERCHANT_CLERK_STATUS:REMOTE_URL + "/biz/user/merchant/clerk/status",
    BIZ_USER_MERCHANT_CLERK_LISTBOLEMALL:REMOTE_URL + "/biz/user/merchant/clerk/listByRoleSmall",


    BIZ_USER_MERCHANT_CLERK_MINE_LIST_BY_FILTER:REMOTE_URL + "/biz/user/merchant/clerk/mine/listByFilter",

    BIZ_USER_MERCHANT_CLERK_FOLLOW:REMOTE_URL + "/biz/clerkusermerchantrel/checkFollow",

    BIZ_USER_MERCHANT_CLERK_DEL:REMOTE_URL + "/biz/user/merchant/clerk/del",
    BIZ_USER_CLERK_TEMPLATE_LIST:REMOTE_URL + "/biz/user/clerk/template/list",
    BIZ_USER_CLERK_TEMPLATE_LIST_MINE:REMOTE_URL + "/biz/user/clerk/template/list/mine",

    BIZ_USER_CLERK_TEMPLATE_GET:REMOTE_URL + "/biz/user/clerk/template/get",
    BIZ_USER_CLERK_TEMPLATE_DEL:REMOTE_URL + "/biz/user/clerk/template/del",
    BIZ_USER_CLERK_TEMPLATE_ADD:REMOTE_URL + "/biz/user/clerk/template/add",
    BIZ_USER_CLERK_TEMPLATE_EDIT:REMOTE_URL + "/biz/user/clerk/template/edit",
    BIZ_USER_MERCHANT_SHARE_MINE_ADD:REMOTE_URL + "/biz/usermerchantshare/mine/add",
    BIZ_USER_MERCHANT_DELETE_SITUATION:REMOTE_URL + "/biz/clerksituation/deleteByGroupIds",
    BIZ_CLERKSITUATION_GETCLERKBYSITUATION:REMOTE_URL+ "/biz/clerksituation/getClerkBySituation",
    BIZ_CLERKUSERMERCHANTREL_PAGELIST:REMOTE_URL+ "/biz/clerkusermerchantrel/pageList",
    BIZ_CLERKUSERMERCHANTREL_GETTAGCODEBYUSERID:REMOTE_URL+ "/biz/clerkusermerchantrel/getTagCodeByUserId",
    BIZ_USER_MERCHANT_SITUATION_EIDT:REMOTE_URL+ "/biz/clerksituation/editById",

    BIZ_USER_CLERK_SITUATION_GET_PAGE_LIST:REMOTE_URL + "/biz/clerkusersituationrel/getPageList",
    BIZ_USER_CLERK_SITUATION_DELETE_BY_KEY:REMOTE_URL + "/biz/clerkusersituationrel/deleteByKey",
    BIZ_USER_CLERK_SITUATION_DELETE_BY_IDS:REMOTE_URL + "/biz/clerkusermerchantrel/deleteByClerkIds",

    BIZ_USER_CLERK_SITUATION_ADD:REMOTE_URL + "/biz/clerkusermerchantrel/add",
    BIZ_USER_CLERK_SITUATION_GET_TAG_CODE:REMOTE_URL + "/biz/clerksituation/getTagCodeBySituation",
    BIZ_USER_CLERK_SITUATION_ADD_FOREACH:REMOTE_URL + "/biz/clerkusermerchantrel/addForeach",


    BIZ_CLERKSITUATION_ADD:REMOTE_URL + "/biz/clerksituation/add",
    BIZ_USERMERCHANTCLERK_ADDTEMPORARY:REMOTE_URL + "/biz/usermerchantclerk/addTemporary",
    BIZ_CLERKUSERSITUATIONREL_GETJOINEDLIST:REMOTE_URL + "/biz/clerkusersituationrel/getJoinedList",
    BIZ_CLERKUSERSITUATIONREL_ADD:REMOTE_URL + "/biz/clerkusersituationrel/add",
    BIZ_CLERK_USER_SITUATIONREL_EXCHANGE_CLERK:REMOTE_URL + "/biz/clerkusermerchantrel/exchangeClerk",
    BIZ_CLERK_USER_SITUATIONREL_SETREAD:REMOTE_URL + "/biz/clerkusermerchantrel/setRead",

    BIZ_CLERK_USER_COUNT:REMOTE_URL + "/biz/user/merchant/clerk/user/count",
    BIZ_CLERK_USER_MINE_COUNT:REMOTE_URL + "/biz/user/merchant/clerk/mine/count",

    BIZ_CLERK_USER_STYLE_GETSTYLEALL:REMOTE_URL + "/biz/clerk/style/getStyleAll",
    BIZ_CLERK_USER_STYLE_GETSTYLEBYID:REMOTE_URL + "/biz/clerk/style/getStyleById",
    BIZ_CLERK_USR_STYLE_BUSINESS: CLOUD_URL + "/lay/getAllByType",

    DISCOUNT_EVENT_ATTEND:ORDER_URL + "/discountevent/attend",
    REWARD_EVENT_ATTEND:ORDER_URL + "/rewardevent/attend",
    CUSTOMER_ADDRESS_DEFAULT:ORDER_URL + "/customeraddress/default",
    EVENT_ATTEND_PAGE:ORDER_URL + "/event/attendPage",
    EVENT_GET_WX_SHARE_PARAMS:ORDER_URL + "/event/getWxmlShareParams",
    EVENT_UPDATE:ORDER_URL + "/event/updateEvent",
    DISCOUNT_EVENT_UPDATE:ORDER_URL + "/discountevent/updateEvent",
    REWARD_EVENT_UPDATE:ORDER_URL + "/rewardevent/updateEvent",

    //CUSTOMER_ORDER_MY_PAGE:ORDER_URL+ "/customerorder/myPage",
    //简化后客户订单列表
    CUSTOMER_ORDER_MY_PAGE:ORDER_URL+ "/fastorder/myPage",
    //简化后商家订单列表
    CUSTOMER_ORDER_STORE_MYPAGE:ORDER_URL+ "/fastorder/storePage",
    CUSTOMER_ORDER_FASTORDER_INFO:ORDER_URL+ "/fastorder/info",
    CUSTOMER_ORDER_TRACKING_NUMBER:ORDER_URL+ "/customerorder/submitTrackingNumber",
    CUSTOMER_ORDER_COMPLAIN:ORDER_URL + "/customerorder/complain",
    CUSTOMER_ORDER_CANCEL_COMPLAIN:ORDER_URL + "/customerorder/cancelComplain",
    CUSTOMER_ORDER_CUSTOMER_READED:ORDER_URL + "/customerorder/customerReaded",
    CUSTOMER_ORDER_STORE_READED:ORDER_URL + "/customerorder/storeReaded",
    CUSTOMER_ORDER_CUSTOMER_SET_READED:ORDER_URL + "/customerorder/setCustomerReaded",
    CUSTOMER_ORDER_STORE_SET_READED:ORDER_URL + "/customerorder/setStoreReaded",
    CUSTOMER_FAST_ORDER_STORETASK_PAGE:ORDER_URL+ "/fastorder/storeTaskPage",

    CUSTOMER_ORDER_SET_READED:ORDER_URL + "/customerorder/setReaded",
    MERCHANT_ADDRESS_SELECT:ORDER_URL + "/merchantAddress/select",
    MERCHANT_ADDRESS_SAVE:ORDER_URL + "/merchantAddress/save",

    TRACKING_SEARCH:ORDER_URL+ "/tracking/search",

    MERCHANT_EDIT_LOCATION:REMOTE_URL+ "/biz/user/merchant/edit/location",

    BIZ_CLERKBROWSINGREL_ADD:REMOTE_URL+ "/biz/clerkbrowsingrel/add",
    BIZ_CLERKBROWSINGREL_DELETEBYCLERKIDS:REMOTE_URL+ "/biz/clerkbrowsingrel/deleteByClerkIds",
    BIZ_CLERKBROWSINGREL_GETCLERKSITUATIONSEARCH:REMOTE_URL+ "/biz/clerkusermerchantrel/getClerkSituationSearch",
    BIZ_CLERKBROWSINGREL_GETLISTBYUSERID:REMOTE_URL+ "/biz/clerkbrowsingrel/getListByUserId",


    CONVERT_IMAGE_INFO:REMOTE_URL+ "/convert/image/info",
    AFTER_SALEREPLY_REPLY:ORDER_URL + "/aftersalereply/reply",

    ////merchant end

    USER_ALBUM_LIST : REMOTE_URL + '/userNews/list',
    USER_ALBUM_NEW : REMOTE_URL + '/userNews/new',
    USER_ALBUM_DEL : REMOTE_URL + '/userNews/del',

    TASK_COMMENT_PAGE : REMOTE_URL + '/task/commentPage',
    TASK_COMMENT_NEW : REMOTE_URL + '/task/newComment',

    TASK_COMPLAIN_PAGE : REMOTE_URL + '/task/complainPage',
    TASK_COMPLAIN_NEW : REMOTE_URL + '/task/newComplain',

    TASK_TAG_CHILDREN_BY_ID : REMOTE_URL + '/task/tag/childrenById',
    TASK_TAG_CHILDREN_BY_CODE : REMOTE_URL + '/task/tag/childrenByCode',
    TASK_TAG_TREE : REMOTE_URL + '/task/tag/tree',

    SEARCH_HOT_HISTORY : REMOTE_URL + '/searchHistory/hotList',

    WECHAT_LOGIN_PARAMS : REMOTE_URL + '/wechat/authParams',
    WECHAT_LOGIN : REMOTE_URL + '/wechat/userLogin',
    WECHAT_INVITEQRCODE : HOST + PROJECT + '/wechat/user/inviteQrcode',
    WECHAT_LOGIN_STEP : REMOTE_URL + '/wechat/userLoginByStep',
    WECHAT_LOGIN_STEP_HANDLER : REMOTE_URL + '/wechat/userLoginByStepHandler',
    WECHAT_WXML_QRCODEMAP : REMOTE_URL + '/wechat/wxmlQrcodeMap',

    SHARE_GET_CODE : REMOTE_URL + '/share/getShareCode',
    SHARE_GET_URL : REMOTE_URL + '/share/getShareUrl',
    DEAL_SHARE_CODE : REMOTE_URL + '/share/dealShareCode',
    WXML_SHARE_CODE : REMOTE_URL + '/share/getWxmlShareParams',
    WXML_SHARE_CODE_V2 : REMOTE_URL + '/share/getWxml2ShareParams',

    SHARE_GET_H5URL : REMOTE_URL + '/share/getH5Url',

    DYLPS_INFO : REMOTE_URL + '/dypls/info',
    REPORT_INFO : REMOTE_URL + '/inform/new',

    RECHARGE_LIST : REMOTE_URL + '/recharge/list',


    PERSONAL_PROFILE_LOGING_BINDING_WECHAT : REMOTE_URL + '/personal/profile/login/binding/wechat',
    PERSONAL_PROFILE_LOGING_UNBINDING_WECHAT : REMOTE_URL + '/personal/profile/login/unbinding/wechat',
    PERSONAL_PROFILE_LOGING_UNBINDING_PHONE_CAPTCHA : REMOTE_URL + '/personal/profile/login/unbinding/phone/captcha',
    PERSONAL_PROFILE_LOGING_UNBINDING_PHONE_CAPTCHA_CLIENT : REMOTE_URL + '/personal/profile/login/unbinding/phone/captcha/client',
    PERSONAL_PROFILE_LOGING_UNBINDING_PHONE : REMOTE_URL + '/personal/profile/login/unbinding/phone',
    PERSONAL_PROFILE_DELETE_APPLY : REMOTE_URL + '/personal/profile/delete/apply',
    PERSONAL_PROFILE_DELETE_APPLY_WECHAT : REMOTE_URL + '/personal/profile/delete/apply/wechat',
    PERSONAL_PROFILE_DELETE_APPLY_PHONE : REMOTE_URL + '/personal/profile/delete/apply/phone',
    PERSONAL_PROFILE_DELETE_APPLY_PHONE_CAPTCHA : REMOTE_URL + '/personal/profile/delete/apply/phone/captcha',
    PERSONAL_PROFILE_DELETE_APPLY_PHONE_CAPTCHA_CLIENT : REMOTE_URL + '/personal/profile/delete/apply/phone/captcha/client',
    PERSONAL_PROFILE_DELETE : REMOTE_URL + '/auth/user/profile',
    PERSONAL_WECHAT : REMOTE_URL + '/personal/wechat',

    PERSONAL_SUBSCRIBER : REMOTE_URL + '/personal/subscriber',
    SEARCH_LIST: REMOTE_URL + '/search/list',
    AGENT_OVERVIEW: REMOTE_URL + '/agent/overview',
    CALL_POLICE: REMOTE_URL + '/call/police',

    //是否开放支付接口
    SETTLEMENT_FRP_CODES:REMOTE_URL + "/settlement/frpCodes",

    //结算
    SETTLEMENT_LIST:REMOTE_URL + "/settlement/list",
    SETTLEMENT_SET_PENDING_READED:REMOTE_URL + "/settlement/setPendingReaded",
    SETTLEMENT_GET_OUTSTANDING_ORDER:REMOTE_URL + "/settlement/getOutstandingOrderList",

    BILLOUT_LIST:REMOTE_URL + "/billout/list",
    BILLOUT_INFO:REMOTE_URL + "/billout/info",
    BILLOUT_USERPAY:REMOTE_URL + "/billout/userPay",
    BILLOUT_MERCHANT_PAY:REMOTE_URL + "/billout/merchantPay",
    BILLOUT_USER_PAY_ALL_SUM:REMOTE_URL + "/billout/userPayAllSum",
    BILLOUT_USER_PAY_ALL:REMOTE_URL + "/billout/userPayAll",
    BILLOUT_USER_PAY_ALL_TEST:REMOTE_URL + "/atest/billout/userPayAll",
    FASTSETTLEMEN_TUSERSTRSETTLEMENTS:REMOTE_URL + "/fastSettlement/userSettlements",
    FASTSETTLEMEN_TUSERSTRSETTLEMENTSUM:REMOTE_URL + "/fastSettlement/userSettlementSum",
    FASTSETTLEMEN_BILLOUTS:REMOTE_URL + "/fastSettlement/billouts",
    FASTSETTLEMEN_USERBILLOUTSUM:REMOTE_URL + "/fastSettlement/userBilloutSum",

    BILLOUT_MERCHANT_PAY_ALL:REMOTE_URL + "/billout/merchantPayAll",
    BILLOUT_MERCHANT_PAY_ALL_TEST:REMOTE_URL + "/atest/billout/merchantPayAll",
    BILLOUT_MERCHANT_PAY_BILLOUT_SERVICE:REMOTE_URL + "/billout/getServiceAmount",

    //new wallet pay
    //客户订单付款
    CUSTOMER_ODER_UNIPAY_THIRD_PAY:ORDER_URL + "/customerorder/unipay_thirdpay",
    //测试服
    CUSTOMER_ODER_UNIPAY_THIRD_PAY_TEST:ORDER_URL + "/atest/customerorder/unipay_thirdpay_test",
    //礼物打赏
    GIFT_TYPE_THIRD_PAY:REMOTE_URL + "/gift/gift_thirdpay",
    //拼桌任务
    TASK_TABLE_NEW_TASK_THIRD_PAY:REMOTE_URL + "/task/tableTask/newTask_thirdpay",
    //约单任务
    TASK_SUPPLY_NEW_TASK_THIRD_PAY:REMOTE_URL + "/task/supplyTask/newTask_thirdpay",
    //商铺入驻缴费
    BIZ_USER_MERCHANT_ADD_UNIPAY:REMOTE_URL + "/biz/user/merchant/add/unipay_thirdpay",
    //测试入驻
    BIZ_USER_MERCHANT_ADD_UNIPAY_TEST:REMOTE_URL + "/atest/biz/user/merchant/add/unipay_thirdpay",
    //商铺续费
    BIZ_USER_MERCHANT_PAY_UNIPAY:REMOTE_URL + "/biz/user/merchant/pay/unipay_thirdpay",
    //测试续费
    BIZ_USER_MERCHANT_PAY_UNIPAY_TEST:REMOTE_URL + "/atest/biz/user/merchant/pay/unipay_thirdpay",
    //增加代理渠道的数量
    AGENT_LEVEL_UNIPAY_THIRDPAY: ORDER_URL + '/agentlevel/unipay_thirdpay',

    //查询结算单
    BIZ_USER_SETTLEMENT_INFO:REMOTE_URL + "/biz/usersettlement/info",

    //新增折扣活动
    DISCOUNT_EVENT_NOT_CHARGE:ORDER_URL + "/discountevent/newEventNotCharge",
    //新增佣金活动
    REWARD_EVENT_NOT_CHARGE:ORDER_URL + "/rewardevent/newEventNotCharge",

    BANKCARD_USER_SAVE: REMOTE_URL + '/bankcard/user/save',
    BANKCARD_USER_DEL: REMOTE_URL + '/bankcard/user/del',
    BANKCARD_USER_LIST: REMOTE_URL + '/bankcard/user/list',
    BANKCARD_USER_DEFAULT: REMOTE_URL + '/bankcard/user/default',
    BANKCARD_USER_SETDEFAULT: REMOTE_URL + '/bankcard/user/setDefault',

    BANKCARD_MERCHANT_SAVE: REMOTE_URL + '/bankcard/merchant/save',
    BANKCARD_MERCHANT_DEL: REMOTE_URL + '/bankcard/merchant/del',
    BANKCARD_MERCHANT_LIST: REMOTE_URL + '/bankcard/merchant/list',
    BANKCARD_MERCHANT_DEFAULT: REMOTE_URL + '/bankcard/merchant/default',
    BANKCARD_MERCHANT_SETDEFAULT: REMOTE_URL + '/bankcard/merchant/setDefault',

    BANKCARD_SAVE: REMOTE_URL + '/bankcard/save',
    BANKCARD_SAVE_COMPANY: REMOTE_URL + '/bankcard/saveCompanyBankCard',
    BANKCARD_DEL: REMOTE_URL + '/bankcard/del',
    BANKCARD_LIST: REMOTE_URL + '/bankcard/list',
    BANKCARD_DEFAULT: REMOTE_URL + '/bankcard/default',
    BANKCARD_SETDEFAULT: REMOTE_URL + '/bankcard/setDefault',

    BANK_PROVINCES: REMOTE_URL + '/bank/provinces',
    BANK_CITYS: REMOTE_URL + '/bank/citys',
    BANK_BANKS: REMOTE_URL + '/bank/banks',
    BANK_SEARCH: REMOTE_URL + '/bank/search',
    SETTLEMENT_SUM: REMOTE_URL + '/settlement/sum',

    SCAN_IDCARD: REMOTE_URL + '/aliyun/scanIdcard',
    SCAN_BANKCARD: REMOTE_URL + '/aliyun/scanBankcard',
    SCAN_CLERK: REMOTE_URL + '/aliyun/businessCard',

    ///招聘管理
    BIZ_MERCHANT_STAFFING_ADD: REMOTE_URL + '/biz/merchant/staffing/add',
    BIZ_MERCHANT_STAFFING_DELETE: REMOTE_URL + '/biz/merchant/staffing/delete',
    BIZ_MERCHANT_STAFFING_EDIT: REMOTE_URL + '/biz/merchant/staffing/edit',
    BIZ_MERCHANT_STAFFING_GET_BY_ID: REMOTE_URL + '/biz/merchant/staffing/getById',
    BIZ_MERCHANT_STAFFING_PAGE_LIST: REMOTE_URL + '/biz/merchant/staffing/page/list',
    BIZ_MERCHANT_STAFFING_GET_BY_MERCHANT_CODE: REMOTE_URL + '/biz/merchant/staffing/getByMerchantCode',
    TEAM_COUNT_GET_INFO: ORDER_URL + '/order/team/count/getInfo',


    //可以代理的数量
    AGENT_LEVEL_INFO: ORDER_URL + '/agentlevel/info',
    ////
    TEAM_COUNT_GET_PAGE_LIST: ORDER_URL + '/order/team/count/getPageList',
    TEAM_COUNT_GET_EVENT_INFO: ORDER_URL + '/order/team/count/getEventInfo',
    TEAM_TEAM_COUNT_GET_ITS_ELITE: ORDER_URL + '/order/team/count/getItsElite',
    TEAM_COUNT_GET_PAGE_LIST_BY_USER_ID: ORDER_URL + '/order/team/count/getPageListByUserId',

    BANK_JOINPAY_AUTH: REMOTE_URL + '/joinpay/auth',

    BIZ_USER_MERCHANT_CLERK_UPDATEROLE:REMOTE_URL + "/biz/user/merchant/clerk/updateClerkRole",

    HUANXIN_IM_USER_AUTH: IM_URL + '/user/auth/',
    HUANXIN_IM_USER_INFO: IM_URL + '/user/info',
    HUANXIN_IM_USER_LIST: IM_URL + '/user/list',
    HUANXIN_IM_USER_STATUS: IM_URL + '/user/status',
    HUANXIN_IM_USER_DISCONNECT: IM_URL + '/user/disconnect',
    HUANXIN_IM_MSG_SEND: IM_URL + '/msg/send',
    HUANXIN_IM_GROUP_CREATE: IM_URL + '/group/create',
    HUANXIN_IM_GROUP_JOINEDGROUPS: IM_URL + '/group/joinedgroups',
    HUANXIN_IM_GROUP_ADDMEMBER: IM_URL + '/group/addmembers',
    HUANXIN_IM_GROUP_ADDMEMBERD: IM_URL + '/group/addmember',

    HUANXIN_IM_GROUP_REMOVEMEMBERS: IM_URL + '/group/removemembers',
    HUANXIN_IM_GROUP_DELETE: IM_URL + '/group/delete',
    HUANXIN_IM_GROUP_INFO: IM_URL + '/group/info',
    HUANXIN_IM_MSG_CHATLIST: IM_URL + '/msg/chatlist',
    HUANXIN_IM_GROUP_MEMBERS: IM_URL + '/group/members',
    HUANXIN_IM_GROUP_MUTEADD: IM_URL + '/group/muteAdd',
    HUANXIN_IM_GROUP_MUTEREMOVE: IM_URL + '/group/muteRemove',
    HUANXIN_IM_GROUP_MUTELIST: IM_URL + '/group/muteList',
    HUANXIN_IM_USER_GETCSID: IM_URL + '/user/getCSID',
    HUANXIN_IM_USER_CLERK_GETCLERKNFO: REMOTE_URL + '/biz/user/merchant/clerk/getClerkInfo',
    HUANXIN_IM_GROUP_UPDATE: IM_URL + '/group/update',
    HUANXIN_IM_GROUP_MemberLIST: IM_URL + '/group/memberList',
    HUANXIN_IM_GROUP_CHANGENICKNAME: IM_URL + '/group/changeNickName',
    HUANXIN_IM_GROUP_APPLYADD: IM_URL + '/group/applyAdd',
    HUANXIN_IM_GROUP_APPLYLIST: IM_URL + '/group/applyList',
    HUANXIN_IM_GROUP_APPLYREMOVE: IM_URL + '/group/applyRemove',
    HUANXIN_IM_GROUP_APPLYREMOVES: IM_URL + '/group/applyRemoves',
    IM_CREATECHATROOM: IM_URL + '/chatroom/createChatroom',
    IM_JOINEDCHATROOMS: IM_URL + '/chatroom/joinedChatrooms',
    IM_DELETECHATROOM: IM_URL + '/chatroom/deleteChatroom',
    IM_CHATROOMINFO: IM_URL + '/chatroom/chatroomInfo',
    IM_GETPUSHURL: IM_URL + '/chatroom/getPushUrl',
    IM_GETPULLURL: IM_URL + '/chatroom/getPullUrl',
    IM_GETCHAROOMSTATUS: IM_URL + '/chatroom/getChatroomStatus',
    IM_UPDATECHATROOMSTATUS: IM_URL + '/chatroom/updateChatroomStatus',
    IM_CHATROOMAFFILIATIONSCOUNT: IM_URL + '/chatroom/chatroomAffiliationsCount',
    IM__CHATROOMMEMBERS: IM_URL + "/chatroom/chatroomMembers",
    // 聊天室管理员相关
    CHATROOMADMINSLIST: IM_URL + "/chatroom/chatroomAdmins",
    ADDCHATROOMMUTEDMINS: IM_URL + "/chatroom/addChatroomAdmin",
    DELETECHATROOMMUTEDMINS: IM_URL + "/chatroom/deleteChatroomAdmin",
    // 聊天室禁言相关
    CHATROOMMUTESLIST: IM_URL + "/chatroom/chatroomMutes",
    ADDCHATROOMMUTE: IM_URL + "/chatroom/addChatroomMute",
    DELETECHATROOMMUTE: IM_URL + "/chatroom/deleteChatroomMute",
    // 设置房间私有（公有）属性
    SETCHATROOMPRIVATE: IM_URL + "/chatroom/setChatroomPrivate",
    CONFIGVARS: REMOTE_URL + "/config/vars",
    // 更新聊天室描述
    UPDATECHATROOMINFO: IM_URL + "/chatroom/updateChatroomInfo",
    // 根据关键字查询IM用户
    IM_SEARCHUSER: IM_URL + "/chatroom/searchUser",
    // 设置APP推流标志
    IM_SETAPPSIGN: IM_URL + "/chatroom/setAppSign",
    //首页直播商家推荐
    IM_MERCHANT_LIVE_LIST: IM_URL + "/chatroom/merchant/list",
    //是否关注店铺
    MERCHANT_STOREFAVORITESCOUNT: ORDER_URL + "/favorites/storeFavoritesCount",
    // 苹果登陆
    USERLOGINBYSTEP: HOST + "/weclubbing/remote/apple/userLoginByStep",
    UNBINDINDINGAPPLE: REMOTE_URL + "/personal/profile/login/unbinding/apple",

    //直播间录制接口
    RECORDINGTEMPLATELIST: IM_URL + "/recording/template/list", //录制模版列表
    RECORDINGTASKSTOP: IM_URL + "/recording/task/stop", //停止录制任务
    RECORDINGTASKSTART: IM_URL + "/recording/task/start", //开启录制任务
    RECORDINGTASKINFO: IM_URL + "/recording/task/info", //录制任务信息
    RECORDINGHISTORYSTOPPLAY: IM_URL + "/recording/history/stopPlay", //停止播放源
    RECORDINGHISTORYSETPLAY: IM_URL + "/recording/history/setPlay", //设置视频为播放源
    RECORDINGHISTORYPAGE: IM_URL + "/recording/history/page", //录制历史（视频列表）
    RECORDINGHISTORYDEL: IM_URL + "/recording/history/del", //删除录制
    RECORDINGHISTORYUPDATEFILE: IM_URL + "/recording/history/updateFile", //修改文件信息
    RECORDINGHISTORYCOUNT: IM_URL + "/recording/history/count", //获取已录制的视频总数

    //直播间预播管理接口
    RECORDINGPRECASTPAGE: IM_URL + "/recording/precast/page", //预播信息分页
    RECORDINGPRECASTINFO: IM_URL + "/recording/precast/info", //预播信息详情
    RECORDINGPRECASTNEXT: IM_URL + "/recording/precast/next", //客户端拿预播时间详情
    RECORDINGPRECASTINSERT: IM_URL + "/recording/precast/insert", //新增预播信息
    RECORDINGPRECASTDEL: IM_URL + "/recording/precast/del", //删除预播信息
    RECORDINGPRECASTUPDATE: IM_URL + "/recording/precast/update", //编辑预播信息
    RECORDINGSERVICECOUNT: IM_URL + "/recording/service/count", //获取增值服务（总共录制数量）

    // 消息管理员
    IM_GROUP_GROUPADMINS: IM_URL + "/group/groupAdmins", //获取群聊管理员列表
    IM_GROUP_ADDGROUPADMIN: IM_URL + "/group/addGroupAdmin", //添加管理员
    IM_GROUP_DELETEGROUPADMIN: IM_URL + "/group/deleteGroupAdmin", //添加管理员

    // 群红包支付
    ATEST_CALLPAY : REMOTE_URL + '/atest/callPay', // 测试服免支付
    IM_GROUP_PAY_CALLPAY: REMOTE_URL + '/group/pay/callPay', // 正式服支付
    IM_GROUP_PAY_CALLINCOME: REMOTE_URL + '/group/pay/callIncome', // 群收款
    IM_GROUP_PAY_INCOME_STATUS: REMOTE_URL + '/group/pay/income/status', // 获取红包状态
    IM_GROUP_PAY_INCOME_PAGE: REMOTE_URL + '/group/pay/income/page', // 红包获取记录分页

    // 新的群接口
    IM_MULTIPLE_GROUP_ADDMEMBERS : IM_URL + '/multiple/groups/addMembers', // 批量添加群成员
    IM_MULTIPLE_GROUP_CLERKPAGE : IM_URL + '/multiple/groups/clerkPage', // 企业名片列表
    IM_MULTIPLE_GROUP_CREATE : IM_URL + '/multiple/groups/create', // 创建群
    IM_MULTIPLE_GROUP_DELMEMBERS : IM_URL + '/multiple/groups/delMembers', // 批量删除群成员
    IM_MULTIPLE_GROUP_DELETE : IM_URL + '/multiple/groups/delete', // 删除群
    IM_MULTIPLE_GROUP_GROUPUSERPAGE : IM_URL + '/multiple/groups/groupUserPage', // 群成员列表
    IM_MULTIPLE_GROUP_MERCHANTGROUPAPPLYADD : IM_URL + '/multiple/groups/merchantGroupApplyAdd', // 企业群申请新增
    IM_MULTIPLE_GROUP_MERCHANTGROUPAPPLYAUDIT : IM_URL + '/multiple/groups/merchantGroupApplyAudit', // 企业群申请(通过、拒绝)
    IM_MULTIPLE_GROUP_MERCHANTGROUPAPPLYDEL : IM_URL + '/multiple/groups/merchantGroupApplyDel', // 企业群申请删除
    IM_MULTIPLE_GROUP_MERCHANTGROUPAPPLYPAGE : IM_URL + '/multiple/groups/merchantGroupApplyPage', // 企业群申请列表
    IM_MULTIPLE_GROUP_MERCHANTGROUPLIST : IM_URL + '/multiple/groups/merchantGroupList', // 某个企业的企业群列表
    IM_MULTIPLE_GROUP_USERINGROUPLIST : IM_URL + '/multiple/groups/userInGroupList', // 用户进入某个企业群列表

    // 快捷信息
    IM_QUICK_MSG_INSERT : IM_URL + '/quick/msg/insert', // 添加快捷消息
    IM_QUICK_MSG_DELETE : IM_URL + '/quick/msg/delete', // 删除快捷消息
    IM_QUICK_MSG_LIST : IM_URL + '/quick/msg/list', // 快捷消息列表
    IM_QUICK_MSG_UPDATE : IM_URL + '/quick/msg/update', // 修改快捷消息

    //直播间名片申请开关
    BIZMERCHANTCONFIGVALUEGET: REMOTE_URL + '/biz/merchant/config/value/get', //获取状态
    BIZMERCHANTCONFIGVALUESET: REMOTE_URL + '/biz/merchant/config/value/set', //开关

    FAVORITES_GETSTOREFAVORITESLIST: ORDER_URL  + '/favorites/getStoreFavoritesList',
    FAVORITES_GETFAVORITESLIST: ORDER_URL  + '/favorites/getFavoritesList',
    FAVORITES_ADDSTOREFAVORITES: ORDER_URL  + '/favorites/addStoreFavorites',
    FAVORITES_ADDSFAVORITES: ORDER_URL  + '/favorites/addFavorites',
    FAVORITES_CANSOLEFAVORITES: ORDER_URL  + '/favorites/cansoleFavorites',
    FAVORITES_CLEARFAVORITES: ORDER_URL  + '/favorites/clearFavorites',
    FAVORITES_EVENT_COUNT: ORDER_URL  + '/favorites/event/count',


    EVENT_PRODUCT_INFO: ORDER_URL  + '/event/info',

    BROWSRECORD_GETBROWSERECORDLISTS: ORDER_URL  + '/browsrecord/getBrowseRecordLists',
    BROWSRECORD_DELBROWSRECORD: ORDER_URL  + '/browsrecord/delBrowRecord',
    BROWSRECORD_CLEARBROWSERECORD: ORDER_URL  + '/browsrecord/clearBrowRecord',
    BROWSRECORD_ADDSTOREBROWRECORD: ORDER_URL  + '/browsrecord/addStoreBrowRecord',
    BROWSRECORD_ADDBROWRECORD: ORDER_URL  + '/browsrecord/addBrowRecord',



    //渠道商续费
    MERCHANT_CHANNEL_CHECKIN_LIST: REMOTE_URL + '/biz/user/merchant/channel/checkin/list',
    MERCHANT_CHANNEL_UPGRADE_UNIPAY_THIRDPAY: REMOTE_URL + '/biz/user/merchant/channel/upgrade/unipay_thirdpay',
    //测试通道
    MERCHANT_CHANNEL_UPGRADE_UNIPAY_THIRDPAY_TEST: REMOTE_URL + '/atest/biz/user/merchant/channel/upgrade/unipay_thirdpay',

    MERCHANT_CHANNEL_PAY_UNIPAY_THIRDPAY: REMOTE_URL + '/biz/user/merchant/channel/pay/unipay_thirdpay',
    //测试续费
    MERCHANT_CHANNEL_PAY_UNIPAY_THIRDPAY_TEST: REMOTE_URL + '/atest/biz/user/merchant/channel/pay/unipay_thirdpay',

    MERCHANT_CHANNEL_ADD_UNIPAY_THIRDPAY: REMOTE_URL + '/biz/user/merchant/channel/add/unipay_thirdpay',
    //测试续费
    MERCHANT_CHANNEL_ADD_UNIPAY_THIRDPAY_TEST: REMOTE_URL + '/atest/biz/user/merchant/channel/add/unipay_thirdpay',

    SPEC_LIST:ORDER_URL+ "/spec/list",
    PRODUCT_INFO:ORDER_URL+ "/product/info",
    PRODUCT_NEWSELF_PRODUCT:ORDER_URL+ "/product/newSelfProduct",
    PRODUCT_NEWAGENT_PRODUCT:ORDER_URL+ "/product/newAgentProduct",
    PRODUCT_PAGE:ORDER_URL+ "/product/page",
    PRODUCT_STORE_PAGE:ORDER_URL+ "/product/storePage",
    PRODUCT_GETPARAMS:ORDER_URL+ "/product/getParams",
    PRODUCT_AGENT_NEW:ORDER_URL+ "/product/agent/new",
    PRODUCT_AGENT_NEW_ALL:ORDER_URL+ "/product/agent/newAll",
    PRODUCT_AGENT_MYPAGE:ORDER_URL+ "/product/agent/myPage",
    PRODUCT_AGENT_MYSTOREPAGE:ORDER_URL+ "/product/agent/myStorePage",
    PRODUCT_AGENT_AGENTSTOREPAGE:ORDER_URL+ "/product/agent/agentStorePage",
    PRODUCT_AGENT_AGENTPAGE:ORDER_URL+ "/product/agent/agentPage",
    PRODUCT_AGENT_REJECTALL:ORDER_URL+ "/product/agent/rejectAll",
    PRODUCT_AGENT_ACCEPTALL:ORDER_URL+ "/product/agent/acceptAll",
    PRODUCT_AGENT_CANCELAGENT:ORDER_URL+ "/product/agent/cancelAgent",
    PRODUCT_AGENT_CANCELALL:ORDER_URL+ "/product/agent/cancelAll",
    PRODUCT_AGENT_REJECT_AGENT:ORDER_URL+ "/product/agent/rejectAgent",
    PRODUCT_SPECLIST:ORDER_URL+ "/product/specList",
    PRODUCT_AGENT_SETSTATUS:ORDER_URL+ "/product/agent/setStatus",
    PRODUCT_AGENT_SET_PRODUCT_READ:ORDER_URL+ "/product/agent/setReadedByProductCode",

    PRODUCT_PRODUCT_MEMO:ORDER_URL+ "/product/productMemo",
    PRODUCT_GUESS:ORDER_URL+ "/product/guess",
    PRODUCT_CANCEL:ORDER_URL+ "/product/cancelProduct",
    PRODUCTS_SELECT_CANCEL:ORDER_URL+ "/product/cancelProducts",
    PRODUCT_UPDATE_SELFTOAGENT:ORDER_URL+ "/product/updateSelfToAgent",
    PRODUCT_UPDATE_AGENTTOSELF:ORDER_URL+ "/product/updateAgentToSelf",
    PRODUCT_UPDATE_INFO:ORDER_URL+ "/product/updateProductInfo",
    PRODUCT_UPDATE_STOCK:ORDER_URL+ "/product/updateStock",
    PRODUCT_UPDATE_PRICE:ORDER_URL+ "/product/updatePrice",
    PRODUCT_SET_OPEN_CLOSE:ORDER_URL+ "/product/setOpenAndClose",
    PRODUCT_SKU_LOG_ONSHELF_LIST:ORDER_URL+ "/product/sku/log/listByOnshelf",
    PRODUCT_ONSHELFSKU_SETPRICECHANGEDREADED:ORDER_URL+ "/product/onshelfsku/setPriceChangedReaded",
    PRODUCT_AGENT_ALL_SAVE:ORDER_URL+ "/product/agentall/save",
    PRODUCT_AGENT_ALL_CANCEL:ORDER_URL+ "/product/agentall/cancel",



    COUPON_MYCOUPONLIST:ORDER_URL+ "/coupon/myCouponList",

    DISCOUNTEVENT_NEWSKU_NOTCHARGE:ORDER_URL+ "/discountevent/newSkuEventNotCharge",
    DISCOUNTEVENT_NEWAGENTSKU_NOTCHARGE:ORDER_URL+ "/discountevent/newAgentSkuEventNotCharge",
    DISCOUNTEVENT_UPDATESKU:ORDER_URL+ "/discountevent/updateSkuEvent",
    DISCOUNTEVENT_UPDATEAGENTSKU:ORDER_URL+ "/discountevent/updateAgentSkuEvent",
    DISCOUNTEVENT_NEWSKUORDER:ORDER_URL+ "/discountevent/newSkuOrder",


    REWARDEVENT_NEWSKU_NOTCHARGE:ORDER_URL+ "/rewardevent/newSkuEventNotCharge",
    REWARDEVENT_NEWAGENTSKU_NOTCHARGE:ORDER_URL+ "/rewardevent/newAgentSkuEventNotCharge",
    REWARDEVENT_UPDATESKU:ORDER_URL+ "/rewardevent/updateSkuEvent",
    REWARDEVENT_UPDATEAGENTSKU:ORDER_URL+ "/rewardevent/updateAgentSkuEvent",
    REWARDEVENT_NEWSKUORDER:ORDER_URL+ "/rewardevent/newSkuOrder",

    INTERNAL_REWARDEVENT_NOT_CHARGE: ORDER_URL + '/internalrewardevent/newEventNotCharge',
    //INTERNAL_REWARDEVENT_PAGE:ORDER_URL + "/internalrewardevent/page",
    //简化参数后的内部活动
    INTERNAL_REWARDEVENT_FAST_PAGE:ORDER_URL + "/fastevent/inrewardPage",
    INTERNAL_REWARDEVENT_UPDATE:ORDER_URL + "/internalrewardevent/updateEvent",
    INTERNAL_REWARDEVENT_NEWORDER:ORDER_URL + "/internalrewardevent/newOrder",
    INTERNAL_REWARDEVENT_INFO:ORDER_URL + "/internalrewardevent/info",
    INTERNAL_REWARDEVENT_CANCEL:ORDER_URL + "/internalrewardevent/cancelEvent",
    INTERNAL_REWARDEVENT_NEWSKU_NOTCHARGE:ORDER_URL+ "/internalrewardevent/newSkuEventNotCharge",
    INTERNAL_REWARDEVENT_NEWAGENTSKU_NOTCHARGE:ORDER_URL+ "/internalrewardevent/newAgentSkuEventNotCharge",
    INTERNAL_REWARDEVENT_UPDATESKU:ORDER_URL+ "/internalrewardevent/updateSkuEvent",
    INTERNAL_REWARDEVENT_UPDATEAGENTSKU:ORDER_URL+ "/internalrewardevent/updateAgentSkuEvent",
    INTERNAL_REWARDEVENT_NEWSKUORDER:ORDER_URL+ "/internalrewardevent/newSkuOrder",
    INTERNAL_REWARDEVENT_ATTENDPAGE:ORDER_URL+ "/internalrewardevent/attendPage",
    INTERNAL_REWARDEVENT_ATTEND:ORDER_URL+ "/internalrewardevent/attend",

    INTERNAL_REWARDEVENT_UPDATE_DAMGE: ORDER_URL + "/originalevent/updatePriceEventProduct",
    INTERNAL_REWARDEVENT_UPDATE_PRICE: ORDER_URL+ "/internalrewardevent/updatePrice",
    INTERNAL_REWARDEVENT_UPDATE_PRICE_SECONDE: ORDER_URL+ "/internalrewardevent/updatePriceEventProduct",
    INTERNAL_REWARDEVENT_UPDATE_INFO:ORDER_URL+ "/internalrewardevent/updateSKUEventInfo",

    ORIGINAL_EVENT_NEWSKU_NOTCHARGE:ORDER_URL+ "/originalevent/newSkuEventNotCharge",
    ORIGINAL_EVENT_NEWAGENTSKU_NOTCHARGE:ORDER_URL+ "/originalevent/newAgentSkuEventNotCharge",
    ORIGINAL_EVENT_INFO:ORDER_URL+ "/originalevent/info",
    ORIGINAL_EVENT_ATTEND:ORDER_URL+ "/originalevent/attend",
    ORIGINAL_EVENT_NEWSKUORDER:ORDER_URL+ "/originalevent/newSkuOrder",
    ORIGINAL_EVENT_CANCEL:ORDER_URL+ "/originalevent/cancelEvent",
    ORIGINAL_EVENT_ATTENDPAGE:ORDER_URL+ "/originalevent/attendPage",
    ORIGINAL_EVENT_UPDATE_PRICE:ORDER_URL+ "/originalevent/updatePrice",
    ORIGINAL_EVENT_UPDATE_INFO:ORDER_URL+ "/originalevent/updateSKUEventInfo",
    ORIGINAL_EVENT_UPDATE_LOGISTICTEMP: ORDER_URL + '/product/updateProductLogistictemp',
    // INTERNAL_REWARDEVENT_UPDATESKU:ORDER_URL+ "/originalevent/updateSkuEvent",
    // INTERNAL_REWARDEVENT_UPDATEAGENTSKU:ORDER_URL+ "/originalevent/updateAgentSkuEvent",

    REBATE_EVENT_NEWSKU_NOTCHARGE:ORDER_URL+ "/rebateevent/newSkuEventNotCharge",
    REBATE_EVENT_NEWAGENTSKU_NOTCHARGE:ORDER_URL+ "/rebateevent/newAgentSkuEventNotCharge",
    REBATE_EVENT_INFO:ORDER_URL+ "/rebateevent/info",
    REBATE_EVENT_ATTEND:ORDER_URL+ "/rebateevent/attend",
    REBATE_EVENT_NEWSKUORDER:ORDER_URL+ "/rebateevent/newSkuOrder",
    REBATE_EVENT_CANCEL:ORDER_URL+ "/rebateevent/cancelEvent",
    REBATE_EVENT_ATTENDPAGE:ORDER_URL+ "/rebateevent/attendPage",
    REBATE_EVENT_UPDATE_PRICE:ORDER_URL+ "/rebateevent/updatePrice",
    REBATE_EVENT_UPDATE_PPRICE_SECOND: ORDER_URL + '/rebateevent/updatePriceEventProduct',
    REBATE_EVENT_UPDATE_INFO:ORDER_URL+ "/rebateevent/updateSKUEventInfo",

    INNERADDREBATE_EVENT_NEWSKU_NOTCHARGE:ORDER_URL+ "/inneraddrebateevent/newSkuEventNotCharge",
    INNERADDREBATE_EVENT_NEWAGENTSKU_NOTCHARGE:ORDER_URL+ "/inneraddrebateevent/newAgentSkuEventNotCharge",

    EVENT_TYPE_COUNT:ORDER_URL+ "/event/typeCount",


    //活动浏览人数
    BROWS_RECORD_SCAN_PERSON_LIST:ORDER_URL+ "/browsrecord/scanPersonList",
    //购物车接口
    CART_COUNT:ORDER_URL+  '/cart/count',
    CART_UPDATE_COUNT:ORDER_URL+  '/cart/updateNum',
    CART_NEW_CART:ORDER_URL+ "/cart/newCart",
    CART_LIST:ORDER_URL+ "/cart/list",
    CART_DEL_CARTS:ORDER_URL+ "/cart/delCarts",
    CART_RELATE_COUPONS:ORDER_URL+ "/cart/relateCoupons",
    CART_SUBMIT_CARTS_PAY:ORDER_URL+ "/cart/submitCartsPay",
    //测试服免费
    CART_SUBMIT_CARTS_PAY_TEST:ORDER_URL+ "/atest/cart/submitCartsPay_test",
    BIZ_USER_PAY_PACKAGE_INFO:REMOTE_URL + "/biz/userpaypackage/info",

    //银行卡支付接口
    JOIN_PAY_UNIPAY_BANK_SMS:REMOTE_URL + "/joinpay/unipayBankSms",
    JOIN_PAY_UNIPAY_BANK_SIGNPAY:REMOTE_URL + "/joinpay/unipayBankSignPay",

    //物流模板
    LOGISTICS_TEMPLE_INFO:ORDER_URL + "/logisticstemple/getProLogisticsInfo",
    LOGISTICS_TEMPLE_INFOS:ORDER_URL + "/logisticstemple/getProLogisticsInfos",
    LOGISTICS_TEMPLE_INFO_DETAIL:ORDER_URL + "/logisticstemple/info",
    ORIGINAL_LOGISTICSTEMPLATE_PAGE:ORDER_URL+ "/logisticstemple/page",
    ORIGINAL_LOGISTICSTEMPLATE_ADD:ORDER_URL+ "/logisticstemple/addTemplate",
    LOGISTICSTEMPLATE_DELETE:ORDER_URL+ "/logisticstemple/delete",
    LOGISTICSTEMPLATE_BEFORE_DELETE:ORDER_URL+ "/logisticstemple/beforeDel",
    LOGISTICSTEMPLATE_BEFORE_UPDATE:ORDER_URL+ "/logisticstemple/update",

    //权限接口
    BIZ_USER_MERCHANT_PERMISSION_HAS:REMOTE_URL + "/biz/user/merchant/permission/has",
    BIZ_USER_MERCHANT_PERMISSION_LIST:REMOTE_URL + "/biz/user/merchant/permission/list",
    BIZ_USER_MERCHANT_PERMISSION_LIST_MERCHANT:REMOTE_URL + "/biz/user/merchant/permission/list/merchant",

    //消息管理
    BIZ_USER_MESSAGE_SETTING_LIST:REMOTE_URL + "/biz/user/msg/setting/list",
    BIZ_USER_MESSAGE_SETTING_SET:REMOTE_URL + "/biz/user/msg/setting/set",
    PERSONAL_MESSAGE_LIST_CONDITION:REMOTE_URL + "/personal/msg/list/condition",
    PERSONAL_MESSAGE_LIST_COLLECT_CONDITION:REMOTE_URL + "/personal/msg/list/collectCondition",
    PERSONAL_MESSAGE_PAGE_FILTER:REMOTE_URL + "/personal/msg/page/filter",
    PERSONAL_MESSAGE_PAGE_COLLECT_FILTER:REMOTE_URL+ "/personal/msg/page/collectFilter",
    PERSONAL_MESSAGE_PAGE_LIST:REMOTE_URL + "/personal/msg/page/list",
    PERSONAL_MESSAGE_DELETE:REMOTE_URL + "/personal/msg",
    PERSONAL_MESSAGE_READ:REMOTE_URL + "/personal/msg/read",
    PERSONAL_MESSAGE_COUNT_UNREAD:REMOTE_URL + '/personal/msg/count/unread',
    PERSONAL_MESSAGE_COUNT_UNREAD_MAP:REMOTE_URL + '/personal/msg/count/unread/map',
    PERSONAL_MESSAGE_TIPS:REMOTE_URL+ "/personal/msg/tips",
    PERSONAL_MESSAGE_UPDATESETTLEMENTREAD:REMOTE_URL+ "/personal/msg/updateSettlementRead",

    TODO_COUNT: ORDER_URL + "/batchOrder/todoCount",

    //分享拉人
    //用户最近购买
    REBATE_LIST_CUSTOMER_BUB_STORE:ORDER_URL+ "/rebate/listCustomerBuyByStore",
    //用户最近购买
    REBATE_LIST_CUSTOMER_BUB_USER:ORDER_URL+ "/rebate/listCustomerBuyByUser",
    //获取共享合伙人的客户排行榜
    REBATE_LIST_CUSTOMER_RANK_SHARE_USER:ORDER_URL+ "/rebate/listCustomerRankByShareUser",
    //获取商铺的客户排行榜
    REBATE_LIST_CUSTOMER_RANK_BY_STORE:ORDER_URL+ "/rebate/listCustomerRankByStore",
    //用户关联记录
    REBATE_LIST_RELEVANCE_BY_STORE:ORDER_URL+ "/rebate/listRelevanceByStore",
    //用户关联记录
    REBATE_LIST_RELEVANCE_BY_USER:ORDER_URL+ "/rebate/listRelevanceByUser",
    //获取商铺的销售排行榜
    REBATE_LIST_SALES_RANK_BY_STORE:ORDER_URL+ "/rebate/listSalesRankByStore",
    //获取共享合伙人的商家排行榜
    REBATE_LIST_STORE_RANK_BY_SHARE_USER:ORDER_URL+ "/rebate/listStoreRankByShareUser",
    //商户搜索客户
    REBATE_SEARCH_CUSTOMER:ORDER_URL+ "/rebate/searchCustomer",

    //修改关联记录
    USERSHARE_UPDATE_SHARE_USER:ORDER_URL+ "/userShare/updateShareUser",
    //共享合伙人查看分享记录
    USERSHARE_LIST_BY_SHARE_USER:ORDER_URL+ "/userShare/listByShareUser",
    //企业查看分享记录
    USERSHARE_LIST_BY_SHARE_STORE:ORDER_URL+ "/userShare/listByStoreCode",

    //添加商铺活动/商品分类
    EVENTTYPE_ADD_TYPE:ORDER_URL+ "/eventType/addType",
    //获取商铺活动/商品分类(不使用)
    EVENTTYPE_GET_TYPE:ORDER_URL+ "/eventType/getType",
    //删除商铺活动/商品分类
    EVENTTYPE_DEL_TYPE:ORDER_URL+ "/eventType/delType",
    //获取商铺活动分类列表 - 就是商品列表
    EVENTTYPE_GET_EVENT_TYPE: ORDER_URL+ "/eventType/getEventTypes",
    // agent/tagList
    EVENTTYPE_GET_Agen_TYPE: ORDER_URL + "/product/agent/tagList",
    //获取商铺货源分类列表
    EVENTTYPE_GET_PRODUCT_TYPE:ORDER_URL+ "/eventType/getProductTypes",

    //客服中心-获取公告
    BIZ_SERVICE_ANNOUNCEMENT_GET_BYDATE:REMOTE_URL+ "/biz/service/announcement/get/bydate",
    //客服中心-获取反馈问题类型
    BIZ_SERVICE_FEED_BACK_TYPE:REMOTE_URL+ "/biz/service/user/feed/back/type/list",
    //客服中心-提交反馈问题
    BIZ_SERVICE_FEED_BACK_ADD:REMOTE_URL+ "/biz/service/user/feed/back/add",
    //客服中心-获取反馈问题列表
    BIZ_SERVICE_FEED_BACK_LIST:REMOTE_URL+ "/biz/service/user/feed/back/page/list",
    //客服中心-获取反馈问题详情
    BIZ_SERVICE_FEED_BACK_GET_BYID:REMOTE_URL+ "/biz/service/user/feed/back/get/byid",
    //客服中心-获取反馈问题解决状态
    BIZ_SERVICE_FEED_BACK_UPDATE_RESULT:REMOTE_URL+ "/biz/service/question/save/operation",
    //客服中心-获取帮助问题类型
    BIZ_SERVICE_QUESTION_LIST:REMOTE_URL+ "/biz/service/question/first/type/page/list",
    //客服中心-获取帮助问题类型 搜索
    BIZ_SERVICE_QUESTION_BYTITLE:REMOTE_URL+ "/biz/service/question/like/title",
    //客服中心-获取帮助问题 根据类型查询数据
    BIZ_SERVICE_QUESTION_BYTYPE:REMOTE_URL+ "/biz/service/question/second/type/page/list",
    //客服中心-获取帮助问题 根据类型id查询详情
    BIZ_SERVICE_QUESTION_BYID:REMOTE_URL+ "/biz/service/question/by/id",
    //客服中心-获取帮助问题 根据类型id查询详情
    BIZ_SERVICE_QUESTION_CECONDTYPE:REMOTE_URL+ "/biz/service/question/second/type",

    BIZ_VARIABLECONFIG_GET:REMOTE_URL+ "/biz/variableconfig/get",
    //资料库-获取全部
    FOLDER_APP_DIR_FILE:REMOTE_URL+"/biz/user/folder/app/dir/file",
    //资料库-获取全部
    FOLDER_FILE_BY_ALL:REMOTE_URL+"/biz/user/folder/all",
    //资料库-获取全部
    FOLDER_FILE_BY_LIST:REMOTE_URL+"/biz/user/folder/all/file/list",
    //资料库-根据类型获取
    FOLDER_FILE_BY_TYPE:REMOTE_URL+"/biz/user/folder/get/files/by/type",
    //资料库-搜索
    FOLDER_FILE_SEARCH:REMOTE_URL+"/biz/user/folder/search/file",
    //资料库-面向用户获取可见资料库
    FOLDER_FILE_FIFLESTATUS:REMOTE_URL+"/biz/user/folder/get/files/by/fileStatus",
    NOTICE_ALL_CHECK:REMOTE_URL+"/notice/all/check",
    //名片查看次数数据采集
    COLLECT_CLERK_VIEW:REMOTE_URL+"/collect/clerk/view",
    //动态分享次数采集
    COLLECT_SHARE_OPERATION:REMOTE_URL+"/collect/collectShareOperation",
    //名片浏览/停留时长
    COLLECT_PINGCLERKVIEW:REMOTE_URL+"/collect/pingClerkView",
    //商品浏览/停留时长
    COLLECT_PINGGOODVIEW:REMOTE_URL+"/collect/pingGoodView",
    //直播浏览/停留时长
    COLLECT_PINGLIVEVIEW:REMOTE_URL+"/collect/pingLiveView",
    //商家浏览/停留时长
    COLLECT_PINGMERCHANTVIEW:REMOTE_URL+"/collect/pingMerchantView",
    //动态浏览/停留时长
    COLLECT_PINGNEWSVIEW:REMOTE_URL+"/collect/pingNewsView",
    //学习园地点击分享按钮时雷达埋点
    COLLECT_LEARNING_COLLECTOPERATION:REMOTE_URL+"/collect/learning/collectOperation",
    //直播间互动采集
    COLLECT_COLLECTLIVESPEAK:REMOTE_URL+"/collect/collectLiveSpeak",
    //订单场景采集
    COLLECT_COLLECTSCENETYPE:REMOTE_URL+"/collect/collectSceneType",

    //商品代理关联企业列表
    PRODUCT_AGENT_RELATION_MERCHANT_CLERKLIST:ORDER_URL+"/product/agent/relationMerchantClerkList",

    //猜你喜欢-直播间
    GUESS_CHATROOMS:REMOTE_URL+"/guess/chatrooms",
    //猜你喜欢-企业
    GUESS_MERCHANTS:REMOTE_URL+"/guess/merchants",

    // 待发布已读
    READED_DREAFT: ORDER_URL + '/event/updateIsDraftReaded',

    //  新增投诉
    COMPLAINT_ADD:REMOTE_URL+"/biz/service/complaint/handling/add",


    //海报列表
    POSTER_TEMPLATE_LIST:REMOTE_URL+"/poster/template/list/group",

    //海报数据
    POSTER_TEMPLATE_DATA:REMOTE_URL+"/poster/template/data",

    //企业入驻资费列表
    BIZ_USER_MERCHANT_PAY_CHECKIN_LIST:REMOTE_URL+"/biz/user/merchant/pay/checkin/fee/list",
    //企业入驻资费信息
    BIZ_USER_MERCHANT_PAY_CHECKIN_INFO:REMOTE_URL+"/biz/user/merchant/pay/checkin/fee/info",
    //企业入驻申请(第三方)
    BIZ_USER_MERCHANT_PAY_CHECKIN_UNIPAY:REMOTE_URL + "/biz/user/merchant/pay/checkin/unipay_thirdpay",
    //测试入驻
    BIZ_USER_MERCHANT_PAY_CHECKIN_UNIPAY_TEST:REMOTE_URL + "/atest/biz/user/merchant/pay/checkin/unipay_thirdpay",

    //企业续费支付
    BIZ_USER_MERCHANT_PAY_RENEW_UNIPAY:REMOTE_URL + "/biz/user/merchant/pay/renew/unipay_thirdpay",
    //测试企业续费支付
    BIZ_USER_MERCHANT_PAY_RENEW_UNIPAY_TEST:REMOTE_URL + "/atest/biz/user/merchant/pay/renew/unipay_thirdpay",

    //企业升级支付
    BIZ_USER_MERCHANT_PAY_UPGRADE_UNIPAY:REMOTE_URL + "/biz/user/merchant/pay/upgrade/unipay_thirdpay",
    //测试企业升级支付
    BIZ_USER_MERCHANT_PAY_UPGRADE_UNIPAY_TEST:REMOTE_URL + "/atest/biz/user/merchant/pay/upgrade/unipay_thirdpay",

    //升级资费列表
    BIZ_USER_MERCHANT_PAY_UPGRADE_FEE_LIST:REMOTE_URL + "/biz/user/merchant/pay/upgrade/fee/list",

    //升级资费列表
    BIZ_USER_MERCHANT_PAY_UPGRADE_FEE_INFO:REMOTE_URL + "/biz/user/merchant/pay/upgrade/fee/info",

    //续费资费列表
    BIZ_USER_MERCHANT_PAY_RENEW_FEE_LIST:REMOTE_URL + "/biz/user/merchant/pay/renew/fee/list",

    //续费资费信息
    BIZ_USER_MERCHANT_PAY_RENEW_FEE_INFO:REMOTE_URL + "/biz/user/merchant/pay/renew/fee/info",

    //取消线下支付
    BIZ_USER_MERCHANT_PAY_OFFLINE_CANCEL:REMOTE_URL + "/biz/user/merchant/pay/offline/cancel",

    //入驻取消支付
    BIZ_USER_MERCHANT_PAY_CANCEL:REMOTE_URL + "/biz/user/merchant/pay/batch/cancel",

    //获取线下支付信息
    BIZ_USER_MERCHANT_PAY_OFFLINE_INFO:REMOTE_URL + "/biz/user/merchant/pay/offline/info",

    //功能划分分页
    BIZ_RESIDENT_FUNCTION_PAGE_FILTER:REMOTE_URL + "/biz/resident/function/page/filter",

    //企业关注人数
    BIZ_USERMERCHANTREL_COUNTBYMERCHANTCODE:REMOTE_URL + "/biz/usermerchantrel/countByMerchantCode",

    //缓存接口
    REDISVERSION:REMOTE_URL + "/redis/version",


    //微信独立检查
    INDEPENDENTWECHANT:REMOTE_URL + "/biz/merchant/wechat/get/wechat/goto/params",
};

export default constant;
