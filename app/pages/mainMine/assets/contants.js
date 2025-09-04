import IndustryConstant from '../../../industry/IndustryConstant'
import api from '../../../core/api'

export const MINE_STORN = [
    {
        name: '视频直播',
        icon: require('../images/icon_video.png'),
        key: 'StartLive'
    },
    {
        name: '商品管理',
        icon: require('../images/icon_business.png'),
        key: 'ProductManage',
        // redType: 'number'
    },
    {
        name: '订单管理',
        icon: require('../images/icon_bankcard.png'),
        key: 'MerchantOrderManager',
        // redType: 'number'
    },
    {
        name: '货源管理',
        icon: require('../images/icon_fabu.png'),
        key: 'GoodsManage',
        // redType: 'number'
    }
]

export const MINE_STORN2 = [
    {
        name: '代理管理',
        icon: require('../images/icon_agent_management.png'),
        key: 'MerchantsChannelCooperator'
    },
    {
        name: '业务团队',
        icon: require('../images/icon_business_team.png'),
        key: 'TeamManageIndex',
        redType: 'circle'
    },
    {
        name: '资料库',
        icon: require('../images/icon_files.png'),
        key: 'Folder'
    },
    {
        name: '企业展示',
        icon: require('../images/icon_enterprise_exhibition.png'),
        key: 'MerchantNewsManager'
    },
]
export const MINE_STORN3 = [
    {
        name: '发布动态',
        icon: require('../images/icon_bankcard.png'),
        key: 'MerchantNewsAdd'
    },
    {
        name: '企业信息',
        icon: require('../images/icon_enterprise_information.png'),
        key: 'MerchantInfoAuditEdit',
        redType: 'circle'
    },
    {
        name: '运费模版',
        icon: require('../images/icon_freight_template.png'),
        key: 'FreightList'
    },
    {
        name: '订单核销码',
        icon: require('../images/icon-QR.png'),
        key: 'EnterpriseQrCode',
    },
]

export const OFFICIAL_STORN = [
    {
        name: '视频直播',
        icon: require('../images/icon_video.png'),
        key: 'StartLive'
    }, {
        name: '企业信息',
        icon: require('../images/icon_enterprise_information.png'),
        key: 'MerchantInfoAuditEdit',
        redType: 'circle'
    }, {
        name: '企业展示',
        icon: require('../images/icon_enterprise_exhibition.png'),
        key: 'MerchantNewsManager'
    }
]

export const MERCHANT_365_STORN = [
    {
        name: '企业展示',
        icon: require('../images/icon_enterprise_exhibition.png'),
        key: 'MerchantNewsManager'
    },
    {
        name: '发布动态',
        icon: require('../images/icon_bankcard.png'),
        key: 'MerchantNewsAdd'
    }, {
        name: '运费模版',
        icon: require('../images/icon_freight_template.png'),
        key: 'FreightList'
    },  {
        name: '订单核销码',
        icon: require('../images/icon-QR.png'),
        key: 'EnterpriseQrCode',
    },
]

export const MINE_SPREAD = [
    {
        name: '推广收益',
        icon: require('../images/icon_video_tuiguangshouyi.png'),
        key: 'MinePromoter',
        option: {
            jumpTabName: 'PromoterEarnings'
        },
        redType: 'circle'
    },
    {
        name: '推广管理',
        icon: require('../images/icon_tuiguangguanli.png'),
        key: 'MinePromoter',
        option: {
            jumpTabName: 'PromoterManager'
        },
        redType: 'circle'
    },
    {
        name: '邀请名片',
        icon: require('../images/icon_tuiguangguanli.png'),
        key: 'PromoterInvite365',
        option: {
            jumpTabName: 'PromoterInvite365'
        },
        redType: 'circle'
    },

    {
        name: '专属小程序',
        icon: require('../images/icon_tuiguangguanli.png'),
        key: 'PromoterInviteExclusive',
        option: {
            jumpTabName: 'PromoterInviteExclusive'
        },
        redType: 'circle'
    },
]

export const MINW_SPREAD_NO = [
    {
        name: '推广收益',
        icon: require('../images/icon_video_tuiguangshouyi.png'),
        key: 'PromoterEarnings',
        redType: 'circle'
    },
]

export const HELP_CENTER = [
    {
        name: '企业续费',
        icon: require('../images/icon_xufei.png'),
        key: 'MerchantRenew',
        redType: 'custom'
    },
    {
        name: '增值服务',
        icon: require('../images/icon_zhengzhi.png'),
        key: 'MerchantAddServices'
    },
    {
        name: '企业搜索',
        icon: require('../images/icon_search.png'),
        key: 'MerchantRecommendSearch'
    },
    {
        name: '合同协议',
        icon: require('../images/hetong.png'),
        // key: 'MerchantEnterProtocol',
        key: 'PersonalProtocolSign',
    },
    {
        name: '优惠券',
        icon: require('../images/yoiuhuiquan.png'),
        key: 'PromoterCoupons',
        option: {
            jumpTabName: 'PromoterManager'
        },
        redType: 'circle'
    },
    {
        name: '注销企业',
        icon: require('../images/icon_CancellationEnterprise.png'),
        key: 'LogoutMerchant',
    },
]

