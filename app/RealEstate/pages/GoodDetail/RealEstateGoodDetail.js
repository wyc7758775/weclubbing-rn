import React from 'react'
import {
    View, StyleSheet, ScrollView, Platform, Image, DeviceEventEmitter, StatusBar
} from 'react-native'

import {connect} from "react-redux";

import { comStyle, screenW,  } from "../../styles/comStyle"
import Display from "../../../core/Display"
import NavView from "../../../core/NavView"
import CGoodBottomButton from '../../component/CGoodBottomButton'
import util from "../../../core/util"
import api from "../../../core/api"
import CStatusBar from "../../component/CstatusBar"
import constant from "../../../core/constant"
import ShoppingCartEnterIcon from "../../../shoppingcart/ShoppingCartEnterIcon"
const iphoneXBottom = util.iphoneBottomHeight()
import GoodPriceInfo from './renders/GoodPriceInfo'
import ProjectDetail from './renders/ProjectDetail'
import LayoutPreList from "../../renders/LayoutPreList"
import styles from "../../../core/styles"
import CSwiper from "../../component/CSwiper"
import Toast from "react-native-root-toast"
import MapAround from "../../renders/MapAround"
import MultiView from "../../../component/multiview"
import PayPasswordPopup from "../../../component/PayPasswordPopup";
import PayPasswordErrorPopup from "../../../component/PayPasswordErrorPopup";
import PayInput from './renders/PayInput'
import {arrayByFillerString, isHasVideo} from '../../assets/util'
import ButtonLinkMan from "../../renders/ButtonLinkMan";
import ButtonNavNew from '../../renders/ButtonNavNew'
import radar
    from "../../../component/radar";
import ShareModule from "../../../component/shareModule"
import {addToMyCollect} from "../../../pages/myFavorite/assets/apis";
const TOASTMESSAGE = { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM }

class RealEstateGoodDetail extends NavView {
    constructor(props) {
        super(props)
        this.goBackKey = null
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key) {
            this.goBackKey = this.props.navigation.state.params.go_back_key
        }

