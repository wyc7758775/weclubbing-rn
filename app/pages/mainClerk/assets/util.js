
export const getStylesByMerchantType = ({ data }) => {
    const currentData = data
    let fontColor = '#ffffff' // 企业名字字体颜色
    let subFontColor = '#ffffff' // 下面其他的字体颜色
    let buttonFontColor = '#000000'
    let headBoderColor = 'black' // 企业头像的外边框
    let ultimate = currentData && currentData.ultimate ? currentData.ultimate : '0'
    // 判断名片是否已经失效，需要 弹窗给予删除
    let isAbleDelect = currentData.merchantStatus !== '1' || (currentData.merchantHidden && currentData.merchantHidden == '1')
    if (currentData.ultimate && currentData.ultimate != '0') {
        isAbleDelect = (currentData.ultimate != '0' && currentData.ultimate != '1') || (currentData.merchantHidden && currentData.merchantHidden == '1')
    } else if (currentData.status == '-1') {
        isAbleDelect = true
    }

    let ImageBackgroundSource = require('../images/listIndex/bg_Business_bule.png')
    let moreIcon = require('../../../img/clerk/icon_more_point.png')
    let buttonIconStatic = require('../../../img/clerk/icon_statistics.png')
    let buttonIconTeam = require('../../../img/clerk/icon_team.png')
    let buttonIconWechat = require('../../../img/clerk/icon_wechat.png')
    let buttonIconPartner = require('../../../img/clerk/icon_colleagues3.png')
    let qrIcon = require("../../../img/huanxinIM/icon_qr_gray.png")
    let liveIcon = require("../../../img/clerk/icon_live.png")
    let buttonIconEmployees = require('../../../img/clerk/icon_employees3.png')
    let companyRoleIcon = null
    // 6. 旗下精英人数
    let partnerBox = {
        backgroundColor: 'rgba(255,255,255,0.2)'
    }
    let partnerFont = {
        color: '#ffffff'
    }
    if (currentData.merchantType
        && (currentData.merchantType === 'mainStore' || currentData.merchantType === 'branchStore')) {
        ImageBackgroundSource = require("../images/listIndex/zhikong.png")
        fontColor = '#FFECC7'
        subFontColor = '#FFECC7'
        buttonFontColor = '#FFFFFF'
        headBoderColor = '#FFECC7'
        companyRoleIcon = require('../images/icon3.png')
        buttonIconStatic = require('../../../img/clerk/icon_statistics_white.png')
        buttonIconTeam = require('../../../img/clerk/icon_team_white.png')
        buttonIconWechat = require('../../../img/clerk/icon_wechat_white.png')
        moreIcon = require('../../../img/clerk/icon_more_point_white.png')
        qrIcon = require("../../../img/clerk/icon_qr_gray3.png")
        liveIcon = require("../../../img/clerk/icon_live2.png")
        buttonIconPartner = require('../../../img/clerk/icon_colleagues1.png')
        buttonIconEmployees = require('../../../img/clerk/icon_employees1.png')
        partnerBox = {
            backgroundColor: 'rgba(255, 236, 199, 0.2)'
        }
        partnerFont = {
            color: 'rgba(255, 236, 199, 1)'
        }
    }
    else if (ultimate === '1') {
        ImageBackgroundSource = require("../images/listIndex/bg_brand_flagship.png")
        fontColor = '#FFFFFF'
        subFontColor = '#FFFFFF'
        buttonFontColor = '#FFFFFF'
        headBoderColor = '#FFFFFF'
        // companyRoleIcon = require('../../../img/clerk/icon_label_flagship.png')
        companyRoleIcon = require('../images/icon2.png')
        buttonIconStatic = require('../../../img/clerk/icon_statistics_white.png')
        buttonIconTeam = require('../../../img/clerk/icon_team_white.png')
        buttonIconWechat = require('../../../img/clerk/icon_wechat_white.png')
        moreIcon = require('../../../img/clerk/icon_more_point_white.png')
        qrIcon = require("../../../img/clerk/icon_qr_gray3.png")
        liveIcon = require("../../../img/clerk/icon_live2.png")
        buttonIconPartner = require('../../../img/clerk/icon_colleagues1.png')
        buttonIconEmployees = require('../../../img/clerk/icon_employees1.png')
        partnerBox = {
            backgroundColor: 'rgba(255, 255, 255, 0.2)'
        }
        partnerFont = {
            color: 'rgba(255,255,255,1)'
        }
    }
    else if (currentData.channel && currentData.channel == 1) {
        ImageBackgroundSource = require('../images/listIndex/bg_brand_manufacturer.png')
        fontColor = '#605239'
        subFontColor = '#605239'
        buttonFontColor = '#664630'
        headBoderColor = '#605239'
        // companyRoleIcon = require('../../../img/clerk/icon_label_brand.png')
        companyRoleIcon = require('../images/icon1.png')
        buttonIconStatic = require('../../../img/clerk/icon_statistics_golden.png')
        buttonIconTeam = require('../../../img/clerk/icon_team_golden.png')
        buttonIconWechat = require('../../../img/clerk/icon_wechat_golden.png')
        qrIcon = require("../../../img/clerk/icon_qr_gray2.png")
        liveIcon = require("../../../img/clerk/icon_live2.png")
        buttonIconPartner = require('../../../img/clerk/icon_colleagues2.png')
        buttonIconEmployees = require('../../../img/clerk/icon_employees2.png')
        partnerBox = {
            backgroundColor: 'rgba(96, 82, 57, 0.2)'
        }
        partnerFont = {
            color: 'rgba(96,82,57,1)'
        }
    } else if (currentData.merchantType === '365') {
        ImageBackgroundSource = require('../images/listIndex/gerenmingpian.png')
    }
    return {
        fontColor,
        subFontColor,
        buttonFontColor,
        ultimate,
        isAbleDelect,
        ImageBackgroundSource,
        moreIcon,
        buttonIconStatic,
        buttonIconTeam,
        buttonIconWechat,
        buttonIconPartner,
        qrIcon,
        liveIcon,
        companyRoleIcon,
        buttonIconEmployees,
        partnerBox,
        partnerFont
    }
}

export const templateByType = ({ type = 'card_blue' }) => {
    const totalPriceUrl = require('../../../card/detail/images/TotalSales.png')
    const totalNumUrl = require('../../../card/detail/images/SingleQuantity.png')
    const totalJYUrl = require('../../../card/detail/images/Elites.png')
    const totalSVUrl = require('../../../card/detail/images/Customer--.png')

    return {
        totalPriceUrl,
        totalNumUrl,
        totalJYUrl,
        totalSVUrl,
    }
}



export const cardMerchantIcon = ({ merchantType }) => {
    const merchantIcons = {
        'merchant': require('../../../pages/mainClerk/images/shangjiaicon.png'),
        'channel': require('../../../pages/mainClerk/images/changjiaicon.png'),
        'ultimate': require('../../../pages/mainClerk/images/pingpaiicon.png'),
        'mainStore': require('../../../pages/mainClerk/images/zhikongicon.png'),
        'branchStore': require('../../../pages/mainClerk/images/zhikongicon.png'),
    }

    return merchantIcons[merchantType]
}