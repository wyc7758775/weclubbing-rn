import React from 'react'
import PropTypes from 'prop-types'
import {
    View,
    TouchableOpacity,
    Platform, DeviceEventEmitter
} from 'react-native'
import Toast from "react-native-root-toast"
import { captureRef } from "react-native-view-shot"
import styles from "../../core/styles"
import ShareContainer from './Container'
import * as util from "../../core/util"
import { MARCHANTURLS, MINIMERCHANT, MINORIGIN, MINI_PROGRAMMER_URL } from './assets/contants'
import { getBatchIdPromise, getCollectShareData, getMerchantWxMinCode } from '../../core/api/commonality'
import ShareToIM from './ShareToIM'
let WeChat = require('react-native-wechat-lib')
import api from "../../core/api"
import IndustryConstant from "../../industry/IndustryConstant"
import CoverView from "./container/CoverView"
import { packParamsByPyQ, packParamsByFriend, packParamsByClerkShop, packParamsByNavPoster } from './assets/packParams'
import ShareWechat from './ShareWechat'
import PopupWindow from "../PopupWindow"
import { ToastAndroid } from 'react-native'
/**
 * @export
 * @class ShareModule
 * @extends {ShareWechat}
 */
export default class ShareModule extends ShareWechat {
    constructor(props) {
        super(props)
        this.userCode = null
        this.state = {
            shareType: 'Friend', // 分享类型  Friend - PYQ - Url
            isTouchEnd: true, // 是否已经点击结束，简易版的防抖函数
            title: '',
            description: '',
            thumbImage: '',
            webpageUrl: '',
            isImage: false,
        }
    }
    static defaultProps = {
        isShow: false,
        type: 'merchant',
        bottomArray: [],
        merchantCode: null,
        height: '100%',
        extraData: {},
        isTouch: false,
        wxMinId: IndustryConstant.wxMinIdZCRS,
    }
    props: {
        isShow: PropTypes.bool,
        height: PropTypes.number,
        cancle: () => void,
        merchantCode: PropTypes.string,
        data: PropTypes.any,
        type: PropTypes.string,
        bottomArray: PropTypes.array,
        extraData: PropTypes.object,
        isTouch: PropTypes.bool,
        wxMinId: PropTypes.string
    }
    componentDidMount() {
        WeChat.addListener(
            'SendMessageToWX.Resp',
            (response) => {
                if (parseInt(response.errCode) === 0) {
                    if (this.props.onPressShareSuccess) {
                        this.props.onPressShareSuccess();
                    }
                } else {

                }
                this.Cencel(this.props)
            }
        )
    }
    componentWillUnmount() {
        WeChat.removeAllListeners();
        this.timer && clearTimeout(this.timer);
        if (this.timer1) {
            clearTimeout(this.timer1);
        }
    }
    render() {
        const { isShow, height, cancle, type, data, extraData, bottomArray, isMineClerk, isStaff, isTouch } = this.props
        if (isShow) {
            if (!isTouch) {
                return (
                    <PopupWindow visible={isShow} style={[styles.absolute, { height: height, width: '100%', backgroundColor: "#40404070", zIndex: 30 }]} mOpacity={1} onClose={cancle}>
                        <ShareContainer tempHiddenGround={this.props.tempHiddenGround} mainHandle={this.mainHandle} bottomArray={bottomArray} cancle={cancle} type={type} data={data} isMineClerk={isMineClerk} isStaff={isStaff} extraData={extraData} />
                        <CoverView extraData={extraData} type={type} data={data} ref={(ref) => { this.clerkView = ref }} />
                        <ShareToIM ref={(ref) => this.ShareToIM = ref} />
                    </PopupWindow>
                )
            } else {
                return (
                    <TouchableOpacity style={[styles.absolute, { height: height, width: '100%', backgroundColor: "#40404070", zIndex: 30 }]} mOpacity={1} onPress={cancle}>
                        <ShareContainer mainHandle={this.mainHandle} bottomArray={bottomArray} cancle={cancle} type={type} data={data} isMineClerk={isMineClerk} isStaff={isStaff} extraData={extraData} />
                        <CoverView extraData={extraData} type={type} data={data} ref={(ref) => { this.clerkView = ref }} />
                        <ShareToIM ref={(ref) => this.ShareToIM = ref} />
                    </TouchableOpacity>
                )
            }
        } else {
            return (
                <View />
            )
        }
    }
    // 1.0 分享到IM
    shareToIm = () => {
        this.ShareToIM.navIM({
            ...this.props,
            ...this.state,
            ...{
                clerkCode: this.userCode
            }
        })
        this.props.cancle()
        return
    }
    // 1.分享 - 选择分享类型
    mainHandle = (dataType = 'Friend') => {
        const { callBack } = this.props
        this.shareQrigin = MINORIGIN.h5;
        callBack && callBack()
        console.log('1. 分享传进来的所有值:', this.props)
        this.setState({
            shareType: dataType
        }, () => {
            this.getWxMinCode(this.getUserCode);//先获取小程序id
            //this.getUserCode() // 分享code -- 分享内部龙(inreward) 如果分享人是该店成员，userCode为自己的code，反之为被分享的userId 的userCode
        })
    }

