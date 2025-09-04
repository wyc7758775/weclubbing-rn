import React  from 'react'
import {
    View, Image, DeviceEventEmitter,
    Platform, StatusBar
} from 'react-native'
import Toast from "react-native-root-toast"

import Display from "../core/Display"
import NavView from "../core/NavView"
import { comStyle, screenW, indexStyle } from "./styles/comStyle"
import util from "../core/util"
import styles from "../core/styles"
import api from "../core/api"
import CStatusBar from "./component/CstatusBar"
import CSwiper from "./component/CSwiper"

import Heading from "./renders/Heading"
import ButtonSupplyOfGood from './renders/ButtonSupplyOfGood'
import RealEstateProject from "./renders/RealEstateProject"
import ButtonGoodList from "./renders/ButtonGoodList"
import EstateFolds from "./renders/EstateFolds"
import ButtonLinkMan from './renders/ButtonLinkMan'
import MerchantNews from "../merchantNews/MerchantNews";
import MultiView from "../component/multiview";

import MerchantPastDuePopupTips from "../merchantCheckin/MerchantPastDuePopupTips"
import CFavoriteIcon from "./component/CFavoriteIcon"
import CTitle from "./component/CTitle"
import CScrollFrame from './component/CScrollFrame'
import ShareModule from '../component/shareModule'
import radar from "../component/radar"
import constant from "../core/constant";
import {addToMyCollect} from "../pages/myFavorite/assets/apis";
import PartnerCountItem from "../MerchantHomePage/PartnerCountItem";

import MerchantTypePermission from '../core/util/MerchantTypePermission'
import checkinApi from '../merchantCheckin/services/checkinApi'

export default class RealEstate extends NavView {
    constructor(props) {
        super(props)
        // @userId 必传，用于判断是否是该店成员 —— @code 必传, 商家code
        const { userId = '', code = '', merchantInfo = null, allowUnfollow = false, scene = '', sceneDT = '0', userCode = '' } = this.props.navigation ? this.props.navigation.state.params : props
        this.scene = scene
        this.sceneDT = sceneDT
        this.userCode = userCode
        this.screenW = 300
        this.state = {
            videoUrl: '',
            imgSwiperList: [],
            coverStatus: 'loading',
            loadingStatus: 'loading',
            headIndicate: 0,
            userId,
            code,
            currentSwiperIndex: 1,
            isLive: 0, // 0：未直播 1：正在直播
            HeadingInfo: {}, // 商家基本信息
            projectData: [], // 房地产主页房产项目列表
            isFocus: false,
            merchantData: null,
            shareShowMerchant: false,
            phoneList: [],
            channelHeadImg: '', // 项目联系人头像
            merchantInfo,
            isChannel: 0,
            allowUnfollow,
            currentMerchantStatusData: {}, // 当前企业状态
            isLiveStatus: false, // 是否是从直播页面过来的
            // 2. 分享咨询
            shareData: null, // 分享自诩的数据
            shareShow: false,
            isRefreshing: true,
            image: 0,
            // 3. 可以移动的联系人
            isAbleMove: true,
            // 4. 收藏参数
            addCollectParams: {
                contentCode:  merchantInfo && merchantInfo.merchant && merchantInfo.merchant.code && code,
                type: 'company'
            },
            //是否购买会员系统
            bMerchantHaveBuyVip:false,
        }
    }
    componentDidMount() {
        this.apiInit()
        let startTimestamp = new Date().getTime()
        this.radarCollect(startTimestamp)
    }
    componentWillUnmount() {
        radar.cancelRadarCollect()
        radar.routingRecordRemove();
    }

