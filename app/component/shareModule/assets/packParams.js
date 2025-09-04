import api from "../../../core/api";
import IndustryConstant from "../../../industry/IndustryConstant";
import { MARCHANTURLS } from "./contants";

/// 朋友圈
export const packParamsByPyQ = ({ props, clerkCode, wxMinId, shareQrigin, wxRouter }) => {
    const { merchantCode, userId, type, eventCode, extraData, data } = props
    this.userCode = clerkCode
    const packParams = [
        {
            name: 'shopProduct',
            params: {
                eventCode: eventCode,
                merchantCode: api.d.user && api.d.user.merchantCode ? api.d.user.merchantCode : merchantCode,
                wxMinId: wxMinId,
                clerkCode: this.userCode,
                shareQrigin: shareQrigin,
                wxRouter: wxRouter,
            }
        }, {
            name: 'estateProject',
            params: {
                eventCode: eventCode,
                merchantCode: api.d.user && api.d.user.merchantCode ? api.d.user.merchantCode : merchantCode,
                wxMinId: wxMinId,
                clerkCode: this.userCode,
                shareQrigin: shareQrigin,
                wxRouter: wxRouter,
            }
        }, {
            name: 'layout',
            params: {
                id: extraData.id,
                eventCode: eventCode,
                wxMinId: wxMinId,
                clerkCode: this.userCode,
                shareQrigin: shareQrigin,
                wxRouter: wxRouter,
            }
        }, {
            name: 'clerk',
            params: {
                shareCtx: IndustryConstant.APP_NAME,
                sharePath: "cardsIndex",
                cardId: extraData.id,
                shearId: extraData.extendId, // 有留言才不是null
                installApp: true,
                wxMinId: wxMinId,
                clerkCode: extraData.userCode,
                shareQrigin: shareQrigin,
                wxRouter: wxRouter,
                promoterCode: api.d.user && api.d.user.promoterCode
            }
        }, {
            name: 'pushLive',
            params: {
                roomId: extraData.roomId,
                channelCode: data.code,
                merchantCode: data.code,
                wxMinId: wxMinId,
                clerkCode: this.userCode,
                shareQrigin: shareQrigin,
                wxRouter: wxRouter,
            }
        }, {
            name: 'pullLive',
            params: {
                roomId: extraData.roomId,
                channelCode: data.channelCode,
                merchantCode: data.merchantCode,
                wxMinId: wxMinId,
                clerkCode: this.userCode,
                shareQrigin: shareQrigin,
                wxRouter: wxRouter,
            }
        }, {
            name: 'estate',
            params: {
                shareCtx: IndustryConstant.APP_NAME,
                sharePath: 'index',
                merchantCode: merchantCode,
                homeTemplate: 'streamline',
                wxMinId: wxMinId,
                clerkCode: this.userCode,
                shareQrigin: shareQrigin,
                wxRouter: wxRouter,
            }
        },
        {
            name: 'merchant',
            params: {
                shareCtx: IndustryConstant.APP_NAME,
                sharePath: 'index',
                merchantCode: merchantCode,
                homeTemplate: 'streamline',
                wxMinId: wxMinId,
                clerkCode: this.userCode,
                shareQrigin: shareQrigin,
                wxRouter: wxRouter,
            }
        }, {
            name: 'learning_voice',
            params: {
                type: type === 'learning_voice' ? 'voice' : 'href',
                sharePath: 'learningCorner',
                shareCtx: IndustryConstant.APP_NAME,
                pageId: data.id,
                id: data.id,
                title: data.title,
                wxMinId: wxMinId,
                shareQrigin: shareQrigin,
                wxRouter: wxRouter,
                url: MARCHANTURLS['learning_voice']
            }
        }, {
            name: 'learning_url',
            params: {
                type: type === 'learning_voice' ? 'voice' : 'href',
                sharePath: 'learningCorner',
                shareCtx: IndustryConstant.APP_NAME,
                pageId: data.id,
                id: data.id,
                title: data.title,
                wxMinId: wxMinId,
                shareQrigin: shareQrigin,
                wxRouter: wxRouter,
                url: MARCHANTURLS['learning_voice']
            }
        }, {
            name: 'dynamic',
            params: {
                newsId: data.id,
                wxMinId: wxMinId,
                wxRouter: wxRouter,
                shareQrigin: shareQrigin,
            }
        }, {
            name: 'helpCancer',
            params: {
                wxMinId: wxMinId,
                pageId: data.pageId,
                wxRouter: wxRouter,
                shareQrigin: shareQrigin
            }
        }, {
            name: 'presowing',
            params: {
                wxMinId: wxMinId,
                merchantCode: merchantCode,
                roomId: data && data.chatroomId ? data.chatroomId : '',
                wxRouter: wxRouter,
                shareQrigin: shareQrigin
            }
        }

    ]
    function openParams() {
        return packParams.filter(f => f.name === type)
    }
    return openParams(type)[0].params
}
// 好友 - 小程序
export const packParamsByFriend = ({ props, clerk_code, wxMinId, path }) => {
    const { merchantCode, userId, type, eventCode, activityType, extraData, data } = props
    this.userCode = clerk_code
    let currentUserId = userId ? userId : api.d.user ? api.d.user.id : ''
    let params = {}
    if (type === 'estateProject' || type === 'shopProduct') {
        params = {
            code: eventCode,
            eventCode: eventCode,
            activityType: activityType,
            merchantCode: api.d.user && api.d.user.merchantCode ? api.d.user.merchantCode : merchantCode,
            clerk_code: this.userCode,
            clerkCode: this.userCode,
            wxMinId: wxMinId,
            path: path,
            key: 'goodsDetail'
        }
    } else if (type === 'layout') {
        params = {
            id: extraData.id,
            eventCode: eventCode,
            clerk_code: this.userCode,
            clerkCode: this.userCode,
            wxMinId: wxMinId,
            path: path
        }
    } else if (type === 'clerk') {
        const { id, extendId, userCode, cover, codeString, customMessage } = extraData
        const { titleString, descriptionString, imgUrl } = props
        params = {
            workId: id,
            workerId: id,
            clerkCode: userCode,
            merchantCode: merchantCode || codeString,
            key: 'businessCardDetail',
            // workerId: id,
            // cardId: id,
            shareId: extendId,
            appUrl: 'merchant',
            // userId: userId,
            // image: imgUrl,
            // title: titleString,
            // content: descriptionString,
            // extendId: extendId, // 之前的名片签名id
            shareType: "merchant_clerk_shop",
            // clerk_code: userCode,
            wxMinId: wxMinId,
            path: path,
            promoterCode: api.d.user && api.d.user.promoterCode,
        }
        if (cover == 1) {
            params.cover = 'phone'
        }
        if (!!customMessage) {
            params.customMessage = customMessage
        }
    } else if (type === 'pushLive') {
        const { code } = data
        params = {
            roomId: extraData.roomId,
            channelCode: code,
            merchantCode: code,
            clerk_code: this.userCode,
            wxMinId: wxMinId,
            path: path,
            key: 'liveRoom'
        }
    } else if (type === 'pullLive') {
        const { merchantCode, channelCode } = data
        params = {
            roomId: extraData.roomId,
            channelCode: channelCode,
            merchantCode: merchantCode,
            clerk_code: this.userCode,
            clerkCode: this.userCode,
            wxMinId: wxMinId,
            path: path,
            key: 'liveRoom'
        }
    } else if (type === 'learning_voice' || type === 'learning_href') {
        let type = type === 'learning_voice' ? 'voice' : 'href'
        const { title, id } = data
        params = {
            type: type,
            sharePath: 'learningCorner',
            shareCtx: IndustryConstant.APP_NAME,
            pageId: id,
            id: id,
            title: title,
            url: MARCHANTURLS['learning_voice'],
            wxMinId: wxMinId,
            path: path,
            key: 'learning'
        }
    } else if (type === 'merchant' || type === 'estate') {
        params = {
            shareId: null,
            shareType: type,
            appUrl: '&merchantCode=' + merchantCode,
            userId: currentUserId,
            merchantCode: merchantCode,
            clerk_code: this.userCode,
            clerkCode: this.userCode,
            wxMinId: wxMinId,
            path: path,
            key: 'merchantHome'
        }
    } else if (type === 'dynamic') {
        params = {
            newsId: data.id,
            clerk_code: this.userCode,
            clerkCode: this.userCode,
            wxMinId: wxMinId,
            path: path,
            merchantCode: merchantCode,
            key: 'dynamicDetails'
        }
    } else if (type === 'invite') {
        const { merchantCode, role } = extraData
        params = {
            merchantCode,
            invite: true,
            role: role,
            fromApp: true,
            clerkCode: this.userCode,
            wxAppId: IndustryConstant.wxAppId,
            wxMinId,
            path,
            key: 'applyPartner'
        }
    } else if (type === 'helpCancer') {
        params = {
            pageId: data.pageId
        }
    } else if (type === 'presowing') {
        params = {
            merchantCode: merchantCode,
            roomId: data && data.chatroomId ? data.chatroomId : '',
            wxAppId: IndustryConstant.wxAppId,
            wxMinId: wxMinId,
            path: path
        }
    } else if (type === 'temporaryClerk') {
        params = {
            key: 'tempCardDetail',
            ...data,
            wxAppId: IndustryConstant.wxAppId,
            wxMinId: wxMinId,
            path: path,
        }
        console.warn('临时名片数据：', data)
    }
    return params
}