    //获取企业小程序编码,用于分享到不同小程序的标识
    getWxMinCode = (callback) => {
        const { merchantCode, wxMinId } = this.props;
        // console.warn('sssss'+merchantCode)
        this.wxMinId = '';
        this.sameSubject = 0;
        this.sameSubjectPaths = null;
        if (merchantCode) {
            let params = {};
            params.key = "merchantCode";
            params.value = merchantCode;
            params.type = 'wxml';
            getMerchantWxMinCode(params, (status, resultCode, message, data) => {
                console.warn('独立参数' + JSON.stringify(data))
                if (data && data.mpId && data.json) {
                    this.wxMinId = data.mpId;
                    this.sameSubject = data.sameSubject;
                    this.sameSubjectPaths = JSON.parse(data.json);

                    if (this.props.wxMinId != this.wxMinId && this.state.shareType == 'Friend') {
                        this.shareQrigin = MINORIGIN.wx;
                        //如果不是同一个主体的小程序，就切换为url中转页面
                        if (callback) {
                            callback();
                            // this.setState({
                            //     shareType: 'Url'
                            // }, () => {
                            //     callback();
                            // })
                        }

                    } else {
                        if (callback) {
                            callback();
                        }
                    }

                } else {
                    if (callback) {
                        callback();
                    }
                }
            }, (status, resultCode, message, data) => {
                if (callback) {
                    callback();
                }
            })
        } else {
            if (callback) {
                callback();
            }
        }

    }