export const INFO_MARKET = [
    {
        name: '货源广场',
        icon: require('../images/icon_version.png'),
        key: 'GroupCommanderSourcePlaza'
    },
    {
        name: '企业招聘',
        icon: require('../images/icon_zhaopin.png'),
        key: 'HomeMerchantNewsPage',
        option: {
            type: 'recruit'
        }
    },
    {
        name: '掌创推荐',
        icon: require('../images/icon_zan.png'),
        key: 'Recommend',
        option: {
            typeCode:'recommend', apple_event_hidden: api.d.event_hidden
        }
    },
    // {
    //     name: '企业搜索',
    //     icon: require('../images/icon_search.png'),
    //     key: 'MerchantRecommendSearch'
    // }
]
// todo：企业标杆跳转的路由没确定
export const SOLUTE_WAY = [
    {
        name: '学习园地',
        icon: require('../images/icon_xuexiyuandi.png'),
        key: 'MineLearningGarden'
    },
    {
        name: '企业标杆',
        icon: require('../images/icon_enterprise_benchmark.png'),
        key: 'RecommendMerchant'
    },
    {
        name: '企业排名',
        icon: require('../images/qiyepaiming.png'),
        key: 'MerChantRankList'
    }, {
        name: '版本更新',
        icon: require('../images/icon_update.png'),
        key: 'VersionUpdate'
    }
]

export const ASSIST_OPTION = [
    {
        name: '收货地址',
        icon: require('../images/icon_position.png'),
        key: 'MineAddress'
    }, {
        name: '版本更新',
        icon: require('../images/icon_update.png'),
        key: 'VersionUpdate'
    }, {
        name: '分享APP',
        icon: require('../images/icon_spread.png'), 
        key: 'ShareAppDowload'
    },
    {
        name: '学习园地',
        icon: require('../images/icon_xuexiyuandi.png'),
        key: 'MineLearningGarden'
    },
]

export const ASSIST_STUDY = [
    {
        name: '协议管理',
        icon: require('../images/hetong.png'),
        key: 'ProtocolSign',
        option: {
            showTitleBar: true,
        }
    },
    {
        name: '优惠券',
        icon: require('../images/yoiuhuiquan.png'),
        key: 'PromoterCoupons',
        option: {
            jumpTabName: 'PromoterManager'
        },
        redType: 'circle'
    },
]

// 商家后台功能路由 ： 及需要判断当前用户所在企业是否存在的情况
export const BUSINESS_ROUTERS = [
    'StartLive',
    'ProductManage',
    'GoodsManage',
    // 'MerchantOrderManager',
    'MerchantNewsAdd',
    'Folder',
    'MerchantsChannelCooperator',
    'TeamManageIndex',
    'MerchantNewsManager',
    'FreightList',
    'EnterpriseQrCode',
    'MerchantUpgrade',
    'MerchantRenew',
    'EnterpriseQrCodeByMerchant',
    'GroupCommanderSourcePlaza',
    'MerchantInfoAuditEdit',
     'LogoutMerchant'
]

// 当前自己企业的类别
export const MERCHNER_TYPE = {
    'merchant': {
        merchant_bg: require('../images/icon_business1.png'),
        merchantType_name: '企业商家'
    },
    'channel': {
        merchant_bg:  require('../images/icon_partner.png'),
        merchantType_name: '品牌厂家'
    },
    'ultimate': {
        merchant_bg: require('../images/icon_brand_flagship.png'),
        merchantType_name: '品牌旗舰'
    },
    'mainStore': {
        merchant_bg: require('../images/icon_flagship_intelligent_control.png'),
        merchantType_name: '智控总店'
    },
    'branchStore': {
        merchant_bg: require('../images/icon_branch.png'),
        merchantType_name: '智控分店'
    },
    'official': {
        merchant_bg: require('../images/icon_partner.png'),
        merchantType_name: '公共事务'
    },
    '365': {
        merchant_bg: require('../images/icon_partner.png'),
        merchantType_name: '智能名片'
    },
    '365store': {
        merchant_bg: require('../images/icon_partner.png'),
        merchantType_name: '智能小店'
    },
    '1365': {
        merchant_bg: require('../images/icon_partner.png'),
        merchantType_name: '智能名片'
    },
    'channelPro': {
        merchant_bg: require('../images/icon_brand_flagship.png'),
        merchantType_name: '品牌厂家'
    },
    'other': {
        merchant_bg: require('../images/icon_business1.png'),
        merchantType_name: '业态联盟'
    }
}

export const MERCHNER_TYPES = ['365', '365store', 'merchant', 'channel', 'channelPro', 'ultimate', 'mainStore', 'branchStore']

// 自己在当前企业中的角色
// when um.userId = #{userId} then 'merchant_owner'
// when umc.userId = #{userId} and cr.role = '0' then 'clerk_normal'
// when umc.userId = #{userId} and cr.role = '1' then 'clerk_manager'
// when umc.userId = #{userId} and cr.role = '2' then 'clerk_owner'

export const MERCHANT_ROLE = {
    'merchant_owner': {
        role_bg: null,
        role_name: null
    },
    'clerk_normal': {
        role_bg: require('../images/icon_partner.png'),
        role_name: '共享合伙人'
    },
    'clerk_manager': {
        role_bg: require('../images/icon_partner.png'),
        role_name: '事业合伙人'
    },
    'clerk_owner': {
        role_bg: null,
        role_name: null
    }
}

export const MERCHANT_ROLE_TEXT = {
    'merchant_owner': '企业管理',
    'clerk_normal': '共享合伙人',
    'clerk_manager': '事业合伙人',
    'clerk_owner': '企业管理',
}

export const MERCHANT_ROLE_MAP = [
    'merchant_owner', 'clerk_normal', 'clerk_manager', 'clerk_owner'
]
