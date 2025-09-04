export const getStylesByMerchantType = ({ data }) => {
    const currentData = data
    let fontColor = '#37424D' // 企业名字字体颜色
    let subFontColor = '#A0A0A0' // 下面其他的字体颜色
    let buttonFontColor = '#000000'
    let ultimate = currentData && currentData.ultimate ? currentData.ultimate : '0'
    let isAbleDelect = currentData.merchantStatus !== '1' || (currentData.merchantHidden && currentData.merchantHidden == '1')
    if (currentData.ultimate && currentData.ultimate != '0') {
        isAbleDelect = (currentData.ultimate != '0' && currentData.ultimate != '1') || (currentData.merchantHidden && currentData.merchantHidden == '1')
    }

    let ImageBackgroundSource = require('../../img/clerk/background_white.png')
    let moreIcon = require('../../img/clerk/icon_more_point.png')
    let buttonIconStatic = require('../../img/clerk/icon_statistics.png')
    let buttonIconTeam = require('../../img/clerk/icon_team.png')
    let buttonIconWechat = require('../../img/clerk/icon_wechat.png')
    let buttonIconPartner = require('../../img/clerk/icon_colleagues3.png')
    let qrIcon = require("../../img/huanxinIM/icon_qr_gray.png")
    let liveIcon = require("../../img/clerk/icon_live.png")
    let buttonIconEmployees = require('../../img/clerk/icon_employees3.png')
    let companyRoleIcon = null
    // 6. 旗下精英人数
    let partnerBox = {
        backgroundColor: '#F6F6F6'
    }
    let partnerFont = {
        color: '#32333D'
    }
    if (ultimate === '1') {
        ImageBackgroundSource = require("../../img/clerk/background_black.png")
        fontColor = 'white'
        subFontColor = 'white'
        buttonFontColor = '#FFFFFF'
        companyRoleIcon = require('../../img/clerk/icon_label_flagship.png')
        buttonIconStatic = require('../../img/clerk/icon_statistics_white.png')
        buttonIconTeam = require('../../img/clerk/icon_team_white.png')
        buttonIconWechat = require('../../img/clerk/icon_wechat_white.png')
        moreIcon = require('../../img/clerk/icon_more_point_white.png')
        qrIcon = require("../../img/clerk/icon_qr_gray3.png")
        liveIcon = require("../../img/clerk/icon_live2.png")
        buttonIconPartner = require('../../img/clerk/icon_colleagues1.png')
        buttonIconEmployees = require('../../img/clerk/icon_employees1.png')
        partnerBox = {
            backgroundColor: '#F2D698'
        }
    } else if (currentData.channel && currentData.channel == 1) {
        ImageBackgroundSource = require('../../img/clerk/background_golden.png')
        fontColor = '#664630'
        subFontColor = '#664630'
        buttonFontColor = '#664630'
        companyRoleIcon = require('../../img/clerk/icon_label_brand.png')
        buttonIconStatic = require('../../img/clerk/icon_statistics_golden.png')
        buttonIconTeam = require('../../img/clerk/icon_team_golden.png')
        buttonIconWechat = require('../../img/clerk/icon_wechat_golden.png')
        qrIcon = require("../../img/clerk/icon_qr_gray2.png")
        liveIcon = require("../../img/clerk/icon_live2.png")
        buttonIconPartner = require('../../img/clerk/icon_colleagues2.png')
        buttonIconEmployees = require('../../img/clerk/icon_employees2.png')
        partnerBox = {
            backgroundColor: '#F2D698'
        }
    }
    return {
        fontColor: fontColor,
        subFontColor: subFontColor,
        buttonFontColor: buttonFontColor,
        ultimate: ultimate,
        isAbleDelect: isAbleDelect,
        ImageBackgroundSource: ImageBackgroundSource,
        moreIcon: moreIcon,
        buttonIconStatic: buttonIconStatic,
        buttonIconTeam: buttonIconTeam,
        buttonIconWechat: buttonIconWechat,
        buttonIconPartner: buttonIconPartner,
        qrIcon: qrIcon,
        liveIcon: liveIcon,
        companyRoleIcon: companyRoleIcon,
        buttonIconEmployees: buttonIconEmployees,
        partnerBox: partnerBox,
        partnerFont: partnerFont
    }
}
