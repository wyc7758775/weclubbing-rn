export const templateByTypeToBusiness = ({type = 'card_blue'}) => {
    const LivePic = {
        'card_blue': require('./images/icon_live_online_blue.png'),
        'card_black': require('./images/icon_live_online_black.png'),
        'card_yellow': require('./images/icon_live_online_yellow.png'),
        'card_violet': require('./images/icon_live_online_violet.png'),
        'card_control': require('./images/icon_live_online_black.png'),
        'card_51': require('./images/icon_live_online_black.png'),
        'card_52': require('./images/icon_live_online_black.png'),
    }
    const PartnerPic = {
        'card_spring_01': require('./images/icon_Invite_spring_01.png'),
        'card_spring_02': require('./images/icon_Invite_spring_02.png'),
        'card_0000_01': require('./images/icon_invite_0000_01.png'),
        'card_0000_02': require('./images/icon_Invite_0000_02.png'),
        'card_1225': require('./images/icon_Invite_1225.png'),
        'card_365': require('./images/float_invitation_365.png'),
        'card_blue': require('./images/float_invitation_blue.png'),
        'card_black': require('./images/float_invitation_black.png'),
        'card_yellow': require('./images/float_invitation_yellow.png'),
        'card_violet': require('./images/float_invitation_violet.png'),
        'card_control': require('./images/float_invitation_control.png'),
        'card_51': require('./images/float_invitation_control51.png'),
        'card_52': require('./images/float_invitation_control52.png'),
    }
    const CollectPic = {
        'card_blue': require('./images/icon_collect_golden.png'),
        'card_black': require('./images/icon_collect_yellow1.png'),
        'card_yellow': require('./images/icon_collect_golden.png'),
        'card_violet': require('./images/icon_collect_golden.png'),
        'card_control': require('./images/icon_collect_yellow1.png'),
        'card_51': require('./images/icon_collect_yellow1.png'),
        'card_52': require('./images/icon_collect_yellow1.png'),
    }
    const ActiveCollectPic = {
        'card_blue': require('./images/icon_collect_golden.png'),
        'card_black': require('./images/icon_collect_golden2.png'),
        'card_yellow': require('./images/icon_collect_white2.png'),
        'card_violet': require('./images/icon_collect_yellow2.png'),
        'card_control': require('./images/icon_collect_golden2.png'),
        'card_51': require('./images/icon_collect_golden2.png'),
        'card_52': require('./images/icon_collect_golden2.png'),
    }

    const liveUrl = LivePic[type] || require('./images/icon_live_online_blue.png') // 直播
    const partnerUrl = PartnerPic[type] || require('./images/float_invitation_blue.png') // 邀请合伙人

    const collectUrl = CollectPic[type] || require('./images/icon_collect_golden.png') // 未必收藏
    const activeCollectUrl = ActiveCollectPic[type] || require('./images/icon_collect_golden.png') // 已收藏

    /// 第二版
    const flagUrl = require('./images/Elites.png') // 合伙人

    const miniProgramUrl = require('./images/Relate.png') // 小程序
    const 名片编辑图标 = require('./images/Edit_1.png')
    const shareUrl = require('./images/Sharing.png') // 分享
    const 每日海报图标 = require('./images/DaliyPost.png')

    const merchantProductUrl = require('./images/CardGoods.png') // 名片商城
    const eliteUrl = require('./images/Coworker.png') // 旗下精英/企业同事
    const 拍名片图标 = require('./images/TakePhoto.png')

    const linkUrl = require('./images/Contact.png') // 联系电话
    const merchantUrl = require('./images/Comunite.png')
    const merchantManageUrl = require('./images/Customer--.png') // 我的团队
    const changeUrl = require('./images/Exchange.png') // 交换名片

    return {
        miniProgramUrl,
        linkUrl,
        shareUrl,
        flagUrl,
        liveUrl,
        partnerUrl,
        collectUrl,
        changeUrl,
        activeCollectUrl,
        eliteUrl,
        merchantManageUrl, merchantUrl, merchantProductUrl,
        名片编辑图标, 拍名片图标, 每日海报图标
    }

}