    radarCollect = (startTimestamp) => {
        const { code } = this.state
        if (code && code != '' && startTimestamp && api.d.user && api.d.user.id) {
            if (RadarJumpRoutingRecord == 'clerk' && RadarJumpRoutingRecordCuId != ''){
                this.scene = RadarJumpRoutingRecord;
                this.sceneDT = RadarJumpRoutingRecordCuId;
            }
            let currentTimestamp = new Date().getTime();
            let params = {};
            params.merchantCode = code;
            params.userId = api.d.user ? api.d.user.id: '',
            params.scene = this.scene != '' ? this.scene + code : 'APP' + code;
            params.sceneDT = this.sceneDT;
            params.pageDescribe = '商家主页';
            params.progress = 100;
            params.visitor = 'app'+currentTimestamp+'abc', //游客标识：客户端+一串时间戳+随机字符串 例如：app2937489757987abc
            params.higherLevelCode = this.userCode;
            radar.getOfCurrentRadar('merchant', params, startTimestamp)
        }
    }
    _onLayout = (e) => {
        let { height } = e.nativeEvent.layout
        this.screenH = height
    }

    fillerInfo = () => {
        const { merchantInfo, code } = this.state
        try {
            if (merchantInfo) {
                const { name, tagName, headimg, intro, channel, ultimate, certified, merchantType, merchantTypeStatus } = merchantInfo.merchant
                const HeadingInfo = {
                    name, tagName, headimg, intro, attentionNum: 999, isChannel: channel || 0, ultimate, certified, merchantType, merchantTypeStatus
                }
                // 1. 判断进来的大佬是否已经关注了该企业了
                let isFocus = merchantInfo.merchant.isFavorites ? (merchantInfo.merchant.isFavorites === 0 ? false : true) : false
                // 2. 收集企业的手机号 和头像
                let phoneList = []
                let arr = merchantInfo.merchant && merchantInfo.merchant.phone ? merchantInfo.merchant.phone.split(',') : []
                for (let i = 0; i < arr.length; i++) {
                    let item = arr[i];
                    if (item.length > 0) {
                        phoneList.push(item);
                    }
                }
                // 3. 轮播图
                let imgSwiperList = merchantInfo.merchant.albumBg ? merchantInfo.merchant.albumBg : (merchantInfo.merchant.bgUrls && merchantInfo.merchant.bgUrls.length > 0) ? merchantInfo.merchant.bgUrls : []
                // 4. 判断惬意是否是品牌厂家，如果是就存在进入货源列表的入口
                let isChannel = channel || 0
                // 4. 判断是否应该出现海报的分享按钮
                let bottomArray = ['微信', '朋友圈', '链接', '短信']
                let fastPageParams = {
                    storeCode: code,
                    index: 1,
                    limit: 1
                }
                // this.setState({
                //     bottomArray: bottomArray
                // })
                api.eventFastPage(fastPageParams, (status, resultCode, message, data) => {
                    if (data && data.list.length > 0) {
                        bottomArray.push('海报')
                    }
                    this.setState({
                        bottomArray: bottomArray
                    })
                })

                this.setState({
                    HeadingInfo,
                    merchantData: merchantInfo.merchant,
                    isFocus,
                    phoneList,
                    imgSwiperList,
                    coverStatus: 'content',
                    loadingStatus: 'content',
                    isRefreshing: false,
                    isChannel,
                    channelHeadImg: headimg
                 })
            } else {
                let paramsMerchantInfo = {
                    merchantCode: code
                }
                if (api.d.user) paramsMerchantInfo.userId = api.d.user.id
                this.refArr && this.refArr.load()
                api.merchantInfoEvent(paramsMerchantInfo, (status, resultCode, message, data) => {
                    if (data) {
                        this.setState({
                            merchantInfo: data,
                            isRefreshing: false
                        }, () => {
                            this.fillerInfo()

                        })
                    }
                })
            }
        } catch (err) {
        }

    }
    // apis
    apiInit = (type) => {
        const { code } = this.state
        if (type && type === 'isRefresh') {
            this.setState({
                merchantInfo: null
            }, () => {
                this.fillerInfo()
            })
        } else {
            this.fillerInfo()
        }
        api.bizUserMerchantVisit(code)
        api.merchantStatus(code, (status, resultCode, message, data) => {
            if (data) {
                let isLive = data.live
                this.setState({
                    isLive: isLive,
                    isRefreshing: false,
                    currentMerchantStatusData: data
                })
            }
        })
        checkinApi.merchantHavePayServiceList({merchantCode:code},
            (status, resultCode, message, data)=>{
                let isBuy = false;
                if (data && data.length) {
                    for (let i = 0; i < data.length; i++) {
                        if (data[i].serviceCode == 'merchant.vip.system') {
                            isBuy = true;
                        }
                    }
                }
                this.setState({bMerchantHaveBuyVip:isBuy});
            });
    }
    apiAddToMyCollect = () => {
        const { addCollectParams } = this.state
        addToMyCollect(addCollectParams, (status, resultCode, message, data) => {
            this.setState({isFocus: true})
            Toast.show('收藏成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        })
    }
    apiIsFavorite = () => {
        // 暂时只能爱心，不能取消爱心，现在也没有取消爱心的入口
        const { merchantData, isFocus } = this.state
        if (merchantData) {
            if (isFocus) {
                Toast.show('已收藏', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
                return
            }
            this.apiAddToMyCollect()
        }
    }

    addStoreFavoritesError = () => {
        if (this.state.isFocus) {
            this.setState({ isFocus: false })
            Toast.show('取消失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        } else {
            this.setState({ isFocus: true })
            Toast.show('关注失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }
    }
    // data active
    // 状态栏随着滑动变色 - 待处理
    _onScroll = (event) => {
        let startTime = '1' // 一开始的时间
        let currentOffsetY = event.nativeEvent.contentOffset.y
        let color = "#ffffff"
        let bgColor = "#ffffff"
        let trans = "00"
        let num = 0
        let opacity = 0
        if (currentOffsetY < this.screenW * 2 / 3) {
            num = parseInt(currentOffsetY / (this.screenW * 2 / 3) * 256)
            opacity = num / 255
            if (num > 0) {
                trans = "" + (parseInt(num / 16)).toString(16) + "" + (num % 16).toString(16)
            }
            bgColor = "#ffffff"
        } else {
            trans = "ff"
            opacity = 1
            bgColor = "#323232"
        }
        color = color + trans

        let index = 0
        if (currentOffsetY >= this.layoutDetailiY) {
            index = 1
        }
        // 触发加载更多资讯item
        let height = event.nativeEvent.layoutMeasurement.height
        let contentHeight = event.nativeEvent.contentSize.height
        if (this.refArr && this.refArr.loadMore) {
            let objPage = this.refArr
            if (!objPage.isLoadMore && objPage.more) {
                if (currentOffsetY + height >= contentHeight - 20) {
                    objPage.loadMore()
                }
            }
        }

        this.setState({ headIndicate: index, titleOpacity: opacity, titleBgColor: color, statusBgColor: bgColor,isWhite:bgColor == '#ffffff' })
    }

    _onRefresh = () => {
        if (this.state.isRefreshing) {
            return
        }
        this.apiInit('isRefresh')
    }
    onSwiperIndexChanged = (index) => {
        this.setState({ curSwiperIndex: index + 1 })
    }
    switchMenusItem = (index) => {
        if (this.scrollView) {
            if (Platform.OS === 'android') {
                this.scrollView.scrollTo({ x: 0, y: index * Number(this.layoutDetailiY) + Display.w1(250), animated: true }, () => {
                    this.setState({ headIndicate: index })
                })
            } else {
                this.scrollView.scrollToPosition(0, index * Number(this.layoutDetailiY) + Display.w1(250))
                this.scrollTimer && clearTimeout(this.scrollTimer)
                this.scrollTimer = setTimeout(() => {
                    this.setState({ headIndicate: index })
                }, 500)
            }
        }
    }
    // 分享企业主页
    handleShare = () => {
        const { merchantData } = this.state
        let swiperList = merchantData && merchantData.albumBg ? merchantData.albumBg : []
        let bgUrl = merchantData.bgUrls ? merchantData.bgUrls[0] : ''
        let shareImage = swiperList.length > 0 ? swiperList[0] : bgUrl
        if (!shareImage || (shareImage && shareImage.length == 0)) {
            Toast.show('没有可分享的图片', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return;
        }

        if (merchantData && merchantData.status && merchantData.status == 1 && merchantData.hidden !== 1) {
            this.shareProductMerchant();
        }else {
            Toast.show('企业状态异常，无法分享', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
    }
    shareProductMerchant = () => {
        // 只分享精简版
        const { merchantData } = this.state
        if (merchantData && merchantData.status && merchantData.status === 1) {
            this.setState({ shareShowMerchant: true })
        } else {
            let statusString = util.getMerchantStatusString(this.state.data)
            if (statusString) {
                Toast.show(statusString + '，暂不支持分享', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            }
        }
    }
    shareProduct = (data) => {
        this.setState({ shareShow: !this.state.shareShow, shareData: data });
    }
    handleSwitchType = (item) => {
        this.setState({
            currentStatusIndex: item
        })
    }
    // router
    navGoodList = () => {
        const { code } = this.state
        DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'RealEstateGoodList', options: { code: code } })
    }
    navProductList = () => {
        const { code } = this.state
        DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'ProductListByRealEstate', options: { code: code } })
    }
    navLike = () => {
        const { currentMerchantStatusData, merchantInfo, isLiveStatus, code } = this.state
        if (isLiveStatus) {
            this.exitView()
        }
        let statusObj = {
            isPrivate: currentMerchantStatusData.isPrivate,
            password: currentMerchantStatusData.password,
            scene:'merchant',
            sceneDT:code
        }
        let data = Object.assign(statusObj, merchantInfo.merchant)
        util.QueryEnterpriseLiveBroadcastList(data, 0)
    }

    isNavSupplyAble = () => {
        const { merchantInfo } = this.state
        let status =  merchantInfo && merchantInfo.merchant && api.d.user && (MerchantTypePermission.isMerchantStatusAble(merchantInfo.merchant.merchantTypeStatus) && MerchantTypePermission.isMerchantStatusAble(api.d.user.merchantTypeStatus))
        return status
    }
    isCurrentMerchantType = () => {
        const { merchantInfo } = this.state
        let status =  merchantInfo && MerchantTypePermission.isCurrentMerchantType(merchantInfo.merchant.merchantType)
        return status
    }

    shareShowMerchantView = () => {
        const { code, merchantData, userId, shareShowMerchant, merchantInfo, bottomArray } = this.state
        let merchantName = merchantData ? merchantData.name : "企业名称"
        let swiperList = merchantData && merchantData.albumBg ? merchantData.albumBg : []
        let bgUrl = merchantData.bgUrls ? merchantData.bgUrls[0] : ''
        let shareImage = bgUrl
        if (shareImage === "") {
            if (swiperList.length > 0) {
                shareImage = swiperList[0]
            }
        }
        if (this.state.shareImage) {
            shareImage = this.state.shareImage
        }
        let staff = -1;
        if (merchantData && merchantData.role != null && merchantData.role != undefined) {
            staff = merchantData.role;
        }
        console.warn('bottomArray:', bottomArray)
        if (shareShowMerchant && code) {
            return (
                <ShareModule
                    titleString={merchantName}
                    descriptionString={'企业详情'}
                    merchantCode={code}
                    imgUrl={shareImage}
                    isShow={shareShowMerchant}
                    userId={userId}
                    height={this.screenH}
                    type={'estate'}
                    goBackKey={'RealEstate'}
                    data={merchantData}
                    isStaff={staff}
                    bottomArray={bottomArray}
                    cancle={() => this.setState({ shareShowMerchant: false })} />
            )
        }
    }
    pointLineView = () => {
        return (
            <View onLayout={event => { this.layoutDetailiY = event.nativeEvent.layout.y }} style={{ backgroundColor: "#f6f6f6", height: Display.w1(10) }} />
        )
    }
    favoriteIconView = () => {
        return <CFavoriteIcon statusBgColor={this.state.statusBgColor} isFocus={this.state.isFocus} onPress={this.apiIsFavorite} />
    }
    mainContentView = () => {
        let { imgSwiperList, HeadingInfo, currentSwiperIndex, code, isLive, projectData, userId, isChannel, merchantInfo, bMerchantHaveBuyVip } = this.state
        return (
            <React.Fragment>
                <CSwiper
                    absoluteTop={screenW - Display.w1(80)}
                    imageData={imgSwiperList}
                    currentSwiperIndex={currentSwiperIndex}
                    handleSwitchType={this.handleSwitchType}
                    currentStatusIndex={'图片'} />
                <View style={[comStyle.flexColumnCenter, indexStyle.headingBox, comStyle.container]}>
                    {/* 头部信息 */}
                    <Heading code={code} data={HeadingInfo} isBuyVip={bMerchantHaveBuyVip} isLive={isLive} navRouter={this.navLike} />
                    {/* 旗下精英数量 */}
                    <PartnerCountItem data={merchantInfo ? merchantInfo.merchant:null} isPartner={merchantInfo ? merchantInfo.role:-1}/>
                    {/* 进入货源列表： 登录账户和查看的商家都是需要是品牌厂家的身份 */}
                    {this.isNavSupplyAble() && this.isCurrentMerchantType() ? <ButtonSupplyOfGood navRouter={this.navProductList} /> : null}
                    {/*  房产项目 和 项目周边 和 跳转房产商品详情按钮 */}
                    <RealEstateProject code={code} projectData={projectData} isChannel={this.isNavSupplyAble() && this.isCurrentMerchantType()} />
                    {/*  商品列表  */}
                    <ButtonGoodList navRouter={this.navGoodList} />
                    {/*  楼市资料  */}
                    <EstateFolds merchantCode={code} />
                    {/*  最新资讯  */}
                    {this.pointLineView()}
                    <React.Fragment>
                        <CTitle name={'动态'} />
                        <View style={[comStyle.container, comStyle.flexRowCenter, {width: Display.w1(343)}]}>
                            <MerchantNews
                                itemMarginLeft={0}
                                code={code}
                                scene={'merchant'}
                                sceneDT={code}
                                userId={userId}
                                ref={(ref) => { this.refArr = ref }}
                                bShow={true}
                                // onPressRefresh={(isRefreshing) => { this.setState({ isRefreshing: isRefreshing }) }}
                                onPressShare={this.shareProduct}
                                // onPressSetStatus={(status) => { this.setState({ loadingStatus: status }) }}
                            />
                        </View>
                    </React.Fragment>
                </View>
            </React.Fragment>
        )
    }
    renderView = () => {
        let {  phoneList, channelHeadImg, isRefreshing, isAbleMove } = this.state
        return (
            <React.Fragment>
                {/* 主要信息内容 */}
                <CScrollFrame
                    onRefresh={this._onRefresh}
                    childView={this.mainContentView}
                    onScroll={this._onScroll}
                    isRefreshing={isRefreshing}
                    refScrollView={(scrollView) => { this.scrollView = scrollView }} />
                {/* bar状态 */}
                <CStatusBar
                    titleBgColor={this.state.titleBgColor}
                    statusBgColor={this.state.statusBgColor}
                    headIndicate={this.state.headIndicate}
                    titleOpacity={this.state.titleOpacity}
                    extraView={this.favoriteIconView}
                    menusList={['房产项目', '动态']}
                    switchItem={this.switchMenusItem}
                    handleShare={this.handleShare} />
                {this.shareShowMerchantView()}
                <ButtonLinkMan phoneList={phoneList} imgUrl={channelHeadImg} screenH={this.screenH} isAbleMove={isAbleMove}/>
            </React.Fragment>
        )
    }
    render() {
        let { merchantData, code } = this.state
        return (
            <View onLayout={this._onLayout} style={[comStyle.container]}>
                {
                    merchantData && merchantData.status !== undefined && merchantData.status !== null && api.d.user && api.d.user.merchantCode == code ?
                        <MerchantPastDuePopupTips merchantData={merchantData} />
                        : null
                }
                {
                    this.state.coverStatus === 'loading' ?
                        <Image style={[styles.absolute, { resizeMode: "stretch", width: constant.WINDOW.width, height: constant.WINDOW.height }]} source={require("../img/empty/merchantEmpty.png")}></Image> :
                        <MultiView initHint={'500'} status={this.state.loadingStatus} renderContentView={this.renderView} />
                }
            </View>
        )
    }
}