        this.scene = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.scene) {
            this.scene = this.props.navigation.state.params.scene;
        }

        this.sceneDT = '0';
        if (this.props.navigation.state.params && this.props.navigation.state.params.sceneDT) {
            this.sceneDT = this.props.navigation.state.params.sceneDT;
        }

        const {
            eventCode = '', // 必传
            typeCode = '',  // 省略
            clerk_code = null,
            isMerchant = false, isMineClerk = false, parentUserId = null
        } = this.props.navigation ? this.props.navigation.state.params : props
        this.state = {
            status: 'loading',
            coverStatus: 'loading',
            headIndicate: 0,
            topScreenW: 300,
            currentSwiperIndex: 1,
            currentStatusIndex: 'VR看房',
            goodInfoData: null, // 当前商品详情
            eventCode: eventCode, // 当前商品的code
            typeCode: typeCode, // 当前商品类别
            isShowBottom: false,
            menusArray: null, // 轮播图默认
            phoneList: [],
            channelHeadImg: '',
            isShowLinkMan: true, // 是否显示项目联系人按钮
            // 房产项目列表展示相关
            tempSurrounding: [],
            longitude: 116.374328,
            latitude: 39.908491,
            linkManInfo: null,
            estateUnitInfos: null,
            clerk_code: clerk_code, // 内部活动必传
            // 分享参数
            shareRewardShow: false,
            isMerchant: isMerchant, // 是否是从企业跳转过来的？
            isMineClerk: isMineClerk, // 是否是自己的名片
            parentUserId: parentUserId, // 上级的userID
            isStaff: -1, // 不知道啥用
            shareType: 'shareBuy', // 分享类别: @shareBuy @shareReward
            videoUrl: '', // 视频地址
            panoramicUrl: '', // VR图
            // 提交订单数据
            price: 99999999,
            linkman: api.d.user && api.d.user.nickname ? api.d.user.nickname : '',
            phone: api.d.user && api.d.user.phone ? api.d.user.phone : '',
            // 收藏传参
            addCollectParams: {
                contentCode:  eventCode,
                type: 'event'
            },
            isCollection: false
        }

        //输入完密码后重新获取优惠券
        this.reloadCouponAfterPsw = false;
    }

    componentDidMount() {

        this.apiGetGoodDetail()
    }

    componentWillUnmount() {
        if (this.goBackKey) {
            this.props.navigation.goBack(this.goBackKey)
        }
        this.scrollTimer && clearTimeout(this.scrollTimer)
        this.pauseVideo()
        radar.cancelRadarCollect();
        radar.routingRecordRemove();
    }

    radarCollect = (startTimestamp) => {
        const { goodInfoData } = this.state
        if (this.state.eventCode && startTimestamp  && api.d.user && api.d.user.id){
            if (RadarJumpRoutingRecord == 'clerk' && RadarJumpRoutingRecordCuId != ''){
                this.scene = RadarJumpRoutingRecord;
                this.sceneDT = RadarJumpRoutingRecordCuId;
            }

            let currentTimestamp = new Date().getTime();
            let merchantCode = goodInfoData && goodInfoData.merchant && goodInfoData.merchant.code ? goodInfoData.merchant.code : '';
            let params = {};
            params.eventCode = this.state.eventCode;
            params.productCode = goodInfoData && goodInfoData.productCode ? goodInfoData.productCode:''; //货源
            params.merchantCode = merchantCode;
            params.scene = this.scene != '' ? this.scene + merchantCode : 'APP' + merchantCode;
            params.sceneDT = this.sceneDT;
            params.visitor = 'app'+currentTimestamp+'abc', //游客标识：客户端+一串时间戳+随机字符串 例如：app2937489757987abc
            params.pageDescribe = '商品详情';
            params.progress = 1;
            params.higherLevelCode = goodInfoData && goodInfoData.userCode ? goodInfoData.userCode : ''; //邀请人的userCode
            radar.getOfCurrentRadar('goods', params, startTimestamp);
        }
    }

    fitterInfo = (data) => {
        try {
            // 1. 轮播图数据
            let resVideOrImgList = isHasVideo(data.product.fileJson)
            let menusArray = []
            let panoramicUrl =  data.product.orderRealEstateAttach.panoramicUrl
            let estatePanoramicUrl = data.product.orderRealEstateAttach.coverImg
            if (panoramicUrl) {
                menusArray.push('VR看房')
            }
            if (resVideOrImgList.videoUrl) {
                menusArray.push('视频')
            }
            if (resVideOrImgList.imgSwiperList.length > 0) {
                menusArray.push('图片')
            }
            // 2. 价格
            let price = data.onshelf && data.onshelf.onshelfSkus && data.onshelf.onshelfSkus.length > 0 ? data.onshelf.onshelfSkus[0].price : 'NaN'
            console.log('价格：', price)
            // 3. 联系人信息
            let phoneList = []
            let arr = data.merchant.phone? data.merchant.phone.split(','): []
            for (let i = 0; i < arr.length; i++) {
                let item = arr[i]
                if (item.length > 0) {
                    phoneList.push(item)
                }
            }
            let channelHeadImg = data.merchant && data.merchant.headimg? data.merchant.headimg: ''
            // 4. 周边情况
            let tempSurrounding = arrayByFillerString(data.product.orderRealEstateAttach.estateSurroundingInfos[0].title)
            let latitude = data.product.orderRealEstateAttach.lat || ''
            let longitude = data.product.orderRealEstateAttach.lng || ''
            // 5. 是否已经收藏了
            let isFavorites = data.isFavorites === 1 && true
            this.setState({
                videoUrl: resVideOrImgList.videoUrl,
                imgSwiperList: resVideOrImgList.imgSwiperList,
                HeadingInfo: data.merchant,
                menusArray: menusArray,
                panoramicUrl: panoramicUrl ? panoramicUrl : '',
                estatePanoramicUrl: estatePanoramicUrl ? estatePanoramicUrl : '',
                price: price,
                currentStatusIndex: menusArray[0],
                phoneList: phoneList,
                channelHeadImg: channelHeadImg,
                tempSurrounding: tempSurrounding,
                latitude: Number(latitude),
                longitude: Number(longitude),
                isCollection: isFavorites
            })
        } catch (err) {
            console.log(err)
        }

    }
    render() {
        return (
            <View style={[comStyle.container, { marginBottom: iphoneXBottom }]}>
                {
                    this.state.coverStatus === 'loading' ?
                        <Image style={[styles.absolute, { resizeMode: "stretch", width: constant.WINDOW.width, height: constant.WINDOW.height }]} source={require("../../../img/empty/productEmpty.png")}></Image> :
                        <MultiView initHint={'500'} status={this.state.status} renderContentView={this.renderContentView} />
                }
                { this.state.isShowBottom? this.bottomView(): null}
            </View>
        )
    }
    renderContentView = () => {
        let {
            goodInfoData,
            shareRewardShow,
            phoneList,
            channelHeadImg,
            isShowLinkMan
        } = this.state

        let merchantName = goodInfoData && goodInfoData.merchant && goodInfoData.merchant.name ? goodInfoData.merchant.name : '';

        return (
            <View style={comStyle.container}>
                {/*{主要信息}*/}
                { this.mainInfoView() }
                {/* bar状态 */}
                <CStatusBar
                    titleBgColor={this.state.titleBgColor}
                    statusBgColor={this.state.statusBgColor}
                    headIndicate={this.state.headIndicate}
                    titleOpacity={this.state.titleOpacity}
                    isWhite={this.state.isWhite}
                    // extraView={this.ShoppingCartView} 购物车暂时不需要
                    menusList={['商品详情', '支付']}
                    handleShare={this.handleShare}
                    switchItem={this.switchMenusItem}
                />
                {/* 分享弹窗 @shareBuy @shareReward */}
                {
                    shareRewardShow && goodInfoData && goodInfoData.code && goodInfoData.merchant ?
                        this.shareView() : null
                }
                {
                    // 项目联系人
                    phoneList.length > 0 && isShowLinkMan ? <ButtonLinkMan phoneList={phoneList} imgUrl={channelHeadImg} />: null
                }
                <View style={[styles.absolute, {width: constant.WINDOW.width}]}>
                    <PayPasswordPopup
                        ref={(ref) => {
                            this.passwordPopup = ref;
                        }}
                        onPressSetState={(state) => {
                            this.setState({status: state})
                        }}
                        cancelInputFunc={()=>{
                            if (this.reloadCouponAfterPsw) {
                                this.reloadCouponAfterPsw = false;
                                //重新获取优惠券
                                this.getCoupon();
                            }
                        }}
                        onPressCheckPinSuccess={this.submitPay}
                        onPressPswErr={this.showPswErrPopup}
                        payType={'向掌创人生平台'+ merchantName +'商家购买支付'}
                        scenesRouteName={'RealEstateGoodDetail'}
                    />
                </View>
                <View style={[styles.absolute, {width: constant.WINDOW.width}]}>
                    <PayPasswordErrorPopup
                        ref={(ref) => {
                            this.passwordErrorPopup = ref;
                        }}
                        onPressAngain={() => {
                            this.showPswErrPopup();
                            this.passwordPopup.touchOnPress();
                        }}
                        onPressReset={() => {
                            this.showPswErrPopup();
                            this.pauseVideo();
                            this.openView("MineResetPayPassword");
                        }}
                    />
                </View>
            </View>
        )
    }
    mainInfoView = () => {
        let {
            imgSwiperList, currentSwiperIndex, currentStatusIndex, goodInfoData, tempSurrounding, isStaff, isMerchant, parentUserId,
            longitude, latitude, linkManInfo, estateUnitInfos, menusArray, videoUrl, panoramicUrl, estatePanoramicUrl, price,
            isMineClerk
        } = this.state
        return (
            <ScrollView
                onScroll={this._onScroll}
                alwaysBounceVertical={true}
                scrollIndicatorInsets={{ right: 1 }}
                ref={(scrollView) => { this.scrollView = scrollView }}>
                {
                    // 轮播图
                    menusArray ?
                        <CSwiper
                            absoluteTop={(screenW - Display.w1(30))}
                            ref={(c) => { this._carousel = c; }}
                            getVideoRef={(ref) => { this.videoRef = ref }}
                            imageData={imgSwiperList}
                            VideoData={videoUrl}
                            panoramicUrl={panoramicUrl}
                            estatePanoramicUrl={estatePanoramicUrl}
                            currentSwiperIndex={currentSwiperIndex}
                            handleSwitchType={this.handleSwitchType}
                            nav3DHtml={this.nav3DHtml}
                            currentStatusIndex={currentStatusIndex}
                            menusArray={menusArray}
                            isShowMask={false}/> : null
                }
                {
                    // 价格信息
                    goodInfoData ?
                        <GoodPriceInfo
                            parentUserId={parentUserId}
                            isMerchant={isMerchant}
                            isStaff={isStaff}
                            isMineClerk={isMineClerk}
                            data={goodInfoData}
                            handleShare={this.handleShare} /> : null
                }
                {
                    // 项目详情
                    goodInfoData ? <ProjectDetail data={goodInfoData} navRouter={this.navProjectDetail} navProjectFullMap={this.navProjectFullMap} /> : null
                }
                {
                    // 项目周边
                    tempSurrounding.length > 0 ?
                        <View style={[comStyle.flexColumnCenter, curStyles.mapBox]}>
                            <MapAround title={goodInfoData.title} tempSurrounding={tempSurrounding} longitude={longitude} latitude={latitude} />
                        </View> : null
                }
                {
                    // 其他户型导图
                    estateUnitInfos ? <LayoutPreList data={estateUnitInfos} onRouter={this.navLayoutDetail}  CardWidth={'100%'}/> : null
                }
                {/*{*/}
                {/*    // 联系人方式*/}
                {/*    linkManInfo ? <LinkMan data={linkManInfo} /> : null*/}
                {/*}*/}
                {/* 最新咨询 */}
                <ButtonNavNew navRouter={this.navNew}/>
                {this.pointLineView()}
                {/*填写订单*/}
                {
                    this.state.goodInfoData ?
                        <PayInput
                            onRef={(ref) => {
                                this.payInputRef = ref;
                            }}
                            name={'共享合伙人'}
                            placeholderval={'佣金金额'}
                            nameValue={this.state.linkman}
                            phoneValue={this.state.phone}
                            payButton={this.btnBuyBottomView}
                            price={price}
                            data={this.state.goodInfoData}
                            status={this.state.goodInfoData.status !== 1? 'grey': 'normal'}
                            thirdPay={(ref) => {
                                this.thirdPay = ref
                            }}
                            pressOnRefName={(ref) => {
                            }}
                            pressOnRefPhone={(ref) => {
                            }}
                            pressOnChangeNameText={(content) => {
                                this.setState({ linkman: content })
                            }}
                            pressOnChangePhoneText={(content) => {
                                this.setState({ phone: content })
                            }}
                            checkOrderSuccess={this.checkOrderSuccess}
                            checkOrderError={this.checkOrderError}
                            setLoadStatus={(status) => {
                                this.setState({ status: status })
                            }} />
                        :null
                }
            </ScrollView>
        )
    }
    pointLineView = () => {
        return (
            <View onLayout={event => { this.layoutDetailiY = event.nativeEvent.layout.y }} style={{ height: Display.w1(10) }} />
        )
    }
    ShoppingCartView = () => {
        return (
            <ShoppingCartEnterIcon onPause={() => this.pauseVideo()} ref={(ref) => { this.shoppingIcon = ref }} />
        )
    }
    bottomView = () => {
        return (
            <View style={[curStyles.bottomBox, { position: 'absolute'}]}>
                <CGoodBottomButton
                    status={this.state.goodInfoData.status !== 1? 'grey': 'normal'}
                    isCollection={this.state.isCollection}
                    btnCollection={this.btnCollection}
                    btnShoppingCar={this.btnShoppingCar}
                    openMerchant={this.openMerchant}
                    btnBuyBottomView={this.gotoPay}
                    btnChatMessages={this.btnChatMessages} />
            </View>
        )
    }
    shareView = () => {
        const { isMerchant, isMineClerk, parentUserId, goodInfoData, isStaff, shareType, shareRewardShow } = this.state
        let title = goodInfoData.title ? goodInfoData.title : '商品名称'
        let infoContent = goodInfoData.description ? goodInfoData.description : '商品详情'
        let swiperList = []
        if (goodInfoData.fileJson) {
            let file = null
            try {
                file = JSON.parse(goodInfoData.fileJson)
                swiperList = file.illustration
            } catch (err) {
                console.log(err)
            }
        }
        let imageUrl = swiperList && swiperList.length > 0 ? swiperList[0] : null
        return (
            <ShareModule
                titleString={title}
                descriptionString={infoContent}
                imgUrl={imageUrl}
                isShow={shareRewardShow}
                height={this.screenH}
                type={'estateProject'}
                data={goodInfoData}
                bottomArray={[ '海报', '微信', '朋友圈', '链接']}

                isMineClerk={isMineClerk}
                parentUserId={parentUserId}
                isStaff={isStaff}
                eventCode={goodInfoData.code}
                activityType={goodInfoData.typeCode}
                userId={goodInfoData.merchant.userId}
                merchantCode={goodInfoData.merchant.code}
                onPressShareSuccess={this.eventAttend}
                cancle={() =>  this.setState({ shareRewardShow: false })}/>
        )
    }
    // apis
    apiGetGoodDetail = () => {
        let { eventCode } = this.state
        api.getEventProductInfo( eventCode, this.getGoodDetailSuccess, this.getGoodDetailError)

    }
    getGoodDetailSuccess = (status, resultCode, message, data) => {
        // console.warn('商品详情数据：', data)
        if (data) {
            // 1. 联系人信息
            let linkManInfo = {
                userHeadimg: data.merchant.userHeadimg,
                phone: data.merchant.phone,
                userName: data.merchant.userName
            }
            // 2. 判断身份
            let isStaff = -1
            if (api.d.user && api.d.user.merchantCode === data.merchant.code) {
                isStaff = 2
            } else {
                api.d.user && data.merchant.code ?
                    api.clerk_apply_check_status(data.merchant.code, api.d.user.id, (status, resultCode, message, data) => {
                        this.setState({
                            isStaff: data
                        })
                    }) : null
            }
            // 3. 获取数据
            this.fitterInfo(data)
            this.setState({
                goodInfoData: data,
                linkManInfo: linkManInfo,
                estateUnitInfos: data.product.orderRealEstateAttach.estateUnitInfos,
                isStaff: isStaff,
                status: 'content',
                coverStatus: 'content',
                isShowBottom: true
            }, () => {
                console.log('商品详情', this.state.goodInfoData)
            })
            // 记录浏览记录
            if (data.tagCode && data.tagName && data.title && data.code) {
                let params = {};
                params.catalog = data.tagCode;
                params.catalogName = data.tagName;
                params.title = data.title;
                params.eventCode = data.code;
                api.addStoreBrowRecord(params);
            }

            let startTimestamp = new Date().getTime();
            this.radarCollect(startTimestamp);
        }
    }
    getGoodDetailError = (status, resultCode, message, data) => {
        console.log(message)
    }
    apiAddGoodToCar = () => {
        const { clerk_code } = this.state
        const { code, onshelfCode, typeCode, product } = this.state.goodInfoData
        let params = {
            eventCode: code,
            skuProperties: product.skus[0].properties,
            onshelfCode: onshelfCode,
            num: 1,
        }
        if (typeCode === "inreward" && clerk_code) {
            params.refUserCode = clerk_code
        } else {
            if (typeCode == "inreward" && api.d.user) {
                params.refUserCode = api.d.user.code
            }
        }
        api.cart_new_cart(params, () => {
            Toast.show('购物车提交成功！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            this.setState({ status: 'content' })
            DeviceEventEmitter.emit("reLoadCartNum")
        }, () => {
            this.setState({ status: 'content' })
            Toast.show('购物车提交失败，' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        })
    }
    apiAddToMyCollect = () => {
        const { addCollectParams } = this.state
        addToMyCollect(addCollectParams, (status, resultCode, message, data) => {
            this.setState({isCollection: true})
            Toast.show('收藏成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        })
    }
    // 骚操作
    _onScroll = (event) => {
        let currentOffsetY = event.nativeEvent.contentOffset.y
        let contentSizeHeight = event.nativeEvent.contentSize.height // scrollView contentSize高度
        let oriageScrollHeight = event.nativeEvent.layoutMeasurement.height // scrollView高度
        let color = "#ffffff"
        let bgColor = "#ffffff"
        let trans = "00"
        let num = 0
        let opacity = 0
        if (currentOffsetY < this.state.topScreenW * 2 / 3) {
            num = parseInt(currentOffsetY / (this.state.topScreenW * 2 / 3) * 256)
            opacity = num / 255
            if (num > 0) {
                trans = "" + (parseInt(num / 16)).toString(16) + "" + (num % 16).toString(16)
            }
            bgColor = "#ffffff"
            if (this.shoppingIcon) {
                this.shoppingIcon.setImage(<Image source={require('../../../img/merchant/cartImage.png')} style={{ width: Display.w1(26), height: Display.w1(26) }}></Image>)
            }
        } else {
            trans = "ff"
            opacity = 1
            bgColor = "#323232"
            if (this.shoppingIcon) {
                this.shoppingIcon.setImage(<Image source={require('../../../img/merchant/cartNomal.png')} style={{ width: Display.w1(20), height: Display.w1(20) }}></Image>)
            }
        }
        color = color + trans
        let isShowBottom = true
        let isShowLinkMan = true
        if (currentOffsetY > (this.layoutDetailiY - Display.w1(350))) {
            isShowBottom = false
        }

        if (currentOffsetY > constant.WINDOW.height) {
            this.pauseVideo()
        }

        // 暂停视频播放
        if (currentOffsetY > this.screenW - Display.w1(70)) {
            this.pauseVideo()
        }
        // 计算位置，
        let index = 0
        if ((currentOffsetY + oriageScrollHeight + 150) >= (contentSizeHeight)) {
            index = 1
            isShowBottom = false
            isShowLinkMan = false
        }
        // 是否显示联系人
        this.setState({
            headIndicate: index,
            titleOpacity: opacity,
            titleBgColor: color,
            statusBgColor: bgColor,
            isWhite: bgColor == '#ffffff',
            isShowBottom: isShowBottom,
            isShowLinkMan: isShowLinkMan
        })
        // }, 1000)
    }

    showPswErrPopup = () => {
        // console.warn('sssss')
        if (this.passwordErrorPopup) {
            this.passwordErrorPopup.showPopup();
        }
    }

    pauseVideo = () => {
        if (this.videoRef) {
            this.videoRef.pause()
        }
    }

    switchMenusItem = (index) => {
        if (this.scrollView) {
            if (Platform.OS === 'android') {
                if (index === 1) {
                    this.scrollView.scrollToEnd({animated: true})
                    return
                } else {
                    this.scrollView.scrollTo({ x: 0, y: 0, animated: true }, () => {
                        this.setState({ headIndicate: index })
                    })
                }
            } else {
                if (index === 1) {
                    this.scrollView.scrollToEnd({animated: true})
                    return
                } else {
                    this.scrollView.scrollTo({ x: 0, y: 0 })
                    this.scrollTimer && clearTimeout(this.scrollTimer)
                    this.scrollTimer = setTimeout(() => {
                        this.setState({ headIndicate: index })
                    }, 500)
                }

            }
        }
    }
    handleSwitchType = (item) => {
        this.setState({
            currentStatusIndex: item
        })
    }

    //获取优惠券
    getCoupon = () => {
        //加载会员劵
        if(this.payInputRef){
            this.payInputRef.loadVipCoupon();
        }
    }

    // 1.购物 - 房地产只需要填写联系人
    gotoPay = () => {
        this.scrollView.scrollToEnd({animated:true})
    }
    btnBuyBottomView = () => {
        console.log('1. 我要购买该商品')
        const { price, linkman, phone } = this.state
        const { status, productCode, title, code, onshelfCode, typeCode, product } = this.state.goodInfoData
        let isAbleBuy = this.currentGoodElbeBuy({ status: status })
        let isEmpty = this.isEmptyBuyInfo({
            linkman: linkman, phone: phone, productCode: productCode, product: product, code: code, typeCode: typeCode
        })
        console.log('2. 验证结果')
        if (!isAbleBuy || !isEmpty) return
        console.log('3. 封装订单参数')
        //总价
        this.totalPay = price;
        let params = this.orderInfoData(phone, productCode, title, code, onshelfCode, typeCode, price, linkman, product)
        console.log('4. 开始调起支付接口')
        console.log('5. 封装参数:', params)
        this.addOrder({ params: params, typeCode: typeCode })
    }
    // 1.1 商品是否有效
    currentGoodElbeBuy = ({ status }) => {
        if (status === 2 || status === 4) {
            Toast.show('该商品已下架，暂不支持购买', TOASTMESSAGE)
            return false
        }
        else if (status === 3) {
            Toast.show('该商品已过期，暂不支持购买', TOASTMESSAGE)
            return false
        }
        else if (status !== 1) {
            Toast.show('该商品已失效，暂不支持购买', TOASTMESSAGE)
            return false
        }
        return true
    }
    // 1.2 购物信息是否为空
    isEmptyBuyInfo = ({ linkman, phone, productCode, product, code, typeCode }) => {
        if (!api.d.user && !code && !typeCode) {
            Toast.show('网络错误,请稍后再试', TOASTMESSAGE)
            return false
        }
        else if (!productCode) {
            Toast.show('获取产品信息失败,请稍后再试', TOASTMESSAGE)
            return false
        }
        else if (!product) {
            Toast.show('获取价格信息失败，请稍后再试', TOASTMESSAGE)
            return false
        }
        else if (!linkman || linkman.length == 0) {
            Toast.show('请填写购买人姓名', TOASTMESSAGE)
            return false
        }
        else if (!phone || phone.length == 0) {
            console.log(api.d.user.phone)
            Toast.show('请填写手机号码', TOASTMESSAGE)
            return false
        }
        return true
    }
    // 1.3 拼接订单信息
    orderInfoData = (phone, productCode, title, code, onshelfCode, typeCode, price, linkman, product) => {
        let { couponCountReducer } = this.props
        let tempParams = {
            phone: phone,
            linkman: linkman,
            productCode: productCode,
            customerOrderMemo: '', // 备注应该已经不用了吧
            price: price,
            num: 1, // 购买数量固定为1
            productName: title,
            eventCode: code,
            onshelfCode: onshelfCode,
            skuProperties: product.skus[0].properties, // 啥玩意儿
        }
        if (typeCode === 'inreward') {
            tempParams.inviteCode = this.clerk_code ? this.clerk_code : api.d.user.code // 邀请人
        }

        if (this.state.goodInfoData) {
            let properties = '';
            if (product && product.skus && product.skus[0] && product.skus[0].properties) {
                properties = product.skus[0].properties;
            }
            let code = onshelfCode + properties;
            if (couponCountReducer && couponCountReducer[code]) {
                let vipCoupon = couponCountReducer[code];
                let couponCountPrice = vipCoupon ? vipCoupon.couponPrice:0;
                this.totalPay -= couponCountPrice;
                //会员系统优惠券
                tempParams.vipCouponCodes = vipCoupon ? JSON.stringify(vipCoupon.couponCodes):null;
            }
        }

        return tempParams
    }
    // 1.4 新增订单信息
    addOrder = ({ params, typeCode }) => {
        console.log('6. 提交订单')
        this.setState({ status: 'loading' })
        if (typeCode === "universalRebate") {
            console.log('7.1 全民赚佣的订单')
            api.rebateEventNewSkuOrder(params, this.submitOrderSuccess, this.submitOrderError)
        }
        else if (typeCode === "original") {
            console.log('7.2 原价商品的订单')
            api.originalEventNewSkuOrder(params, this.submitOrderSuccess, this.submitOrderError)
        }
        else if (typeCode === "inreward") {
            console.log('7.3 名片商品的订单')
            api.internalRewardSkuOrderNew(params, this.submitOrderSuccess, this.submitOrderError)
        }
        else {
            console.log('7.4 啥啥啥')
            api.customer_order_new(params, this.submitOrderSuccess, this.submitOrderError);
        }
    }
    // 1.5 回调
    submitOrderSuccess = (status, resultCode, message, orderCode) => {
        this.setState({ status: 'content' })
        let bShowPsw = false;
        if (orderCode && this.state.goodInfoData) {
            DeviceEventEmitter.emit('merchantTaskNew')
            this.orderCode = orderCode
            const { code, onshelfCode, product, isVipStore, currentUserIsEventStoreVip, allowCoupon } = this.state.goodInfoData
            let { useBalanceReducer, couponCountReducer } = this.props;
            let balance = 0;
            if (couponCountReducer) {
                let properties = '';
                if (product && product.skus && product.skus[0] && product.skus[0].properties) {
                    properties = product.skus[0].properties;
                }
                let vipCoupon = couponCountReducer[onshelfCode + properties];
                if (vipCoupon && isVipStore == '1' && currentUserIsEventStoreVip == '1' && allowCoupon != 0) {
                    balance = vipCoupon.allowDeductionBalance;
                }
            }

            let bUseBalance = false;
            if(useBalanceReducer && useBalanceReducer[code] && balance){
                //是否选择抵扣
                bUseBalance = useBalanceReducer[code];
            }
            if(bUseBalance){
                if (this.passwordPopup) {
                    bShowPsw = true;
                    this.passwordPopup.InputPassWordOnly(balance);
                } else {
                    Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                }
            }else{
                this.submitPay()
            }
        }
        this.reloadCouponAfterPsw = false;
        //重新获取优惠券
        if (api.d.user) {
            if (bShowPsw) {
                this.reloadCouponAfterPsw = true;
            }else {
                this.getCoupon();
            }
        }

    }
    submitOrderError = (status, resultCode, message, data) => {
        this.setState({ status: 'content' })
        Toast.show('提交失败！' + message, TOASTMESSAGE)
    }
    submitPay = (pin) => {
        //  调用支付第三方
        if (this.thirdPay) {
            var params = {};
            params.orderCode = this.orderCode;
            if(pin){
                params.password = pin ? api.encryPt(pin) : null;;
                params.deductBalance = 1;
            }else{
                params.deductBalance = 0;
            }
            if (this.thirdPay) {
                this.thirdPay.setPrice(this.totalPay)
                this.thirdPay.paySubmit('product', params)
            } else {
                Toast.show('支付通道暂不能使用！', TOASTMESSAGE)
            }
        } else {
            Toast.show('请稍后再试！', TOASTMESSAGE)
        }
    }
    // 1.6 支付之后跳转
    checkOrderSuccess = (status, resultCode, message, data) => {
        const { product, tagCode } = this.state.goodInfoData
        if (this.goBackKey) {
            this.pauseVideo()
            if (product && product.typeCode) {
                this.openView("EventOrderPaySuccess", { data: this.orderCode, typeCode: product.typeCode, tagCode: tagCode })
            } else {
                this.openView("EventOrderPaySuccess", { data: this.orderCode })
            }

        } else {
            this.pauseVideo()
            if (this.state.goodInfoData && this.state.goodInfoData.product && this.state.goodInfoData.product.typeCode) {
                this.openView("EventOrderPaySuccess", { data: this.orderCode, typeCode: product.typeCode, tagCode: tagCode })
            } else {
                this.openView("EventOrderPaySuccess", { data: this.orderCode })
            }
        }
    }
    checkOrderError = (status, resultCode, message, data) => {
        Toast.show('支付失败，请联系客服!', TOASTMESSAGE)
    }
    // 2. 分享
    handleShare = () => {
        if (!this.state.goodInfoData) return
        const { status, typeCode } = this.state.goodInfoData
        if (status !== 1) {
            Toast.show('该商品已失效，暂不支持分享', TOASTMESSAGE)
            return
        }
        this.setState({ shareRewardShow: true, isShowBottom: false })
        if (typeCode == "universalRebate" || typeCode == "inreward") {
            this.setState({
                shareType: 'shareReward'
            })
        } else {
            this.setState({
                shareType: 'shareBuy'
            })
        }
    }
    shareRewardOff = () => {
        this.setState({ shareRewardShow: false, isShowBottom: true })
    }
    eventAttend = () => {
        // 要分活动拿优惠券
        if (this.state.goodInfoData && this.state.goodInfoData.code) {
            if (this.state.goodInfoData.typeCode == "universalRebate") {
                api.rebateEvent_attend(this.state.goodInfoData.code, this.addDiscountSuccess, this.addDiscountError);
            } else if (this.state.goodInfoData.typeCode == "original") {
                api.originalEvent_attend(this.state.goodInfoData.code, this.addDiscountSuccess, this.addDiscountError);
            } else if (this.state.goodInfoData.typeCode == "inreward") {
                api.inRewardEvent_attend(this.state.goodInfoData.code, this.addDiscountSuccess, this.addDiscountError);
            }
        }

    }
    // 3. 加入购物车
    btnShoppingCar = () => {
        if (!this.state.goodInfoData) return
        this.setState({ status: 'loading' })
        const { status, product } = this.state.goodInfoData
        if (product.skus.length && product.skus[0].stock < 1) {
            Toast.show('库存数量不足', TOASTMESSAGE)
        }
        if (status !== 1) {
            Toast.show('该商品已失效，暂不支持购买', TOASTMESSAGE)
        } else {
            this.apiAddGoodToCar()
        }
    }
    // 4. 跳转IM
    btnChatMessages = () => {
        if (!this.state.goodInfoData) return
        const { goodInfoData } = this.state
        this.pauseVideo()
        api.HuanXinImUserInfo(goodInfoData.merchant.userId, (status, resultCode, message, data) => {
            if (data) {
                this.openView('IMSingleChatPage', { data: data });
            }
        }, (status, resultCode, message, data) => {
            Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        })
    }
    // 5. 收藏 - 暂时不需要
    btnCollection = () => {
        const { isCollection } = this.state
        if (isCollection) {
            Toast.show('已收藏', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
            return
        }
        this.apiAddToMyCollect()
    }
    // routers
    openMerchant = () => {
        if (!this.state.goodInfoData) return
        this.pauseVideo()
        const { userId, code } = this.state.goodInfoData.merchant
        let options = {
            userId: userId,
            code: code
        }
       // DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'GuideRealEstate', options: options });

        util.touchRouterWechat(api.d.user.merchantCode,'home',options);
    }
    navProjectDetail = () => {
        if (!this.state.goodInfoData) return
        const { orderRealEstateAttach } = this.state.goodInfoData.product
        let options = {
            orderRealEstateAttach: orderRealEstateAttach
        }
        this.pauseVideo()
        DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'ProjectDetail', options: options })
    }
    navLayoutDetail = (data) => {
        const { isMineClerk, goodInfoData, isStaff, eventCode } = this.state
        this.pauseVideo()
        let {
            phoneList,
            channelHeadImg,
        } = this.state
        DeviceEventEmitter.emit('NavView', {
            func: 'navigate', name: 'LayoutDetail', options: {
                estateUnitInfo: data,
                phoneLinkManData: {
                    phoneList: phoneList? phoneList: [],
                    channelHeadImg: channelHeadImg? channelHeadImg: ''
                },
                shareData: {
                    isMineClerk: isMineClerk,
                    goodInfoData: goodInfoData,
                    isStaff: isStaff,
                    eventCode: eventCode
                }
            }
        })
    }
    nav3DHtml = (data) => {
        this.pauseVideo()
        this.openView("HtmlContent", { content: { title: "全景3D", url: this.state.panoramicUrl } })
    }
    navNew = () => {
        const { code } = this.state.goodInfoData.merchant
        let options = {
            merchantCode: code
        }
        this.pauseVideo()
        DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'MerchantNewsPage', options: options })
    }
    navProjectFullMap = (location) => {
        let name = location.adress
        this.openView('LocationFullScreen',{location:{lng: location.lng, lat: location.lat, addr: name, name: name}})
    }

}
const mapStateToProps = (state) => {
    const { CouponCountReducer, UseBalanceReducer } = state
    return {
        couponCountReducer:CouponCountReducer,
        useBalanceReducer:UseBalanceReducer,
    }
}
export default connect(mapStateToProps)(RealEstateGoodDetail);

const curStyles = StyleSheet.create({
    mapBox: {
        width: '100%',
        backgroundColor: 'white',
        borderRadius: Display.w1(12),
        marginTop: Display.w1(12)
    },
    bottomBox: {
        bottom: 0,
        left: 0,
        width: '100%'
    }
})