    // 2.1 分享 - 获取名片code
    // todo：这里是一坨屎，当时受限不了解整个过程所以暂时这样，不知道还有没有心情来改这个
    getUserCode = () => {
        const { isStaff, userId, type } = this.props
        const { shareType } = this.state
        if (type === 'pushLive' || type === 'pullLive') {
            if (this.props.relationSelectStore != null) {
                this.userCode = api.d.user ? api.d.user.code : ""
                if (shareType === 'IM') {
                    this.shareToIm()
                } else {
                    this.getBatchId()
                }
            } else {
                if (isStaff == 0 || isStaff == 1 || isStaff == 2) {
                    this.userCode = api.d.user ? api.d.user.code : ""
                    if (shareType === 'IM') {
                        this.shareToIm()
                    } else {
                        this.getBatchId()
                    }
                } else {
                    // todo: 这个merchantUserId从哪里可以来呢？
                    let userId = this.props.data.merchantUserId ? this.props.data.merchantUserId : ''
                    api.personalInfo(userId,
                        (status, resultCode, message, data) => {
                            this.userCode = data.code
                            if (shareType === 'IM') {
                                this.shareToIm()
                            } else {
                                this.getBatchId()
                            }
                        }, () => {
                            Toast.show("分享失败,请稍后再试！", { duration: Toast.durations.SHORT, position: Toast.positions.CENTER });
                        })
                }
            }
        } else {
            // 是否是老板 (分享朋友圈同样)
            if (isStaff == 0 || isStaff == 1 || isStaff == 2) {
                this.userCode = api.d.user ? api.d.user.code : ""
                if (shareType === 'IM') {
                    this.shareToIm()
                } else {
                    this.getBatchId()
                }
            } else {
                api.personalInfo(userId,
                    (status, resultCode, message, data) => {
                        this.userCode = data.code
                        if (shareType === 'IM') {
                            this.shareToIm()
                        } else {
                            this.getBatchId()
                        }
                    }, () => {
                        this.userCode = api.d.user ? api.d.user.code : ""
                        if (shareType === 'IM') {
                            this.shareToIm()
                        } else {
                            this.getBatchId()
                        }
                    })
            }
        }
    }
    // 2.2 分享 - 获取batchId
    getBatchId = async () => {
        const { isTouchEnd, shareType } = this.state
        const { userId, isAlone, type } = this.props
        if (!isTouchEnd) return
        const currentUserId = userId || api.d.user.id || ''
        const batchShare = util.getBatchShare({ userId: currentUserId })
        const params = this.switchShareType(shareType)
        console.warn('2.3你要生成出去的参数：', params)
        try {
            const _result = await getBatchIdPromise(params)
            if (_result) {
                if (shareType === 'Friend' && type !== 'invite') {
                    if (isAlone) {
                        this.fliterShareData({ batchId: _result })
                    } else {
                        this.shareMerchantView(_result).then(
                            (uri) => {
                                if (Platform.OS === 'ios') {
                                    this.merchantImgUrl = 'file:///' + uri
                                } else {
                                    this.merchantImgUrl = uri
                                }
                                this.fliterShareData({ batchId: _result })
                            },
                            error => {
                                this.fliterShareData({ batchId: _result })
                            }
                        )
                    }
                } else {
                    this.fliterShareData({ batchId: _result })
                }
            } else {
                throw new Error("出错咯")
            }
        } catch (e) {
            console.warn(e)
            // this.fliterShareData({ batchId: null, batchShare: batchShare }) //  失败就不给分享出去
            Toast.show('分享失败，请稍后再试！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        }

    }
    // 2.3 分享 - 封装params参数
    switchShareType = (shareType) => {
        const { merchantCode, userId, type, eventCode, activityType, extraData, data } = this.props
        let currentUserId = userId ? userId : api.d.user ? api.d.user.id : ''
        let batchShare = util.getBatchShare({ userId: currentUserId })
        let params = {}
        const finalWxMinId = MINI_PROGRAMMER_URL[type] ? this.wxMinId : IndustryConstant.wxMinAppIdMerchant // wxMindId如果新版的小程序没有的话，就取固定的小程序id
        console.warn('2.3分享小程序id:', finalWxMinId)
        switch (shareType) {
            case 'PYQ': case 'Url': case 'message':
                // 分享到不同独立小程序，中转附带小程序链接
                let wxRouter = '';
                if (this.shareQrigin && this.shareQrigin == MINORIGIN.wx) {
                    wxRouter = MINIMERCHANT[type];
                    if (shareType === 'clerkShop') {
                        wxRouter = MINIMERCHANT[shareType]
                    }
                }
                params = packParamsByPyQ({ props: this.props, clerkCode: this.userCode, wxMinId: finalWxMinId, shareQrigin: this.shareQrigin, wxRouter: wxRouter })
                break
            case 'Friend':
                //添加了一个wxMinId,还有小程序路径path
                params = packParamsByFriend({ props: this.props, clerk_code: this.userCode, wxMinId: finalWxMinId, path: MINI_PROGRAMMER_URL[type] || MINIMERCHANT[type] })
                break
            case 'poster':
                let option = packParamsByNavPoster({ props: { ...this.props, ...{ clerk_code: this.userCode, higherLevelCode: api.d.user && api.d.user.code ? api.d.user.code : "", wxMinId: finalWxMinId } } })
                const { name, options } = option
                if (type === 'pushLive' || type === 'pullLive') {
                    this.props.openJumptoShare()
                }
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: name,
                    options: options
                })
                break
            case 'clerkShop':
                // 不同的类型，单独处理
                const { imgUrl } = this.props
                params = packParamsByClerkShop({ props: { ...extraData }, wxMinId: finalWxMinId })
                let merchantBg = imgUrl
                if (data && data.merchantBgUrls && data.merchantBgUrls.length > 0) {
                    merchantBg = util.resizeImg(data.merchantBgUrls[0], 500, 400, 'fill')
                }
                this.merchantImgUrl = merchantBg
                break
            default:
                break
        }
        params = {
            ...params,
            ...{
                batchShare: batchShare,
                higherLevelCode: api.d.user && api.d.user.code ? api.d.user.code : "",
                installApp: true
            }
        }
        return params
    }
    // 3.0 分享 - 拼接最终的url 并分享出去
    fliterShareData = ({ batchId, batchShare }) => {
        const { titleString, descriptionString, imgUrl, type, headImg, wxMinId } = this.props
        let { shareType } = this.state

        let image = imgUrl
        if (shareType === "PYQ" || shareType === "Url" || shareType === 'clerkShop') {
            let tempImage = headImg ? headImg : imgUrl
            image = Platform.OS === 'ios' ? tempImage : util.resizeImg(tempImage, 150, 150, "fill")
        }
        if (!this.merchantImgUrl && shareType === 'Friend') {
            image = Platform.OS === 'ios' ? imgUrl : util.resizeImg(imgUrl, 500, 400, "fill")
        }
        // 裁剪描述文字 - 不能超过50字
        let tempDescriptionString = descriptionString || '详情'
        if (tempDescriptionString && tempDescriptionString.length >= 50) {
            tempDescriptionString = tempDescriptionString.slice(0, 50)
        }
        // url的拼接
        let url = shareType === 'Friend' ? (MINI_PROGRAMMER_URL[type] || MINIMERCHANT[type]) : MARCHANTURLS[type]
        //判断是否是独立小程序
        let sameSubjectPathsReal = false; //是否真的有路径；
        console.warn(JSON.stringify(this.sameSubjectPaths));
        console.warn(type);

        if (shareType === 'Friend') {
            //只有这四种type才有独立小程序
            if ((type == 'clerk' || type == 'shopProduct' || type == 'merchant' || type == 'dynamic'  || type == 'pushLive' || type == 'pullLive')
                && this.sameSubject && this.sameSubject == 1 && this.wxMinId && this.wxMinId != wxMinId && this.sameSubjectPaths
            ) {
                //判断是否配置了对应的路径
                if (type == 'clerk' && this.sameSubjectPaths.clerk) {
                    url = this.sameSubjectPaths.clerk;
                    sameSubjectPathsReal = true;
                } else if (type == 'shopProduct' && this.sameSubjectPaths.event) {
                    url = this.sameSubjectPaths.event;
                    sameSubjectPathsReal = true;
                } else if (type == 'merchant' && this.sameSubjectPaths.home) {
                    url = this.sameSubjectPaths.home;
                    sameSubjectPathsReal = true;
                } else if (type == 'dynamic' && this.sameSubjectPaths.news) {
                    url = this.sameSubjectPaths.news;
                    sameSubjectPathsReal = true;
                } else if (type == 'pushLive' && this.sameSubjectPaths.live) {
                    url = this.sameSubjectPaths.live;
                    sameSubjectPathsReal = true;
                } else if (type == 'pullLive' && this.sameSubjectPaths.live) {
                    url = this.sameSubjectPaths.live;
                    sameSubjectPathsReal = true;
                }
            }
        }
        if (shareType === 'clerkShop') {
            url = MINI_PROGRAMMER_URL[type] || MINIMERCHANT[shareType]
        }


        // 屁股插入batchId
        console.warn('3.0 ----- 获取batchID', batchId)
        if (batchId) {
            url = url + "?batchId=" + batchId
        } else {
            url = this.pacNoBatchIdkUrl({ defaultUrl: url, type: type, batchShare: batchShare })
        }
        console.warn('3. 分享的url:', url)

        let thumbImage = this.merchantImgUrl || image
        if (!this.merchantImgUrl && !image) {
            Toast.show('没有获取到必要的图片, 替换默认图片', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            thumbImage = 'https://gimg2.baidu.com/image_search/src=http%3A%2F%2Fm.tta.cn%2Ftbimg%2Fimg02%2Fbao%2Fuploaded%2Fi3%2F3743861147%2FO1CN011KLMl5fLEPTPmeC_%21%213743861147.jpg&refer=http%3A%2F%2Fm.tta.cn&app=2002&size=f9999,10000&q=a80&n=0&g=0n&fmt=jpeg?sec=1634032869&t=c3b291a26589600d14006e9be6408cba'
            // this.props.cancle && this.props.cancle()
            // return
        }


        // this.wxMinId = data.mpId;
        // this.sameSubject = data.sameSubject;
        // 判断是同一主体的且是独立小程序的分享独立小程序
        const finalWxMinId = MINI_PROGRAMMER_URL[type] ? wxMinId : IndustryConstant.wxMinAppIdMerchant
        console.warn(finalWxMinId)
        this.setState({
            title: titleString,
            description: tempDescriptionString,
            thumbImage: thumbImage,
            wxMinId: finalWxMinId,
            standWxMinId: this.sameSubject && this.sameSubject == 1 && this.wxMinId && this.wxMinId != wxMinId && sameSubjectPathsReal ? this.wxMinId : '',
            webpageUrl: url
        }, () => {
            this.shareContentToWx({ ...this.state, ...this.props, wxMinId: finalWxMinId })
            this.props.onPressShareSuccess && this.props.onPressShareSuccess()
            this.collectShareData()
        })
    }
    // 4 如果获取batchId失败，就按照老方法直接进行url的拼接
    pacNoBatchIdkUrl = ({ defaultUrl, type, batchShare }) => {
        const { data, titleString, descriptionString, imgUrl, merchantCode, activityType, eventCode, extraData, userId } = this.props
        let { shareType } = this.state
        let currentUserId = userId ? userId : api.d.user ? api.d.user.id : ''
        let url = defaultUrl
        let clerkCodeUrl = shareType === 'Friend' ? `&clerk_code=${this.userCode}` : `&clerkCode=${this.userCode}`
        // 1. 公用需要的参数
        url += `?higherLevelCode=${api.d.user.code}&batchShare=${batchShare}&installApp=true`
        switch (type) {
            case 'estateProject': case 'shopProduct':
                let eventCodeUrl = shareType === 'Friend' ? `&code=${eventCode}&activityType=${activityType}$eventCode=${eventCode}` : `$eventCode=${eventCode}`
                url += eventCodeUrl
                url += clerkCodeUrl
                break
            case 'layout':
                let layoutUrl = `&id=${extraData.id}&eventCode=${eventCode}`
                url += layoutUrl
                url += clerkCodeUrl
                break
            case 'clerk':
                const { id, extendId, cover } = extraData
                const { titleString, descriptionString, imgUrl } = this.props
                const cardIdUrl = shareType === 'Friend' ? `&workerId=${id}` : `&cardId=${id}`
                url += `&shareId=${extendId}&userId=${userId}&title=${titleString}&content=${descriptionString}&extendId=${extendId}&shareType=merchant_clerk_shop`
                url += clerkCodeUrl
                url += cardIdUrl
                if (cover == 1) {
                    url += `&cover=phone`
                }
                break
            case 'pushLive':
                const { code } = data
                url += `&roomId=${extraData.roomId}&channelCode=${code}&merchantCode=${code}`
                url += clerkCodeUrl
                break
            case 'pullLive':
                const { merchantCode, channelCode } = data
                url += `&roomId=${extraData.roomId}&channelCode=${channelCode}&merchantCode=${merchantCode}`
                url += clerkCodeUrl
                break
            default:
                url += `&shareType=${type}&userId=${currentUserId}&merchantCode=${merchantCode}`
                url += clerkCodeUrl
                break
        }
        return url
    }
    // 4.1 分享 - 设置封面(如果要分享到微信好友就要获取封面)
    shareMerchantView = () => {
        this.merchantImgUrl = null
        if (this.clerkView) {
            return captureRef(this.clerkView, {
                format: "png",
                quality: 0.8,
                result: "tmpfile",
                width: 200,
                height: 160,
                snapshotContentContainer: false,
            })
        } else {
            return new Promise((resolve, reject) => {
                reject('不需要封面')
            })
        }
    }
    // 5 collect share statistics
    collectShareData = () => {
        /* clerk/merchant/live/goods/news
        ** clerk——estate、merchant——pushLive、pullLive——shopProduct、estateProject、layout */
        let { type, merchantCode, userId } = this.props
        let shareType = this.judgeShareType(type)
        let currentUserId = userId || api.d.user.id || ''
        let batchShare = util.getBatchShare({ userId: currentUserId })
        if (shareType === '') return
        let erterParams = this.judgeShareParams(shareType)
        let params = {
            shareType: shareType,
            ...erterParams
        }
        params.higherLevelCode = api.d.user && api.d.user.code ? api.d.user.code : ""
        params.clerkUserCode = this.userCode
        params.batchShare = batchShare
        console.log('4. 分享采集数据的参数：', params)
        getCollectShareData(params)
    }
    // 5.1 get shareType
    judgeShareType = (type) => {
        let shareType = 'clerk'
        const shareTypeArray = [
            {
                shareType: 'clerk',
                redFruits: ['clerk']
            }, {
                shareType: 'merchant',
                redFruits: ['estate', 'merchant']
            }, {
                shareType: 'live',
                redFruits: ['pullLive', 'pushLive']
            }, {
                shareType: 'goods',
                redFruits: ['shopProduct', 'estateProject', 'layout']
            }, {
                shareType: 'news',
                redFruits: ['dynamic']
            }
        ]
        function judge(type) {
            return shareTypeArray.filter(e => e.redFruits.includes(type))
        }
        shareType = judge(type).length > 0 ? judge(type)[0].shareType : ''
        return shareType
    }
    // 5.2 get params by shareType
    judgeShareParams = (shareType) => {
        const { merchantCode, eventCode, extraData, data } = this.props
        const packParams = [
            {
                name: 'clerk',
                params: {
                    clerkId: extraData.id,
                    merchantCode: extraData.codeString || '',
                    extendId: extraData.extendId || ''
                }
            }, {
                name: 'merchant',
                params: {
                    merchantCode: merchantCode,
                }
            }, {
                name: 'live',
                params: {
                    merchantCode: extraData.merchantCode
                }
            }, {
                name: 'goods',
                params: {
                    eventCode: eventCode,
                    productCode: data.product ? data.product.code : null,
                    merchantCode: data.merchant ? data.merchant.code : data.storeCode ? data.storeCode : null
                }
            }, {
                name: 'news',
                params: {
                    merchantCode: extraData.merchantCode,
                    newsId: data.id
                }
            }
        ]
        function openParams(shareType) {
            return packParams.filter(f => f.name === shareType)
        }
        return openParams(shareType)[0].params
    }
}
