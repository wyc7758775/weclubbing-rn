
//掌创人生配置
import MerchantCommitmentLetterView from "../merchantCheckin/moduleView/MerchantCommitmentLetterView"
import LicenseTemplate from "../Identity/LicenseTemplate"

import constant from "../core/constant"

const OPERATINGPOINT_H5_PARAMS = {
    'test': `http://h5.vicpalm.com/testprojectonline/operatingPoint`,
    'main': 'http://h5.vicpalm.com/weclubbing/operatingPoint'
}
const  MAINSTORE_H5_PARAMS = {
    'test': `http://h5.vicpalm.com/testprojectonline/chartMap`,
    'main': 'http://h5.vicpalm.com/weclubbing/chartMap'
}

const IndustryConstant = {
    ROOT_HOME_TAG:"merchantHome",
    ROOT_TAG:"merchant",
    APP_NAME:"weclubbing",
    APP_NAME_STRING:"掌创人生",
    Customer_NAME:"掌创客服",
    APP_SHORT_NAME:"掌创",
    wxAppId:"wxb76f085893553aa2", // 2021/9/16版本  wx6d7d3c07c837534e
    wxMerchantAppId: 'wx8e99b6918eb537ea', // 掌创人生企业版
    wxMinAppIdMerchant:'gh_85df5481ce79',//
    //小程序 原始id
    wxMinId:'gh_71345c071922', // 现在用的 gh_71345c071922 企业版 gh_85df5481ce79  测试别的小程序gh_40465a8f5d64
    wxMinIdPerson:'gh_a8708ad9868a', // 个人版？
    wxMinIdZCRS:"gh_71345c071922", // 没有企业版本
    //wxMinIdZCRS:"gh_40465a8f5d64", // 没有企业版本
    //wxMinAppIdZCRS:'wx6d7d3c07c837534e',//
    wxMinAppIdZCRS:'wx827e01ca3d4ec7d5',//

    //协议
    //关于我们
    link_aboutUs:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/about_us.html",
    //使用协议
    link_useAgree:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/user_agreement.html?id=allShow",

    privacy_policy:'https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/privacyPolicy.html',
    //充值协议(个人版废弃)
    link_charge:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/user_agreement.html?id=zsy_charge",
    //企业入驻协议
    link_merchantEnter:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/sj_agreement.html",
    //掌创人生工具包服务协议
    link_services:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/services_agreement.html",
    //线上分次缴纳详细说明
    checkin_payment_explain:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/payment_explain.html",
    //品牌厂家入驻协议
    link_channelEnter:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/cj_agreement.html",
    //玩法说明详情
    link_playIntroduce:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/how_to_play.html",
    //商品发布规范
    link_publicIntroduce:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/explain.html",

    //推广协议
    link_promoterAgreement:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/promoter_agreement.html",

    //推广说明
    link_promoterIntroduce:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/promoter_note.html",
    //推广引导介绍页
    //link_promoterGuide:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/about_promotion.html",

    link_promoterGuide:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/personal_agency_agreement.html",
    //推广协议
    link_agentAgreement:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/personal_agency_agreement.html",
    //企业入驻掌尚约小程序卡片图
    link_merchantInvite:"https://oss.vicpalm.com/static/miniProgramBusiness-zcrs/assets/invitedInBule.png",
    //品牌入驻掌尚约小程序卡片图
    link_channelInvite:"https://oss.vicpalm.com/static/miniProgramBusiness-zcrs/assets/invitedInYellow.png",
    //品牌旗舰掌尚约小程序卡片图
    link_ultimateInvite:"https://oss.vicpalm.com/static/miniProgramBusiness-zcrs/assets/invitedInbalack.png",

    link_365Invite:"https://oss.vicpalm.com/static/miniProgramBusiness-zcrs/assets/365.png",
    link_personalInvite:"https://oss.vicpalm.com/static/miniProgramBusiness-zcrs/assets/personalCard.jpg",
    //团队说明
    link_groupIntroduce:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/team.html",
    //原价商品示例
    link_originSample:"https://oss.vicpalm.com/upload/biz/doc/video-zcrs/2019/10/29/10/16/27/493079.mp4",
    //全民赚佣示例
    link_universalRebateSample:"https://oss.vicpalm.com/upload/biz/doc/video-zcrs/2019/10/29/10/10/08/576696.mp4",
    //名片商城示例
    link_inrewardSample:"https://oss.vicpalm.com/upload/biz/doc/video-zcrs/2019/10/29/10/00/42/567058.mp4",
    // ⬇️
    link_originUrl: {
        'entityGood': 'https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/originalDescription.html',
        'virtualGood': 'https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/originalDescriptionVirtual.html'
    },
    link_universalRebateUrl: {
        'entityGood': 'https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/universalRebateDescription.html',
        'virtualGood': 'https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/universalRebateDescriptionVirtual.html'
    },
    link_inrewardUrl: {
        'entityGood': 'https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/inrewardDescription.html',
        'virtualGood': 'https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/inrewardDescriptionVirtual.html'
    },
    // ⬆️
    //全民赚佣和名片商城示例
    link_inneraddrebateSample:"https://oss.vicpalm.com/upload/biz/doc/video-zcrs/2019/10/29/10/03/56/725991.mp4",

    //发布货源说明
    link_sourceIntroduce:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/post_source_description.html",
    //我的收益金额问题
    wallet_money:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/about_wallets.html",
    //推广员金额问题
    promoter_wallet_money:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/promoter_about_wallets.html",

    //推流说明
    pushIntroduce:"http://oss.vicpalm.com/static/weclubbing/protocol-zcrs/push_help.html",

    //三码合一
    minCode_sceneJoin:"https://www.vicpalm.com/codeRules/join_scene_life/c",
    minCode_home:"https://www.vicpalm.com/codeRules/home_life/c",
    minCode_clerkShop:"https://www.vicpalm.com/codeRules/clerk_shop_life/c",
    minCode_promoter:"https://www.vicpalm.com/codeRules/promoters_life/d",
    minCode_clerkApply:"https://www.vicpalm.com/codeRules/clerk_apply_life/d",
    minCode_cardShow:"https://www.vicpalm.com/codeRules/card_show_life/",

    //H5分享链接配置
    logo:require("../img/start_icon.png"),
    logoLisence:require("../img/start_icon1.png"),
    logoTitle:require("../img/start_tittle.png"),

    //商品海报
    productPoster1:require("../img/merchant/posterBg1.png"),

    //分享海报
    downAppBg:require("../img/merchant/shareDownApp.jpg"),
    //消息通知
    agentApplyPass:require("../img/noticemessege/agentApplyPass.png"),
    channelInPass:require("../img/noticemessege/channelInPass.png"),
    clerkPass:require("../img/noticemessege/clerkPass.png"),
    merchantInPass:require("../img/noticemessege/merchantInPass.png"),

    //入驻海报
    invitationMerchant:require("../img/merchant/invitationMerchantJoin.jpg"),
    invitationChannel:require("../img/merchant/invitationChannelJoin.jpg"),
    invitationUltimate:require("../img/merchant/invitationUltimateJoin.jpg"),

    //入驻入口
    merchantJoinFont:require("../img/workbench/join_font.png"),

    //商家后台管理页引流背景框
    customerGuideBG:require("../img/merchant/CustomerGuideBG.png"),

    //企业审核标准
    link_auditStandard:"http://www.izsyue.com/platform_audit.html",

    //合法经营承诺书
    link_commitmentLetter:"https://oss.vicpalm.com/upload/data/html/hejycns.html",

    //入驻服务功能 列表页
    checkinServices:"http://h5.vicpalm.com/weclubbing/businessInchoosing",
    checkinServicesTest:"http://h5.vicpalm.com/testprojectonline/businessInchoosing",

    //入驻服务功能 详情页
    checkinServicesDetail:"http://h5.vicpalm.com/weclubbing/functionService",
    checkinServicesDetailTest:"http://h5.vicpalm.com/testprojectonline/functionService",

    //升级费用时长计算规则
    upgradeCosttime:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/upgradeCosttime.html",

    //入驻资费协议
    checkinProtocol:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/flagshipAgreement.html",

    //公共事务入驻邀请函模板
    checkinOfficeDocHtml:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/checkin_office_doc.html",
    //公共事务入驻邀请函模板
    checkinOfficeDocWord:"https://weclubbing.oss-cn-shenzhen.aliyuncs.com/static/%E5%85%AC%E5%85%B1%E4%BA%8B%E5%8A%A1%E5%85%A5%E9%A9%BB%E9%82%80%E8%AF%B7%E5%87%BD.docx",

    //入驻购买合同文档地址
    checkinProtocolFile:"http://www.izsyue.com/fileOnload/%E6%8E%8C%E5%88%9B%E4%BA%BA%E7%94%9F%E5%93%81%E7%89%8C%E6%97%97%E8%88%B0%E5%BA%97%E5%85%A5%E9%A9%BB%E5%8D%8F%E8%AE%AE.pdf",

    //委托收款授权书 （企业法人/个体户）
    licenseTemplate_p:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/LicenseTemplate_p.html",
    //委托收款授权书 （自然人）
    licenseTemplate_n:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/LicenseTemplate_n.html",

    //委托收款授权书 （企业法人/个体户）
    licenseSharePdf_p:"http://www.izsyue.com/fileOnload/personalAuthorization.pdf",
    //委托收款授权书 （自然人）
    licenseSharePdf_n:"http://www.izsyue.com/fileOnload/naturalPersonAuthorization.pdf",

    //预充值规则说明
    RechargeRule:"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/RechargeRule.html",

    // 智控旗舰店地图H5
    mainStoreMapUrl: MAINSTORE_H5_PARAMS[constant.SERVER_NAME_H5],
    operatingPointUrl: OPERATINGPOINT_H5_PARAMS[constant.SERVER_NAME_H5],

    experience:0,
    httpType:'weclubbing',
}

export default IndustryConstant;