export const packParamsByClerkShop = ({ props, wxMinId }) => {
    const { id, userCode, codeString } = props
    const params = {
        clerk_code: userCode,
        clerkCode: userCode,
        workerId: id,
        workId: id,
        merchantCode: codeString,
        type: 'clerk',
        appUrl: 'merchant',
        fromApp: true,
        wxMinId: wxMinId,
        wxAppId: IndustryConstant.wxMinIdZCRS,
        key: 'goodsList'
    }
    return params
}

export const packParamsByNavPoster = ({ props }) => {
    const { merchantCode, type, extraData, data, clerk_code, higherLevelCode, wxMinId } = props
    const packParams = [
        {
            name: 'SharePoster',
            params: {
                productData: data, clerk_code: clerk_code, wxMinId: wxMinId,
            },
            redFruits: ['estateProject', 'shopProduct', 'layout']
        }, {
            name: 'ShareLiveRoomPoster',
            params: {
                clerk_code: clerk_code, merchantCode: extraData.merchantCode, channelCode: extraData.channelCode, roomId: extraData.roomId, wxMinId: wxMinId
            },
            redFruits: ['pushLive']
        }, {
            name: 'ShareLiveRoomPoster',
            params: {
                clerk_code: clerk_code, merchantCode: data.merchantCode, channelCode: data.channelCode, roomId: extraData.roomId, wxMinId: wxMinId
            },
            redFruits: ['pullLive']
        }, {
            name: 'PosterEditor',
            params: {
                merchantCode: extraData.codeString, templateType: 'merchantEvent', higherLevelCode: higherLevelCode, clerkId: extraData.id, wxMinId: wxMinId
            },
            redFruits: ['clerk']
        }
    ]
    function judge(type) {
        return packParams.filter(e => e.redFruits.includes(type))
    }
    let name = judge(type).length > 0 ? judge(type)[0].name : 'PosterEditor'
    let options = judge(type).length > 0 ? judge(type)[0].params : {
        merchantCode: merchantCode, templateType: 'merchantEvent'
    }
    return {
        name: name,
        options: options
    }
}