export const templateFontColor = ({type = 'card_blue', clerkType}) => {
    const MainColorObj = {
        'card_blue': '#FFFFFF',
        'card_black': '#FFFFFF',
        'card_yellow': '#664630',
        'card_violet': '#FFFFFF',
        'card_control': '#FFE9BE',
        'card_51': '#C7EFFF',
        'card_52': '#FBD0B7',
    }
    const PartnerFontColorObj = {
        'card_blue': '#CBE9FF',
        'card_black': '#F1DCAF',
        'card_yellow': '#F1DCAF',
        'card_violet': '#F6EBD2',
        'card_control': '#F1DCAF',
        'card_51': '#F1DCAF',
        'card_52': '#F1DCAF',
    }
    const CoypeFontObj = {
        'card_blue': '#FFFFFF',
        'card_black': '#FFFFFF',
        'card_yellow': '#664630',
        'card_violet': '#FFFFFF',
        'card_control': '#FFE9BE',
        'card_51': '#C7EFFF',
        'card_52': '#FBD0B7',
    }
    const copyBgColorObj = {
        'card_blue': '#3596F5',
        'card_black': '#54595E',
        'card_yellow': '#D3B881',
        'card_violet': '#4D6EC4',
        'card_control': '#4B4E4E',
        'card_51': '#335B80',
        'card_52': '#2B2429'
    }
    const PartnerNumberColorObj = {
        'card_blue': '#CBE9FF',
        'card_black': '#F1DCAF',
        'card_yellow': '#F1DCAF',
        'card_violet': '#F1DCAF',
        'card_control': '#F1DCAF',
        'card_51': '#F1DCAF',
        'card_52': '#F1DCAF',
    }
    const enterBgObj = {
        'card_1225': '#0000002B',
        'card_blue': '#2F506Fa1',
        'card_black': '#222327a1',
        'card_yellow': '#645B4Ba1',
        'card_violet': '#222327a1',
        'card_control': '#282A2Fa1',
        'card_51': '#222327a1',
        'card_52': '#222327a1',
    }

    const clerkBacakgroundColorObj = {
        'card_common_01': 'rgb(236, 126, 123)',
        'card_common_02': 'rgb(123, 168, 249)',
        'card_spring_01': '#FF0000',
        'card_spring_02': '#E43B1D',
        'card_0000_01': '#10295E',
        'card_0000_02': '#19254F',
        'card_1225': '#0D5a4e',
        'card_365': '#596984',
        'card_blue': '#3596F5',
        'card_black': '#2A2D30',
        'card_yellow': '#DABC83',
        'card_violet': '#20439C',
        'card_control': '#212528',
        'card_51': '#083658',
        'card_52': '#303440',
    }

    let mainColor = MainColorObj[type] || 'white' // 信息内容的字体
    const partnerFontColor = PartnerFontColorObj[type] || 'white' // 旗下精英的字体颜色
    let copyFont = CoypeFontObj[type] || '#FFFFFF' // 复制的颜色
    let copyBgColor = copyBgColorObj[type] || 'rgba(0,0,0,0.06)'
    const partnerNumberColor = PartnerNumberColorObj[type] // 旗下精英人数

    const enterBgColor = enterBgObj[type] || '#2F506Fa1'

    const clerkBacakgroundColor = clerkBacakgroundColorObj[type] || '#3596F5'

    if (clerkType && clerkType !== 'business') {
        mainColor = '#fff'
        copyBgColor = '#3596F5'
        copyFont = '#FFFFFF'
    }

    return {
        mainColor,
        partnerFontColor,
        copyFont,
        copyBgColor,
        partnerNumberColor,
        enterBgColor,
        clerkBacakgroundColor
    }
}
export const templateIconBgColor = (type = 'card_blue') => {
    
    const colors = {
        'card_common_01': {
            bgColor: '#FC4c4C',
            iconColor: '#ffffff',
        },
        'card_common_02': {
            bgColor: '#2E6DFF',
            iconColor: '#ffffff',
        },
        'card_spring_01': {
            bgColor: '#FF0000',
            iconColor: '#ffffff',
        },
        'card_spring_02': {
            bgColor: '#E43B1D',
            iconColor: '#ffffff',
        },
        'card_0000_01': {
            bgColor: '#10295E',
            iconColor: '#ffffff',
        },
        'card_0000_02': {
            bgColor: '#19254F',
            iconColor: '#ffffff',
        },
        'card_1225': {
            bgColor: '#0C7060',
            iconColor: '#ffffff',
        },
        'card_365': {
            bgColor: '#657692',
            iconColor: '#ffffff',
        },
        'card_blue': {
            bgColor: '#45A2F4',
            iconColor: '#ffffff',
        },
        'card_black': {
            bgColor: '#3B4045',
            iconColor: '#ffffff',
        },
        'card_yellow': {
            bgColor: '#DEC38A',
            iconColor: '#fff',
        },
        'card_violet': {
            bgColor: '#4E77E5',
            iconColor: '#fff',
        },
        'card_control': {
            bgColor: '#3A3F43',
            iconColor: '#F0D5A0',
        },
        'card_51': {
            bgColor: '#234D75',
            iconColor: '#ffffff',
        },
        'card_52': {
            bgColor: '#514141',
            iconColor: '#ffffff',
        },
    }

    return colors[type] || {
        bgColor: '#45A2F4',
        iconColor: '#ffffff',
    }
}